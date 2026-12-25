import { useState } from "react";
import { useLocation } from "react-router-dom";
import { MOODS } from "../magazine/brief";
import SiteNav, { SiteFooter } from "../design/SiteNav";
import Newsstand from "../design/Newsstand";
import CoverPreview from "../design/CoverPreview";
import useShop from "../design/useShop";
import { addShots, setIssue, useIssue } from "../design/issue";
import { COVERS, LOOKS, occOf } from "../design/looks";
import { pickFile } from "../utils/pickFile";
import "./designs.css";

export default function TemplateSelection() {
  const issue = useIssue();
  const asked = useLocation().state?.templateId;
  const { templates, shop, use, surprise, mix } = useShop();
  const [mood, setMood] = useState("classic");
  const [only, setOnly] = useState(null);
  const [adding, setAdding] = useState(false);

  const add = () => pickFile({
    multiple: true,
    onFiles: async (list) => {
      setAdding(true);
      await addShots(Array.from(list).slice(0, 150));
      setAdding(false);
    },
  });

  return (
    <div className="mc">
      <SiteNav step={0} />
      <main>
        <section className="dp-start" aria-label="Design it for me">
          <CoverPreview className="dp-cover" />
          <div className="dp-form">
            <div>
              <h1 className="mc-h">Tell us who it’s <em>for</em></h1>
              <p className="mc-lead" style={{ marginTop: 14 }}>Add your photos, answer a few quick questions, and page through a finished magazine in about a minute.</p>
            </div>
            <label className="mc-field" style={{ maxWidth: 440 }}>
              <span className="mc-label">Name on the cover</span>
              <input className="mc-input" value={issue.name} maxLength={40} placeholder={COVERS[occOf(issue.category)].name} autoComplete="off" onChange={(e) => setIssue({ name: e.target.value })} />
            </label>
            <div role="group" aria-labelledby="dp-occ">
              <span className="mc-label" id="dp-occ">What is the occasion?</span>
              <div className="mc-chips">
                {Object.entries(LOOKS).map(([key, l]) => (
                  <button key={key} type="button" className="mc-chip" aria-pressed={issue.category === key} onClick={() => setIssue({ category: key })}>{l.label}</button>
                ))}
              </div>
            </div>
            <div role="group" aria-labelledby="dp-mood">
              <span className="mc-label" id="dp-mood">What should it feel like?</span>
              <div className="mc-chips">
                {MOODS.map((m) => (
                  <button key={m.id} type="button" className="mc-chip dp-mood" aria-pressed={mood === m.id} onClick={() => setMood(m.id)}>
                    <span aria-hidden="true">{m.swatch.map((c) => <i key={c} style={{ background: c }} />)}</span>{m.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mc-chips">
              <button type="button" className="mc-btn" disabled={!templates.length} onClick={() => surprise({ category: issue.category, mood })}>Design it for me</button>
              <button type="button" className="mc-btn line" disabled={adding} onClick={add}>{adding ? "Opening…" : issue.files.length ? `${issue.files.length} photos added` : "Add photos now"}</button>
            </div>
          </div>
        </section>

        <section className="mc-paper" id="templates">
          <div className="dp-head">
            <h2 className="mc-h mc-h2">Or choose your <em>template</em></h2>
            <p className="mc-lead">Open a design to look through every page{issue.files.length ? " with your photos in it" : ""}. Like two or more and we mix them into a new one.</p>
          </div>
          <div className="dp-tabs" role="group" aria-label="Show designs for">
            <button type="button" className="mc-chip" aria-pressed={!only} onClick={() => setOnly(null)}>All {templates.length || ""}</button>
            {Object.entries(LOOKS).map(([key, l]) => (
              <button key={key} type="button" className="mc-chip" aria-pressed={only === key} onClick={() => setOnly(key)}>{key === "Minimalist" ? "Minimalist" : l.label}</button>
            ))}
          </div>
          <Newsstand templates={templates} shop={shop} first={issue.category} only={only} startWith={asked} onUse={use} onMix={(liked) => mix(liked, mood)} />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
