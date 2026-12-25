import { useState, useEffect, useMemo } from "react";
import { collection, query, orderBy, getDocs, addDoc, deleteDoc, doc, Timestamp } from "firebase/firestore";
import { db } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import { Trash2, Download, Plus } from "lucide-react";
import { calculateBookkeepingSummary, expensesToCSV, downloadCSV } from "../../utils/bookkeeping";

const colors = {
  bg: "#faf8f5",
  text: "#1a1714",
  gold: "#c9a96e",
  muted: "#a39a8f",
  border: "#ece6dc",
  surface: "#ffffff",
  green: "#4a8f5f",
  red: "#c0392b",
  softGold: "#f7f0e3",
  softGreen: "#eaf4ed",
  softRed: "rgba(192,57,43,0.08)",
};

const shadow = "0 1px 2px rgba(20,18,15,0.02), 0 12px 32px rgba(20,18,15,0.035)";

function Eyebrow({ children }) {
  return (
    <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: colors.muted, fontWeight: 600, marginBottom: 4 }}>
      {children}
    </div>
  );
}

function SectionTitle({ children, action }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 24 }}>
      <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 600, color: colors.text, letterSpacing: "-0.01em" }}>
        {children}
      </span>
      {action}
    </div>
  );
}

function Card({ children, style }) {
  return (
    <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 20, boxShadow: shadow, overflow: "hidden", ...style }}>
      {children}
    </div>
  );
}

