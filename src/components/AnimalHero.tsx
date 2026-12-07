import { useEffect, useRef, useState } from "react";
import { asset } from "../lib/asset";

/**
 * The arch from the logo, with the dog & cat extruded in 3D inside it.
 * three.js is loaded on demand in its own chunk; until it is ready (or if WebGL
 * is unavailable) the flat silhouette is shown in exactly the same place.
 */
export default function AnimalHero() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = stageRef.current;
    if (!host) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;

    Promise.all([
      import("./animal-scene"),
      fetch(asset("animals.svg")).then((r) => {
        if (!r.ok) throw new Error(`animals.svg: ${r.status}`);
        return r.text();
      }),
    ])
      .then(([{ mountAnimalScene }, svg]) => {
        const pathData = /\sd="([^"]+)"/.exec(svg)?.[1];
        if (cancelled || !pathData) return;
        const root = document.documentElement;
        dispose = mountAnimalScene(host, {
          pathData,
          accent: getComputedStyle(root).getPropertyValue("--accent").trim() || "#CB9238",
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          waitForReveal: root.dataset.intro === "play" && root.dataset.revealed !== "true",
          onReady: () => !cancelled && setReady(true),
          onLost: () => !cancelled && setReady(false),
        });
      })
      .catch(() => {
        // No WebGL or a network hiccup: the flat silhouette stays.
      });

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return (
    <div className="arch">
      <div className="arch__line" aria-hidden="true" />
      <div className="arch__panel" role="img" aria-label="Le chien et le chat de Félins & Croquettes">
        <span className="arch__shadow" aria-hidden="true" />
        <img className="arch__fallback" src={asset("animals.svg")} alt="" width={97} height={162} data-hidden={ready} />
        <div ref={stageRef} className="arch__stage" data-ready={ready} aria-hidden="true" />
      </div>
    </div>
  );
}
