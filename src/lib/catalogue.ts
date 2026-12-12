import data from "../data/products.json";

/** The catalogue lives in src/data/products.json, written by scripts/import-catalogue.py from the Excel files. */
export type Rayon = { id: string; label: string; animal: string };
export type Category = { id: string; rayon: string; label: string };
export type Product = {
  id: string;
  category: string;
  brand: string | null;
  name: string;
  size: string | null;
  /** In dinars, e.g. 62.5 */
  price: number;
  /** Path inside /public; null when the spreadsheet row has no photo. */
  image: string | null;
};

export const rayons: Rayon[] = data.rayons;
export const categories: Category[] = data.categories;
export const products: Product[] = data.products;

const rayonById = new Map(rayons.map((r) => [r.id, r]));
const categoryById = new Map(categories.map((c) => [c.id, c]));
export const productById = new Map(products.map((p) => [p.id, p]));

export const categoriesOf = (rayonId: string) => categories.filter((c) => c.rayon === rayonId);
export const rayonOf = (p: Product) => categoryById.get(p.category)!.rayon;

/** "Chat · Croquettes" */
export function categoryLine(p: Product) {
  const category = categoryById.get(p.category)!;
  return `${rayonById.get(category.rayon)!.animal} · ${category.label}`;
}

/** "Josi chaton 1,9 kg": the name as it goes into the order. */
export const productLabel = (p: Product) => (p.size ? `${p.name} ${p.size}` : p.name);

/** Prices are added up in millimes (1 DT = 1000) so that 4,950 + 3,300 stays exact. */
export const millimes = (p: Product) => Math.round(p.price * 1000);

const whole = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const withMillimes = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

/** 39000 → "39 DT", 62500 → "62,500 DT" */
export function formatPrice(amount: number) {
  const value = (amount % 1000 === 0 ? whole : withMillimes).format(amount / 1000);
  return `${value} ${data.currency}`;
}

/** Lower-case, accent-free text for forgiving search: "Pâtée" matches "patee". */
export const fold = (text: string) =>
  text
    .toLowerCase()
    .replace(/œ/g, "oe")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const haystacks = new Map(
  products.map((p) => [p.id, fold(`${p.name} ${p.brand ?? ""} ${p.size ?? ""} ${categoryLine(p)}`)]),
);

/** Every word of the query has to appear somewhere in the product. */
export function matches(p: Product, query: string) {
  const haystack = haystacks.get(p.id)!;
  return fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}
