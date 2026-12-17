// DefaultTemplate

import {
  StyledInput,
  StyledTextarea,
  PhotoZone,
  DraggableElement,
  QRVisual,
  autoFitImage,
  uploadPhotoToStorage,
} from "../components/EditorComponents"; // ⚠️ adjust this path if needed

export default function DefaultTemplate(props) {
  const {
    currentPage, activePage, d, ts, sf, sts,
    handlePhoto, removePhoto, TEMPLATE,
    qrUrl, setQrUrl,
    nfc, setNfc, videoFile, videoError, handleVideo,
    selectedElement, setSelectedElement, updateElement,
    draftId, // ← new prop passed down from Personalisation.jsx
  } = props;

  // Cover and back-cover pages use inline file inputs (not PhotoZone) for
  // their full-bleed photo swap. These previously called autoFitImage and
  // stopped at the data URL. Now they crop first, then upload to Storage,
  // and only call handlePhoto once the persisted download URL is ready.
  const handleInlinePhoto = async (file, pageId, slot, fitW, fitH, slotKey) => {
    if (!file) return;
    const { blob } = await autoFitImage(file, fitW, fitH);
    try {
      const downloadUrl = await uploadPhotoToStorage(blob, draftId, slotKey);
      handlePhoto(pageId, slot, downloadUrl);
    } catch (err) {
      console.error("Cover photo upload failed:", err);
    }
  };

  return (
    <>
      {/* ── COVER PAGE ─────────────────────────────────────────────── */}
      {currentPage.type === "cover" && (
        <div className="page-spread" style={{ maxWidth: 480 }}>
          <div
            className="cover-spread"
            style={{
              background: d.photos && d.photos[0] ? "transparent" : TEMPLATE.bg,
              minHeight: 580,
            }}
          >
            {d.photos && d.photos[0] && (
              <img src={d.photos[0]} alt="" className="cover-bg-img" />
            )}
            {d.photos && d.photos[0] && <div className="cover-bg-overlay" />}

            {!(d.photos && d.photos[0]) && (
              <div className="cover-photo-prompt">
                <div className="cover-photo-prompt-icon">📷</div>
                <div className="cover-photo-prompt-text">Upload cover photo</div>
                <input
                  type="file"
                  accept="image/*"
                  style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer", width: "100%", height: "100%" }}
                  onChange={e =>
                    handleInlinePhoto(
                      e.target.files[0],
                      currentPage.id, 0,
                      2400, 3200,
                      `page-${currentPage.id}-slot-0`
                    )
                  }
                />
              </div>
            )}

            {d.photos && d.photos[0] && (
              <button
                className="photo-zone-remove"
                style={{ position: "absolute", top: 12, right: 12, zIndex: 5, opacity: 1 }}
                onClick={() => removePhoto(currentPage.id, 0)}
              >
                ✕
              </button>
            )}

            <div className="cover-content cover-top" style={{ position: "relative", zIndex: 2 }}>
              <span className="cover-vol">{TEMPLATE.vol}</span>
              {d.photos && d.photos[0] && (
                <label style={{ cursor: "pointer", fontSize: 11, color: "rgba(255,255,255,0.5)", letterSpacing: "0.08em", position: "relative" }}>
                  Change photo
                  <input
                    type="file"
                    accept="image/*"
                    style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
                    onChange={e =>
                      handleInlinePhoto(
                        e.target.files[0],
                        currentPage.id, 0,
                        2400, 3200,
                        `page-${currentPage.id}-slot-0`
                      )
                    }
                  />
                </label>
              )}
            </div>

            <div className="cover-content cover-mid" style={{ position: "relative", zIndex: 2, flex: 1 }} />

            <div className="cover-content cover-bot" style={{ position: "relative", zIndex: 2 }}>
              <div className="cover-cat">{TEMPLATE.category}</div>
              <StyledInput
                pageId={currentPage.id} fieldKey="title"
                className="spread-input spread-heading"
                extraStyle={{ color: "white", fontSize: 28, padding: "4px 8px" }}
                placeholder="Your magazine title…" value={d.title}
                onChange={v => sf("title", v)} textStyles={ts} onStyleChange={sts}
              />
              <StyledInput
                pageId={currentPage.id} fieldKey="subtitle"
                className="spread-input spread-subheading"
                extraStyle={{ color: "rgba(255,255,255,0.5)", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase" }}
                placeholder="Your subtitle or institution…" value={d.subtitle}
                onChange={v => sf("subtitle", v)} textStyles={ts} onStyleChange={sts}
              />
              <StyledTextarea
                pageId={currentPage.id} fieldKey="dedication" rows={2}
                extraStyle={{ color: "rgba(255,255,255,0.65)", fontSize: 11, fontStyle: "italic", borderLeft: "2px solid rgba(201,169,110,0.5)", paddingLeft: 10, marginTop: 10, background: "rgba(0,0,0,0.15)" }}
                placeholder="Your dedication message…" value={d.dedication}
                onChange={v => sf("dedication", v)} textStyles={ts} onStyleChange={sts}
              />
            </div>
          </div>
        </div>
      )}

      {/* ── DEDICATION PAGE ────────────────────────────────────────── */}
      {currentPage.type === "dedication" && (
        <div className="page-spread">
          <div className="inner-spread">
            <div className="spread-page">
              <PhotoZone
                photo={d.photos && d.photos[0]}
                onUpload={url => handlePhoto(currentPage.id, 0, url)}
                onRemove={() => removePhoto(currentPage.id, 0)}
                sizeClass="photo-full"
                label="Add left photo"
                autoFitW={1600} autoFitH={2400}
                draftId={draftId}
                slotKey={`page-${currentPage.id}-slot-0`}
              />
              <div className="spread-page-num">{activePage + 1}</div>
            </div>
            <div className="spread-page">
              <StyledInput
                pageId={currentPage.id} fieldKey="heading"
                className="spread-input spread-heading"
                placeholder="Opening title…"
                value={d.heading} onChange={v => sf("heading", v)}
                textStyles={ts} onStyleChange={sts}
              />
              <div className="spread-divider" />
              <StyledTextarea
                pageId={currentPage.id} fieldKey="dedication" rows={8}
                extraStyle={{ flex: 1 }}
                placeholder="Write your dedication or opening message here…"
                value={d.dedication} onChange={v => sf("dedication", v)}
                textStyles={ts} onStyleChange={sts}
              />
              <PhotoZone
                photo={d.photos && d.photos[1]}
                onUpload={url => handlePhoto(currentPage.id, 1, url)}
                onRemove={() => removePhoto(currentPage.id, 1)}
                sizeClass="photo-half"
                label="Add accent photo"
                autoFitW={1200} autoFitH={1200}
                draftId={draftId}
                slotKey={`page-${currentPage.id}-slot-1`}
              />
              <div className="spread-page-num">{activePage + 2}</div>
            </div>
          </div>
        </div>
      )}

      {/* ── CONTENT PAGES ──────────────────────────────────────────── */}
      {currentPage.type === "content" && (
        <div className="page-spread">
          <div className="inner-spread">
            <div className="spread-page">
              <div className="draggable-canvas">
                <DraggableElement
                  id={`photo-${currentPage.id}-0`}
                  initialPos={
                    props.pageData[currentPage.id].elements?.[`photo-${currentPage.id}-0`] ||
                    { x: 10, y: 10, width: 260, height: 200 }
                  }
                  onUpdate={(elementId, data) => updateElement(currentPage.id, elementId, data)}
                  selected={selectedElement === `photo-${currentPage.id}-0`}
                  onSelect={setSelectedElement}
                >
                  <PhotoZone
                    photo={d.photos?.[0]}
                    onUpload={url => handlePhoto(currentPage.id, 0, url)}
                    onRemove={() => removePhoto(currentPage.id, 0)}
                    label="Drag & resize me"
                    autoFitW={2400} autoFitH={1600}
                    draftId={draftId}
                    slotKey={`page-${currentPage.id}-slot-0`}
                  />
                </DraggableElement>
              </div>
              <div className="spread-page-num">{activePage + 1}</div>
            </div>
            <div className="spread-page">
              <div style={{ fontSize: 10, fontWeight: 500, color: "#c9a96e", letterSpacing: "0.18em", textTransform: "uppercase" }}>
                {TEMPLATE.sections[currentPage.sectionIndex]}
              </div>
              <StyledInput
                pageId={currentPage.id} fieldKey="heading"
                className="spread-input spread-heading"
                placeholder="Section heading…"
                value={d.heading} onChange={v => sf("heading", v)}
                textStyles={ts} onStyleChange={sts}
              />
              <StyledInput
                pageId={currentPage.id} fieldKey="subheading"
                className="spread-input spread-subheading"
                placeholder="Subheading or date…"
                value={d.subheading} onChange={v => sf("subheading", v)}
                textStyles={ts} onStyleChange={sts}
              />
              <div className="spread-divider" />
              <StyledTextarea
                pageId={currentPage.id} fieldKey="body" rows={10}
                extraStyle={{ flex: 1 }}
                placeholder={`Write your content for "${TEMPLATE.sections[currentPage.sectionIndex]}" here…`}
                value={d.body} onChange={v => sf("body", v)}
                textStyles={ts} onStyleChange={sts}
              />
              <PhotoZone
                photo={d.photos && d.photos[3]}
                onUpload={url => handlePhoto(currentPage.id, 3, url)}
                onRemove={() => removePhoto(currentPage.id, 3)}
                sizeClass="photo-wide"
                label="Bottom accent photo"
                autoFitW={2400} autoFitH={1400}
                draftId={draftId}
                slotKey={`page-${currentPage.id}-slot-3`}
              />
              <div className="spread-page-num">{activePage + 2}</div>
            </div>
          </div>
        </div>
      )}

      {/* ── GALLERY PAGE ───────────────────────────────────────────── */}
      {currentPage.type === "gallery" && (
        <div className="page-spread">
          <div className="inner-spread">
            <div className="spread-page">
              <PhotoZone
                photo={d.photos && d.photos[0]}
                onUpload={url => handlePhoto(currentPage.id, 0, url)}
                onRemove={() => removePhoto(currentPage.id, 0)}
                sizeClass="photo-full"
                label="Large photo"
                autoFitW={2400} autoFitH={1600}
                draftId={draftId}
                slotKey={`page-${currentPage.id}-slot-0`}
              />
              <div className="spread-page-num">{activePage + 1}</div>
            </div>
            <div className="spread-page">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, flex: 1 }}>
                {[1, 2, 3, 4].map(slot => (
                  <PhotoZone
                    key={slot}
                    photo={d.photos && d.photos[slot]}
                    onUpload={url => handlePhoto(currentPage.id, slot, url)}
                    onRemove={() => removePhoto(currentPage.id, slot)}
                    sizeClass="photo-half"
                    label={`Photo ${slot + 1}`}
                    autoFitW={1200} autoFitH={1200}
                    draftId={draftId}
                    slotKey={`page-${currentPage.id}-slot-${slot}`}
                  />
                ))}
              </div>
              <StyledInput
                pageId={currentPage.id} fieldKey="body"
                className="spread-input"
                placeholder="Caption or note…"
                extraStyle={{ marginTop: 8 }}
                value={d.body} onChange={v => sf("body", v)}
                textStyles={ts} onStyleChange={sts}
              />
              <div className="spread-page-num">{activePage + 2}</div>
            </div>
          </div>
        </div>
      )}

      {/* ── QR PAGE ────────────────────────────────────────────────── */}
      {currentPage.type === "qr" && (
        <div className="page-spread" style={{ maxWidth: 480 }}>
          <div className="qr-spread">
            <div className="qr-spread-title">Scan to explore more</div>
            <div className="qr-spread-box">
              <QRVisual url={qrUrl} size={124} />
            </div>
            <input
              className="qr-url-input"
              placeholder="Paste your URL here (YouTube, Instagram, Google Drive…)"
              value={qrUrl}
              onChange={e => setQrUrl(e.target.value)}
            />
            <div className="qr-hint">
              Anyone who scans this QR code in your printed magazine will be taken to this link.
            </div>
          </div>
        </div>
      )}

      {/* ── BACK COVER ─────────────────────────────────────────────── */}
      {currentPage.type === "backcover" && (
        <div className="page-spread" style={{ maxWidth: 480 }}>
          <div
            className="cover-spread"
            style={{ background: TEMPLATE.bg, minHeight: 580, alignItems: "center", justifyContent: "center", gap: 20 }}
          >
            {d.photos && d.photos[0] && (
              <img src={d.photos[0]} alt="" className="cover-bg-img" />
            )}
            {d.photos && d.photos[0] && <div className="cover-bg-overlay" />}

            <div style={{ position: "relative", zIndex: 2, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: "100%", padding: 32 }}>
              <div style={{ fontFamily: "Playfair Display,serif", fontSize: 20, fontStyle: "italic", color: "rgba(255,255,255,0.8)" }}>
                Mém<span style={{ color: "#c9a96e" }}>oire</span>
              </div>
              <StyledTextarea
                pageId={currentPage.id} fieldKey="body" rows={3}
                extraStyle={{ color: "rgba(255,255,255,0.65)", fontSize: 13, fontStyle: "italic", textAlign: "center", background: "rgba(0,0,0,0.15)", border: "none", borderTop: "1px solid rgba(201,169,110,0.3)", borderBottom: "1px solid rgba(201,169,110,0.3)", padding: "14px 16px" }}
                placeholder="A final note or quote…" value={d.body}
                onChange={v => sf("body", v)} textStyles={ts} onStyleChange={sts}
              />
              {!d.photos?.[0] && (
                <label style={{ cursor: "pointer", fontSize: 12, color: "rgba(255,255,255,0.4)", letterSpacing: "0.08em", position: "relative", marginTop: 8 }}>
                  + Add back cover photo (optional)
                  <input
                    type="file"
                    accept="image/*"
                    style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
                    onChange={e =>
                      handleInlinePhoto(
                        e.target.files[0],
                        currentPage.id, 0,
                        2400, 3200,
                        `page-${currentPage.id}-slot-0`
                      )
                    }
                  />
                </label>
              )}
              <div style={{ marginTop: 16, width: "100%" }}>
                <div className="nfc-toggle-row-spread" style={{ margin: "0 auto" }}>
                  <span className="nfc-toggle-label">📱 Add NFC chip (+R39)</span>
                  <button className={`toggle-sw ${nfc ? "on" : ""}`} onClick={() => setNfc(n => !n)}>
                    <div className="toggle-knob" />
                  </button>
                </div>
                {nfc && (
                  <div style={{ marginTop: 12, width: "100%" }}>
                    <div className={`upload-zone ${videoFile ? "has-file" : ""}`} style={{ margin: "0 auto" }}>
                      <input type="file" accept="video/mp4,video/quicktime" onChange={handleVideo} />
                      <div className="upload-zone-icon">{videoFile ? "🎬" : "⬆️"}</div>
                      <div className="upload-zone-title">{videoFile ? "Video uploaded" : "Upload NFC video"}</div>
                      <div className="upload-zone-desc">MP4 or MOV · Max 500MB</div>
                      {videoFile && <div className="upload-zone-file">✓ {videoFile.name}</div>}
                      {videoError && <div className="upload-zone-error">⚠ {videoError}</div>}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}