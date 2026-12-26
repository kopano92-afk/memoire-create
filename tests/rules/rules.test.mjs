// Tries to get past firestore.rules and storage.rules, and checks that the
// website's own reads and writes still work. Run with `npm run test:rules`.
import { readFileSync } from "node:fs";
import test, { after, before, beforeEach } from "node:test";
import { assertFails as no, assertSucceeds as yes, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, increment, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore";
import { getBytes, listAll, ref, uploadString } from "firebase/storage";

let env, anon, ann, bob, owner, orders, designer;
const file = (name) => readFileSync(new URL(`../../${name}`, import.meta.url), "utf8");

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-memoire",
    firestore: { rules: file("firestore.rules"), host: "127.0.0.1", port: 8090 },
    storage: { rules: file("storage.rules"), host: "127.0.0.1", port: 9199 },
  });
  const as = (uid) => env.authenticatedContext(uid).firestore();
  anon = env.unauthenticatedContext().firestore();
  [ann, bob, owner, orders, designer] = ["ann", "bob", "owner", "orders", "designer"].map(as);
});
after(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore();
    const put = (path, data) => setDoc(doc(db, path), data);
    await Promise.all([
      put("users/ann", { firstName: "Ann", email: "ann@x.co" }),
      put("users/bob", { firstName: "Bob", email: "bob@x.co" }),
      put("users/owner", { roles: ["owner"], isStaff: true }),
      put("users/orders", { roles: ["orders"], isStaff: true }),
      put("users/designer", { roles: ["templates"], isStaff: true }),
      put("drafts/a1", { userId: "ann", photos: {}, friendCount: 1 }),
      put("orders/o1", { userId: "ann", total: 379, deliveryStatus: "paid", textValues: { nfc: "x" }, createdAt: new Date() }),
      put("chats/ann", { category: "Order Status", status: "open" }),
      put("chats/ann/messages/m1", { text: "hi", senderId: "ann", createdAt: new Date() }),
      put("tickets/t1", { userId: "ann", status: "open", createdAt: new Date() }),
      put("reviews/r1", { name: "Ann", featured: false }),
      put("promoCodes/FREE", { active: true }),
      put("settings/pricing", {}), put("settings/global_config", {}), put("settings/reviews_config", {}), put("settings/costs", {}), put("settings/notifications", {}),
      put("template_analytics/1", { id: 1, name: "The Veil", opens: 5, lastInteractedAt: new Date() }),
      put("magazineInvites/secret", { ownerId: "ann" }), put("photoChecks/a1", { ownerId: "ann" }), put("_rateLimits/ai-write", { count: 1 }),
      put("staff_sessions/s1", { uid: "orders" }), put("expenses/e1", {}),
    ]);
  });
});

test("nobody can make themselves staff", async () => {
  await no(updateDoc(doc(ann, "users/ann"), { roles: ["owner"] }));
  await no(updateDoc(doc(ann, "users/ann"), { isStaff: true }));
  await no(setDoc(doc(env.authenticatedContext("new").firestore(), "users/new"), { email: "n@x.co", roles: ["owner"] }));
  await no(updateDoc(doc(orders, "users/orders"), { roles: ["owner"] }));
  await no(updateDoc(doc(ann, "users/bob"), { firstName: "x" }));
  await yes(updateDoc(doc(owner, "users/orders"), { roles: ["orders", "templates"], isStaff: true }));
});

test("signing up and signing in work", async () => {
  const db = env.authenticatedContext("new").firestore();
  await yes(getDoc(doc(db, "users/new")));
  await yes(setDoc(doc(db, "users/new"), { firstName: "N", lastName: "", email: "n@x.co", createdAt: new Date(), acceptedTerms: true, acceptedTermsVersion: "1", acceptedTermsAt: new Date(), authProvider: "google" }));
  await no(getDoc(doc(ann, "users/bob")));
  await no(getDocs(collection(ann, "users")));
  await yes(getDocs(query(collection(owner, "users"), where("isStaff", "==", true))));
});

