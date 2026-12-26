import { vi } from "vitest";
import type { BebidaApi } from "../types/cafe";

export function jsonResponse(body: unknown, status = 200): Response {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as unknown as Response;
}

export const QUENTES: BebidaApi[] = [
  { id: 1, title: "Black Coffee", description: "Café coado simples.", ingredients: ["Coffee"], image: "https://img.test/1.jpg" },
  { id: 2, title: "Latte", description: "Espresso com leite vaporizado.", ingredients: ["Espresso", "Steamed milk"], image: "https://img.test/2.jpg" },
  { id: 3, title: "Caramel Latte", description: "Latte com caramelo.", ingredients: ["Espresso", "Steamed milk", "Caramel syrup"], image: "https://img.test/3.jpg" },
  { id: 4, title: "Cappuccino", description: "Espresso, leite e espuma.", ingredients: ["Espresso", "Steamed milk", "Foam"], image: "https://img.test/4.jpg" },
  { id: 8, title: "Mocha", description: "Espresso com chocolate.", ingredients: ["Espresso", "Steamed milk", "Chocolate"], image: "https://img.test/8.jpg" },
  { id: 9, title: "Hot Chocolate", description: "Chocolate quente.", ingredients: ["Chocolate", "Milk"], image: "" },
];

export const GELADOS: BebidaApi[] = [
  { id: 1, title: "Iced Coffee", description: "Café com gelo.", ingredients: ["Coffee", "Ice", "Sugar*", "Cream*"], image: "https://img.test/i1.jpg" },
  { id: 3, title: "Cold Brew", description: "Infusão longa a frio.", ingredients: ["Long steeped coffee", "Ice"], image: "https://img.test/i3.jpg" },
  { id: 6, title: "Mazagran", description: "Café com limão.", ingredients: ["Coffee", "Sugar", "Lemon", "Rum*"], image: "https://img.test/i6.jpg" },
];

export function mockCoffeeFetch(options: { status?: number; falhar?: boolean } = {}) {
  return vi.fn(async (input: string | URL | Request) => {
    if (options.falhar) throw new TypeError("offline");
    const url = String(input);
    if (options.status && options.status >= 400) return jsonResponse({}, options.status);
    if (url.endsWith("/coffee/hot")) return jsonResponse(QUENTES);
    if (url.endsWith("/coffee/iced")) return jsonResponse(GELADOS);
    return jsonResponse({}, 404);
  });
}
