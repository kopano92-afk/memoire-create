import { isWithinPeriod } from "./costCalculator";

export function calculateSupportAnalytics({ chats = [], period }) {
  // Safely filter: ignore chats that haven't synced a timestamp yet
  const filtered = chats.filter((c) => c.createdAt && isWithinPeriod(c.createdAt, period));

  const total = filtered.length;
  const resolvedChats = filtered.filter((c) => c.status === "resolved");
  const resolutionRate = total > 0 ? (resolvedChats.length / total) * 100 : 0;

  const withResponse = filtered.filter((c) => c.createdAt && c.firstResponseAt);
  const avgResponseMs = withResponse.length > 0
    ? withResponse.reduce((sum, c) => sum + (c.firstResponseAt.getTime() - c.createdAt.getTime()), 0) / withResponse.length
    : null;

  const withResolutionTime = resolvedChats.filter((c) => c.createdAt && c.resolvedAt);
  const avgResolutionMs = withResolutionTime.length > 0
    ? withResolutionTime.reduce((sum, c) => sum + (c.resolvedAt.getTime() - c.createdAt.getTime()), 0) / withResolutionTime.length
    : null;

  const categoryCounts = {};
  filtered.forEach((c) => {
    // Default to General Support instead of Uncategorized
    const cat = c.category || "General Support";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });
  const categoryBreakdown = Object.entries(categoryCounts)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  const aiFirstCount = filtered.filter((c) => c.firstResponseBy === "ai").length;
  const humanFirstCount = filtered.filter((c) => c.firstResponseBy === "human").length;
  const noResponseCount = filtered.filter((c) => !c.firstResponseBy).length;

  return {
    total,
    resolvedCount: resolvedChats.length,
    resolutionRate,
    avgResponseMs,
    avgResolutionMs,
    categoryBreakdown,
    aiFirstCount,
    humanFirstCount,
    noResponseCount,
  };
}

export function formatDuration(ms) {
  if (ms == null) return "—";
  const mins = ms / 60000;
  if (mins < 1) return `${Math.round(ms / 1000)}s`;
  if (mins < 60) return `${mins.toFixed(1)}m`;
  const hrs = mins / 60;
  if (hrs < 24) return `${hrs.toFixed(1)}h`;
  return `${(hrs / 24).toFixed(1)}d`;
}