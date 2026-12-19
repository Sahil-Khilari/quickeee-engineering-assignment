import { expect, test } from "vitest";
import {
  type Bag,
  reducer,
  restore,
  totals,
  offers,
  saving,
  reason,
  money,
  codEligible,
} from "./shop";
const bag: Bag = { lines: [{ id: 9, size: "A4", qty: 1 }], code: "ART15" };
test("COD is strictly below ₹5,000 and uses the discounted payable total", () => {
  expect(codEligible(499999)).toBe(true);
  expect(codEligible(500000)).toBe(false);
  const lines: Bag["lines"] = [{ id: 1, size: "A4", qty: 9 }];
  expect(totals({ lines, code: "" }).cod).toBe(false);
  expect(totals({ lines, code: "COLLECT25" }).cod).toBe(true);
});
test("delivery is based on sale subtotal before coupon", () => {
  expect(totals(bag)).toMatchObject({
    delivery: 4900,
    coupon: 14985,
    total: 89815,
  });
  expect(
    totals({ ...bag, lines: [{ id: 9, size: "A3", qty: 1 }] }).delivery,
  ).toBe(0);
  expect(totals(restore(null)).delivery).toBe(0);
});
test("editing merges variants and removing the last item clears code", () => {
  const two = reducer(bag, {
    type: "add",
    line: { id: 9, size: "A2", qty: 2 },
  });
  const merged = reducer(two, {
    type: "edit",
    line: two.lines[1],
    change: { size: "A4" },
  });
  expect(merged.lines).toEqual([{ id: 9, size: "A4", qty: 3 }]);
  expect(
    reducer(merged, { type: "edit", line: merged.lines[0], change: { qty: 0 } })
      .code,
  ).toBe("");
});
test("expiry, minimum, cap and Indian grouping", () => {
  expect(reason(offers[0], 59800, 0)).toContain("₹1 ");
  expect(reason(offers[0], 59900, Date.UTC(2030, 1))).toContain("expired");
  expect(saving(offers[1], 300000)).toBe(30000);
  expect(money(12345678)).toBe("₹1,23,456.78");
  expect(restore("bad json").lines).toEqual([]);
});
