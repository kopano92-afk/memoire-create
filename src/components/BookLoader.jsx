// BookLoader.jsx
// ─────────────────────────────────────────────────────────────────
// A small animated book with its pages continuously flipping, used
// as Mémoire Create's loading indicator everywhere something is in progress.
// The text underneath is entirely caller-controlled, so the same
// component reads correctly in every context:
//   <BookLoader text="Uploading photo" />
//   <BookLoader text="Processing payment" />
//   <BookLoader text="Loading your magazine" />
// Pure SVG + CSS keyframes — no animation library required.
// ─────────────────────────────────────────────────────────────────

export default function BookLoader({
  text = "Loading",
  size = 72,
  color = "#b6874a",
  textColor = "#948a79",
  showText = true,
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
        <style>{`
          @keyframes bookLoaderFlip {
            0%   { transform: scaleX(1); opacity: 1; }
            45%  { transform: scaleX(0.04); opacity: 0.55; }
            55%  { transform: scaleX(0.04); opacity: 0.55; }
            100% { transform: scaleX(1); opacity: 1; }
          }
          .book-loader-page { transform-origin: 50px 50px; animation: bookLoaderFlip 1.35s ease-in-out infinite; }
          .book-loader-page-2 { animation-delay: 0.16s; }
          .book-loader-page-3 { animation-delay: 0.32s; }
          @media (prefers-reduced-motion: reduce) {
            .book-loader-page, .book-loader-page-2, .book-loader-page-3 { animation: none; }
          }
        `}</style>

        {/* hardcover shadow behind the open book */}
        <rect x="14" y="18" width="72" height="64" rx="5" fill={color} opacity="0.12" />

        {/* left page — static */}
        <path d="M50 22 L18 26.5 L18 77.5 L50 82 Z" fill="#ffffff" stroke="#ddd4c6" strokeWidth="1.2" />

        {/* spine */}
        <rect x="48.5" y="20" width="3" height="64" rx="1.5" fill={color} />

        {/* right pages — flip in sequence to read as continuous flutter */}
        <g className="book-loader-page">
          <path d="M50 22 L82 26.5 L82 77.5 L50 82 Z" fill="#ffffff" stroke="#ddd4c6" strokeWidth="1.2" />
        </g>
        <g className="book-loader-page book-loader-page-2">
          <path d="M50 24 L80 28.5 L80 75.5 L50 80 Z" fill="#f7f3ec" stroke="#ddd4c6" strokeWidth="1" />
        </g>
        <g className="book-loader-page book-loader-page-3">
          <path d="M50 26 L78 30 L78 74 L50 78 Z" fill="#f0ebe1" stroke="#ddd4c6" strokeWidth="1" />
        </g>
      </svg>

      {showText && text && (
        <span
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 12,
            fontWeight: 500,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: textColor,
            textAlign: "center",
          }}
        >
          {text}
        </span>
      )}
    </div>
  );
}

// Full-screen variant — for page loads, payment processing, etc.
// Sits above everything with a translucent backdrop.
export function BookLoaderOverlay({ text = "Loading", background = "rgba(250,248,245,0.92)" }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background,
        backdropFilter: "blur(2px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 5000,
      }}
    >
      <BookLoader text={text} size={96} />
    </div>
  );
}