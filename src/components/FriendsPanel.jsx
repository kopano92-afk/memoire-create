import { useEffect, useState } from "react";
import { Check, Copy, MessageCircle, X } from "lucide-react";
import { auth } from "../firebase/config";
import { friendlyError, joinLink, removeFriendContribution, saveFriendInvite } from "../firebase/friends";

const css = `
  .fr-shade { position: fixed; inset: 0; background: rgba(23,20,15,0.4); z-index: 100000; }
  .fr-panel { position: fixed; top: 0; right: 0; bottom: 0; width: min(420px, 100vw); background: #fffdf9; z-index: 100001; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; color: #17140f; box-shadow: -20px 0 60px rgba(23,20,15,0.18); }
  .fr-head { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px 14px; }
  .fr-head h2 { font-family: 'Playfair Display', serif; font-size: 24px; font-weight: 500; }
  .fr-icon { width: 44px; height: 44px; margin: -8px -10px -8px 0; border: none; background: none; color: #17140f; display: flex; align-items: center; justify-content: center; cursor: pointer; }
  .fr-body { flex: 1; overflow-y: auto; padding: 0 24px calc(32px + env(safe-area-inset-bottom, 0px)); }
  .fr-lead { font-size: 14px; line-height: 1.55; color: #6b6253; margin-bottom: 20px; }
  .fr-label { display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px; }
  .fr-input { width: 100%; padding: 12px 14px; border: 1px solid #cfc5b4; border-radius: 3px; background: white; font: 400 16px 'DM Sans', sans-serif; color: #17140f; margin-bottom: 16px; }
  .fr-btn { min-height: 44px; padding: 10px 16px; border-radius: 3px; border: 1px solid #17140f; background: transparent; color: #17140f; font: 500 13.5px 'DM Sans', sans-serif; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; }
  .fr-btn.solid { background: #17140f; color: white; }
  .fr-btn:disabled { opacity: 0.5; cursor: default; }
  .fr-btn.wide { width: 100%; }
  .fr-text-btn { min-height: 36px; padding: 0; border: none; background: none; font: 400 13px 'DM Sans', sans-serif; color: #6b6253; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .fr-row { display: flex; gap: 10px; }
  .fr-row > * { flex: 1; }
  .fr-link { font-size: 12.5px; color: #6b6253; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-bottom: 12px; }
  .fr-state { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 13px; color: #6b6253; margin-top: 10px; }
  .fr-section { display: flex; align-items: center; justify-content: space-between; margin: 28px 0 12px; padding-top: 20px; border-top: 1px solid #e6dece; }
  .fr-section h3 { font-size: 15px; font-weight: 600; }
  .fr-photos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px 10px; }
  .fr-photo { min-width: 0; }
  .fr-photo-pic { position: relative; }
  .fr-photo img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 3px; display: block; background: #ece6d9; }
  .fr-photo-add { display: block; width: 100%; padding: 0; border: none; background: none; cursor: pointer; }
  .fr-photo-add:disabled { cursor: default; }
  .fr-photo-add:disabled img { opacity: 0.55; }
  .fr-photo-x { position: absolute; top: 0; right: 0; width: 34px; height: 34px; border: none; background: none; padding: 5px; cursor: pointer; }
  .fr-photo-x span { display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 50%; background: rgba(23,20,15,0.8); color: white; }
  .fr-name { font-size: 12px; margin-top: 5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .fr-sub { font-size: 12px; color: #7a6f5d; }
  .fr-message { padding: 14px 0; border-bottom: 1px solid #eee7da; }
  .fr-message p { font-family: 'Playfair Display', serif; font-size: 16px; line-height: 1.5; white-space: pre-line; overflow-wrap: anywhere; }
  .fr-message-foot { display: flex; align-items: center; gap: 14px; margin-top: 8px; }
  .fr-message-foot > :first-child { flex: 1; min-width: 0; }
  .fr-error { font-size: 13px; color: #a5281b; margin: 10px 0; }
  .fr-panel :focus-visible { outline: 2px solid #b6874a; outline-offset: 2px; }
`;

const firstName = () => (auth.currentUser?.displayName || "").trim().split(/\s+/)[0];
const dateLabel = (ms) => new Date(ms).toLocaleDateString("en-ZA", { day: "numeric", month: "long" });

