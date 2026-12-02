"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cartItemCount, useCartItems } from "@/lib/cart-store";
import { useI18n } from "@/components/i18n/I18nProvider";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";

type Category = { slug: string; name: string };

export function ShowroomFrame({
  storeSlug,
  storeName,
  accent,
  onAccent,
  categories,
  children,
}: {
  storeSlug: string;
  storeName: string;
  accent: string;
  onAccent: string;
  categories: Category[];
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const pathname = usePathname();
  const items = useCartItems(storeSlug);
  const count = cartItemCount(items);
  const [menuOpen, setMenuOpen] = useState(false);

  const base = `/store/${storeSlug}`;
  const onHome = pathname === base;

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const nav = [
    { href: base, label: t.showroom.navShowroom, active: onHome },
    { href: `${base}#products`, label: t.showroom.navShop, active: false },
    { href: `${base}#about`, label: t.showroom.navAbout, active: false },
    { href: "/", label: t.nav.allStores, active: false },
  ];

  return (
    <div
      className="font-moto relative flex min-h-full flex-1 bg-moto-deep text-moto-ink"
      style={{ "--color-moto-accent": accent, "--color-moto-on-accent": onAccent } as React.CSSProperties}
    >
      {/* Ambient teal glow behind everything */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 30% 0%, #234a44 0%, transparent 70%), radial-gradient(50% 60% at 100% 100%, #162d2a 0%, transparent 70%)",
        }}
      />

      {/* Left rail */}
      <aside className="sticky top-0 z-40 hidden h-svh w-[72px] shrink-0 flex-col items-center border-e border-moto-ink/5 bg-moto-deep/60 py-6 backdrop-blur md:flex">
        <MenuButton label={t.showroom.menu} onClick={() => setMenuOpen(true)} />
        <div className="mt-auto mb-auto flex flex-col items-center gap-6 text-moto-ink/80">
          <SocialIcons />
        </div>
      </aside>

      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 bg-gradient-to-b from-moto-deep/95 to-moto-deep/70 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-5 md:px-10">
            <div className="md:hidden">
              <MenuButton label={t.showroom.menu} onClick={() => setMenuOpen(true)} />
            </div>
            <Link
              href={base}
              className="text-xl font-black uppercase tracking-tight text-moto-ink sm:text-2xl"
            >
              {storeName}
            </Link>

            <nav className="ms-auto hidden items-center gap-9 text-[13px] uppercase tracking-wide lg:flex">
              {nav.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={
                    item.active
                      ? "font-extrabold text-moto-ink"
                      : "font-medium text-moto-ink/75 transition hover:text-moto-ink"
                  }
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="ms-auto flex items-center gap-5 lg:ms-6">
              <LanguageSwitcher className="flex items-center gap-1.5 text-[13px] font-medium uppercase tracking-wide text-moto-ink/80 transition hover:text-moto-ink" />
              <Link
                href={`${base}/cart`}
                aria-label={t.nav.cart}
                className="relative text-moto-ink/80 transition hover:text-moto-ink"
              >
                <CartIcon />
                {count > 0 && (
                  <span className="absolute -end-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-moto-accent px-1 text-[10px] font-bold text-moto-on-accent">
                    {count}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </header>

        <main className="moto-invert relative w-full flex-1">{children}</main>

        <footer className="relative border-t border-moto-ink/10 bg-moto-deep/80">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:px-10">
            <span className="text-lg font-black uppercase tracking-tight">{storeName}</span>
            <nav className="flex flex-wrap gap-x-7 gap-y-2 text-xs uppercase tracking-wide text-moto-mute md:ms-10">
              <Link href={`${base}#products`} className="hover:text-moto-ink">{t.footer.browseProducts}</Link>
              <Link href={`${base}/cart`} className="hover:text-moto-ink">{t.footer.yourCart}</Link>
              <Link href="/admin/login" className="hover:text-moto-ink">{t.footer.storeAdmin}</Link>
            </nav>
            <div className="flex gap-5 text-moto-mute md:ms-auto md:hidden">
              <SocialIcons />
            </div>
            <p className="text-xs text-moto-mute md:ms-auto">
              {t.footer.partOfPlatform.replace("{store}", storeName)}
            </p>
          </div>
        </footer>
      </div>

      {/* Slide-out menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] flex" role="dialog" aria-modal="true" aria-label={t.showroom.menu}>
          <button
            type="button"
            aria-label={t.showroom.closeMenu}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <div className="animate-moto-in relative flex w-80 max-w-[85vw] flex-col gap-8 border-e border-moto-ink/10 bg-moto-base p-8">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={t.showroom.closeMenu}
              className="self-start text-moto-ink/80 hover:text-moto-ink"
            >
              <CloseIcon />
            </button>
            <nav className="flex flex-col gap-5 text-lg font-bold uppercase tracking-wide">
              {nav.map((item) => (
                <Link key={item.label} href={item.href} onClick={() => setMenuOpen(false)} className="hover:text-moto-accent">
                  {item.label}
                </Link>
              ))}
            </nav>
            {categories.length > 0 && (
              <div className="border-t border-moto-ink/10 pt-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-moto-mute">
                  {t.nav.categories}
                </p>
                <ul className="mt-4 flex flex-col gap-3 text-sm uppercase tracking-wide">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`${base}?category=${c.slug}#products`}
                        onClick={() => setMenuOpen(false)}
                        className="text-moto-ink/80 hover:text-moto-accent"
                      >
                        + {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-auto">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-moto-mute">
                {t.showroom.followUs}
              </p>
              <div className="mt-4 flex gap-5 text-moto-ink/80">
                <SocialIcons />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-9 w-9 flex-col items-center justify-center gap-[5px] text-moto-ink transition hover:text-moto-accent"
    >
      <span className="h-[3px] w-6 rounded-full bg-current" />
      <span className="h-[3px] w-6 rounded-full bg-current" />
      <span className="h-[3px] w-6 rounded-full bg-current" />
    </button>
  );
}

function SocialIcons() {
  return (
    <>
      <span title="Instagram" aria-hidden>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
        </svg>
      </span>
      <span title="X" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z" />
        </svg>
      </span>
      <span title="Facebook" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M14 8V6.2c0-.8.2-1.2 1.4-1.2H17V2h-2.6C11.3 2 10 3.5 10 6v2H8v3h2v11h4V11h2.6l.4-3z" />
        </svg>
      </span>
    </>
  );
}

function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
