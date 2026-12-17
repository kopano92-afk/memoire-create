const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { RekognitionClient, DetectModerationLabelsCommand } = require("@aws-sdk/client-rekognition");
const admin = require("firebase-admin");

const AWS_ACCESS_KEY_ID = defineSecret("AWS_ACCESS_KEY_ID");
const AWS_SECRET_ACCESS_KEY = defineSecret("AWS_SECRET_ACCESS_KEY");
const AWS_REGION = "eu-west-1"; // change to whichever region you provision Rekognition in

// Only labels in this list can ever flag a photo, each with its own confidence floor.
// Anything not listed here (Weapons, Weapon Violence, Swimwear/Underwear, Revealing
// Clothes, Barechested Male, Partial Nudity, Rude Gestures, Drugs, Alcohol, etc.)
// is intentionally allowed through no matter how confident Rekognition is.
const BLOCKED_LABELS = [
  { name: "Explicit Nudity",             minConfidence: 85, category: "nudity" },
  { name: "Nudity",                      minConfidence: 90, category: "nudity" },
  { name: "Graphic Male Nudity",         minConfidence: 85, category: "nudity" },
  { name: "Graphic Female Nudity",       minConfidence: 85, category: "nudity" },
  { name: "Sexual Activity",             minConfidence: 85, category: "nudity" },
  { name: "Illustrated Explicit Nudity", minConfidence: 85, category: "nudity" },
  { name: "Adult Toys",                  minConfidence: 85, category: "nudity" },
  { name: "Graphic Violence Or Gore",    minConfidence: 85, category: "violence" },
  { name: "Self Injury",                 minConfidence: 85, category: "violence" },
];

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

exports.moderateMagazinePhotos = onCall(
  { secrets: [AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY], timeoutSeconds: 300, memory: "512MiB" },
  async (request) => {
    const { draftId } = request.data || {};
    if (!draftId) throw new HttpsError("invalid-argument", "draftId is required");

    const draftRef = admin.firestore().doc(`drafts/${draftId}`);
    const draftSnap = await draftRef.get();
    if (!draftSnap.exists) throw new HttpsError("not-found", "Draft not found");

    const photos = draftSnap.data().photos || {};
    const slotKeys = Object.keys(photos);
    if (slotKeys.length === 0) return { flagged: false, results: [] };

    const rekognition = new RekognitionClient({
      region: AWS_REGION,
      credentials: {
        accessKeyId: AWS_ACCESS_KEY_ID.value(),
        secretAccessKey: AWS_SECRET_ACCESS_KEY.value(),
      },
    });

    const bucket = admin.storage().bucket();
    const results = [];

    // DetectModerationLabels has a default quota of 5 TPS per account, so we
    // process 5 images at a time. This turns a 72-image (24-page) order from
    // ~29s sequential into ~6s, while staying under the quota so no calls get
    // throttled/retried mid-checkout. If you request a quota increase later,
    // raise CONCURRENCY to match.
    const CONCURRENCY = 5;

    const moderateOne = async (slotKey) => {
      const url = photos[slotKey];
      try {
        const path = decodeURIComponent(url.split("/o/")[1].split("?")[0]);
        const [bytes] = await bucket.file(path).download();

        const resp = await rekognition.send(
          new DetectModerationLabelsCommand({
            Image: { Bytes: bytes },
            MinConfidence: 60, // low intake floor — the real filtering is BLOCKED_LABELS above
          })
        );

        const hits = findBlockedHits(resp.ModerationLabels);
        if (hits.length > 0) {
          results.push({ slotKey, labels: hits });
        }
      } catch (err) {
        console.error(`Moderation failed for slot ${slotKey} in draft ${draftId}:`, err);
        // Fails OPEN on a per-image error (network hiccup, bad URL) so one bad
        // download doesn't block a legitimate order. Flip this to push a
        // flagged/error result if you'd rather fail closed and force a retry.
      }
    };

    for (let i = 0; i < slotKeys.length; i += CONCURRENCY) {
      const batch = slotKeys.slice(i, i + CONCURRENCY);
      await Promise.all(batch.map(moderateOne));
    }

    await draftRef.set(
      {
        moderation: {
          checkedAt: admin.firestore.FieldValue.serverTimestamp(),
          flagged: results.length > 0,
          results,
        },
      },
      { merge: true }
    );

    return { flagged: results.length > 0, results };
  }
);