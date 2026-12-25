import { useEffect } from "react";
import { X } from "lucide-react";
import { coverOf } from "./covers";
import { setIssue, useIssue } from "./issue";

export const MAX_LIKES = 4;

export function toggleLike(id, likes) {
  setIssue({ likes: likes.includes(id) ? likes.filter((x) => x !== id) : likes.length < MAX_LIKES ? [...likes, id] : likes });
}

// The designs a visitor likes so far, held in a hand at the bottom of the page.
export default function MixTray({ templates, onMix }) {
  const { likes } = useIssue();
  const liked = likes.map((id) => templates.find((t) => t.id === id)).filter(Boolean);
  const shown = liked.length > 0;
  useEffect(() => {
    document.documentElement.classList.toggle("no-chat", shown);
    return () => document.documentElement.classList.remove("no-chat");
  }, [shown]);
  if (!shown) return null;
  const several = liked.length > 1;
  return (
    <aside className="mt" aria-label="Designs you like">
      <div className="mt-hand">
        {liked.map((t, i) => (
          <button type="button" key={t.id} onClick={() => toggleLike(t.id, likes)} aria-label={`Remove ${t.name}`} style={{ "--at": i - (liked.length - 1) / 2 }}>
            <img src={coverOf(t)} alt="" /><X size={22} strokeWidth={1.75} />
          </button>
        ))}
      </div>
      <p aria-live="polite">{several ? `We take pages from all ${liked.length} and make you a new design.` : "Like another one and we mix them into a new design."}</p>
      <button type="button" className="mc-btn flip" onClick={() => onMix(liked)}>{several ? `Mix these ${liked.length}` : "Use this one"}</button>
    </aside>
  );
}
