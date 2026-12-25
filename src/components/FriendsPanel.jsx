import { useEffect, useState } from "react";
import { Check, Copy, MessageCircle, X } from "lucide-react";
import { CloseButton } from "../design/SiteNav";
import { Problem } from "../pages/Auth";
import { Ask } from "./EditorChrome";
import { auth } from "../firebase/config";
import { friendlyError, joinLink, removeFriendContribution, saveFriendInvite } from "../firebase/friends";
import "./friends.css";

const firstName = () => (auth.currentUser?.displayName || "").trim().split(/\s+/)[0];
const dateLabel = (ms) => new Date(ms).toLocaleDateString("en-ZA", { day: "numeric", month: "long" });

export default function FriendsPanel({ draftId, friends, saveDraft, usedUrls, trayUrls, isMessageUsed, onAddPhotos, onPlaceMessage, onClose }) {
  const { invite, items, loaded, refresh, markSeen, setInvite, dropItem } = friends;
  const [title, setTitle] = useState("");
  const [fromName, setFromName] = useState(firstName);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [ask, setAsk] = useState(null);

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
      <div className="fr-shade" onClick={onClose} />
      <aside className="mc fr-panel" role="dialog" aria-modal="true" aria-label="Make it together">
        <div className="fr-head">
          <h2 className="mc-h mc-h2">Make it <em>together</em></h2>
          <CloseButton onClick={onClose} />
        </div>

        <div className="fr-body">
          {!loaded && !error && <p className="fr-lead">Opening...</p>}

          {loaded && !invite && (
            <form onSubmit={createLink}>
              <p className="fr-lead">Send one link to friends and family. They add photos and messages from their phones, without an account, and you choose what goes in.</p>
              <label className="mc-label" htmlFor="fr-title">What's the magazine about?</label>
              <input id="fr-title" className="mc-input" required maxLength={80} placeholder="Thandi's 21st birthday" value={title} onChange={(e) => setTitle(e.target.value)} />
              <label className="mc-label" htmlFor="fr-from">Your name, so they know who's asking</label>
              <input id="fr-from" className="mc-input" required maxLength={40} autoComplete="given-name" value={fromName} onChange={(e) => setFromName(e.target.value)} />
              <button className="mc-btn wide" disabled={busy}>{busy ? "Creating your link…" : "Create link"}</button>
            </form>
          )}

          {invite && (
            <>
              {invite.open ? (
                <>
                  <p className="fr-lead">Anyone with this link can add to <strong>{invite.title}</strong>. Only you can see what they add.</p>
                  <div className="fr-link">{link}</div>
                  <div className="fr-row">
                    <a className="mc-btn" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer">
                      <MessageCircle size={16} /> WhatsApp
                    </a>
                    <button className="mc-btn line small" onClick={copy}>
                      {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy link"}
                    </button>
                  </div>
                  <div className="fr-state">
                    <span>Open until {dateLabel(invite.closesAt)}</span>
                    <button className="mc-link" disabled={busy} onClick={() => setOpen(false)}>Close link</button>
                  </div>
                </>
              ) : (
                <>
                  <p className="fr-lead">The link for <strong>{invite.title}</strong> is closed, so nobody can add to it. Everything they sent is still here.</p>
                  <button className="mc-btn line wide" disabled={busy} onClick={() => setOpen(true)}>Open link again</button>
                </>
              )}
            </>
          )}

          <Problem>{error}</Problem>

          {invite && items.length === 0 && (
            <p className="fr-lead">Nothing here yet. Photos and messages show up as soon as your friends send them.</p>
          )}

          {photos.length > 0 && (
            <>
              <div className="fr-section">
                <h3>Photos ({photos.length})</h3>
                {unused.length > 0 && <button className="mc-link" onClick={() => onAddPhotos(unused)}>Add all to tray</button>}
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
                          <button className="fr-photo-x" disabled={busy} onClick={() => setAsk(p)} aria-label={`Delete photo from ${p.name}`}><span><X size={13} /></span></button>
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
              <div className="fr-section"><h3>Messages ({messages.length})</h3></div>
              {messages.map((m) => (
                <div className="fr-message" key={m.id}>
                  <p>{m.text}</p>
                  <div className="fr-message-foot">
                    <div>
                      <div className="fr-name">{m.name}</div>
                      {isMessageUsed(m) && <div className="fr-sub">In your magazine</div>}
                    </div>
                    <button className="mc-link" disabled={busy} onClick={() => setAsk(m)}>Delete</button>
                    <button className="mc-btn line small" onClick={() => onPlaceMessage(m)}>Place on a page</button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </aside>
      {ask && <Ask title={`Delete this ${ask.kind}?`} text={`${ask.name} sent it. It is gone for good.`} yes="Delete it" no="Keep it" onYes={() => remove(ask)} onClose={() => setAsk(null)} />}
    </>
  );
}
