import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight, ArrowUpRight, Cat, Check, ChevronLeft, ChevronRight, Dog, Eye, EyeOff,
  ImageOff, LogOut, Pencil, Plus, Search, SlidersHorizontal, Tag,
} from "lucide-react";
import { asset } from "../lib/asset";
import {
  categoriesOf, categoryLine, formatPrice, listMillimes, matches, millimes, productLabel,
  rayons, rayonOf, type Product,
} from "../lib/catalogue";
import { site } from "../lib/site";
import { errorMessage, request } from "./api";
import ProductEditor from "./ProductEditor";
import "./admin.css";

const perPage = 12;

function Logo() {
  return (
    <a className="brand" href={asset("")} aria-label={site.name}>
      <img src={asset("logo-ink.svg")} width={49} height={44} alt="" />
      <span className="brand__text">
        <span className="brand__name serif">FÉLINS &amp; CROQUETTES</span>
        <span className="brand__tag">ADMINISTRATION</span>
      </span>
    </a>
  );
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    setError("");
    setBusy(true);
    try {
      await request("session", "POST", JSON.stringify({ password }));
      onLogin();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <main className="adm-login">
      <div className="adm-seal" aria-hidden="true">
        <img width={208} height={184} alt="" src={asset("logo-cream.svg")} />
        <strong className="serif">FÉLINS &amp; CROQUETTES</strong>
        <span>PET SHOP</span>
      </div>
      <form onSubmit={submit} className="adm-login-form">
        <Logo />
        <div className="adm-kicker">Administration</div>
        <h1 className="serif">Connexion</h1>
        <label className="adm-field">
          <span>Mot de passe</span>
          <span className="adm-control">
            <input name="password" type={visible ? "text" : "password"} autoComplete="current-password" required />
            <button type="button" className="adm-icon" aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              onClick={() => setVisible(!visible)}>{visible ? <EyeOff /> : <Eye />}</button>
          </span>
        </label>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <button className="adm-button adm-primary" disabled={busy}>
          {busy ? "Connexion…" : "Se connecter"} <ArrowRight />
        </button>
        <a href={asset("")}>Retour à la boutique</a>
      </form>
    </main>
  );
}

