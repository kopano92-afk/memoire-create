import { useState, useEffect } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase/config";
import { getTemplateComponent } from "../../templates";
import AdminNavBar from '../../components/AdminNavBar';
import { CloseButton, Dialog } from "../../design/SiteNav";
import { Rnd } from "react-rnd";
import ShapeQR from "../../components/ShapeQR";
import { TEMPLATES } from "../../data/templates";
import { A4Stage, getCanvasSize } from "../../components/A4Stage";
import PhotoDrop from "../../components/PhotoDrop";
import { collectSlots, choosePhotos, placePhotos } from "../../magazine/layout";
import { analysePhoto, cropPhoto, markDuplicates, warmUpFaceFinder } from "../../magazine/photoAnalysis";
import { EMPTY_DESIGN } from "../../magazine/design";
import { fewAtATime, uploadPicture } from "../../utils/uploadPicture";
import "../../design/theme.css";
import "./defaults.css";

const TEMPLATES_BY_CATEGORY = TEMPLATES.reduce((groups, t) => {
  const cat = t.category || "Uncategorized";
  if (!groups[cat]) groups[cat] = [];
  groups[cat].push(t);
  return groups;
}, {});
const SORTED_CATEGORIES = Object.keys(TEMPLATES_BY_CATEGORY).sort();

