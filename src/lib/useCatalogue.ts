import { useEffect, useState } from "react";
import { asset } from "./asset";
import { staticProducts, type Product } from "./catalogue";

type Snapshot =
  | { status: "loading" | "error"; products: null }
  | { status: "live" | "static"; products: Product[] };

async function load(signal: AbortSignal): Promise<Snapshot> {
  const response = await fetch(asset("api/products"), { signal, cache: "no-store" });
  // Static hosting returns either a 404 or the SPA entry page. A failed database
  // request must never bring back deleted products or show old prices.
  const contentType = response.headers.get("content-type") ?? "";
  if ((response.status === 404 && !contentType.includes("json")) || (response.ok && contentType.includes("text/html"))) {
    return { status: "static", products: staticProducts };
  }
  if (!response.ok) throw new Error("Catalogue unavailable");
  const { products } = await response.json();
  if (!Array.isArray(products)) throw new Error("Invalid catalogue");
  return { status: "live", products };
}

export function useCatalogue() {
  const [snapshot, setSnapshot] = useState<Snapshot>({ status: "loading", products: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current: AbortController | undefined;
    const refresh = async () => {
      current?.abort();
      const request = new AbortController();
      current = request;
      const timeout = window.setTimeout(() => request.abort(), 15000);
      try {
        const next = await load(request.signal);
        if (current === request) setSnapshot(next);
      } catch {
        if (current === request) setSnapshot({ status: "error", products: null });
      } finally {
        window.clearTimeout(timeout);
      }
    };
    // Pick up changes made in another tab without resetting the visitor's filters or order.
    const onVisibility = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    void refresh();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      current?.abort();
      current = undefined;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [attempt]);

  function retry() {
    setSnapshot({ status: "loading", products: null });
    setAttempt((n) => n + 1);
  }
  return { ...snapshot, retry };
}
