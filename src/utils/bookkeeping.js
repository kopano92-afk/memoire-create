// Pure calculation + export helpers for the bookkeeping page.

export function isDateWithinPeriod(date, period) {
  if (!date) return period === "all";
  const now = new Date();
  if (period === "all") return true;
  if (period === "month") {
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  }
  if (period === "30d") {
    const cutoff = new Date(now);
    cutoff.setDate(cutoff.getDate() - 30);
    return date >= cutoff;
  }
  return true;
}

export function calculateBookkeepingSummary({ orders = [], expenses = [], period }) {
  const filteredOrders = orders.filter((o) => o.deliveryStatus !== "cancelled" && isDateWithinPeriod(o.createdAt, period)); // cancelled orders are paid back
  const filteredExpenses = expenses.filter((e) => isDateWithinPeriod(e.date, period));

  const totalIncome = filteredOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const netProfit = totalIncome - totalExpenses;

  const byCategory = {};
  filteredExpenses.forEach((e) => {
    const cat = (e.category || "Uncategorized").trim() || "Uncategorized";
    byCategory[cat] = (byCategory[cat] || 0) + (e.amount || 0);
  });
  const categoryBreakdown = Object.entries(byCategory)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  return {
    orderCount: filteredOrders.length,
    expenseCount: filteredExpenses.length,
    totalIncome,
    totalExpenses,
    netProfit,
    categoryBreakdown,
  };
}

// Quoted, so commas and new lines stay in their box. A leading =, + or @ would run as a sum in Excel.
const cell = (v) => `"${String(v).replace(/^[=+@]/, "'$&").replace(/"/g, '""')}"`;

export function expensesToCSV(expenses) {
  const header = ["Date", "Category", "Description", "Amount (R)", "Recurring"];
  const rows = expenses.map((e) => [
    e.date ? e.date.toLocaleDateString("en-ZA") : "",
    e.category || "",
    e.description || "",
    (e.amount || 0).toFixed(2),
    e.recurring ? "Yes" : "No",
  ]);
  const csv = [header, ...rows].map((row) => row.map(cell).join(",")).join("\n");
  return csv;
}

export function downloadCSV(csvContent, filename) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}