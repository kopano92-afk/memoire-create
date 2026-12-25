// The practice copy has no login: you are always the practice customer.
const user = {
  uid: "demo", email: "you@practice.local", displayName: "Practice Customer", photoURL: null, emailVerified: true,
  providerData: [], getIdToken: async () => "practice", reload: async () => {},
};
const auth = { currentUser: user };
const change = () => ({ user });

export const getAuth = () => auth;
export const onAuthStateChanged = (_auth, tell) => {
  let on = true;
  queueMicrotask(() => on && tell(user));
  return () => { on = false; };
};
export const signOut = async () => {};
export const signInWithEmailAndPassword = async () => change();
export const createUserWithEmailAndPassword = async () => change();
export const signInWithPopup = async () => change();
export const signInWithRedirect = async () => change();
export const getRedirectResult = async () => null;
export const sendPasswordResetEmail = async () => {};
export const confirmPasswordReset = async () => {};
export class GoogleAuthProvider {
  setCustomParameters() {}
  addScope() {}
}
