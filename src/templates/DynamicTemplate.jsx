import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements"; // Adjust path if needed
import { QRCodeSVG } from 'qrcode.react'; // ── ADDED IMPORT ──

const DESIGN_WIDTH = 794;
const DESIGN_HEIGHT = 1123;
const PAGE_SIZE = { width: DESIGN_WIDTH, height: DESIGN_HEIGHT };

export default function DynamicTemplate({
  templateDoc, // The layout fetched from Firestore (passed down from Personalisation.jsx)
  photos,
  textValues,
  textStyles,
  editable,
  initialPage = 0,
  onPageChange,
  photoUploadStatus,
  
  // Custom user-added boxes (optional for this context but required by contract)
  
  onRemovePhotoBox,
  onPhotoBoxChange,
  
  onTextBoxOverrideChange,
  
  onPhotoSlotClick,
  onTextChange,
}) {
  const pages = templateDoc?.pages || [];
  const currentPageEls = pages[initialPage]?.elements || [];

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      
      {/* ── CANVAS ── */}
      <div style={{ 
        width: DESIGN_WIDTH, 
        height: DESIGN_HEIGHT, 
        background: "white", 
        position: "relative", 
        boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
        overflow: "hidden" 
      }}>
        
        {currentPageEls.map(el => {
          
          if (el.type === "slot") {
            const hasPhoto = !!photos[el.id];
            const isUploading = photoUploadStatus?.[el.id] === "uploading";
            
            return (
              <DraggablePhotoSlot
                key={el.id}
                slotKey={el.id}
                box={el}
                editable={editable}
                isCustom={false} 
                shape={el.shape || "square"}
                locked={el.locked}
                pageSize={PAGE_SIZE}
                onBoxChange={(patch) => onPhotoBoxChange?.(el.id, patch, false)}
                onRequestUpload={() => onPhotoSlotClick?.(el.id)}
                onClearPhoto={() => onRemovePhotoBox?.(el.id)}
              >
                <div style={{ 
                  width: "100%", height: "100%", 
                  background: "#f2ede7", display: "flex", 
                  alignItems: "center", justifyContent: "center",
                  position: "relative",
                  // ── ADDED RADIUS LOGIC FOR CIRCLES ──
                  borderRadius: el.shape === "circle" ? "50%" : el.shape === "rounded" ? "20px" : "0px",
                  overflow: "hidden"
                }}>
                  {hasPhoto ? (
                     <img src={photos[el.id]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : el.placeholderUrl ? (
                     <img src={el.placeholderUrl} alt="placeholder" style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.5 }} />
                  ) : (
                     <span style={{ fontSize: 11, color: "#9a9186" }}>{el.label || "photo"}</span>
                  )}
                  {isUploading && (
                    <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 500 }}>
                      Uploading…
                    </div>
                  )}
                </div>
              </DraggablePhotoSlot>
            );
          }
          
          if (el.type === "text") {
             return (
               <DraggableText
                 key={el.id}
                 fieldKey={el.id}
                 box={el}
                 editable={editable}
                 isCustom={false}
                 locked={el.locked !== false} // Text structural boxes are locked by default in your convention
                 pageSize={PAGE_SIZE}
                 defaultText={el.defaultText}
                 textValues={textValues}
                 textStyles={{
                   [el.id]: {
                     fontFamily: el.fontFamily,
                     fontSize: el.fontSize,
                     fontWeight: el.fontWeight,
                     fontStyle: el.fontStyle,
                     color: el.color,
                     textAlign: el.textAlign,
                     ...(textStyles[el.id] || {})
                   }
                 }}
                 onTextChange={onTextChange}
                 onBoxChange={(patch) => onTextBoxOverrideChange?.(el.id, patch)}
               />
             );
          }

          // ── ADDED QR LOGIC ──
          if (el.type === "qr") {
            const commonStyle = { 
              position: "absolute", 
              left: el.x, 
              top: el.y, 
              width: el.width, 
              height: el.height,
              transform: `rotate(${el.rotation||0}deg)` 
            };
            
            return (
              <div key={el.id} style={commonStyle}>
                <QRCodeSVG 
                  value={el.defaultUrl || "https://vrcollection.com"} 
                  size={el.width} 
                  bgColor={"#ffffff"} 
                  fgColor={"#1a1714"} 
                  level={"M"} 
                  includeMargin={false} 
                  style={{ width: '100%', height: '100%' }} 
                />
              </div>
            );
          }
          
          return null; // Ignore "empty" boxes on the consumer side
        })}
      </div>

      {/* ── PAGE NAVIGATION ── */}
      <div style={{ display: "flex", gap: 8, marginTop: 24, flexWrap: "wrap", justifyContent: "center", maxWidth: 600 }}>
        {pages.map((_, i) => (
          <button
            key={i}
            onClick={() => onPageChange(i)}
            style={{
              padding: i === 0 ? "6px 14px" : "6px",
              minWidth: i === 0 ? "auto" : 32,
              height: 32,
              borderRadius: i === 0 ? 16 : "50%",
              border: initialPage === i ? "1px solid #1a1714" : "1px solid #d6cfc7",
              background: initialPage === i ? "#1a1714" : "white",
              color: initialPage === i ? "white" : "#1a1714",
              fontSize: 12,
              fontWeight: 500,
              cursor: "pointer"
            }}
          >
            {i === 0 ? "Cover" : i + 1}
          </button>
        ))}
      </div>

    </div>
  );
}
// Attach the page count dynamically so Personalisation.jsx can read it for progress bars/pricing
DynamicTemplate.PAGE_COUNT = 1;