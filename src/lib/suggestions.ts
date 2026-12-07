import type { Category } from "./site";

// Pairings shown to visitors. They only name items; prices and availability always come from the menu table,
// so a pick the staff removes simply drops out. `veganOnly` picks must also be marked vegan there.
export type SuggestionId = "loved" | "brunch" | "sweet" | "vegan";
type Pick = readonly [Category, string];

export const SUGGESTIONS: ReadonlyArray<{ id: SuggestionId; veganOnly?: true; picks: ReadonlyArray<Pick> }> = [
  // Each of these four is named in a Tripadvisor review quoted in src/lib/site.ts.
  { id: "loved", picks: [["bowls", "Açaí Bowl"], ["bagels", "Caprese"], ["smoothies", "Iron Man"], ["coffee", "Matcha Latte"]] },
  { id: "brunch", picks: [["bagels", "Salmon Avocado"], ["coffee", "Matcha Latte"]] },
  { id: "sweet", picks: [["bowls", "Chocolate Peanut Butter"], ["coffee", "Caramel Latte"]] },
  { id: "vegan", veganOnly: true, picks: [["toasts", "Avocado"], ["toasts", "Hummus"]] },
];

type MenuLike = { category: string; name: string; diet: string | null };

export function resolveSuggestions<T extends MenuLike>(menu: T[]): Array<{ id: SuggestionId; items: T[] }> {
  return SUGGESTIONS.map((s) => ({
    id: s.id,
    items: s.picks.flatMap(([category, name]) => {
      const item = menu.find((m) => m.category === category && m.name.toLowerCase() === name.toLowerCase());
      return item && (!s.veganOnly || item.diet === "vegan") ? [item] : [];
    }),
  })).filter((s) => s.items.length > 0);
}
