import { useState, useEffect } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../../firebase/config";
import { getTemplateComponent } from "../../templates";
import { autoFitImage } from "../../components/EditorComponents"; 
import AdminNavBar from '../../components/AdminNavBar';
import { Rnd } from "react-rnd";
import ShapeQR from "../../components/ShapeQR";
import { TEMPLATES } from "../../data/templates";
import { A4Stage, getCanvasSize } from "../../components/A4Stage";
import { pickFile } from "../../utils/pickFile";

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
  const [addingToTrayCount, setAddingToTrayCount] = useState(0);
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

  useEffect(() => {
    const loadDefaults = async () => {
      setPhotos({}); setTextValues({}); setTextStyles({}); setPhotoBoxOverrides({}); setNewPage(0);
      setCoverImageUrl(""); setCoverExtrasColor("#000000");
      setElementsOverrides({}); setSelectedId(null);
      setPhotoTray([]); 
      setSelectedTrayItem(null);
      setActiveSlotForModal(null);
      setStatusMsg("Loading...");
      try {
        const snap = await getDoc(doc(db, "template_defaults", String(templateId)));
        if (snap.exists()) {
          const d = snap.data();
          if (d.photos) setPhotos(d.photos);
          if (d.textValues) setTextValues(d.textValues);
          if (d.textStyles) setTextStyles(d.textStyles);
          if (d.photoBoxOverrides) setPhotoBoxOverrides(d.photoBoxOverrides); 
          if (d.coverImageUrl) setCoverImageUrl(d.coverImageUrl);
          if (d.coverExtrasColor) setCoverExtrasColor(d.coverExtrasColor);
        }

        const overrideSnap = await getDoc(doc(db, "template_overrides", String(templateId)));
        if (overrideSnap.exists()) {
          const od = overrideSnap.data();
          if (od.elements) setElementsOverrides(od.elements);
        }
        setStatusMsg("");
      } catch (err) {
        console.error(err);
        setStatusMsg("Failed to load defaults");
      }
    };
    loadDefaults();
  }, [templateId]);

  const handleToggleGlobalWatermark = async () => {
    const nextVal = !globalWatermark;
    setGlobalWatermark(nextVal);
    try {
      await setDoc(doc(db, "settings", "global_config"), {
        showWatermarkGlobal: nextVal,
        updatedAt: serverTimestamp()
      }, { merge: true });
      setStatusMsg(`✓ Watermark ${nextVal ? "Enabled" : "Disabled"}`);
      setTimeout(() => setStatusMsg(""), 3000);
    } catch (err) {
      console.error(err);
      setStatusMsg("⚠ Failed to update global setting");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg("Saving updates...");
    try {
      await setDoc(doc(db, "template_defaults", String(templateId)), {
        photos, textValues, textStyles, photoBoxOverrides, coverImageUrl, coverExtrasColor, updatedAt: serverTimestamp()
      }, { merge: true });

      await setDoc(doc(db, "template_overrides", String(templateId)), {
        elements: elementsOverrides, updatedAt: serverTimestamp()
      }, { merge: true });

      setStatusMsg("✓ Saved live for all users");
      setTimeout(() => setStatusMsg(""), 3000);
    } catch (err) {
      console.error(err);
      setStatusMsg("⚠ Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleCoverImageUpload = () => {
    pickFile({
      onFiles: async (fileList) => {
        const file = fileList[0];
        if (!file) return;
        setStatusMsg("Uploading cover image...");
        try {
          const { blob } = await autoFitImage(file, 1200, 1600);
          const storageRef = ref(storage, `template-covers/${templateId}-${Date.now()}.jpg`);
          await uploadBytes(storageRef, blob);
          const url = await getDownloadURL(storageRef);
          setCoverImageUrl(url);
          setStatusMsg("Cover image ready");
        } catch (err) {
          console.error("Cover upload failed:", err);
          setStatusMsg("⚠ Cover upload failed");
        }
      },
    });
  };

  // ── PHOTO TRAY MANAGEMENT ──
  const handleAddToTray = () => {
    pickFile({
      multiple: true,
      onFiles: (fileList) => {
        const files = Array.from(fileList);
        if (files.length === 0) return;
        setAddingToTrayCount((prev) => prev + files.length);
        files.forEach((file) => {
          const reader = new FileReader();
          reader.onload = (ev) => {
            setPhotoTray((prev) => [...prev, { id: crypto.randomUUID(), dataUrl: ev.target.result, file, name: file.name }]);
            setAddingToTrayCount((prev) => Math.max(0, prev - 1));
          };
          reader.onerror = () => setAddingToTrayCount((prev) => Math.max(0, prev - 1));
          reader.readAsDataURL(file);
        });
      },
    });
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

  // ── UPLOAD WORKERS ──
  const triggerDirectUpload = (slotKey) => {
    setActiveSlotForModal(null);
    pickFile({
      onFiles: async (fileList) => {
        const file = fileList[0];
        if (!file) return;

        setPhotoUploadStatus(prev => ({ ...prev, [slotKey]: "uploading" }));
        try {
          const { blob } = await autoFitImage(file, 2400, 3200);
          const storageRef = ref(storage, `template-defaults/${templateId}/${slotKey}-${Date.now()}.jpg`);
          await uploadBytes(storageRef, blob);
          const url = await getDownloadURL(storageRef);

          setPhotos(prev => ({ ...prev, [slotKey]: url }));
          setPhotoBoxOverrides(prev => { const next = { ...prev }; delete next[slotKey]; return next; });
          setPhotoUploadStatus(prev => ({ ...prev, [slotKey]: "done" }));
        } catch (err) {
          console.error("Upload failed:", err);
          setPhotoUploadStatus(prev => ({ ...prev, [slotKey]: "error" }));
        }
      },
    });
  };

  const handleAssignFromTray = async (slotKey, trayItem) => {
    setActiveSlotForModal(null);
    setPhotoUploadStatus(prev => ({ ...prev, [slotKey]: "uploading" }));
    try {
      const { blob } = await autoFitImage(trayItem.file, 2400, 3200);
      const storageRef = ref(storage, `template-defaults/${templateId}/${slotKey}-${Date.now()}.jpg`);
      await uploadBytes(storageRef, blob);
      const url = await getDownloadURL(storageRef);

      setPhotos(prev => ({ ...prev, [slotKey]: url }));
      setPhotoBoxOverrides(prev => { const next = { ...prev }; delete next[slotKey]; return next; });
      setPhotoUploadStatus(prev => ({ ...prev, [slotKey]: "done" }));
    } catch (err) {
      console.error("Tray photo upload failed:", err);
      setPhotoUploadStatus(prev => ({ ...prev, [slotKey]: "error" }));
    }
  };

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
        defaultUrl: type === 'qr' && shape !== 'circle' ? "https://vrcollection.com" : "",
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

      {/* ── MODAL: TRAY SELECTION / DIRECT UPLOAD ── */}
      {activeSlotForModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(26,23,20,0.8)", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }} onClick={() => setActiveSlotForModal(null)}>
          <div style={{ background: "white", padding: 30, borderRadius: 8, width: 440, maxWidth: "90%", boxShadow: "0 24px 48px rgba(0,0,0,0.2)" }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: "0 0 8px 0", fontFamily: "'Playfair Display', serif", fontSize: 24, color: "#1a1714" }}>Select Photo</h3>
            <p style={{ margin: "0 0 20px 0", fontSize: 13, color: "#8a8178" }}>Upload a new file from your device, or choose one from your tray.</p>
            
            <button onClick={() => triggerDirectUpload(activeSlotForModal)} style={{ width: "100%", padding: "14px", background: "#1a1714", color: "white", border: "none", borderRadius: 4, cursor: "pointer", fontWeight: 600, fontSize: 13, marginBottom: 20 }}>
              + Upload from Device
            </button>

            {photoTray.length > 0 && (
              <>
                <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8a8178", marginBottom: 12, fontWeight: 600, borderTop: "1px solid #d6cfc7", paddingTop: 20 }}>
                  Or choose from Tray
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, maxHeight: 300, overflowY: "auto", paddingRight: 4 }}>
                  {photoTray.map(item => (
                    <img 
                      key={item.id} 
                      src={item.dataUrl} 
                      onClick={() => handleAssignFromTray(activeSlotForModal, item)} 
                      alt="tray"
                      style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover", cursor: "pointer", borderRadius: 4, border: "1px solid #d6cfc7" }} 
                    />
                  ))}
                </div>
              </>
            )}

            <div style={{ marginTop: 24, textAlign: "center" }}>
              <button onClick={() => setActiveSlotForModal(null)} style={{ padding: "8px 24px", background: "transparent", color: "#8a8178", border: "none", cursor: "pointer", fontWeight: 600, fontSize: 13, textDecoration: "underline" }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* TOP SETTINGS BAR */}
      <div style={{ padding: "12px 24px", background: "white", borderBottom: "1px solid #d6cfc7", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 65, zIndex: 99, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <h2 style={{ fontSize: 16, margin: 0, fontWeight: 600 }}>Master Editor</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 8, borderLeft: "1px solid #d6cfc7", paddingLeft: 16 }}>
            <div onClick={handleCoverImageUpload} style={{ width: 40, height: 52, borderRadius: 3, border: "1px solid #d6cfc7", backgroundImage: coverImageUrl ? `url(${coverImageUrl})` : "none", backgroundSize: "cover", backgroundPosition: "center", backgroundColor: "#f2ede7", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#8a8178" }}>
              {!coverImageUrl && "+"}
            </div>
            <button onClick={handleCoverImageUpload} style={{ padding: "8px 12px", border: "1px solid #d6cfc7", background: "white", borderRadius: 4, fontSize: 12, cursor: "pointer", color: "#1a1714" }}>
              {coverImageUrl ? "Change cover" : "Set cover image"}
            </button>
          </div>
          <select value={templateId} onChange={e => setTemplateId(Number(e.target.value))} style={{ padding: "8px 12px", border: "1px solid #d6cfc7", borderRadius: 4, fontFamily: "'DM Sans', sans-serif", fontSize: 13, maxWidth: 260 }}>
            {SORTED_CATEGORIES.map(cat => (
              <optgroup key={cat} label={cat}>
                {TEMPLATES_BY_CATEGORY[cat].map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#f2ede7", padding: "6px 12px", borderRadius: 6 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#1a1714" }}>Global Watermark:</span>
          <button 
            onClick={handleToggleGlobalWatermark}
            style={{ padding: "4px 10px", borderRadius: 4, border: "none", background: globalWatermark ? "#27ae60" : "#c0392b", color: "white", fontSize: 11, fontWeight: 600, cursor: "pointer" }}
          >
            {globalWatermark ? "ON (All Templates)" : "OFF"}
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#f2ede7", padding: 4, borderRadius: 6 }}>
          <button onClick={() => { setEditMode("content"); setSelectedId(null); }} style={{ padding: "8px 14px", border: "none", borderRadius: 4, background: editMode === "content" ? "white" : "transparent", color: editMode === "content" ? "#1a1714" : "#8a8178", fontSize: 12, fontWeight: 600, cursor: "pointer", boxShadow: editMode === "content" ? "0 2px 8px rgba(0,0,0,0.05)" : "none" }}>
            1. Edit Base Defaults
          </button>
          <button onClick={() => setEditMode("overlay")} style={{ padding: "8px 14px", border: "none", borderRadius: 4, background: editMode === "overlay" ? "white" : "transparent", color: editMode === "overlay" ? "#1a1714" : "#8a8178", fontSize: 12, fontWeight: 600, cursor: "pointer", boxShadow: editMode === "overlay" ? "0 2px 8px rgba(0,0,0,0.05)" : "none" }}>
            2. Add Layout Overlays
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, paddingRight: 16, borderRight: "1px solid #d6cfc7" }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#1a1714" }}>Color:</span>
            <input type="color" value={coverExtrasColor} onChange={e => setCoverExtrasColor(e.target.value)} style={{ width: 28, height: 28, border: "none", cursor: "pointer", background: "transparent", padding: 0 }} />
          </div>
          <span style={{ fontSize: 13, color: statusMsg.includes("⚠") ? "#c0392b" : "#5f8d6b", fontWeight: 500 }}>{statusMsg}</span>
          <button onClick={handleSave} disabled={saving} style={{ padding: "9px 20px", background: "#1a1714", color: "white", border: "none", borderRadius: 3, cursor: saving ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 13 }}>
            {saving ? "Saving..." : "Save Template Live"}
          </button>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "flex-start", padding: "30px", gap: 30, justifyContent: "center" }}>
        
        {/* ── LEFT SIDEBAR: PHOTO TRAY (Only in Content Mode) ── */}
        {editMode === "content" && (
          <div style={{ width: 280, background: "white", border: "1px solid #d6cfc7", borderRadius: 6, padding: 20, flexShrink: 0, position: "sticky", top: 140, maxHeight: "calc(100vh - 160px)", display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8a8178", marginBottom: 16, fontWeight: 600, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              Photo Tray
              {photoTray.length > 0 && (
                <button onClick={() => { setPhotoTray([]); setSelectedTrayItem(null); }} style={{ background: "transparent", border: "none", color: "#c0392b", fontSize: 10, cursor: "pointer", fontWeight: 600, padding: 0 }}>Clear All</button>
              )}
            </div>
            
            <button onClick={handleAddToTray} disabled={addingToTrayCount > 0} style={{ padding: "10px", border: "1px dashed #b6874a", background: "#fdfaf5", color: "#b6874a", borderRadius: 4, cursor: addingToTrayCount > 0 ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 500, width: "100%", marginBottom: 16, flexShrink: 0 }}>
              {addingToTrayCount > 0 ? `Adding ${addingToTrayCount}...` : "+ Select Photos"}
            </button>

            <div style={{ overflowY: "auto", flex: 1, paddingRight: 4 }}>
              {photoTray.length === 0 && addingToTrayCount === 0 ? (
                <div style={{ fontSize: 12, color: "#8a8178", textAlign: "center", marginTop: 20, lineHeight: 1.5 }}>
                  Click <strong>+ Select Photos</strong> to load images into the tray.<br/><br/>Then, click any tray image to select it, and tap an empty slot on the canvas to place it instantly!
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {photoTray.map(item => {
                    const isSelected = selectedTrayItem?.id === item.id;
                    return (
                      <div 
                        key={item.id} 
                        style={{ 
                          position: "relative", width: "100%", aspectRatio: "1 / 1", cursor: "pointer",
                          border: isSelected ? "3px solid #c9a96e" : "1px solid #d6cfc7", borderRadius: 4,
                          boxShadow: isSelected ? "0 4px 12px rgba(201,169,110,0.4)" : "none",
                          transform: isSelected ? "scale(1.02)" : "scale(1)", transition: "all 0.1s"
                        }}
                        onClick={() => setSelectedTrayItem(isSelected ? null : item)}
                      >
                        <img src={item.dataUrl} alt="tray" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 2 }} />
                        <button onClick={(e) => { e.stopPropagation(); handleRemoveFromTray(item.id); }} style={{ position: "absolute", top: -6, right: -6, width: 22, height: 22, borderRadius: "50%", background: "#1a1714", color: "white", border: "none", fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 4px rgba(0,0,0,0.2)" }}>✕</button>
                      </div>
                    );
                  })}
                  {Array.from({ length: addingToTrayCount }).map((_, i) => (
                    <div key={i} style={{ width: "100%", aspectRatio: "1 / 1", borderRadius: 4, border: "1px dashed #d6cfc7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#8a8178", background: "#faf8f5" }}>...</div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="admin-stage-wrap" style={{ display: "flex", flexDirection: "column", alignItems: "center", minHeight: "80vh", width: "100%", maxWidth: 900 }} onClick={() => setSelectedId(null)}>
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
                        <ShapeQR url={el.defaultUrl || "https://vrcollection.com"} color="#111" size="100%" bgColor="#ffffff" />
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

        {/* ── RIGHT SIDEBAR: OVERLAY TOOLS (Only in Overlay Mode) ── */}
        {editMode === "overlay" && (
          <div style={{ width: 260, background: "white", border: "1px solid #d6cfc7", borderRadius: 6, padding: 20, flexShrink: 0, position: "sticky", top: 140 }}>
            <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8a8178", marginBottom: 16, fontWeight: 600 }}>Add Overlay</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
              <button onClick={() => handleAddOverride("qr")} style={actionBtn}>+ QR Code</button>
              <button onClick={() => handleAddOverride("slot", "circle")} style={actionBtn}>+ NFC Circle Slot</button>
              <button onClick={() => handleAddOverride("slot", "square")} style={actionBtn}>+ Photo Box</button>
              <button onClick={() => handleAddOverride("text")} style={actionBtn}>+ Text Box</button>
            </div>

            {selectedOverride && (
              <div style={{ borderTop: "1px dashed #d6cfc7", paddingTop: 20 }}>
                <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8a8178", marginBottom: 16, fontWeight: 600 }}>Edit Selected</div>

                {selectedOverride.type === "qr" && (
                  <div style={{ marginBottom: 14 }}>
                    <label style={labelStyle}>Default URL</label>
                    <input value={selectedOverride.defaultUrl || ""} onChange={e => handleOverrideChange(selectedId, { defaultUrl: e.target.value })} style={inputStyle} />
                  </div>
                )}

                {selectedOverride.type === "slot" && (
                  <div style={{ marginBottom: 14 }}>
                    <label style={labelStyle}>Placeholder Label</label>
                    <input value={selectedOverride.label || ""} onChange={e => handleOverrideChange(selectedId, { label: e.target.value })} style={inputStyle} />
                  </div>
                )}

                {selectedOverride.type === "text" && (
                  <>
                    <div style={{ marginBottom: 14 }}>
                      <label style={labelStyle}>Text Content</label>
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

                <button onClick={() => handleRemoveOverride(selectedId)} style={{ width: "100%", padding: "8px 0", background: "#c0392b", color: "white", border: "none", borderRadius: 3, cursor: "pointer", fontSize: 12, marginTop: 8 }}>Delete Overlay</button>
              </div>
            )}
            {!selectedOverride && <div style={{ fontSize: 12, color: "#9a9186", fontStyle: "italic", borderTop: "1px dashed #d6cfc7", paddingTop: 20 }}>Select an element on the canvas to edit its properties.</div>}
          </div>
        )}
      </div>
    </div>
  );
}

const actionBtn = { padding: "10px", background: "white", border: "1px solid #d6cfc7", borderRadius: 4, cursor: "pointer", fontSize: 12, fontWeight: 500, color: "#1a1714", textAlign: "left", display: "block", width: "100%", transition: "border-color 0.15s" };
const labelStyle = { fontSize: 11, color: "#8a8178", display: "block", marginBottom: 6 };
const inputStyle = { width: "100%", padding: "8px 10px", border: "1px solid #d6cfc7", borderRadius: 3, fontSize: 12, fontFamily: "'DM Sans', sans-serif" };