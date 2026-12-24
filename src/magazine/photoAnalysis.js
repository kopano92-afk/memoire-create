// ── Photo sorting ───────────────────────────────────────────────────
// Runs entirely in the customer's browser: nothing is uploaded and no paid AI
// service is called. The face finder is a small open-source model (MIT) that is
// only downloaded when someone uses the magazine maker.
import modelUrl from "@vladmandic/face-api/model/tiny_face_detector_model.bin?url";
import modelManifest from "@vladmandic/face-api/model/tiny_face_detector_model-weights_manifest.json";

const WORK_SIZE = 640;
const TILE = 40;
const BLURRY_BELOW = 110;
const DARK_BELOW = 32;
const TINY_BELOW = 500;

let faceFinderPromise = null;

function loadFaceFinder() {
  if (!faceFinderPromise) {
    faceFinderPromise = (async () => {
      const [faceapi, response] = await Promise.all([import("@vladmandic/face-api"), fetch(modelUrl)]);
      if (!response.ok) throw new Error(`Face model failed to load (${response.status})`);
      const weights = faceapi.tf.io.decodeWeights(await response.arrayBuffer(), modelManifest[0].weights);
      await faceapi.tf.ready();
      await faceapi.nets.tinyFaceDetector.loadFromWeightMap(weights);
      const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.45 });
      return (canvas) => faceapi.detectAllFaces(canvas, options);
    })().catch((err) => {
      // Sorting still works without faces: photos are then cropped around the middle.
      console.warn("Face finder unavailable:", err);
      faceFinderPromise = null;
      return null;
    });
  }
  return faceFinderPromise;
}

export const warmUpFaceFinder = () => { loadFaceFinder(); };

export function openImage(src) {
  return new Promise((resolve, reject) => {
    const isBlob = src instanceof Blob;
    const url = isBlob ? URL.createObjectURL(src) : src;
    const img = new Image();
    const release = () => isBlob && URL.revokeObjectURL(url);
    img.onload = () => resolve({ img, release });
    img.onerror = () => { release(); reject(new Error("This photo could not be opened")); };
    img.src = url;
  });
}

export const canvasToBlob = (canvas, quality) =>
  new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not prepare photo"))), "image/jpeg", quality));

function measure(ctx, w, h) {
  const { data } = ctx.getImageData(0, 0, w, h);
  const gray = new Float32Array(w * h);
  let total = 0;
  for (let i = 0; i < gray.length; i++) {
    gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
    total += gray[i];
  }

  // Sharpness is scored per tile and the best tiles count, so a portrait with a
  // soft background is not mistaken for a blurry photo.
  const tiles = [];
  for (let ty = 1; ty + TILE < h; ty += TILE) {
    for (let tx = 1; tx + TILE < w; tx += TILE) {
      let sum = 0, sq = 0;
      for (let y = ty; y < ty + TILE; y++) {
        for (let x = tx; x < tx + TILE; x++) {
          const i = y * w + x;
          const v = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - w] - gray[i + w];
          sum += v; sq += v * v;
        }
      }
      const n = TILE * TILE;
      tiles.push(sq / n - (sum / n) ** 2);
    }
  }
  tiles.sort((a, b) => b - a);
  const best = tiles.slice(0, Math.max(1, Math.round(tiles.length * 0.1)));
  const sharpness = best.reduce((a, b) => a + b, 0) / best.length;
  return { sharpness, brightness: total / gray.length };
}

// A tiny fingerprint of the photo, used to spot near-identical shots.
function fingerprint(canvas) {
  const small = document.createElement("canvas");
  small.width = 9; small.height = 8;
  const ctx = small.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(canvas, 0, 0, 9, 8);
  const { data } = ctx.getImageData(0, 0, 9, 8);
  const lum = (x, y) => { const i = (y * 9 + x) * 4; return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]; };
  const bits = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits.push(lum(x, y) > lum(x + 1, y) ? 1 : 0);
  const colors = [];
  for (let i = 0; i < data.length; i += 4) colors.push(data[i], data[i + 1], data[i + 2]);
  return { bits, colors };
}

const isSameShot = (a, b) => {
  let bits = 0, color = 0;
  for (let i = 0; i < a.bits.length; i++) bits += a.bits[i] !== b.bits[i];
  if (bits > 9) return false;
  for (let i = 0; i < a.colors.length; i++) color += Math.abs(a.colors[i] - b.colors[i]);
  return color / a.colors.length < 16;
};

export async function analysePhoto(file) {
  const { img, release } = await openImage(file);
  try {
    const width = img.naturalWidth, height = img.naturalHeight;
    const scale = Math.min(1, WORK_SIZE / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const { sharpness, brightness } = measure(ctx, canvas.width, canvas.height);
    let faces = [];
    const findFaces = await loadFaceFinder();
    if (findFaces) {
      try {
        faces = (await findFaces(canvas)).map(({ box }) => ({
          x: box.x / canvas.width, y: box.y / canvas.height,
          w: box.width / canvas.width, h: box.height / canvas.height,
        }));
      } catch (err) {
        console.warn("Could not look for faces:", err);
      }
    }

    let issue = null;
    if (Math.max(width, height) < TINY_BELOW) issue = "small";
    else if (sharpness < BLURRY_BELOW) issue = "blurry";
    else if (brightness < DARK_BELOW) issue = "dark";

    const sharpScore = Math.min(1, Math.log10(1 + sharpness) / 3.5);
    const lightScore = 1 - Math.min(1, Math.abs(brightness - 125) / 125);
    const sizeScore = Math.min(1, (width * height) / 4e6);
    return {
      id: crypto.randomUUID(), file, name: file.name,
      width, height, aspect: width / height,
      thumb: URL.createObjectURL(await canvasToBlob(canvas, 0.85)),
      faces, sharpness, brightness, print: fingerprint(canvas), ownIssue: issue, issue,
      quality: 0.45 * sharpScore + 0.2 * lightScore + 0.2 * sizeScore + (faces.length ? 0.15 : 0),
    };
  } finally {
    release();
  }
}

// Keeps the best of each group of near-identical shots and labels the others.
export function markDuplicates(photos) {
  const kept = [];
  const duplicates = new Set();
  [...photos].sort((a, b) => (a.ownIssue ? 1 : 0) - (b.ownIssue ? 1 : 0) || b.quality - a.quality).forEach((p) => {
    if (kept.some((k) => isSameShot(k.print, p.print))) duplicates.add(p.id);
    else kept.push(p);
  });
  return photos.map((p) => ({ ...p, issue: p.ownIssue || (duplicates.has(p.id) ? "duplicate" : null) }));
}

// Cuts the chosen part out of a photo at up to print size.
export async function cropPhoto(src, crop, maxWidth, maxHeight, quality) {
  const { img, release } = await openImage(src);
  try {
    const sw = crop.w * img.naturalWidth, sh = crop.h * img.naturalHeight;
    const scale = Math.min(1, maxWidth / sw, maxHeight / sh);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(sw * scale));
    canvas.height = Math.max(1, Math.round(sh * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, crop.x * img.naturalWidth, crop.y * img.naturalHeight, sw, sh, 0, 0, canvas.width, canvas.height);
    return await canvasToBlob(canvas, quality);
  } finally {
    release();
  }
}