export default function AdminTemplateDefaults() {
  const [templateId, setTemplateId] = useState(17);

  const [photos, setPhotos] = useState({});
  const [textValues, setTextValues] = useState({});
  const [textStyles, setTextStyles] = useState({});
  const [photoBoxOverrides, setPhotoBoxOverrides] = useState({}); 
  const [coverImageUrl, setCoverImageUrl] = useState(""); 
  const [coverExtrasColor, setCoverExtrasColor] = useState("#000000");
  const [globalWatermark, setGlobalWatermark] = useState(true); 
  const [newPage, setNewPage] = useState(0);

  const [elementsOverrides, setElementsOverrides] = useState({});
  const [editMode, setEditMode] = useState("content"); 
  const [selectedId, setSelectedId] = useState(null);

  // ── PHOTO TRAY & UPLOAD STATES ──
  const [photoTray, setPhotoTray] = useState([]);
  const [sorting, setSorting] = useState(""); // what the photo box says while it works
  const [savedAs, setSavedAs] = useState(null); // everything as it was last saved, to spot changes
  const [activeSlotForModal, setActiveSlotForModal] = useState(null); // Controls the popup
  const [selectedTrayItem, setSelectedTrayItem] = useState(null);     // Controls click-to-place

  const [photoUploadStatus, setPhotoUploadStatus] = useState({});
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const TemplateRenderer = getTemplateComponent(templateId);
  const { width: stageWidth, height: stageHeight } = getCanvasSize(templateId);
  const totalPages = TemplateRenderer.PAGE_COUNT || 10;

  useEffect(() => {
    const loadGlobalSettings = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "global_config"));
        if (snap.exists()) {
          const d = snap.data();
          if (typeof d.showWatermarkGlobal === "boolean") {
            setGlobalWatermark(d.showWatermarkGlobal);
          }
        }
      } catch (err) {
        console.error("Failed to load global config:", err);
      }
    };
    loadGlobalSettings();
  }, []);

  const asSaved = (o) => JSON.stringify([o.photos, o.textValues, o.textStyles, o.photoBoxOverrides, o.coverImageUrl, o.coverExtrasColor, o.elements]);
  const now = asSaved({ photos, textValues, textStyles, photoBoxOverrides, coverImageUrl, coverExtrasColor, elements: elementsOverrides });
  const changed = savedAs !== null && savedAs !== now;
  useEffect(() => {
    if (!changed) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);
  const goTo = (id) => { if (!changed || window.confirm("You have changes that are not saved. Leave them behind?")) setTemplateId(id); };

  useEffect(() => {
    let on = true;
    const loadDefaults = async () => {
      setSavedAs(null);
      setPhotos({}); setTextValues({}); setTextStyles({}); setPhotoBoxOverrides({}); setNewPage(0);
      setCoverImageUrl(""); setCoverExtrasColor("#000000");
      setElementsOverrides({}); setSelectedId(null);
      setPhotoTray([]); 
      setSelectedTrayItem(null);
      setActiveSlotForModal(null);
      setStatusMsg("Loading...");
      try {
        const [snap, overrideSnap] = await Promise.all(["template_defaults", "template_overrides"].map((c) => getDoc(doc(db, c, String(templateId)))));
        if (!on) return;
        const d = snap.data() || {};
        if (snap.exists()) {
          if (d.photos) setPhotos(d.photos);
          if (d.textValues) setTextValues(d.textValues);
          if (d.textStyles) setTextStyles(d.textStyles);
          if (d.photoBoxOverrides) setPhotoBoxOverrides(d.photoBoxOverrides); 
          if (d.coverImageUrl) setCoverImageUrl(d.coverImageUrl);
          if (d.coverExtrasColor) setCoverExtrasColor(d.coverExtrasColor);
        }

        if (overrideSnap.exists()) {
          const od = overrideSnap.data();
          if (od.elements) setElementsOverrides(od.elements);
        }
        setSavedAs(asSaved({ photos: d.photos || {}, textValues: d.textValues || {}, textStyles: d.textStyles || {}, photoBoxOverrides: d.photoBoxOverrides || {}, coverImageUrl: d.coverImageUrl || "", coverExtrasColor: d.coverExtrasColor || "#000000", elements: overrideSnap.data()?.elements || {} }));
        setStatusMsg("");
      } catch (err) {
        if (!on) return;
        console.error(err);
        setStatusMsg("⚠ This design did not load. Refresh the page before you change it.");
      }
    };
    loadDefaults();
    return () => { on = false; };
  }, [templateId]);

  const handleToggleGlobalWatermark = async () => {
    const nextVal = !globalWatermark;
    setGlobalWatermark(nextVal);
    try {
      await setDoc(doc(db, "settings", "global_config"), {
        showWatermarkGlobal: nextVal,
        updatedAt: serverTimestamp()
      }, { merge: true });
      setStatusMsg(nextVal ? "The web address shows on covers" : "The web address is off covers");
      setTimeout(() => setStatusMsg(""), 3000);
    } catch (err) {
      console.error(err);
      setGlobalWatermark(!nextVal);
      setStatusMsg("⚠ That did not save. Try again.");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg("");
    try {
      // mergeFields replaces each field whole, so a photo you removed stays removed.
      const fields = { photos, textValues, textStyles, photoBoxOverrides, coverImageUrl, coverExtrasColor, updatedAt: serverTimestamp() };
      await setDoc(doc(db, "template_defaults", String(templateId)), fields, { mergeFields: Object.keys(fields) });
      await setDoc(doc(db, "template_overrides", String(templateId)), { elements: elementsOverrides, updatedAt: serverTimestamp() }, { mergeFields: ["elements", "updatedAt"] });
      setSavedAs(now);

      setStatusMsg("Saved. Customers see it now.");
      setTimeout(() => setStatusMsg(""), 3000);
    } catch (err) {
      console.error(err);
      setStatusMsg("⚠ It did not save. Check your internet and try again.");
    } finally {
      setSaving(false);
    }
  };

  // Sorts photos the way it works for customers: finds faces, blurry ones and doubles.
  const addToTray = async (files) => {
    warmUpFaceFinder();
    const list = [...photoTray];
    let failed = 0;
    for (let i = 0; i < files.length; i++) {
      setSorting(`Looking at photo ${i + 1} of ${files.length}`);
      try { list.push(await analysePhoto(files[i])); } catch { failed += 1; }
    }
    setPhotoTray(markDuplicates(list));
    setSorting("");
    setStatusMsg(failed ? `⚠ ${failed} ${failed === 1 ? "photo" : "photos"} would not open. Try JPG or PNG.` : "");
  };

  // Crops the best photos to fit and puts them on every page.
  const fillPages = async () => {
    const Template = getTemplateComponent(templateId);
    const slots = collectSlots(Template, true, EMPTY_DESIGN, elementsOverrides);
    const good = photoTray.filter((p) => !p.issue);
    const use = choosePhotos(good.length ? good : photoTray, slots.length, 0.1);
    const { placements } = placePhotos(use, slots);
    let done = 0, failed = 0;
    setSorting(`Placing photo 1 of ${placements.length}`);
    await fewAtATime(placements, async ({ slot, photo, crop }) => {
      try {
        const blob = await cropPhoto(photo.file, crop, 1800, 2400, 0.9);
        const url = await uploadPicture(new File([blob], photo.name, { type: "image/jpeg" }), { folder: templateId, max: 2400 });
        setPhotos((prev) => ({ ...prev, [slot.key]: url }));
        setPhotoBoxOverrides((prev) => { const next = { ...prev }; delete next[slot.key]; return next; });
      } catch (err) {
        console.error("Could not place a photo:", err);
        failed += 1;
      }
      done += 1;
      setSorting(`Placing photo ${Math.min(done + 1, placements.length)} of ${placements.length}`);
    });
    setSorting("");
    const left = slots.length - placements.length;
    setStatusMsg(failed ? `⚠ ${failed} ${failed === 1 ? "photo" : "photos"} did not upload. Try again.`
      : left > 0 ? `Placed ${placements.length}. ${left} more ${left === 1 ? "space keeps its" : "spaces keep their"} old photo. Check the pages, then save.` : "Every page is filled. Check them, then save.");
  };

  const handleRemoveFromTray = (id) => {
    setPhotoTray((prev) => prev.filter((p) => p.id !== id));
    if (selectedTrayItem?.id === id) setSelectedTrayItem(null);
  };

  // ── CLICK INTERCEPTOR: Routes the click to Modal or Click-to-Place ──
  const handlePhotoSlotClick = (slotKey) => {
    if (editMode === "overlay") return; 

    if (selectedTrayItem) {
      // 1. CLICK-TO-PLACE: If a tray image is highlighted, drop it in instantly.
      handleAssignFromTray(slotKey, selectedTrayItem);
      setSelectedTrayItem(null); // Un-highlight after placing
    } else {
      // 2. MODAL: No tray image selected, open the modal.
      setActiveSlotForModal(slotKey);
    }
  };

  // ── ONE PHOTO ON ONE SPOT ──
  const placeOne = async (slotKey, file) => {
    setActiveSlotForModal(null);
    setPhotoUploadStatus(prev => ({ ...prev, [slotKey]: "uploading" }));
    try {
      const url = await uploadPicture(file, { folder: templateId, max: 2800 });
      setPhotos(prev => ({ ...prev, [slotKey]: url }));
      setPhotoBoxOverrides(prev => { const next = { ...prev }; delete next[slotKey]; return next; });
      setPhotoUploadStatus(prev => ({ ...prev, [slotKey]: "done" }));
    } catch (err) {
      setStatusMsg(`⚠ ${err.message}`);
      setPhotoUploadStatus(prev => ({ ...prev, [slotKey]: "error" }));
    }
  };
  const handleAssignFromTray = (slotKey, trayItem) => placeOne(slotKey, trayItem.file);

  // ── OVERLAY MANAGEMENT ──
  const handlePhotoBoxChange = (id, patch) => setPhotoBoxOverrides(prev => ({ ...prev, [id]: { ...(prev[id] || {}), ...patch } }));
  const handleRemovePhotoBox = (id) => {
    setPhotos(prev => { const next = { ...prev }; delete next[id]; return next; });
    setPhotoBoxOverrides(prev => { const next = { ...prev }; delete next[id]; return next; });
  };

  const handleAddOverride = (type, shape = "square") => {
    const id = `override-${crypto.randomUUID().slice(0,8)}`;
    let width = 300; let height = 300;
    if (type === 'qr' || shape === 'circle') { width = 120; height = 120; }
    else if (type === 'text') { height = 60; }

    setElementsOverrides(prev => ({
      ...prev,
      [id]: {
        id, page: newPage, type, shape, 
        x: 340, y: 500, width, height,
        defaultUrl: type === 'qr' && shape !== 'circle' ? "https://memoirecreate.co.za" : "",
        defaultText: type === 'text' ? "Add text here" : "",
        label: shape === 'circle' ? "Scan for video" : "Photo",
        fontFamily: "'DM Sans', sans-serif", fontSize: 24, color: "#1a1714", textAlign: "left", zIndex: 100
      }
    }));
    setSelectedId(id);
    setEditMode("overlay");
  };

  const handleOverrideChange = (id, patch) => setElementsOverrides(prev => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  const handleRemoveOverride = (id) => {
    setElementsOverrides(prev => { const next = { ...prev }; delete next[id]; return next; });
    if (selectedId === id) setSelectedId(null);
  };

  const selectedOverride = elementsOverrides[selectedId] || null;

  const renderCoverExtras = (pageIndex) => {
    const isFront = pageIndex === 0;
    const isBack = pageIndex === totalPages - 1;
    if (!isFront && !isBack) return null;

    const contentColor = coverExtrasColor;

    return (
      <div style={{
        position: "absolute", bottom: 35, left: isFront ? 40 : "auto", right: isBack ? 40 : "auto",
        display: "flex", flexDirection: "column", gap: 6, zIndex: 100, pointerEvents: "none"
      }}>
        <div style={{
          width: 150, border: `1px solid ${contentColor}40`, background: "rgba(255, 255, 255, 0.1)",
          backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)",
          padding: "10px", display: "flex", flexDirection: "column", gap: 8, borderRadius: 2
        }}>
          <div style={{
            width: "100%", height: 28, opacity: 0.95,
            background: `repeating-linear-gradient(to right, ${contentColor}, ${contentColor} 2px, transparent 2px, transparent 4px, ${contentColor} 4px, ${contentColor} 7px, transparent 7px, transparent 9px)`,
          }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 8, fontFamily: "'DM Sans', sans-serif", color: contentColor, letterSpacing: "0.15em", fontWeight: 600 }}>
            <span>{String(templateId).padStart(4, '0')}</span>
            <span>MAG</span>
          </div>
        </div>
        {globalWatermark && (
          <div style={{ width: 150, textAlign: isFront ? "left" : "right", fontSize: 10.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 500, color: contentColor, letterSpacing: "0.08em" }}>
            Memoirecreate.co.za
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ background: "#faf8f5", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />

      {activeSlotForModal && (
        <Dialog onClose={() => setActiveSlotForModal(null)} aria-labelledby="td-pick">
          <div className="td-pick">
            <header><h2 className="mc-h mc-h3" id="td-pick">Change this photo</h2><CloseButton onClick={() => setActiveSlotForModal(null)} /></header>
            <PhotoDrop onFiles={([file]) => placeOne(activeSlotForModal, file)} title="Add a photo" />
            {photoTray.length > 0 && <>
              <p className="mc-label">Or use one you already added</p>
              <div className="td-tray">{photoTray.map((item) => <button key={item.id} type="button" onClick={() => handleAssignFromTray(activeSlotForModal, item)}><img src={item.thumb} alt={item.name} /></button>)}</div>
            </>}
          </div>
        </Dialog>
      )}

      <header className="mc td-top">
        <div className="td-title">
          <h1 className="mc-h mc-h3">Sample photos <em>and words</em></h1>
          <p className="mc-small">What people see before they add their own. Tap a photo or any words on the page to change them.</p>
        </div>
        <label className="td-which"><span className="mc-label">Design</span>
          <select className="mc-input" value={templateId} onChange={(e) => goTo(Number(e.target.value))}>
            {SORTED_CATEGORIES.map((cat) => <optgroup key={cat} label={cat}>{TEMPLATES_BY_CATEGORY[cat].map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>)}
          </select>
        </label>
        <div className="td-save">
          <span role="status" className={statusMsg.includes("⚠") ? "mc-bad" : "mc-small"}>{statusMsg.replace("⚠ ", "") || (changed ? "Not saved yet" : "")}</span>
          <button type="button" className="mc-btn" onClick={handleSave} disabled={saving || !!sorting || !changed}>{saving ? "Saving" : "Save"}</button>
        </div>
      </header>

      <div className="td-body">
        <aside className="mc td-side">
          <div className="mc-chips" role="group" aria-label="What to change">
            <button type="button" className="mc-chip" aria-pressed={editMode === "content"} onClick={() => { setEditMode("content"); setSelectedId(null); }}>Photos and words</button>
            <button type="button" className="mc-chip" aria-pressed={editMode === "overlay"} onClick={() => setEditMode("overlay")}>Extra boxes</button>
          </div>
          {editMode === "content" && <>
            <PhotoDrop multiple onFiles={addToTray} busy={sorting} title="Add many photos" hint="We sort them, crop them and put them on the pages, like we do for customers" />
            {photoTray.length > 0 && <>
              <button type="button" className="mc-btn wide" disabled={!!sorting} onClick={fillPages}>Fill every page</button>
              <p className="mc-small">{selectedTrayItem ? "Now tap the spot on the page where it goes." : "Or tap one here, then tap its spot on the page."}</p>
              <div className="td-tray">
                {photoTray.map((item) => (
                  <div key={item.id} className={item.issue ? "aside" : ""}>
                    <button type="button" aria-pressed={selectedTrayItem?.id === item.id} title={item.issue ? `Left out: ${item.issue}` : item.name} onClick={() => setSelectedTrayItem(selectedTrayItem?.id === item.id ? null : item)}><img src={item.thumb} alt={item.name} /></button>
                    <button type="button" className="td-x" aria-label={`Remove ${item.name}`} onClick={() => handleRemoveFromTray(item.id)}>✕</button>
                  </div>
                ))}
              </div>
              <button type="button" className="mc-link" onClick={() => { setPhotoTray([]); setSelectedTrayItem(null); }}>Clear these photos</button>
            </>}
            <details>
              <summary>Shop picture and cover details</summary>
              {coverImageUrl && <img className="td-cover" src={coverImageUrl} alt="The shop picture now" />}
              <PhotoDrop folder={templateId} max={1600} onUploaded={(url) => setCoverImageUrl(url)} title={coverImageUrl ? "Change the shop picture" : "Add a shop picture"} hint="Without one, we show the cover itself" />
              {coverImageUrl && <button type="button" className="mc-link" onClick={() => setCoverImageUrl("")}>Use the cover itself</button>}
              <label className="td-line"><input type="color" value={coverExtrasColor} onChange={(e) => setCoverExtrasColor(e.target.value)} /> Colour of the barcode</label>
              <label className="td-line"><input type="checkbox" checked={globalWatermark} onChange={handleToggleGlobalWatermark} /> Print our web address on every cover, for all designs</label>
            </details>
          </>}
          {editMode === "overlay" && <div>
            <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8a8178", marginBottom: 16, fontWeight: 600 }}>Add a box</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
              <button onClick={() => handleAddOverride("qr")} style={actionBtn}>+ QR code</button>
              <button onClick={() => handleAddOverride("slot", "circle")} style={actionBtn}>+ Round tap spot</button>
              <button onClick={() => handleAddOverride("slot", "square")} style={actionBtn}>+ Photo</button>
              <button onClick={() => handleAddOverride("text")} style={actionBtn}>+ Words</button>
            </div>

            {selectedOverride && (
              <div style={{ borderTop: "1px dashed #d6cfc7", paddingTop: 20 }}>
                <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8a8178", marginBottom: 16, fontWeight: 600 }}>Change this one</div>

                {selectedOverride.type === "qr" && (
                  <div style={{ marginBottom: 14 }}>
                    <label style={labelStyle}>Where the code goes</label>
                    <input value={selectedOverride.defaultUrl || ""} onChange={e => handleOverrideChange(selectedId, { defaultUrl: e.target.value })} style={inputStyle} />
                  </div>
                )}

                {selectedOverride.type === "slot" && (
                  <div style={{ marginBottom: 14 }}>
                    <label style={labelStyle}>Name shown in the empty box</label>
                    <input value={selectedOverride.label || ""} onChange={e => handleOverrideChange(selectedId, { label: e.target.value })} style={inputStyle} />
                  </div>
                )}

                {selectedOverride.type === "text" && (
                  <>
                    <div style={{ marginBottom: 14 }}>
                      <label style={labelStyle}>Words</label>
                      <textarea value={selectedOverride.defaultText || ""} onChange={e => handleOverrideChange(selectedId, { defaultText: e.target.value })} style={{...inputStyle, resize: "vertical"}} rows={3} />
                    </div>

                    <div style={{ marginBottom: 14 }}>
                      <label style={labelStyle}>Font</label>
                      <select value={selectedOverride.fontFamily || "'DM Sans', sans-serif"} onChange={e => handleOverrideChange(selectedId, { fontFamily: e.target.value })} style={inputStyle}>
                        <option value="'DM Sans', sans-serif">DM Sans</option>
                        <option value="'Playfair Display', serif">Playfair Display</option>
                        <option value="'Cormorant Garamond', serif">Cormorant Garamond</option>
                        <option value="'Caveat', cursive">Caveat</option>
                      </select>
                    </div>

                    <div style={{ marginBottom: 14, display: "flex", gap: 10 }}>
                      <div style={{ flex: 1 }}>
                        <label style={labelStyle}>Font Size</label>
                        <input type="number" value={selectedOverride.fontSize || 14} onChange={e => handleOverrideChange(selectedId, { fontSize: Number(e.target.value) })} style={inputStyle} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={labelStyle}>Color</label>
                        <div style={{ position: "relative", width: "100%", height: 32, borderRadius: 3, border: "1px solid #d6cfc7", background: selectedOverride.color || "#1a1714" }}>
                          <input type="color" value={selectedOverride.color || "#1a1714"} onChange={e => handleOverrideChange(selectedId, { color: e.target.value })} style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", height: "100%", cursor: "pointer" }} />
                        </div>
                      </div>
                    </div>

                    <div style={{ marginBottom: 14 }}>
                      <label style={labelStyle}>Alignment</label>
                      <select value={selectedOverride.textAlign || "left"} onChange={e => handleOverrideChange(selectedId, { textAlign: e.target.value })} style={inputStyle}>
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                  </>
                )}

                <div style={{ marginBottom: 14, display: "flex", gap: 10 }}>
                  <div style={{ flex: 1 }}><label style={labelStyle}>Width</label><input type="number" value={Math.round(selectedOverride.width)} onChange={e => handleOverrideChange(selectedId, { width: Number(e.target.value) })} style={inputStyle} /></div>
                  <div style={{ flex: 1 }}><label style={labelStyle}>Height</label><input type="number" value={Math.round(selectedOverride.height)} onChange={e => handleOverrideChange(selectedId, { height: Number(e.target.value) })} style={inputStyle} /></div>
                </div>

                <button onClick={() => handleRemoveOverride(selectedId)} style={{ width: "100%", padding: "8px 0", background: "#c0392b", color: "white", border: "none", borderRadius: 3, cursor: "pointer", fontSize: 12, marginTop: 8 }}>Remove it</button>
              </div>
            )}
            {!selectedOverride && <div style={{ fontSize: 12, color: "#9a9186", fontStyle: "italic", borderTop: "1px dashed #d6cfc7", paddingTop: 20 }}>Tap a box on the page to change it.</div>}
          </div>}
        </aside>

        <div className="td-stage" onClick={() => setSelectedId(null)}>
          <A4Stage pageWidth={stageWidth} pageHeight={stageHeight}>
            <div style={{ position: "absolute", inset: 0, pointerEvents: editMode === "content" ? "auto" : "none", opacity: editMode === "content" ? 1 : 0.4, transition: "opacity 0.2s" }}>
              <TemplateRenderer
                photos={photos} textValues={textValues} textStyles={textStyles} editable={true} initialPage={newPage} onPageChange={setNewPage}
                photoUploadStatus={photoUploadStatus} 
                onPhotoSlotClick={handlePhotoSlotClick} // WE INTERCEPT THIS!
                onTextChange={(key, val) => setTextValues(prev => ({ ...prev, [key]: val }))}
                onTextStyleChange={(key, val) => setTextStyles(prev => ({ ...prev, [key]: { ...prev[key], ...val } }))}
                photoBoxOverrides={photoBoxOverrides} onPhotoBoxChange={handlePhotoBoxChange} onRemovePhotoBox={handleRemovePhotoBox}
              />
            </div>

            <div style={{ position: "absolute", inset: 0, pointerEvents: editMode === "overlay" ? "auto" : "none" }}>
              {Object.entries(elementsOverrides).filter(([, el]) => el.page === newPage).map(([id, el]) => {
                let isLinked = false;
                if (el.type === "qr" && el.shape === "circle") {
                  try { const val = JSON.parse(el.defaultUrl); isLinked = val?.type === "link" && val.url; } catch { /* not JSON: treat as plain value */ }
                }

                return (
                  <Rnd
                    key={id} size={{ width: el.width, height: el.height }} position={{ x: el.x, y: el.y }}
                    onDragStop={(e, d) => handleOverrideChange(id, { x: d.x, y: d.y })}
                    onResizeStop={(e, dir, ref, delta, pos) => handleOverrideChange(id, { width: parseInt(ref.style.width), height: parseInt(ref.style.height), ...pos })}
                    bounds="parent" dragHandleClassName="ovr-drag"
                    style={{ zIndex: el.zIndex || 100, border: selectedId === id ? "2px solid #1a1714" : "1px dashed #c9a96e", borderRadius: el.shape === "circle" ? "50%" : 0 }}
                    onClick={(e) => { e.stopPropagation(); setSelectedId(id); setEditMode("overlay"); }}
                  >
                    {selectedId === id && <div className="ovr-drag" style={{ position: "absolute", top: -22, left: "50%", transform: "translateX(-50%)", background: "#1a1714", color: "white", padding: "2px 10px", fontSize: 10, cursor: "grab", borderRadius: "3px 3px 0 0" }}>MOVE</div>}
                    {selectedId === id && <button onMouseDown={e => e.stopPropagation()} onClick={() => handleRemoveOverride(id)} style={{ position: "absolute", top: -10, right: -10, width: 22, height: 22, borderRadius: "50%", background: "#c0392b", color: "white", border: "none", fontSize: 11, cursor: "pointer", zIndex: 10 }}>✕</button>}

                    {el.type === "qr" && el.shape !== "circle" && (
                      <div style={{ width: "100%", height: "100%", background: "#fff", padding: 6, borderRadius: 4, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <ShapeQR url={el.defaultUrl || "https://memoirecreate.co.za"} color="#111" size="100%" bgColor="#ffffff" />
                      </div>
                    )}
                    {el.type === "qr" && el.shape === "circle" && (
                      <div style={{ width: "100%", height: "100%", background: isLinked ? "#fff" : "rgba(0,0,0,0.03)", borderRadius: "50%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: isLinked ? "2px solid #111" : "2px dashed #999" }}>
                        <span style={{ fontFamily:"'Playfair Display', serif", fontWeight:900, fontSize:20, color:"#111", letterSpacing:"0.04em" }}>))) NFC</span>
                      </div>
                    )}
                    {el.type === "slot" && <div style={{ width: "100%", height: "100%", background: "rgba(201,169,110,0.15)", border: "1px solid #c9a96e", borderRadius: el.shape === "circle" ? "50%" : 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#1a1714", fontWeight: 600 }}>{el.label || "Photo Slot"}</div>}
                    {el.type === "text" && <div style={{ width: "100%", height: "100%", background: "rgba(26,23,20,0.05)", border: "1px solid #1a1714", padding: 8, fontSize: el.fontSize, fontFamily: el.fontFamily, color: el.color, textAlign: el.textAlign, whiteSpace: "pre-wrap" }}>{el.defaultText || "Text block"}</div>}
                  </Rnd>
                );
              })}
            </div>
            {renderCoverExtras(newPage)}
          </A4Stage>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginTop: 24 }}>
            <button onClick={() => setNewPage(p => Math.max(0, p - 1))} disabled={newPage <= 0} style={{ width: 42, height: 42, borderRadius: "50%", border: "1px solid #d6cfc7", background: "white", color: "#1a1714", fontSize: 16, cursor: newPage <= 0 ? "not-allowed" : "pointer", opacity: newPage <= 0 ? 0.4 : 1 }}>‹</button>
            <span style={{ fontSize: 13, color: "#1a1714", fontWeight: 500, minWidth: 90, textAlign: "center" }}>Page {newPage + 1} of {TemplateRenderer.PAGE_COUNT || 10}</span>
            <button onClick={() => setNewPage(p => Math.min((TemplateRenderer.PAGE_COUNT || 10) - 1, p + 1))} disabled={newPage >= (TemplateRenderer.PAGE_COUNT || 10) - 1} style={{ width: 42, height: 42, borderRadius: "50%", border: "1px solid #d6cfc7", background: "white", color: "#1a1714", fontSize: 16, cursor: newPage >= (TemplateRenderer.PAGE_COUNT || 10) - 1 ? "not-allowed" : "pointer", opacity: newPage >= (TemplateRenderer.PAGE_COUNT || 10) - 1 ? 0.4 : 1 }}>›</button>
          </div>
        </div>

      </div>
    </div>
  );
}

const actionBtn = { padding: "10px", background: "white", border: "1px solid #d6cfc7", borderRadius: 4, cursor: "pointer", fontSize: 12, fontWeight: 500, color: "#1a1714", textAlign: "left", display: "block", width: "100%", transition: "border-color 0.15s" };
const labelStyle = { fontSize: 11, color: "#8a8178", display: "block", marginBottom: 6 };
const inputStyle = { width: "100%", padding: "8px 10px", border: "1px solid #d6cfc7", borderRadius: 3, fontSize: 12, fontFamily: "'DM Sans', sans-serif" };