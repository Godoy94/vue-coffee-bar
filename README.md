# Coffee Bar

Cardápio interativo de cafeteria artesanal construído com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API + composables) e **TypeScript**, consumindo a **SampleAPIs Coffee** (pública, com CORS liberado e sem chave de API).

![Captura de tela do Coffee Bar](docs/screenshot.png)

## Funcionalidades

- **Cardápio completo** com cafés quentes e gelados em cartões com foto, categoria, ingredientes e preço ilustrativo.
- **Filtro por categoria** (todos, quentes, gelados) e **filtro por ingrediente**.
- **Busca** por nome (em português ou no nome original) ou por ingrediente, ignorando acentos.
- **Ordenação** pela ordem do cardápio, por nome ou por preço.
- **Detalhes da bebida** em janela modal com descrição, ingredientes (indicando os opcionais) e ações; fecha com Esc ou clicando fora.
- **Favoritos** salvos no `localStorage`, com filtro "Só favoritos".
- **Comanda** salva no `localStorage`, com quantidade por item, subtotais e total.
- Nomes e ingredientes traduzidos para português, com fallback para o texto original da API.
- **Estados de carregamento, erro com nova tentativa e estado vazio**.
- Layout responsivo e interface em português (pt-BR).

## API utilizada

- `GET https://api.sampleapis.com/coffee/hot`
- `GET https://api.sampleapis.com/coffee/iced`

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">` + composables)
- **TypeScript 6** (modo estrito + `vue-tsc`)
- **Vite 8** + `@vitejs/plugin-vue`
- **Vitest 5** + `@vue/test-utils` + jsdom (testes com `fetch` mockado, sem rede)
- **ESLint 10** + `eslint-plugin-vue` + `typescript-eslint`
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/ (BebidaCard, ComandaPanel, DetalhesModal, StatePanel)
├── composables/ (useLocalStorage)
├── services/ (coffeeApi)
├── types/ (cafe)
├── utils/ (cafe: tradução, filtros, ordenação, comanda)
├── test/ (fixtures)
├── App.vue
├── main.ts
└── style.css
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run lint     # ESLint
npm test         # testes unitários e de componente
npm run build    # checagem de tipos + build de produção
npm run preview  # pré-visualiza o build
```

Nenhuma chave de API é necessária.
