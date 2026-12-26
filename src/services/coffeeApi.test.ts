import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse, mockCoffeeFetch } from "../test/fixtures";
import { ApiError, fetchCardapio, fetchCategoria, urlCategoria } from "./coffeeApi";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("services/coffeeApi", () => {
  it("monta as URLs de quentes e gelados", () => {
    expect(urlCategoria("quente")).toBe("https://api.sampleapis.com/coffee/hot");
    expect(urlCategoria("gelado")).toBe("https://api.sampleapis.com/coffee/iced");
  });

  it("carrega e mapeia uma categoria", async () => {
    vi.stubGlobal("fetch", mockCoffeeFetch());
    const gelados = await fetchCategoria("gelado");
    expect(gelados).toHaveLength(3);
    expect(gelados[0]).toMatchObject({ chave: "gelado-1", nome: "Café Gelado", categoria: "gelado" });
  });

  it("carrega o cardápio completo", async () => {
    const fetchMock = mockCoffeeFetch();
    vi.stubGlobal("fetch", fetchMock);
    const cardapio = await fetchCardapio();
    expect(cardapio).toHaveLength(9);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("trata erro HTTP", async () => {
    vi.stubGlobal("fetch", mockCoffeeFetch({ status: 503 }));
    await expect(fetchCardapio()).rejects.toThrow(/Erro 503/);
  });

  it("trata falha de rede", async () => {
    vi.stubGlobal("fetch", mockCoffeeFetch({ falhar: true }));
    await expect(fetchCategoria("quente")).rejects.toThrow(ApiError);
  });

  it("rejeita formato inesperado", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ erro: true })));
    await expect(fetchCategoria("quente")).rejects.toThrow(/Formato inesperado/);
  });
});
