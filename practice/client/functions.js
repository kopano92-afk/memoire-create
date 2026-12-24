import { getAuth } from "./auth.js";

export const getFunctions = () => ({});
export const httpsCallable = (_functions, name) => async (data) => {
  const res = await fetch("/__practice/call", { method: "POST", body: JSON.stringify({ name, data, uid: getAuth().currentUser?.uid }) });
  const out = await res.json();
  if (!res.ok) throw Object.assign(new Error(out.message), { code: `functions/${out.code}` });
  return out;
};
