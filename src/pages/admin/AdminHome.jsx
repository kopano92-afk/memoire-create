import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { ArrowRight, Camera, Check, Megaphone, PenLine, Smartphone, Ticket, Wand2 } from "lucide-react";
import AdminNavBar, { AdminLink, AdminSearch } from "../../components/AdminNavBar";
import { groupsFor } from "../../data/adminPages";
import { lastDays, orderJobs, matchesStatus, STEPS } from "../../data/orderTodo";
import { db } from "../../firebase/config";
import useUserRole from "../../hooks/useUserRole";
import { isPractice } from "../../utils/practice";
import "./home.css";

const DAY = 86400000;
const timeOf = (row) => row.createdAt?.toMillis?.() || 0;
const rand = (n) => `R${Math.round(n).toLocaleString("en-ZA")}`;

const QUICK = [
  { to: "/admin/designs", label: "Make new designs", icon: Wand2 },
  { to: "/admin/website", label: "Change words or pictures", icon: PenLine },
  { to: "/admin/gallery", label: "Add gallery photos", icon: Camera },
  { to: "/admin/homepage", label: "Choose the magazine on the phone", icon: Smartphone },
  { to: "/admin/website?open=notice", label: "Put up a notice", icon: Megaphone },
  { to: "/admin/promo-codes", label: "Make a promo code", icon: Ticket },
];

// Follows a list in the database: undefined while loading, null when it failed.
function useList(name, on) {
  const [rows, setRows] = useState(undefined);
  useEffect(() => {
    if (!on) return;
    const source = name === "orders" ? query(collection(db, name), orderBy("createdAt", "desc")) : collection(db, name);
    return onSnapshot(source, (snap) => setRows(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), (err) => {
      console.error(`Failed to load ${name}:`, err);
      setRows(null);
    });
  }, [name, on]);
  return on ? rows : [];
}

const dayName = (d, long) => d.toLocaleDateString("en-ZA", long ? { weekday: "long", day: "numeric", month: "long" } : { day: "numeric", month: "short" });

// One bar for each of the last 14 days: money for the owner, orders for everybody else.
function Days({ days, money }) {
  const [on, setOn] = useState(null);
  const size = (d) => (money ? d.rand : d.orders);
  const text = (d) => `${money ? `${rand(d.rand)}, ` : ""}${d.orders} ${d.orders === 1 ? "order" : "orders"}`;
  const top = Math.max(...days.map(size));
  const best = days.findIndex((d) => size(d) === top);
  const shown = days[on ?? best];
  return (
    <div className="hm-days">
      <p className="hm-shown" aria-live="polite">{top > 0 ? <><b>{text(shown)}</b> on {dayName(shown.date, true)}{on === null && days.filter((d) => size(d) === top).length === 1 ? ", your best day" : ""}</> : "No orders in the last 14 days. They will show here."}</p>
      <div className="hm-bars" onMouseLeave={() => setOn(null)}>
        {days.map((d, i) => (
          <button key={+d.date} type="button" aria-label={`${dayName(d.date, true)}: ${text(d)}`} className={i === on ? "on" : ""} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)} onClick={() => setOn(i)}>
            <span style={{ height: top ? `${(size(d) / top) * 100}%` : 0 }} />
          </button>
        ))}
      </div>
      <p className="hm-axis" aria-hidden="true"><span>{dayName(days[0].date)}</span><span>Today</span></p>
    </div>
  );
}

