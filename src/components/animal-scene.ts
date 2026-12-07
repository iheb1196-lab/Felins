import {
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  Path,
  PerspectiveCamera,
  Scene,
  Shape,
  ShapeUtils,
  Vector2,
  WebGLRenderer,
} from "three";
import { pathToPolygons, pointInPolygon, type Point } from "../lib/svg-path";

/** viewBox of /animals.svg — the flat fallback image uses the same box, so both line up. */
const VIEWBOX = { x: 55, y: 21, w: 97, h: 162 };
/** World units visible vertically (camera framing) and the model's height inside it. */
const VIEW_HEIGHT = 3.2;
const MODEL_HEIGHT = 2.4; // 75 % of the arch, as the fallback image (height: 75 %)
const BASELINE = -VIEW_HEIGHT / 2 + VIEW_HEIGHT * 0.0625; // feet 6.25 % above the bottom
const FOV = 30;

export interface AnimalSceneOptions {
  pathData: string;
  accent: string;
  reducedMotion: boolean;
  /** True while the intro overlay plays: hold the pose until the "fc:reveal" event. */
  waitForReveal: boolean;
  onReady: () => void;
  onLost: () => void;
}

function buildGeometry(pathData: string) {
  const k = MODEL_HEIGHT / VIEWBOX.h;
  const cx = VIEWBOX.x + VIEWBOX.w / 2;
  const bottom = VIEWBOX.y + VIEWBOX.h;

  // Even-odd fill: a polygon nested in an odd number of others is a hole.
  const polys = pathToPolygons(pathData);
  const depth = polys.map((p, i) => polys.filter((q, j) => j !== i && pointInPolygon(p[0], q)).length);
  const toVec = (p: Point[]) => p.map(([x, y]) => new Vector2((x - cx) * k, (bottom - y) * k));

  const shapes: Shape[] = [];
  const shapeOf = new Map<number, Shape>();
  polys.forEach((p, i) => {
    if (depth[i] % 2) return;
    let pts = toVec(p);
    if (!ShapeUtils.isClockWise(pts)) pts = pts.reverse();
    const shape = new Shape(pts);
    shapes.push(shape);
    shapeOf.set(i, shape);
  });
  polys.forEach((p, i) => {
    if (!(depth[i] % 2)) return;
    const parent = polys.findIndex((q, j) => depth[j] === depth[i] - 1 && pointInPolygon(p[0], q));
    const shape = shapeOf.get(parent);
    if (!shape) return;
    let pts = toVec(p);
    if (ShapeUtils.isClockWise(pts)) pts = pts.reverse();
    shape.holes.push(new Path(pts));
  });

  const thickness = 12 * k;
  const geometry = new ExtrudeGeometry(shapes, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.9 * k,
    bevelSize: 0.35 * k,
    bevelSegments: 2,
  });
  geometry.translate(0, 0, -thickness / 2); // rotate around the middle of the slab
  return geometry;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export function mountAnimalScene(host: HTMLElement, opts: AnimalSceneOptions): () => void {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%";
  host.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.set(0, 0, VIEW_HEIGHT / 2 / Math.tan((FOV / 2) * (Math.PI / 180)));

  // Ink faces, gilded sides: reads as the flat logo from the front, reveals depth as it turns.
  const ink = new MeshStandardMaterial({ color: 0x141210, roughness: 0.78, metalness: 0 });
  const gold = new MeshStandardMaterial({
    color: opts.accent,
    roughness: 0.32,
    metalness: 0.45,
    emissive: opts.accent,
    emissiveIntensity: 0.12,
  });
  const geometry = buildGeometry(opts.pathData);
  const mesh = new Mesh(geometry, [ink, gold]);
  const model = new Group();
  model.add(mesh);
  model.position.y = BASELINE;
  scene.add(model);

  scene.add(new HemisphereLight(0xfff4e0, 0x3a2f22, 0.55));
  const key = new DirectionalLight(0xffffff, 1.5);
  key.position.set(2.5, 3, 5);
  const rim = new DirectionalLight(0xffd9a0, 2.6);
  rim.position.set(-4, 1.5, -2);
  const fill = new DirectionalLight(0xfff1dc, 1.2);
  fill.position.set(4, 0.5, 1);
  scene.add(key, rim, fill);

  // --- state -------------------------------------------------------------------------------
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let elapsed = 0; // time since the entrance began (paused while off-screen)
  let entrance: "waiting" | "turn" | "fade" = opts.waitForReveal ? "waiting" : "fade";
  let visible = true;
  let raf = 0;
  let last = 0;
  let readySent = false;

  const pose = (dt: number) => {
    const e = entrance === "waiting" ? 0 : easeOutCubic(Math.min(1, elapsed / 1.6));
    const k = 1 - Math.exp(-dt * 4);
    pointer.x += (pointer.tx - pointer.x) * k;
    pointer.y += (pointer.ty - pointer.y) * k;

    const turn = entrance === "fade" ? 0 : (1 - e) * -1.25;
    const sway = Math.sin(elapsed * 0.5) * 0.3 * e;
    model.rotation.y = turn + sway + pointer.x * 0.45 * e;
    model.rotation.x = pointer.y * 0.12 * e;
    model.position.y = BASELINE + Math.sin(elapsed * 1.2) * 0.012 * e;
    model.scale.setScalar(entrance === "fade" ? 1 : 0.92 + 0.08 * e);
  };

  const render = () => {
    renderer.render(scene, camera);
    if (!readySent) {
      readySent = true;
      opts.onReady();
    }
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    elapsed += dt;
    pose(dt);
    render();
  };

  const shouldRun = () => visible && !document.hidden && !opts.reducedMotion && entrance !== "waiting";
  const sync = () => {
    if (shouldRun() && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    } else if (!shouldRun() && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  // --- sizing ------------------------------------------------------------------------------
  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!raf) render();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  io.observe(host);

  // --- input & lifecycle ---------------------------------------------------------------------
  const onPointer = (ev: PointerEvent) => {
    const r = host.getBoundingClientRect();
    const nx = (ev.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
    const ny = (ev.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2);
    pointer.tx = Math.max(-1, Math.min(1, nx));
    pointer.ty = Math.max(-1, Math.min(1, ny));
  };
  const onReveal = () => {
    if (entrance !== "waiting") return;
    entrance = "turn";
    elapsed = 0;
    sync();
  };
  const onLost = (ev: Event) => {
    ev.preventDefault();
    cancelAnimationFrame(raf);
    raf = 0;
    opts.onLost();
  };

  if (opts.reducedMotion) {
    // One still, three-quarter pose: shows the depth without moving.
    entrance = "fade";
    elapsed = 10;
    model.rotation.y = -0.35;
  } else {
    window.addEventListener("pointermove", onPointer, { passive: true });
    if (entrance === "waiting") {
      window.addEventListener("fc:reveal", onReveal);
      pose(0);
    }
  }
  const revealFallback = window.setTimeout(onReveal, 7000); // never stay stuck if the event is missed
  document.addEventListener("visibilitychange", sync);
  canvas.addEventListener("webglcontextlost", onLost);

  resize();
  sync();

  return () => {
    cancelAnimationFrame(raf);
    raf = 0;
    window.clearTimeout(revealFallback);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("fc:reveal", onReveal);
    document.removeEventListener("visibilitychange", sync);
    canvas.removeEventListener("webglcontextlost", onLost);
    geometry.dispose();
    ink.dispose();
    gold.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}
