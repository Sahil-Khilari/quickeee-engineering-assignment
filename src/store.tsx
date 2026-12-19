import {
  createContext,
  useContext,
  useState,
  useReducer,
  useEffect,
  useRef,
  type ReactNode,
  type Dispatch,
} from "react";
import {
  totals,
  reducer,
  restore,
  type Action,
  type Bag,
  type Line,
} from "./shop";
export type Order = {
  delivery?: string;
  id: string;
  lines: Line[];
  amount: number;
  method: string;
  time: number;
};
type Store = {
  saved: number[];
  savePrint: (id: number, save: boolean) => void;
  bag: Bag;
  bill: ReturnType<typeof totals>;
  dispatch: Dispatch<Action>;
  notify: (text: string, undo?: () => void) => void;
  order: Order | null;
  complete: (method: string, delivery: string) => void;
};
const Context = createContext<Store>(null!);
export const useShop = () => useContext(Context);
function readBag() {
  try {
    return restore(localStorage.getItem("prints"));
  } catch {
    return restore(null);
  }
}
function lastOrder() {
  try {
    const o = JSON.parse(sessionStorage.getItem("receipt") || "null");
    if (
      o?.id &&
      Array.isArray(o.lines) &&
      o.lines.length > 0 &&
      typeof o.amount === "number" &&
      restore(JSON.stringify(o)).lines.length === o.lines.length
    )
      return o as Order;
  } catch {
    /* Storage is optional. */
  }
  return null;
}
export function StoreProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<number[]>(() => {
    try {
      const ids = JSON.parse(localStorage.getItem("saved") || "[]");
      return Array.isArray(ids) ? ids.filter(Number.isInteger) : [];
    } catch {
      return [];
    }
  });
  function savePrint(id: number, save: boolean) {
    setSaved((ids) =>
      save ? Array.from(new Set([...ids, id])) : ids.filter((x) => x !== id),
    );
  }
  useEffect(() => {
    try {
      localStorage.setItem("saved", JSON.stringify(saved));
    } catch {
      /* Keep the wishlist in memory. */
    }
  }, [saved]);
  const [bag, dispatch] = useReducer(reducer, null, readBag);
  const [order, setOrder] = useState(lastOrder);
  const [notice, setNotice] = useState<{ text: string; undo?: () => void }>();
  const bill = totals(bag);
  const last = useRef(bag);
  function notify(text: string, undo?: () => void) {
    setNotice({ text, undo });
  }
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(undefined), 4000);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (
      last.current.code &&
      !bag.code &&
      last.current.lines !== bag.lines &&
      bag.lines.length
    )
      setNotice((current) =>
        current?.undo
          ? { ...current, text: current.text + ". Offer removed." }
          : { text: "Offer removed. Minimum spend no longer met." },
      );
    last.current = bag;
    try {
      localStorage.setItem("prints", JSON.stringify(bag));
    } catch {
      notify("Storage unavailable. Bag saved for this visit only.");
    }
  }, [bag]);
  function complete(method: string, delivery: string) {
    const time = Date.now();
    const snapshot = {
      id: "OP-" + time.toString(36).toUpperCase(),
      time,
      method,
      amount: bill.total,
      delivery,
      lines: bag.lines,
    };
    setOrder(snapshot);
    try {
      sessionStorage.setItem("receipt", JSON.stringify(snapshot));
    } catch {
      /* Keep this receipt in memory. */
    }
    dispatch({ type: "clear" });
  }
  return (
    <Context.Provider
      value={{ saved, savePrint, bag, bill, dispatch, notify, order, complete }}
    >
      {children}
      <div role="status" aria-live="polite">
        {notice && (
          <div className="toast">
            {notice.text}
            {notice.undo && (
              <button
                onClick={() => {
                  notice.undo?.();
                  setNotice(undefined);
                }}
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </Context.Provider>
  );
}
