import { describe, expect, it } from "vitest";
import { resolveSuggestions } from "@/lib/suggestions";

const item = (category: string, name: string, diet: string | null = null) => ({ category, name, diet, price_label: "1,00 €" });

describe("menu suggestions", () => {
  it("only shows picks that are on the menu, with the menu's own data", () => {
    const menu = [item("bagels", "Caprese"), item("coffee", "Matcha Latte")];
    const loved = resolveSuggestions(menu).find((s) => s.id === "loved");
    expect(loved?.items.map((i) => i.name)).toEqual(["Caprese", "Matcha Latte"]);
    expect(loved?.items[0]?.price_label).toBe("1,00 €");
  });

  it("hides a suggestion when none of its picks are on the menu", () => {
    expect(resolveSuggestions([item("coffee", "Espresso")])).toEqual([]);
  });

  it("never lists an item as vegan unless the menu marks it vegan", () => {
    const menu = [item("toasts", "Avocado", "vegan"), item("toasts", "Hummus", null)];
    const vegan = resolveSuggestions(menu).find((s) => s.id === "vegan");
    expect(vegan?.items.map((i) => i.name)).toEqual(["Avocado"]);
  });

  it("does not confuse same-named items in different categories", () => {
    const vegan = resolveSuggestions([item("bagels", "Avocado", "vegan")]).find((s) => s.id === "vegan");
    expect(vegan).toBeUndefined();
  });
});
