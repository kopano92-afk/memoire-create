import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebase/config"; 
import { onAuthStateChanged } from "firebase/auth"; 
import { getTemplateComponent, usesNewContract } from "../templates";
import { getCanvasSize } from "../components/A4Stage";
import ShapeQR from "../components/ShapeQR";
import { MagazineDesignProvider, getDesign } from "../magazine/design";

export default function DigitalDownload() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  
  const [data, setData] = useState(null);
  const [elementsOverrides, setElementsOverrides] = useState({});
  const [showWatermarkGlobal, setShowWatermarkGlobal] = useState(true);
  
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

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
    if (!authReady) return; 

    if (!user) {
      setLoading(false);
      return; 
    }

    const fetchOrderAndOverrides = async () => {
      try {
        const snap = await getDoc(doc(db, "orders", orderId));
        if (snap.exists()) {
          const orderData = snap.data();
          setData(orderData);

          const normalizedTemplateId = typeof orderData.templateId === "string" && !isNaN(orderData.templateId)
            ? Number(orderData.templateId)
            : orderData.templateId;

          const overrideSnap = await getDoc(doc(db, "template_overrides", String(normalizedTemplateId)));
          if (overrideSnap.exists()) {
            setElementsOverrides(overrideSnap.data().elements || {});
          }
        } else {
          setErrorMsg("We couldn't locate this digital magazine.");
        }
      } catch (err) {
        console.error("Failed to fetch order:", err);
        if (err.code === 'permission-denied') {
          setErrorMsg("You do not have permission to view this order. Please ensure you are logged into the account that purchased it.");
        } else {
          setErrorMsg("Something went wrong while loading your magazine.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchOrderAndOverrides();
  }, [orderId, authReady, user]);

  if (!authReady || loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#f4f1ea", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", color: "#948a79" }}>
        Loading your digital copy...
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ minHeight: "100vh", background: "#f4f1ea", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", textAlign: "center", padding: 24 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(201,169,110,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
          <span style={{ fontSize: 24 }}>🔒</span>
        </div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: "#17140f", marginBottom: 12 }}>Authentication Required</h2>
        <p style={{ color: "#948a79", maxWidth: 400, lineHeight: 1.6 }}>
          For your privacy, digital copies are locked. Please log in to the account you used to purchase this magazine to view it.
        </p>
        <button onClick={() => navigate("/auth")} style={{ marginTop: 24, padding: "12px 32px", background: "#17140f", color: "white", border: "none", borderRadius: 4, cursor: "pointer", fontWeight: 600 }}>Log In</button>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div style={{ minHeight: "100vh", background: "#f4f1ea", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", textAlign: "center", padding: 24 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(192,57,43,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
          <span style={{ fontSize: 24 }}>🛑</span>
        </div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: "#17140f", marginBottom: 12 }}>Access Denied</h2>
        <p style={{ color: "#948a79", maxWidth: 400, lineHeight: 1.6 }}>{errorMsg}</p>
        <button onClick={() => navigate("/")} style={{ marginTop: 24, padding: "10px 24px", background: "#17140f", color: "white", border: "none", borderRadius: 4, cursor: "pointer" }}>Return Home</button>
      </div>
    );
  }

  const allowedStatuses = ["printed", "awaiting_courier_pickup", "shipped", "delivered", "ready_for_dropoff", "dropped_off"];
  if (!allowedStatuses.includes(data.deliveryStatus)) {
    return (
      <div style={{ minHeight: "100vh", background: "#f4f1ea", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", textAlign: "center", padding: 24 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(201,169,110,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
          <span style={{ fontSize: 24 }}>⏳</span>
        </div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, color: "#17140f", marginBottom: 12 }}>Almost Ready!</h2>
        <p style={{ color: "#948a79", maxWidth: 400, lineHeight: 1.6 }}>
          Your digital copy is currently being finalized. It will become available for download the moment your physical magazine finishes printing.
        </p>
        <button onClick={() => navigate("/dashboard")} style={{ marginTop: 32, padding: "12px 32px", background: "#17140f", color: "white", border: "none", borderRadius: 4, cursor: "pointer", fontWeight: 600 }}>Track Order Status</button>
      </div>
    );
  }

  const normalizedTemplateId = typeof data.templateId === "string" && !isNaN(data.templateId) ? Number(data.templateId) : data.templateId;
  const TemplateRenderer = getTemplateComponent(normalizedTemplateId);
  const isOldContract = typeof normalizedTemplateId === "number" && !usesNewContract(normalizedTemplateId);

  if (isOldContract) {
    return <div style={{ padding: 40, fontFamily: "sans-serif" }}>This early template format cannot be viewed digitally.</div>;
  }

  const totalPages = data.pageCount || 12;
  const { width: stageWidth, height: stageHeight } = getCanvasSize(normalizedTemplateId);

  const A4_PX_W = 210 * 96 / 25.4;
  const A4_PX_H = 297 * 96 / 25.4;
  const printScale = Math.max(A4_PX_W / stageWidth, A4_PX_H / stageHeight);

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Caveat:wght@400;500;600;700&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #f4f1ea; color: #17140f; font-family: 'DM Sans', sans-serif; -webkit-font-smoothing: antialiased; }

    .digital-root { min-height: 100vh; padding-bottom: 80px; overflow-x: hidden; }

    .nav { position: sticky; top: 0; z-index: 200; background: rgba(244,241,234,0.94); backdrop-filter: blur(14px); border-bottom: 1px solid #ddd4c6; height: 60px; }
    .nav-inner { max-width: 1280px; margin: 0 auto; padding: 0 24px; height: 100%; display: flex; align-items: center; justify-content: space-between; }
    .nav-logo { font-family: 'Playfair Display', serif; font-size: 19px; font-weight: 500; color: #17140f; cursor: pointer; }
    .nav-logo em { font-style: italic; color: #b6874a; }

    .print-wrapper { 
      padding-top: 40px; 
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    @media screen {
      .print-page-break {
        width: 210mm; height: 297mm;
        margin: 0 auto 40px auto; background: white;
        box-shadow: 0 12px 32px rgba(26,23,20,0.12);
        overflow: hidden; position: relative;
      }
      .scale-wrapper {
        width: ${stageWidth}px; height: ${stageHeight}px;
        position: absolute; top: 50%; left: 50%;
        transform: translate(-50%, -50%) scale(${printScale});
        transform-origin: center center; overflow: hidden; background: white;
      }

      @media (max-width: 900px) { .print-wrapper { zoom: 0.8; } }
      @media (max-width: 700px) { .print-wrapper { zoom: 0.6; } }
      @media (max-width: 500px) { .print-wrapper { zoom: 0.45; } }
      @media (max-width: 380px) { .print-wrapper { zoom: 0.38; } }
    }

    @media print {
  @page { size: A4 portrait; margin: 0mm !important; }
  * { box-shadow: none !important; text-shadow: none !important; filter: none !important; backdrop-filter: none !important; transition: none !important; animation: none !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  html, body, .digital-root, .print-wrapper { margin: 0 !important; padding: 0 !important; background: white !important; }
  .print-page-break { width: 210mm !important; height: 297mm !important; margin: 0 !important; padding: 0 !important; page-break-after: always !important; break-after: page !important; page-break-inside: avoid !important; break-inside: avoid !important; overflow: hidden !important; position: relative !important; }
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
  .nav, .no-print { display: none !important; }
}
  `;

  const renderCoverExtras = (pageIndex) => {
    const isFront = pageIndex === 0;
    const isBack = pageIndex === totalPages - 1;
    if (!isFront && !isBack) return null;

    let contentColor = data.barcodeColor || "#000000"; 
    if (contentColor === "black") contentColor = "#000000";
    if (contentColor === "white") contentColor = "#ffffff";

    const isWhite = contentColor.toLowerCase() === "#ffffff" || contentColor === "white";
    const borderColor = isWhite ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.4)";
    const boxBgColor = isWhite ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.3)";

    const barcodeFrontState = data.barcodeFront !== undefined ? data.barcodeFront : false;
    const barcodeBackState = data.barcodeBack !== undefined ? data.barcodeBack : (data.showBarcode !== false);
    const shouldShowBarcode = (isFront && barcodeFrontState) || (isBack && barcodeBackState);

    return (
      <div style={{
        position: "absolute", bottom: 35, left: isFront ? 40 : "auto", right: isBack ? 40 : "auto",
        display: "flex", flexDirection: "column", gap: 6, zIndex: 100, pointerEvents: "none"
      }}>
        {shouldShowBarcode && (
          <div style={{
            width: 150, border: `1px solid ${borderColor}`, background: boxBgColor,
            backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)",
            padding: "10px", display: "flex", flexDirection: "column", gap: 8, borderRadius: 2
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
            width: 150, textAlign: isFront ? "left" : "right", fontSize: 10.5,
            fontFamily: "'DM Sans', sans-serif", fontWeight: 500, color: contentColor, letterSpacing: "0.08em",
          }}>
            Memoirecreate.co.za
          </div>
        )}
      </div>
    );
  };

  const renderOverridesOverlay = (pageIndex) => (
    <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 100 }}>
      {Object.entries(elementsOverrides).filter(([, el]) => el.page === pageIndex).map(([id, el]) => {
        if (el.type === "qr") {
          if (data.nfc === false) return null;
          return <div key={id} style={{ position: "absolute", left: el.x, top: el.y, width: el.width, height: el.height, borderRadius: el.shape === "circle" ? "50%" : 0, overflow: "hidden" }}><ShapeQR url={el.defaultUrl || "https://vrcollection.com"} color="#17140f" size="100%" /></div>;
        }
        if (el.type === "slot" && data.photos?.[id]) {
          return <div key={id} style={{ position: "absolute", left: el.x, top: el.y, width: el.width, height: el.height, borderRadius: el.shape === "circle" ? "50%" : el.shape === "rounded" ? "20px" : 0, overflow: "hidden" }}><img src={data.photos[id]} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="" /></div>;
        }
        if (el.type === "text") {
          const val = data.textValues?.[id] || el.defaultText;
          const ts = data.textStyles?.[id] || {};
          return <div key={id} style={{ position: "absolute", left: el.x, top: el.y, width: el.width, height: el.height || "auto", fontSize: ts.fontSize || el.fontSize, fontFamily: ts.fontFamily || el.fontFamily, color: ts.color || el.color, textAlign: ts.textAlign || el.textAlign, whiteSpace: "pre-wrap" }}>{val}</div>;
        }
        return null;
      })}
    </div>
  );

  return (
    <div className="digital-root">
      <style>{css}</style>
      
      {/* CUSTOMER TOP BAR */}
      <nav className="nav no-print">
        <div className="nav-inner">
          <div className="nav-logo" onClick={() => navigate("/")}>
            Mém<em>oire Create</em>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ fontSize: 12, color: "#948a79", display: "none" }} className="mobile-hide">Your Digital Copy</span>
            <button 
              onClick={() => window.print()} 
              style={{ padding: "8px 20px", background: "#c9a96e", color: "white", border: "none", borderRadius: 4, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, letterSpacing: "0.02em", boxShadow: "0 4px 12px rgba(201,169,110,0.3)" }}
            >
              Download / Save to PDF
            </button>
          </div>
        </div>
      </nav>

      {/* Pages Container */}
      <div className="print-wrapper">
        <div className="no-print" style={{ textAlign: "center", marginBottom: 30, padding: "0 20px" }}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: "#17140f", marginBottom: 8 }}>{data.template}</h1>
          <p style={{ color: "#948a79", fontSize: 14 }}>To save this permanently, click Download and select "Save as PDF" in your print settings.</p>
        </div>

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