import { asset } from "../lib/asset";

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function request<T>(path: string, method = "GET", body?: FormData | string): Promise<T> {
  const headers = new Headers({ "X-Admin": "1" });
  if (typeof body === "string") headers.set("Content-Type", "application/json");
  const result = await fetch(asset("api/" + path), { method, headers, body, cache: "no-store" });
  if (result.status === 204) return undefined as T;
  if (!result.headers.get("content-type")?.includes("application/json")) {
    throw new ApiError("Le serveur de la boutique est indisponible.", result.status);
  }
  const data = await result.json();
  if (!result.ok) throw new ApiError(data.error || "Impossible de terminer cette action.", result.status);
  return data;
}

export const errorMessage = (err: unknown) =>
  err instanceof ApiError ? err.message : "Connexion au serveur impossible. Réessayez dans un instant.";
