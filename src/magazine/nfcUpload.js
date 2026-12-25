import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { auth, storage } from "../firebase/config";
import { stringifyNfcValue } from "./scan";

export const MAX_NFC_FILE_MB = 300;
export const NFC_ACCEPT = "video/mp4,video/quicktime,video/webm,image/jpeg,image/png,image/gif,image/webp,image/heic,image/heif";
const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm", "video/x-m4v"];
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/heic", "image/heif"];

// Uploads the video or photo an NFC tag will open and resolves to the value to
// store for the tag. Rejects with a message that can be shown to the customer.
export async function uploadNfcMedia({ file, draftId, key, onProgress }) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Please sign in to upload media.");
  const isVideo = VIDEO_TYPES.includes(file.type);
  if (!isVideo && !IMAGE_TYPES.includes(file.type)) {
    throw new Error("That file type isn't supported. Please use MP4, MOV, or WEBM for video, or JPG, PNG, GIF, WEBP, or HEIC for photos.");
  }
  const sizeMB = file.size / (1024 * 1024);
  if (sizeMB > MAX_NFC_FILE_MB) throw new Error(`That file is ${sizeMB.toFixed(0)}MB. The most we can take is ${MAX_NFC_FILE_MB}MB.`);

  const path = `nfc-uploads/${uid}/${draftId}-${key}-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
  const task = uploadBytesResumable(ref(storage, path), file);
  try {
    await new Promise((resolve, reject) => {
      task.on("state_changed", (snap) => onProgress?.(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)), reject, resolve);
    });
    return stringifyNfcValue({
      type: "media", mediaType: isVideo ? "video" : "image", mediaUrl: await getDownloadURL(task.snapshot.ref),
      mediaPath: path, status: "pending_review", uploadedAt: Date.now(),
    });
  } catch (err) {
    console.error("NFC media upload failed:", err);
    throw new Error("Upload failed. Please try again.", { cause: err });
  }
}
