import { products, site } from "../lib/site";
import { ArrowIcon, ChatIcon, Rating } from "./icons";

const stats = [
  { value: "Gratuit", text: "Le conseil nutrition, sur WhatsApp comme en boutique." },
  { value: "24 h", text: "Pour être livré chez vous, dans tout le Grand Tunis." },
  { value: "5,0/5", text: "La note laissée par nos clients sur Google Maps." },
];

export function Stats() {
  return (
    <section aria-label="En bref" className="stats">
      <div className="wrap">
        <div className="stats__grid">
          {stats.map((s) => (
            <div key={s.value} className="stats__cell">
              <span className="stats__value serif">{s.value}</span>
              <span className="stats__text">{s.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const rayons = [
  {
    title: "Chats",
    photo: "[ Photo · un chat ]",
    label: "Emplacement pour une photo de chat",
    items: "Croquettes · Pâtées & sachets · Friandises · Litière · Accessoires",
  },
  {
    title: "Chiens",
    photo: "[ Photo · un chien ]",
    label: "Emplacement pour une photo de chien",
    items: "Croquettes · Pâtées · Friandises · Hygiène & soin · Accessoires",
  },
];

export function Rayons() {
  return (
    <section id="rayons" className="wrap section">
      <div className="section__head section__head--wide">
        <div className="section__titles">
          <span className="eyebrow">Les rayons</span>
          <h2 className="h2 serif">
            Côté chats, <em>côté chiens.</em>
          </h2>
        </div>
        <p className="section__intro">
          Alimentation, hygiène, accessoires : une sélection resserrée, choisie pour sa qualité plutôt que pour
          remplir les étagères.
        </p>
      </div>
      <div className="tiles">
        {rayons.map((r) => (
          <a key={r.title} className="tile" href="#selection">
            <div className="tile__photo placeholder" role="img" aria-label={r.label}>
              <span className="placeholder__label">{r.photo}</span>
            </div>
            <div className="tile__body">
              <div className="tile__row">
                <h3 className="tile__title serif">{r.title}</h3>
                <span className="tile__cta">
                  <span>Voir le rayon</span>
                  <ArrowIcon />
                </span>
              </div>
              <span className="tile__items">{r.items}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

const steps = [
  { title: "Vous nous écrivez", text: "Quelques lignes sur votre compagnon suffisent : son âge, son poids, ses habitudes." },
  { title: "On vous conseille", text: "Une recommandation adaptée à ses besoins, expliquée simplement." },
  { title: "On vous livre", text: "Votre commande arrive chez vous en 24 h, partout dans le Grand Tunis." },
];

export function Conseil() {
  return (
    <section id="conseil" className="dark">
      <div className="wrap conseil">
        <div className="conseil__copy">
          <span className="eyebrow eyebrow--dark">Conseil nutrition · gratuit</span>
          <h2 className="h2 serif">
            Dites-nous qui il est. <em className="accent">On vous dit quoi lui donner.</em>
          </h2>
          <p className="conseil__lead">
            Âge, poids, race, stérilisation, petites sensibilités : chaque animal a ses besoins. Écrivez-nous, on
            vous répond avec une recommandation claire, sans engagement.
          </p>
          <div className="conseil__actions">
            <a className="btn btn--cream btn--lg" href={site.whatsapp}>
              <ChatIcon />
              <span>Écrire sur WhatsApp</span>
            </a>
            <a className="foot-link conseil__phone" href={site.whatsapp}>
              {site.phone}
            </a>
          </div>
        </div>
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={s.title} className="steps__item">
              <span className="steps__num serif" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="steps__body">
                <h3 className="steps__title">{s.title}</h3>
                <p className="steps__text">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Selection() {
  return (
    <section id="selection" className="wrap section section--tight">
      <div className="section__head">
        <div className="section__titles">
          <span className="eyebrow">La sélection</span>
          <h2 className="h2 serif">
            Les <em>indispensables</em> du moment.
          </h2>
        </div>
        <a className="link-underline" href="#rayons">
          <span>Toute la boutique</span>
          <ArrowIcon />
        </a>
      </div>
      <div className="products">
        {products.map((p) => (
          <article key={p.category} className="product">
            <div className="product__photo placeholder" role="img" aria-label="Emplacement pour une photo produit">
              <span className="placeholder__label">[ Photo produit ]</span>
            </div>
            <div className="product__body">
              <span className="product__cat">{p.category}</span>
              <h3 className="product__name">[ Nom du produit ]</h3>
              <span className="product__price serif">[ Prix ] DT</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Boutique() {
  return (
    <section id="boutique" className="boutique-section">
      <div className="wrap boutique">
        <div className="boutique__info">
          <div className="section__titles">
            <span className="eyebrow">La boutique</span>
            <h2 className="h2 serif">
              Passez nous voir à <em>La Soukra.</em>
            </h2>
          </div>
          <dl className="facts">
            <div className="facts__row">
              <dt>Adresse</dt>
              <dd>[ Adresse de la boutique ], La Soukra</dd>
            </div>
            <div className="facts__row">
              <dt>Horaires</dt>
              <dd>[ Jours et horaires d’ouverture ]</dd>
            </div>
            <div className="facts__row">
              <dt>WhatsApp</dt>
              <dd>
                <a href={site.whatsapp}>{site.phone}</a>
              </dd>
            </div>
            <div className="facts__row">
              <dt>Instagram</dt>
              <dd>
                <a href={site.instagram}>{site.instagramHandle}</a>
              </dd>
            </div>
          </dl>
          <a className="btn btn--line btn--md" href={site.directions} target="_blank" rel="noopener noreferrer">
            <span>Ouvrir l’itinéraire</span>
            <ArrowIcon />
          </a>
        </div>
        <div className="boutique__side">
          <div className="map placeholder" role="img" aria-label="Emplacement pour la carte Google Maps">
            <span className="placeholder__label">[ Carte Google Maps ]</span>
          </div>
          <figure className="review">
            <Rating />
            <blockquote className="review__quote serif">« [ Un avis client à reprendre de Google Maps ] »</blockquote>
            <figcaption className="review__by">[ Prénom du client ] · avis Google</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
