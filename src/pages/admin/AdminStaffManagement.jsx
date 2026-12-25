import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db, auth } from "../../firebase/config";
import { getFunctions, httpsCallable } from "firebase/functions";
import AdminNavBar from "../../components/AdminNavBar";
import AdminHead from "../../components/AdminHead";
import { UserPlus, Package, LayoutTemplate, Headphones, X, Check, AlertCircle } from "lucide-react";

const colors = {
  bg: "#faf8f5",
  text: "#1a1714",
  gold: "#c9a96e",
  muted: "#756c63",
  border: "#d6cfc7",
  surface: "#ffffff",
  green: "#4a8f5f",
  red: "#c0392b",
  softGold: "#f7f0e3",
};

const shadow = "none";

const ROLE_META = {
  orders: { label: "Orders", icon: Package, hint: "Process orders, print, update status" },
  templates: { label: "Templates", icon: LayoutTemplate, hint: "Edit template defaults & layouts" },
  support: { label: "Support", icon: Headphones, hint: "Chat inbox + order access to help customers" },
};
const ALL_ROLES = Object.keys(ROLE_META);

function Card({ children, style }) {
  return (
    <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 2, boxShadow: shadow, overflow: "hidden", ...style }}>
      {children}
    </div>
  );
}

function RoleChip({ roleKey, active, onClick, disabled }) {
  const meta = ROLE_META[roleKey];
  const Icon = meta.icon;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={meta.hint}
      style={{
        display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 2,
        border: active ? "none" : `1px solid ${colors.border}`,
        background: active ? colors.text : "transparent",
        color: active ? "#fff" : colors.muted,
        fontSize: 13, fontWeight: 500, cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Icon size={12} /> {meta.label}
    </button>
  );
}

export default function AdminStaffManagement() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRoles, setInviteRoles] = useState([]);
  const [inviting, setInviting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [statusTone, setStatusTone] = useState("neutral");

  const [editingName, setEditingName] = useState(null); // uid currently being edited
  const [nameInput, setNameInput] = useState("");

  const functions = getFunctions();
  const inviteStaffMember = httpsCallable(functions, "inviteStaffMember");
  const removeStaffMemberFn = httpsCallable(functions, "removeStaffMember");
  

  useEffect(() => {
    const q = query(collection(db, "users"), where("isStaff", "==", true));
    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (a.email || "").localeCompare(b.email || ""));
      setStaff(list);
      setLoading(false);
    }, (err) => {
      console.error("Failed to load staff:", err);
      setStatusMsg("Your team did not load. Check your internet and refresh the page.");
      setStatusTone("red");
      setLoading(false);
    });
    return unsub;
  }, []);

  const fail = (text) => { setStatusMsg(text); setStatusTone("red"); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const toggleInviteRole = (r) => {
    setInviteRoles((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));
  };

  const toggleExistingRole = async (member, roleKey) => {
    const nextRoles = member.roles?.includes(roleKey)
      ? member.roles.filter((r) => r !== roleKey)
      : [...(member.roles || []), roleKey];

    try {
      await updateDoc(doc(db, "users", member.id), {
        roles: nextRoles,
        isStaff: nextRoles.length > 0,
      });
    } catch (err) {
      console.error("Failed to update roles:", err);
      fail("That was not saved. Check your internet and try again.");
    }
  };

  const saveDisplayName = async (member) => {
    try {
      await updateDoc(doc(db, "users", member.id), { displayName: nameInput.trim() });
      setEditingName(null);
    } catch (err) {
      console.error("Failed to update name:", err);
      fail("The name was not saved. Check your internet and try again.");
    }
  };

  const handleRemove = async (member) => {
    if (member.id === auth.currentUser?.uid) {
      fail("You can’t remove yourself.");
      return;
    }
    if (!window.confirm(`Remove ${member.email}? They can’t sign in any more.`)) return;
    try {
      await removeStaffMemberFn({ uid: member.id });
    } catch (err) {
      console.error("Failed to remove staff:", err);
      fail(err.message || "This person was not removed. Try again.");
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim() || inviteRoles.length === 0) return;
    // An invite replaces what somebody may open, so an owner would lose the owner's access.
    const email = inviteEmail.trim().toLowerCase();
    if (email === auth.currentUser?.email?.toLowerCase() || staff.some((m) => m.email?.toLowerCase() === email && m.roles?.includes("owner"))) {
      fail("This person is an owner and can open everything already.");
      return;
    }

    setInviting(true);
    setStatusMsg("Sending invite…");
    setStatusTone("neutral");
    try {
      const result = await inviteStaffMember({ email: inviteEmail.trim(), roles: inviteRoles });
      setStatusMsg(result.data.isNewAccount ? "Invite sent. They get an email to set their password." : "Saved. They got an email about it.");
      setStatusTone("green");
      setInviteEmail("");
      setInviteRoles([]);
    } catch (err) {
      console.error("Invite failed:", err);
      setStatusMsg(err.message || "The invite was not sent. Try again.");
      setStatusTone("red");
    } finally {
      setInviting(false);
    }
  };

  if (loading) return <div style={{ minHeight: "100vh", background: colors.bg }}><AdminNavBar /></div>;

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />

      <div style={{ maxWidth: 1000, padding: "44px max(18px, 4.4vw) 100px" }}>
        <AdminHead title="Your" gold="team" help="Invite people by email and choose what each one may open. They get an email to set their own password." />

        {/* ── INVITE FORM ── */}
        <Card style={{ marginBottom: 48 }}>
          <form onSubmit={handleInvite} style={{ padding: "26px 30px" }}>
            <div style={{ fontSize: 12, letterSpacing: "0.09em", textTransform: "uppercase", color: colors.muted, fontWeight: 500, marginBottom: 14 }}>
              Invite someone
            </div>

            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="colleague@example.com"
              style={{
                width: "100%", padding: "11px 14px", borderRadius: 2, border: `1px solid ${colors.border}`,
                background: colors.bg, color: colors.text, fontSize: 15, fontFamily: "'DM Sans', sans-serif",
                outline: "none", boxSizing: "border-box", marginBottom: 16,
              }}
            />

            <div style={{ fontSize: 13, color: colors.muted, marginBottom: 8 }}>What may they open?</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
              {ALL_ROLES.map((r) => (
                <RoleChip key={r} roleKey={r} active={inviteRoles.includes(r)} onClick={() => toggleInviteRole(r)} />
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              {statusMsg && (
                <span style={{
                  display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, fontWeight: 500,
                  color: statusTone === "red" ? colors.red : statusTone === "green" ? colors.green : colors.muted,
                }}>
                  {statusTone === "green" && <Check size={13} strokeWidth={2.5} />}
                  {statusTone === "red" && <AlertCircle size={13} strokeWidth={2.5} />}
                  {statusMsg}
                </span>
              )}
              <button
                type="submit"
                disabled={inviting || !inviteEmail.trim() || inviteRoles.length === 0}
                style={{
                  marginLeft: "auto", display: "flex", alignItems: "center", gap: 7,
                  padding: "11px 22px", background: colors.text, color: "white", border: "none",
                  borderRadius: 2, cursor: inviting ? "not-allowed" : "pointer", fontWeight: 500, fontSize: 14,
                  opacity: inviting || !inviteEmail.trim() || inviteRoles.length === 0 ? 0.5 : 1,
                }}
              >
                <UserPlus size={14} /> {inviting ? "Sending…" : "Send the invite"}
              </button>
            </div>
          </form>
        </Card>

        {/* ── CURRENT STAFF ── */}
        <div style={{ fontSize: 12, letterSpacing: "0.09em", textTransform: "uppercase", color: colors.muted, fontWeight: 500, marginBottom: 14 }}>
          Current team ({staff.length})
        </div>

        {staff.length === 0 ? (
          <div style={{ textAlign: "center", padding: "36px 20px", color: colors.muted, fontSize: 14.5, border: `1px dashed ${colors.border}`, borderRadius: 2 }}>
            It is only you for now. Invite someone above.
          </div>
        ) : (
          <Card>
            {staff.map((member, i) => (
              <div key={member.id} style={{ padding: "18px 24px", borderBottom: i < staff.length - 1 ? `1px solid ${colors.border}` : "none" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div>
                    {editingName === member.id ? (
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <input
                          autoFocus
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          onKeyDown={(e) => { if (e.key === "Enter") saveDisplayName(member); if (e.key === "Escape") setEditingName(null); }}
                          placeholder="Display name customers will see"
                          style={{ fontSize: 14, padding: "5px 9px", borderRadius: 2, border: `1px solid ${colors.border}`, outline: "none" }}
                        />
                        <button onClick={() => saveDisplayName(member)} style={{ background: "none", border: "none", cursor: "pointer", color: colors.green }}><Check size={15} /></button>
                        <button onClick={() => setEditingName(null)} style={{ background: "none", border: "none", cursor: "pointer", color: colors.muted }}><X size={15} /></button>
                      </div>
                    ) : (
                      <span
                        style={{ fontSize: 15, fontWeight: 500, color: colors.text, cursor: "pointer" }}
                        onClick={() => { setEditingName(member.id); setNameInput(member.displayName || ""); }}
                        title="Click to set display name"
                      >
                        {member.displayName || member.email}
                        {member.id === auth.currentUser?.uid && <span style={{ color: colors.muted, fontWeight: 400 }}> (you)</span>}
                        {member.roles?.includes("owner") && (
                          <span style={{ marginLeft: 8, fontSize: 10.5, fontWeight: 500, color: "#96733a", letterSpacing: "0.05em" }}>OWNER</span>
                        )}
                      </span>
                    )}
                    {member.displayName && <div style={{ fontSize: 12, color: colors.muted, marginTop: 1 }}>{member.email}</div>}
                  </div>
                  {member.id !== auth.currentUser?.uid && (
                    <button
                      onClick={() => handleRemove(member)}
                      title="Remove access"
                      style={{ background: "none", border: "none", cursor: "pointer", color: colors.muted, padding: 4 }}
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {ALL_ROLES.map((r) => (
                    <RoleChip
                      key={r}
                      roleKey={r}
                      active={member.roles?.includes(r)}
                      onClick={() => toggleExistingRole(member, r)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
}