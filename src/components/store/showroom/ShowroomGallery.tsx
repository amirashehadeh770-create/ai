"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Chevron, type ShowroomSlide } from "./ShowroomHero";

export function ShowroomGallery({ items }: { items: ShowroomSlide[] }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);

  if (items.length === 0) return null;

  const count = items.length;
  const go = (i: number) => setIndex((i + count) % count);
  const current = items[index];
  const prev = items[(index - 1 + count) % count];
  const next = items[(index + 1) % count];

  return (
    <section className="relative overflow-hidden py-20">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-6 select-none text-center text-[7rem] leading-none font-black uppercase tracking-tighter text-moto-ink/[0.04] sm:text-[11rem]"
      >
        {t.showroom.gallery}
      </span>

      <p className="relative text-center text-xs font-semibold uppercase tracking-[0.3em] text-moto-mute">
        {t.showroom.gallery}
      </p>

      <div className="relative mx-auto mt-10 flex max-w-6xl items-center justify-center px-5 md:px-16">
        <button
          type="button"
          onClick={() => go(index - 1)}
          aria-label={t.showroom.previous}
          className="absolute start-1 z-20 p-2 text-moto-ink/60 transition hover:text-moto-accent md:start-4"
        >
          <Chevron />
        </button>

        {count > 2 && (
          <SideCard item={prev} onClick={() => go(index - 1)} className="-me-16" />
        )}

        <Link
          key={current.href}
          href={current.href}
          className="animate-moto-in group relative z-10 block aspect-[16/11] w-full max-w-xl overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-moto-ink/10"
        >
          <Image
            src={current.imageUrl}
            alt={current.name}
            fill
            sizes="(min-width: 768px) 576px, 90vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-6 pt-12 pb-4 text-sm font-bold text-moto-ink">
            {current.name}
            <span className="ms-3 font-medium text-moto-accent">{current.price}</span>
          </span>
        </Link>

        {count > 1 && (
          <SideCard item={next} onClick={() => go(index + 1)} className="-ms-16" />
        )}

        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label={t.showroom.next}
          className="absolute end-1 z-20 p-2 text-moto-ink/60 transition hover:text-moto-accent md:end-4"
        >
          <Chevron flip />
        </button>
      </div>

      <Link
        href={current.href}
        className="relative mx-auto mt-6 block w-fit text-xs font-semibold uppercase tracking-[0.2em] text-moto-ink/80 hover:text-moto-accent"
      >
        {t.showroom.tapToView}
      </Link>
    </section>
  );
}

function SideCard({
  item,
  onClick,
  className,
}: {
  item: ShowroomSlide;
  onClick: () => void;
  className: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={item.name}
      className={`relative hidden aspect-[4/3] w-60 shrink-0 overflow-hidden rounded-[1.5rem] opacity-50 transition hover:opacity-80 md:block ${className}`}
    >
      <Image src={item.imageUrl} alt="" fill sizes="240px" className="object-cover" />
    </button>
  );
}
