// ── MAKE IT TOGETHER ─────────────────────────────────────────────────
// A customer shares one private link and friends add photos and messages to
// the magazine, without an account.
//
// Friends never touch Firestore or Storage directly: every read and write goes
// through these functions, which check the link first. That means no security
// rule has to be opened up for the public. "magazineInvites" must stay closed
// to clients, which is the Firestore default for a collection with no rule.
//
//   magazineInvites/{token}                      one per magazine; the id is the secret in the link
//   magazineInvites/{token}/contributions/{id}   one photo or one message
//
// Photos are stored in the customer's own draft folder, so the existing
// Storage rules and the checkout photo check (moderation.js) already cover them.
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const admin = require("firebase-admin");
const crypto = require("crypto");
const { cleanText, hasLink } = require("./safety");

const INVITES = "magazineInvites";
const OPEN_DAYS = 30;
const KEEP_DAYS = 90;
const DRAFT_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

const MAX_PHOTOS = 80;
const MAX_MESSAGES = 60;
const MAX_NAME = 40;
const MAX_TITLE = 80;
const MAX_MESSAGE = 400;
const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

// Same address format the website gets from getDownloadURL().
const STORAGE_HOST = process.env.STORAGE_EMULATOR_HOST || "https://firebasestorage.googleapis.com";

const TOKEN_RE = /^[A-Za-z0-9_-]{22}$/;
const ID_RE = /^[A-Za-z0-9-]{16,64}$/;

const invites = () => admin.firestore().collection(INVITES);
const inFuture = (days) => admin.firestore.Timestamp.fromMillis(Date.now() + days * DAY_MS);
const increment = (n) => admin.firestore.FieldValue.increment(n);

// Names and messages are shown to other people, so they can't carry web addresses.
function refuseLinks(...texts) {
  if (texts.some(hasLink)) throw new HttpsError("invalid-argument", "Please leave out web links. They can't be printed.");
}

function isOpen(invite) {
  return invite.open === true && invite.closesAt.toMillis() > Date.now();
}

function requireUser(request) {
  if (!request.auth) throw new HttpsError("unauthenticated", "Please sign in first.");
  return request.auth.uid;
}

async function requireOwnDraft(uid, draftId) {
  if (typeof draftId !== "string" || !ID_RE.test(draftId)) {
    throw new HttpsError("invalid-argument", "Invalid magazine.");
  }
  const snap = await admin.firestore().collection("drafts").doc(draftId).get();
  if (!snap.exists || snap.data().userId !== uid) {
    throw new HttpsError("not-found", "Magazine not found.");
  }
  return snap;
}

async function findInvite(uid, draftId) {
  const snap = await invites().where("draftId", "==", draftId).get();
  return snap.docs.find((d) => d.data().ownerId === uid) || null;
}

function ownerView(snap) {
  const d = snap.data();
  return {
    token: snap.id,
    title: d.title,
    fromName: d.fromName,
    open: isOpen(d),
    closesAt: d.closesAt.toMillis(),
  };
}

// Same answer for a wrong link, a deleted magazine and a bad token.
async function requireInvite(token) {
  const gone = () => new HttpsError("not-found", "This link isn't working. Ask your friend for a new one.");
  if (typeof token !== "string" || !TOKEN_RE.test(token)) throw gone();
  const snap = await invites().doc(token).get();
  if (!snap.exists) throw gone();
  const draftRef = admin.firestore().collection("drafts").doc(snap.data().draftId);
  if (!(await draftRef.get()).exists) throw gone();
  return { snap, draftRef };
}

// ── CUSTOMER ─────────────────────────────────────────────────────────