function SegmentedControl({ options, value, onChange }) {
  return (
    <div style={{ display: "inline-flex", background: colors.softGold, borderRadius: 10, padding: 3, gap: 2 }}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              padding: "6px 13px", borderRadius: 8, border: "none", cursor: "pointer",
              background: active ? colors.surface : "transparent",
              color: active ? colors.text : colors.muted,
              fontSize: 12.5, fontWeight: active ? 600 : 500,
              boxShadow: active ? "0 1px 3px rgba(20,18,15,0.08)" : "none",
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "10px 12px", borderRadius: 9, border: `1px solid ${colors.border}`,
  background: colors.bg, color: colors.text, fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, outline: "none",
};

const COMMON_CATEGORIES = ["Printing", "Delivery", "Packaging", "Hosting", "Storage", "Marketing", "Supplies", "Software", "Other"];

export default function AdminBookkeeping() {
  const [orders, setOrders] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [period, setPeriod] = useState("month");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    category: "",
    description: "",
    amount: "",
    recurring: false,
  });

  const loadAll = async () => {
    try {
      const ordersSnap = await getDocs(query(collection(db, "orders"), orderBy("createdAt", "desc")));
      const liveOrders = ordersSnap.docs.map((d) => {
        const data = d.data();
        return { id: d.id, ...data, createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : null };
      });
      setOrders(liveOrders);

      const expensesSnap = await getDocs(query(collection(db, "expenses"), orderBy("date", "desc")));
      const liveExpenses = expensesSnap.docs.map((d) => {
        const data = d.data();
        return { id: d.id, ...data, date: data.date?.toDate ? data.date.toDate() : null };
      });
      setExpenses(liveExpenses);
    } catch (err) {
      console.error("Failed to load bookkeeping data:", err);
      setStatusMsg("Couldn't load data — check console");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddExpense = async () => {
    if (!form.amount || !form.description) {
      setStatusMsg("Add a description and amount first");
      setTimeout(() => setStatusMsg(""), 2500);
      return;
    }
    setSaving(true);
    try {
      await addDoc(collection(db, "expenses"), {
        date: Timestamp.fromDate(new Date(form.date)),
        category: form.category.trim() || "Uncategorized",
        description: form.description.trim(),
        amount: Number(form.amount),
        recurring: form.recurring,
        createdAt: Timestamp.now(),
      });
      setForm({ date: new Date().toISOString().slice(0, 10), category: "", description: "", amount: "", recurring: false });
      await loadAll();
      setStatusMsg("Expense logged");
      setTimeout(() => setStatusMsg(""), 2000);
    } catch (err) {
      console.error("Failed to log expense:", err);
      setStatusMsg(`Failed — ${err.code || err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    try {
      await deleteDoc(doc(db, "expenses", id));
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error("Failed to delete expense:", err);
      setStatusMsg("Delete failed — check console");
    }
  };

  const summary = useMemo(() => calculateBookkeepingSummary({ orders, expenses, period }), [orders, expenses, period]);

  const filteredExpenseList = useMemo(() => {
    const now = new Date();
    return expenses
      .filter((e) => {
        if (period === "all") return true;
        if (period === "month") return e.date && e.date.getFullYear() === now.getFullYear() && e.date.getMonth() === now.getMonth();
        if (period === "30d") {
          const cutoff = new Date(now);
          cutoff.setDate(cutoff.getDate() - 30);
          return e.date && e.date >= cutoff;
        }
        return true;
      })
      .sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0));
  }, [expenses, period]);

  const handleExport = () => {
    const csv = expensesToCSV(filteredExpenseList);
    downloadCSV(csv, `memoire-expenses-${period}-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  if (loading) return <div style={{ minHeight: "100vh", background: colors.bg }} />;

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px 100px" }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 32, color: colors.text, margin: 0, letterSpacing: "-0.02em" }}>
          Books
        </h1>
        <p style={{ fontSize: 14, color: colors.muted, margin: "12px 0 44px", lineHeight: 1.65, maxWidth: 480 }}>
          Log real expenses and see income vs. costs for tax time. Order revenue is pulled automatically — you only need to log the outgoing money.
        </p>

        {/* ── SUMMARY ── */}
        <SectionTitle action={
          <SegmentedControl
            value={period}
            onChange={setPeriod}
            options={[
              { value: "month", label: "This month" },
              { value: "30d", label: "30 days" },
              { value: "all", label: "All time" },
            ]}
          />
        }>
          Summary
        </SectionTitle>

        <Card>
          <div style={{ padding: "36px 32px 28px", textAlign: "center", borderBottom: `1px solid ${colors.border}` }}>
            <Eyebrow>Net profit · {summary.orderCount} order{summary.orderCount === 1 ? "" : "s"}, {summary.expenseCount} expense{summary.expenseCount === 1 ? "" : "s"}</Eyebrow>
            <div style={{
              fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 44,
              color: summary.netProfit >= 0 ? colors.text : colors.red, marginTop: 8, letterSpacing: "-0.02em",
            }}>
              R{summary.netProfit.toLocaleString("en-ZA", { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderBottom: `1px solid ${colors.border}` }}>
            <div style={{ padding: "22px 32px", borderRight: `1px solid ${colors.border}` }}>
              <Eyebrow>Income</Eyebrow>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 600, color: colors.green, marginTop: 6 }}>
                R{summary.totalIncome.toLocaleString("en-ZA", { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div style={{ padding: "22px 32px" }}>
              <Eyebrow>Expenses</Eyebrow>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 600, color: colors.red, marginTop: 6 }}>
                R{summary.totalExpenses.toLocaleString("en-ZA", { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          {summary.categoryBreakdown.length > 0 && (
            <div style={{ padding: "8px 32px 24px" }}>
              {summary.categoryBreakdown.map((c) => (
                <div key={c.category} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0" }}>
                  <span style={{ fontSize: 12.5, color: colors.muted }}>{c.category}</span>
                  <span style={{ fontSize: 12.5, color: colors.text, fontWeight: 500 }}>R{c.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* ── LOG EXPENSE ── */}
        <div style={{ marginTop: 56 }}>
          <SectionTitle>Log an expense</SectionTitle>
          <Card>
            <div style={{ padding: "28px 32px", display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="an-limits" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <Eyebrow>Date</Eyebrow>
                  <input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} style={{ ...inputStyle, marginTop: 6 }} />
                </div>
                <div>
                  <Eyebrow>Amount (R)</Eyebrow>
                  <input type="number" min="0" step="0.01" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} style={{ ...inputStyle, marginTop: 6 }} placeholder="0.00" />
                </div>
              </div>

              <div>
                <Eyebrow>Description</Eyebrow>
                <input
                  type="text" value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  style={{ ...inputStyle, marginTop: 6 }}
                  placeholder="e.g. Printer invoice — July batch"
                />
              </div>

              <div>
                <Eyebrow>Category</Eyebrow>
                <input
                  type="text" list="expense-categories" value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  style={{ ...inputStyle, marginTop: 6 }}
                  placeholder="e.g. Printing"
                />
                <datalist id="expense-categories">
                  {COMMON_CATEGORIES.map((c) => <option key={c} value={c} />)}
                </datalist>
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: colors.muted, cursor: "pointer" }}>
                <input type="checkbox" checked={form.recurring} onChange={(e) => setForm((f) => ({ ...f, recurring: e.target.checked }))} />
                This is a recurring monthly expense
              </label>

              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 4 }}>
                {statusMsg && <span style={{ fontSize: 12.5, color: colors.muted }}>{statusMsg}</span>}
                <button
                  onClick={handleAddExpense}
                  disabled={saving}
                  style={{
                    marginLeft: "auto", display: "flex", alignItems: "center", gap: 6,
                    padding: "11px 22px", background: colors.text, color: "white", border: "none",
                    borderRadius: 10, cursor: saving ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 13,
                    opacity: saving ? 0.6 : 1,
                  }}
                >
                  <Plus size={14} /> {saving ? "Saving…" : "Add Expense"}
                </button>
              </div>
            </div>
          </Card>
        </div>

        {/* ── EXPENSE LIST ── */}
        <div style={{ marginTop: 56 }}>
          <SectionTitle action={
            <button
              onClick={handleExport}
              disabled={filteredExpenseList.length === 0}
              style={{
                display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 9,
                border: `1px solid ${colors.border}`, background: colors.surface, color: colors.text,
                fontSize: 12.5, fontWeight: 600, cursor: filteredExpenseList.length === 0 ? "not-allowed" : "pointer",
                opacity: filteredExpenseList.length === 0 ? 0.5 : 1,
              }}
            >
              <Download size={13} /> Export CSV
            </button>
          }>
            Expenses
          </SectionTitle>

          {filteredExpenseList.length === 0 ? (
            <div style={{ textAlign: "center", padding: "36px 20px", color: colors.muted, fontSize: 13.5, border: `1px dashed ${colors.border}`, borderRadius: 16 }}>
              No expenses logged for this period.
            </div>
          ) : (
            <Card style={{ padding: "8px 0" }}>
              {filteredExpenseList.map((e) => (
                <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 24px", borderBottom: `1px solid ${colors.border}` }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: colors.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {e.description}
                    </div>
                    <div style={{ fontSize: 11.5, color: colors.muted, marginTop: 2, display: "flex", gap: 8, alignItems: "center" }}>
                      <span>{e.date ? e.date.toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" }) : "—"}</span>
                      <span>·</span>
                      <span style={{
                        padding: "2px 8px", borderRadius: 10, background: colors.softGold, color: colors.gold, fontWeight: 600, fontSize: 10.5,
                      }}>
                        {e.category}
                      </span>
                      {e.recurring && <span style={{ color: colors.muted }}>· recurring</span>}
                    </div>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: colors.text, flexShrink: 0 }}>
                    R{(e.amount || 0).toFixed(2)}
                  </div>
                  <button
                    onClick={() => handleDelete(e.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: colors.muted, padding: 4, flexShrink: 0 }}
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}