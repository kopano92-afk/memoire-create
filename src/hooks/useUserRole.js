import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase/config";

// Returns { roles, loading, isOwner, canOrders, canTemplates }
export default function useUserRole() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setRoles([]);
        setLoading(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        setRoles(snap.exists() ? snap.data().roles || [] : []);
      } catch (error) {
        console.error("Role fetch error:", error);
        setRoles([]);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const isOwner = roles.includes("owner");

  return {
    roles,
    loading,
    isOwner,
    canOrders: isOwner || roles.includes("orders") || roles.includes("support"),
    canTemplates: isOwner || roles.includes("templates"),
  };
}