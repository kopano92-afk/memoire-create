import { useMemo } from "react";
import qrcode from "qrcode-generator";

export default function ShapeQR({ url, color = "#111", size = "100%", bgColor = "transparent", accentColor }) {
  const qrData = useMemo(() => {
    if (!url) return null;

    // Force a high-density grid for short URLs so we have a dense, premium-looking pattern
    let dataToEncode = url;
    if (dataToEncode.length < 45) {
      const separator = dataToEncode.includes('?') ? '&' : '?';
      dataToEncode += separator + "ref=memoire_" + "x".repeat(45 - dataToEncode.length);
    }

    // 'H' (High) error correction allows up to 30% of the QR code to be covered/missing!
    const qr = qrcode(0, "H");
    qr.addData(dataToEncode);
    qr.make();

    const count = qr.getModuleCount();
    const modules = [];

    // Calculate a safe center cutout for the logo (approx 10-15% of the area)
    const cutoutSize = Math.floor(count * 0.28); 
    const center = Math.floor(count / 2);
    const cutoutStart = center - Math.floor(cutoutSize / 2);
    const cutoutEnd = center + Math.ceil(cutoutSize / 2);

    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) {
          // Identify if the dot is part of the 3 corner anchor squares (7x7 modules)
          const isTopLeft = row < 7 && col < 7;
          const isTopRight = row < 7 && col >= count - 7;
          const isBottomLeft = row >= count - 7 && col < 7;
          const isFinder = isTopLeft || isTopRight || isBottomLeft;

          // If the dot falls inside our center logo cutout, do NOT render it
          const inCutout = row >= cutoutStart && row < cutoutEnd && col >= cutoutStart && col < cutoutEnd;

          if (!inCutout || isFinder) {
            modules.push({ row, col, isFinder });
          }
        }
      }
    }
    return { count, modules, cutoutSize, center };
  }, [url]);

  if (!qrData) return null;

  const { count, modules, cutoutSize, center } = qrData;
  const paper = bgColor === "transparent" ? "#ffffff" : bgColor;
  const accent = accentColor || color;

  // Quiet zone: a small built-in margin so the code breathes
  const QUIET = 2;
  const total = count + QUIET * 2;

  // Finder eyes: Rendered as elegant concentric circles, but strictly adhering 
  // to the mathematical 1:1:3:1:1 proportion that QR scanners require.
  const renderEye = (x, y) => (
    <g transform={`translate(${x + QUIET}, ${y + QUIET})`}>
      <circle cx={3.5} cy={3.5} r={3.5} fill={color} />
      <circle cx={3.5} cy={3.5} r={2.5} fill={paper} />
      <circle cx={3.5} cy={3.5} r={1.5} fill={color} />
    </g>
  );

  // Logo sizing math
  const logoRadius = (cutoutSize / 2) + 0.5;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${total} ${total}`}
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      {/* Background */}
      <rect width={total} height={total} fill={paper} />

      {/* The Data Grid */}
      {modules.map((mod, i) => {
        if (mod.isFinder) return null;
        // Large, solid dots guarantee standard cameras can threshold the dark/light values
        return <circle key={i} cx={mod.col + 0.5 + QUIET} cy={mod.row + 0.5 + QUIET} r={0.4} fill={color} />;
      })}

      {/* The 3 Corner Anchors */}
      {renderEye(0, 0)}
      {renderEye(count - 7, 0)}
      {renderEye(0, count - 7)}

      {/* THE CENTER LOGO MEDALLION */}
      <g transform={`translate(${center + QUIET}, ${center + QUIET})`}>
        {/* Solid background to block out any noise behind the logo */}
        <circle cx={0} cy={0} r={logoRadius} fill={paper} />
        
        {/* Delicate outer ring for the premium editorial look */}
        <circle cx={0} cy={0} r={logoRadius - 0.5} fill="none" stroke={accent} strokeWidth={0.25} />
        
        {/* The Mémoire Create "M" */}
        <text
          x={0}
          y={logoRadius * 0.55} // Optically balance the letter vertically
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontStyle="italic"
          fontSize={cutoutSize * 0.85}
          fill={accent}
        >
          M
        </text>
      </g>
    </svg>
  );
}