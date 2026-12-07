import { AnimatePresence, motion } from "motion/react";
import { Leaf } from "lucide-react";
import { useState } from "react";
import matcha from "@/assets/matcha.webp.asset.json";
import bagelStack from "@/assets/rutz-bagel-stack.webp.asset.json";
import chocBowl from "@/assets/rutz-choc-bowl.webp.asset.json";
import latte from "@/assets/rutz-latte.webp.asset.json";
import smoothie from "@/assets/smoothie.webp.asset.json";
import toast from "@/assets/toast.webp.asset.json";
import type { SiteContent } from "@/lib/content.functions";
import { copy, type Lang } from "@/lib/i18n";
import { CATEGORIES, type Category } from "@/lib/site";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./shared";

// `real` photos are RÜTZ's own; the others are illustrative until the café sends a photo for that category.
const categoryImage: Record<Category, { url: string; alt: "latte" | "chocBowl" | "bagelStack" | "toast" | "smoothie" | "matcha"; real: boolean }> = {
  coffee: { url: latte.url, alt: "latte", real: true },
  bowls: { url: chocBowl.url, alt: "chocBowl", real: true },
  bagels: { url: bagelStack.url, alt: "bagelStack", real: true },
  toasts: { url: toast.url, alt: "toast", real: false },
  smoothies: { url: smoothie.url, alt: "smoothie", real: false },
  drinks: { url: matcha.url, alt: "matcha", real: false },
};

export function MenuSection({ lang, menu }: { lang: Lang; menu: SiteContent["menu"] }) {
  const t = copy[lang];
  const [active, setActive] = useState<Category | "all">("all");
  const [veganOnly, setVeganOnly] = useState(false);

  const groups = CATEGORIES.filter((c) => active === "all" || active === c)
    .map((c) => ({ category: c, items: menu.filter((m) => m.category === c && (!veganOnly || m.diet === "vegan")) }))
    .filter((g) => g.items.length > 0);

  const chip = (on: boolean) =>
    cn(
      "shrink-0 rounded-full border px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-all duration-300",
      on ? "border-charcoal bg-charcoal text-cream" : "border-charcoal/15 bg-card text-charcoal hover:border-charcoal/50",
    );

  return (
    <section id="menu" className="bg-background px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading kicker={t.menu.kicker} title={t.menu.title} />

        <div className="sticky top-16 z-30 -mx-5 mt-8 bg-background/90 px-5 py-3 backdrop-blur-md sm:top-20 sm:-mx-8 sm:px-8">
          <div role="group" aria-label={t.menu.kicker} className="no-scrollbar flex gap-2 overflow-x-auto">
            <button type="button" aria-pressed={active === "all"} onClick={() => setActive("all")} className={chip(active === "all")}>
              {t.menu.all}
            </button>
            {CATEGORIES.map((c) => (
              <button key={c} type="button" aria-pressed={active === c} onClick={() => setActive(c)} className={chip(active === c)}>
                {t.menu.categories[c]}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={veganOnly}
              onClick={() => setVeganOnly((v) => !v)}
              className={cn(chip(false), "ml-auto gap-1.5", veganOnly && "border-sage bg-sage text-cream hover:border-sage")}
            >
              <Leaf className="mr-1.5 inline size-4" />
              {t.menu.vegan}
            </button>
          </div>
        </div>

        <div className="mt-8 space-y-16">
          {groups.length === 0 && <p className="py-10 text-center text-muted-foreground">{t.menu.empty}</p>}
          <AnimatePresence mode="popLayout">
            {groups.map(({ category, items }) => {
              const img = categoryImage[category];
              return (
                <motion.div
                  key={category}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45 }}
                  className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12"
                >
                  <div className="lg:sticky lg:top-40 lg:self-start">
                    <div className="group relative aspect-[5/4] overflow-hidden rounded-3xl bg-beige lg:aspect-[4/5]">
                      <img
                        src={img.url}
                        alt={t.alts[img.alt]}
                        width={1152}
                        height={1440}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span
                        className={cn(
                          "absolute top-4 left-4 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase",
                          img.real ? "bg-cream/90 text-charcoal" : "bg-charcoal/70 text-cream",
                        )}
                      >
                        {img.real ? t.suggestions.real : t.suggestions.illustrative}
                      </span>
                      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-charcoal/80 to-transparent p-6 pt-20">
                        <h3 className="text-4xl font-medium text-cream italic sm:text-5xl">{t.menu.categories[category]}</h3>
                      </div>
                    </div>
                  </div>
                  <ul className="divide-y divide-border">
                    {items.map((item, i) => {
                      const description = lang === "pt" ? item.description_pt : item.description_en || item.description_pt;
                      return (
                        <motion.li
                          key={item.id}
                          initial={{ opacity: 0, x: 16 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, margin: "-40px" }}
                          transition={{ duration: 0.45, delay: Math.min(i, 6) * 0.05 }}
                          className="group -mx-3 flex gap-4 rounded-2xl px-3 py-4 transition-colors duration-300 hover:bg-beige/50"
                        >
                          {item.image_url && (
                            <img
                              src={item.image_url}
                              alt={item.name}
                              width={80}
                              height={80}
                              loading="lazy"
                              className="size-20 shrink-0 rounded-xl object-cover"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                              <h4 className="font-display text-xl font-medium">
                                {item.name}
                                {item.diet && (
                                  <span className="ml-2 inline-flex translate-y-[-2px] items-center gap-1 rounded-full bg-sage/15 px-2 py-0.5 align-middle font-sans text-[11px] font-semibold text-sage">
                                    <Leaf className="size-3" />
                                    {item.diet === "vegan" ? t.menu.veganBadge : t.menu.vegetarianBadge}
                                  </span>
                                )}
                              </h4>
                              <p className="text-sm font-semibold text-coffee tabular-nums">{item.price_label}</p>
                            </div>
                            {description && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>}
                          </div>
                        </motion.li>
                      );
                    })}
                  </ul>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        <div className="mt-14 space-y-1 rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
          <p>{t.menu.note}</p>
          <p>{t.menu.allergens}</p>
        </div>
      </div>
    </section>
  );
}
