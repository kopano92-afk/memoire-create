// A small file-backed stand-in for Firestore and Storage, used only by
// `npm run practice`. Everything lives in the .practice folder.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DIR = process.env.PRACTICE_DIR || path.join(__dirname, "..", ".practice");
const DB_FILE = path.join(DIR, "data.json");
const FILES = path.join(DIR, "files");
fs.mkdirSync(FILES, { recursive: true });

// The shop's public template photos, prices and stock, copied on 24 December 2026.
const SHOP = require("./shop.json");
const START = { "users/demo": { email: "you@practice.local", fullName: "Practice Customer", roles: ["owner"] } };
let docs;
try { docs = { ...SHOP, ...JSON.parse(fs.readFileSync(DB_FILE, "utf8")) }; } catch { docs = { ...SHOP, ...START }; }

let timer = null;
const save = () => {
  if (timer) return;
  timer = setTimeout(() => { timer = null; fs.writeFileSync(DB_FILE, JSON.stringify(docs)); }, 200);
};

// Dates are kept as { __time: ms }; special values as { __op }.
const isMap = (v) => v && typeof v === "object" && !Array.isArray(v) && !("__time" in v) && !("__op" in v);
const newId = () => crypto.randomBytes(15).toString("base64url").replace(/[-_]/g, "x");

function resolve(value, before) {
  if (Array.isArray(value)) return value.map((v) => resolve(v));
  if (!value || typeof value !== "object") return value;
  if (value.__op === "now") return { __time: Date.now() };
  if (value.__op === "add") return (typeof before === "number" ? before : 0) + value.n;
  if ("__time" in value) return value;
  const out = {};
  for (const [k, v] of Object.entries(value)) if (v !== undefined && v?.__op !== "delete") out[k] = resolve(v, before?.[k]);
  return out;
}

function mergeInto(target, changes) {
  const out = { ...target };
  for (const [k, v] of Object.entries(changes)) {
    if (v === undefined) continue;
    if (v?.__op === "delete") delete out[k];
    else if (isMap(v) && isMap(out[k])) out[k] = mergeInto(out[k], v);
    else out[k] = resolve(v, out[k]);
  }
  return out;
}

const store = {
  newId,
  get: (p) => docs[p] ?? null,
  set(p, data, merge, replaceFields) {
    if (replaceFields) docs[p] = { ...docs[p], ...resolve(data) };
    else docs[p] = merge && docs[p] ? mergeInto(docs[p], data) : resolve(data);
    save();
  },
  update(p, data) {
    if (!docs[p]) throw Object.assign(new Error(`No document to update: ${p}`), { code: "not-found" });
    const out = { ...docs[p] };
    for (const [key, v] of Object.entries(data)) {
      const keys = key.split(".");
      let at = out;
      for (const k of keys.slice(0, -1)) { at[k] = { ...(at[k] || {}) }; at = at[k]; }
      const last = keys.at(-1);
      if (v?.__op === "delete") delete at[last];
      else if (v !== undefined) at[last] = resolve(v, at[last]);
    }
    docs[p] = out;
    save();
  },
  remove(p) { delete docs[p]; save(); },
  query(collection, steps = []) {
    const plain = (v) => (v && typeof v === "object" && "__time" in v ? v.__time : v);
    let rows = Object.entries(docs)
      .filter(([p]) => p.startsWith(`${collection}/`) && !p.slice(collection.length + 1).includes("/"))
      .map(([p, data]) => ({ path: p, data }));
    for (const s of steps) {
      const at = (r) => plain(s.field.split(".").reduce((o, k) => o?.[k], r.data));
      if (s.kind === "where") {
        const want = Array.isArray(s.value) ? s.value.map(plain) : plain(s.value);
        const test = {
          "==": (v) => v === want, "!=": (v) => v !== undefined && v !== want,
          "<": (v) => v < want, "<=": (v) => v <= want, ">": (v) => v > want, ">=": (v) => v >= want,
          in: (v) => want.includes(v), "array-contains": (v) => Array.isArray(v) && v.includes(want),
        }[s.op];
        rows = rows.filter((r) => { const v = at(r); return v !== undefined && test(v); });
      } else if (s.kind === "orderBy") {
        const sign = s.dir === "desc" ? -1 : 1;
        rows = rows.filter((r) => at(r) !== undefined).sort((a, b) => (at(a) < at(b) ? -sign : at(a) > at(b) ? sign : 0));
      } else if (s.kind === "limit") rows = rows.slice(0, s.n);
    }
    return rows;
  },
};

const fileFor = (p) => path.join(FILES, crypto.createHash("sha1").update(p).digest("hex"));
const files = {
  save(p, bytes, type) {
    fs.writeFileSync(fileFor(p), bytes);
    fs.writeFileSync(`${fileFor(p)}.json`, JSON.stringify({ path: p, type: type || "application/octet-stream" }));
  },
  read(p) {
    try { return { bytes: fs.readFileSync(fileFor(p)), type: JSON.parse(fs.readFileSync(`${fileFor(p)}.json`, "utf8")).type }; } catch { return null; }
  },
  remove(p) { fs.rmSync(fileFor(p), { force: true }); fs.rmSync(`${fileFor(p)}.json`, { force: true }); },
  removeUnder(prefix) {
    for (const f of fs.readdirSync(FILES).filter((n) => n.endsWith(".json"))) {
      const p = JSON.parse(fs.readFileSync(path.join(FILES, f), "utf8")).path;
      if (p.startsWith(prefix)) files.remove(p);
    }
  },
};

module.exports = { store, files };
