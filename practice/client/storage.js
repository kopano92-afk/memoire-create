const address = (ref) => `/__practice/file?path=${encodeURIComponent(ref.fullPath)}`;

export const getStorage = () => ({});
export const ref = (_storage, fullPath) => ({ fullPath, name: fullPath.split("/").at(-1) });
export const uploadBytes = async (target, blob, meta) => {
  const res = await fetch(address(target), { method: "PUT", body: blob, headers: { "content-type": meta?.contentType || blob.type || "application/octet-stream" } });
  if (!res.ok) throw new Error("Upload failed");
  return { ref: target };
};
export const uploadBytesResumable = (target, blob, meta) => {
  const work = uploadBytes(target, blob, meta);
  return {
    snapshot: { ref: target },
    on(_event, progress, fail, done) {
      progress?.({ bytesTransferred: 0, totalBytes: blob.size });
      work.then(() => { progress?.({ bytesTransferred: blob.size, totalBytes: blob.size }); done?.(); }, fail);
    },
    then: (...a) => work.then(...a),
    cancel() {},
  };
};
export const getDownloadURL = async (target) => `${location.origin}/v0/b/practice/o/${encodeURIComponent(target.fullPath)}?alt=media&token=practice`;
export const deleteObject = async (target) => { await fetch(address(target), { method: "DELETE" }); };
