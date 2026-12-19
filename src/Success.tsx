import { Link, Navigate } from "react-router-dom";
import { Check, Printer, ArrowRight } from "lucide-react";
import { Print } from "./Print";
import { key, product, money } from "./shop";
import { useShop } from "./store";
import "./success.css";
export function Success() {
  const { order } = useShop();
  if (!order) return <Navigate to="/" replace />;
  const cod = order.method === "Cash on delivery";
  const date = (time: number, clock = false) =>
    new Date(time).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: clock ? "short" : undefined,
      timeZone: "Asia/Kolkata",
    });
  return (
    <main className="shopping narrow success">
      <div className="mark" aria-hidden="true">
        <div className="proof">
          <Print id={order.lines[0].id} decorative />
        </div>
        <span className="stamp">
          <Check size={30} strokeWidth={3} />
        </span>
        <span className="rays" />
      </div>
      <h1>{cod ? "Order confirmed" : "Payment successful"}</h1>
      <p>
        Your prints are on the list. Estimated delivery{" "}
        <strong>{order.delivery ?? date(order.time + 5 * 86400000)}</strong>.
      </p>
      <section className="panel">
        <div className="receipt">
          <div>
            Order ID<strong>{order.id}</strong>
          </div>
          <div>
            Placed on<strong>{date(order.time, true)} IST</strong>
          </div>
          <div>
            Payment method<strong>{order.method}</strong>
          </div>
          <div>
            {cod ? "Due on delivery" : "Amount paid"}
            <strong>{money(order.amount)}</strong>
          </div>
        </div>
        {order.lines.map((l) => (
          <div className="purchased" key={key(l)}>
            <Print id={l.id} />
            <strong>{product(l.id).name}</strong>
            <span>
              {l.size} × {l.qty}
            </span>
          </div>
        ))}
        <small>Demo order · No payment or shipment will be made.</small>
      </section>
      <div className="finish">
        <button onClick={() => window.print()}>
          <Printer size={18} /> Print receipt
        </button>
        <Link to="/" replace className="primary">
          Continue shopping <ArrowRight size={16} />
        </Link>
      </div>
    </main>
  );
}
