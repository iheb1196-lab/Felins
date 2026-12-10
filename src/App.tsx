import Conseil from "./components/Conseil";
import Etiquette from "./components/Etiquette";
import Hero from "./components/Hero";
import Questions from "./components/Questions";
import Rayons from "./components/Rayons";
import { Boutique, Selection, Stats } from "./components/Sections";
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
        <Etiquette />
        <Selection />
        <Questions />
        <Boutique />
      </main>
      <SiteFooter />
    </div>
  );
}
