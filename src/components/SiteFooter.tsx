import { asset } from "../lib/asset";
import { site } from "../lib/site";

const columns = [
  {
    title: "Rayons",
    links: [
      { label: "Chats", href: "#rayons", rayon: "chats" },
      { label: "Chiens", href: "#rayons", rayon: "chiens" },
      { label: "Le catalogue", href: "#catalogue", rayon: null },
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

export default function SiteFooter({ onPick }: { onPick?: (rayon: string | null) => void }) {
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
              {col.links.map((link) => {
                const pick = onPick && "rayon" in link ? () => onPick(link.rayon) : undefined;
                return (
                  <a key={link.label} className="foot-link footer__link" href={pick ? "#catalogue" : link.href} onClick={pick}>
                    {link.label}
                  </a>
                );
              })}
            </nav>
          ))}
        </div>
        <div className="footer__bottom">
          <span>© 2026 Félins &amp; Croquettes · La Soukra, Tunis</span>
          <span className="footer__placeholder">[ Mentions légales ]</span>
        </div>
      </div>
    </footer>
  );
}