test("drafts belong to one person", async () => {
  await yes(getDoc(doc(ann, "drafts/not-made-yet")));
  await yes(setDoc(doc(ann, "drafts/a2"), { userId: "ann", templateId: 1, photos: {} }, { mergeFields: ["userId", "templateId", "photos"] }));
  await yes(setDoc(doc(ann, "drafts/a1"), { userId: "ann", photos: { p: "x" } }, { mergeFields: ["userId", "photos"] }));
  await yes(getDocs(query(collection(ann, "drafts"), where("userId", "==", "ann"))));
  await no(getDoc(doc(bob, "drafts/a1")));
  await no(updateDoc(doc(bob, "drafts/a1"), { photos: {} }));
  await no(setDoc(doc(bob, "drafts/b1"), { userId: "ann" }));
  await no(updateDoc(doc(ann, "drafts/a1"), { friendCount: 99 }));
  await no(getDoc(doc(anon, "drafts/a1")));
  await yes(deleteDoc(doc(ann, "drafts/a1")));
});

test("orders can't be made, changed or read by strangers", async () => {
  await no(addDoc(collection(ann, "orders"), { userId: "ann", total: 0, deliveryStatus: "paid" }));
  await no(updateDoc(doc(ann, "orders/o1"), { deliveryStatus: "delivered" }));
  await no(getDoc(doc(bob, "orders/o1")));
  await no(getDocs(collection(bob, "orders")));
  await yes(getDocs(query(collection(ann, "orders"), where("userId", "==", "ann"), orderBy("createdAt", "desc"))));
  await yes(getDocs(query(collection(orders, "orders"), orderBy("createdAt", "desc"))));
  await yes(updateDoc(doc(orders, "orders/o1"), { "textValues.nfc": "y", nfcProgrammed: true }));
  await no(updateDoc(doc(orders, "orders/o1"), { total: 1 }));
  await no(getDocs(collection(designer, "orders")));
});

test("chat messages can't be faked", async () => {
  await no(addDoc(collection(ann, "chats/ann/messages"), { text: "hi", senderId: "ann", createdAt: serverTimestamp() }));
  await no(addDoc(collection(ann, "chats/ann/messages"), { text: "Refund approved", isAdmin: true }));
  await no(updateDoc(doc(ann, "chats/ann"), { lastMessage: "x" }));
  await no(updateDoc(doc(ann, "chats/ann"), { category: "x".repeat(500) }));
  await no(getDocs(collection(bob, "chats/ann/messages")));
  await yes(getDocs(query(collection(ann, "chats/ann/messages"), orderBy("createdAt", "asc"))));
  await yes(setDoc(doc(ann, "chats/ann"), { customerTyping: true }, { merge: true }));
  await yes(getDoc(doc(bob, "chats/bob")));
  await yes(setDoc(doc(bob, "chats/bob"), { customerName: "Bob", customerEmail: "b@x.co", category: "Other", status: "open", updatedAt: serverTimestamp() }, { merge: true }));
  await yes(updateDoc(doc(orders, "chats/ann"), { status: "resolved", resolvedAt: serverTimestamp(), resolvedBy: "orders" }));
  await yes(getDocs(collection(orders, "chats")));
});

test("tickets", async () => {
  const ticket = { userId: "ann", customerName: "Ann", customerEmail: "a@x.co", category: "Other", preferredMethod: "email", contact: "a@x.co", details: "Help", status: "open", createdAt: serverTimestamp() };
  await yes(addDoc(collection(ann, "tickets"), ticket));
  await no(addDoc(collection(bob, "tickets"), ticket));
  await no(addDoc(collection(ann, "tickets"), { ...ticket, details: "x".repeat(5000) }));
  await no(getDocs(collection(ann, "tickets")));
  await yes(getDocs(query(collection(orders, "tickets"), orderBy("createdAt", "desc"))));
});

