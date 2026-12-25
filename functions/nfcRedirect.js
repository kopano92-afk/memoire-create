const { onRequest } = require("firebase-functions/v2/https");
const { getFirestore } = require("firebase-admin/firestore");

const { cleanLink, escapeHtml, isId, storagePath } = require("./safety");

const db = getFirestore();
const RETENTION_DAYS = 730; // ~2 years

// Places people normally link to. These open at once. Any other address is
// shown first, so our own link can't be used to hide a harmful website.
const OPEN_AT_ONCE = [
  "youtube.com", "youtu.be", "vimeo.com", "spotify.com", "music.apple.com", "soundcloud.com",
  "photos.google.com", "photos.app.goo.gl", "instagram.com", "facebook.com", "tiktok.com",
];
const opensAtOnce = (host) => OPEN_AT_ONCE.some((h) => host === h || host.endsWith(`.${h}`));

exports.nfcRedirect = onRequest(async (req, res) => {
  const orderId = req.path.split("/").filter(Boolean).pop();
  if (!isId(orderId)) {
    res.status(400).send(renderMessagePage("Missing reference", "This link is missing an order reference."));
    return;
  }

  let data;
  try {
    const snap = await db.collection("orders").doc(orderId).get();
    if (!snap.exists) {
      res.status(404).send(renderExpiredPage());
      return;
    }
    data = snap.data();
  } catch (err) {
    console.error("nfcRedirect: failed to load order", orderId, err);
    res.status(500).send(renderMessagePage("Something went wrong", "Please try again in a moment."));
    return;
  }

  const nfcKey = Object.keys(data.textValues || {}).find((k) => {
    const val = data.textValues[k];
    if (!val) return false;
    try {
      const parsed = JSON.parse(val);
      return parsed && typeof parsed === "object" && (parsed.type === "link" || parsed.type === "media");
    } catch {
      return false;
    }
  });
  const raw = nfcKey ? data.textValues[nfcKey] : null;

  let nfcValue = null;
  if (raw) {
    try { nfcValue = JSON.parse(raw); }
    catch { nfcValue = null; }
  }

  if (!nfcValue) {
    res.status(404).send(renderExpiredPage());
    return;
  }

  const link = nfcValue.type === "link" ? cleanLink(nfcValue.url) : null;
  if (link) {
    if (opensAtOnce(new URL(link).hostname)) res.redirect(302, link);
    else res.status(200).send(renderLinkPage(link));
    return;
  }

  // Only files kept in our own Storage are ever shown on this page.
  if (nfcValue.type === "media" && storagePath(nfcValue.mediaUrl)) {
    const uploadedAt = nfcValue.uploadedAt || 0;
    const ageDays = (Date.now() - uploadedAt) / (1000 * 60 * 60 * 24);
    if (uploadedAt && ageDays > RETENTION_DAYS) {
      res.status(410).send(renderExpiredPage());
      return;
    }

    // Serve the dynamic Light/Dark mode UI
    res.status(200).send(renderPremiumUI(nfcValue, data.template || "Your Mémoire Create"));
    return;
  }

  res.status(200).send(
    renderMessagePage("Almost ready", "This memory is still being prepared — please check back shortly.")
  );
});

