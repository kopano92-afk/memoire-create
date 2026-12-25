import { MOODS } from "../magazine/brief";
import "./MagazineMaker.css";

export function MoodPicker({ value, onChange }) {
  return (
    <div className="mm-moods" role="radiogroup" aria-label="What should it feel like?">
      {MOODS.map((m) => (
        <button key={m.id} type="button" role="radio" aria-checked={value === m.id} className={`mm-mood ${value === m.id ? "on" : ""}`} onClick={() => onChange(m.id)}>
          <span className="mm-swatch">{m.swatch.map((c) => <i key={c} style={{ background: c }} />)}</span>
          {m.label}
        </button>
      ))}
    </div>
  );
}
