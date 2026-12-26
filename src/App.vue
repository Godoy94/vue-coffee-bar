<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import BebidaCard from "./components/BebidaCard.vue";
import ComandaPanel from "./components/ComandaPanel.vue";
import DetalhesModal from "./components/DetalhesModal.vue";
import StatePanel from "./components/StatePanel.vue";
import { useLocalStorage } from "./composables/useLocalStorage";
import { fetchCardapio } from "./services/coffeeApi";
import type { Bebida, Categoria, ItemComanda } from "./types/cafe";
import {
  adicionarItem,
  alterarQuantidade,
  alternarFavorito,
  filtrarBebidas,
  ingredientesDisponiveis,
  ordenarBebidas,
  quantidadeComanda,
  type Ordenacao,
} from "./utils/cafe";

const cardapio = ref<Bebida[]>([]);
const carregando = ref(true);
const erro = ref<string | null>(null);

const busca = ref("");
const categoria = ref<Categoria | "todos">("todos");
const ingrediente = ref("");
const apenasFavoritos = ref(false);
const ordem = ref<Ordenacao>("cardapio");

const detalhe = ref<Bebida | null>(null);

const favoritos = useLocalStorage<string[]>("coffee-bar:favoritos", []);
const comanda = useLocalStorage<ItemComanda[]>("coffee-bar:comanda", []);

const ingredientes = computed(() => ingredientesDisponiveis(cardapio.value));
const visiveis = computed(() =>
  ordenarBebidas(
    filtrarBebidas(
      cardapio.value,
      { busca: busca.value, categoria: categoria.value, ingrediente: ingrediente.value, apenasFavoritos: apenasFavoritos.value },
      favoritos.value,
    ),
    ordem.value,
  ),
);
const totalQuentes = computed(() => cardapio.value.filter((b) => b.categoria === "quente").length);
const totalGelados = computed(() => cardapio.value.filter((b) => b.categoria === "gelado").length);
const itensComanda = computed(() => quantidadeComanda(comanda.value));
const filtrosAtivos = computed(
  () => !!busca.value || categoria.value !== "todos" || !!ingrediente.value || apenasFavoritos.value,
);

function quantidadeNaComanda(chave: string): number {
  return comanda.value.find((i) => i.chave === chave)?.quantidade ?? 0;
}

async function carregar() {
  carregando.value = true;
  erro.value = null;
  try {
    cardapio.value = await fetchCardapio();
  } catch (err) {
    erro.value = err instanceof Error ? err.message : "Erro ao carregar o cardápio.";
  } finally {
    carregando.value = false;
  }
}

function limparFiltros() {
  busca.value = "";
  categoria.value = "todos";
  ingrediente.value = "";
  apenasFavoritos.value = false;
}

function favoritar(chave: string) {
  favoritos.value = alternarFavorito(favoritos.value, chave);
}

function adicionar(bebida: Bebida) {
  comanda.value = adicionarItem(comanda.value, bebida);
}

onMounted(carregar);
</script>