test("the shop can be seen by all and changed only by staff", async () => {
  for (const c of ["templates", "template_defaults", "template_overrides", "template_availability", "printed_gallery", "reviews"]) {
    await yes(getDocs(collection(anon, c)));
    await no(setDoc(doc(ann, `${c}/x`), { name: "hacked" }));
    await yes(setDoc(doc(designer, `${c}/x`), { name: "New" }));
  }
  await yes(getDoc(doc(anon, "template_defaults/homepage")));
  for (const s of ["pricing", "reviews_config", "global_config"]) await yes(getDoc(doc(anon, `settings/${s}`)));
  for (const s of ["costs", "notifications"]) { await no(getDoc(doc(ann, `settings/${s}`))); await yes(getDoc(doc(owner, `settings/${s}`))); }
  await no(setDoc(doc(ann, "settings/pricing"), { standardPrices: { 12: 1 } }));
  await no(setDoc(doc(orders, "settings/pricing"), { standardPrices: { 12: 1 } }));
  await yes(setDoc(doc(designer, "settings/global_config"), { showWatermarkGlobal: true }));
});

test("view counts go up one at a time", async () => {
  const view = { id: 1, name: "The Veil", opens: increment(1), lastInteractedAt: new Date() };
  await yes(setDoc(doc(anon, "template_analytics/1"), view, { merge: true }));
  await yes(setDoc(doc(anon, "template_analytics/2"), view, { merge: true }));
  await no(setDoc(doc(anon, "template_analytics/1"), { ...view, opens: increment(1000) }, { merge: true }));
  await no(setDoc(doc(anon, "template_analytics/1"), { ...view, note: "x" }, { merge: true }));
  await yes(getDocs(collection(orders, "template_analytics")));
});

test("the waitlist takes one email address and keeps it private", async () => {
  await yes(getDoc(doc(anon, "waitlist/n@x.co")));
  await yes(setDoc(doc(anon, "waitlist/n@x.co"), { email: "n@x.co", createdAt: serverTimestamp(), emailsSent: 0 }));
  await no(setDoc(doc(anon, "waitlist/a@x.co,b@x.co"), { email: "a@x.co,b@x.co", createdAt: serverTimestamp(), emailsSent: 0 }));
  await no(getDocs(collection(anon, "waitlist")));
  await yes(getDocs(query(collection(owner, "waitlist"), orderBy("createdAt", "desc"))));
});

test("closed collections stay closed", async () => {
  for (const p of ["magazineInvites/secret", "photoChecks/a1", "_rateLimits/ai-write", "_processedEvents/x", "anything/x"]) {
    await no(getDoc(doc(ann, p)));
    await no(setDoc(doc(ann, p), { count: 0 }));
  }
  for (const p of ["promoCodes/FREE", "expenses/e1", "staff_sessions/s1"]) { await no(getDoc(doc(ann, p))); await yes(getDoc(doc(owner, p))); }
  await yes(updateDoc(doc(orders, "staff_sessions/s1"), { lastHeartbeat: serverTimestamp() }));
  await yes(addDoc(collection(orders, "staff_sessions"), { uid: "orders", logoutAt: null }));
  await no(addDoc(collection(ann, "staff_sessions"), { uid: "ann" }));
});

test("uploads: only real photos and videos, only in your own folder", async () => {
  const mine = env.authenticatedContext("ann").storage();
  const put = (path, contentType, storage = mine) => uploadString(ref(storage, path), "x", "raw", { contentType });
  await yes(put("nfc-uploads/ann/v.mp4", "video/mp4"));
  await yes(put("nfc-uploads/ann/p.heic", "image/heic"));
  await yes(put("nfc-uploads/ann/p.jpg", "image/jpeg"));
  for (const bad of ["text/html", "image/svg+xml", "application/octet-stream", "application/javascript", "image/jpeg-html"]) await no(put("nfc-uploads/ann/bad", bad));
  await no(put("nfc-uploads/bob/v.mp4", "video/mp4"));
  await yes(getBytes(ref(env.unauthenticatedContext().storage(), "nfc-uploads/ann/v.mp4")));
  await no(listAll(ref(env.unauthenticatedContext().storage(), "nfc-uploads/ann")));
  await yes(put("users/ann/drafts/a1/photos/p.jpg", "image/jpeg"));
  await no(put("users/ann/drafts/a1/photos/p.svg", "image/svg+xml"));
  await no(put("template-covers/x.jpg", "image/jpeg"));
});
