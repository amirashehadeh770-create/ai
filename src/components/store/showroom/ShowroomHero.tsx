"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";

import type { ShowroomVehicle } from "@/lib/store-themes";

const Vehicle3D = dynamic(() => import("./Vehicle3D"), {
  ssr: false,
  loading: () => <div className="aspect-[4/3] w-full" />,
});

export type ShowroomSlide = {
  name: string;
  href: string;
  imageUrl: string;
  price: string;
  category?: string;
};

type Tab = { label: string; href: string; active: boolean };

export function ShowroomHero({
  slides,
  tabs,
  vehicle,
  vehicleColors,
  accent,
}: {
  slides: ShowroomSlide[];
  tabs: Tab[];
  vehicle: ShowroomVehicle;
  vehicleColors: string[];
  accent: string;
}) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);

  if (slides.length === 0) return null;

  const count = slides.length;
  const go = (i: number) => setIndex((i + count) % count);
  const slide = slides[index];
  const prev = slides[(index - 1 + count) % count];
  const next = slides[(index + 1) % count];

  const words = slide.name.toUpperCase().split(" ");
  const lastWord = words.pop();

  return (
    <section className="relative flex min-h-[min(calc(100svh-80px),860px)] flex-col overflow-hidden">
      <div className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-5 pt-6 pb-10 md:grid-cols-[1.15fr_1fr] md:px-16">
        {/* Product visual with oversized slide number behind it */}
        <div className="animate-moto-in relative flex items-center justify-center">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-[-25%] -top-24 flex select-none justify-center text-[13rem] leading-none font-black tracking-tighter text-moto-ink/[0.06] sm:text-[20rem] lg:text-[30rem]"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <Vehicle3D
            kind={vehicle}
            accent={accent}
            color={vehicleColors[index % vehicleColors.length]}
            className="relative aspect-[4/3] w-full max-w-[640px] cursor-grab active:cursor-grabbing"
          />
          <p className="pointer-events-none absolute bottom-0 text-[11px] font-semibold uppercase tracking-[0.25em] text-moto-ink/50">
            {t.showroom.dragToRotate}
          </p>
        </div>

        {/* Copy */}
        <div key={`copy-${index}`} className="animate-moto-in flex flex-col items-start [animation-delay:80ms]">
          {slide.category && (
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-moto-mute">
              {slide.category}
            </p>
          )}
          <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-moto-ink sm:text-5xl lg:text-6xl">
            {words.map((w, i) => (
              <span key={i} className="block">
                {w}
              </span>
            ))}
            <span className="block text-moto-accent">{lastWord}</span>
          </h1>

          <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-moto-ink/70">
            {t.showroom.price}
          </p>
          <div className="flex items-center gap-4">
            <p className="text-2xl font-bold text-moto-ink">{slide.price}</p>
            <Image
              src={slide.imageUrl}
              alt={slide.name}
              width={112}
              height={112}
              priority={index === 0}
              className="h-14 w-14 rounded-xl object-cover ring-1 ring-moto-ink/15"
            />
          </div>

          <Link
            href={slide.href}
            className="mt-7 rounded-xl border-2 border-moto-accent px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-moto-ink shadow-[0_0_24px_-6px_color-mix(in_srgb,var(--color-moto-accent)_50%,transparent)] transition hover:bg-moto-accent hover:text-moto-on-accent"
          >
            {t.showroom.viewProduct}
          </Link>
        </div>

        {/* Side chevrons */}
        <button
          type="button"
          onClick={() => go(index - 1)}
          aria-label={t.showroom.previous}
          className="absolute start-1 top-1/2 hidden -translate-y-1/2 p-2 text-moto-ink/60 transition hover:text-moto-accent md:block"
        >
          <Chevron />
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label={t.showroom.next}
          className="absolute end-1 top-1/2 hidden -translate-y-1/2 p-2 text-moto-ink/60 transition hover:text-moto-accent md:block"
        >
          <Chevron flip />
        </button>
      </div>

      {/* "+ Feature" tabs */}
      {tabs.length > 0 && (
        <nav className="relative mx-auto flex w-full max-w-7xl flex-wrap gap-x-3 gap-y-2 px-5 pb-6 md:px-16">
          {tabs.map((tab) => (
            <Link
              key={tab.label}
              href={tab.href}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition ${
                tab.active
                  ? "bg-moto-ink/15 text-moto-ink"
                  : "text-moto-ink/75 hover:bg-moto-ink/10 hover:text-moto-ink"
              }`}
            >
              + {tab.label}
            </Link>
          ))}
        </nav>
      )}

      {/* Bottom bar: previous · dots · next */}
      <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-4 bg-gradient-to-r from-moto-teal/70 via-moto-deep/40 to-moto-teal/70 px-3 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => go(index - 1)}
          className="flex min-w-0 items-center gap-3 justify-self-start text-start text-moto-ink/70 transition hover:text-moto-ink"
        >
          <Chevron small />
          <span className="hidden truncate text-sm font-medium sm:block sm:text-lg">{prev.name}</span>
          <span className="sr-only sm:hidden">{t.showroom.previous}</span>
        </button>
        <div className="flex items-center gap-2.5">
          {slides.map((s, i) => (
            <button
              key={s.href}
              type="button"
              onClick={() => go(i)}
              aria-label={t.showroom.goToSlide.replace("{n}", String(i + 1))}
              aria-current={i === index}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-5 bg-moto-accent" : "w-1.5 bg-moto-ink/40 hover:bg-moto-ink/70"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(index + 1)}
          className="flex min-w-0 items-center gap-3 justify-self-end text-end text-moto-ink/70 transition hover:text-moto-ink"
        >
          <span className="hidden truncate text-sm font-medium sm:block sm:text-lg">{next.name}</span>
          <span className="sr-only sm:hidden">{t.showroom.next}</span>
          <Chevron small flip />
        </button>
      </div>
    </section>
  );
}

export function Chevron({ flip = false, small = false }: { flip?: boolean; small?: boolean }) {
  const h = small ? 28 : 40;
  return (
    <svg
      width={h / 2}
      height={h}
      viewBox="0 0 12 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={flip ? "rotate-180 rtl:rotate-0" : "rtl:rotate-180"}
    >
      <path d="M10 2 2 12l8 10" />
    </svg>
  );
}
