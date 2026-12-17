/* eslint-disable no-unused-vars -- Undo, asset tray, snap guides and align tools are built but not wired into the UI yet. */
import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc, setDoc, collection, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../../firebase/config";
import { DraggablePhotoSlot, DraggableText } from "../../components/DraggableElements";
import AdminNavBar from '../../components/AdminNavBar';
import { QRCodeSVG } from 'qrcode.react';
import { Rnd } from "react-rnd";

const DESIGN_WIDTH = 794;
const DESIGN_HEIGHT = 1123;
const PAGE_SIZE = { width: DESIGN_WIDTH, height: DESIGN_HEIGHT };

const TEXT_PRESETS = {
  heading:    { label:"Heading",    fontFamily:"'Playfair Display', serif", fontSize:"32", fontWeight:"700", fontStyle:"normal", color:"#1a1714", defaultText:"Heading text", width:500 },
  subheading: { label:"Subheading", fontFamily:"'DM Sans', sans-serif",     fontSize:"18", fontWeight:"500", fontStyle:"normal", color:"#8a8178", defaultText:"Subheading text", width:400 },
  body:       { label:"Body",       fontFamily:"'DM Sans', sans-serif",     fontSize:"14", fontWeight:"400", fontStyle:"normal", color:"#1a1714", defaultText:"Body text goes here.", width:300 },
};

const FONTS = [
  { label:"Playfair", value:"'Playfair Display', serif" },
  { label:"DM Sans", value:"'DM Sans', sans-serif" },
  { label:"Georgia", value:"Georgia, serif" },
  { label:"Cormorant", value:"'Cormorant Garamond', serif" },
  { label:"Montserrat", value:"'Montserrat', sans-serif" },
  { label:"Caveat", value:"'Caveat', cursive" },
];

function stripUndefined(value) {
  if (Array.isArray(value)) return value.map(stripUndefined);
  if (value && typeof value === "object") {
    const out = {};
    Object.entries(value).forEach(([k, v]) => { if (v !== undefined) out[k] = stripUndefined(v); });
    return out;
  }
  return value;
}

function pagesToFirestoreShape(pages) { return pages.map(pageEls => ({ elements: pageEls })); }
function pagesFromFirestoreShape(rawPages) {
  if (!Array.isArray(rawPages)) return [[]];
  return rawPages.map(p => (Array.isArray(p) ? p : (p.elements || [])));
}