export default function FriendsPanel({ draftId, friends, saveDraft, usedUrls, trayUrls, isMessageUsed, onAddPhotos, onPlaceMessage, onClose }) {
  const { invite, items, loaded, refresh, markSeen, setInvite, dropItem } = friends;
  const [title, setTitle] = useState("");
  const [fromName, setFromName] = useState(firstName);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    refresh().catch((err) => setError(friendlyError(err)));
  }, [refresh]);

  useEffect(() => { markSeen(); }, [markSeen]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const run = async (work) => {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (err) {
      console.error("Friends panel:", err);
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  const createLink = (e) => {
    e.preventDefault();
    run(async () => {
      // The link belongs to a saved draft, so make sure there is one.
      if (!(await saveDraft())) throw new Error("Draft not saved");
      setInvite((await saveFriendInvite({ draftId, title, fromName })).invite);
    });
  };

  const setOpen = (open) => run(async () => setInvite((await saveFriendInvite({ draftId, open })).invite));

  const remove = (item) => {
    if (!window.confirm(`Delete this ${item.kind} from ${item.name}? This can't be undone.`)) return;
    run(async () => {
      await removeFriendContribution({ draftId, id: item.id });
      dropItem(item.id);
    });
  };

  const link = invite ? joinLink(invite.token) : "";
  const shareText = invite ? `I'm making a magazine: ${invite.title}. Add your photos and a few words here, it takes a minute: ${link}` : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", link);
    }
  };

  const photos = items.filter((i) => i.kind === "photo");
  const messages = items.filter((i) => i.kind === "message");
  const photoState = (url) => (usedUrls.has(url) ? "In your magazine" : trayUrls.has(url) ? "In your tray" : "");
  const unused = photos.filter((p) => !photoState(p.url));

  return (
    <>
      <style>{css}</style>
      <div className="fr-shade" onClick={onClose} />
      <aside className="fr-panel" role="dialog" aria-modal="true" aria-label="Make it together">
        <div className="fr-head">
          <h2>Make it together</h2>
          <button className="fr-icon" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>

        <div className="fr-body">
          {!loaded && !error && <p className="fr-lead">Loading…</p>}

          {loaded && !invite && (
            <form onSubmit={createLink}>
              <p className="fr-lead">Send one link to friends and family. They add photos and messages from their phones, without an account, and you choose what goes in.</p>
              <label className="fr-label" htmlFor="fr-title">What's the magazine about?</label>
              <input id="fr-title" className="fr-input" required maxLength={80} placeholder="Thandi's 21st birthday" value={title} onChange={(e) => setTitle(e.target.value)} />
              <label className="fr-label" htmlFor="fr-from">Your name, so they know who's asking</label>
              <input id="fr-from" className="fr-input" required maxLength={40} autoComplete="given-name" value={fromName} onChange={(e) => setFromName(e.target.value)} />
              <button className="fr-btn solid wide" disabled={busy}>{busy ? "Creating your link…" : "Create link"}</button>
            </form>
          )}

          {invite && (
            <>
              {invite.open ? (
                <>
                  <p className="fr-lead" style={{ marginBottom: 8 }}>Anyone with this link can add to <strong>{invite.title}</strong>. Only you can see what they add.</p>
                  <div className="fr-link">{link}</div>
                  <div className="fr-row">
                    <a className="fr-btn solid" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer">
                      <MessageCircle size={16} /> WhatsApp
                    </a>
                    <button className="fr-btn" onClick={copy}>
                      {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy link"}
                    </button>
                  </div>
                  <div className="fr-state">
                    <span>Open until {dateLabel(invite.closesAt)}</span>
                    <button className="fr-text-btn" disabled={busy} onClick={() => setOpen(false)}>Close link</button>
                  </div>
                </>
              ) : (
                <>
                  <p className="fr-lead" style={{ marginBottom: 12 }}>The link for <strong>{invite.title}</strong> is closed, so nobody can add to it. Everything they sent is still here.</p>
                  <button className="fr-btn wide" disabled={busy} onClick={() => setOpen(true)}>Open link again</button>
                </>
              )}
            </>
          )}

          {error && <p className="fr-error" role="alert">{error}</p>}

          {invite && items.length === 0 && (
            <p className="fr-lead" style={{ marginTop: 28 }}>Nothing here yet. Photos and messages show up as soon as your friends send them.</p>
          )}

          {photos.length > 0 && (
            <>
              <div className="fr-section">
                <h3>Photos ({photos.length})</h3>
                {unused.length > 0 && <button className="fr-text-btn" onClick={() => onAddPhotos(unused)}>Add all to tray</button>}
              </div>
              <div className="fr-photos">
                {photos.map((p) => {
                  const state = photoState(p.url);
                  return (
                    <div className="fr-photo" key={p.id}>
                      <div className="fr-photo-pic">
                        <button className="fr-photo-add" disabled={!!state} onClick={() => onAddPhotos([p])} aria-label={`Add photo from ${p.name} to tray`}>
                          <img src={p.url} alt={`From ${p.name}`} loading="lazy" />
                        </button>
                        {!usedUrls.has(p.url) && !trayUrls.has(p.url) && (
                          <button className="fr-photo-x" disabled={busy} onClick={() => remove(p)} aria-label={`Delete photo from ${p.name}`}><span><X size={13} /></span></button>
                        )}
                      </div>
                      <div className="fr-name">{p.name}</div>
                      <div className="fr-sub">{state || "Tap to add"}</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {messages.length > 0 && (
            <>
              <div className="fr-section" style={{ marginBottom: 0 }}><h3>Messages ({messages.length})</h3></div>
              {messages.map((m) => (
                <div className="fr-message" key={m.id}>
                  <p>{m.text}</p>
                  <div className="fr-message-foot">
                    <div>
                      <div className="fr-name" style={{ marginTop: 0 }}>{m.name}</div>
                      {isMessageUsed(m) && <div className="fr-sub">In your magazine</div>}
                    </div>
                    <button className="fr-text-btn" disabled={busy} onClick={() => remove(m)}>Delete</button>
                    <button className="fr-btn" onClick={() => onPlaceMessage(m)}>Place on a page</button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </aside>
    </>
  );
}