function Inventory({ onLogout }: { onLogout: () => void }) {
  const [products, setProducts] = useState<Product[]>();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sales, setSales] = useState(false);
  const [page, setPage] = useState(0);
  const [editor, setEditor] = useState<Product | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    request<{ products: Product[] }>("products")
      .then((result) => { if (active) setProducts(result.products); })
      .catch((err) => { if (active) setError(errorMessage(err)); });
    return () => { active = false; };
  }, [attempt]);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timeout);
  }, [notice]);

  async function logout() {
    try {
      await request("session", "DELETE");
      onLogout();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  function reset() {
    setSales(false);
    setQuery("");
    setCategory("");
    setPage(0);
  }

  function saved(product: Product | null) {
    if (!products || !editor) return;
    if (editor === "new" && product) {
      reset();
      setProducts([product, ...products]);
      setNotice("Produit ajouté à la boutique.");
    } else if (editor !== "new") {
      setProducts(products.flatMap((p) => p.id === editor.id ? product ?? [] : p));
      setNotice(product ? "Modifications enregistrées." : "Produit supprimé.");
    }
    setEditor(null);
  }

  const promotions = products?.filter((p) => p.discountPercent);
  const found = ((sales ? promotions : products) ?? []).filter((p) =>
    (!category || p.category === category) && (!query.trim() || matches(p, query)));
  const current = Math.max(0, Math.min(page, Math.ceil(found.length / perPage) - 1));
  const start = current * perPage;
  const visible = found.slice(start, start + perPage);

  function goTo(next: number) {
    setPage(next);
    document.querySelector(".adm-tabs")?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <header className="adm-header">
        <div className="adm-wrap">
          <Logo />
          <nav>
            <a className="adm-link" href={asset("#catalogue")} target="_blank" rel="noopener">
              Boutique <ArrowUpRight />
            </a>
            <button type="button" className="adm-icon" onClick={logout} aria-label="Se déconnecter" title="Se déconnecter"><LogOut /></button>
          </nav>
        </div>
      </header>
      <main className="adm-wrap adm-body">
        <div className="adm-title">
          <h1 className="serif">Produits</h1>
          <button className="adm-button adm-primary" disabled={!products} onClick={() => setEditor("new")}>
            <Plus /><span>Ajouter<span className="adm-desktop"> un produit</span></span>
          </button>
        </div>
        {error && <div role="alert" className="adm-error">{error} <button className="adm-link" onClick={() => {
          setError(""); setAttempt(attempt + 1);
        }}>Réessayer</button></div>}
        {!products && !error && <p role="status">Chargement du catalogue…</p>}
        {products && (
          <>
            <div className="adm-tabs" role="group" aria-label="Affichage">
              <button aria-pressed={!sales} onClick={() => { setSales(false); setPage(0); }}>
                Tous les produits <span>{products.length}</span>
              </button>
              <button aria-pressed={sales} onClick={() => { setSales(true); setPage(0); }}>
                <Tag /> En promotion <span>{promotions?.length}</span>
              </button>
            </div>
            <div className="adm-filters">
              <label className="adm-control">
                <Search />
                <input type="search" value={query} placeholder="Rechercher un produit, une marque…"
                  aria-label="Rechercher un produit" onChange={(e) => { setPage(0); setQuery(e.target.value); }} />
              </label>
              <label className="adm-control">
                <SlidersHorizontal />
                <select aria-label="Filtrer par catégorie" value={category} onChange={(e) => {
                  setPage(0); setCategory(e.target.value);
                }}>
                  <option value="">Toutes les catégories</option>
                  {rayons.map((r) => <optgroup key={r.id} label={r.label}>
                    {categoriesOf(r.id).map((c) => <option key={c.id} value={c.id}>{r.animal} · {c.label}</option>)}
                  </optgroup>)}
                </select>
              </label>
            </div>
            {visible.length ? (
              <>
                <table className="adm-table">
                  <thead><tr>
                    <th>Produit</th><th>Catégorie</th><th>Format</th><th>Prix de vente</th><th>Remise</th><th aria-label="Actions" />
                  </tr></thead>
                  <tbody>{visible.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <button className="adm-item" onClick={() => setEditor(p)}>
                          <span className="adm-photo">{p.image ? <img src={asset(p.image)} alt="" loading="lazy" /> : <ImageOff />}</span>
                          <span>{p.name}
                            <small className="adm-desktop">{p.brand}</small>
                            <small className="adm-mobile">{categoryLine(p)}{p.size && " · " + p.size}</small>
                          </span>
                        </button>
                      </td>
                      <td><div className="adm-type">{rayonOf(p) === "chats" ? <Cat /> : <Dog />}{categoryLine(p)}</div></td>
                      <td>{p.size || "—"}</td>
                      <td>
                        <strong>{formatPrice(millimes(p))}</strong>
                        {!!p.discountPercent && <del>{formatPrice(listMillimes(p))}</del>}
                      </td>
                      <td>{p.discountPercent ? <span className="adm-sale">−{p.discountPercent} %</span> : "—"}</td>
                      <td>
                        <button className="adm-icon" aria-label={"Modifier " + productLabel(p)} title="Modifier" onClick={() => setEditor(p)}>
                          <Pencil />
                        </button>
                      </td>
                    </tr>
                  ))}</tbody>
                </table>
                <footer className="adm-pagination">
                  <span role="status">{start + 1} – {start + visible.length} sur {found.length}</span>
                  <button className="adm-icon" aria-label="Page précédente" disabled={!current} onClick={() => goTo(current - 1)}><ChevronLeft /></button>
                  <button className="adm-icon" aria-label="Page suivante" disabled={start + perPage >= found.length} onClick={() => goTo(current + 1)}><ChevronRight /></button>
                </footer>
              </>
            ) : (
              <div className="adm-empty" role="status">
                <h2 className="serif">{sales && !promotions?.length ? "Aucune promotion en cours" : "Aucun produit trouvé"}</h2>
                {sales && !promotions?.length && <p>Modifiez un produit pour lui appliquer une remise.</p>}
                {(sales || query || category) && <button className="adm-link" onClick={reset}>Afficher tous les produits</button>}
              </div>
            )}
          </>
        )}
      </main>
      {notice && <div className="adm-toast" role="status"><Check />{notice}</div>}
      {editor && <ProductEditor product={editor === "new" ? null : editor} onSave={saved} onClose={() => setEditor(null)} onExpired={onLogout} />}
    </>
  );
}

export default function Admin() {
  const [authenticated, setAuthenticated] = useState<boolean>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    request<{ authenticated: boolean }>("session")
      .then((data) => { if (active) setAuthenticated(data.authenticated); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  return (
    <div className="admin">
      {failed ? <div className="adm-empty" role="alert">Le serveur est indisponible. <button className="adm-link" onClick={() => location.reload()}>Réessayer</button></div>
        : authenticated === undefined ? <p className="adm-empty" role="status">Chargement…</p>
        : authenticated ? <Inventory onLogout={() => setAuthenticated(false)} /> : <Login onLogin={() => setAuthenticated(true)} />}
    </div>
  );
}