export default function TemplateBuilder() {
  const { templateId } = useParams();
  const navigate = useNavigate();
  const isNew = templateId === "new";

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Custom");
  const [basePrice, setBasePrice] = useState(349);
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [pages, setPages] = useState([[]]);
  const [activePage, setActivePage] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [actionMenuOpenId, setActionMenuOpenId] = useState(null);
  const [showGuides, setShowGuides] = useState(true);
  const [snapGuides, setSnapGuides] = useState([]);
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [loaded, setLoaded] = useState(isNew);
  const [uploadingId, setUploadingId] = useState(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [assetTray, setAssetTray] = useState([]);
  const containerRef = useRef(null);
  const [scale, setScale] = useState(0.5);

  const historyRef = useRef([]);
  const [historyLen, setHistoryLen] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => el.offsetWidth > 0 && setScale(el.offsetWidth / DESIGN_WIDTH);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (isNew) return;
    const load = async () => {
      const snap = await getDoc(doc(db, "templates", templateId));
      if (snap.exists()) {
        const d = snap.data();
        setName(d.name || "");
        setCategory(d.category || "Custom");
        setBasePrice(d.basePrice || 349);
        setCoverImageUrl(d.coverImageUrl || "");
        setPages(d.pages?.length ? pagesFromFirestoreShape(d.pages) : [[]]);
      }
      setLoaded(true);
    };
    load();
  }, [templateId, isNew]);

  const [templateDocId, setTemplateDocId] = useState(isNew ? null : templateId);
  const [autosaveStatus, setAutosaveStatus] = useState("idle");
  const autosaveTimerRef = useRef(null);

  useEffect(() => {
    if (templateDocId || !name.trim()) return;
    const newId = doc(collection(db, "templates")).id;
    setTemplateDocId(newId);
  }, [name, templateDocId]);

  useEffect(() => {
    if (!templateDocId || !name.trim() || !loaded) return;
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = setTimeout(async () => {
      setAutosaveStatus("saving");
      try {
        const cleanPages = stripUndefined(pagesToFirestoreShape(pages));
        await setDoc(doc(db, "templates", templateDocId), {
          name, category, basePrice: Number(basePrice) || 0, coverImageUrl,
          pageCount: pages.length, pages: cleanPages, isDynamic: true,
          updatedAt: serverTimestamp(),
        }, { merge: true });
        setAutosaveStatus("saved");
        setTimeout(() => setAutosaveStatus("idle"), 2000);
      } catch (err) {
        console.error("Template autosave failed:", err);
        setAutosaveStatus("error");
      }
    }, 1500);
    return () => clearTimeout(autosaveTimerRef.current);
  }, [name, category, basePrice, coverImageUrl, pages, templateDocId, loaded]);

  const currentPageEls = pages[activePage] || [];
  const selectedEl = currentPageEls.find(el => el.id === selectedId) || null;

  const pushHistory = () => {
    historyRef.current.push(JSON.parse(JSON.stringify(pages)));
    if (historyRef.current.length > 30) historyRef.current.shift();
    setHistoryLen(historyRef.current.length);
  };
  const handleUndo = () => {
    const prev = historyRef.current.pop();
    if (prev) { setPages(prev); setHistoryLen(historyRef.current.length); setSelectedId(null); }
  };
  const updatePage = (newEls) => {
    pushHistory();
    setPages(prev => { const next = [...prev]; next[activePage] = newEls; return next; });
  };

  const handleAddEmptyBox = () => {
    const id = `box-${crypto.randomUUID().slice(0,8)}`;
    updatePage([...currentPageEls, { id, type:"empty", x:340, y:500, width:320, height:320, rotation:0, zIndex:1 }]);
    setSelectedId(id);
  };
  const handleAddPhotoBox = () => {
    const id = `slot-${crypto.randomUUID().slice(0,8)}`;
    updatePage([...currentPageEls, { id, type:"slot", label:"photo", x:300, y:300, width:300, height:300, rotation:0, zIndex:1, shape:"square", placeholderUrl:"" }]);
    setSelectedId(id);
  };
  const handleAddCircleBox = () => {
    const id = `slot-${crypto.randomUUID().slice(0,8)}`;
    updatePage([...currentPageEls, { id, type:"slot", label:"Scan for Artist", x:350, y:500, width:120, height:120, rotation:0, zIndex:1, shape:"circle", placeholderUrl:"" }]);
    setSelectedId(id);
  };
  const handleAddTextBox = (textType) => {
    const id = `text-${crypto.randomUUID().slice(0,8)}`;
    const preset = TEXT_PRESETS[textType];
    updatePage([...currentPageEls, {
      id, type:"text", textType, defaultText: preset.defaultText,
      x:300, y:500, width:preset.width, zIndex:15, textAlign:"left",
      fontFamily:preset.fontFamily, fontSize:preset.fontSize, fontWeight:preset.fontWeight, fontStyle:preset.fontStyle, color:preset.color,
    }]);
    setSelectedId(id);
  };
  const handleAddQRBox = () => {
    const id = `qr-${crypto.randomUUID().slice(0,8)}`;
    updatePage([...currentPageEls, { id, type:"qr", defaultUrl:"https://vrcollection.com", x:350, y:500, width:120, height:120, rotation:0, zIndex:15 }]);
    setSelectedId(id);
  };

  const handleConvertEmptyBox = (id, kind) => {
    if (kind === "text") {
      const preset = TEXT_PRESETS.body;
      handleElementChange(id, { type:"text", textType:"body", defaultText:preset.defaultText, textAlign:"left", fontFamily:preset.fontFamily, fontSize:preset.fontSize, fontWeight:preset.fontWeight, fontStyle:preset.fontStyle, color:preset.color });
    } else {
      handleElementChange(id, { type:"slot", label:"photo", shape:"square", placeholderUrl:"" });
    }
    setSelectedId(id);
  };
  const handleElementChange = (id, patch) => updatePage(currentPageEls.map(el => el.id === id ? { ...el, ...patch } : el));
  const handleRemoveElement = (id) => {
    updatePage(currentPageEls.filter(el => el.id !== id));
    if (selectedId === id) setSelectedId(null);
  };
  const handleAddPage = () => setPages(prev => [...prev, []]);
  const handleDeletePage = () => {
    if (pages.length <= 1) return;
    if (!window.confirm("Delete this page? Its boxes will be lost.")) return;
    setPages(prev => prev.filter((_, i) => i !== activePage));
    setActivePage(p => Math.max(0, p - 1));
    setSelectedId(null);
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const idForPath = isNew ? `new-${crypto.randomUUID()}` : templateId;
      const storageRef = ref(storage, `template-covers/${idForPath}-${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setCoverImageUrl(url);
    } catch (err) { setSaveError("Cover image upload failed — check console."); } finally { setUploadingCover(false); }
  };
  const uploadFileAsPlaceholder = async (file, elementId) => {
    setUploadingId(elementId);
    try {
      const idForPath = isNew ? `new-${crypto.randomUUID()}` : templateId;
      const storageRef = ref(storage, `template-assets/${idForPath}/${elementId}-${Date.now()}-${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      handleElementChange(elementId, { placeholderUrl: url });
    } catch (err) { setSaveError("Placeholder upload failed."); } finally { setUploadingId(null); }
  };
  const handleUploadPlaceholder = (e, elementId) => { const file = e.target.files[0]; if (file) uploadFileAsPlaceholder(file, elementId); };

  const handleAddToTray = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.onchange = (e) => {
      Array.from(e.target.files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (ev) => { setAssetTray(prev => [...prev, { id: crypto.randomUUID(), dataUrl: ev.target.result, file, name: file.name }]); };
        reader.readAsDataURL(file);
      });
    };
    input.click();
  };
  const handleRemoveFromTray = (id) => setAssetTray(prev => prev.filter(p => p.id !== id));
  const handleAssignFromTray = (elementId, trayItem) => { uploadFileAsPlaceholder(trayItem.file, elementId); setActionMenuOpenId(null); };

  const getAlignedX = (el, pos) => { const w = el.width || 300; return pos === "left" ? 0 : pos === "center" ? (DESIGN_WIDTH - w) / 2 : DESIGN_WIDTH - w; };
  const getAlignedY = (el, pos) => { const h = el.height || 60; return pos === "top" ? 0 : pos === "middle" ? (DESIGN_HEIGHT - h) / 2 : DESIGN_HEIGHT - h; };
  const alignBox = (axis, pos) => { if (!selectedEl) return; if (axis === "x") handleElementChange(selectedEl.id, { x: getAlignedX(selectedEl, pos) }); else handleElementChange(selectedEl.id, { y: getAlignedY(selectedEl, pos) }); };
  const alignCorner = (xPos, yPos) => { if (!selectedEl) return; handleElementChange(selectedEl.id, { x: getAlignedX(selectedEl, xPos), y: getAlignedY(selectedEl, yPos) }); };

  const handleSave = async () => {
    setSaveError("");
    if (!name.trim()) { setSaveError("Give the template a name before saving."); return; }
    setSaving(true);
    try {
      const cleanPages = stripUndefined(pagesToFirestoreShape(pages));
      await setDoc(doc(db, "templates", templateDocId), {
        name, category, basePrice: Number(basePrice) || 0, coverImageUrl,
        pageCount: pages.length, pages: cleanPages, isDynamic: true, updatedAt: serverTimestamp(),
        ...(isNew ? { createdAt: serverTimestamp() } : {}),
      }, { merge: true });
      navigate("/admin/templates");
    } catch (err) { setSaveError(`Save failed: ${err.message}`); } finally { setSaving(false); }
  };

  if (!loaded) return <div style={{ padding: 40 }}>Loading…</div>;
  const siblingsFor = (id) => currentPageEls.filter(el => el.id !== id).map(el => ({ x: el.x, y: el.y, width: el.width || 300, height: el.height || 60 }));

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", minHeight: "100vh", background: "#faf8f5" }} onClick={() => setActionMenuOpenId(null)}>
      <AdminNavBar />
      
      <div style={{ display:"flex", gap:16, alignItems:"center", padding:"16px 24px", borderBottom:"1px solid #d6cfc7", background:"white", flexWrap:"wrap" }}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Template name" style={{ padding:"8px 12px", border: !name.trim() && saveError ? "1.5px solid #c0392b" : "1px solid #d6cfc7", borderRadius:3, fontSize:14, minWidth:200 }} />
        <input value={category} onChange={e => setCategory(e.target.value)} placeholder="Category" style={{ padding:"8px 12px", border:"1px solid #d6cfc7", borderRadius:3, fontSize:13, width:140 }} />
        <input type="number" value={basePrice} onChange={e => setBasePrice(e.target.value)} placeholder="Price (R)" style={{ padding:"8px 12px", border:"1px solid #d6cfc7", borderRadius:3, fontSize:13, width:100 }} />
        <label style={{ padding:"8px 12px", border:"1px dashed #c9a96e", borderRadius:3, fontSize:12, color:"#c9a96e", cursor:"pointer" }}>
          {uploadingCover ? "Uploading…" : coverImageUrl ? "Change cover image" : "+ Cover image"}
          <input type="file" accept="image/*" onChange={handleCoverUpload} style={{ display:"none" }} disabled={uploadingCover} />
        </label>
        {coverImageUrl && <img src={coverImageUrl} alt="cover" style={{ width:36, height:48, objectFit:"cover", borderRadius:2 }} />}
        <div style={{ marginLeft:"auto", display:"flex", gap:8, alignItems:"center" }}>
          {!saveError && templateDocId && ( <span style={{ fontSize:12, color:"#8a8178" }}>{autosaveStatus === "saving" && "Saving…"}{autosaveStatus === "saved" && "✓ Autosaved"}{autosaveStatus === "error" && "⚠ Autosave failed"}</span> )}
          {saveError && <span style={{ fontSize:12, color:"#c0392b", maxWidth:260 }}>{saveError}</span>}
          <button onClick={() => navigate("/admin/templates")} style={{ padding:"9px 16px", border:"1px solid #d6cfc7", background:"white", borderRadius:3, cursor:"pointer" }}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ padding:"9px 20px", border:"none", background:"#1a1714", color:"white", borderRadius:3, cursor:"pointer" }}>{saving ? "Saving…" : "Save template"}</button>
        </div>
      </div>

      <div style={{ display:"flex", gap:8, padding:"10px 24px", borderBottom:"1px solid #d6cfc7", background:"#f2ede7", flexWrap:"wrap", alignItems:"center", minHeight:52, boxSizing:"border-box" }}>
        <button onClick={handleAddEmptyBox} disabled={previewMode} style={{ padding:"6px 14px", border:"1px solid #c9a96e", color:"#c9a96e", background:"white", borderRadius:3, cursor: previewMode?"default":"pointer", fontSize:12, fontWeight:600, opacity: previewMode?0.35:1 }}>+ Empty box</button>
        <div style={{ width:1, background:"#d6cfc7", margin:"0 4px" }} />
        <button onClick={handleAddPhotoBox} disabled={previewMode} style={{ padding:"6px 14px", border:"1px solid #d6cfc7", background:"white", borderRadius:3, cursor: previewMode?"default":"pointer", fontSize:12, opacity: previewMode?0.35:1 }}>+ Photo box</button>
        <button onClick={handleAddCircleBox} disabled={previewMode} style={{ padding:"6px 14px", border:"1px solid #d6cfc7", background:"white", borderRadius:3, cursor: previewMode?"default":"pointer", fontSize:12, opacity: previewMode?0.35:1 }}>+ Circle Box (NFC)</button>
        <div style={{ width:1, background:"#d6cfc7", margin:"0 4px" }} />
        <button onClick={() => handleAddTextBox("heading")} disabled={previewMode} style={{ padding:"6px 14px", border:"1px solid #d6cfc7", background:"white", borderRadius:3, cursor: previewMode?"default":"pointer", fontSize:12, opacity: previewMode?0.35:1 }}>+ Heading</button>
        <button onClick={() => handleAddTextBox("subheading")} disabled={previewMode} style={{ padding:"6px 14px", border:"1px solid #d6cfc7", background:"white", borderRadius:3, cursor: previewMode?"default":"pointer", fontSize:12, opacity: previewMode?0.35:1 }}>+ Subheading</button>
        <button onClick={() => handleAddTextBox("body")} disabled={previewMode} style={{ padding:"6px 14px", border:"1px solid #d6cfc7", background:"white", borderRadius:3, cursor: previewMode?"default":"pointer", fontSize:12, opacity: previewMode?0.35:1 }}>+ Body text</button>
        <div style={{ width:1, background:"#d6cfc7", margin:"0 4px" }} />
        <button onClick={handleAddQRBox} disabled={previewMode} style={{ padding:"6px 14px", border:"1px solid #d6cfc7", background:"white", borderRadius:3, cursor: previewMode?"default":"pointer", fontSize:12, opacity: previewMode?0.35:1 }}>+ QR Code</button>
        <div style={{ width:1, background:"#d6cfc7", margin:"0 4px" }} />
        <button onClick={handleAddPage} disabled={previewMode} style={{ padding:"6px 14px", border:"1px solid #d6cfc7", background:"white", borderRadius:3, cursor: previewMode?"default":"pointer", fontSize:12, opacity: previewMode?0.35:1 }}>+ Add page</button>
        <button onClick={handleDeletePage} disabled={pages.length<=1 || previewMode} style={{ padding:"6px 14px", border:"1px solid #f2c4c4", color:"#c0392b", background:"white", borderRadius:3, cursor:"pointer", fontSize:12, opacity: (pages.length<=1 || previewMode) ?0.35:1 }}>Delete page</button>
        <div style={{ width:1, background:"#d6cfc7", margin:"0 4px" }} />
        <button onClick={() => { setPreviewMode(p => !p); setSelectedId(null); }} style={{ padding:"6px 14px", border: previewMode ? "1px solid #1a1714" : "1px solid #c9a96e", background: previewMode ? "#1a1714" : "white", color: previewMode ? "white" : "#c9a96e", borderRadius:3, cursor:"pointer", fontSize:12, fontWeight:600 }}>{previewMode ? "◀ Back to editing" : "👁 Preview"}</button>
      </div>

      <div style={{ display:"flex" }}>
        {/* ── Canvas ── */}
        <div style={{ flex:1, padding: 30, display:"flex", justifyContent:"center" }} onClick={e => { e.stopPropagation(); setSelectedId(null); setActionMenuOpenId(null); }}>
          <div ref={containerRef} style={{ width: "100%", maxWidth: 600 }}>
            <div style={{ position:"relative", width: DESIGN_WIDTH * scale, height: DESIGN_HEIGHT * scale, background:"white", border:"1px solid #d6cfc7", overflow:"hidden" }}>
              <div style={{ width: DESIGN_WIDTH, height: DESIGN_HEIGHT, transform:`scale(${scale})`, transformOrigin:"top left", position:"relative" }}>

                {!previewMode && showGuides && (
                  <>
                    <div style={{ position:"absolute", left:"50%", top:0, bottom:0, width:1, background:"rgba(201,169,110,0.4)", pointerEvents:"none", zIndex:5 }} />
                    <div style={{ position:"absolute", top:"50%", left:0, right:0, height:1, background:"rgba(201,169,110,0.4)", pointerEvents:"none", zIndex:5 }} />
                  </>
                )}

                {currentPageEls.map(el => {
                  if (previewMode) {
                    const commonStyle = { position:"absolute", left:el.x, top:el.y, width:el.width, transform:`rotate(${el.rotation||0}deg)` };
                    if (el.type === "qr") {
                      return <div key={el.id} style={{ ...commonStyle, height: el.height }}><QRCodeSVG value={el.defaultUrl || "https://vrcollection.com"} size={el.width} bgColor={"#ffffff"} fgColor={"#1a1714"} level={"M"} includeMargin={false} style={{ width: '100%', height: '100%' }} /></div>;
                    }
                    if (el.type === "slot" || el.type === "empty") {
                      return ( <div key={el.id} style={{ ...commonStyle, height:el.height, borderRadius: el.shape==="circle"?"50%":el.shape==="rounded"?"20px":"0px", overflow:"hidden", background:"#f2ede7" }}>{el.placeholderUrl && <img src={el.placeholderUrl} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }} />}</div> );
                    }
                    return ( <div key={el.id} style={{ ...commonStyle, fontFamily: el.fontFamily, fontSize: `${el.fontSize}px`, fontWeight: el.fontWeight, fontStyle: el.fontStyle, color: el.color, textAlign: el.textAlign || "left" }}>{el.defaultText}</div> );
                  }

                  // ── EDIT MODE ──
                  if (el.type === "qr") {
                    return (
                      <Rnd key={el.id}
                        size={{ width: el.width, height: el.height }}
                        position={{ x: el.x, y: el.y }}
                        onDragStop={(e, d) => handleElementChange(el.id, { x: d.x, y: d.y })}
                        onResizeStop={(e, dir, ref, delta, pos) => handleElementChange(el.id, { width: parseInt(ref.style.width), height: parseInt(ref.style.height), x: pos.x, y: pos.y })}
                        bounds="parent"
                        style={{ zIndex: el.zIndex || 15, cursor: "grab" }}
                        onClick={(e) => { e.stopPropagation(); setSelectedId(el.id); }}
                      >
                        <div style={{ width: "100%", height: "100%", outline: selectedId === el.id ? "2px solid #1a1714" : "1px dashed #d6cfc7", padding: 2, background: "white", position: "relative" }}>
                          <QRCodeSVG value={el.defaultUrl || "https://vrcollection.com"} style={{ width: '100%', height: '100%' }} bgColor={"#ffffff"} fgColor={"#1a1714"} level={"M"} includeMargin={false} />
                          {selectedId === el.id && (
                            <button onMouseDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); handleRemoveElement(el.id); }} style={{ position:"absolute", top:-10, right:-10, width:22, height:22, borderRadius:"50%", background:"#14120f", color:"white", border:"none", fontSize:11, cursor:"pointer", zIndex: 20 }}>✕</button>
                          )}
                        </div>
                      </Rnd>
                    );
                  }

                  if (el.type === "empty") {
                    return (
                      <DraggablePhotoSlot key={el.id} slotKey={el.id} box={el} editable isCustom shape="square" showDimensions isSelected={selectedId === el.id} siblings={siblingsFor(el.id)} pageSize={PAGE_SIZE} onSnapGuides={setSnapGuides} onSelect={() => setSelectedId(el.id)} locked={el.locked} onBoxChange={patch => handleElementChange(el.id, patch)} onRemove={() => handleRemoveElement(el.id)} centerAction={selectedId === el.id && ( <div onMouseDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); setActionMenuOpenId(prev => prev === el.id ? null : el.id); }} style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", width:40, height:40, borderRadius:"50%", background:"rgba(20,18,15,0.85)", color:"white", fontSize:18, letterSpacing:2, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", zIndex:26 }}>•••</div>)}>
                        <div style={{ width:"100%", height:"100%", background:"#faf8f5", position:"relative" }}>
                          {actionMenuOpenId === el.id && (
                            <div onMouseDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()} style={{ position:"absolute", top:"55%", left:"50%", transform:"translateX(-50%)", background:"white", border:"1px solid #d6cfc7", borderRadius:5, boxShadow:"0 6px 18px rgba(0,0,0,0.15)", padding:6, display:"flex", flexDirection:"column", gap:2, zIndex:40, minWidth:130 }}>
                              <button onClick={() => { handleConvertEmptyBox(el.id, "text"); setActionMenuOpenId(null); }} style={{ padding:"8px 10px", fontSize:12, border:"none", background:"white", textAlign:"left", cursor:"pointer", borderRadius:3 }}>📝 Add text</button>
                              <button onClick={() => { handleConvertEmptyBox(el.id, "photo"); setActionMenuOpenId(null); }} style={{ padding:"8px 10px", fontSize:12, border:"none", background:"white", textAlign:"left", cursor:"pointer", borderRadius:3 }}>🖼 Add photo</button>
                            </div>
                          )}
                        </div>
                      </DraggablePhotoSlot>
                    );
                  }
                  if (el.type === "slot") {
                    return (
                      <DraggablePhotoSlot key={el.id} slotKey={el.id} box={el} editable isCustom shape={el.shape || "square"} showDimensions isSelected={selectedId === el.id} siblings={siblingsFor(el.id)} pageSize={PAGE_SIZE} onSnapGuides={setSnapGuides} onSelect={() => setSelectedId(el.id)} onBoxChange={patch => handleElementChange(el.id, patch)} onRemove={() => handleRemoveElement(el.id)} onRequestUpload={() => setActionMenuOpenId(prev => prev === el.id ? null : el.id)}>
                        <div style={{ width:"100%", height:"100%", position:"relative", background:"#f2ede7", display:"flex", alignItems:"center", justifyContent:"center" }}>
                          {el.placeholderUrl ? ( <img src={el.placeholderUrl} alt={el.label} style={{ width:"100%", height:"100%", objectFit:"cover" }} /> ) : ( <span style={{ fontSize:11, color:"#9a9186", textAlign:"center", padding:8 }}>{uploadingId === el.id ? "Uploading…" : (el.label || "photo")}</span> )}
                          <input id={`upload-${el.id}`} type="file" accept="image/*" style={{ display:"none" }} onChange={e => handleUploadPlaceholder(e, el.id)} />
                          {actionMenuOpenId === el.id && (
                            <div onMouseDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()} style={{ position:"absolute", top:"55%", left:"50%", transform:"translateX(-50%)", background:"white", border:"1px solid #d6cfc7", borderRadius:5, boxShadow:"0 6px 18px rgba(0,0,0,0.15)", padding:6, display:"flex", flexDirection:"column", gap:2, zIndex:40, minWidth:150, maxHeight:180, overflowY:"auto" }}>
                              <button onClick={() => { document.getElementById(`upload-${el.id}`).click(); setActionMenuOpenId(null); }} style={{ padding:"8px 10px", fontSize:12, border:"none", background:"white", textAlign:"left", cursor:"pointer", borderRadius:3 }}>📁 Browse files</button>
                            </div>
                          )}
                        </div>
                      </DraggablePhotoSlot>
                    );
                  }
                  return (
                    <DraggableText key={el.id} fieldKey={el.id} textValues={{}} editable isCustom showDimensions isSelected={selectedId === el.id} locked={el.locked} siblings={siblingsFor(el.id)} pageSize={PAGE_SIZE} onSnapGuides={setSnapGuides} defaultText={el.defaultText} className={`builder-${el.textType}`} textStyles={{ [el.id]: { fontFamily: el.fontFamily, fontSize: el.fontSize, fontWeight: el.fontWeight, fontStyle: el.fontStyle, color: el.color, textAlign: el.textAlign } }} box={el} onSelect={() => setSelectedId(el.id)} onBoxChange={patch => handleElementChange(el.id, patch)} onRemove={() => handleRemoveElement(el.id)} onTextChange={(id, val) => handleElementChange(el.id, { defaultText: val })} />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ── Inspector panel ── */}
        {!previewMode && (
          <div style={{ width: 260, boxSizing:"border-box", borderLeft:"1px solid #d6cfc7", background:"white", padding:20, flexShrink:0 }} onClick={e => e.stopPropagation()}>
            {!selectedEl ? ( <p style={{ fontSize:12, color:"#9a9186" }}>Select a box on the canvas to edit its properties.</p> ) : (
              <>
                {selectedEl.type === "qr" ? (
                  <>
                    <div style={{ fontSize:11, letterSpacing:"0.1em", textTransform:"uppercase", color:"#9a9186", marginBottom:12 }}>QR Code Box</div>
                    <div style={{ marginBottom:14 }}>
                      <label style={{ fontSize:11, color:"#8a8178", display:"block", marginBottom:6 }}>Default URL Link</label>
                      <input value={selectedEl.defaultUrl || ""} onChange={e => handleElementChange(selectedEl.id, { defaultUrl: e.target.value })} style={fieldStyle} placeholder="https://vrcollection.com" />
                    </div>
                    <div style={{ marginBottom:14 }}>
                      <label style={{ fontSize:11, color:"#8a8178", display:"block", marginBottom:6 }}>Size (px)</label>
                      <div style={{ display:"flex", gap:6 }}>
                        <input type="number" value={Math.round(selectedEl.width)} onChange={e => handleElementChange(selectedEl.id, { width: Number(e.target.value), height: Number(e.target.value) })} style={{ ...fieldStyle, width:"100%" }} />
                      </div>
                    </div>
                    <button onClick={() => handleRemoveElement(selectedEl.id)} style={dangerBtn}>Delete box</button>
                  </>
                ) : selectedEl.type === "slot" ? (
                  <>
                    <div style={{ fontSize:11, letterSpacing:"0.1em", textTransform:"uppercase", color:"#9a9186", marginBottom:12 }}>Photo / Shape Box</div>
                    <div style={{ marginBottom:14 }}>
                      <label style={{ fontSize:11, color:"#8a8178", display:"block", marginBottom:6 }}>Label</label>
                      <input value={selectedEl.label || ""} onChange={e => handleElementChange(selectedEl.id, { label: e.target.value })} style={fieldStyle} />
                    </div>
                    <div style={{ marginBottom:14 }}>
                      <label style={{ fontSize:11, color:"#8a8178", display:"block", marginBottom:6 }}>Shape</label>
                      <div style={{ display:"flex", gap:6 }}>
                        {["square","rounded","circle"].map(s => (
                          <button key={s} onClick={() => handleElementChange(selectedEl.id, { shape: s })} style={{ flex:1, padding:"6px 0", fontSize:11, border: (selectedEl.shape||"square")===s ? "2px solid #1a1714" : "1px solid #d6cfc7", background:"white", borderRadius:3, cursor:"pointer", textTransform:"capitalize" }}>{s}</button>
                        ))}
                      </div>
                    </div>
                    <div style={{ marginBottom:14 }}>
                      <label style={{ fontSize:11, color:"#8a8178", display:"block", marginBottom:6 }}>Size (px)</label>
                      <div style={{ display:"flex", gap:6 }}>
                        <input type="number" value={Math.round(selectedEl.width)} onChange={e => handleElementChange(selectedEl.id, { width: Number(e.target.value) })} style={{ ...fieldStyle, width:"50%" }} />
                        <input type="number" value={Math.round(selectedEl.height)} onChange={e => handleElementChange(selectedEl.id, { height: Number(e.target.value) })} style={{ ...fieldStyle, width:"50%" }} />
                      </div>
                    </div>
                    {selectedEl.placeholderUrl && ( <button onClick={() => handleElementChange(selectedEl.id, { placeholderUrl:"" })} style={dangerOutlineBtn}>Remove placeholder</button> )}
                    <button onClick={() => handleRemoveElement(selectedEl.id)} style={dangerBtn}>Delete box</button>
                  </>
                ) : selectedEl.type === "empty" ? (
                  <>
                    <div style={{ fontSize:11, letterSpacing:"0.1em", textTransform:"uppercase", color:"#9a9186", marginBottom:12 }}>Empty box</div>
                    <button onClick={() => handleRemoveElement(selectedEl.id)} style={dangerBtn}>Delete box</button>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize:11, letterSpacing:"0.1em", textTransform:"uppercase", color:"#9a9186", marginBottom:12 }}>{TEXT_PRESETS[selectedEl.textType]?.label || "Text"} box</div>
                    <div style={{ marginBottom:14 }}>
                      <label style={{ fontSize:11, color:"#8a8178", display:"block", marginBottom:6 }}>Placeholder text</label>
                      <textarea value={selectedEl.defaultText} onChange={e => handleElementChange(selectedEl.id, { defaultText: e.target.value })} rows={2} style={{ ...fieldStyle, resize:"none" }} />
                    </div>
                    <button onClick={() => handleRemoveElement(selectedEl.id)} style={dangerBtn}>Delete box</button>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <div style={{ display:"flex", justifyContent:"center", alignItems:"center", gap:6, padding:"20px 0" }}>
        {pages.map((_, i) => (
          <button key={i} onClick={() => { setActivePage(i); setSelectedId(null); setActionMenuOpenId(null); }}
            style={{ minWidth: i === 0 ? 60 : 28, height:28, borderRadius: i === 0 ? 14 : "50%", border: i === 0 ? "1px solid #c9a96e" : "1px solid #d6cfc7", background: i===activePage ? "#1a1714" : (i === 0 ? "#fbf3e6" : "white"), color: i===activePage ? "white" : (i === 0 ? "#c9a96e" : "#1a1714"), cursor:"pointer", fontSize:11, fontWeight: i===0 ? 600 : 400, padding: i === 0 ? "0 10px" : 0 }}>
            {i === 0 ? "Cover" : i+1}
          </button>
        ))}
      </div>
    </div>
  );
}

const fieldStyle = { width:"100%", padding:"6px 8px", border:"1px solid #d6cfc7", borderRadius:3, fontSize:12 };
const alignRowStyle = { display:"flex", alignItems:"center", gap:10, width:"100%", padding:"8px 6px", fontSize:12, border:"none", background:"white", textAlign:"left", cursor:"pointer", borderRadius:3, color:"#1a1714" };
const cornerBtnStyle = { padding:"8px 4px", fontSize:11, border:"1px solid #d6cfc7", background:"white", borderRadius:3, cursor:"pointer" };
const dangerBtn = { width:"100%", padding:"7px 0", fontSize:12, border:"none", color:"white", background:"#c0392b", borderRadius:3, cursor:"pointer" };
const dangerOutlineBtn = { width:"100%", padding:"7px 0", fontSize:12, border:"1px solid #f2c4c4", color:"#c0392b", background:"white", borderRadius:3, cursor:"pointer", marginBottom:8 };