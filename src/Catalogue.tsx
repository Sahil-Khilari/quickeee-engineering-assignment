import { useEffect, useState } from "react";
import { Heart, Plus, Search, ArrowDownUp, Check } from "lucide-react";
import { Print } from "./Print";
import { products, sizes, price, money, type Product, type Size } from "./shop";
import { useShop } from "./store";
import styles from "./Catalogue.module.css";

const collections = [
  "All prints",
  "Abstract",
  "Travel",
  "Typography",
  "Botanical",
];
function Banner() {
  return (
    <section className={styles.banner}>
      <div>
        <span className="eyebrow">Independent art prints</span>
        <h1>
          Find your print<span>.</span>
        </h1>
        <p>Small-batch art for walls with personality.</p>
      </div>
      <svg viewBox="0 0 640 248" preserveAspectRatio="none" aria-hidden="true">
        <circle cx="384" cy="132" r="110" fill="#fb4b22" />
        <path fill="#eea52a" d="M0 248Q126 220 209 161T390 169T640 77V248Z" />
        <path fill="#244938" d="M70 248Q245 143 358 175T640 87V248" />
        <path fill="#191e1d" d="M150 248Q286 163 388 204T640 129V248" />
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            fill="none"
            stroke="#ffedc9"
            strokeWidth="2"
            d={`M${200 + i * 14} 262 Q300 ${165 + i * 11} 410 ${214 + i * 7} T660 ${150 + i * 12}`}
          />
        ))}
        <path
          fill="#191e1d"
          d="M157 58Q190 57 208 73Q218 54 255 41Q220 66 211 87Q187 67 157 58M243 102Q262 101 277 110Q284 96 308 90Q287 104 279 120Z"
        />
      </svg>
    </section>
  );
}
function Card({
  p,
  saved,
  toggle,
}: {
  p: Product;
  saved: boolean;
  toggle: () => void;
}) {
  const { dispatch, notify } = useShop();
  const [size, setSize] = useState<Size>("A4");
  const { mrp, sale, discount } = price(p, size);
  return (
    <article className={styles.card}>
      <div
        className={styles.wall}
        style={{
          backgroundColor: ["#e4ded5", "#d6dadd", "#e8dfcd", "#dedfd6"][
            p.id % 4
          ],
        }}
      >
        <Print id={p.id} />
        <button
          className={styles.like}
          aria-label={"Save " + p.name}
          aria-pressed={saved}
          onClick={toggle}
        >
          <Heart size={18} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <small className="eyebrow">{p.brand}</small>
      <h2>{p.name}</h2>
      <div className="prices">
        <strong>{money(sale)}</strong>
        <s>{money(mrp)}</s>
        <b>{discount}% off</b>
      </div>
      <div className={styles.actions}>
        <div role="group" aria-label={p.name + " size"}>
          {sizes.map((s) => (
            <button
              key={s}
              aria-pressed={size === s}
              onClick={() => setSize(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <button
          className="primary"
          onClick={() => {
            dispatch({ type: "add", line: { id: p.id, size, qty: 1 } });
            notify(p.name + " · " + size + " added to bag");
          }}
        >
          <Plus size={16} /> Add<span> to bag</span>
        </button>
      </div>
    </article>
  );
}
function savedIds(): number[] {
  try {
    const ids = JSON.parse(localStorage.getItem("saved") || "[]");
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}
export function Catalogue() {
  const [filter, setFilter] = useState(collections[0]);
  const [sort, setSort] = useState("Featured");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState(savedIds);
  const [only, setOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 250);
    return () => clearTimeout(t);
  }, []);
  function toggle(id: number) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem("saved", JSON.stringify(next));
    } catch {
      /* Session only */
    }
  }
  const list = products.filter(
    (p) =>
      (filter === collections[0] || p.category === filter) &&
      (!only || saved.includes(p.id)) &&
      [p.name, p.brand, p.category]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  if (sort === "discount")
    list.sort((a, b) => price(b, "A4").discount - price(a, "A4").discount);
  return (
    <main className={styles.catalogue}>
      <Banner />
      <div className={styles.tools}>
        <div className={styles.filters}>
          {collections.map((c) => (
            <button
              key={c}
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className={styles.controls}>
          <label>
            <Search size={17} />
            <input
              type="search"
              aria-label="Search prints"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button
            aria-label="Saved prints"
            aria-pressed={only}
            onClick={() => setOnly(!only)}
          >
            {only ? <Check size={16} /> : <Heart size={16} />}{" "}
            {saved.length || ""}
          </button>
          <label>
            <ArrowDownUp size={16} />
            <select
              aria-label="Sort prints"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option>Featured</option>
              <option value="low">Price ↑</option>
              <option value="high">Price ↓</option>
              <option value="discount">Discount</option>
            </select>
          </label>
        </div>
      </div>
      {loading ? (
        <div className={styles.grid} role="status" aria-label="Loading prints">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={styles.wall} />
          ))}
        </div>
      ) : list.length ? (
        <div className={styles.grid}>
          {list.map((p) => (
            <Card
              key={p.id}
              p={p}
              saved={saved.includes(p.id)}
              toggle={() => toggle(p.id)}
            />
          ))}
        </div>
      ) : (
        <section className="empty">
          <h2>
            {only && !saved.length
              ? "No saved prints yet"
              : "No matching prints"}
          </h2>
          <p>
            {only && !saved.length
              ? "Tap a heart on any print to save it here."
              : "Try a different collection or search term."}
          </p>
          <button
            className="primary"
            onClick={() => {
              setQuery("");
              setOnly(false);
              setFilter(collections[0]);
            }}
          >
            Show all prints
          </button>
        </section>
      )}
    </main>
  );
}
