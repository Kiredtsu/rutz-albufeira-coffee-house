import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import bagelStack from "@/assets/rutz-bagel-stack.webp.asset.json";
import chocBowl from "@/assets/rutz-choc-bowl.webp.asset.json";
import salmonPlate from "@/assets/rutz-salmon-plate.webp.asset.json";
import toast from "@/assets/toast.webp.asset.json";
import type { SiteContent } from "@/lib/content.functions";
import { copy, type Lang } from "@/lib/i18n";
import { resolveSuggestions, type SuggestionId } from "@/lib/suggestions";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./shared";

const images: Record<SuggestionId, { url: string; alt: "bagelStack" | "salmonPlate" | "chocBowl" | "toast"; real: boolean }> = {
  loved: { url: bagelStack.url, alt: "bagelStack", real: true },
  brunch: { url: salmonPlate.url, alt: "salmonPlate", real: true },
  sweet: { url: chocBowl.url, alt: "chocBowl", real: true },
  vegan: { url: toast.url, alt: "toast", real: false },
};

export function Suggestions({ lang, menu }: { lang: Lang; menu: SiteContent["menu"] }) {
  const t = copy[lang];
  const cards = resolveSuggestions(menu);
  if (cards.length === 0) return null;
  return (
    <section id="sugestoes" className="bg-background px-5 pt-20 sm:px-8 sm:pt-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading kicker={t.suggestions.kicker} title={t.suggestions.title} />
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-foreground/80">{t.suggestions.intro}</p>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ id, items }, i) => {
            const img = images[id];
            const card = t.suggestions.cards[id];
            return (
              <motion.li
                key={id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.55, delay: (i % 4) * 0.08 }}
                className="group flex flex-col overflow-hidden rounded-3xl bg-card shadow-(--shadow-soft)"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-beige">
                  <img
                    src={img.url}
                    alt={t.alts[img.alt]}
                    width={1200}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span
                    className={cn(
                      "absolute top-3 left-3 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase",
                      img.real ? "bg-cream/90 text-charcoal" : "bg-charcoal/70 text-cream",
                    )}
                  >
                    {img.real ? t.suggestions.real : t.suggestions.illustrative}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-semibold tracking-[0.18em] text-coffee uppercase">
                    {t.suggestions.forWho} {card.who}
                  </p>
                  <h3 className="mt-2 text-2xl leading-tight font-medium">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{card.text}</p>
                  <ul className="mt-5 flex-1 divide-y divide-border border-t border-border">
                    {items.map((item) => (
                      <li key={item.id} className="py-3">
                        <p className="font-display text-lg leading-tight font-medium">
                          {item.name}
                          <span className="ml-2 font-sans text-xs font-normal text-muted-foreground">
                            {t.menu.categories[item.category as keyof typeof t.menu.categories] ?? ""}
                          </span>
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-coffee tabular-nums">{item.price_label}</p>
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#menu"
                    className="mt-4 inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-charcoal underline-offset-4 hover:underline"
                  >
                    {t.suggestions.cta}
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </a>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
