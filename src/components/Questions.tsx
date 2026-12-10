import { useState } from "react";
import { asset } from "../lib/asset";
import { whatsappText } from "../lib/site";

const faq = [
  {
    q: "Vous livrez chez moi ?",
    a: "Oui, partout dans le Grand Tunis, en 24 h. [ Frais de livraison et minimum de commande à préciser ]",
  },
  {
    q: "Le conseil est vraiment gratuit ?",
    a: "Oui. Dites-nous son âge, son poids et ses habitudes : on vous répond ici ou en boutique, sans engagement.",
  },
  {
    q: "Quelles croquettes pour mon animal ?",
    a: "Ça dépend de lui : son âge, son poids, s’il est stérilisé… Écrivez-nous deux lignes et on vous dit ce qui lui convient.",
  },
  {
    q: "Où êtes-vous, et quand ?",
    a: "À La Soukra : [ adresse de la boutique ]. Ouvert [ jours et horaires ].",
  },
  {
    q: "Comment je paie ?",
    a: "[ Moyens de paiement acceptés, à préciser ]",
  },
];

export default function Questions() {
  const [active, setActive] = useState(0);
  const item = faq[active];

  return (
    <section id="questions" className="questions-section">
      <div className="wrap questions">
        <div className="questions__col">
          <div className="section__titles">
            <span className="eyebrow">Vos questions</span>
            <h2 className="h2 serif">
              Ce qu’on nous demande <em>le plus souvent.</em>
            </h2>
          </div>
          <div className="faq" role="group" aria-label="Questions fréquentes">
            {faq.map((f, i) => (
              <button
                key={f.q}
                type="button"
                className={`faq__q${active === i ? " is-on" : ""}`}
                aria-pressed={active === i}
                onClick={() => setActive(i)}
              >
                <span>{f.q}</span>
                <span className="faq__dot" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="chat">
          <div className="chat__head">
            <img src={asset("logo-ink.svg")} alt="" width={41} height={36} className="chat__logo" />
            <div className="chat__who">
              <span className="chat__name">Félins &amp; Croquettes</span>
              <span className="chat__status">Réponses types</span>
            </div>
          </div>
          <div className="chat__thread" aria-live="polite">
            {/* keyed so the bubbles replay their entrance for every new question */}
            <div key={active} className="chat__exchange">
              <p className="bubble bubble--me">{item.q}</p>
              <p className="bubble bubble--shop">{item.a}</p>
              <a className="bubble bubble--cta btn btn--ink" href={whatsappText(`Bonjour ! ${item.q.replace(" ", " ")}`)}>
                Continuer sur WhatsApp
              </a>
            </div>
          </div>
          <p className="chat__note">Réponses types. La vraie conversation se passe sur WhatsApp.</p>
        </div>
      </div>
    </section>
  );
}
