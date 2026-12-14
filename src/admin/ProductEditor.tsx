import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { asset } from "../lib/asset";
import { categoriesOf, formatPrice, millimes, productLabel, rayons, type Product } from "../lib/catalogue";
import { ApiError, errorMessage, request } from "./api";

type Photo = string | File;

function Preview({ photo }: { photo: Photo }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (typeof photo === "string") return;
    const blob = URL.createObjectURL(photo);
    setUrl(blob);
    return () => URL.revokeObjectURL(blob);
  }, [photo]);
  return <img src={typeof photo === "string" ? asset(photo) : url || undefined} alt="" />;
}

function Photos({ photos, change }: { photos: Photo[]; change: (photos: Photo[]) => void }) {
  const picker = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  function add(files: FileList) {
    const selected = Array.from(files);
    if (photos.length + selected.length > 4) return setError("Vous pouvez ajouter jusqu’à 4 photos.");
    if (selected.some((file) => file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
      return setError("Choisissez des images JPG, PNG ou WebP de 5 Mo maximum.");
    }
    setError("");
    change([...photos, ...selected]);
  }

  return (
    <div className="adm-photos" onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); add(e.dataTransfer.files); }}>
      <div className="adm-label">Photos <span>{photos.length} / 4</span></div>
      <input hidden type="file" multiple ref={picker} aria-label="Photos du produit" accept="image/jpeg,image/png,image/webp"
        onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = ""; }} />
      {photos.length ? (
        <>
          <div className="adm-cover">
            <Preview photo={photos[0]} />
            <span>Principale</span>
            <button type="button" className="adm-icon" aria-label="Retirer la photo principale" onClick={() => {
              setError(""); change(photos.slice(1));
            }}><Trash2 /></button>
          </div>
          <div className="adm-thumbs">
            {photos.map((photo, index) => (
              <button key={index} type="button" aria-pressed={index === 0} aria-label={"Définir la photo " + (index + 1) + " comme principale"}
                onClick={() => change([photo, ...photos.filter((_, i) => i !== index)])}>
                <Preview photo={photo} />
              </button>
            ))}
            {photos.length < 4 && <button type="button" className="adm-more" aria-label="Ajouter une photo" onClick={() => picker.current?.click()}><Plus /></button>}
          </div>
          {photos.length > 1 && <p>Cliquez sur une vignette pour choisir la photo principale.</p>}
        </>
      ) : (
        <button className={"adm-drop" + (dragging ? " is-dragging" : "")} type="button" onClick={() => picker.current?.click()}>
          <ImagePlus /><strong>Ajouter des photos</strong><span>ou glissez-les ici</span>
        </button>
      )}
      <p>JPG, PNG ou WebP · 5 Mo par photo</p>
      {error && <p className="adm-error" role="alert">{error}</p>}
    </div>
  );
}

type EditorProps = {
  product: Product | null;
  onClose: () => void;
  onExpired: () => void;
  onSave: (saved: Product | null) => void;
};

