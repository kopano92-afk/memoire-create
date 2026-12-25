import { useCallback, useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/config";
import { listFriendContributions } from "../firebase/friends";

const seenKey = (draftId) => `memoire_friends_seen_${draftId}`;

function readSeen(draftId) {
  try {
    return Number(localStorage.getItem(seenKey(draftId))) || 0;
  } catch {
    return 0;
  }
}

// What friends have added to one draft. Refreshes by itself while the editor is
// open, and does no work for the many drafts that never had a link.
export default function useFriends(draftId, enabled) {
  const [data, setData] = useState({ invite: null, items: [], loaded: false });
  const [seenAt, setSeenAt] = useState(() => readSeen(draftId));
  const token = data.invite?.token;

  const refresh = useCallback(async () => {
    const next = await listFriendContributions({ draftId });
    setData({ ...next, loaded: true });
  }, [draftId]);

  useEffect(() => {
    if (!enabled) return;
    let last = null;
    return onSnapshot(
      doc(db, "drafts", draftId),
      (snap) => {
        const d = snap.data({ serverTimestamps: "none" });
        if (!d || d.friendCount === undefined) return;
        const change = `${d.friendActivityAt?.toMillis() || 0}`;
        if (change === last) return;
        last = change;
        refresh().catch((err) => console.error("Loading friends' photos failed:", err));
      },
      (err) => console.error("Watching for friends' photos failed:", err)
    );
    // token: start watching again once a new draft has a link.
  }, [draftId, enabled, token, refresh]);

  const markSeen = useCallback(() => {
    const newest = Math.max(0, ...data.items.map((i) => i.createdAt));
    if (newest <= seenAt) return;
    setSeenAt(newest);
    try {
      localStorage.setItem(seenKey(draftId), String(newest));
    } catch {
      // Private browsing: the badge just comes back next time.
    }
  }, [data.items, draftId, seenAt]);

  return {
    ...data,
    refresh,
    markSeen,
    setInvite: (invite) => setData((prev) => ({ ...prev, invite, loaded: true })),
    dropItem: (id) => setData((prev) => ({ ...prev, items: prev.items.filter((i) => i.id !== id) })),
    newCount: data.items.filter((i) => i.createdAt > seenAt).length,
  };
}