// Creates the magazine's link, or updates the one it already has.
exports.saveFriendInvite = onCall({ maxInstances: 10 }, async (request) => {
  const uid = requireUser(request);
  const { draftId, open } = request.data || {};
  const draft = await requireOwnDraft(uid, draftId);

  const existing = await findInvite(uid, draftId);
  const changes = {};
  for (const [key, max] of [["title", MAX_TITLE], ["fromName", MAX_NAME]]) {
    if (request.data[key] === undefined) continue;
    changes[key] = cleanText(request.data[key], max).replace(/\s+/g, " ");
    if (!changes[key]) throw new HttpsError("invalid-argument", "Please fill in both names.");
    refuseLinks(changes[key]);
  }

  let ref = existing?.ref;
  if (existing) {
    if (typeof open === "boolean") {
      changes.open = open;
      if (open) {
        changes.closesAt = inFuture(OPEN_DAYS);
        changes.purgeAt = inFuture(KEEP_DAYS);
      }
    }
    if (Object.keys(changes).length) await ref.update(changes);
  } else {
    if (!changes.title || !changes.fromName) {
      throw new HttpsError("invalid-argument", "Please fill in both names.");
    }
    ref = invites().doc(crypto.randomBytes(16).toString("base64url"));
    await ref.create({
      ...changes,
      draftId,
      ownerId: uid,
      open: true,
      photoCount: 0,
      messageCount: 0,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      closesAt: inFuture(OPEN_DAYS),
      purgeAt: inFuture(KEEP_DAYS),
    });
  }

  const saved = await ref.get();
  // Keeps the draft from expiring while friends can still add to it.
  await draft.ref.update({ friendsUntil: isOpen(saved.data()) ? saved.data().closesAt : null });
  return { invite: ownerView(saved) };
});

exports.listFriendContributions = onCall({ maxInstances: 10 }, async (request) => {
  const uid = requireUser(request);
  const { draftId } = request.data || {};
  if (typeof draftId !== "string" || !ID_RE.test(draftId)) {
    throw new HttpsError("invalid-argument", "Invalid magazine.");
  }
  const invite = await findInvite(uid, draftId);
  if (!invite) return { invite: null, items: [] };

  const snap = await invite.ref.collection("contributions").orderBy("createdAt", "asc").get();
  return {
    invite: ownerView(invite),
    items: snap.docs.map((d) => {
      const c = d.data();
      return {
        id: d.id,
        kind: c.kind,
        name: c.name,
        url: c.url || null,
        text: c.text || null,
        createdAt: c.createdAt.toMillis(),
      };
    }),
  };
});

// The photo itself, for sorting it in the maker. The website can show photos
// straight from Storage, but a browser may not read their contents there.
exports.getFriendPhoto = onCall({ maxInstances: 10, memory: "512MiB" }, async (request) => {
  const uid = requireUser(request);
  const { draftId, id } = request.data || {};
  if (typeof draftId !== "string" || !ID_RE.test(draftId) || typeof id !== "string" || !ID_RE.test(id)) {
    throw new HttpsError("invalid-argument", "Invalid photo.");
  }
  const invite = await findInvite(uid, draftId);
  const item = invite && (await invite.ref.collection("contributions").doc(id).get()).data();
  if (item?.kind !== "photo") throw new HttpsError("not-found", "Photo not found.");
  const [bytes] = await admin.storage().bucket().file(item.path).download();
  return { photo: bytes.toString("base64") };
});

exports.removeFriendContribution = onCall({ maxInstances: 10 }, async (request) => {
  const uid = requireUser(request);
  const { draftId, id } = request.data || {};
  if (typeof id !== "string" || !ID_RE.test(id)) throw new HttpsError("invalid-argument", "Invalid item.");
  const draft = await requireOwnDraft(uid, draftId);
  const invite = await findInvite(uid, draftId);
  if (!invite) throw new HttpsError("not-found", "Nothing to remove.");

  const ref = invite.ref.collection("contributions").doc(id);
  const item = (await ref.get()).data();
  if (!item) return { removed: true };

  if (item.kind === "photo") {
    const used = await photosInUse(uid, draft);
    if (used.has(item.url)) {
      throw new HttpsError("failed-precondition", "This photo is in a magazine. Take it off the page first.");
    }
    await admin.storage().bucket().file(item.path).delete({ ignoreNotFound: true });
  }

  await admin.firestore().runTransaction(async (tx) => {
    if (!(await tx.get(ref)).exists) return;
    tx.delete(ref);
    tx.update(invite.ref, { [item.kind === "photo" ? "photoCount" : "messageCount"]: increment(-1) });
    tx.update(draft.ref, { friendCount: increment(-1) });
  });
  return { removed: true };
});

