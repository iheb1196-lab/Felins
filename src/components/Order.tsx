import { useEffect, useRef, useState, type MouseEvent } from "react";
import { asset } from "../lib/asset";
import { articles, useCart } from "../lib/cart";
import { formatPrice, millimes, productLabel } from "../lib/catalogue";
import { ArrowIcon, ChatIcon, CloseIcon } from "./icons";
import Stepper from "./Stepper";

/**
 * The order in progress: a bar pinned to the bottom of the screen as soon as something is in it,
 * and the panel it opens, which ends on "Envoyer la commande sur WhatsApp".
 * Must be rendered right after `.page` (the footer makes room for the bar through that sibling link).
 */
export default function Order() {
  const cart = useCart();
  const [open, setOpen] = useState(false);
  // The link that was last sent: any change to the order makes it a new, unsent one.
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const sent = sentUrl === cart.whatsappUrl;
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  // For controls that vanish once used (a removed line, "Vider la commande"): park the focus on the close button.
  const keepFocus = () => closeButton.current?.focus();

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  // A click on the dimmed page around the panel lands on the <dialog> itself.
  const closeOnBackdrop = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) setOpen(false);
  };

  return (
    <>
      {cart.count > 0 && (
        <div className="orderbar">
          <button
            type="button"
            className="orderbar__btn"
            aria-haspopup="dialog"
            aria-label={`Voir ma commande : ${articles(cart.count)}, ${formatPrice(cart.total)}`}
            onClick={() => setOpen(true)}
          >
            {/* keyed so the badge pops again each time the count changes */}
            <span key={cart.count} className="orderbar__count">
              {cart.count}
            </span>
            <span className="orderbar__label">Ma commande</span>
            <span className="orderbar__total serif">{formatPrice(cart.total)}</span>
            <span className="orderbar__go">
              <span>Voir</span>
              <ArrowIcon size={15} />
            </span>
          </button>
        </div>
      )}

      <p className="sr-only" role="status">
        {cart.count > 0 ? `${articles(cart.count)} dans la commande, ${formatPrice(cart.total)}.` : ""}
      </p>

      <dialog ref={dialog} className="order" aria-labelledby="order-title" onClose={() => setOpen(false)} onClick={closeOnBackdrop}>
        <div className="order__panel">
          <header className="order__head">
            <div className="order__titles">
              <span className="eyebrow">{cart.count > 0 ? articles(cart.count) : "Aucun article"}</span>
              <h2 id="order-title" className="order__title serif">
                Votre <em>commande</em>
              </h2>
            </div>
            <button type="button" className="icon-btn" aria-label="Fermer" ref={closeButton} onClick={() => setOpen(false)}>
              <CloseIcon />
            </button>
          </header>

          {cart.lines.length === 0 ? (
            <div className="order__empty">
              <p className="order__empty-title serif">Rien pour l’instant.</p>
              <p className="order__note">Ajoutez des produits depuis le catalogue : ils s’afficheront ici.</p>
              <div className="order__empty-actions">
                {cart.canUndo && (
                  <button
                    type="button"
                    className="btn btn--line btn--md"
                    onClick={() => {
                      cart.undoClear();
                      keepFocus();
                    }}
                  >
                    Rétablir ma commande
                  </button>
                )}
                <a className="link-underline" href="#catalogue" onClick={() => setOpen(false)}>
                  Parcourir le catalogue
                </a>
              </div>
            </div>
          ) : (
            <>
              <ul className="order__list">
                {cart.lines.map(({ product, qty, total }) => (
                  <li key={product.id} className="line">
                    <div className="line__photo">
                      <img className={product.image ? undefined : "photo-placeholder"} src={asset(product.image || "logo-ink.svg")} alt="" width={72} height={72} />
                    </div>
                    <div className="line__body">
                      <span className="line__name">{product.name}</span>
                      <span className="line__meta">
                        {[product.size, formatPrice(millimes(product))].filter(Boolean).join(" · ")}
                        {!!product.discountPercent && <strong> (−{product.discountPercent} %)</strong>}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="icon-btn icon-btn--sm line__remove"
                      aria-label={`Retirer ${productLabel(product)} de la commande`}
                      onClick={() => {
                        cart.setQty(product.id, 0);
                        keepFocus();
                      }}
                    >
                      <CloseIcon size={16} />
                    </button>
                    <div className="line__controls">
                      <Stepper
                        variant="line"
                        label={productLabel(product)}
                        qty={qty}
                        onChange={(next) => {
                          cart.setQty(product.id, next);
                          if (next === 0) keepFocus();
                        }}
                      />
                      <span className="line__total serif">{formatPrice(total)}</span>
                    </div>
                  </li>
                ))}
              </ul>

              <footer className="order__foot">
                <div className="order__total">
                  <span className="order__total-label">Total</span>
                  <span className="order__total-value serif">{formatPrice(cart.total)}</span>
                </div>
                <p className={`order__note${sent ? " order__note--sent" : ""}`} role="status">
                  {sent
                    ? "WhatsApp s’est ouvert avec votre liste : il ne reste qu’à appuyer sur Envoyer. Une fois le message parti, vous pouvez vider la commande."
                    : "WhatsApp s’ouvre avec votre liste déjà écrite : il ne reste qu’à l’envoyer. On confirme ensuite la disponibilité et la livraison avec vous."}
                </p>
                <a
                  className="btn btn--ink btn--lg order__send"
                  href={cart.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setSentUrl(cart.whatsappUrl)}
                >
                  <ChatIcon />
                  <span>{sent ? "Rouvrir WhatsApp" : "Envoyer la commande sur WhatsApp"}</span>
                </a>
                <button
                  type="button"
                  className="order__clear"
                  onClick={() => {
                    cart.clear();
                    keepFocus();
                  }}
                >
                  Vider la commande
                </button>
              </footer>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
