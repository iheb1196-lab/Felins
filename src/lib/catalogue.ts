import data from "../data/products.json";

/** The spreadsheet import supplies the category list and initial catalogue. */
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
  discountPercent?: number;
  description?: string;
  /** Asset paths relative to the site root. The first photo is also used in the order. */
  image: string | null;
  images?: string[];
};

export const rayons: Rayon[] = data.rayons;
export const categories: Category[] = data.categories;
export const staticProducts: Product[] = data.products;

const rayonById = new Map(rayons.map((r) => [r.id, r]));
const categoryById = new Map(categories.map((c) => [c.id, c]));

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
export const listMillimes = (p: Pick<Product, "price">) => Math.round(p.price * 1000);
export const millimes = (p: Pick<Product, "price" | "discountPercent">) =>
  Math.max(1, Math.round((listMillimes(p) * (100 - (p.discountPercent ?? 0))) / 100));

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

/** Every word of the query has to appear somewhere in the product. */
export function matches(p: Product, query: string) {
  const haystack = fold([p.name, p.brand, p.size, categoryLine(p), p.description].join(" "));
  return fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}
