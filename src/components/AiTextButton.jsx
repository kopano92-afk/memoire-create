import { useState } from "react";
import { getFunctions, httpsCallable } from "firebase/functions";
import { app } from "../firebase/config"; // adjust if your path differs

const functions = getFunctions(app);
const generateAiText = httpsCallable(functions, "generateAiText");

const DAILY_CAP = 20;
const MAX_CHARS = 500; // same as functions/ai.js

const TONE_PRESETS = [
  { label: "Heartfelt", value: "heartfelt and warm" },
  { label: "Funny", value: "lighthearted and funny" },
  { label: "Formal", value: "formal and elegant" },
  { label: "Casual", value: "casual and conversational" },
];

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getStoredRemaining() {
  try {
    const raw = localStorage.getItem("memoire_ai_usage");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.date !== todayKey()) return null; // stale, new day
    return parsed.remaining;
  } catch {
    return null;
  }
}

function storeRemaining(remaining) {
  try {
    localStorage.setItem("memoire_ai_usage", JSON.stringify({ date: todayKey(), remaining }));
  } catch {
    // localStorage unavailable — fine, just won't persist across reloads
  }
}

export default function AiTextButton({ onApply, placeholder = "e.g. a message for my sister's graduation" }) {
  const [open, setOpen] = useState(false);
  const [promptText, setPromptText] = useState("");
  const [tone, setTone] = useState(TONE_PRESETS[0].value);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState(() => getStoredRemaining());

  const handleGenerate = async () => {
  if (!promptText.trim()) return;
  setLoading(true);
  setError("");
  try {
    const res = await generateAiText({ prompt: promptText.trim(), tone });
    setResult(res.data.text);
    setRemaining(res.data.remaining);
    storeRemaining(res.data.remaining);
  } catch (err) {
    setResult("");
    setError(err.message || "Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
};

  const handleUse = () => {
    onApply(result);
    setOpen(false);
    setResult("");
    setPromptText("");
  };

  const atCap = remaining !== null && remaining <= 0;

  if (!open) {
    return (
      <button
        onMouseDown={e => e.preventDefault()}
        onClick={() => setOpen(true)}
        style={{
          display: "flex", alignItems: "center", gap: 5,
          background: "transparent", border: "1px solid #e6e2db", color: "#14120f",
          borderRadius: 3, height: 28, padding: "0 10px", cursor: "pointer", fontSize: 12,
          fontFamily: "'DM Sans',sans-serif",
        }}
        title="Generate with AI"
      >
        <span>✨</span>
        <span>AI</span>
        {remaining !== null && (
          <span style={{ color: "#9a9186", fontSize: 10 }}>
            · {remaining} left
          </span>
        )}
      </button>
    );
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(20,18,15,0.4)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}
      onClick={() => setOpen(false)}>
      <div style={{ background: "white", borderRadius: 6, padding: 24, width: 420, maxWidth: "90vw", display: "flex", flexDirection: "column", gap: 14 }}
        onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#14120f", fontFamily: "'DM Sans',sans-serif" }}>✨ Generate with AI</div>
          {remaining !== null && (
            <div style={{ fontSize: 11, color: atCap ? "#c0392b" : "#9a9186", fontFamily: "'DM Sans',sans-serif" }}>
              {atCap ? "Daily limit reached" : `${remaining} of ${DAILY_CAP} left today`}
            </div>
          )}
        </div>

        <select value={tone} onChange={e => setTone(e.target.value)} disabled={atCap}
          style={{ padding: "8px 10px", borderRadius: 4, border: "1px solid #e6e2db", fontSize: 13 }}>
          {TONE_PRESETS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>

        <textarea value={promptText} onChange={e => setPromptText(e.target.value)} placeholder={placeholder} rows={3} maxLength={MAX_CHARS} disabled={atCap}
          style={{ padding: 10, borderRadius: 4, border: "1px solid #e6e2db", fontSize: 13, fontFamily: "'DM Sans',sans-serif", resize: "none" }} />

        {error && <div style={{ color: "#c0392b", fontSize: 12 }}>{error}</div>}
        {atCap && (
          <div style={{ color: "#c0392b", fontSize: 12 }}>
            You've used all {DAILY_CAP} AI generations for today. Try again tomorrow, or keep writing manually.
          </div>
        )}

        {result && (
          <div style={{ background: "#f2ede7", borderRadius: 4, padding: 12, fontSize: 13, color: "#14120f", lineHeight: 1.5 }}>
            {result}
          </div>
        )}

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button onClick={() => setOpen(false)}
            style={{ padding: "8px 14px", borderRadius: 4, border: "none", background: "transparent", color: "#8a8178", fontSize: 13, cursor: "pointer" }}>
            Cancel
          </button>
          {result && !atCap && (
            <button onClick={handleGenerate} disabled={loading}
              style={{ padding: "8px 14px", borderRadius: 4, border: "1px solid #e6e2db", background: "white", color: "#14120f", fontSize: 13, cursor: "pointer" }}>
              Regenerate
            </button>
          )}
          <button onClick={result ? handleUse : handleGenerate} disabled={loading || !promptText.trim() || atCap}
            style={{ padding: "8px 16px", borderRadius: 4, border: "none", background: "#14120f", color: "white", fontSize: 13, cursor: (loading || atCap) ? "not-allowed" : "pointer", opacity: (loading || atCap) ? 0.5 : 1 }}>
            {loading ? "Generating…" : result ? "Use this text" : "Generate"}
          </button>
        </div>
      </div>
    </div>
  );
}