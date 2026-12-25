import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "../firebase/config";

const canvasFrom = async (file, max) => {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(max / Math.max(img.naturalWidth, img.naturalHeight), 1);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
};
const toBlob = (canvas, type) => new Promise((yes) => canvas.toBlob(yes, type, 0.88));

// Makes a picture for the website small enough to load fast, puts it online and
// returns its address. Only for the owner and people with the templates role.
// Rejects with a message that can be shown as it is.
export async function uploadPicture(file, { folder, max = 2000 }) {
  let blob;
  try {
    const canvas = await canvasFrom(file, max);
    // A PNG may be see-through, and a JPEG would turn that black.
    blob = await toBlob(canvas, file.type === "image/png" || file.type === "image/webp" ? "image/webp" : "image/jpeg");
    if (!blob) throw new Error("The picture came out empty");
  } catch (err) {
    const iphone = /\.hei[cf]$/i.test(file.name);
    throw new Error(iphone
      ? `${file.name} is an iPhone photo this browser can't open. Upload it from the iPhone itself, or save it as a JPG first.`
      : `${file.name} would not open. Try a JPG or PNG.`, { cause: err });
  }
  try {
    const target = ref(storage, `template-defaults/${folder}/${crypto.randomUUID()}.${blob.type.split("/")[1]}`);
    await uploadBytes(target, blob, { contentType: blob.type });
    return await getDownloadURL(target);
  } catch (err) {
    console.error("Picture upload failed:", err);
    throw new Error(err.code === "storage/unauthorized" ? "Your account may not upload website pictures. It needs the owner or templates role." : `${file.name} did not finish uploading. Check your internet and try again.`, { cause: err });
  }
}

export const picturesIn = (list) => Array.from(list || []).filter((f) => f.type.startsWith("image/") || /\.hei[cf]$/i.test(f.name));

// Runs `work` on every item, a few at a time.
export async function fewAtATime(items, work, atOnce = 3) {
  const todo = [...items.entries()];
  await Promise.all(Array.from({ length: Math.min(atOnce, todo.length) }, async () => {
    while (todo.length) { const [i, item] = todo.shift(); await work(item, i); }
  }));
}
