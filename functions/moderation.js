const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { RekognitionClient, DetectModerationLabelsCommand } = require("@aws-sdk/client-rekognition");
const admin = require("firebase-admin");
const crypto = require("crypto");
const { isId, isOurSample, isPhotoOf, isTagFileOf, parseTag, storagePath, takeTurn, requireTurn } = require("./safety");

const AWS_ACCESS_KEY_ID = defineSecret("AWS_ACCESS_KEY_ID");
const AWS_SECRET_ACCESS_KEY = defineSecret("AWS_SECRET_ACCESS_KEY");
const AWS_REGION = "eu-west-1"; // change to whichever region you provision Rekognition in

// Only labels in this list can ever flag a photo, each with its own confidence floor.
// Anything not listed here (Weapons, Weapon Violence, Swimwear/Underwear, Revealing
// Clothes, Barechested Male, Partial Nudity, Rude Gestures, Drugs, Alcohol, etc.)
// is intentionally allowed through no matter how confident Rekognition is.
//
// Rekognition renamed most of its labels in version 7 (May 2024), so both the
// new and the old names are here. Names: https://docs.aws.amazon.com/rekognition/latest/dg/moderation-api.html
const BLOCKED_LABELS = [
  // Version 7
  { name: "Explicit Nudity",             minConfidence: 85, category: "nudity" }, // also an older name
  { name: "Explicit Sexual Activity",    minConfidence: 85, category: "nudity" },
  { name: "Sex Toys",                    minConfidence: 85, category: "nudity" },
  { name: "Blood & Gore",                minConfidence: 85, category: "violence" },
  { name: "Self-Harm",                   minConfidence: 85, category: "violence" },
  { name: "Corpses",                     minConfidence: 90, category: "violence" },
  { name: "Hate Symbols",                minConfidence: 90, category: "hate" },
  // Before version 7
  { name: "Nudity",                      minConfidence: 90, category: "nudity" },
  { name: "Graphic Male Nudity",         minConfidence: 85, category: "nudity" },
  { name: "Graphic Female Nudity",       minConfidence: 85, category: "nudity" },
  { name: "Sexual Activity",             minConfidence: 85, category: "nudity" },
  { name: "Illustrated Explicit Nudity", minConfidence: 85, category: "nudity" },
  { name: "Adult Toys",                  minConfidence: 85, category: "nudity" },
  { name: "Graphic Violence Or Gore",    minConfidence: 85, category: "violence" },
  { name: "Self Injury",                 minConfidence: 85, category: "violence" },
];

// Each check costs about US$0.001, so a photo is checked once and the answer is
// kept until the photo changes. These caps limit the cost of a flood.
const CHECKS_PER_USER_DAY = 400;
const CHECKS_PER_SITE_DAY = 2000;
const KEEP_DAYS = 90;

function findBlockedHits(moderationLabels) {
  const hits = [];
  for (const label of moderationLabels || []) {
    const rule = BLOCKED_LABELS.find((b) => b.name === label.Name);
    if (rule && label.Confidence >= rule.minConfidence) {
      hits.push({ name: label.Name, confidence: Math.round(label.Confidence), category: rule.category });
    }
  }
  return hits;
}

// Every picture a draft would print: { [slotKey]: address }.
function picturesIn(draft) {
  const found = { ...draft.photos };
  JSON.stringify([draft.customPhotoBoxes, draft.photoBoxOverrides], (key, value) => {
    if (typeof value === "string" && /^https?:/i.test(value)) found[`extra-${Object.keys(found).length}`] = value;
    return value;
  });
  for (const [key, value] of Object.entries(draft.textValues || {})) {
    const tag = parseTag(value);
    if (tag?.type === "media" && tag.mediaType !== "video") found[key] = tag.mediaUrl;
  }
  return Object.fromEntries(Object.entries(found).filter(([, url]) => url));
}

// Sorts a draft's pictures into the customer's own files, which need a check,
// and addresses that are not on this site at all. Our samples need nothing.
function sortPictures(draft, uid) {
  const own = [], foreign = [];
  for (const [slotKey, url] of Object.entries(picturesIn(draft))) {
    const path = storagePath(url);
    if (isPhotoOf(path, uid) || isTagFileOf(path, uid)) own.push({ slotKey, path });
    else if (!isOurSample(path)) foreign.push(slotKey);
  }
  return { own, foreign };
}

// Results live where a browser can't write them, so they can't be faked.
const checksRef = (draftId) => admin.firestore().collection("photoChecks").doc(draftId);
const idOf = (path) => crypto.createHash("sha1").update(path).digest("hex");

async function inGroups(items, size, run) {
  for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map(run));
}