// ── DYNAMIC LIGHT/DARK MODE UI ──
function renderPremiumUI(media, template) {
  const { mediaType } = media;
  const mediaUrl = escapeHtml(media.mediaUrl);
  const templateName = escapeHtml(template);
  const isVideo = mediaType === "video";

  const mediaContent = isVideo
    ? `
      <div class="video-landing" id="videoLanding">
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="var(--accent)"/></svg>
        <h2 class="ready-title">Video Memory Unlocked</h2>
        <p class="ready-desc">Tap below to play your video.</p>
        <button type="button" class="play-btn" id="playBtn">Play Video</button>
      </div>

      <div class="video-player" id="videoPlayer" hidden>
        <video
          id="memVideo"
          src="${mediaUrl}"
          playsinline
          webkit-playsinline
          preload="metadata"
        ></video>

        <div class="video-controls">
          <button type="button" class="ctrl-btn" id="playPauseBtn" aria-label="Play/Pause">
            <svg id="playIcon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
            <svg id="pauseIcon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="display:none"><rect x="5" y="4" width="5" height="16"/><rect x="14" y="4" width="5" height="16"/></svg>
          </button>

          <span class="time-label" id="timeCurrent">0:00</span>

          <div class="scrubber" id="scrubber">
            <div class="scrubber-fill" id="scrubberFill"></div>
          </div>

          <span class="time-label" id="timeDuration">0:00</span>

          <button type="button" class="ctrl-btn" id="fullscreenBtn" aria-label="Fullscreen">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
          </button>
        </div>
      </div>
      `
    : `
      <img src="${mediaUrl}" alt="A captured memory" class="media-element" />
      <a href="${mediaUrl}" target="_blank" rel="noopener noreferrer" class="fallback-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        View Full Image
      </a>
      `;

  // IMPORTANT: this must be an external, same-origin file (not an inline
  // <script> block). The site's CSP is script-src 'self' ..., which blocks
  // inline scripts outright. /nfc-video-player.js must be deployed as a
  // static file in the Firebase Hosting public folder so it's served from
  // the same origin as this page.
  const videoScript = isVideo
    ? `<script src="/nfc-video-player.js" defer></script>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"/>
  <title>Mémoire Create | ${templateName}</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #faf8f5;
      --text: #1a1714;
      --text-muted: #8a8178;
      --accent: #c9a96e;
      --surface: #ffffff;
      --border: #d6cfc7;
      --shadow: rgba(26, 23, 20, 0.08);
    }

    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #12100e;
        --text: #faf8f5;
        --text-muted: #948a79;
        --accent: #d4b884;
        --surface: #1a1714;
        --border: rgba(201, 169, 110, 0.2);
        --shadow: rgba(0, 0, 0, 0.4);
      }
    }

    body {
      margin: 0;
      padding: 0;
      background-color: var(--bg);
      color: var(--text);
      font-family: 'DM Sans', sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      transition: background-color 0.3s ease, color 0.3s ease;
    }

    .glass-nav { text-align: center; padding: 40px 20px 20px; }
    .logo { font-family: 'Playfair Display', serif; font-size: 28px; letter-spacing: 0.04em; margin: 0; font-weight: 400; }
    .logo em { color: var(--accent); }
    .subtitle { font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: var(--text-muted); margin-top: 10px; }

    .content-wrapper {
      flex: 1; display: flex; align-items: center; justify-content: center;
      padding: 0 20px 40px; width: 100%; box-sizing: border-box;
    }

    .frame {
      width: 100%; max-width: 440px; background: var(--surface); padding: 32px 24px;
      border-radius: 20px; border: 1px solid var(--border); box-shadow: 0 24px 48px var(--shadow);
      display: flex; flex-direction: column; align-items: center; text-align: center;
      transition: all 0.3s ease;
    }

    .video-landing { display: flex; flex-direction: column; align-items: center; }

    .ready-title { font-family: 'Playfair Display', serif; font-weight: 500; font-size: 22px; margin: 20px 0 8px; color: var(--text); }
    .ready-desc { font-size: 14px; color: var(--text-muted); margin: 0 0 28px; line-height: 1.6; }

    .play-btn {
      display: inline-flex; align-items: center; justify-content: center; padding: 14px 36px;
      border-radius: 100px; background: var(--accent); color: #ffffff !important; border: none;
      cursor: pointer; text-decoration: none; font-size: 14px; font-weight: 600; letter-spacing: 0.02em;
      transition: opacity 0.2s ease, transform 0.1s ease; box-shadow: 0 8px 20px rgba(201, 169, 110, 0.3);
      font-family: 'DM Sans', sans-serif;
    }
    .play-btn:hover { opacity: 0.9; transform: translateY(-2px); }

    /* Custom video player */
    .video-player { width: 100%; display: flex; flex-direction: column; align-items: center; }

    #memVideo {
      width: 100%;
      max-height: 65vh;
      border-radius: 12px;
      background: #000;
      display: block;
      cursor: pointer;
    }

    .video-controls {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 14px;
      padding: 8px 12px;
      border-radius: 100px;
      background: var(--bg);
      border: 1px solid var(--border);
      box-sizing: border-box;
    }

    .ctrl-btn {
      background: none; border: none; color: var(--accent); cursor: pointer;
      display: flex; align-items: center; justify-content: center; padding: 4px; flex-shrink: 0;
    }

    .time-label { font-size: 11px; color: var(--text-muted); min-width: 30px; text-align: center; flex-shrink: 0; }

    .scrubber {
      flex: 1; height: 4px; background: var(--border); border-radius: 4px; position: relative; cursor: pointer;
    }
    .scrubber-fill {
      position: absolute; left: 0; top: 0; height: 100%; width: 0%;
      background: var(--accent); border-radius: 4px;
    }

    .media-element { width: 100%; max-height: 65vh; object-fit: contain; display: block; border-radius: 12px; }

    .fallback-btn {
      margin-top: 20px; display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px;
      border-radius: 100px; background: transparent; border: 1px solid var(--border); color: var(--text);
      text-decoration: none; font-size: 13px; font-weight: 500; transition: background 0.2s ease;
    }
    .fallback-btn:hover { background: rgba(0,0,0,0.05); }

    .footer {
      text-align: center; padding: 24px; font-family: 'Playfair Display', serif;
      font-style: italic; color: var(--text-muted); font-size: 15px;
    }
  </style>
</head>
<body>
  <div class="glass-nav">
    <h1 class="logo">Mém<em>oire</em></h1>
    <div class="subtitle">${templateName}</div>
  </div>

  <div class="content-wrapper">
    <div class="frame">
      ${mediaContent}
    </div>
  </div>

  <div class="footer">
    A memory, captured forever.
  </div>

  ${videoScript}
</body>
</html>`;
}

