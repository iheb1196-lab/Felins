import { products, site } from "../lib/site";
import { ArrowIcon, Rating } from "./icons";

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
