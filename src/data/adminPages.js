import {
  BarChart3, BookOpen, Clock, DollarSign, Home, Image, LayoutTemplate, MessageSquare, Package, PackageX,
  PenLine, ScrollText, Smartphone, Star, Tag, Ticket, Users, Wand2,
} from "lucide-react";

const orders = (p) => p.canOrders;
const templates = (p) => p.canTemplates;
const owner = (p) => p.isOwner;

// Every page of the admin site: the menu, the search and the routes' roles all
// follow this list. `find` holds other words people may search for.
export const ADMIN_GROUPS = [
  { label: "Every day", pages: [
    { path: "/admin", label: "Today", what: "What needs you now", icon: Home, who: (p) => p.canOrders || p.canTemplates, find: "home start dashboard" },
    { path: "/admin/orders", label: "Orders", what: "Print, send and follow every order", icon: Package, who: orders, find: "customers refund cancel nfc tag delivery courier shipped print gift revenue sales status" },
    { path: "/admin/support", label: "Messages", what: "Answer customers' chats and tickets", icon: MessageSquare, who: orders, find: "support chat ticket reply help" },
    { path: "/admin/reviews", label: "Reviews", what: "Choose the reviews people see", icon: Star, who: owner, find: "stars testimonials" },
  ] },
  { label: "Website", pages: [
    { path: "/admin/website", label: "Edit the website", what: "Words, pictures, film, notice and questions", icon: PenLine, who: templates, find: "text heading homepage landing faq photo image video banner notice sections hide change update content" },
    { path: "/admin/homepage", label: "Tap to unlock", what: "The magazine and film on the phone", icon: Smartphone, who: templates, find: "nfc phone video homepage magazine" },
    { path: "/admin/gallery", label: "Printed gallery", what: "Add photos of printed magazines", icon: Image, who: owner, find: "upload pictures photos" },
    { path: "/admin/legal", label: "Terms", what: "The terms people agree to", icon: ScrollText, who: owner, find: "legal conditions policy" },
  ] },
  { label: "Magazines", pages: [
    { path: "/admin/designs", label: "Design studio", what: "Make new designs in seconds", icon: Wand2, who: templates, find: "template new create generate magazine cover" },
    { path: "/admin/defaults", label: "Sample photos and words", what: "What each design shows before it is filled in", icon: LayoutTemplate, who: templates, find: "template defaults upload picture image cover" },
    { path: "/admin/availability", label: "On or off", what: "Stop or allow orders for a design or size", icon: PackageX, who: (p) => p.canTemplates || p.canOrders, find: "availability stock coming soon pages unavailable paper" },
  ] },
  { label: "Money", pages: [
    { path: "/admin/pricing", label: "Prices", what: "What customers pay", icon: Tag, who: owner, find: "pricing cost delivery fee" },
    { path: "/admin/promo-codes", label: "Promo codes", what: "Discounts to share", icon: Ticket, who: owner, find: "discount voucher coupon sale special" },
    { path: "/admin/costs", label: "Your costs", what: "Printing, paper and other costs", icon: DollarSign, who: owner, find: "expenses profit margin" },
    { path: "/admin/bookkeeping", label: "Books", what: "Money in, money out and profit", icon: BookOpen, who: owner, find: "bookkeeping accounting tax report profit" },
  ] },
  { label: "People", pages: [
    { path: "/admin/team", label: "Team", what: "Who may do what", icon: Users, who: owner, find: "staff roles access permission" },
    { path: "/admin/activity", label: "Team hours", what: "When staff were signed in", icon: Clock, who: owner, find: "activity sessions time" },
    { path: "/admin/waitlist", label: "Waiting list", what: "People who left their email", icon: Users, who: owner, find: "launch waitlist emails" },
    { path: "/admin/support/analytics", label: "Message numbers", what: "How fast questions are answered", icon: BarChart3, who: orders, find: "support analytics statistics" },
  ] },
];

const PAGES = ADMIN_GROUPS.flatMap((g) => g.pages);
export const adminPage = (path) => PAGES.find((p) => p.path === path);
export const groupsFor = (role) => ADMIN_GROUPS.map((g) => ({ ...g, pages: g.pages.filter((p) => p.who(role)) })).filter((g) => g.pages.length);

// Words nobody means anything by, so "change the price" finds Prices.
const FILLER = new Set(["a", "the", "my", "to", "i", "want", "how", "do", "can", "of", "in", "on", "and", "for", "add", "see", "all"]);

export function findPages(role, text) {
  const words = text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !FILLER.has(w));
  if (!words.length) return [];
  const stem = (w) => (w.length > 4 ? w.replace(/(ing|es|s|e)$/, "") : w);
  const score = (page) => {
    const name = page.label.toLowerCase();
    const rest = `${page.what} ${page.find}`.toLowerCase();
    return words.reduce((n, w) => n + (name.includes(stem(w)) ? 3 : rest.includes(stem(w)) ? 1 : 0), 0);
  };
  return PAGES.filter((p) => p.who(role)).map((p) => [score(p), p]).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).map(([, p]) => p);
}
