import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { ArrowDown, MapPin, Menu as MenuIcon, Phone, UtensilsCrossed, X } from "lucide-react";
import { useRef, useState } from "react";
import heroImg from "@/assets/hero.webp.asset.json";
import logoLight from "@/assets/rutz-logo-light.png.asset.json";
import logoInk from "@/assets/rutz-logo-ink.png.asset.json";
import { copy, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { pill } from "./shared";
import { StatusPill, type LiveStatus } from "./status";

const anchors = [
  ["about", "#sobre"],
  ["menu", "#menu"],
  ["experience", "#experiencia"],
  ["gallery", "#galeria"],
  ["reviews", "#avaliacoes"],
  ["visit", "#localizacao"],
  ["hours", "#horario"],
] as const;

export function IntroCurtain() {
  return (
    <div aria-hidden="true" className="intro-curtain fixed inset-0 z-[100] flex items-center justify-center bg-charcoal">
      <img src={logoLight.url} alt="" width={180} height={180} className="intro-logo size-40 sm:size-48" />
    </div>
  );
}

export function Header({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setSolid(y > 60));

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        solid || open ? "bg-charcoal/90 shadow-lg backdrop-blur-md" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8">
        <a href="#top" aria-label="RÜTZ Albufeira" className="shrink-0 transition-transform duration-300 hover:scale-105">
          <img src={logoLight.url} alt="RÜTZ" width={64} height={64} className="size-12 sm:size-14" />
        </a>
        <nav aria-label="Principal" className="hidden items-center gap-7 lg:flex">
          {anchors.map(([key, href]) => (
            <a
              key={key}
              href={href}
              className="group relative text-sm font-medium text-cream/85 transition-colors hover:text-cream"
            >
              {t.nav[key]}
              <span className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 bg-orange transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to={lang === "pt" ? "/en" : "/"}
            className="rounded-full border border-cream/30 px-3.5 py-2 text-xs font-semibold tracking-wider text-cream uppercase transition-colors hover:bg-cream hover:text-charcoal"
            aria-label={t.switchLang}
          >
            {lang === "pt" ? "EN" : "PT"}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? t.closeMenu : t.openMenu}
            className="flex size-11 items-center justify-center rounded-full text-cream transition-colors hover:bg-cream/10 lg:hidden"
          >
            {open ? <X className="size-6" /> : <MenuIcon className="size-6" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden border-t border-cream/10 lg:hidden"
          >
            <ul className="flex flex-col px-5 py-4">
              {anchors.map(([key, href], i) => (
                <motion.li key={key} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <a
                    href={href}
                    onClick={() => setOpen(false)}
                    className="block py-3 font-display text-2xl text-cream"
                  >
                    {t.nav[key]}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Hero({ lang, live }: { lang: Lang; live: LiveStatus | null }) {
  const t = copy[lang];
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section id="top" ref={ref} className="relative flex min-h-[100svh] items-end overflow-hidden bg-charcoal">
      <motion.div style={{ y }} className="absolute inset-0 -bottom-[18%]">
        <img
          src={heroImg.url}
          alt={t.alts.hero}
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="async"
          className="size-full object-cover object-[70%_center]"
        />
      </motion.div>
      <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-charcoal/90 to-transparent" />

      <motion.div style={{ opacity: fade }} className="relative mx-auto w-full max-w-7xl px-5 pt-28 pb-28 sm:px-8 sm:pb-24">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.15, duration: 0.7 }}>
          <StatusPill live={live} lang={lang} />
          <p className="mt-6 text-xs font-semibold tracking-[0.3em] text-orange uppercase">{t.hero.kicker}</p>
        </motion.div>
        <h1 className="mt-4 text-[clamp(2.9rem,9vw,7.5rem)] leading-[0.95] font-medium text-cream">
          {t.hero.title.map((line, i) => (
            <span key={line} className="block overflow-hidden">
              <motion.span
                className={cn("block", i === 1 && "text-orange italic")}
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ delay: 1.2 + i * 0.12, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.7, duration: 0.7 }}>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/80 sm:text-lg">{t.hero.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#menu" className={pill.accent}>
              {t.hero.explore}
              <ArrowDown className="size-4" />
            </a>
            <a href={SITE.directionsUrl} target="_blank" rel="noreferrer" className={pill.outlineLight}>
              <MapPin className="size-4" />
              {t.hero.directions}
            </a>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

export function MobileBar({ lang }: { lang: Lang }) {
  const t = copy[lang].mobile;
  const item = "flex flex-1 flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold text-cream active:bg-cream/10";
  return (
    <nav aria-label="Atalhos" className="fixed inset-x-3 bottom-3 z-40 flex overflow-hidden rounded-2xl bg-charcoal/95 shadow-2xl backdrop-blur-md md:hidden">
      <a href="#menu" className={item}>
        <UtensilsCrossed className="size-5 text-orange" />
        {t.menu}
      </a>
      <a href={SITE.phoneHref} className={cn(item, "border-x border-cream/10")}>
        <Phone className="size-5 text-orange" />
        {t.call}
      </a>
      <a href={SITE.directionsUrl} target="_blank" rel="noreferrer" className={item}>
        <MapPin className="size-5 text-orange" />
        {t.go}
      </a>
    </nav>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <footer className="bg-charcoal px-5 pt-16 pb-28 text-cream sm:px-8 md:pb-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 text-center">
        <img src={logoLight.url} alt="RÜTZ" width={140} height={140} loading="lazy" className="size-32" />
        <p className="font-display text-2xl italic text-cream/80">Good coffee. Fresh food. Good moments.</p>
        <nav aria-label="Rodapé" className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-cream/70">
          {anchors.map(([key, href]) => (
            <a key={key} href={href} className="transition-colors hover:text-orange">
              {t.nav[key]}
            </a>
          ))}
        </nav>
        <div className="flex flex-col items-center gap-1 text-xs text-cream/50">
          <p>
            {SITE.address.street}, {SITE.address.postal} {SITE.address.city}, {SITE.address.country}
          </p>
          <p>
            © {new Date().getFullYear()} {SITE.name}. {t.footer.rights}
          </p>
          <Link to="/admin" className="mt-2 underline-offset-4 hover:text-cream hover:underline">
            {t.footer.admin}
          </Link>
        </div>
      </div>
    </footer>
  );
}

export { logoInk };