export default function AdminHome() {
  const role = useUserRole();
  const orders = useList("orders", role.canOrders);
  const chats = useList("chats", role.canOrders);
  const tickets = useList("tickets", role.canOrders);
  const reviews = useList("reviews", role.isOwner);
  const [now] = useState(() => new Date());

  const lists = [orders, chats, tickets, reviews];
  const jobs = useMemo(() => {
    const open = (row) => row.status !== "resolved";
    const list = orderJobs(orders || []);
    const count = (rows, test, one, many, what, to) => {
      const n = (rows || []).filter(test).length;
      if (n) list.push({ key: many, title: `${n} ${n === 1 ? one : many}`, what, to });
    };
    count(chats, (c) => c.hasUnreadAdmin && open(c), "unread message", "unread messages", "A quick answer often saves a sale", "/admin/support");
    count(tickets, open, "open ticket", "open tickets", "Questions that need a proper answer", "/admin/support?tab=tickets");
    count(reviews, (r) => !r.featured && now - timeOf(r) < 14 * DAY, "new review", "new reviews", "Choose if people see it on the website", "/admin/reviews");
    return list.sort((a, b) => Number(!!b.urgent) - Number(!!a.urgent));
  }, [orders, chats, tickets, reviews, now]);

  const loading = lists.includes(undefined);
  const failed = lists.includes(null);
  const week = (orders || []).filter((o) => now - timeOf(o) < 7 * DAY && o.deliveryStatus !== "cancelled");
  const paid = week.reduce((n, o) => n + (Number(o.total) || 0), 0);
  const unread = (chats || []).filter((c) => c.hasUnreadAdmin && c.status !== "resolved").length;
  const toSend = (orders || []).filter((o) => ["paid", "in_production", "printed", "waiting"].some((f) => matchesStatus(o, f))).length;
  const days = useMemo(() => lastDays(orders || [], timeOf, now), [orders, now]);
  const tiles = role.canOrders && !loading && orders ? [
    role.isOwner && { label: "Paid in 7 days", value: rand(paid), to: "/admin/bookkeeping" },
    { label: "Orders in 7 days", value: week.length, to: "/admin/orders" },
    { label: "Still to send", value: toSend, to: "/admin/orders" },
    { label: "Unread messages", value: unread, to: "/admin/support" },
  ].filter(Boolean) : [];
  const hour = now.getHours();
  const testMode = role.isOwner && !isPractice && String(import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || "").startsWith("pk_test");
  const groups = groupsFor(role);
  const allowed = new Set(groups.flatMap((g) => g.pages).map((p) => p.path));

  return (
    <div className="mc">
      <AdminNavBar />
      <main className="hm">
        <header className="hm-hero">
          <p className="mc-eyebrow">{now.toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="mc-h mc-h2">{hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}, <em>welcome back</em></h1>
          <AdminSearch role={role} />
          {tiles.length > 0 && <ul className="hm-tiles">{tiles.map((t) => <li key={t.label}><Link to={t.to}><b>{t.value}</b><span>{t.label}</span></Link></li>)}</ul>}
        </header>

        {testMode && <p className="hm-warn"><b>The shop is in test mode.</b> Orders look real, but Paystack takes no money. Put your live Paystack key in the settings file and build the website again to start selling.</p>}

        <div className="hm-cols">
          {role.canOrders && (
            <section aria-labelledby="hm-now">
              <h2 className="mc-h mc-h3" id="hm-now">Needs you now</h2>
              {failed && <p role="alert" className="mc-bad">Some of this did not load. Check your internet and refresh the page.</p>}
              {loading ? <p className="hm-quiet" role="status">Looking…</p> : jobs.length > 0 ? (
                <ul className="hm-jobs">{jobs.map((job) => <li key={job.key}><Link to={job.to} className={job.urgent ? "urgent" : ""}><b>{job.title}</b><small>{job.what}</small><ArrowRight size={18} aria-hidden="true" /></Link></li>)}</ul>
              ) : !failed && <p className="hm-quiet"><Check size={18} aria-hidden="true" /> Nothing is waiting for you.</p>}
            </section>
          )}
          <section aria-labelledby="hm-quick">
            <h2 className="mc-h mc-h3" id="hm-quick">Quick jobs</h2>
            <ul className="hm-quick">{QUICK.filter((q) => allowed.has(q.to.split("?")[0])).map((q) => <li key={q.to}><Link to={q.to}><q.icon size={22} strokeWidth={1.5} aria-hidden="true" />{q.label}</Link></li>)}</ul>
          </section>
        </div>

        {role.canOrders && !loading && orders && (
          <div className="hm-cols">
            <section aria-labelledby="hm-days">
              <h2 className="mc-h mc-h3" id="hm-days">{role.isOwner ? "Paid in" : "Orders in"} the last <em>14 days</em></h2>
              <Days days={days} money={role.isOwner} />
            </section>
            <section aria-labelledby="hm-road">
              <h2 className="mc-h mc-h3" id="hm-road">Where your <em>orders</em> are</h2>
              <ol className="hm-road">{STEPS.map((step) => {
                const n = orders.filter((o) => matchesStatus(o, step.key)).length;
                return <li key={step.key}><Link to={`/admin/orders?show=${step.key}`} className={n ? "" : "none"}><b>{n}</b><span>{step.label}</span></Link></li>;
              })}</ol>
            </section>
          </div>
        )}

        <section className="hm-every" aria-labelledby="hm-all">
          <h2 className="mc-h mc-h3" id="hm-all">Everything you can do</h2>
          <div className="an hm-all"><div className="an-groups">{groups.map((g) => {
            const pages = g.pages.filter((p) => p.path !== "/admin");
            return pages.length > 0 && <section key={g.label}><h2>{g.label}</h2>{pages.map((p) => <AdminLink key={p.path} page={p} />)}</section>;
          })}</div></div>
        </section>
      </main>
    </div>
  );
}