function renderExpiredPage() {
  return renderMessagePage("Memory unavailable", "This memory is no longer available or the link is incorrect.");
}

function renderLinkPage(link) {
  return renderMessagePage(
    "This page opens another website",
    `The person who made this magazine linked it to <b>${escapeHtml(new URL(link).hostname)}</b>. Only carry on if you trust them.`,
    `<a class="go" href="${escapeHtml(link)}" rel="noopener noreferrer">Open the website</a>`
  );
}

// title, body and action are HTML: escape anything a customer typed.
function renderMessagePage(title, body, action = "") {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>Mémoire Create</title>
  <style>
    :root {
      --bg: #faf8f5; --text: #1a1714; --muted: #8a8178; --border: #d6cfc7; --surface: #ffffff;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #12100e; --text: #faf8f5; --muted: #948a79; --border: rgba(201, 169, 110, 0.2); --surface: #1a1714;
      }
    }
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; background:var(--bg); font-family:'Helvetica Neue', Helvetica, Arial, sans-serif; text-align:center; padding:24px; transition: all 0.3s ease; }
    .box { background: var(--surface); padding: 40px; border-radius: 16px; border: 1px solid var(--border); max-width: 400px; width: 100%; box-shadow: 0 10px 30px rgba(0,0,0,0.05); }
    h2 { color: var(--text); margin:0 0 12px; font-weight: 500; font-size: 22px; }
    p { color: var(--muted); margin:0; line-height: 1.6; font-size: 15px; overflow-wrap: anywhere; }
    .go { display:inline-block; margin-top:24px; padding:14px 28px; border-radius:2px; background:var(--text); color:var(--bg); text-decoration:none; font-size:15px; }
  </style>
</head>
<body>
  <div class="box">
    <h2>${title}</h2>
    <p>${body}</p>
    ${action}
  </div>
</body>
</html>`;
}