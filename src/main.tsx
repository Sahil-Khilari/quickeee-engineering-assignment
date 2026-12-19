import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import {
  HashRouter,
  Link,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";
import { ShoppingBag, Asterisk, Truck } from "lucide-react";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import { Catalogue } from "./Catalogue";
import { Bag, Coupons } from "./Bag";
import { Checkout } from "./Checkout";
import { Success } from "./Success";
import { StoreProvider, useShop } from "./store";
function App() {
  const { bill } = useShop();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Offprint • " + (pathname.slice(1) || "Art prints");
    document.getElementById("content")?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content")?.focus();
        }}
      >
        Skip to content
      </a>
      <header>
        <nav>
          <Link className="logo" to="/">
            <Asterisk size={42} strokeWidth={4} />
            offprint
          </Link>
          <span className="shipping">
            <Truck size={18} />
            Free delivery above ₹999
          </span>
          <Link className="bagLink" to="/bag">
            <ShoppingBag size={19} />
            Bag <b>{bill.count}</b>
          </Link>
        </nav>
      </header>
      <div id="content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Catalogue />} />
          <Route path="/bag" element={<Bag />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/success" element={<Success />} />
          <Route
            path="/coupons"
            element={bill.count ? <Coupons /> : <Navigate to="/bag" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <footer>By Sahil Khilari</footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <StoreProvider>
      <App />
    </StoreProvider>
  </HashRouter>,
);
