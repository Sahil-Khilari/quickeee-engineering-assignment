import { useEffect, useRef, useState, type ReactNode } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  CreditCard,
  Smartphone,
  Landmark,
  Banknote,
  MapPin,
  LockKeyhole,
  Check,
  CalendarDays,
} from "lucide-react";
import { useShop } from "./store";
import { money, product, key } from "./shop";
import { Heading, Summary } from "./Bag";
import { Print } from "./Print";
import { PrintPress } from "./PrintPress";
import {
  addressError,
  addressLabels,
  banks,
  cards,
  digits,
  group,
  network,
  validExpiry,
  validUpi,
  type Address,
} from "./payment";
import "./checkout.css";

const home: Address = {
  name: "Aarav Shah",
  phone: "9000000000",
  street: "12, Sample Lane, Bandra West",
  city: "Mumbai",
  state: "Maharashtra",
  pin: "400050",
};
const blank: Address = {
  name: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  pin: "",
};
const fields = Object.keys(blank) as (keyof Address)[];
function AddressPanel({
  editing,
  onEdit,
}: {
  editing: boolean;
  onEdit: (edit: boolean) => void;
}) {
  const [addresses, setAddresses] = useState([home]);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState(blank);
  const [errors, setErrors] = useState(false);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (editing && window.matchMedia("(max-width: 820px)").matches)
      panel.current?.scrollIntoView({ block: "start" });
  }, [editing]);
  const current = addresses[index];
  function save() {
    if (fields.some((k) => addressError(k, draft[k]))) return setErrors(true);
    const next = [...addresses];
    const target = editingNew ? next.length : index;
    next[target] = draft;
    setAddresses(next);
    setIndex(target);
    onEdit(false);
  }
  const [editingNew, setNew] = useState(false);
  function open(create: boolean) {
    setNew(create);
    setDraft(create ? blank : current);
    setErrors(false);
    onEdit(true);
  }
  return (
    <section className="panel address" ref={panel}>
      <h2>
        <MapPin size={22} />{" "}
        {editing
          ? editingNew
            ? "Add address"
            : "Edit address"
          : "Delivery address"}
      </h2>
      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className="fields addressForm"
          autoComplete="off"
        >
          {fields.map((k) => (
            <label key={k} className={k}>
              {addressLabels[k]}
              <input
                aria-invalid={errors && !!addressError(k, draft[k])}
                autoFocus={k === "name"}
                value={draft[k]}
                inputMode={k === "pin" || k === "phone" ? "numeric" : "text"}
                onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
              />
              {errors && addressError(k, draft[k]) && (
                <small className="error">{addressError(k, draft[k])}</small>
              )}
            </label>
          ))}
          <div className="addressActions">
            <button type="button" onClick={() => onEdit(false)}>
              Cancel
            </button>
            <button type="submit" className="primary">
              <Check size={17} />
              Save address
            </button>
          </div>
        </form>
      ) : (
        <>
          {addresses.length > 1 && (
            <select
              aria-label="Saved addresses"
              value={index}
              onChange={(e) => setIndex(+e.target.value)}
            >
              {addresses.map((a, i) => (
                <option key={i} value={i}>
                  {a.name} · {a.pin}
                </option>
              ))}
            </select>
          )}
          <p>
            <strong>{current.name}</strong> · {current.phone}
          </p>
          <p>
            {current.street}, {current.city}, {current.state} – {current.pin}
          </p>
          <div className="links">
            <button onClick={() => open(false)}>Change</button>
            <button onClick={() => open(true)}>+ Add address</button>
          </div>
        </>
      )}
    </section>
  );
}
const methods = ["UPI", "Card", "Net banking", "Cash on delivery"] as const;
type Method = (typeof methods)[number];
function preferredMethod(cod: boolean): Method {
  try {
    const last = localStorage.getItem("lastMethod");
    return (
      methods.find((m) => m === last && (cod || m !== "Cash on delivery")) ??
      "UPI"
    );
  } catch {
    return "UPI";
  }
}
const savedCards = ["Visa •••• 4261", "Mastercard •••• 8032"];
const windows = ["9 am – 12 pm", "12 pm – 4 pm", "4 pm – 8 pm"];
function deliveryDates() {
  const today = Date.now();
  return [5, 6, 7].map((days) =>
    new Date(today + days * 86400000).toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  );
}
const icons = [Smartphone, CreditCard, Landmark, Banknote];
const apps = ["Google Pay", "PhonePe", "Paytm"];
function Picks({
  items,
  choice,
  pick,
}: {
  items: string[];
  choice: string;
  pick: (s: string) => void;
}) {
  return (
    <div className="picks">
      {items.map((item) => (
        <button
          type="button"
          key={item}
          aria-pressed={choice === item}
          onClick={() => pick(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
function Field({
  label,
  value,
  update,
  issue,
  placeholder,
  numeric = false,
  secret = false,
}: {
  label: string;
  value: string;
  update: (s: string) => void;
  issue: string;
  placeholder: string;
  numeric?: boolean;
  secret?: boolean;
}) {
  const [touched, setTouched] = useState(false);
  return (
    <label>
      {label}
      <input
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        inputMode={numeric ? "numeric" : "text"}
        type={secret ? "password" : "text"}
        onChange={(e) => update(e.target.value)}
        onBlur={() => setTouched(true)}
        aria-invalid={!!issue && touched}
      />
      {issue && touched && <small className="error">{issue}</small>}
    </label>
  );
}
export function Checkout() {
  const { bag, bill, complete } = useShop();
  const navigate = useNavigate();
  const [method, choose] = useState<Method>(() => preferredMethod(bill.cod));
  const [savedCard, setSavedCard] = useState("");
  const [dates] = useState(deliveryDates);
  const [day, setDay] = useState(dates[0]);
  const [slot, setSlot] = useState(windows[0]);
  const [editing, setEditing] = useState(false);
  const [app, setApp] = useState("");
  const [upi, setUpi] = useState("");
  const [bank, setBank] = useState("");
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [name, setName] = useState("");
  // Keep the preview visible while the bag clears and the receipt route loads.
  const [pending, setPending] = useState<{
    id: number;
    amount: number;
    cod: boolean;
  } | null>(null);
  const busy = pending !== null;
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Payment clears the bag just before the router displays the receipt.
  if (!bill.count && !busy) return <Navigate to="/bag" replace />;
  const brand = network(number);
  const issues = {
    upi: validUpi(upi) || app ? "" : "Enter a UPI ID like demo@upi.",
    number: Object.values(cards).includes(number)
      ? ""
      : "Use one of the listed demo numbers.",
    expiry: validExpiry(expiry)
      ? ""
      : "Enter a current or future month in MM/YY.",
    cvv: cvv.length === 3 ? "" : "Use three digits.",
    name: name.trim().length >= 2 ? "" : "Enter the name on the card.",
  };
  const valid = {
    UPI: !issues.upi,
    Card:
      !issues.cvv &&
      (!!savedCard || (!issues.number && !issues.expiry && !issues.name)),
    "Net banking": !!bank,
    "Cash on delivery": bill.cod,
  };
  const ready = valid[method] && !busy && !editing;
  function pay() {
    if (!ready || timer.current !== undefined) return;
    setPending({
      id: bag.lines[0].id,
      amount: bill.total,
      cod: method === "Cash on delivery",
    });
    setFailed(false);
    timer.current = window.setTimeout(() => {
      timer.current = undefined;
      if (method === "UPI" && upi.toLowerCase() === "fail@upi") {
        setPending(null);
        setFailed(true);
        return;
      }
      const label =
        method === "Card"
          ? savedCard || brand + " card"
          : method === "UPI" && app
            ? "UPI · " + app
            : method === "Net banking"
              ? method + " · " + bank
              : method;
      try {
        localStorage.setItem("lastMethod", method);
      } catch {
        /* Preferences are optional. */
      }
      complete(label, day + " · " + slot + " IST");
      navigate("/success", { replace: true });
    }, 2100);
  }
  const content: Record<Method, ReactNode> = {
    UPI: (
      <>
        <Picks
          items={apps}
          choice={app}
          pick={(v) => {
            setApp(v);
            setUpi("");
            setFailed(false);
          }}
        />
        <Field
          label="Or enter UPI ID"
          value={upi}
          update={(v) => {
            setUpi(v);
            setApp("");
            setFailed(false);
          }}
          issue={issues.upi}
          placeholder="demo@upi"
        />
      </>
    ),
    Card: (
      <>
        <p>Saved demo cards</p>
        <Picks
          items={[...savedCards, "New card"]}
          choice={savedCard || "New card"}
          pick={(value) => {
            setSavedCard(value === "New card" ? "" : value);
            setCvv("");
          }}
        />
        {savedCard ? (
          <Field
            label="Demo CVV"
            value={cvv}
            update={(v) => setCvv(digits(v, 3))}
            issue={issues.cvv}
            numeric
            secret
            placeholder="123"
          />
        ) : (
          <>
            <p>Pick a test card and use fictional details.</p>
            <Picks
              items={Object.keys(cards)}
              choice={Object.values(cards).includes(number) ? brand : ""}
              pick={(v) => setNumber(cards[v as keyof typeof cards])}
            />
            <Field
              label={"Card number" + (brand ? " · " + brand : "")}
              value={number}
              update={(v) => setNumber(group(digits(v, 16), 4))}
              issue={issues.number}
              numeric
              placeholder={cards.Visa}
            />
            <div className="fields">
              <Field
                label="Expiry"
                value={expiry}
                update={(v) => setExpiry(group(digits(v, 4), 2))}
                issue={issues.expiry}
                numeric
                placeholder="MM/YY"
              />
              <Field
                label="CVV"
                value={cvv}
                update={(v) => setCvv(digits(v, 3))}
                issue={issues.cvv}
                numeric
                secret
                placeholder="123"
              />
            </div>
            <Field
              label="Name on card"
              value={name}
              update={setName}
              issue={issues.name}
              placeholder="Demo Shopper"
            />
          </>
        )}
      </>
    ),
    "Net banking": (
      <>
        <Picks items={banks.slice(0, 4)} choice={bank} pick={setBank} />
        <label>
          All banks
          <select value={bank} onChange={(e) => setBank(e.target.value)}>
            <option value="">Select a bank</option>
            {banks.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
      </>
    ),
    "Cash on delivery": <p>Pay {money(bill.total)} when your order arrives.</p>,
  };
  return (
    <main className="shopping checkout">
      <Heading back="/bag" label="Your bag" title="Checkout" />
      <div className="columns">
        <div className="stack">
          <AddressPanel editing={editing} onEdit={setEditing} />
          <section className="panel slots">
            <h2>
              <CalendarDays size={22} /> Delivery slot
            </h2>
            <label>
              Delivery date
              <select value={day} onChange={(e) => setDay(e.target.value)}>
                {dates.map((date) => (
                  <option key={date}>{date}</option>
                ))}
              </select>
            </label>
            <div role="group" aria-label="Delivery time in IST">
              <Picks items={windows} choice={slot} pick={setSlot} />
            </div>
            <small>All times in IST · No extra charge</small>
          </section>
          <section className="panel payments">
            <h2>Payment method</h2>
            <p>Simulated checkout. Use demo details only.</p>
            {methods.map((m, i) => {
              const Icon = icons[i],
                disabled = m === "Cash on delivery" && !bill.cod;
              return (
                <div className="method" key={m}>
                  <label>
                    <input
                      type="radio"
                      name="method"
                      checked={m === method}
                      disabled={disabled}
                      onChange={() => {
                        choose(m);
                        setFailed(false);
                      }}
                    />
                    <Icon size={20} />
                    {m}
                  </label>
                  {disabled && <p>Available on orders under ₹5,000.</p>}
                  {m === method && <div className="details">{content[m]}</div>}
                </div>
              );
            })}
          </section>
        </div>
        <aside className="panel">
          <div className="miniBag">
            {bag.lines.map((l) => (
              <div key={key(l)}>
                <Print id={l.id} />
                <strong>{product(l.id).name}</strong>
                <span>
                  {l.size} × {l.qty}
                </span>
              </div>
            ))}
          </div>
          <Summary />
          <div className="paybar" data-editing={editing}>
            <details className="mobileSummary" key={String(editing)}>
              <summary>
                {editing
                  ? money(bill.total)
                  : bill.count + (bill.count === 1 ? " print" : " prints")}{" "}
                · View price breakdown
              </summary>
              <Summary />
            </details>
            {failed && !editing && (
              <p role="alert">
                Payment declined. Your bag is safe. Try demo@upi or another
                method.
              </p>
            )}
            <button className="primary wide" disabled={!ready} onClick={pay}>
              <LockKeyhole size={16} />
              {busy
                ? "Processing…"
                : failed
                  ? "Retry payment"
                  : method === "Cash on delivery"
                    ? "Place order"
                    : "Pay"}{" "}
              {money(bill.total)}
            </button>
          </div>
        </aside>
      </div>
      {pending && <PrintPress {...pending} />}
    </main>
  );
}
