import { httpsCallable } from "firebase/functions";
import { functions } from "./config";

// Everything friends add goes through Cloud Functions (functions/friends.js),
// so the database never has to be opened to people without an account.
const call = (name) => {
  const fn = httpsCallable(functions, name, { timeout: 130000 });
  return async (data) => (await fn(data)).data;
};

export const saveFriendInvite = call("saveFriendInvite");
export const listFriendContributions = call("listFriendContributions");
export const getFriendPhoto = call("getFriendPhoto");
export const removeFriendContribution = call("removeFriendContribution");
export const getFriendInvite = call("getFriendInvite");
export const addFriendContribution = call("addFriendContribution");

export const joinLink = (token) => `${window.location.origin}/join/${token}`;

// Our own functions send messages written for people. Anything else (offline,
// a crash) arrives as a bare code, so it gets a plain sentence instead.
export function friendlyError(err) {
  const code = String(err?.code || "").replace("functions/", "");
  const written = ["invalid-argument", "not-found", "failed-precondition", "resource-exhausted", "unauthenticated"];
  if (written.includes(code) && err.message && err.message !== code) return err.message;
  return "We couldn't connect just now. Check your internet and try again.";
}
