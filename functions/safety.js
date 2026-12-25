// ── SAFETY ───────────────────────────────────────────────────────────
// Checks for everything that arrives from a browser. A browser can be made to
// send anything, so nothing here trusts what the website's own pages checked.
const { HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const { todayInSouthAfrica } = require("./gift");

// ── Text ──

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

// The same object with every piece of text in it safe to put in an email.
function escapeAll(value) {
  if (typeof value === "string") return escapeHtml(value);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, escapeAll(v)]));
}

// Drops control and direction-changing characters, keeps line breaks.
function cleanText(value, max) {
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value)
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, "")
    .trim()
    .slice(0, max)
    .trim();
}
const cleanLine = (value, max) => cleanText(value, max).replace(/\s+/g, " ");

// Web addresses in a name, message or review are how strangers spread bad links.
const LINK = /https?:\S|\bwww\.\S|[a-z0-9-]+\.(?:com|net|org|co\.za|info|biz|xyz|ru|cn|tk|ly)\b|[a-z0-9-]\.[a-z]{2,}\/\S/i;
const hasLink = (text) => LINK.test(text || "");

function cleanEmail(value) {
  const email = cleanLine(value, 254).toLowerCase();
  // One address only: a comma would send our email to a whole list of strangers.
  return /^[^\s@,;:<>()[\]"\\]+@[^\s@,;:<>()[\]"\\]+\.[a-z]{2,}$/.test(email) ? email : null;
}

const isId = (value) => typeof value === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(value);

// ── Links ──

// Web links only, never javascript: or data:. Returns null for anything else.
function cleanLink(value) {
  if (typeof value !== "string" || value.length > 2000) return null;
  try {
    const url = new URL(value.trim());
    return /^https?:$/.test(url.protocol) && url.hostname.includes(".") && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

const STORAGE_ORIGINS = () => ["https://firebasestorage.googleapis.com", process.env.STORAGE_EMULATOR_HOST].filter(Boolean);

// The path of a file in our own Storage, or null when the address is not ours.
function storagePath(value) {
  if (typeof value !== "string" || value.length > 3000) return null;
  try {
    const url = new URL(value);
    const [, bucket, path] = url.pathname.match(/^\/v0\/b\/([^/]+)\/o\/([^/]+)$/) || [];
    if (!path || !STORAGE_ORIGINS().includes(url.origin)) return null;
    if (bucket !== admin.storage().bucket().name && !bucket.startsWith("memoire-de221.")) return null;
    const decoded = decodeURIComponent(path);
    return decoded.split("/").includes("..") ? null : decoded;
  } catch {
    return null;
  }
}

// Sample photos that only staff can upload.
const isOurSample = (path) => /^(template-defaults|template-covers|template-assets)\//.test(path || "");
const isPhotoOf = (path, uid) => !!path && path.startsWith(`users/${uid}/drafts/`);
const isTagFileOf = (path, uid) => !!path && path.startsWith(`nfc-uploads/${uid}/`);

const allowedPhoto = (url, uid) => {
  const path = storagePath(url);
  return isOurSample(path) || isPhotoOf(path, uid);
};

// ── Orders ──

function parseTag(value) {
  if (typeof value !== "string" || !value.trim().startsWith("{")) return null;
  try {
    const tag = JSON.parse(value);
    return tag && (tag.type === "link" || tag.type === "media") ? tag : null;
  } catch {
    return null;
  }
}

// What an NFC tag may open: a web link, or a file this customer uploaded here.
function cleanTag(tag, uid) {
  if (tag.type === "link") {
    const url = cleanLink(tag.url);
    return url && { type: "link", url, ...(tag.status === "ready" && { status: "ready" }) };
  }
  const path = storagePath(tag.mediaUrl);
  if (!isTagFileOf(path, uid) && !isOurSample(path)) return null;
  return {
    type: "media",
    mediaType: tag.mediaType === "video" ? "video" : "image",
    mediaUrl: tag.mediaUrl,
    mediaPath: path,
    status: "pending_review",
    uploadedAt: Number(tag.uploadedAt) || Date.now(),
  };
}

// The design that gets printed. Pictures from other websites and unsafe links
// are left out; `removed` counts them so the team can see something was off.
function cleanDesign(draft, uid) {
  let removed = 0;
  const photosOnly = (value) => {
    if (typeof value === "string") {
      if (!/^\s*(https?|ftp|data|blob|file|javascript|vbscript):|^\s*\/\//i.test(value) || allowedPhoto(value, uid)) return value;
      removed++;
      return "";
    }
    if (Array.isArray(value)) return value.map(photosOnly);
    if (!value || typeof value !== "object") return value;
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, photosOnly(v)]));
  };

  const photos = {};
  for (const [key, url] of Object.entries(draft.photos || {})) {
    if (!url) continue;
    if (allowedPhoto(url, uid)) photos[key] = url;
    else removed++;
  }

  const textValues = {};
  for (const [key, value] of Object.entries(draft.textValues || {})) {
    const tag = parseTag(value);
    if (tag) {
      const safe = cleanTag(tag, uid);
      if (safe) textValues[key] = JSON.stringify(safe);
      else if (tag.url || tag.mediaUrl) removed++;
    } else if (/nfc|qr/i.test(key) && /^\s*(javascript|data|vbscript|file|intent|blob):/i.test(value)) {
      removed++;
    } else {
      textValues[key] = value;
    }
  }

  return {
    removed,
    design: {
      photos,
      textValues,
      textStyles: draft.textStyles || {},
      customTextBoxes: draft.customTextBoxes || {},
      customPhotoBoxes: photosOnly(draft.customPhotoBoxes || {}),
      photoBoxOverrides: photosOnly(draft.photoBoxOverrides || {}),
      textBoxOverrides: draft.textBoxOverrides || {},
    },
  };
}