// ── FRIENDS (no account) ─────────────────────────────────────────────

exports.getFriendInvite = onCall({ maxInstances: 10 }, async (request) => {
  const { snap } = await requireInvite(request.data?.token);
  const d = snap.data();
  return {
    title: d.title,
    fromName: d.fromName,
    open: isOpen(d),
    photosLeft: Math.max(0, MAX_PHOTOS - d.photoCount),
    messagesLeft: Math.max(0, MAX_MESSAGES - d.messageCount),
  };
});

// Adds one photo or one message. The friend's browser picks the id, so sending
// the same thing again after a dropped connection doesn't add it twice.
exports.addFriendContribution = onCall(
  { maxInstances: 20, memory: "512MiB", timeoutSeconds: 120 },
  async (request) => {
    const { token, id, kind } = request.data || {};
    const { snap, draftRef } = await requireInvite(token);
    if (!isOpen(snap.data())) {
      throw new HttpsError("failed-precondition", "This magazine isn't taking photos and messages any more.");
    }
    if (typeof id !== "string" || !ID_RE.test(id)) throw new HttpsError("invalid-argument", "Invalid item.");
    const name = cleanText(request.data.name, MAX_NAME).replace(/\s+/g, " ");
    if (!name) throw new HttpsError("invalid-argument", "Please add your name.");
    refuseLinks(name);

    const ref = snap.ref.collection("contributions").doc(id);
    if ((await ref.get()).exists) return { saved: true };

    const entry = { kind, name, createdAt: admin.firestore.FieldValue.serverTimestamp() };
    const counter = kind === "photo" ? "photoCount" : "messageCount";
    const limit = kind === "photo" ? MAX_PHOTOS : MAX_MESSAGES;
    const full = () =>
      new HttpsError("resource-exhausted", `This magazine already has all the ${kind}s it can take.`);
    if (snap.data()[counter] >= limit) throw full();

    let file = null;
    if (kind === "message") {
      entry.text = cleanText(request.data.text, MAX_MESSAGE);
      if (!entry.text) throw new HttpsError("invalid-argument", "Please write a message.");
      refuseLinks(entry.text);
    } else if (kind === "photo") {
      const { image } = request.data;
      if (typeof image !== "string" || image.length > Math.ceil(MAX_PHOTO_BYTES / 3) * 4) {
        throw new HttpsError("invalid-argument", "That photo is too big.");
      }
      const bytes = Buffer.from(image, "base64");
      // The friends' page always sends a JPEG, so anything else is not from it.
      if (bytes.length < 100 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
        throw new HttpsError("invalid-argument", "That file isn't a photo we can print.");
      }
      const { ownerId, draftId } = snap.data();
      const suffix = crypto.randomBytes(4).toString("hex");
      entry.path = `users/${ownerId}/drafts/${draftId}/photos/friend-${id}-${suffix}.jpg`;
      const bucket = admin.storage().bucket();
      const downloadToken = crypto.randomUUID();
      entry.url = `${STORAGE_HOST}/v0/b/${bucket.name}/o/${encodeURIComponent(entry.path)}?alt=media&token=${downloadToken}`;
      file = bucket.file(entry.path);
      await file.save(bytes, {
        resumable: false,
        contentType: "image/jpeg",
        metadata: { metadata: { firebaseStorageDownloadTokens: downloadToken } },
      });
    } else {
      throw new HttpsError("invalid-argument", "Send a photo or a message.");
    }

    try {
      const saved = await admin.firestore().runTransaction(async (tx) => {
        const [current, invite, draft] = await tx.getAll(ref, snap.ref, draftRef);
        if (current.exists) return false;
        if (!invite.exists || !draft.exists || !isOpen(invite.data())) {
          throw new HttpsError("failed-precondition", "This magazine isn't taking photos and messages any more.");
        }
        if (invite.data()[counter] >= limit) throw full();

        tx.create(ref, entry);
        tx.update(snap.ref, { [counter]: increment(1) });
        // Tells the open editor that something new arrived, and gives the
        // customer at least a week to use it.
        const draftChanges = {
          friendCount: increment(1),
          friendActivityAt: admin.firestore.FieldValue.serverTimestamp(),
        };
        const expiresAt = draft.data().expiresAt;
        if (!expiresAt || expiresAt.toMillis() < Date.now() + DRAFT_DAYS * DAY_MS) {
          draftChanges.expiresAt = inFuture(DRAFT_DAYS);
        }
        tx.update(draftRef, draftChanges);
        return true;
      });
      // The same photo arrived twice at once: keep the first copy only.
      if (!saved && file) await file.delete({ ignoreNotFound: true });
    } catch (err) {
      if (file) await file.delete({ ignoreNotFound: true }).catch(() => {});
      throw err;
    }
    return { saved: true };
  }
);

