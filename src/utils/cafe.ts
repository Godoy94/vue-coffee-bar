import type { Bebida, BebidaApi, Categoria, ItemComanda } from "../types/cafe";

const NOMES: Record<string, string> = {
  "Black Coffee": "Café Preto",
  Latte: "Latte",
  "Caramel Latte": "Latte Caramelo",
  Cappuccino: "Cappuccino",
  Americano: "Americano",
  Espresso: "Espresso",
  Macchiato: "Macchiato",
  Mocha: "Mocha",
  "Hot Chocolate": "Chocolate Quente",
  "Chai Latte": "Chai Latte",
  "Matcha Latte": "Matcha Latte",
  "Seasonal Brew": "Café da Estação",
  "Black Tea": "Chá Preto",
  "Iced Latte": "Latte Gelado",
  "Iced Mocha Latte": "Mocha Latte Gelado",
  "Blended Caramel Coffee": "Café Batido com Caramelo",
  "Blended Mocha Coffee": "Café Batido com Mocha",
  "Orange Juice": "Suco de Laranja",
  "Frozen Lemonade": "Limonada Frozen",
  Lemonade: "Limonada",
  "Iced Coffee": "Café Gelado",
  "Iced Espresso": "Espresso Gelado",
  "Cold Brew": "Cold Brew",
  Frappuccino: "Frappuccino",
  Nitro: "Nitro Cold Brew",
  Mazagran: "Mazagran",
};

const INGREDIENTES: Record<string, string> = {
  Coffee: "Café",
  Espresso: "Espresso",
  Milk: "Leite",
  "Steamed milk": "Leite vaporizado",
  Ice: "Gelo",
  Chocolate: "Chocolate",
  "Caramel syrup": "Xarope de caramelo",
  Foam: "Espuma",
  Tea: "Chá",
  "Hot water": "Água quente",
  Ginger: "Gengibre",
  Cardamom: "Cardamomo",
  Cinnamon: "Canela",
  "Matcha powder": "Matcha em pó",
  Syrup: "Xarope",
  "Caramel sauce": "Calda de caramelo",
  Cocoa: "Cacau",
  "Fresh oranges": "Laranjas frescas",
  "Sparkling water": "Água com gás",
  Honey: "Mel",
  "Long steeped coffee": "Café de infusão longa",
  "Blended ice": "Gelo batido",
  "Nitrogen bubbles": "Nitrogênio",
  Sugar: "Açúcar",
  Lemon: "Limão",
  "Lemon juice": "Suco de limão",
  Rum: "Rum",
  Cream: "Creme de leite",
  "Whipped cream": "Chantilly",
  Whip: "Chantilly",
};

export function traduzirNome(titulo: string): string {
  return NOMES[titulo] ?? titulo;
}

/** Traduz o ingrediente e indica quando ele é opcional (marcado com * na API). */
export function traduzirIngrediente(ingrediente: string): { nome: string; opcional: boolean } {
  const opcional = ingrediente.trim().endsWith("*");
  const base = ingrediente.trim().replace(/\*+$/, "");
  return { nome: INGREDIENTES[base] ?? base, opcional };
}

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Preço ilustrativo em reais, derivado da categoria e da quantidade de ingredientes. */
export function calcularPreco(categoria: Categoria, ingredientes: string[]): number {
  const base = categoria === "gelado" ? 12 : 8;
  return base + Math.min(ingredientes.length, 6) * 1.5;
}

export function formatarPreco(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function chaveBebida(categoria: Categoria, id: number): string {
  return `${categoria}-${id}`;
}

export function mapearBebida(item: BebidaApi, categoria: Categoria): Bebida {
  const ingredientes = Array.isArray(item.ingredients) ? item.ingredients : [];
  return {
    chave: chaveBebida(categoria, item.id),
    id: item.id,
    categoria,
    nome: traduzirNome(item.title),
    nomeOriginal: item.title,
    descricao: item.description ?? "",
    ingredientes,
    imagem: item.image ?? "",
    preco: calcularPreco(categoria, ingredientes),
  };
}

export function rotuloCategoria(categoria: Categoria): string {
  return categoria === "quente" ? "Quente" : "Gelado";
}

export function ingredientesDisponiveis(bebidas: Bebida[]): string[] {
  const set = new Set<string>();
  for (const b of bebidas) for (const i of b.ingredientes) set.add(traduzirIngrediente(i).nome);
  return [...set].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export interface Filtros {
  busca: string;
  categoria: Categoria | "todos";
  ingrediente: string;
  apenasFavoritos: boolean;
}

export function filtrarBebidas(bebidas: Bebida[], filtros: Filtros, favoritos: string[] = []): Bebida[] {
  const termo = normalizar(filtros.busca);
  return bebidas.filter((b) => {
    if (filtros.categoria !== "todos" && b.categoria !== filtros.categoria) return false;
    if (filtros.ingrediente && !b.ingredientes.some((i) => traduzirIngrediente(i).nome === filtros.ingrediente)) return false;
    if (filtros.apenasFavoritos && !favoritos.includes(b.chave)) return false;
    if (!termo) return true;
    const alvo = normalizar([b.nome, b.nomeOriginal, ...b.ingredientes.map((i) => traduzirIngrediente(i).nome)].join(" "));
    return alvo.includes(termo);
  });
}

export type Ordenacao = "cardapio" | "nome" | "menor-preco" | "maior-preco";

export function ordenarBebidas(bebidas: Bebida[], ordem: Ordenacao): Bebida[] {
  const lista = [...bebidas];
  if (ordem === "nome") return lista.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  if (ordem === "menor-preco") return lista.sort((a, b) => a.preco - b.preco || a.nome.localeCompare(b.nome, "pt-BR"));
  if (ordem === "maior-preco") return lista.sort((a, b) => b.preco - a.preco || a.nome.localeCompare(b.nome, "pt-BR"));
  return lista;
}

export function alternarFavorito(favoritos: string[], chave: string): string[] {
  return favoritos.includes(chave) ? favoritos.filter((f) => f !== chave) : [...favoritos, chave];
}

export function adicionarItem(comanda: ItemComanda[], bebida: Bebida): ItemComanda[] {
  const existente = comanda.find((i) => i.chave === bebida.chave);
  if (existente) {
    return comanda.map((i) => (i.chave === bebida.chave ? { ...i, quantidade: i.quantidade + 1 } : i));
  }
  return [...comanda, { chave: bebida.chave, nome: bebida.nome, categoria: bebida.categoria, preco: bebida.preco, quantidade: 1 }];
}

export function alterarQuantidade(comanda: ItemComanda[], chave: string, delta: number): ItemComanda[] {
  return comanda
    .map((i) => (i.chave === chave ? { ...i, quantidade: i.quantidade + delta } : i))
    .filter((i) => i.quantidade > 0);
}

export function totalComanda(comanda: ItemComanda[]): number {
  return Math.round(comanda.reduce((s, i) => s + i.preco * i.quantidade, 0) * 100) / 100;
}

export function quantidadeComanda(comanda: ItemComanda[]): number {
  return comanda.reduce((s, i) => s + i.quantidade, 0);
}
