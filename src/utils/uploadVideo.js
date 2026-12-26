import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { auth, storage } from "../firebase/config";

export const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
export const MAX_VIDEO_MB = 50; // every visitor downloads it, so keep it small

// Resolves when this browser can show the video, so a broken file never goes live.
const canPlay = (file) => new Promise((yes) => {
  const el = document.createElement("video");
  const url = URL.createObjectURL(file);
  const done = (ok) => { clearTimeout(timer); URL.revokeObjectURL(url); yes(ok); };
  const timer = setTimeout(() => done(false), 15000);
  el.muted = true;
  el.onloadeddata = () => done(el.videoWidth > 0);
  el.onerror = () => done(false);
  el.preload = "auto";
  el.src = url;
});

// Puts a video for the website online and returns its address. Rejects with a
// message that can be shown as it is.
export async function uploadVideo(file, onProgress) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Please sign in again, then upload the video.");
  if (!VIDEO_TYPES.includes(file.type)) throw new Error("Please use an MP4, MOV or WEBM video.");
  if (file.size > MAX_VIDEO_MB * 1024 * 1024) throw new Error(`That video is ${Math.ceil(file.size / 1024 / 1024)} MB. The most the website can take is ${MAX_VIDEO_MB} MB, so it opens fast on phones.`);
  if (!(await canPlay(file))) throw new Error("That video won't play in a web browser. Export it as MP4 (H.264) and try again.");
  // The same folder as the videos behind the chips: anyone may watch, only you may change it.
  const task = uploadBytesResumable(ref(storage, `nfc-uploads/${uid}/homepage-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`), file);
  try {
    await new Promise((yes, no) => { task.on("state_changed", (s) => onProgress(Math.round((s.bytesTransferred / s.totalBytes) * 100)), no, yes); });
    return await getDownloadURL(task.snapshot.ref);
  } catch (err) {
    console.error("Website video upload failed:", err);
    throw new Error("The upload didn't finish. Please try again.", { cause: err });
  }
}
