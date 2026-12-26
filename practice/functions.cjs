// Runs the real code in functions/ against the practice store. Only outside
// services (Paystack, email, lockers, photo checks, AI) are pretend.
const Module = require("module");
const crypto = require("crypto");
const { store, files } = require("./store.cjs");

const payments = new Map(); // reference -> amount in cents
const emails = [];

// ── firebase-admin ──
class Timestamp {
  constructor(ms) { this.ms = ms; }
  static now() { return new Timestamp(Date.now()); }
  static fromMillis(ms) { return new Timestamp(ms); }
  static fromDate(d) { return new Timestamp(d.getTime()); }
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
const snapOf = (ref, data) => ({ id: ref.id, ref, exists: !!data, data: () => (data ? unpack(data) : undefined) });
const docRef = (p) => {
  const ref = {
    path: p, id: p.split("/").at(-1),
    get: async () => snapOf(ref, store.get(p)),
    set: async (data, o) => store.set(p, pack(data), o?.merge),
    create: async (data) => {
      if (store.get(p)) throw new Error("Already exists");
      store.set(p, pack(data));
    },
    update: async (data) => store.update(p, pack(data)),
    delete: async () => store.remove(p),
    collection: (name) => collectionRef(`${p}/${name}`),
  };
  return ref;
};
const queryOf = (name, steps) => ({
  where: (field, op, value) => queryOf(name, [...steps, { kind: "where", field, op, value: pack(value) }]),
  orderBy: (field, dir) => queryOf(name, [...steps, { kind: "orderBy", field, dir }]),
  limit: (n) => queryOf(name, [...steps, { kind: "limit", n }]),
  get: async () => {
    const docs = store.query(name, steps).map((r) => snapOf(docRef(r.path), r.data));
    return { docs, empty: !docs.length, size: docs.length, forEach: (f) => docs.forEach(f) };
  },
});
const collectionRef = (name) => ({
  ...queryOf(name, []),
  doc: (id) => docRef(`${name}/${id || store.newId()}`),
  add: async (data) => { const ref = docRef(`${name}/${store.newId()}`); await ref.set(data); return ref; },
});
const writer = () => ({
  get: (ref) => ref.get(),
  getAll: (...refs) => Promise.all(refs.map((r) => r.get())),
  set(ref, data, o) { store.set(ref.path, pack(data), o?.merge); return this; },
  create(ref, data) { store.set(ref.path, pack(data)); return this; },
  update(ref, data) { store.update(ref.path, pack(data)); return this; },
  delete(ref) { store.remove(ref.path); return this; },
  commit: async () => {},
});
// One transaction at a time, so they can't get between each other's steps.
let lastTransaction = Promise.resolve();
const database = {
  collection: collectionRef, doc: docRef, batch: writer,
  runTransaction: (run) => {
    const result = lastTransaction.then(() => run(writer()));
    lastTransaction = result.catch(() => {});
    return result;
  },
};
const firestore = Object.assign(() => database, {
  Timestamp,
  FieldValue: {
    serverTimestamp: () => ({ __op: "now" }),
    increment: (n) => ({ __op: "add", n }),
    delete: () => ({ __op: "delete" }),
  },
});
const person = async (uid) => ({ uid, email: store.get(`users/${uid}`)?.email || "you@practice.local" });
const admin = {
  initializeApp() {}, firestore,
  auth: () => ({
    getUser: person, getUserByEmail: () => person("demo"), createUser: async (u) => ({ uid: store.newId(), ...u }),
    updateUser: async () => {}, revokeRefreshTokens: async () => {}, generatePasswordResetLink: async () => "http://localhost",
  }),
  storage: () => ({
    bucket: () => ({
      name: "practice",
      deleteFiles: async ({ prefix }) => files.removeUnder(prefix),
      file: (p) => ({
        save: async (bytes, o) => files.save(p, bytes, o?.contentType),
        download: async () => {
          const file = files.read(p);
          if (!file) throw new Error("No such file");
          return [file.bytes];
        },
        getMetadata: async () => {
          const file = files.read(p);
          if (!file) throw new Error("No such file");
          return [{ generation: crypto.createHash("sha1").update(file.bytes).digest("hex") }];
        },
        delete: async () => files.remove(p),
      }),
    }),
  }),
};

// ── Other packages the functions use ──
class HttpsError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}
const lockers = [
  ["Practice Locker: Main Road Mall", "12 Main Road"],
  ["Practice Locker: Station Square", "3 Station Street"],
].map(([name, street], i) => ({
  pickup_point_id: `practice-${i + 1}`, name, type: "locker", trading_hours: "Mon to Sun, 08:00 to 20:00",
  address: { street_address: street, city: "Practice Town" }, lat: -26.1, lng: 28.05,
}));
const axios = {
  get: async (url) => {
    if (url.includes("paystack")) {
      const amount = payments.get(url.split("/").at(-1));
      return { data: { data: amount ? { status: "success", amount, currency: "ZAR" } : null } };
    }
    if (url.includes("geocode")) return { data: { results: [{ geometry: { location: { lat: -26.1, lng: 28.05 } } }] } };
    if (url.includes("pickup-points")) return { data: { pickup_points: lockers } };
    throw new Error("Not available in the practice copy");
  },
  post: async () => { throw new Error("Not available in the practice copy"); },
};
const nothing = () => ({});
const stand = {
  "firebase-admin": admin,
  "firebase-admin/firestore": { getFirestore: () => database, Timestamp, FieldValue: firestore.FieldValue },
  "firebase-functions/v2/https": {
    HttpsError,
    onCall: (o, run) => ({ call: run || o }),
    onRequest: (o, run) => ({ page: run || o }),
  },
  "firebase-functions/v2": { setGlobalOptions() {} },
  "firebase-functions/v2/firestore": { onDocumentCreated: (o, run) => ({ created: run }), onDocumentUpdated: nothing },
  "firebase-functions/v2/scheduler": { onSchedule: nothing },
  "firebase-functions/params": { defineSecret: () => ({ value: () => "practice" }) },
  axios,
  nodemailer: {
    createTransport: () => ({
      sendMail: async (mail) => { emails.unshift({ to: mail.to, subject: mail.subject, html: mail.html, at: Date.now() }); },
    }),
  },
  "@aws-sdk/client-rekognition": {
    RekognitionClient: class { async send() { return { ModerationLabels: [] }; } },
    DetectModerationLabelsCommand: class {},
  },
};

function loadFunctions(origin) {
  process.env.STORAGE_EMULATOR_HOST = origin;
  const load = Module._load;
  Module._load = function (request, ...rest) {
    return Object.hasOwn(stand, request) ? stand[request] : load.call(this, request, ...rest);
  };
  try { return require("../functions/index.js"); } finally { Module._load = load; }
}

module.exports = { loadFunctions, payments, emails, HttpsError };
