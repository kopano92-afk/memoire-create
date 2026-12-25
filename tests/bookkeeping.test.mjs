import assert from "node:assert/strict";
import test from "node:test";
import { calculateBookkeepingSummary, expensesToCSV } from "../src/utils/bookkeeping.js";

test("a cancelled order is not income", () => {
  const orders = [{ total: 400, createdAt: new Date() }, { total: 300, deliveryStatus: "cancelled", createdAt: new Date() }];
  const sum = calculateBookkeepingSummary({ orders, expenses: [{ amount: 150, date: new Date() }], period: "month" });
  assert.deepEqual([sum.orderCount, sum.totalIncome, sum.netProfit], [1, 400, 250]);
});

test("the file for Excel keeps commas, quotes and new lines in their box", () => {
  const line = expensesToCSV([{ category: "Paper", description: 'A4, "matt"\n=1+1', amount: 5 }]).split("\n").slice(1).join("\n");
  assert.equal(line, '"","Paper","A4, ""matt""\n=1+1","5.00","No"');
  assert.match(expensesToCSV([{ description: "=1+1" }]), /"'=1\+1"/);
});