export default function ProductEditor({ product, onClose, onSave, onExpired }: EditorProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [photos, setPhotos] = useState<Photo[]>(product?.images ?? []);
  const [price, setPrice] = useState(product?.price.toString().replace(".", ",") ?? "");
  const [discount, setDiscount] = useState(product?.discountPercent ? String(product.discountPercent) : "");
  const [sale, setSale] = useState(!!product?.discountPercent);
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  useEffect(() => {
    if (error) dialog.current?.querySelector<HTMLElement>("form > .adm-error")?.scrollIntoView({ block: "nearest" });
  }, [error]);

  const amount = Number(price.replace(",", "."));
  const percent = sale ? Number(discount) : 0;
  const validPrice = /^\d{1,6}([.,]\d{1,3})?$/.test(price) && amount > 0;
  const validDiscount = !sale || (/^\d{1,2}$/.test(discount) && percent >= 1);
  const preview = validPrice && validDiscount ? formatPrice(millimes({ price: amount, discountPercent: percent })) : "—";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const body = new FormData(e.currentTarget);
    // Keep the draft and selected files mounted during a session renewal.
    if (expired) {
      setBusy(true);
      try {
        await request("session", "POST", JSON.stringify({ password: body.get("password") }));
        setExpired(false);
        setError("");
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setBusy(false);
      }
      return;
    }
    if (!deleting) {
      if (!String(body.get("name") ?? "").trim()) return setError("Indiquez le nom du produit.");
      if (!validPrice) return setError("Saisissez un prix positif avec trois décimales maximum.");
      if (!validDiscount) return setError("Saisissez une remise de 1 à 99 % ou désactivez la promotion.");
      body.set("discountPercent", String(percent));
      body.set("photos", JSON.stringify(photos.map((photo) => typeof photo === "string" ? photo : null)));
      for (const photo of photos) if (typeof photo !== "string") body.append("images", photo);
    }
    setError("");
    setBusy(true);
    try {
      const path = product ? "products/" + encodeURIComponent(product.id) : "products";
      if (deleting) {
        await request(path, "DELETE");
        onSave(null);
      } else {
        const result = await request<{ product: Product }>(path, product ? "PUT" : "POST", body);
        onSave(result.product);
      }
    } catch (err) {
      setError(errorMessage(err));
      if (err instanceof ApiError && err.status === 401) {
        setDeleting(false);
        setExpired(true);
      }
      setBusy(false);
    }
  }

  function cancel() {
    if (busy) return;
    if (expired) return onExpired();
    if (deleting) {
      setDeleting(false);
      setError("");
    } else onClose();
  }

  return (
    <dialog className="adm-editor" ref={dialog} aria-labelledby="adm-editor-title" onCancel={(e) => { e.preventDefault(); cancel(); }}>
      <form onSubmit={submit}>
        <header>
          <h2 className="serif" id="adm-editor-title">
            {expired ? "Connexion" : deleting ? "Supprimer ce produit ?" : product ? "Modifier le produit" : "Nouveau produit"}
          </h2>
          <button type="button" className="adm-icon" aria-label="Fermer" onClick={cancel} disabled={busy}><X /></button>
        </header>
        {deleting && product && <p className="adm-confirm">« {productLabel(product)} » et ses photos seront retirés de la boutique. Cette action est définitive.</p>}
        {expired && <label className="adm-field adm-confirm">Mot de passe
          <input type="password" name="password" autoComplete="current-password" required />
        </label>}
        <fieldset className="adm-editor-body" disabled={busy || deleting || expired} hidden={deleting || expired}>
          <Photos photos={photos} change={setPhotos} />
          <div className="adm-fields">
            <label className="adm-field">
              Nom du produit
              <input name="name" required maxLength={120} defaultValue={product?.name} placeholder="Ex. Josi chaton" />
            </label>
            <label className="adm-field">
              Catégorie
              <select name="category" required defaultValue={product?.category ?? ""}>
                <option value="" disabled>Choisir une catégorie</option>
                {rayons.map((r) => <optgroup key={r.id} label={r.label}>
                  {categoriesOf(r.id).map((c) => <option key={c.id} value={c.id}>{r.animal} · {c.label}</option>)}
                </optgroup>)}
              </select>
            </label>
            <div className="adm-pair">
              <label className="adm-field">
                Marque
                <input name="brand" maxLength={80} defaultValue={product?.brand ?? ""} placeholder="Ex. Josi" />
              </label>
              <label className="adm-field">
                Format
                <input name="size" maxLength={60} defaultValue={product?.size ?? ""} placeholder="Ex. 1,9 kg" />
              </label>
            </div>
            <label className="adm-field">
              Description
              <textarea name="description" maxLength={2000} rows={3} defaultValue={product?.description}
                placeholder="Composition, bénéfices, conseils d’utilisation…" />
            </label>
            <div className="adm-pair adm-pricing">
              <label className="adm-field">
                Prix (DT)
                <input name="price" required inputMode="decimal" maxLength={10} placeholder="0,000"
                  value={price} onChange={(e) => setPrice(e.target.value)} />
              </label>
              <div className="adm-field">
                <label className="adm-switch">
                  <input type="checkbox" role="switch" checked={sale} onChange={(e) => setSale(e.target.checked)} />
                  Remise (%)
                </label>
                <input aria-label="Pourcentage de remise" inputMode="numeric" disabled={!sale} required={sale}
                  placeholder={sale ? "Ex. 15" : "Aucune"} maxLength={2} value={sale ? discount : ""}
                  onChange={(e) => setDiscount(e.target.value)} />
              </div>
            </div>
            <div className="adm-total" role="status">Prix de vente <strong>{preview}</strong></div>
          </div>
        </fieldset>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <footer>
          {product && !deleting && !expired && <button className="adm-link adm-danger" type="button" disabled={busy}
            onClick={() => { setError(""); setDeleting(true); }}><Trash2 /> Supprimer</button>}
          <button className="adm-button" type="button" disabled={busy} onClick={cancel}>Annuler</button>
          <button className={"adm-button adm-primary" + (deleting ? " adm-remove" : "")} type="submit" disabled={busy}>
            {busy ? "En cours…" : expired ? "Se reconnecter" : deleting ? "Confirmer la suppression" : <><Check />{product ? "Enregistrer" : "Ajouter le produit"}</>}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
