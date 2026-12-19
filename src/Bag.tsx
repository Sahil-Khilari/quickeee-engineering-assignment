import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  Trash2,
  TicketPercent,
  Truck,
  ShoppingBag,
  Heart,
  Copy,
  BadgeCheck,
} from "lucide-react";
import { useState } from "react";
import { useShop } from "./store";
import { Print } from "./Print";
import {
  key,
  offers,
  product,
  price,
  sizes,
  money,
  saving,
  reason,
  type Size,
  type Offer,
  type Line,
} from "./shop";
import "./shopping.css";
export function Heading({
  back = "/",
  label = "All prints",
  title,
}: {
  back?: string;
  label?: string;
  title: string;
}) {
  return (
    <div className="heading">
      <Link to={back}>
        <ArrowLeft size={16} />
        {label}
      </Link>
      <h1>{title}</h1>
    </div>
  );
}
export function Summary() {
  const { bill: b } = useShop();
  return (
    <div className="summary">
      <h2>Order summary</h2>
      <p>
        Total MRP ({b.count} {b.count === 1 ? "print" : "prints"})
        <span>{money(b.mrp)}</span>
      </p>
      <p>
        Print discount<span>−{money(b.discount)}</span>
      </p>
      <p>
        Coupon {b.offer?.code}
        <span>{b.coupon ? "−" + money(b.coupon) : "₹0"}</span>
      </p>
      <p>
        Delivery<span>{b.delivery ? money(b.delivery) : "Free"}</span>
      </p>
      <p className="total">
        Total payable<span>{money(b.total)}</span>
      </p>
      <small>You save {money(b.discount + b.coupon)} on this order</small>
    </div>
  );
}
function eligibleOffers(subtotal: number) {
  return offers
    .filter((o) => !reason(o, subtotal))
    .sort((a, b) => saving(b, subtotal) - saving(a, subtotal));
}
function CouponTicket() {
  const { bill, dispatch } = useShop();
  const best = eligibleOffers(bill.subtotal)[0];
  const Icon = bill.offer ? BadgeCheck : TicketPercent;
  return (
    <div className={"couponLink" + (bill.offer ? " redeemed" : "")}>
      <Link to="/coupons">
        <span className="ticketIcon">
          <Icon size={23} />
        </span>
        <span>
          <strong>
            {bill.offer ? bill.offer.code + " applied" : "Apply coupon"}
          </strong>
          <small>
            {bill.offer
              ? "You saved " + money(bill.coupon)
              : best
                ? "Save up to " +
                  money(saving(best, bill.subtotal)) +
                  " on this bag"
                : "Explore offers and codes"}
          </small>
        </span>
        {!bill.offer && <ArrowRight size={21} />}
      </Link>
      {bill.offer && (
        <button onClick={() => dispatch({ type: "coupon", code: "" })}>
          Remove
        </button>
      )}
    </div>
  );
}
export function Bag() {
  const { bag, bill, dispatch, notify, saved, savePrint } = useShop();
  function restoreLine(line: Line) {
    dispatch({ type: "add", line });
    // The reducer checks eligibility again against the restored bag.
    if (bag.code) dispatch({ type: "coupon", code: bag.code });
  }
  if (!bill.count)
    return (
      <main className="empty">
        <ShoppingBag size={60} />
        <h1>Your bag is empty</h1>
        <p>Find a print that feels like home.</p>
        <Link to="/" className="primary">
          Browse prints <ArrowRight size={18} />
        </Link>
      </main>
    );
  return (
    <main className="shopping">
      <Heading title="Your bag" />
      <div className="columns">
        <div>
          <div className="delivery">
            <Truck size={20} />
            {bill.delivery
              ? "Add " +
                money(100000 - bill.subtotal) +
                " more for free delivery"
              : "You’ve unlocked free delivery"}
          </div>
          {bag.lines.map((l) => {
            const p = product(l.id),
              { sale, mrp } = price(p, l.size);
            return (
              <article className="line" key={key(l)}>
                <Print id={p.id} />
                <div>
                  <small className="eyebrow">{p.brand}</small>
                  <h2>{p.name}</h2>
                  <div className="prices">
                    <strong>{money(sale)}</strong>
                    <s>{money(mrp)}</s>
                  </div>
                  <div className="edit">
                    <select
                      aria-label={p.name + " size"}
                      value={l.size}
                      onChange={(e) =>
                        dispatch({
                          type: "edit",
                          line: l,
                          change: { size: e.target.value as Size },
                        })
                      }
                    >
                      {sizes.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <div className="stepper">
                      <button
                        aria-label={"Decrease " + p.name}
                        disabled={l.qty === 1}
                        onClick={() =>
                          dispatch({
                            type: "edit",
                            line: l,
                            change: { qty: l.qty - 1 },
                          })
                        }
                      >
                        <Minus size={16} />
                      </button>
                      {l.qty}
                      <button
                        aria-label={"Increase " + p.name}
                        onClick={() =>
                          dispatch({
                            type: "edit",
                            line: l,
                            change: { qty: l.qty + 1 },
                          })
                        }
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                  <button
                    className="move"
                    onClick={() => {
                      savePrint(p.id, true);
                      dispatch({ type: "edit", line: l, change: { qty: 0 } });
                      notify(p.name + " moved to wishlist", () => {
                        if (!saved.includes(p.id)) savePrint(p.id, false);
                        restoreLine(l);
                      });
                    }}
                  >
                    <Heart size={16} /> Move to wishlist
                  </button>
                </div>
                <button
                  aria-label={"Remove " + p.name}
                  onClick={() => {
                    dispatch({ type: "edit", line: l, change: { qty: 0 } });
                    notify(p.name + " removed", () => restoreLine(l));
                  }}
                >
                  <Trash2 size={18} />
                </button>
              </article>
            );
          })}
        </div>
        <aside className="bagAside">
          <CouponTicket />
          <div className="panel">
            <Summary />
            <Link className="primary wide" to="/checkout">
              Checkout <ArrowRight size={18} />
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
export function Coupons() {
  const { bill, dispatch, notify } = useShop();
  const [code, setCode] = useState(""),
    [error, setError] = useState("");
  const navigate = useNavigate();
  async function copyCode(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify(value + " copied");
    } catch {
      setCode(value);
      setError("");
      const field = document.querySelector<HTMLInputElement>(".manual input");
      requestAnimationFrame(() => {
        field?.focus();
        field?.select();
      });
      notify("Clipboard unavailable. Code selected for manual copying.");
    }
  }
  const available = eligibleOffers(bill.subtotal);
  const unavailable = offers.filter((o) => reason(o, bill.subtotal));
  function apply(o?: Offer) {
    if (!o)
      return setError(
        code.trim()
          ? "We don’t recognise this code. Check the spelling."
          : "Enter a coupon code.",
      );
    const issue = reason(o, bill.subtotal);
    if (issue) return setError(issue);
    dispatch({ type: "coupon", code: o.code });
    notify(o.code + " applied · You save " + money(saving(o, bill.subtotal)));
    navigate("/bag", { replace: true });
  }
  return (
    <main className="shopping narrow">
      <Heading back="/bag" label="Your bag" title="Coupons" />
      <p>
        Bag subtotal <strong>{money(bill.subtotal)}</strong> · One offer per
        order
      </p>
      <form
        className="manual"
        onSubmit={(e) => {
          e.preventDefault();
          apply(offers.find((o) => o.code === code.trim().toUpperCase()));
        }}
      >
        <input
          aria-label="Coupon code"
          placeholder="Enter coupon code"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError("");
          }}
        />
        <button className="primary">Apply</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {[available, unavailable].map((list, i) => (
        <section className="offers" key={i}>
          <h2>
            {i ? "Unavailable" : "Available"} ({list.length})
          </h2>
          {!list.length && (
            <p>
              {i
                ? "Every offer is unlocked."
                : "No offers unlocked yet. See the minimums below."}
            </p>
          )}
          {list.map((o) => (
            <article className="panel offer" key={o.code}>
              <div>
                <button
                  className="copyCode"
                  aria-label={"Copy " + o.code}
                  onClick={() => copyCode(o.code)}
                >
                  <strong>
                    {o.code} <Copy size={15} />
                  </strong>
                </button>{" "}
                {available[0] === o && <small>Best offer</small>}
                <h3>{o.title}</h3>
                <p>
                  {o.cap
                    ? o.value + "% off up to " + money(o.cap * 100)
                    : money(o.value * 100) + " off"}{" "}
                  on orders of {money(o.min * 100)} or more.
                </p>
                <p>
                  Expires{" "}
                  {new Date(o.expiry).toLocaleDateString("en-IN", {
                    dateStyle: "medium",
                    timeZone: "Asia/Kolkata",
                  })}
                </p>
                <details className="terms">
                  <summary>Offer terms</summary>
                  <ul>
                    <li>
                      Spend at least {money(o.min * 100)} after print discounts,
                      excluding delivery.
                    </li>
                    <li>
                      {o.cap
                        ? "Save " +
                          o.value +
                          "% of the subtotal, capped at " +
                          money(o.cap * 100) +
                          "."
                        : "Save " + money(o.value * 100) + " once per order."}
                    </li>
                    <li>
                      Replaces any current coupon. Valid until the end of the
                      expiry date in India.
                    </li>
                  </ul>
                </details>
              </div>
              {i ? (
                <b>{reason(o, bill.subtotal)}</b>
              ) : (
                <button className="primary" onClick={() => apply(o)}>
                  {bill.offer === o
                    ? "Applied"
                    : "Save " + money(saving(o, bill.subtotal))}
                </button>
              )}
            </article>
          ))}
        </section>
      ))}
    </main>
  );
}
