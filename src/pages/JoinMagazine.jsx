import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ImagePlus, X } from "lucide-react";
import { addFriendContribution, friendlyError, getFriendInvite } from "../firebase/friends";
import { pickFile } from "../utils/pickFile";
import { preparePhoto } from "../utils/preparePhoto";

const MAX_AT_ONCE = 12;
const MAX_MESSAGE = 400;
const STARTERS = ["My favourite memory of us is ", "What I love most about you is ", "My wish for you is "];

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');
  .jm *, .jm *::before, .jm *::after { box-sizing: border-box; margin: 0; padding: 0; }
  .jm { min-height: 100vh; background: #f4f1ea; color: #17140f; font-family: 'DM Sans', sans-serif; -webkit-font-smoothing: antialiased; padding: 24px 24px 110px; }
  .jm-in { max-width: 980px; margin: 0 auto; }
  .jm-logo { font-family: 'Playfair Display', serif; font-size: 18px; font-weight: 500; color: #17140f; text-decoration: none; }
  .jm-logo em { color: #9a6d33; }
  .jm-head { margin: 44px 0 36px; max-width: 620px; }
  .jm-head p { font-size: 17px; line-height: 1.55; color: #5d5445; }
  .jm-head h1 { font-family: 'Playfair Display', serif; font-weight: 500; font-size: clamp(36px, 7vw, 60px); line-height: 1.06; margin: 0 0 14px; overflow-wrap: anywhere; text-wrap: balance; }
  .jm-cols { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 64px; align-items: start; }
  .jm-field { margin-bottom: 30px; }
  .jm-field label, .jm-field .jm-label { display: block; font-size: 15px; font-weight: 500; margin-bottom: 8px; }
  .jm-input { width: 100%; padding: 13px 14px; border: 1px solid #c9beab; border-radius: 3px; background: #fffdf9; font: 400 16px/1.55 'DM Sans', sans-serif; color: #17140f; resize: vertical; }
  .jm-hint { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; color: #6b6253; margin-top: 6px; }
  .jm-starters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
  .jm-starter { min-height: 40px; padding: 8px 14px; border: 1px solid #c9beab; border-radius: 20px; background: transparent; font: 400 13.5px 'DM Sans', sans-serif; color: #17140f; cursor: pointer; }
  .jm-starter:hover { background: #fffdf9; }
  .jm-photos { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 10px; }
  .jm-photo { position: relative; aspect-ratio: 1; }
  .jm-photo img { width: 100%; height: 100%; object-fit: cover; border-radius: 3px; display: block; }
  .jm-photo.failed img { opacity: 0.4; }
  .jm-photo-x { position: absolute; top: 0; right: 0; width: 40px; height: 40px; padding: 6px; border: none; background: none; cursor: pointer; display: flex; justify-content: flex-end; }
  .jm-photo-x span { width: 24px; height: 24px; border-radius: 50%; background: rgba(23,20,15,0.8); color: white; display: flex; align-items: center; justify-content: center; }
  .jm-add { aspect-ratio: 1; border: 1px dashed #9a6d33; border-radius: 3px; background: transparent; color: #7d5626; font: 500 13px 'DM Sans', sans-serif; display: flex; flex-direction: column; gap: 6px; align-items: center; justify-content: center; cursor: pointer; }
  .jm-add.first { grid-column: 1 / -1; aspect-ratio: auto; padding: 30px 16px; font-size: 15px; }
  .jm-add:hover { background: #fffdf9; }
  .jm-send { width: 100%; min-height: 52px; border: none; border-radius: 3px; background: #17140f; color: white; font: 500 16px 'DM Sans', sans-serif; cursor: pointer; }
  .jm-send:disabled { opacity: 0.45; cursor: default; }
  .jm-link { display: inline-flex; align-items: center; justify-content: center; text-decoration: none; padding: 0 26px; width: auto; }
  .jm-error { color: #a5281b; font-size: 14px; line-height: 1.5; margin-bottom: 14px; }
  .jm-note { font-size: 13px; line-height: 1.55; color: #6b6253; margin-top: 14px; }
  .jm-note a { color: inherit; }
  .jm-side { position: sticky; top: 28px; }
  .jm-page { background: #fffdf9; aspect-ratio: 210 / 297; padding: 8%; display: flex; flex-direction: column; gap: 6%; box-shadow: 0 1px 2px rgba(23,20,15,0.12), 0 24px 50px -18px rgba(23,20,15,0.32); overflow: hidden; }
  .jm-page-pics { flex: 1 1 0; min-height: 0; display: grid; gap: 6px; }
  .jm-page-pics img { width: 100%; height: 100%; min-height: 0; object-fit: cover; display: block; }
  .jm-page-pics.n0 { border: 1px dashed #cfc5b4; }
  .jm-page-pics.n2 { grid-template-rows: 1fr 1fr; }
  .jm-page-pics.n3 { grid-template: 1.5fr 1fr / 1fr 1fr; }
  .jm-page-pics.n3 img:first-child { grid-column: 1 / -1; }
  .jm-page-words { font-family: 'Playfair Display', serif; font-style: italic; line-height: 1.45; overflow-wrap: anywhere; }
  .jm-page-by { font-size: 12px; color: #6b6253; margin-top: -3%; overflow-wrap: anywhere; }
  .jm-side figcaption { font-size: 13px; color: #6b6253; margin-top: 14px; line-height: 1.5; }
  .jm :focus-visible { outline: 2px solid #9a6d33; outline-offset: 2px; }
  @media (max-width: 860px) {
    .jm { padding: 20px 20px 110px; }
    .jm-head { margin: 32px 0 28px; }
    .jm-cols { grid-template-columns: minmax(0, 1fr); gap: 40px; }
    .jm-side { position: static; max-width: 320px; width: 100%; margin: 0 auto; }
    .jm-side.empty { display: none; }
  }
`;

function Shell({ children }) {
  return (
    <div className="jm">
      <style>{css}</style>
      <div className="jm-in">
        <Link to="/" className="jm-logo">Mém<em>oire Create</em></Link>
        {children}
      </div>
    </div>
  );
}

function Notice({ title, children, showStart }) {
  return (
    <Shell>
      <div className="jm-head">
        <h1>{title}</h1>
        {children}
        {showStart && (
          <p style={{ marginTop: 28 }}><Link to="/templates" className="jm-send jm-link">Make your own magazine</Link></p>
        )}
      </div>
    </Shell>
  );
}

// How this friend's photos and words could look on a printed page.
function PagePreview({ photos, message, name }) {
  const shown = photos.filter((p) => !p.failed).slice(0, 3);
  const size = message.length > 260 ? 11.5 : message.length > 120 ? 14 : 18;
  return (
    <div className="jm-page" aria-hidden="true">
      <div className={`jm-page-pics n${shown.length}`}>
        {shown.map((p) => <img key={p.id} src={p.preview} alt="" />)}
      </div>
      <div className="jm-page-words" style={{ fontSize: size, color: message ? "#17140f" : "#8d8270" }}>{message || "Your words here"}</div>
      <div className="jm-page-by">{name || "Your name"}</div>
    </div>
  );
}

export default function JoinMagazine() {
  const { token } = useParams();
  const [invite, setInvite] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [photos, setPhotos] = useState([]);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);
  const messageIdRef = useRef(crypto.randomUUID());
  const messageBoxRef = useRef(null);
  const sentRef = useRef({ photos: 0, message: false }); // adds up over retries, for the thank you
  const photosRef = useRef(photos);

  useEffect(() => { photosRef.current = photos; }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  useEffect(() => {
    // A private link: keep it out of search results.
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  useEffect(() => {
    let current = true;
    getFriendInvite({ token })
      .then((data) => current && setInvite(data))
      .catch((err) => current && setLoadError(friendlyError(err)));
    return () => { current = false; };
  }, [token]);

  if (loadError) return <Notice title="We couldn't open this magazine"><p>{loadError}</p></Notice>;
  if (!invite) return <Shell><div className="jm-head"><p>Opening the magazine…</p></div></Shell>;

  if (done) {
    const what = [
      done.photos && `${done.photos} photo${done.photos === 1 ? "" : "s"}`,
      done.message && "your message",
    ].filter(Boolean).join(" and ");
    return (
      <Notice title={`Thank you, ${name.trim()}`} showStart>
        <p>{invite.fromName} now has {what} for {invite.title}.</p>
        {invite.open && <p style={{ marginTop: 14 }}>
          <button className="jm-starter" onClick={() => setDone(null)}>Add something else</button>
        </p>}
      </Notice>
    );
  }

  if (!invite.open) {
    return (
      <Notice title={invite.title} showStart>
        <p>{invite.fromName} has finished collecting photos and messages for this magazine.</p>
      </Notice>
    );
  }

  const room = Math.min(MAX_AT_ONCE, invite.photosLeft) - photos.length;
  const sending = progress !== null;
  const canSend = name.trim() && (photos.length > 0 || message.trim()) && !sending;

  const addPhotos = () => pickFile({
    multiple: true,
    onFiles: (list) => {
      const files = Array.from(list).filter((f) => f.type.startsWith("image/") || /\.hei[cf]$/i.test(f.name));
      setError(files.length > room ? `You can send ${MAX_AT_ONCE} photos at a time, so we added the first ${room}.` : "");
      const added = files.slice(0, room).map((file) => ({ id: crypto.randomUUID(), file, preview: URL.createObjectURL(file) }));
      setPhotos((prev) => [...prev, ...added]);
    },
  });

  const removePhoto = (photo) => {
    URL.revokeObjectURL(photo.preview);
    setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
  };

  const addStarter = (text) => {
    setMessage((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text).slice(0, MAX_MESSAGE));
    messageBoxRef.current?.focus();
  };

  const send = async (e) => {
    e.preventDefault();
    if (!canSend) return;
    setError("");
    const total = photos.length + (message.trim() ? 1 : 0);
    let sentPhotos = 0;
    let sentMessage = false;
    let problem = "";
    const failed = [];
    setProgress({ now: 1, total });

    if (message.trim()) {
      try {
        await addFriendContribution({ token, id: messageIdRef.current, kind: "message", name, text: message });
        sentMessage = true;
        messageIdRef.current = crypto.randomUUID();
      } catch (err) {
        problem = friendlyError(err);
      }
    }
    // One at a time, so a phone on a slow connection keeps making progress.
    for (const photo of photos) {
      setProgress({ now: (message.trim() ? 1 : 0) + sentPhotos + failed.length + 1, total });
      let image;
      try {
        image = await preparePhoto(photo.file);
      } catch {
        problem = "We couldn't open the photos still showing above. Try a JPG or PNG, or a screenshot of the photo.";
        failed.push({ ...photo, failed: true });
        continue;
      }
      try {
        await addFriendContribution({ token, id: photo.id, kind: "photo", name, image });
        sentPhotos++;
      } catch (err) {
        problem = friendlyError(err);
        failed.push({ ...photo, failed: true });
      }
    }

    photos.filter((p) => !failed.some((f) => f.id === p.id)).forEach((p) => URL.revokeObjectURL(p.preview));
    setPhotos(failed);
    if (sentMessage) setMessage("");
    setInvite((prev) => ({ ...prev, photosLeft: prev.photosLeft - sentPhotos }));
    setProgress(null);
    sentRef.current = { photos: sentRef.current.photos + sentPhotos, message: sentRef.current.message || sentMessage };
    if (problem) {
      const sent = sentPhotos + (sentMessage ? 1 : 0);
      setError(sent ? `${sent} of ${total} sent. ${problem}` : problem);
    } else {
      setDone(sentRef.current);
      sentRef.current = { photos: 0, message: false };
      window.scrollTo(0, 0);
    }
  };

  return (
    <Shell>
      <header className="jm-head">
        <h1>{invite.title}</h1>
        <p>{invite.fromName} is making a printed magazine and wants you in it. Add your photos, a few words, or both.</p>
      </header>

      <form className="jm-cols" onSubmit={send}>
        <fieldset disabled={sending} style={{ border: "none", minWidth: 0 }}>
          <div className="jm-field">
            <label htmlFor="jm-name">Your name</label>
            <input id="jm-name" className="jm-input" required maxLength={40} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="jm-field">
            <span className="jm-label">Your photos</span>
            <div className="jm-photos">
              {photos.map((p) => (
                <div className={`jm-photo ${p.failed ? "failed" : ""}`} key={p.id}>
                  <img src={p.preview} alt="" />
                  <button type="button" className="jm-photo-x" onClick={() => removePhoto(p)} aria-label="Remove photo"><span><X size={14} /></span></button>
                </div>
              ))}
              {room > 0 && (
                <button type="button" className={`jm-add ${photos.length ? "" : "first"}`} onClick={addPhotos}>
                  <ImagePlus size={22} strokeWidth={1.5} /> {photos.length ? "Add more" : "Choose photos"}
                </button>
              )}
            </div>
            {invite.photosLeft <= 0 && <div className="jm-hint">This magazine has all the photos it can take, but you can still write a message.</div>}
          </div>

          <div className="jm-field">
            <label htmlFor="jm-message">Your message</label>
            <div className="jm-starters">
              {STARTERS.map((s) => <button type="button" className="jm-starter" key={s} onClick={() => addStarter(s)}>{s.trim()}…</button>)}
            </div>
            <textarea id="jm-message" ref={messageBoxRef} className="jm-input" rows={5} maxLength={MAX_MESSAGE} value={message} onChange={(e) => setMessage(e.target.value)} />
            <div className="jm-hint"><span>Your name is printed with it.</span><span>{MAX_MESSAGE - message.length} left</span></div>
          </div>

          {error && <p className="jm-error" role="alert">{error}</p>}
          <button className="jm-send" disabled={!canSend}>
            {sending ? `Sending ${progress.now} of ${progress.total}…` : `Send to ${invite.fromName}`}
          </button>
          <p className="jm-note">
            Only {invite.fromName} and the Mémoire Create team who print the magazine can see what you send. Please only send photos you're happy to have printed. <Link to="/privacy">Privacy policy</Link>
          </p>
        </fieldset>

        <figure className={`jm-side ${photos.length || message.trim() ? "" : "empty"}`}>
          <PagePreview photos={photos} message={message.trim()} name={name.trim()} />
          <figcaption>An idea of how it could look. {invite.fromName} chooses the final design.</figcaption>
        </figure>
      </form>
    </Shell>
  );
}
