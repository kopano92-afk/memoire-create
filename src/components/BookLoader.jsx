import "./bookloader.css";

// A small 3D magazine turning its own pages, shown while something is in progress.
export default function BookLoader({ text = "Loading", size = 72, color, textColor, showText = true }) {
  return (
    <div className="bl" style={{ "--s": `${size}px`, ...(color && { "--c": color }), ...(textColor && { color: textColor }) }} role="status">
      <div className="bl-book" aria-hidden="true"><i /><i /><i /><i /></div>
      {showText && text && <span>{text}</span>}
    </div>
  );
}

// Covers the whole screen, for page loads and payments.
export function BookLoaderOverlay({ text = "Loading", background }) {
  return <div className="bl-over" style={background && { background }}><BookLoader text={text} size={110} /></div>;
}
