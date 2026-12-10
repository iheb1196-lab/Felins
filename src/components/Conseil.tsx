import { useState } from "react";
import { site, whatsappText } from "../lib/site";
import { ChatIcon } from "./icons";

const animals = ["chat", "chien"];
const ages = ["jeune", "adulte", "senior"];
const sterilisations = ["stérilisé", "non stérilisé"];
const points = ["le poids", "la digestion", "le pelage", "l’appétit", "aucun"];

const steps = [
  { title: "Vous nous écrivez", text: "Quelques lignes sur votre compagnon suffisent : son âge, son poids, ses habitudes." },
  { title: "On vous conseille", text: "Une recommandation adaptée à ses besoins, expliquée simplement." },
  { title: "On vous livre", text: "Votre commande arrive chez vous en 24 h, partout dans le Grand Tunis." },
];

/** One underlined word of the sentence: each press shows the next option. */
function Token({ label, options, index, onChange }: { label: string; options: string[]; index: number; onChange: (i: number) => void }) {
  const value = options[index];
  return (
    <button
      type="button"
      className="token"
      aria-label={`${label} : ${value}. Activer pour changer.`}
      onClick={() => onChange((index + 1) % options.length)}
    >
      {value}
    </button>
  );
}

export default function Conseil() {
  const [animal, setAnimal] = useState(0);
  const [age, setAge] = useState(1);
  const [ster, setSter] = useState(0);
  const [point, setPoint] = useState(0);

  const sentence =
    `Bonjour ! Mon ${animals[animal]} est ${ages[age]} et ${sterilisations[ster]}. ` +
    `Son point sensible : ${points[point]}. Que me conseillez-vous ?`;

  return (
    <section id="conseil" className="dark">
      <div className="wrap conseil">
        <div className="conseil__copy">
          <span className="eyebrow eyebrow--dark">Conseil nutrition · gratuit</span>
          <h2 className="h2 h2--sentence serif">
            Mon <Token label="Animal" options={animals} index={animal} onChange={setAnimal} /> est{" "}
            <Token label="Âge" options={ages} index={age} onChange={setAge} /> et{" "}
            <Token label="Stérilisation" options={sterilisations} index={ster} onChange={setSter} />. Son point
            sensible&nbsp;: <Token label="Point sensible" options={points} index={point} onChange={setPoint} />.
          </h2>
          <p className="conseil__lead">
            Âge, poids, race, stérilisation, petites sensibilités : chaque animal a ses besoins. Touchez les mots
            soulignés pour décrire le vôtre, puis envoyez la phrase&nbsp;: on vous répond avec une recommandation
            claire, sans engagement.
          </p>
          <div className="conseil__actions">
            <a className="btn btn--cream btn--lg" href={whatsappText(sentence)}>
              <ChatIcon />
              <span>Envoyer sur WhatsApp</span>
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
