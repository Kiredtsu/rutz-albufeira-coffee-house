import { motion, useScroll, useTransform } from "motion/react";
import { ChevronLeft, ChevronRight, Coffee, CreditCard, ExternalLink, Instagram, Leaf, PawPrint, ShoppingBag, Star, Sun, Wifi, X } from "lucide-react";
import { useRef, useState } from "react";
import bagelStack from "@/assets/rutz-bagel-stack.webp.asset.json";
import caprese from "@/assets/rutz-caprese.webp.asset.json";
import chocBowl from "@/assets/rutz-choc-bowl.webp.asset.json";
import counter from "@/assets/rutz-counter.webp.asset.json";
import icedCoffee from "@/assets/rutz-iced-coffee.webp.asset.json";
import latte from "@/assets/rutz-latte.webp.asset.json";
import salmon from "@/assets/rutz-salmon-bagel.webp.asset.json";
import salmonPlate from "@/assets/rutz-salmon-plate.webp.asset.json";
import takeaway from "@/assets/takeaway.webp.asset.json";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { SiteContent } from "@/lib/content.functions";
import type { GooglePhoto } from "@/lib/content.server";
import { copy, type Lang } from "@/lib/i18n";
import { PLATFORM_RATINGS, SITE, TRIPADVISOR_REVIEWS, type Review } from "@/lib/site";
import { cn } from "@/lib/utils";
import { pill, Reveal, SectionHeading } from "./shared";

