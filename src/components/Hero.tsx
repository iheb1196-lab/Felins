import { site } from "../lib/site";
import AnimalHero from "./AnimalHero";
import { ChatIcon, Rating } from "./icons";

export default function Hero() {
  return (
    <section id="accueil" className="wrap hero">
      <div className="hero__copy">
        <div className="eyebrow">
          <span className="dot" aria-hidden="true" />
          <span>Animalerie conseil · La Soukra</span>
        </div>
        <h1 className="hero__title serif">
          <span>Des croquettes, oui.</span>
          <em>Mais les bonnes.</em>
        </h1>
        <p className="hero__lead">
          On prend le temps de comprendre votre chien ou votre chat avant de vous recommander quoi que ce
          soit. Et une fois le bon choix fait, on vous le livre en 24 h dans le Grand Tunis.
        </p>
        <div className="hero__actions">
          <a className="btn btn--ink btn--lg" href={site.whatsapp}>
            <ChatIcon />
            <span>Demander un conseil gratuit</span>
          </a>
          <a className="link-underline" href="#rayons">
            Voir les rayons
          </a>
        </div>
        <Rating />
      </div>
      <div className="hero__art">
        <AnimalHero />
      </div>
    </section>
  );
}
