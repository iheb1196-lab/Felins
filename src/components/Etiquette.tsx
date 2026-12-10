import { useState, type ReactNode } from "react";
import { whatsappText } from "../lib/site";

const passages = [
  {
    title: "Le premier ingrédient",
    text: "Les ingrédients sont classés du plus présent au moins présent. Le premier de la liste est celui qui pèse le plus dans la recette.",
  },
  {
    title: "Les mots flous",
    text: "Cette formule ne dit ni quel animal, ni quelle partie. Un ingrédient nommé précisément en dit plus long sur ce qu’il y a dans le paquet.",
  },
  {
    title: "Les chiffres",
    text: "Le taux de protéines donne une quantité, pas une origine. Il se lit toujours avec la liste des ingrédients juste au-dessus.",
  },
  {
    title: "La ration",
    text: "La dose par jour dépend du poids de votre animal, pas de la taille de sa gamelle. On la calcule avec vous.",
  },
];

const rations = [
  { weight: "Chat de 3 kg", dose: "45 g" },
  { weight: "Chat de 4 kg", dose: "55 g" },
  { weight: "Chat de 5 kg", dose: "65 g" },
];

const photoMessage =
  "Bonjour ! Pouvez-vous m’aider à lire l’étiquette de mes croquettes ? Je vous envoie une photo du paquet.";

/** A highlighted passage of the label. Module-level so buttons keep focus across renders. */
function Zone({ on, onPick, className = "", children }: { on: boolean; onPick: () => void; className?: string; children: ReactNode }) {
  return (
    <button type="button" className={`zone ${className}${on ? " is-on" : ""}`} aria-pressed={on} onClick={onPick}>
      {children}
    </button>
  );
}

export default function Etiquette() {
  const [active, setActive] = useState(0);
  const passage = passages[active];

  const zone = (i: number) => ({ on: active === i, onPick: () => setActive(i) });

  return (
    <section id="etiquette" className="wrap etiquette">
      <div className="etiquette__copy">
        <div className="section__titles">
          <span className="eyebrow">Le test de l’étiquette</span>
          <h2 className="h2 serif">
            Savez-vous lire <em>une étiquette&nbsp;?</em>
          </h2>
        </div>
        <p className="etiquette__lead">
          Touchez les passages surlignés sur ce paquet d’exemple. C’est ce qu’on regarde pour vous avant de
          recommander un produit.
        </p>
        <div className="etiquette__panel" aria-live="polite">
          <span className="etiquette__count">
            {active + 1} / {passages.length}
          </span>
          <div className="etiquette__answer">
            <h3 className="etiquette__title serif">{passage.title}</h3>
            <p className="etiquette__text">{passage.text}</p>
          </div>
        </div>
        <div className="etiquette__actions">
          <button
            type="button"
            className="btn btn--line btn--md"
            onClick={() => setActive((active + 1) % passages.length)}
          >
            Passage suivant
          </button>
          <a className="link-underline" href={whatsappText(photoMessage)}>
            Envoyer la photo de mon paquet
          </a>
        </div>
      </div>

      <div className="label-card">
        <div className="label-card__head">
          <span>Étiquette d’exemple</span>
          <span>Poids net 2 kg</span>
        </div>
        <p className="label-card__name serif">Croquettes pour chat adulte stérilisé</p>
        <div className="label-card__block">
          <span className="label-card__heading">Composition</span>
          <p className="label-card__text">
            <Zone {...zone(0)}>Poulet déshydraté (32&nbsp;%)</Zone>, riz, <Zone {...zone(1)}>viandes et sous-produits animaux</Zone>,
            pois, graisse de volaille, pulpe de betterave, levures, minéraux.
          </p>
        </div>
        <div className="label-card__block">
          <span className="label-card__heading">Constituants analytiques</span>
          <p className="label-card__text">
            <Zone {...zone(2)}>Protéines brutes 34&nbsp;%</Zone>, matières grasses 12&nbsp;%, cendres brutes 7,5&nbsp;%,
            fibres brutes 3&nbsp;%.
          </p>
        </div>
        <div className="label-card__block label-card__block--ration">
          <span className="label-card__heading">Ration journalière</span>
          <Zone {...zone(3)} className="zone--ration">
            {rations.map((r) => (
              <span key={r.weight} className="ration">
                <span className="ration__weight">{r.weight}</span>
                <span className="ration__dose serif">{r.dose}</span>
              </span>
            ))}
          </Zone>
        </div>
        <p className="label-card__note">Recette et chiffres inventés pour la démonstration.</p>
      </div>
    </section>
  );
}
