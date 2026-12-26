<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import type { Bebida } from "../types/cafe";
import { formatarPreco, rotuloCategoria, traduzirIngrediente } from "../utils/cafe";

defineProps<{
  bebida: Bebida;
  favorito: boolean;
}>();

const emit = defineEmits<{ fechar: []; favoritar: [chave: string]; adicionar: [bebida: Bebida] }>();

const imagemFalhou = ref(false);

function aoTeclar(e: KeyboardEvent) {
  if (e.key === "Escape") emit("fechar");
}

onMounted(() => window.addEventListener("keydown", aoTeclar));
onBeforeUnmount(() => window.removeEventListener("keydown", aoTeclar));
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('fechar')">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="titulo-detalhe">
      <button type="button" class="modal-close" aria-label="Fechar detalhes" @click="emit('fechar')">✕</button>
      <div class="modal-media">
        <img v-if="bebida.imagem && !imagemFalhou" :src="bebida.imagem" :alt="bebida.nome" @error="imagemFalhou = true" />
        <span v-else class="drink-fallback" aria-hidden="true">{{ bebida.categoria === "quente" ? "☕" : "🧊" }}</span>
      </div>
      <div class="modal-body">
        <p class="eyebrow">{{ rotuloCategoria(bebida.categoria) }} · {{ bebida.nomeOriginal }}</p>
        <h2 id="titulo-detalhe">{{ bebida.nome }}</h2>
        <p class="modal-price">{{ formatarPreco(bebida.preco) }}</p>
        <p class="modal-desc">{{ bebida.descricao }}</p>
        <h3 class="modal-subtitle">Ingredientes</h3>
        <ul class="tags">
          <li v-for="ing in bebida.ingredientes" :key="ing" :class="{ opcional: traduzirIngrediente(ing).opcional }">
            {{ traduzirIngrediente(ing).nome }}<template v-if="traduzirIngrediente(ing).opcional"> (opcional)</template>
          </li>
        </ul>
        <div class="modal-actions">
          <button type="button" class="btn" :class="{ 'btn-fav': favorito }" :aria-pressed="favorito" @click="emit('favoritar', bebida.chave)">
            {{ favorito ? "♥ Favorito" : "♡ Favoritar" }}
          </button>
          <button type="button" class="btn btn-primary" @click="emit('adicionar', bebida)">Adicionar à comanda</button>
        </div>
      </div>
    </div>
  </div>
</template>
