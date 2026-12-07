import Hero from "./components/Hero";
import { Boutique, Conseil, Rayons, Selection, Stats } from "./components/Sections";
import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";

export default function App() {
  return (
    <div className="page">
      <SiteHeader />
      <main>
        <Hero />
        <Stats />
        <Rayons />
        <Conseil />
        <Selection />
        <Boutique />
      </main>
      <SiteFooter />
    </div>
  );
}
