import { useState } from "react";
import { categoriesOf, rayons, type Rayon } from "../lib/catalogue";
import { ArrowIcon } from "./icons";

/** Opens the catalogue on an aisle (`category`), or on the whole rayon when it is null. */
type Pick = (rayon: string, category: string | null) => void;

const doors: Record<string, { photo: string; hinge: "left" | "right" }> = {
  chats: { photo: "[ Photo · un chat ]", hinge: "left" },
  chiens: { photo: "[ Photo · un chien ]", hinge: "right" },
};

/** An arch-shaped door: swings open on hover (mouse) or on tap/click, revealing the aisles of the catalogue. */
function Doorway({ rayon, onPick }: { rayon: Rayon; onPick: Pick }) {
  const [open, setOpen] = useState(false);
  const insideId = `rayon-${rayon.id}`;
  const door = doors[rayon.id] ?? doors.chats;

  return (
    <div className={`doorway doorway--${door.hinge}${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="doorway__door"
        aria-expanded={open}
        aria-controls={insideId}
        aria-label={`Ouvrir ou refermer la porte du rayon ${rayon.label.toLowerCase()}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="placeholder__label">{door.photo}</span>
        <span className="doorway__knob" aria-hidden="true" />
      </button>
      <div className="doorway__inside" id={insideId}>
        <span className="doorway__label">Dans le rayon</span>
        {categoriesOf(rayon.id).map((category) => (
          <a key={category.id} className="doorway__link" href="#catalogue" onClick={() => onPick(rayon.id, category.id)}>
            {category.label}
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Rayons({ onPick }: { onPick: Pick }) {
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
          <article key={r.id} className="tile">
            <Doorway rayon={r} onPick={onPick} />
            <div className="tile__row">
              <h3 className="tile__title serif">{r.label}</h3>
              <a className="link-underline link-underline--sm" href="#catalogue" onClick={() => onPick(r.id, null)}>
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