function cleanShipping(raw, accountEmail) {
  const s = raw && typeof raw === "object" ? raw : {};
  const out = {};
  for (const [key, max] of Object.entries({
    firstName: 60, lastName: 60, phone: 30, address1: 160, address2: 160, city: 80, province: 60, postalCode: 12,
  })) out[key] = cleanLine(s[key], max);
  out.email = cleanEmail(s.email) || accountEmail || "";
  return out;
}

function cleanDelivery(raw, optionId) {
  const p = raw?.pickupPoint;
  if (!p || typeof p !== "object") return { optionId, pickupPoint: null };
  const pickupPoint = {};
  for (const [key, max] of Object.entries({
    id: 80, code: 80, name: 120, type: 40, address: 250, city: 80, province: 60, postalCode: 12, tradingHours: 300,
  })) if (p[key] !== undefined && p[key] !== null) pickupPoint[key] = cleanLine(p[key], max);
  for (const key of ["lat", "lng"]) if (Number.isFinite(Number(p[key] ?? NaN))) pickupPoint[key] = Number(p[key]);
  return { optionId, pickupPoint };
}

// ── Limits ──

const PERIODS = {
  minute: () => String(Math.floor(Date.now() / 60000)),
  hour: () => String(Math.floor(Date.now() / 3600000)),
  day: () => todayInSouthAfrica(),
};

// Counts first and works later, inside a transaction, so sending many requests
// at the same moment can't slip past. All limits must have room, or none is used.
// limits: [{ key, max, per: "minute" | "hour" | "day", amount? }]
// Resolves to { ok, full: the key that is used up, left: [room after this turn] }.
async function takeTurn(limits) {
  const db = admin.firestore();
  const refs = limits.map((l) => db.collection("_rateLimits").doc(l.key));
  return db.runTransaction(async (tx) => {
    const snaps = await tx.getAll(...refs);
    const next = limits.map((l, i) => {
      const window = PERIODS[l.per]();
      const saved = snaps[i].exists ? snaps[i].data() : null;
      return { window, count: (saved?.window === window ? saved.count : 0) + (l.amount ?? 1) };
    });
    const full = limits.find((l, i) => next[i].count > l.max);
    if (full) return { ok: false, full: full.key };
    next.forEach((n, i) => tx.set(refs[i], n));
    return { ok: true, left: limits.map((l, i) => l.max - next[i].count) };
  });
}

async function requireTurn(limits, message) {
  const turn = await takeTurn(limits);
  if (!turn.ok) throw new HttpsError("resource-exhausted", message);
  return turn;
}

module.exports = {
  escapeHtml, escapeAll, cleanText, cleanLine, hasLink, cleanEmail, isId, cleanLink, storagePath,
  isOurSample, isPhotoOf, isTagFileOf, parseTag, cleanDesign, cleanShipping, cleanDelivery, takeTurn, requireTurn,
};
