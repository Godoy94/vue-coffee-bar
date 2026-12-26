<script setup lang="ts">
import { ref } from "vue";
import type { Bebida } from "../types/cafe";
import { formatarPreco, rotuloCategoria, traduzirIngrediente } from "../utils/cafe";

defineProps<{
  bebida: Bebida;
  favorito: boolean;
  naComanda: number;
}>();

const emit = defineEmits<{ detalhes: [bebida: Bebida]; favoritar: [chave: string]; adicionar: [bebida: Bebida] }>();

const imagemFalhou = ref(false);
</script>

<template>
  <article class="drink-card" :data-chave="bebida.chave">
    <button type="button" class="drink-media" :aria-label="`Ver detalhes de ${bebida.nome}`" @click="emit('detalhes', bebida)">
      <img
        v-if="bebida.imagem && !imagemFalhou"
        :src="bebida.imagem"
        :alt="bebida.nome"
        loading="lazy"
        @error="imagemFalhou = true"
      />
      <span v-else class="drink-fallback" aria-hidden="true">{{ bebida.categoria === "quente" ? "☕" : "🧊" }}</span>
      <span class="badge" :class="bebida.categoria">{{ bebida.categoria === "quente" ? "☕" : "🧊" }} {{ rotuloCategoria(bebida.categoria) }}</span>
    </button>
    <button
      type="button"
      class="heart-btn"
      :class="{ ativo: favorito }"
      :aria-pressed="favorito"
      :aria-label="favorito ? `Remover ${bebida.nome} dos favoritos` : `Favoritar ${bebida.nome}`"
      @click="emit('favoritar', bebida.chave)"
    >
      {{ favorito ? "♥" : "♡" }}
    </button>
    <div class="drink-body">
      <div class="drink-title">
        <h3>
          <button type="button" class="title-btn" @click="emit('detalhes', bebida)">{{ bebida.nome }}</button>
        </h3>
        <span class="price">{{ formatarPreco(bebida.preco) }}</span>
      </div>
      <ul class="tags" aria-label="Ingredientes">
        <li v-for="ing in bebida.ingredientes" :key="ing" :class="{ opcional: traduzirIngrediente(ing).opcional }">
          {{ traduzirIngrediente(ing).nome }}
        </li>
      </ul>
      <div class="drink-actions">
        <button type="button" class="btn btn-ghost" @click="emit('detalhes', bebida)">Detalhes</button>
        <button type="button" class="btn btn-primary add-btn" @click="emit('adicionar', bebida)">
          + Comanda <span v-if="naComanda" class="qty-badge">{{ naComanda }}</span>
        </button>
      </div>
    </div>
  </article>
</template>
