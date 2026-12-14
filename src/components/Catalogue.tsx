import { useEffect, useRef, useState } from "react";
import { asset } from "../lib/asset";
import { useCart } from "../lib/cart";
import {
  categoriesOf,
  categoryLine,
  formatPrice,
  listMillimes,
  matches,
  millimes,
  productLabel,
  rayonOf,
  rayons,
  type Product,
} from "../lib/catalogue";
import { whatsappText } from "../lib/site";
import type { useCatalogue } from "../lib/useCatalogue";
import { ArrowIcon, CloseIcon, PlusIcon, SearchIcon } from "./icons";
import Stepper from "./Stepper";

/** What the catalogue is showing. `null` means "no filter". */
export type CatalogueView = { rayon: string | null; category: string | null; query: string };
export const wholeCatalogue: CatalogueView = { rayon: null, category: null, query: "" };

/** Three rows on a wide screen; "Afficher la suite" brings the next batch. */
const PAGE = 12;

function ProductPhoto({ product }: { product: Product }) {
  const photos = product.images?.length ? product.images : product.image ? [product.image] : [];
  const [selected, setSelected] = useState(0);
  const index = selected < photos.length ? selected : 0;
  const label = productLabel(product);
  const step = (delta: number) => setSelected((index + delta + photos.length) % photos.length);

  return (
    <div className="product__photo">
      {photos.length > 0 ? (
        <img src={asset(photos[index])} alt={label} width={320} height={320} loading="lazy" decoding="async" />
      ) : <img className="photo-placeholder" src={asset("logo-ink.svg")} alt="" />}
      {!!product.discountPercent && <span className="product__discount">−{product.discountPercent} %</span>}
      {photos.length > 1 && (
        <div className="product__gallery" role="group" aria-label={`Photos de ${label}`}>
          <button type="button" aria-label={`Photo précédente de ${label}`} onClick={() => step(-1)}>
            <ArrowIcon />
          </button>
          <span aria-live="polite" aria-atomic="true">{index + 1} / {photos.length}</span>
          <button type="button" aria-label={`Photo suivante de ${label}`} onClick={() => step(1)}>
            <ArrowIcon />
          </button>
        </div>
      )}
    </div>
  );
}

function Description({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const long = text.length > 120;
  return (
    <p className="product__description">
      {long && !expanded ? `${text.slice(0, 120).trimEnd()}…` : text}
      {long && (
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Réduire" : "Lire la suite"}
        </button>
      )}
    </p>
  );
}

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
      <ProductPhoto product={product} />
      <div className="product__body">
        <span className="product__cat">{categoryLine(product)}</span>
        <h3 className="product__name">{product.name}</h3>
        {product.size && <span className="product__size">{product.size}</span>}
        {product.description && <Description text={product.description} />}
      </div>
      <div className="product__foot">
        <div className="product__prices">
          {!!product.discountPercent && (
            <del><span className="sr-only">Ancien prix </span>{formatPrice(listMillimes(product))}</del>
          )}
          <span className="product__price serif">{formatPrice(millimes(product))}</span>
        </div>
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

export default function Catalogue({ view, onView, catalogue, mobile }: Props & { catalogue: ReturnType<typeof useCatalogue>; mobile: boolean }) {
  return (
    <section id="catalogue" className="wrap section catalogue">
      <div id={mobile ? "rayons" : undefined} className="section__head section__head--wide">
        <div className="section__titles">
          {mobile ? <h2 className="h2 serif">Le <em>catalogue.</em></h2> : (
            <>
              <span className="eyebrow">Le catalogue</span>
              <h2 className="h2 serif">Composez <em>votre commande.</em></h2>
            </>
          )}
        </div>
        <p className="section__intro">
          {mobile
            ? "Préparez votre liste pour WhatsApp."
            : "Ajoutez ce qu’il vous faut, puis envoyez la liste sur WhatsApp. On confirme la disponibilité et la livraison avec vous."}
        </p>
      </div>

      {catalogue.products ? (
        <Listings view={view} onView={onView} products={catalogue.products} />
      ) : catalogue.status === "error" ? (
        <div className="catalogue__empty" role="alert">
          <p className="catalogue__empty-title serif">Le catalogue est momentanément indisponible.</p>
          <button type="button" className="btn btn--line btn--md" onClick={catalogue.retry}>Réessayer</button>
        </div>
      ) : (
        <p className="catalogue__count" role="status">Chargement du catalogue…</p>
      )}
    </section>
  );
}

function Listings({ view, onView, products }: Props & { products: Product[] }) {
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
    <>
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

      <p className={query || category ? "catalogue__count" : "catalogue__count catalogue__count--in-tabs"} role="status">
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
            {query ? <>Rien pour <em>« {query} »</em>{rayon ? " dans ce rayon." : "."}</> : "Aucun produit pour le moment."}
          </p>
          <p className="catalogue__empty-text">
            {query ? "Essayez un autre mot ou écrivez-nous pour vérifier la disponibilité en boutique." : "Écrivez-nous pour connaître les produits disponibles en boutique."}
          </p>
          <div className="catalogue__empty-actions">
            {rayon && (
              <button type="button" className="btn btn--line btn--md" onClick={() => onView({ ...wholeCatalogue, query: view.query })}>
                Chercher dans tout le catalogue
              </button>
            )}
            <a
              className="link-underline"
              href={whatsappText(query
                ? `Bonjour ! Je cherche « ${query} ». Est-ce que vous l’avez ?`
                : "Bonjour ! Quels produits sont disponibles en boutique ?")}
            >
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
    </>
  );
}
