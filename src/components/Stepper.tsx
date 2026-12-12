import type { Ref } from "react";
import { MinusIcon, PlusIcon } from "./icons";

type Props = {
  /** What is being counted, for screen readers: "Josi chaton 1,9 kg". */
  label: string;
  qty: number;
  onChange: (qty: number) => void;
  variant?: "ink" | "line";
  plusRef?: Ref<HTMLButtonElement>;
};

/** − 2 + : the quantity of one product in the order. Going below 1 removes the product. */
export default function Stepper({ label, qty, onChange, variant = "ink", plusRef }: Props) {
  return (
    <div className={`stepper stepper--${variant}`} role="group" aria-label={`Quantité : ${label}`}>
      <button
        type="button"
        className="stepper__btn"
        aria-label={qty > 1 ? "Retirer un exemplaire" : "Retirer de la commande"}
        onClick={() => onChange(qty - 1)}
      >
        <MinusIcon />
      </button>
      <span className="stepper__qty">{qty}</span>
      <button
        type="button"
        className="stepper__btn"
        aria-label="Ajouter un exemplaire"
        ref={plusRef}
        onClick={() => onChange(qty + 1)}
      >
        <PlusIcon />
      </button>
    </div>
  );
}
