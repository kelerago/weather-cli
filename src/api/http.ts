import { REQUEST_TIMEOUT_MS } from "../utils/constants.ts";

export async function fetchJson(url: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  } catch (error) {
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new Error("La consulta a Open-Meteo tardó demasiado. Inténtalo de nuevo.");
    }
    throw new Error("No se pudo conectar con Open-Meteo. Inténtalo de nuevo.");
  }
  if (!response.ok) {
    throw new Error(`Open-Meteo respondió con error (HTTP ${response.status}).`);
  }
  return (await response.json()) as unknown;
}
