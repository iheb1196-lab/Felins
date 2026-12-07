/** Same key as the inline script in index.html. */
const INTRO_KEY = "fc-intro";

/**
 * Drives the loading screen that index.html already painted: remembers it was seen,
 * tells the 3D scene when the arch opens ("fc:reveal"), then removes the overlay.
 */
export function runIntro() {
  const root = document.documentElement;
  const el = document.querySelector<HTMLElement>(".intro");
  if (!el) return;
  if (root.dataset.intro !== "play") {
    el.remove();
    return;
  }
  try {
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    /* private mode: the intro simply plays again next time */
  }

  // The CSS timeline started at first paint, before this script ran: sync to it.
  const anim = el.querySelector<HTMLElement>(".intro__window")?.getAnimations?.()[0];
  const t = typeof anim?.currentTime === "number" ? anim.currentTime : 0;

  window.setTimeout(() => {
    root.dataset.revealed = "true"; // for a 3D scene that mounts after this moment
    window.dispatchEvent(new Event("fc:reveal"));
  }, Math.max(0, 3700 - t));

  window.setTimeout(() => {
    root.dataset.intro = "done";
    el.remove();
  }, Math.max(0, 5000 - t));
}
