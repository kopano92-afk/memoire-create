const POLL_MS = 1200;

export class Timestamp {
  constructor(ms) { this.ms = ms; }
  static now() { return new Timestamp(Date.now()); }
  static fromMillis(ms) { return new Timestamp(ms); }
  static fromDate(d) { return new Timestamp(d.getTime()); }
  get seconds() { return Math.floor(this.ms / 1000); }
  toMillis() { return this.ms; }
  toDate() { return new Date(this.ms); }
}

const pack = (v) => {
  if (v instanceof Timestamp) return { __time: v.ms };
  if (v instanceof Date) return { __time: v.getTime() };
  if (Array.isArray(v)) return v.map(pack);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, pack(x)]));
  return v;
};
const unpack = (v) => {
  if (Array.isArray(v)) return v.map(unpack);
  if (v && typeof v === "object") return "__time" in v ? new Timestamp(v.__time) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, unpack(x)]));
  return v;
};

async function send(body) {
  const res = await fetch("/__practice/db", { method: "POST", body: JSON.stringify(body) });
  const out = await res.json();
  if (!res.ok) throw Object.assign(new Error(out.message), { code: out.code });
  return out;
}

const newId = () => crypto.randomUUID().replaceAll("-", "").slice(0, 20);
const docRef = (path) => ({ type: "document", path, id: path.split("/").at(-1) });
const pathOf = (base, parts) => [base?.path, ...parts].filter(Boolean).join("/");

export const getFirestore = () => ({});
export const collection = (base, ...parts) => ({ type: "collection", path: pathOf(base, parts), steps: [] });
export const doc = (base, ...parts) => docRef(base.type === "collection" && !parts.length ? `${base.path}/${newId()}` : pathOf(base, parts));
export const query = (base, ...steps) => ({ ...base, steps: [...base.steps, ...steps] });
export const where = (field, op, value) => ({ kind: "where", field, op, value: pack(value) });
export const orderBy = (field, dir) => ({ kind: "orderBy", field, dir });
export const limit = (n) => ({ kind: "limit", n });
export const serverTimestamp = () => ({ __op: "now" });
export const increment = (n) => ({ __op: "add", n });
export const deleteField = () => ({ __op: "delete" });

const docSnap = (ref, data) => ({ id: ref.id, ref, exists: () => data !== null, data: () => (data === null ? undefined : unpack(data)) });
const listSnap = (rows) => {
  const docs = rows.map((r) => docSnap(docRef(r.path), r.data));
  return { docs, size: docs.length, empty: !docs.length, forEach: (f) => docs.forEach(f), docChanges: () => docs.map((d) => ({ type: "added", doc: d })) };
};
const read = async (target) => (target.type === "document"
  ? (await send({ op: "get", path: target.path })).data
  : (await send({ op: "query", path: target.path, steps: target.steps })).rows);
const snapOf = (target, raw) => (target.type === "document" ? docSnap(target, raw) : listSnap(raw));

export const getDoc = async (ref) => snapOf(ref, await read(ref));
export const getDocs = async (q) => snapOf(q, await read(q));

const change = (writes) => send({ op: "write", writes });
const setOp = (ref, data, o) => ({ op: "set", path: ref.path, data: pack(data), merge: !!o?.merge, replaceFields: !!o?.mergeFields });
const updateOp = (ref, data) => ({ op: "update", path: ref.path, data: pack(data) });
const deleteOp = (ref) => ({ op: "delete", path: ref.path });
export const setDoc = async (ref, data, o) => { await change([setOp(ref, data, o)]); };
export const updateDoc = async (ref, data) => { await change([updateOp(ref, data)]); };
export const deleteDoc = async (ref) => { await change([deleteOp(ref)]); };
export const addDoc = async (col, data) => {
  const ref = doc(col);
  await setDoc(ref, data);
  return ref;
};
export const writeBatch = () => {
  const writes = [];
  return {
    set: (...a) => writes.push(setOp(...a)), update: (...a) => writes.push(updateOp(...a)), delete: (...a) => writes.push(deleteOp(...a)),
    commit: async () => { if (writes.length) await change(writes); },
  };
};

export function onSnapshot(target, next, onError) {
  let live = true;
  let last;
  const look = async () => {
    try {
      const raw = await read(target);
      const now = JSON.stringify(raw);
      if (live && now !== last) { last = now; next(snapOf(target, raw)); }
    } catch (err) {
      if (live) onError?.(err);
    }
    if (live) setTimeout(look, POLL_MS);
  };
  look();
  return () => { live = false; };
}
