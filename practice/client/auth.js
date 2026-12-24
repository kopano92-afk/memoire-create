// Always signed in as the practice customer until you sign out.
const KEY = "memoire_practice_signed_out";
const user = {
  uid: "demo", email: "you@practice.local", displayName: "Practice Customer", photoURL: null, emailVerified: true,
  providerData: [], getIdToken: async () => "practice", reload: async () => {},
};
const auth = { currentUser: localStorage.getItem(KEY) ? null : user };
const listeners = new Set();

const change = (next) => {
  auth.currentUser = next;
  if (next) localStorage.removeItem(KEY); else localStorage.setItem(KEY, "1");
  listeners.forEach((tell) => tell(next));
  return { user: next };
};

export const getAuth = () => auth;
export const onAuthStateChanged = (_auth, tell) => {
  listeners.add(tell);
  queueMicrotask(() => listeners.has(tell) && tell(auth.currentUser));
  return () => listeners.delete(tell);
};
export const signOut = async () => { change(null); };
export const signInWithEmailAndPassword = async () => change(user);
export const createUserWithEmailAndPassword = async () => change(user);
export const signInWithPopup = async () => change(user);
export const signInWithRedirect = async () => change(user);
export const getRedirectResult = async () => null;
export const sendPasswordResetEmail = async () => {};
export const confirmPasswordReset = async () => {};
export class GoogleAuthProvider {
  setCustomParameters() {}
  addScope() {}
}
