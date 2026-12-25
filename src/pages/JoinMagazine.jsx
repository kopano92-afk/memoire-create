import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ImagePlus, X } from "lucide-react";
import { addFriendContribution, friendlyError, getFriendInvite } from "../firebase/friends";
import { pickFile } from "../utils/pickFile";
import { preparePhoto } from "../utils/preparePhoto";
import { Problem } from "./Auth";
import BookLoader from "../components/BookLoader";
import "./join.css";

const MAX_AT_ONCE = 12;
const MAX_MESSAGE = 400;
const STARTERS = ["My favourite memory of us is ", "What I love most about you is ", "My wish for you is "];

function Shell({ children }) {
  return (
    <div className="mc jm">
      <header className="mc-nav"><Link to="/" className="mc-logo">Mém<em>oire Create</em></Link></header>
      <main>{children}</main>
    </div>
  );
}

function Notice({ title, children, showStart }) {
  return (
    <Shell>
      <div className="jm-head">
        <h1 className="mc-h mc-h1">{title}</h1>
        {children}
        {showStart && <Link to="/templates" className="mc-btn">Make your own magazine</Link>}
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
      <div className="jm-page-words" style={{ fontSize: size, opacity: message ? 1 : 0.5 }}>{message || "Your words here"}</div>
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

  if (loadError) return <Notice title="This link does not open"><p>{loadError}</p></Notice>;
  if (!invite) return <Shell><div className="jm-head"><BookLoader text="Opening the magazine" /></div></Shell>;

  if (done) {
    const what = [
      done.photos && `${done.photos} photo${done.photos === 1 ? "" : "s"}`,
      done.message && "your message",
    ].filter(Boolean).join(" and ");
    return (
      <Notice title={`Thank you, ${name.trim()}`} showStart>
        <p>{invite.fromName} now has {what} for {invite.title}.</p>
        {invite.open && <button className="mc-btn line" onClick={() => setDone(null)}>Add something else</button>}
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
        <h1 className="mc-h mc-h1">{invite.title}</h1>
        <p className="mc-lead">{invite.fromName} is making a printed magazine and wants you in it. Add your photos, a few words, or both.</p>
      </header>

      <form className="jm-cols" onSubmit={send}>
        <fieldset disabled={sending} className="jm-form">
          <div className="jm-field">
            <label className="mc-label" htmlFor="jm-name">Your name</label>
            <input id="jm-name" className="mc-input" required maxLength={40} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="jm-field">
            <span className="mc-label">Your photos</span>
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
            <label className="mc-label" htmlFor="jm-message">Your message</label>
            <div className="mc-chips">
              {STARTERS.map((s) => <button type="button" className="mc-chip" key={s} onClick={() => addStarter(s)}>{s.trim()}…</button>)}
            </div>
            <textarea id="jm-message" ref={messageBoxRef} className="mc-input" rows={5} maxLength={MAX_MESSAGE} value={message} onChange={(e) => setMessage(e.target.value)} />
            <div className="jm-hint"><span>Your name is printed with it.</span><span>{MAX_MESSAGE - message.length} left</span></div>
          </div>

          <Problem>{error}</Problem>
          <button className="mc-btn wide" disabled={!canSend}>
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