<template>
  <div class="app-shell">
    <header class="hero">
      <div class="hero-inner">
        <div class="brand">
          <span class="logo" aria-hidden="true">☕</span>
          <div>
            <h1>Coffee Bar</h1>
            <p class="subtitle">Cardápio de cafeteria artesanal · cafés quentes e gelados</p>
          </div>
        </div>
        <div class="hero-stats">
          <span><strong>{{ totalQuentes }}</strong> quentes</span>
          <span><strong>{{ totalGelados }}</strong> gelados</span>
          <span><strong>{{ favoritos.length }}</strong> {{ favoritos.length === 1 ? "favorito" : "favoritos" }}</span>
          <span><strong>{{ itensComanda }}</strong> na comanda</span>
        </div>
      </div>
    </header>

    <main class="layout">
      <div class="main-col">
        <section class="panel filters" aria-label="Filtros do cardápio">
          <div class="field field-search">
            <label for="busca-bebida">Buscar</label>
            <input id="busca-bebida" v-model="busca" type="search" placeholder="Nome ou ingrediente" autocomplete="off" />
          </div>
          <div class="field">
            <span class="label" id="rotulo-categoria">Categoria</span>
            <div class="segmented" role="group" aria-labelledby="rotulo-categoria">
              <button type="button" :class="{ ativo: categoria === 'todos' }" :aria-pressed="categoria === 'todos'" @click="categoria = 'todos'">Todos</button>
              <button type="button" :class="{ ativo: categoria === 'quente' }" :aria-pressed="categoria === 'quente'" @click="categoria = 'quente'">☕ Quentes</button>
              <button type="button" :class="{ ativo: categoria === 'gelado' }" :aria-pressed="categoria === 'gelado'" @click="categoria = 'gelado'">🧊 Gelados</button>
            </div>
          </div>
          <div class="field">
            <label for="filtro-ingrediente">Ingrediente</label>
            <select id="filtro-ingrediente" v-model="ingrediente">
              <option value="">Todos os ingredientes</option>
              <option v-for="ing in ingredientes" :key="ing" :value="ing">{{ ing }}</option>
            </select>
          </div>
          <div class="field">
            <label for="ordem-bebidas">Ordenar</label>
            <select id="ordem-bebidas" v-model="ordem">
              <option value="cardapio">Ordem do cardápio</option>
              <option value="nome">Nome (A–Z)</option>
              <option value="menor-preco">Menor preço</option>
              <option value="maior-preco">Maior preço</option>
            </select>
          </div>
          <div class="field field-actions">
            <button
              type="button"
              class="btn fav-toggle"
              :class="{ 'btn-fav': apenasFavoritos }"
              :aria-pressed="apenasFavoritos"
              @click="apenasFavoritos = !apenasFavoritos"
            >
              ♥ Só favoritos
            </button>
            <button v-if="filtrosAtivos" type="button" class="link-btn" @click="limparFiltros">Limpar filtros</button>
          </div>
        </section>

        <section class="menu" aria-labelledby="titulo-cardapio" aria-live="polite">
          <div class="menu-head">
            <h2 id="titulo-cardapio">Cardápio</h2>
            <span v-if="!carregando && !erro" class="muted">{{ visiveis.length }} de {{ cardapio.length }} bebidas</span>
          </div>
          <StatePanel v-if="carregando" kind="loading" message="Preparando o cardápio…" />
          <StatePanel v-else-if="erro" kind="error" :message="erro" @retry="carregar" />
          <StatePanel v-else-if="!cardapio.length" kind="empty" message="O cardápio está vazio no momento." />
          <div v-else-if="!visiveis.length" class="panel">
            <StatePanel kind="empty" message="Nenhuma bebida encontrada com esses filtros." />
            <div class="center"><button type="button" class="btn" @click="limparFiltros">Limpar filtros</button></div>
          </div>
          <div v-else class="drink-grid">
            <BebidaCard
              v-for="bebida in visiveis"
              :key="bebida.chave"
              :bebida="bebida"
              :favorito="favoritos.includes(bebida.chave)"
              :na-comanda="quantidadeNaComanda(bebida.chave)"
              @detalhes="detalhe = $event"
              @favoritar="favoritar"
              @adicionar="adicionar"
            />
          </div>
        </section>
      </div>

      <aside class="side-col">
        <ComandaPanel :comanda="comanda" @alterar="(chave, delta) => (comanda = alterarQuantidade(comanda, chave, delta))" @limpar="comanda = []" />
      </aside>
    </main>

    <DetalhesModal
      v-if="detalhe"
      :bebida="detalhe"
      :favorito="favoritos.includes(detalhe.chave)"
      @fechar="detalhe = null"
      @favoritar="favoritar"
      @adicionar="adicionar"
    />

    <footer class="footer">
      Cardápio de <a href="https://sampleapis.com/api-list/coffee" target="_blank" rel="noopener">SampleAPIs Coffee</a> · Projeto de portfólio em Vue 3.5 + TypeScript
    </footer>
  </div>
</template>
