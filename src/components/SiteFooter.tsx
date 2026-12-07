import { asset } from "../lib/asset";
import { site } from "../lib/site";

const columns = [
  {
    title: "Rayons",
    links: [
      { label: "Chats", href: "#rayons" },
      { label: "Chiens", href: "#rayons" },
      { label: "La sélection", href: "#selection" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Conseil nutrition", href: "#conseil" },
      { label: "Livraison en 24 h", href: "#conseil" },
      { label: "La boutique", href: "#boutique" },
    ],
  },
  {
    title: "Nous suivre",
    links: [
      { label: "Instagram", href: site.instagram },
      { label: "WhatsApp", href: site.whatsapp },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="footer dark">
      <div className="wrap footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <img src={asset("logo-cream.svg")} alt="" width={72} height={64} className="footer__logo" />
            <span className="footer__name serif">FÉLINS &amp; CROQUETTES</span>
            <span className="footer__tagline">Animalerie conseil à La Soukra.</span>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="footer__col">
              <span className="footer__heading">{col.title}</span>
              {col.links.map((l) => (
                <a key={l.label} className="foot-link footer__link" href={l.href}>
                  {l.label}
                </a>
              ))}
            </nav>
          ))}
        </div>
        <div className="footer__bottom">
          <span>© 2026 Félins &amp; Croquettes · La Soukra, Tunis</span>
          <span>[ Mentions légales ]</span>
        </div>
      </div>
    </footer>
  );
}