// ── AFTER THE MAGAZINE IS MADE ───────────────────────────────────────

// Called once an order is paid, so friends don't add to a magazine that has
// already gone to print.
exports.closeInvitesForDraft = async (uid, draftId) => {
  if (!draftId) return;
  const invite = await findInvite(uid, draftId);
  if (!invite) return;
  await invite.ref.update({ open: false });
  await admin.firestore().collection("drafts").doc(draftId).update({ friendsUntil: null });
};

// Every photo address that a live draft or an order still being printed needs.
async function photosInUse(ownerId, draftSnap) {
  const used = new Set();
  const collect = (d) => {
    for (const group of [d.photos, d.customPhotoBoxes, d.photoBoxOverrides]) {
      if (group) JSON.stringify(group, (_key, v) => {
        if (typeof v === "string") used.add(v);
        return v;
      });
    }
  };
  if (draftSnap?.exists) collect(draftSnap.data());
  const orders = await admin.firestore().collection("orders").where("userId", "==", ownerId).get();
  orders.docs.forEach((o) => { if (!o.data().isArchived) collect(o.data()); });
  return used;
}

// Friends' photos, names and messages are deleted 90 days after the link was
// last opened. Photos that an unfinished order still prints from are kept and
// checked again a week later.
exports.purgeFriendInvites = onSchedule(
  { schedule: "every 24 hours", timeoutSeconds: 300 },
  async () => {
    const due = await invites().where("purgeAt", "<=", admin.firestore.Timestamp.now()).limit(50).get();
    for (const invite of due.docs) {
      try {
        const { ownerId, draftId } = invite.data();
        const draft = await admin.firestore().collection("drafts").doc(draftId).get();
        const draftIsLive = draft.exists && draft.data().expiresAt?.toMillis() > Date.now();
        const used = await photosInUse(ownerId, draftIsLive ? draft : null);

        const items = await invite.ref.collection("contributions").get();
        let kept = 0;
        for (const item of items.docs) {
          const { kind, path, url } = item.data();
          if (kind === "photo") {
            if (used.has(url)) { kept++; continue; }
            await admin.storage().bucket().file(path).delete({ ignoreNotFound: true });
          }
          await item.ref.delete();
        }
        if (kept) await invite.ref.update({ open: false, purgeAt: inFuture(7) });
        else await invite.ref.delete();
      } catch (err) {
        console.error(`Failed to purge friend invite for draft ${invite.data().draftId}:`, err.message);
      }
    }
  }
);
