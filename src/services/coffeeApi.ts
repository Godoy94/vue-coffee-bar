import type { Bebida, BebidaApi, Categoria } from "../types/cafe";
import { mapearBebida } from "../utils/cafe";

export const COFFEE_BASE = "https://api.sampleapis.com/coffee";

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function urlCategoria(categoria: Categoria): string {
  return `${COFFEE_BASE}/${categoria === "quente" ? "hot" : "iced"}`;
}

export async function fetchCategoria(categoria: Categoria, signal?: AbortSignal): Promise<Bebida[]> {
  let response: Response;
  try {
    response = await fetch(urlCategoria(categoria), { signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Sem conexão com o cardápio. Verifique sua internet e tente novamente.");
  }
  if (!response.ok) throw new ApiError(`Erro ${response.status} ao carregar o cardápio.`, response.status);
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError("A resposta do cardápio não é um JSON válido.");
  }
  if (!Array.isArray(data)) throw new ApiError("Formato inesperado na resposta do cardápio.");
  return (data as BebidaApi[])
    .filter((item) => item && typeof item.id === "number" && typeof item.title === "string")
    .map((item) => mapearBebida(item, categoria));
}

/** Carrega cafés quentes e gelados em paralelo. */
export async function fetchCardapio(signal?: AbortSignal): Promise<Bebida[]> {
  const [quentes, gelados] = await Promise.all([fetchCategoria("quente", signal), fetchCategoria("gelado", signal)]);
  return [...quentes, ...gelados];
}
