import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase/config";
import { getTemplateComponent, usesNewContract } from "../../templates";
import { getCanvasSize } from "../../components/A4Stage";
import ShapeQR from "../../components/ShapeQR"; 
import { MagazineDesignProvider, getDesign } from "../../magazine/design";

export default function AdminPrintView() {
  const { orderId } = useParams();
  const [data, setData] = useState(null);
  const [elementsOverrides, setElementsOverrides] = useState({}); 
  const [isPreparingPrint, setIsPreparingPrint] = useState(false);
  const [printBarcodeColor, setPrintBarcodeColor] = useState("#000000");
  const [showWatermarkGlobal, setShowWatermarkGlobal] = useState(true);

  useEffect(() => {
    const fetchGlobalSettings = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "global_config"));
        if (snap.exists() && typeof snap.data().showWatermarkGlobal === "boolean") {
          setShowWatermarkGlobal(snap.data().showWatermarkGlobal);
        }
      } catch (err) {
        console.error("Failed to load global config:", err);
      }
    };
    fetchGlobalSettings();
  }, []);

  useEffect(() => {
    const fetchOrderAndOverrides = async () => {
      try {
        const snap = await getDoc(doc(db, "orders", orderId));
        if (snap.exists()) {
          const orderData = snap.data();
          setData(orderData);

          let initialColor = orderData.barcodeColor || "#000000";
          if (initialColor === "black") initialColor = "#000000";
          if (initialColor === "white") initialColor = "#ffffff";
          setPrintBarcodeColor(initialColor);

          const normalizedTemplateId = typeof orderData.templateId === "string" && !isNaN(orderData.templateId)
            ? Number(orderData.templateId)
            : orderData.templateId;

          const overrideSnap = await getDoc(doc(db, "template_overrides", String(normalizedTemplateId)));
          if (overrideSnap.exists()) {
            setElementsOverrides(overrideSnap.data().elements || {});
          }
        } else {
          console.error("No order found for id:", orderId);
        }
      } catch (err) {
        console.error("Failed to fetch order or overrides:", err);
      }
    };
    fetchOrderAndOverrides();
  }, [orderId]);

  useEffect(() => {
    if (data) {
      const safeName = (data.shipping?.firstName + "_" + data.shipping?.lastName || "customer")
        .replace(/[^a-zA-Z0-9_]/g, "");
      document.title = `${orderId}_${safeName}`;
    }
    return () => { document.title = "Mémoire Create Admin"; };
  }, [data, orderId]);

  const handlePrint = () => {
    setIsPreparingPrint(true);
    setTimeout(() => {
      window.print();
      setIsPreparingPrint(false);
    }, 300);
  };

  if (!data) return <div style={{ padding: 40 }}>Loading print view...</div>;

  const normalizedTemplateId = typeof data.templateId === "string" && !isNaN(data.templateId)
    ? Number(data.templateId)
    : data.templateId;

  const TemplateRenderer = getTemplateComponent(normalizedTemplateId);
  const isOldContract = typeof normalizedTemplateId === "number" && !usesNewContract(normalizedTemplateId);

  if (isOldContract) {
    return (
      <div style={{ padding: 40, fontFamily: "sans-serif" }}>
        ⚠ This order used template #{normalizedTemplateId}, which uses the old rendering contract
        and isn't yet supported in the print view. Let's wire this template up separately.
      </div>
    );
  }
  
  const totalPages = data.pageCount || 12;
  const { width: stageWidth, height: stageHeight } = getCanvasSize(normalizedTemplateId);

  const A4_PX_W = 210 * 96 / 25.4;
  const A4_PX_H = 297 * 96 / 25.4;
  const printScale = Math.max(A4_PX_W / stageWidth, A4_PX_H / stageHeight);

  // ── 1. THE PERFECT EDITORIAL BARCODE & WATERMARK ──
  const renderCoverExtras = (pageIndex) => {
    const isFront = pageIndex === 0;
    const isBack = pageIndex === totalPages - 1;
    if (!isFront && !isBack) return null;

    const contentColor = printBarcodeColor; 
    const isWhite = contentColor.toLowerCase() === "#ffffff" || contentColor === "white";
    const borderColor = isWhite ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.4)";
    const boxBgColor = isWhite ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.3)";

    const barcodeFrontState = data.barcodeFront !== undefined ? data.barcodeFront : false;
    const barcodeBackState = data.barcodeBack !== undefined ? data.barcodeBack : (data.showBarcode !== false);
    const shouldShowBarcode = (isFront && barcodeFrontState) || (isBack && barcodeBackState);

    return (
      <div style={{
        position: "absolute",
        bottom: 35,
        left: isFront ? 40 : "auto",
        right: isBack ? 40 : "auto",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        zIndex: 100,
        pointerEvents: "none"
      }}>
        {shouldShowBarcode && (
          <div style={{
            width: 150,
            border: `1px solid ${borderColor}`,
            background: boxBgColor,
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            padding: "10px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            borderRadius: 2
          }}>
            <div style={{
              width: "100%", height: 28,
              background: `repeating-linear-gradient(to right, ${contentColor}, ${contentColor} 2px, transparent 2px, transparent 4px, ${contentColor} 4px, ${contentColor} 7px, transparent 7px, transparent 9px)`,
              opacity: 0.95
            }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 8, fontFamily: "'DM Sans', sans-serif", color: contentColor, letterSpacing: "0.15em", fontWeight: 600 }}>
              <span>{String(normalizedTemplateId).padStart(4, '0')}</span>
              <span>MAG</span>
            </div>
          </div>
        )}

        {showWatermarkGlobal && (
          <div style={{
            width: 150,
            textAlign: isFront ? "left" : "right",
            fontSize: 10.5,
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: 500,
            color: contentColor,
            letterSpacing: "0.08em",
          }}>
            Memoirecreate.co.za
          </div>
        )}
      </div>
    );
  };

  // ── 2. PRINT-SAFE CUSTOM OVERLAYS ──
  const renderOverridesOverlay = (pageIndex) => (
    <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 100 }}>
      {Object.entries(elementsOverrides)
        .filter(([, el]) => el.page === pageIndex)
        .map(([id, el]) => {
          
          if (el.type === "qr") {
            if (data.nfc === false) return null;
            const isCircle = el.shape === "circle";
            return (
              <div key={id} style={{ position: "absolute", left: el.x, top: el.y, width: el.width, height: el.height, borderRadius: isCircle ? "50%" : 0, overflow: "hidden" }}>
                <ShapeQR url={el.defaultUrl || "https://vrcollection.com"} color="#17140f" size="100%" />
              </div>
            );
          }
          
          if (el.type === "slot") {
            const url = data.photos?.[id];
            if (!url) return null;
            return (
              <div key={id} style={{ position: "absolute", left: el.x, top: el.y, width: el.width, height: el.height, borderRadius: el.shape === "circle" ? "50%" : el.shape === "rounded" ? "20px" : 0, overflow: "hidden" }}>
                <img src={url} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="" />
              </div>
            );
          }
          
          if (el.type === "text") {
            const val = data.textValues?.[id] || el.defaultText;
            const ts = data.textStyles?.[id] || {};
            return (
              <div key={id} style={{ position: "absolute", left: el.x, top: el.y, width: el.width, height: el.height || "auto", fontSize: ts.fontSize || el.fontSize, fontFamily: ts.fontFamily || el.fontFamily, color: ts.color || el.color, textAlign: ts.textAlign || el.textAlign, whiteSpace: "pre-wrap" }}>
                {val}
              </div>
            );
          }
          
          return null;
        })}
    </div>
  );

  return (
    <div className="admin-print-root">
      <style>{`
        /* ── PERFECT MATCH BUILDER CSS RESET & FONTS ── */
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Caveat:wght@400;500;600;700&display=swap');

        *, *::before, *::after { 
          box-sizing: border-box; 
          margin: 0;
          padding: 0;
        }

        html, body {
          font-family: 'DM Sans', sans-serif;
          -webkit-font-smoothing: antialiased;
        }

        @keyframes spin { 
          to { transform: rotate(360deg); } 
        }

        .admin-print-root {
          background: #f2ede7;
          min-height: 100vh;
          padding-bottom: 40px;
        }
        .print-wrapper {
          padding-top: 20px;
        }

        /* SCREEN PREVIEW */
        @media screen {
          .print-page-break {
            width: 210mm;
            height: 297mm;
            margin: 40px auto;
            background: white;
            box-shadow: 0 8px 24px rgba(26,23,20,0.1);
            overflow: hidden;
            position: relative;
          }
          .scale-wrapper {
            width: ${stageWidth}px;
            height: ${stageHeight}px;
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) scale(${printScale});
            transform-origin: center center;
            overflow: hidden;
            background: white;
          }
        }

        /* PRINT MODE */
        @media print {
          @page { 
            size: A4 portrait; 
            margin: 0mm !important; 
          }
          
          * {
            box-shadow: none !important;
            text-shadow: none !important;
            filter: none !important;
            backdrop-filter: none !important;
            transition: none !important;
            animation: none !important;
          }

          html, body, .admin-print-root, .print-wrapper { 
            margin: 0 !important; 
            padding: 0 !important;
            background: white !important;
            -webkit-print-color-adjust: exact !important; 
            print-color-adjust: exact !important; 
          }
          .print-page-break { 
            width: 210mm !important;
            height: 297mm !important; 
            margin: 0 !important;
            padding: 0 !important;
            page-break-after: always !important; 
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            overflow: hidden !important;
            position: relative !important;
          }
          .scale-wrapper {
  width: ${stageWidth}px !important;
  height: ${stageHeight}px !important;
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  transform: none !important;
  zoom: ${printScale} !important;
  overflow: hidden !important;
  background: white !important;
}
          .no-print { 
            display: none !important; 
          }
        }
      `}</style>

      {/* Admin controls */}
      <div className="no-print" style={{ 
        position: "sticky", top: 0, zIndex: 999, background: "#1a1714", 
        color: "white", padding: "12px 24px", display: "flex", gap: 12, 
        alignItems: "center", fontFamily: "'DM Sans', sans-serif",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
      }}>
        <span style={{ fontSize: 14 }}>
          Order: <strong style={{ color: "#c9a96e" }}>{orderId}</strong> — {data.shipping?.firstName} {data.shipping?.lastName}
        </span>
        
        {/* ── ADMIN PRINT COLOR OVERRIDE ── */}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, paddingRight: 16, borderRight: "1px solid rgba(255,255,255,0.2)" }}>
          <span style={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.7)" }}>Fix Color:</span>
          <input 
            type="color" 
            value={printBarcodeColor} 
            onChange={e => setPrintBarcodeColor(e.target.value)} 
            style={{ width: 26, height: 26, border: "none", cursor: "pointer", background: "transparent", padding: 0 }} 
          />
        </div>

        <button 
          onClick={handlePrint} 
          disabled={isPreparingPrint}
          style={{ 
            padding: "8px 16px", 
            background: isPreparingPrint ? "#8a8178" : "#c9a96e", 
            color: "white", 
            border: "none", 
            borderRadius: 4, 
            cursor: isPreparingPrint ? "wait" : "pointer", 
            fontWeight: 600, 
            letterSpacing: "0.02em",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            minWidth: "120px",
            justifyContent: "center"
          }}
        >
          {isPreparingPrint ? (
            <>
              <span style={{ width: "12px", height: "12px", border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.6s linear infinite", display: "inline-block" }} />
              Preparing...
            </>
          ) : (
            "Print PDF"
          )}
        </button>
      </div>

      {/* Pages Container */}
      <div className="print-wrapper">
        {Array.from({ length: totalPages }).map((_, i) => (
          <div key={i} className="print-page-break">
            <div className="scale-wrapper">
              <MagazineDesignProvider value={getDesign(data.textStyles)}>
              <TemplateRenderer
                photos={data.photos || {}}
                textValues={data.textValues || {}}
                textStyles={data.textStyles || {}}
                editable={false}
                printMode={true}
                initialPage={i}
                onPageChange={() => {}}
                showNfcPage={data.nfc !== false}
                bgOpacityOverride={0.15}
              />
              </MagazineDesignProvider>
              {renderOverridesOverlay(i)}
              {renderCoverExtras(i)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}