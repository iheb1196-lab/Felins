import { asset } from "../lib/asset";
import { site } from "../lib/site";
import { ChatIcon } from "./icons";

export default function SiteHeader() {
  return (
    <>
      <div className="topbar">
        <div className="wrap topbar__inner">
          <span>Livraison en 24 h dans le Grand Tunis</span>
          <span className="dot dot--sm" aria-hidden="true" />
          <span>Conseil nutrition gratuit sur WhatsApp</span>
        </div>
      </div>

      <header className="header">
        <div className="wrap header__inner">
          <a href="#accueil" className="brand" aria-label="Félins & Croquettes, retour à l’accueil">
            <img src={asset("logo-ink.svg")} alt="" width={54} height={48} className="brand__logo" />
            <span className="brand__text">
              <span className="brand__name serif">FÉLINS &amp; CROQUETTES</span>
              <span className="brand__tag">PET SHOP</span>
            </span>
          </a>
          <nav aria-label="Navigation principale" className="nav">
            <a className="nav__link" href="#rayons">Chats</a>
            <a className="nav__link" href="#rayons">Chiens</a>
            <a className="nav__link" href="#catalogue">Catalogue</a>
            <a className="nav__link" href="#conseil">Conseil nutrition</a>
            <a className="nav__link" href="#boutique">La boutique</a>
          </nav>
          <a className="btn btn--line" href={site.whatsapp}>
            <ChatIcon size={17} />
            <span>Nous écrire</span>
          </a>
        </div>
      </header>
    </>
  );
}
