import { describe, expect, it } from "vitest";
import { GELADOS, QUENTES } from "../test/fixtures";
import type { Bebida } from "../types/cafe";
import {
  adicionarItem,
  alterarQuantidade,
  alternarFavorito,
  calcularPreco,
  filtrarBebidas,
  formatarPreco,
  ingredientesDisponiveis,
  mapearBebida,
  normalizar,
  ordenarBebidas,
  quantidadeComanda,
  totalComanda,
  traduzirIngrediente,
  traduzirNome,
} from "./cafe";

const bebidas: Bebida[] = [...QUENTES.map((b) => mapearBebida(b, "quente")), ...GELADOS.map((b) => mapearBebida(b, "gelado"))];
const semFiltro = { busca: "", categoria: "todos" as const, ingrediente: "", apenasFavoritos: false };

describe("utils/cafe", () => {
  it("traduz nomes e ingredientes, marcando opcionais", () => {
    expect(traduzirNome("Black Coffee")).toBe("Café Preto");
    expect(traduzirNome("Desconhecido")).toBe("Desconhecido");
    expect(traduzirIngrediente("Steamed milk")).toEqual({ nome: "Leite vaporizado", opcional: false });
    expect(traduzirIngrediente("Sugar*")).toEqual({ nome: "Açúcar", opcional: true });
  });

  it("gera chaves únicas entre quentes e gelados com o mesmo id", () => {
    const quente = mapearBebida(QUENTES[0], "quente");
    const gelado = mapearBebida(GELADOS[0], "gelado");
    expect(quente.id).toBe(gelado.id);
    expect(quente.chave).toBe("quente-1");
    expect(gelado.chave).toBe("gelado-1");
  });

  it("calcula preço ilustrativo e formata em reais", () => {
    expect(calcularPreco("quente", ["Coffee"])).toBe(9.5);
    expect(calcularPreco("gelado", ["Coffee", "Ice"])).toBe(15);
    expect(formatarPreco(9.5).replace(/\u00a0/g, " ")).toBe("R$ 9,50");
  });

  it("normaliza acentos e caixa", () => {
    expect(normalizar("  Café ")).toBe("cafe");
  });

  it("lista ingredientes disponíveis traduzidos e ordenados", () => {
    const lista = ingredientesDisponiveis(bebidas);
    expect(lista).toContain("Leite vaporizado");
    expect(lista).toContain("Açúcar");
    expect([...lista].sort((a, b) => a.localeCompare(b, "pt-BR"))).toEqual(lista);
  });

  it("filtra por categoria, ingrediente, busca e favoritos", () => {
    expect(filtrarBebidas(bebidas, semFiltro)).toHaveLength(9);
    expect(filtrarBebidas(bebidas, { ...semFiltro, categoria: "gelado" })).toHaveLength(3);
    expect(filtrarBebidas(bebidas, { ...semFiltro, ingrediente: "Leite vaporizado" }).map((b) => b.nome)).toEqual([
      "Latte",
      "Latte Caramelo",
      "Cappuccino",
      "Mocha",
    ]);
    expect(filtrarBebidas(bebidas, { ...semFiltro, busca: "CARAMELO" })).toHaveLength(1);
    expect(filtrarBebidas(bebidas, { ...semFiltro, busca: "cold brew" })[0].nome).toBe("Cold Brew");
    expect(filtrarBebidas(bebidas, { ...semFiltro, apenasFavoritos: true }, ["gelado-3"]).map((b) => b.chave)).toEqual(["gelado-3"]);
  });

  it("ordena por nome e preço", () => {
    expect(ordenarBebidas(bebidas, "nome")[0].nome).toBe("Café Gelado");
    const menor = ordenarBebidas(bebidas, "menor-preco");
    expect(menor[0].preco).toBeLessThanOrEqual(menor[menor.length - 1].preco);
    const maior = ordenarBebidas(bebidas, "maior-preco");
    expect(maior[0].preco).toBeGreaterThanOrEqual(maior[maior.length - 1].preco);
    expect(ordenarBebidas(bebidas, "cardapio")).toEqual(bebidas);
  });

  it("alterna favoritos", () => {
    expect(alternarFavorito([], "quente-2")).toEqual(["quente-2"]);
    expect(alternarFavorito(["quente-2"], "quente-2")).toEqual([]);
  });

  it("gerencia a comanda: adiciona, soma quantidades, remove ao zerar e calcula total", () => {
    const latte = bebidas[1];
    let comanda = adicionarItem([], latte);
    comanda = adicionarItem(comanda, latte);
    comanda = adicionarItem(comanda, bebidas[6]);
    expect(comanda).toHaveLength(2);
    expect(comanda[0].quantidade).toBe(2);
    expect(quantidadeComanda(comanda)).toBe(3);
    expect(totalComanda(comanda)).toBe(latte.preco * 2 + bebidas[6].preco);
    comanda = alterarQuantidade(comanda, latte.chave, -1);
    expect(comanda[0].quantidade).toBe(1);
    comanda = alterarQuantidade(comanda, latte.chave, -1);
    expect(comanda.find((i) => i.chave === latte.chave)).toBeUndefined();
  });
});