function ParallaxImage({ src, alt, className, w, h }: { src: string; alt: string; className?: string; w: number; h: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  return (
    <div ref={ref} className={cn("overflow-hidden rounded-3xl bg-beige", className)}>
      <motion.img style={{ y, scale: 1.16 }} src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" className="size-full object-cover" />
    </div>
  );
}

// A visitor's photo served by Google, always shown with its author's name as Google requires.
function VisitorPhoto({ photo, lang }: { photo: GooglePhoto; lang: Lang }) {
  const t = copy[lang].space;
  const [broken, setBroken] = useState(false);
  if (broken) return null;
  return (
    <figure
      className="group relative h-64 shrink-0 snap-start overflow-hidden rounded-3xl bg-beige sm:h-80"
      style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
    >
      <img
        src={photo.url}
        alt={t.alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-charcoal/75 to-transparent px-4 pt-10 pb-3 text-xs text-cream">
        {t.by}{" "}
        {photo.authorUrl ? (
          <a href={photo.authorUrl} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-2">
            {photo.author}
          </a>
        ) : (
          <span className="font-semibold">{photo.author}</span>
        )}{" "}
        · Google
      </figcaption>
    </figure>
  );
}

export function About({ lang, photos }: { lang: Lang; photos: GooglePhoto[] }) {
  const t = copy[lang];
  return (
    <section id="sobre" className="bg-beige/60 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="relative">
          <ParallaxImage src={salmonPlate.url} alt={t.alts.salmonPlate} w={1200} h={1600} className="aspect-[4/5] w-[82%] shadow-(--shadow-soft)" />
          <ParallaxImage
            src={counter.url}
            alt={t.alts.counter}
            w={360}
            h={640}
            className="absolute right-0 -bottom-10 aspect-[3/4] w-[42%] border-8 border-cream shadow-(--shadow-soft)"
          />
        </div>
        <div className="pt-8 lg:pt-0">
          <SectionHeading kicker={t.about.kicker} title={t.about.title} />
          <Reveal delay={0.1} className="mt-6 space-y-4 text-lg leading-relaxed text-foreground/80">
            <p>{t.about.p1}</p>
            <p>{t.about.p2}</p>
            <p>{t.about.p3}</p>
          </Reveal>
          <dl className="mt-10 grid gap-4 sm:grid-cols-3">
            {t.about.facts.map(([title, text], i) => (
              <Reveal key={title} delay={0.1 * i} className="rounded-2xl bg-cream p-5">
                <dt className="font-display text-xl text-coffee italic">{title}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{text}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
      {photos.length > 0 && (
        <div className="mx-auto mt-24 max-w-7xl">
          <Reveal>
            <h3 className="text-3xl font-medium text-balance sm:text-4xl">{t.space.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{t.space.note}</p>
          </Reveal>
          <div className="no-scrollbar -mx-5 mt-6 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:scroll-px-8 sm:px-8">
            {photos.map((p) => (
              <VisitorPhoto key={p.url} photo={p} lang={lang} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

const experienceIcons = [Sun, ShoppingBag, PawPrint, Leaf, CreditCard, Wifi];

export function Experience({ lang }: { lang: Lang }) {
  const t = copy[lang].experience;
  return (
    <section id="experiencia" className="bg-charcoal px-5 py-20 text-cream sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
          <div>
            <SectionHeading kicker={t.kicker} title={t.title} light />
            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {t.items.map(([title, text], i) => {
                const Icon = experienceIcons[i] ?? Coffee;
                return (
                  <motion.li
                    key={title}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.5, delay: (i % 2) * 0.1 }}
                    className="group rounded-2xl border border-cream/10 bg-cream/5 p-6 transition-colors duration-300 hover:border-orange/50 hover:bg-cream/10"
                  >
                    <span className="flex size-12 items-center justify-center rounded-full bg-orange/15 text-orange transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110">
                      <Icon className="size-6" />
                    </span>
                    <h3 className="mt-4 text-2xl">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-cream/70">{text}</p>
                  </motion.li>
                );
              })}
            </ul>
            <Reveal className="mt-8 rounded-2xl border border-dashed border-cream/25 p-6">
              <h3 className="font-sans text-xs font-semibold tracking-[0.2em] text-orange uppercase">{t.toConfirmTitle}</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-cream/70">
                {t.toConfirm.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Reveal>
          </div>
          <ParallaxImage src={takeaway.url} alt={copy[lang].alts.takeaway} w={1152} h={1440} className="aspect-[4/5] lg:sticky lg:top-28 lg:self-start" />
        </div>
      </div>
    </section>
  );
}

export function Gallery({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const photos = [
    { src: bagelStack.url, alt: t.alts.bagelStack, tall: true },
    { src: latte.url, alt: t.alts.latte },
    { src: salmonPlate.url, alt: t.alts.salmonPlate, tall: true },
    { src: counter.url, alt: t.alts.counter, tall: true },
    { src: chocBowl.url, alt: t.alts.chocBowl },
    { src: caprese.url, alt: t.alts.caprese, tall: true },
    { src: salmon.url, alt: t.alts.salmon, tall: true },
    { src: icedCoffee.url, alt: t.alts.icedCoffee },
  ];
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? null : photos[index];
  const step = (d: number) => setIndex((i) => (i === null ? i : (i + d + photos.length) % photos.length));

  return (
    <section id="galeria" className="bg-background px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading kicker={t.gallery.kicker} title={t.gallery.title} />
          <a href={SITE.instagram} target="_blank" rel="noreferrer" className={pill.dark}>
            <Instagram className="size-4" />
            {SITE.instagramHandle}
          </a>
        </div>
        <div className="mt-10 columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
          {photos.map((p, i) => (
            <motion.button
              key={p.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${t.gallery.open}: ${p.alt}`}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: (i % 4) * 0.06 }}
              className={cn("group relative mb-3 block w-full overflow-hidden rounded-2xl bg-beige sm:mb-4", p.tall ? "aspect-[3/4]" : "aspect-square")}
            >
              <img src={p.src} alt={p.alt} loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 bg-charcoal/0 transition-colors duration-500 group-hover:bg-charcoal/25" />
              <span className="absolute top-3 left-3 rounded-full bg-cream/90 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-charcoal uppercase">
                {t.gallery.real}
              </span>
            </motion.button>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <a href={SITE.instagram} target="_blank" rel="noreferrer" className={pill.outline}>
            {t.gallery.follow}
            <ExternalLink className="size-4" />
          </a>
        </div>
      </div>

      <Dialog open={index !== null} onOpenChange={(o) => !o && setIndex(null)}>
        <DialogContent className="max-w-[min(92vw,56rem)] border-0 bg-transparent p-0 shadow-none [&>button]:hidden">
          <DialogTitle className="sr-only">{current?.alt ?? t.gallery.title}</DialogTitle>
          {current && (
            <div className="relative">
              <motion.img
                key={current.src}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                src={current.src}
                alt={current.alt}
                className="max-h-[82vh] w-full rounded-2xl object-contain"
              />
              <button type="button" onClick={() => setIndex(null)} aria-label={t.gallery.close} className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-charcoal/80 text-cream hover:bg-charcoal">
                <X className="size-5" />
              </button>
              <button type="button" onClick={() => step(-1)} aria-label={t.reviews.prev} className="absolute top-1/2 left-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-charcoal/80 text-cream hover:bg-charcoal">
                <ChevronLeft className="size-5" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label={t.reviews.next} className="absolute top-1/2 right-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-charcoal/80 text-cream hover:bg-charcoal">
                <ChevronRight className="size-5" />
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("size-4", n <= Math.round(rating) ? "fill-orange text-orange" : "text-charcoal/20")} />
      ))}
    </span>
  );
}

export function Reviews({ lang, google }: { lang: Lang; google: SiteContent["google"] }) {
  const t = copy[lang].reviews;
  const live = google.state === "ok" || google.state === "stale" ? google.data : null;
  const googleRating = live?.rating ?? PLATFORM_RATINGS.google.rating;
  const googleCount = live?.reviewCount ?? PLATFORM_RATINGS.google.count;
  const platforms = [
    { name: "Google", rating: googleRating, count: googleCount, url: live?.mapsUri ?? SITE.googleReviews },
    { name: "Tripadvisor", rating: PLATFORM_RATINGS.tripadvisor.rating, count: PLATFORM_RATINGS.tripadvisor.count, url: SITE.tripadvisor },
  ];
  const reviews: Review[] = [
    ...(live?.reviews ?? []).map((r) => ({ platform: "Google" as const, ...r })),
    ...TRIPADVISOR_REVIEWS,
  ];
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("article");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 320) + 16), behavior: "smooth" });
  };

  return (
    <section id="avaliacoes" className="overflow-hidden bg-beige/60 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading kicker={t.kicker} title={t.title} />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:max-w-3xl">
          {platforms.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.1}>
              <a
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-4 rounded-3xl bg-card p-6 shadow-(--shadow-soft) transition-transform duration-300 hover:-translate-y-1"
              >
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-coffee uppercase">{p.name}</p>
                  <p className="mt-1 font-display text-5xl font-medium">{p.rating.toFixed(1)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <Stars rating={p.rating} />
                    <span className="text-sm text-muted-foreground">{t.count(p.count)}</span>
                  </div>
                </div>
                <ExternalLink className="size-5 text-coffee transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" aria-label={t.seeAll(p.name)} />
              </a>
            </Reveal>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{live ? t.live : t.checked}</p>

        <div className="mt-10 flex justify-end gap-2">
          <button type="button" onClick={() => scroll(-1)} aria-label={t.prev} className="flex size-12 items-center justify-center rounded-full border border-charcoal/20 transition-colors hover:bg-charcoal hover:text-cream">
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label={t.next} className="flex size-12 items-center justify-center rounded-full border border-charcoal/20 transition-colors hover:bg-charcoal hover:text-cream">
            <ChevronRight className="size-5" />
          </button>
        </div>
        <div ref={track} className="no-scrollbar -mx-5 mt-4 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:scroll-px-8 sm:px-8">
          {reviews.map((r) => (
            <article key={r.url + r.author} className="flex w-[85%] shrink-0 snap-start flex-col rounded-3xl bg-card p-6 shadow-(--shadow-soft) sm:w-[24rem]">
              <div className="flex items-center justify-between">
                <Stars rating={r.rating} />
                <span className="rounded-full bg-beige px-2.5 py-1 text-[11px] font-semibold text-coffee">{r.platform}</span>
              </div>
              <blockquote lang="en" className="mt-4 flex-1 font-display text-lg leading-snug">
                “{r.text.length > 260 ? `${r.text.slice(0, 257)}…` : r.text}”
              </blockquote>
              <footer className="mt-5 flex items-end justify-between gap-3 border-t border-border pt-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{r.author}</p>
                  <p className="text-xs text-muted-foreground">{r.when}</p>
                </div>
                <a href={r.url} target="_blank" rel="noreferrer" className="shrink-0 text-xs font-semibold text-coffee underline-offset-4 hover:underline">
                  {t.readFull}
                </a>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
