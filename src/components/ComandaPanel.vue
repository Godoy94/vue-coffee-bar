<script setup lang="ts">
import { computed } from "vue";
import type { ItemComanda } from "../types/cafe";
import { formatarPreco, quantidadeComanda, totalComanda } from "../utils/cafe";

const props = defineProps<{
  comanda: ItemComanda[];
}>();

const emit = defineEmits<{ alterar: [chave: string, delta: number]; limpar: [] }>();

const total = computed(() => totalComanda(props.comanda));
const quantidade = computed(() => quantidadeComanda(props.comanda));
</script>

<template>
  <section class="panel comanda" aria-labelledby="titulo-comanda">
    <div class="side-head">
      <h2 id="titulo-comanda">🧾 Sua comanda</h2>
      <span class="count">{{ quantidade }} {{ quantidade === 1 ? "item" : "itens" }}</span>
    </div>
    <p v-if="!comanda.length" class="empty-side muted">
      Sua comanda está vazia. Adicione bebidas do cardápio para montar o pedido.
    </p>
    <template v-else>
      <ul class="comanda-list">
        <li v-for="item in comanda" :key="item.chave" class="comanda-item">
          <div class="comanda-info">
            <span class="comanda-nome">{{ item.categoria === "quente" ? "☕" : "🧊" }} {{ item.nome }}</span>
            <small class="muted">{{ formatarPreco(item.preco) }} cada</small>
          </div>
          <div class="qty">
            <button type="button" class="qty-btn" :aria-label="`Diminuir ${item.nome}`" @click="emit('alterar', item.chave, -1)">−</button>
            <span class="qty-value" aria-live="polite">{{ item.quantidade }}</span>
            <button type="button" class="qty-btn" :aria-label="`Aumentar ${item.nome}`" @click="emit('alterar', item.chave, 1)">+</button>
          </div>
          <span class="comanda-sub">{{ formatarPreco(item.preco * item.quantidade) }}</span>
        </li>
      </ul>
      <div class="comanda-total">
        <span>Total</span>
        <strong>{{ formatarPreco(total) }}</strong>
      </div>
      <button type="button" class="link-btn" @click="emit('limpar')">Limpar comanda</button>
    </template>
    <p class="muted small note">Preços ilustrativos. Comanda e favoritos ficam salvos neste navegador.</p>
  </section>
</template>
