import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { formatPrice, millimes, productLabel, staticProducts, type Product } from "./catalogue";
import { site, whatsappText } from "./site";

type Item = { id: string; qty: number };
export type Line = { product: Product; qty: number; total: number };

const STORAGE_KEY = "fc-order";
const MAX_QTY = 99;

/** Product IDs can only be checked once the live catalogue arrives. */
function readStored(): Item[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    const seen = new Set<string>();
    return raw.flatMap((entry: unknown) => {
      const { id, qty } = (entry ?? {}) as Partial<Item>;
      if (typeof id !== "string" || seen.has(id)) return [];
      if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1) return [];
      seen.add(id);
      return [{ id, qty: Math.min(qty, MAX_QTY) }];
    });
  } catch {
    return [];
  }
}

type Cart = {
  lines: Line[];
  /** Number of articles, quantities included. */
  count: number;
  /** In millimes. */
  total: number;
  qtyOf: (id: string) => number;
  /** Sets a product's quantity; 0 removes it. */
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  /** Brings back what the last `clear` removed. */
  undoClear: () => void;
  canUndo: boolean;
  /** WhatsApp link with the whole order written out. */
  whatsappUrl: string;
};

const CartContext = createContext<Cart | null>(null);

export function CartProvider({ products, children }: { products: Product[] | null; children: ReactNode }) {
  const [items, setItems] = useState<Item[]>(readStored);
  const [cleared, setCleared] = useState<Item[] | null>(null);
  const productById = useMemo(() => new Map(products?.map((p) => [p.id, p])), [products]);

  useEffect(() => {
    if (!products) return;
    // The static catalogue may lack newer products. Only prune IDs on a successful live read.
    const stored = products === staticProducts ? items : items.filter(({ id }) => productById.has(id));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      /* private mode: the order just won't survive a reload */
    }
  }, [items, products, productById]);

  const cart = useMemo<Cart>(() => {
    const lines = items.flatMap(({ id, qty }) => {
      const product = productById.get(id);
      return product ? [{ product, qty, total: millimes(product) * qty }] : [];
    });
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const total = lines.reduce((n, l) => n + l.total, 0);
    const quantities = new Map(items.map((i) => [i.id, i.qty]));

    return {
      lines,
      count,
      total,
      qtyOf: (id) => quantities.get(id) ?? 0,
      setQty: (id, qty) => {
        const next = Math.max(0, Math.min(MAX_QTY, Math.round(qty)));
        setCleared(null);
        setItems((current) => {
          if (next === 0) return current.filter((i) => i.id !== id);
          if (current.some((i) => i.id === id)) return current.map((i) => (i.id === id ? { id, qty: next } : i));
          return [...current, { id, qty: next }];
        });
      },
      clear: () => {
        setCleared(items);
        setItems([]);
      },
      undoClear: () => {
        if (cleared) setItems(cleared);
        setCleared(null);
      },
      canUndo: cleared !== null && cleared.some(({ id }) => productById.has(id)),
      whatsappUrl: whatsappText(orderMessage(lines, count, total)),
    };
  }, [items, cleared, productById]);

  return <CartContext.Provider value={cart}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used inside <CartProvider>");
  return cart;
}

export const articles = (count: number) => `${count} article${count > 1 ? "s" : ""}`;

/** The message that opens in the WhatsApp conversation. */
function orderMessage(lines: Line[], count: number, total: number) {
  return [
    `Bonjour ${site.name} ! Je souhaite passer cette commande :`,
    "",
    ...lines.map((l) => `• ${l.qty} × ${productLabel(l.product)} — ${formatPrice(l.total)}`),
    "",
    `Total : ${formatPrice(total)} (${articles(count)})`,
  ].join("\n");
}
