import { site } from "../lib/site";
import AnimalHero from "./AnimalHero";
import { ArrowIcon, ChatIcon, Rating } from "./icons";

export default function Hero({ mobile }: { mobile: boolean }) {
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
          {mobile
            ? "Parlez-nous de votre chat ou de votre chien. On vous aide à choisir les croquettes qui lui conviennent."
            : "On prend le temps de comprendre votre chien ou votre chat avant de vous recommander quoi que ce soit. Et une fois le bon choix fait, on vous le livre en 24 h dans le Grand Tunis."}
        </p>
        <div className="hero__actions">
          <a className="btn btn--ink btn--lg" href={mobile ? "#catalogue" : site.whatsapp}>
            {mobile ? <>Voir le catalogue <ArrowIcon /></> : <><ChatIcon /> Demander un conseil gratuit</>}
          </a>
          <a className="link-underline" href={mobile ? site.whatsapp : "#rayons"}>
            {mobile ? <><ChatIcon /> Conseil gratuit</> : "Voir les rayons"}
          </a>
        </div>
        <Rating />
      </div>
      {!mobile && <div className="hero__art"><AnimalHero /></div>}
    </section>
  );
}
