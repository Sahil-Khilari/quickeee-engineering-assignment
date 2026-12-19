import { useEffect, useRef } from "react";
import { Asterisk } from "lucide-react";
import { Print } from "./Print";
import { money } from "./shop";
import "./press.css";

type Props = { id: number; amount: number; cod: boolean };

export function PrintPress({ id, amount, cod }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const press = dialog.current!;
    press.showModal();
    return () => press.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="processing"
      aria-labelledby="pressTitle"
      aria-describedby="pressAmount"
      onCancel={(event) => event.preventDefault()}
    >
      <div className="press" aria-hidden="true">
        <div className="paperTray" />
        <div className="machine">
          <div className="pressBrand">
            <Asterisk size={24} strokeWidth={4} />
            offprint
          </div>
          <div className="inkDots">
            <i />
            <i />
            <i />
          </div>
          <div className="roller" />
        </div>
        <div className="paperSlot">
          <div className="paperSheet">
            <Print id={id} decorative />
          </div>
        </div>
      </div>
      <h2 id="pressTitle">
        {cod ? "Placing your order…" : "Processing payment…"}
      </h2>
      <p id="pressAmount">
        {money(amount)} · {cod ? "Cash on delivery" : "Demo payment"}
      </p>
    </dialog>
  );
}
