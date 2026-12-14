import { useState, useSyncExternalStore } from "react";
import Catalogue, { wholeCatalogue } from "./components/Catalogue";
import Conseil from "./components/Conseil";
import Etiquette from "./components/Etiquette";
import Hero from "./components/Hero";
import Order from "./components/Order";
import Questions from "./components/Questions";
import Rayons from "./components/Rayons";
import { Boutique, Stats } from "./components/Sections";
import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";
import { CartProvider } from "./lib/cart";
import { useCatalogue } from "./lib/useCatalogue";
import "./responsive.css";

const phone = window.matchMedia("(width < 768px), (width < 1024px) and (height < 500px)");
function subscribeToWidth(notify: () => void) {
  phone.addEventListener("change", notify);
  return () => phone.removeEventListener("change", notify);
}

export default function App() {
  const mobile = useSyncExternalStore(subscribeToWidth, () => phone.matches);
  const [view, setView] = useState(wholeCatalogue);
  const catalogue = useCatalogue();
  const pick = (rayon: string | null, category: string | null = null) => setView({ rayon, category, query: "" });
  // Move the same keyed catalogue on rotation so filters and pagination survive.
  const shop = <Catalogue key="shop" mobile={mobile} view={view} onView={setView} catalogue={catalogue} />;

  return (
    <CartProvider products={catalogue.products}>
      <div className="page">
        <SiteHeader key={mobile ? "mobile" : "wide"} onPick={mobile ? pick : undefined} />
        <main>
          <Hero mobile={mobile} />
          {mobile ? shop : <Stats />}
          {!mobile && <Rayons onPick={pick} />}
          <Conseil />
          <Etiquette />
          {!mobile && shop}
          <Questions />
          <Boutique />
        </main>
        <SiteFooter onPick={mobile ? pick : undefined} />
      </div>
      <Order />
    </CartProvider>
  );
}