// Looks up each file's version. Uploading a new photo over an old one changes it.
async function addVersions(own) {
  const bucket = admin.storage().bucket();
  await inGroups(own, 15, async (photo) => {
    try {
      const [meta] = await bucket.file(photo.path).getMetadata();
      photo.version = String(meta.generation);
    } catch (err) {
      console.warn("Photo not found for checking:", err.message);
    }
  });
}

exports.moderateMagazinePhotos = onCall(
  { secrets: [AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY], timeoutSeconds: 300, memory: "512MiB", maxInstances: 5 },
  async (request) => {
    const uid = request.auth?.uid;
    if (!uid) throw new HttpsError("unauthenticated", "Please sign in first.");
    const { draftId } = request.data || {};
    if (!isId(draftId)) throw new HttpsError("invalid-argument", "draftId is required");
    const draftSnap = await admin.firestore().collection("drafts").doc(draftId).get();
    if (!draftSnap.exists || draftSnap.data().userId !== uid) throw new HttpsError("not-found", "Draft not found");

    await requireTurn([{ key: `photo-runs:${uid}`, max: 60, per: "hour" }], "Please wait a while before checking your photos again.");

    const { own, foreign } = sortPictures(draftSnap.data(), uid);
    await addVersions(own);

    const saved = await checksRef(draftId).get();
    const known = saved.exists && saved.data().ownerId === uid ? saved.data().files : {};
    const files = {};
    const fresh = new Map(); // one photo can be on several pages
    for (const { path, version } of own) {
      const id = idOf(path);
      if (!version) continue;
      if (known[id]?.version === version) files[id] = known[id];
      else fresh.set(id, { path, version });
    }

    const turn = fresh.size === 0 ? { ok: true } : await takeTurn([
      { key: `photo-checks:${uid}`, max: CHECKS_PER_USER_DAY, per: "day", amount: fresh.size },
      { key: "photo-checks", max: CHECKS_PER_SITE_DAY, per: "day", amount: fresh.size },
    ]);

    if (fresh.size && turn.ok) {
      const rekognition = new RekognitionClient({
        region: AWS_REGION,
        credentials: { accessKeyId: AWS_ACCESS_KEY_ID.value(), secretAccessKey: AWS_SECRET_ACCESS_KEY.value() },
      });
      // DetectModerationLabels has a default quota of 5 per second per account.
      // 5 at a time turns a 72-photo order from ~29s into ~6s and stays under it.
      await inGroups([...fresh], 5, async ([id, { path, version }]) => {
        try {
          const [bytes] = await admin.storage().bucket().file(path).download();
          const resp = await rekognition.send(
            new DetectModerationLabelsCommand({
              Image: { Bytes: bytes },
              MinConfidence: 60, // low intake floor, the real filtering is BLOCKED_LABELS above
            })
          );
          files[id] = { version, hits: findBlockedHits(resp.ModerationLabels) };
        } catch (err) {
          // A hiccup here must not stop a real order. The photo stays marked as
          // not checked, and the order then tells the team to look at it.
          console.error(`Photo check failed in draft ${draftId}:`, err.message);
        }
      });
    } else if (!turn.ok) {
      console.error(`Photo checks for today are used up (${turn.full}).`);
    }

    await checksRef(draftId).set({
      ownerId: uid,
      files,
      expiresAt: admin.firestore.Timestamp.fromMillis(Date.now() + KEEP_DAYS * 86400000),
    });

    const results = [
      ...own.filter((p) => files[idOf(p.path)]?.hits.length).map((p) => ({ slotKey: p.slotKey, labels: files[idOf(p.path)].hits })),
      ...foreign.map((slotKey) => ({ slotKey, labels: [{ name: "Not uploaded here", confidence: 100, category: "foreign" }] })),
    ];
    return { flagged: results.length > 0, results };
  }
);

// For a paid order: did the photos that will be printed pass the check, in the
// version that is there now? "ok", "flagged" or "unchecked".
exports.photoStatus = async (draftId, design, uid) => {
  try {
    const { own } = sortPictures(design, uid);
    if (!own.length) return "ok";
    await addVersions(own);
    const saved = await checksRef(draftId).get();
    const files = saved.exists && saved.data().ownerId === uid ? saved.data().files : {};
    const checks = own.map(({ path, version }) => {
      const check = files[idOf(path)];
      return check && check.version === version ? check : null;
    });
    if (checks.some((c) => c?.hits.length)) return "flagged";
    return checks.every(Boolean) ? "ok" : "unchecked";
  } catch (err) {
    console.error(`Photo status failed for draft ${draftId}:`, err.message);
    return "unchecked";
  }
};

exports.purgePhotoChecks = async () => {
  const old = await admin.firestore().collection("photoChecks").where("expiresAt", "<=", admin.firestore.Timestamp.now()).limit(200).get();
  await Promise.all(old.docs.map((d) => d.ref.delete()));
};
