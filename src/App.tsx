import { useState } from "react";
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

export default function App() {
  // Lives here so that a door of the "Rayons" section can open the catalogue on its aisle.
  const [view, setView] = useState(wholeCatalogue);
  const catalogue = useCatalogue();

  return (
    <CartProvider products={catalogue.products}>
      <div className="page">
        <SiteHeader />
        <main>
          <Hero />
          <Stats />
          <Rayons onPick={(rayon, category) => setView({ rayon, category, query: "" })} />
          <Conseil />
          <Etiquette />
          <Catalogue view={view} onView={setView} catalogue={catalogue} />
          <Questions />
          <Boutique />
        </main>
        <SiteFooter />
      </div>
      <Order />
    </CartProvider>
  );
}
