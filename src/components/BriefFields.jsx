import { MOODS } from "../magazine/brief";
import "./MagazineMaker.css";

export function MoodPicker({ value, onChange }) {
  return (
    <div className="mm-field">
      <span className="mm-label" id="mm-mood">What should it feel like?</span>
      <div className="mm-moods" role="radiogroup" aria-labelledby="mm-mood">
        {MOODS.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={value === m.id} className={`mm-mood ${value === m.id ? "on" : ""}`} onClick={() => onChange(m.id)}>
            <span className="mm-swatch">{m.swatch.map((c) => <i key={c} style={{ background: c }} />)}</span>
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function NameField({ value, onChange }) {
  return (
    <label className="mm-field">
      <span className="mm-label">Who is it for?</span>
      <input className="mm-input" value={value} maxLength={40} placeholder="Thabo & Lerato" onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
