import { useState } from "react";
import { ArrowIcon } from "./icons";

type Rayon = {
  key: string;
  title: string;
  photo: string;
  hinge: "left" | "right";
  items: string[];
};

const rayons: Rayon[] = [
  {
    key: "chats",
    title: "Chats",
    photo: "[ Photo · un chat ]",
    hinge: "left",
    items: ["Croquettes", "Pâtées & sachets", "Friandises", "Litière", "Accessoires"],
  },
  {
    key: "chiens",
    title: "Chiens",
    photo: "[ Photo · un chien ]",
    hinge: "right",
    items: ["Croquettes", "Pâtées", "Friandises", "Hygiène & soin", "Accessoires"],
  },
];

/** An arch-shaped door: swings open on hover (mouse) or on tap/click, revealing the aisle. */
function Doorway({ rayon }: { rayon: Rayon }) {
  const [open, setOpen] = useState(false);
  const insideId = `rayon-${rayon.key}`;

  return (
    <div className={`doorway doorway--${rayon.hinge}${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="doorway__door"
        aria-expanded={open}
        aria-controls={insideId}
        aria-label={`Ouvrir ou refermer la porte du rayon ${rayon.title.toLowerCase()}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="placeholder__label">{rayon.photo}</span>
        <span className="doorway__knob" aria-hidden="true" />
      </button>
      <div className="doorway__inside" id={insideId}>
        <span className="doorway__label">Dans le rayon</span>
        {rayon.items.map((item) => (
          <a key={item} className="doorway__link" href="#selection">
            {item}
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Rayons() {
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
          remplir les étagères. Poussez une porte pour voir ce qu’il y a derrière.
        </p>
      </div>
      <div className="tiles">
        {rayons.map((r) => (
          <article key={r.key} className="tile">
            <Doorway rayon={r} />
            <div className="tile__row">
              <h3 className="tile__title serif">{r.title}</h3>
              <a className="link-underline link-underline--sm" href="#selection">
                <span>Voir le rayon</span>
                <ArrowIcon />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
