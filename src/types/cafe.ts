export type Categoria = "quente" | "gelado";

export interface BebidaApi {
  id: number;
  title: string;
  description: string;
  ingredients: string[];
  image: string;
}

export interface Bebida {
  /** Identificador único combinando categoria e id da API (os ids se repetem entre quentes e gelados). */
  chave: string;
  id: number;
  categoria: Categoria;
  nome: string;
  nomeOriginal: string;
  descricao: string;
  ingredientes: string[];
  imagem: string;
  preco: number;
}

export interface ItemComanda {
  chave: string;
  nome: string;
  categoria: Categoria;
  preco: number;
  quantidade: number;
}
