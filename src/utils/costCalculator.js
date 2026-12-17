// Pure calculation helpers — no Firestore calls here.

export function calculateOrderCost({ costs }) {
  if (!costs) return null;

  const printingCost = costs.printingCostPerMagazine || 0;
  const packagingCost = costs.packagingCost || 0;
  const courierToPrinterCost = costs.courierToPrinterCost || 0;
  const deliveryCost = costs.deliveryCost || 0;

  const monthlyOverhead = (costs.monthlyHostingCost || 0) + (costs.monthlyStorageCost || 0);
  const expectedMonthlyOrders = Math.max(1, costs.expectedMonthlyOrders || 1);
  const overheadPerOrder = monthlyOverhead / expectedMonthlyOrders;

  const totalCost = printingCost + packagingCost + courierToPrinterCost + deliveryCost + overheadPerOrder;

  return {
    printingCost,
    packagingCost,
    courierToPrinterCost,
    deliveryCost,
    overheadPerOrder,
    totalCost,
  };
}

// Given a total cost and a target profit margin (%), work out what price
// to charge so that margin holds. Margin is expressed as % of REVENUE
// (not markup on cost) — e.g. 50% margin means profit is half of what
// the customer pays, which is the standard way retailers think about margin.
export function calculatePriceForMargin({ totalCost, marginPct }) {
  const margin = Math.min(99, Math.max(0, marginPct)) / 100;
  if (margin >= 1) return null;

  const suggestedPrice = totalCost / (1 - margin);
  const profitPerOrder = suggestedPrice - totalCost;

  return {
    totalCost,
    suggestedPrice,
    profitPerOrder,
    marginPct: margin * 100,
  };
}

// Projects monthly/annual revenue, costs, and profit based on an assumed
// order volume and price per order — separate from calculateRevenueSummary,
// which looks at REAL past orders. This is forward-looking "what if" math.
export function calculateProjection({ ordersPerMonth, pricePerOrder, costs }) {
  if (!costs) return null;

  const variableCostPerOrder =
    (costs.printingCostPerMagazine || 0) +
    (costs.packagingCost || 0) +
    (costs.courierToPrinterCost || 0) +
    (costs.deliveryCost || 0);

  const fixedMonthlyOverhead = (costs.monthlyHostingCost || 0) + (costs.monthlyStorageCost || 0);

  const monthlyGross = ordersPerMonth * pricePerOrder;
  const monthlyVariableCosts = ordersPerMonth * variableCostPerOrder;
  const monthlyTotalCosts = monthlyVariableCosts + fixedMonthlyOverhead;
  const monthlyNet = monthlyGross - monthlyTotalCosts;
  const marginPct = monthlyGross > 0 ? (monthlyNet / monthlyGross) * 100 : 0;

  return {
    monthlyGross,
    monthlyVariableCosts,
    fixedMonthlyOverhead,
    monthlyTotalCosts,
    monthlyNet,
    marginPct,
    annualGross: monthlyGross * 12,
    annualTotalCosts: monthlyTotalCosts * 12,
    annualNet: monthlyNet * 12,
  };
}

export function calculateOrderProfit({ order, costs }) {
  const breakdown = calculateOrderCost({ costs });
  if (!breakdown) return null;

  const revenue = order?.total || 0;
  const profit = revenue - breakdown.totalCost;
  const marginPct = revenue > 0 ? (profit / revenue) * 100 : 0;

  return { ...breakdown, revenue, profit, marginPct };
}

// ── Aggregate revenue across many real orders (for the Revenue Calculator) ──
// Uses ACTUAL monthly overhead once per period, rather than the per-order
// allocated estimate — more accurate for a real gross/net view.
export function calculateRevenueSummary({ orders = [], costs }) {
  if (!costs) return null;

  const printingPerOrder = costs.printingCostPerMagazine || 0;
  const packagingPerOrder = costs.packagingCost || 0;
  const courierPerOrder = costs.courierToPrinterCost || 0;
  const deliveryPerOrder = costs.deliveryCost || 0;
  const variableCostPerOrder = printingPerOrder + packagingPerOrder + courierPerOrder + deliveryPerOrder;

  const orderCount = orders.length;
  const grossRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalVariableCosts = variableCostPerOrder * orderCount;
  const fixedOverhead = (costs.monthlyHostingCost || 0) + (costs.monthlyStorageCost || 0);
  const totalCosts = totalVariableCosts + fixedOverhead;
  const netRevenue = grossRevenue - totalCosts;
  const marginPct = grossRevenue > 0 ? (netRevenue / grossRevenue) * 100 : 0;

  return {
    orderCount,
    grossRevenue,
    totalVariableCosts,
    fixedOverhead,
    totalCosts,
    netRevenue,
    marginPct,
    avgPrintingPerOrder: printingPerOrder,
    avgPackagingPerOrder: packagingPerOrder,
    avgCourierPerOrder: courierPerOrder,
    avgDeliveryPerOrder: deliveryPerOrder,
  };
}

export function isWithinPeriod(date, period) {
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