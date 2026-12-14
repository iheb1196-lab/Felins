import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { asset } from "../lib/asset";
import { site } from "../lib/site";
import { ChatIcon } from "./icons";

export default function SiteHeader({ onPick }: { onPick?: (rayon: string | null) => void }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const aisle = onPick ? "#catalogue" : "#rayons";

  return (
    <>
      <div className="topbar">
        <div className="wrap topbar__inner">
          <span>Livraison en 24 h dans le Grand Tunis</span>
          <span className="dot dot--sm" aria-hidden="true" />
          <span>Conseil nutrition gratuit sur WhatsApp</span>
        </div>
      </div>

      <header className="header" onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}>
        <div className="wrap header__inner">
          <a href="#accueil" className="brand" aria-label="Félins & Croquettes, retour à l’accueil" onClick={() => setOpen(false)}>
            <img src={asset("logo-ink.svg")} alt="" width={54} height={48} className="brand__logo" />
            <span className="brand__text">
              <span className="brand__name serif">FÉLINS &amp; CROQUETTES</span>
              <span className="brand__tag">PET SHOP</span>
            </span>
          </a>
          {onPick && (
            <button ref={toggle} className="nav-toggle" type="button" aria-expanded={open} aria-label="Menu"
              aria-controls="site-nav" onClick={() => setOpen(!open)}>
              <span>Menu</span> {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
            </button>
          )}
          <nav id="site-nav" aria-label="Navigation principale" className="nav" hidden={!!onPick && !open}
            onClick={() => setOpen(false)}>
            <a className="nav__link" href={aisle} onClick={() => onPick?.("chats")}>Chats</a>
            <a className="nav__link" href={aisle} onClick={() => onPick?.("chiens")}>Chiens</a>
            <a className="nav__link" href="#catalogue" onClick={() => onPick?.(null)}>Catalogue</a>
            <a className="nav__link" href="#conseil">Conseil nutrition</a>
            {onPick && <a className="nav__link" href="#etiquette">Lire une étiquette</a>}
            {onPick && <a className="nav__link" href="#questions">Vos questions</a>}
            <a className="nav__link" href="#boutique">La boutique</a>
            {onPick && <a className="nav__link" href={site.whatsapp}>Nous écrire</a>}
          </nav>
          <a className="btn btn--line" href={site.whatsapp} aria-label="Nous écrire sur WhatsApp">
            <ChatIcon size={17} />
            <span>Nous écrire</span>
          </a>
        </div>
      </header>
    </>
  );
}
