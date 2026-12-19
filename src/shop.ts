import products from "./products.json";
import offers from "./offers.json";
export { products, offers };
export const sizes = ["A4", "A3", "A2"] as const;
export type Size = (typeof sizes)[number];
export type Product = (typeof products)[number];
export type Offer = (typeof offers)[number];
export type Line = { id: number; size: Size; qty: number };
export type Bag = { lines: Line[]; code: string };
export const empty: Bag = { lines: [], code: "" };
export const money = (n: number) =>
  "₹" +
  (n / 100).toLocaleString("en-IN", { minimumFractionDigits: n % 100 ? 2 : 0 });
export const product = (id: number) => products.find((p) => p.id === id)!;
export const key = (l: Line) => l.id + l.size;
export function price(p: Product, size: Size) {
  const factor = { A4: 100, A3: 150, A2: 200 }[size];
  return {
    sale: p.price * factor,
    mrp: p.mrp * factor,
    discount: Math.round(100 * (1 - p.price / p.mrp)),
  };
}
export function reason(o: Offer, subtotal: number, now = Date.now()) {
  if (now > Date.parse(o.expiry + "T23:59:59.999+05:30"))
    return "This offer has expired.";
  if (subtotal < o.min * 100)
    return "Add " + money(o.min * 100 - subtotal) + " more to unlock.";
  return "";
}
export function saving(o: Offer, subtotal: number) {
  return Math.min(
    subtotal,
    o.cap
      ? Math.min(Math.round((subtotal * o.value) / 100), o.cap * 100)
      : o.value * 100,
  );
}
export const codEligible = (payable: number) => payable < 500000;
export function totals({ lines, code }: Bag) {
  let mrp = 0,
    subtotal = 0,
    count = 0;
  for (const line of lines) {
    const item = price(product(line.id), line.size);
    mrp += item.mrp * line.qty;
    subtotal += item.sale * line.qty;
    count += line.qty;
  }
  const offer = offers.find((o) => o.code === code && !reason(o, subtotal));
  const coupon = offer ? saving(offer, subtotal) : 0;
  const delivery = subtotal > 99900 || !count ? 0 : 4900;
  const total = subtotal - coupon + delivery;
  return {
    count,
    subtotal,
    mrp,
    discount: mrp - subtotal,
    coupon,
    offer,
    delivery,
    total,
    cod: codEligible(total),
  };
}
export type Action =
  | { type: "add"; line: Line }
  | { type: "edit"; line: Line; change: Partial<Line> }
  | { type: "coupon"; code: string }
  | { type: "clear" };
export function reducer(bag: Bag, a: Action): Bag {
  if (a.type === "clear") return empty;
  let { lines, code } = bag;
  if (a.type === "coupon") code = a.code;
  else {
    const line = a.type === "add" ? a.line : { ...a.line, ...a.change };
    lines = [...bag.lines];
    const index =
      a.type === "edit"
        ? lines.findIndex((l) => key(l) === key(a.line))
        : lines.length;
    if (index < 0) return bag;
    if (a.type === "edit") lines.splice(index, 1);
    // Updating a size can join two lines. Keep the destination in its original position.
    const match = lines.findIndex((l) => key(l) === key(line));
    if (match >= 0)
      lines[match] = { ...line, qty: lines[match].qty + line.qty };
    else if (line.qty > 0) lines.splice(index, 0, line);
  }
  return { lines, code: totals({ lines, code }).offer?.code ?? "" };
}
export function restore(raw: string | null): Bag {
  try {
    const b = JSON.parse(raw || "null");
    if (!Array.isArray(b?.lines)) return empty;
    const lines = b.lines.filter(
      (l: Line) =>
        l &&
        product(l.id) &&
        sizes.includes(l.size) &&
        Number.isSafeInteger(l.qty) &&
        l.qty > 0 &&
        l.qty < 1000000,
    );
    return reducer({ lines, code: "" }, { type: "coupon", code: b.code });
  } catch {
    return empty;
  }
}
