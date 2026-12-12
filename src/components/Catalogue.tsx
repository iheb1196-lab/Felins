import { useEffect, useRef, useState } from "react";
import { asset } from "../lib/asset";
import { useCart } from "../lib/cart";
import {
  categoriesOf,
  categoryLine,
  formatPrice,
  matches,
  millimes,
  productLabel,
  products,
  rayonOf,
  rayons,
  type Product,
} from "../lib/catalogue";
import { whatsappText } from "../lib/site";
import { CloseIcon, PlusIcon, SearchIcon } from "./icons";
import Stepper from "./Stepper";

/** What the catalogue is showing. `null` means "no filter". */
export type CatalogueView = { rayon: string | null; category: string | null; query: string };
export const wholeCatalogue: CatalogueView = { rayon: null, category: null, query: "" };

/** Three rows on a wide screen; "Afficher la suite" brings the next batch. */
const PAGE = 12;

function ProductCard({ product }: { product: Product }) {
  const { qtyOf, setQty } = useCart();
  const qty = qtyOf(product.id);
  const inOrder = qty > 0;
  const label = productLabel(product);

  // "Ajouter" and the stepper replace each other: keep keyboard focus on whichever takes over.
  const addRef = useRef<HTMLButtonElement>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    (inOrder ? plusRef : addRef).current?.focus();
  }, [inOrder]);

  const change = (next: number) => {
    if (next > 0 !== inOrder) refocus.current = true;
    setQty(product.id, next);
  };

  return (
    <article className={`product${inOrder ? " is-in" : ""}`}>
      <div className="product__photo">
        {product.image && <img src={asset(product.image)} alt="" width={320} height={320} loading="lazy" decoding="async" />}
      </div>
      <div className="product__body">
        <span className="product__cat">{categoryLine(product)}</span>
        <h3 className="product__name">{product.name}</h3>
        {product.size && <span className="product__size">{product.size}</span>}
      </div>
      <div className="product__foot">
        <span className="product__price serif">{formatPrice(millimes(product))}</span>
        {inOrder ? (
          <Stepper label={label} qty={qty} onChange={change} plusRef={plusRef} />
        ) : (
          <button type="button" className="add" ref={addRef} aria-label={`Ajouter ${label} à la commande`} onClick={() => change(1)}>
            <span>Ajouter</span>
            <PlusIcon />
          </button>
        )}
      </div>
    </article>
  );
}

type Props = { view: CatalogueView; onView: (view: CatalogueView) => void };

export default function Catalogue({ view, onView }: Props) {
  const { rayon, category } = view;
  const query = view.query.trim();

  const inScope = products.filter((p) => (!rayon || rayonOf(p) === rayon) && (!category || p.category === category));
  const found = query ? inScope.filter((p) => matches(p, query)) : inScope;

  // The batch count belongs to one view: any new filter or search starts again from the first batch.
  const viewKey = `${rayon}|${category}|${query}`;
  const [page, setPage] = useState({ key: viewKey, shown: PAGE });
  const shown = page.key === viewKey ? page.shown : PAGE;
  const visible = found.slice(0, shown);
  const rest = found.length - visible.length;

  const tabs = [{ id: null as string | null, label: "Tout", count: products.length }].concat(
    rayons.map((r) => ({ id: r.id, label: r.label, count: products.filter((p) => rayonOf(p) === r.id).length })),
  );

  return (
    <section id="catalogue" className="wrap section catalogue">
      <div className="section__head section__head--wide">
        <div className="section__titles">
          <span className="eyebrow">Le catalogue</span>
          <h2 className="h2 serif">
            Composez <em>votre commande.</em>
          </h2>
        </div>
        <p className="section__intro">
          Ajoutez ce qu’il vous faut, puis envoyez la liste sur WhatsApp. On confirme la disponibilité et la
          livraison avec vous.
        </p>
      </div>

      <div className="filters">
        <div className="filters__row">
          <div className="tabs" role="group" aria-label="Rayon">
            {tabs.map((t) => (
              <button
                key={t.label}
                type="button"
                className={`tabs__tab serif${rayon === t.id ? " is-on" : ""}`}
                aria-pressed={rayon === t.id}
                onClick={() => onView({ ...view, rayon: t.id, category: null })}
              >
                <span className="tabs__label">{t.label}</span>
                <span className="tabs__count">{t.count}</span>
              </button>
            ))}
          </div>
          <div className="search">
            <SearchIcon />
            <input
              type="search"
              className="search__input"
              placeholder="Un produit, une marque…"
              aria-label="Rechercher dans le catalogue"
              autoComplete="off"
              enterKeyHint="search"
              value={view.query}
              onChange={(e) => onView({ ...view, query: e.target.value })}
            />
            {view.query && (
              <button type="button" className="search__clear" aria-label="Effacer la recherche" onClick={() => onView({ ...view, query: "" })}>
                <CloseIcon size={16} />
              </button>
            )}
          </div>
        </div>
        {rayon && (
          <div className="chips" role="group" aria-label="Catégorie">
            <button
              type="button"
              className={`chip${category === null ? " is-on" : ""}`}
              aria-pressed={category === null}
              onClick={() => onView({ ...view, category: null })}
            >
              Tout le rayon
            </button>
            {categoriesOf(rayon).map((c) => (
              <button
                key={c.id}
                type="button"
                className={`chip${category === c.id ? " is-on" : ""}`}
                aria-pressed={category === c.id}
                onClick={() => onView({ ...view, category: c.id })}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="catalogue__count" role="status">
        {found.length === 0 ? "Aucun produit" : `${found.length} produit${found.length > 1 ? "s" : ""}`}
        {query && ` pour « ${query} »`}
      </p>

      {found.length > 0 ? (
        <div className="products">
          {visible.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="catalogue__empty">
          <p className="catalogue__empty-title serif">
            Rien pour <em>« {query} »</em>
            {rayon ? " dans ce rayon." : "."}
          </p>
          <p className="catalogue__empty-text">
            Essayez un autre mot, ou écrivez-nous : on vous dit tout de suite si on l’a en boutique.
          </p>
          <div className="catalogue__empty-actions">
            {rayon && (
              <button type="button" className="btn btn--line btn--md" onClick={() => onView({ ...wholeCatalogue, query: view.query })}>
                Chercher dans tout le catalogue
              </button>
            )}
            <a className="link-underline" href={whatsappText(`Bonjour ! Je cherche « ${query} ». Est-ce que vous l’avez ?`)}>
              Demander sur WhatsApp
            </a>
          </div>
        </div>
      )}

      {rest > 0 && (
        <div className="catalogue__more">
          <span className="catalogue__progress">
            {visible.length} sur {found.length}
          </span>
          <button type="button" className="btn btn--line btn--md" onClick={() => setPage({ key: viewKey, shown: shown + PAGE })}>
            Afficher la suite
          </button>
        </div>
      )}
    </section>
  );
}
