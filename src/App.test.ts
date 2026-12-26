import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { mockCoffeeFetch } from "./test/fixtures";

type Wrapper = ReturnType<typeof mount>;

async function mountApp() {
  const wrapper = mount(App, { attachTo: document.body });
  await flushPromises();
  return wrapper;
}

function nomes(wrapper: Wrapper): string[] {
  return wrapper.findAll(".drink-card h3").map((h) => h.text());
}

async function clicarCategoria(wrapper: Wrapper, texto: string) {
  await wrapper.findAll(".segmented button").find((b) => b.text().includes(texto))!.trigger("click");
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", mockCoffeeFetch());
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("App — Coffee Bar", () => {
  it("carrega o cardápio de quentes e gelados", async () => {
    const wrapper = await mountApp();
    expect(wrapper.find("h1").text()).toBe("Coffee Bar");
    expect(wrapper.findAll(".drink-card")).toHaveLength(9);
    expect(wrapper.find(".hero-stats").text()).toContain("6 quentes");
    expect(wrapper.find(".hero-stats").text()).toContain("3 gelados");
    expect(nomes(wrapper)).toContain("Café Preto");
  });

  it("mostra o estado de carregamento", async () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => {})));
    const wrapper = mount(App);
    await wrapper.vm.$nextTick();
    expect(wrapper.find(".state-loading").exists()).toBe(true);
  });

  it("mostra erro e permite tentar novamente", async () => {
    vi.stubGlobal("fetch", mockCoffeeFetch({ falhar: true }));
    const wrapper = await mountApp();
    expect(wrapper.find(".state-error").text()).toContain("Sem conexão");
    vi.stubGlobal("fetch", mockCoffeeFetch());
    await wrapper.find(".state-error button").trigger("click");
    await flushPromises();
    expect(wrapper.findAll(".drink-card")).toHaveLength(9);
  });

  it("filtra por categoria", async () => {
    const wrapper = await mountApp();
    await clicarCategoria(wrapper, "Gelados");
    expect(wrapper.findAll(".drink-card")).toHaveLength(3);
    expect(nomes(wrapper)).toEqual(["Café Gelado", "Cold Brew", "Mazagran"]);
    await clicarCategoria(wrapper, "Quentes");
    expect(wrapper.findAll(".drink-card")).toHaveLength(6);
  });

  it("filtra por ingrediente", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#filtro-ingrediente").setValue("Leite vaporizado");
    expect(nomes(wrapper)).toEqual(["Latte", "Latte Caramelo", "Cappuccino", "Mocha"]);
  });

  it("busca por nome ou ingrediente", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#busca-bebida").setValue("caramelo");
    expect(nomes(wrapper)).toEqual(["Latte Caramelo"]);
    await wrapper.find("#busca-bebida").setValue("chocolate");
    expect(nomes(wrapper)).toEqual(["Mocha", "Chocolate Quente"]);
  });

  it("mostra estado vazio e limpa os filtros", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#busca-bebida").setValue("pizza");
    expect(wrapper.find(".state-empty").text()).toContain("Nenhuma bebida encontrada");
    await wrapper.find(".menu .btn").trigger("click");
    expect(wrapper.findAll(".drink-card")).toHaveLength(9);
  });

  it("ordena por nome", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#ordem-bebidas").setValue("nome");
    expect(nomes(wrapper)[0]).toBe("Café Gelado");
  });

  it("abre os detalhes com descrição e ingredientes opcionais", async () => {
    const wrapper = await mountApp();
    await wrapper.find('[data-chave="gelado-1"] .drink-media').trigger("click");
    const modal = wrapper.find(".modal");
    expect(modal.exists()).toBe(true);
    expect(modal.find("#titulo-detalhe").text()).toBe("Café Gelado");
    expect(modal.text()).toContain("Café com gelo.");
    expect(modal.text()).toContain("Açúcar (opcional)");
    await modal.find(".modal-close").trigger("click");
    expect(wrapper.find(".modal").exists()).toBe(false);
  });

  it("fecha os detalhes com a tecla Escape", async () => {
    const wrapper = await mountApp();
    await wrapper.find('[data-chave="quente-2"] .title-btn').trigger("click");
    expect(wrapper.find(".modal").exists()).toBe(true);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await wrapper.vm.$nextTick();
    expect(wrapper.find(".modal").exists()).toBe(false);
  });

  it("favorita bebidas e persiste no localStorage", async () => {
    const wrapper = await mountApp();
    await wrapper.find('[data-chave="quente-4"] .heart-btn').trigger("click");
    expect(wrapper.find('[data-chave="quente-4"] .heart-btn').text()).toBe("♥");
    expect(JSON.parse(localStorage.getItem("coffee-bar:favoritos") ?? "[]")).toEqual(["quente-4"]);
    await wrapper.find(".fav-toggle").trigger("click");
    expect(nomes(wrapper)).toEqual(["Cappuccino"]);
  });

  it("favorita a partir dos detalhes", async () => {
    const wrapper = await mountApp();
    await wrapper.find('[data-chave="gelado-3"] .title-btn').trigger("click");
    await wrapper.find(".modal-actions .btn").trigger("click");
    expect(wrapper.find(".modal-actions .btn").text()).toContain("Favorito");
    expect(wrapper.find(".hero-stats").text()).toContain("1 favorito");
  });

  it("adiciona itens à comanda, altera quantidades e calcula o total", async () => {
    const wrapper = await mountApp();
    expect(wrapper.find(".comanda .empty-side").exists()).toBe(true);
    await wrapper.find('[data-chave="quente-2"] .add-btn').trigger("click");
    await wrapper.find('[data-chave="quente-2"] .add-btn').trigger("click");
    await wrapper.find('[data-chave="gelado-3"] .add-btn').trigger("click");
    expect(wrapper.findAll(".comanda-item")).toHaveLength(2);
    expect(wrapper.find(".comanda .count").text()).toBe("3 itens");
    expect(wrapper.find('[data-chave="quente-2"] .qty-badge').text()).toBe("2");
    // Latte: 8 + 2*1,5 = 11; Cold Brew gelado: 12 + 2*1,5 = 15 → total 37
    expect(wrapper.find(".comanda-total").text().replace(/\u00a0/g, " ")).toContain("R$ 37,00");
    await wrapper.find('[aria-label="Diminuir Latte"]').trigger("click");
    expect(wrapper.find(".comanda .count").text()).toBe("2 itens");
    await wrapper.find('[aria-label="Aumentar Cold Brew"]').trigger("click");
    expect(wrapper.find(".comanda .count").text()).toBe("3 itens");
    expect(JSON.parse(localStorage.getItem("coffee-bar:comanda") ?? "[]")).toHaveLength(2);
  });

  it("restaura a comanda salva e permite limpá-la", async () => {
    localStorage.setItem(
      "coffee-bar:comanda",
      JSON.stringify([{ chave: "quente-1", nome: "Café Preto", categoria: "quente", preco: 9.5, quantidade: 2 }]),
    );
    const wrapper = await mountApp();
    expect(wrapper.find(".comanda-item").text()).toContain("Café Preto");
    await wrapper.find(".comanda .link-btn").trigger("click");
    expect(wrapper.find(".comanda .empty-side").exists()).toBe(true);
  });

  it("adiciona à comanda pelos detalhes", async () => {
    const wrapper = await mountApp();
    await wrapper.find('[data-chave="quente-8"] .title-btn').trigger("click");
    await wrapper.find(".modal-actions .btn-primary").trigger("click");
    expect(wrapper.find(".comanda-item").text()).toContain("Mocha");
  });
});
