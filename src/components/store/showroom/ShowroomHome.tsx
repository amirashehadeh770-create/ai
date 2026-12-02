import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { tf, type Dictionary } from "@/lib/i18n";
import type { ShowroomVehicle } from "@/lib/store-themes";
import { ShowroomHero, type ShowroomSlide } from "./ShowroomHero";
import { ShowroomGallery } from "./ShowroomGallery";

type Product = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
  priceCents: number;
  category?: { name: string } | null;
};

type Category = { id: string; name: string; slug: string };

export function ShowroomHome({
  t,
  store,
  bannerImage,
  aboutImage,
  vehicle,
  vehicleColors,
  accent,
  categories,
  allProducts,
  products,
  activeCategory,
  query,
  productsHeading,
}: {
  t: Dictionary;
  store: { slug: string; name: string; description: string };
  bannerImage: string;
  aboutImage: string;
  vehicle: ShowroomVehicle;
  vehicleColors: string[];
  accent: string;
  categories: Category[];
  allProducts: Product[];
  products: Product[];
  activeCategory?: string;
  query: string;
  productsHeading: string;
}) {
  const base = `/store/${store.slug}`;

  const toSlide = (p: Product): ShowroomSlide => ({
    name: p.name,
    href: `${base}/product/${p.slug}`,
    imageUrl: p.imageUrl,
    price: formatPrice(p.priceCents),
    category: p.category?.name,
  });

  const slides = allProducts.map(toSlide);
  // Gallery starts from the other end of the catalog so it doesn't repeat the hero.
  const gallery = [...slides].reverse();

  const tabs = categories.map((c) => ({
    label: c.name,
    href: `${base}?category=${c.slug}#products`,
    active: activeCategory === c.slug,
  }));

  const perks = [t.storeHome.announceShipping, t.storeHome.announceSecure, t.storeHome.announceReturns];

  return (
    <div className="text-moto-ink">
      <ShowroomHero slides={slides} tabs={tabs} vehicle={vehicle} vehicleColors={vehicleColors} accent={accent} />

      <ShowroomGallery items={gallery} />

      {/* About */}
      <section id="about" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-20 md:px-10">
        <div className="overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-moto-teal/50 to-moto-base ring-1 ring-moto-ink/10">
          <div className="relative h-52 sm:h-64">
            <Image
              src={bannerImage}
              alt=""
              fill
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-moto-deep/80 via-moto-deep/30 to-transparent rtl:bg-gradient-to-l" />
            <p className="absolute start-8 bottom-8 text-5xl leading-none font-black tracking-tight text-moto-ink uppercase drop-shadow-lg sm:start-12 sm:text-7xl">
              {store.name}
            </p>
          </div>

          <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <div className="flex flex-col gap-6 sm:flex-row">
                <h2 className="shrink-0 text-4xl leading-tight font-light uppercase">
                  {t.showroom.aboutTitle}
                  <br />
                  {t.showroom.aboutTitleLine2}
                </h2>
                <p className="text-sm leading-relaxed text-moto-ink/85">{store.description}</p>
              </div>
              <p className="mt-6 text-sm leading-relaxed text-moto-ink/70">{vehicle === "car" ? t.showroom.aboutBodyCar : t.showroom.aboutBody}</p>
            </div>

            <div>
              <div className="relative aspect-[16/9] overflow-hidden rounded-md">
                <Image
                  src={aboutImage}
                  alt={tf(t.showroom.aboutCaption, { store: store.name })}
                  fill
                  sizes="(min-width: 1024px) 420px, 90vw"
                  className="object-cover"
                />
              </div>
              <p className="mt-4 text-xs font-medium tracking-wide uppercase">
                {tf(t.showroom.aboutCaption, { store: store.name })}
              </p>
              <ul className="mt-3 space-y-1.5 ps-8 text-xs tracking-wide text-moto-ink/70 uppercase">
                {perks.map((perk) => (
                  <li key={perk}>{perk}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Product grid */}
      <section id="products" className="scroll-mt-24 border-t border-moto-ink/10 bg-moto-deep/40">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-10">
          <p className="text-xs font-semibold tracking-[0.3em] text-moto-mute uppercase">
            {t.showroom.lineup}
          </p>
          <div className="mt-2 mb-8 flex flex-wrap items-end justify-between gap-5">
            <h2 className="text-3xl font-extrabold tracking-tight uppercase">{productsHeading}</h2>
            <form action={`${base}#products`} className="flex w-full max-w-sm overflow-hidden rounded-xl ring-1 ring-moto-ink/15 sm:w-auto">
              {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder={t.nav.searchPlaceholder}
                className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm text-moto-ink placeholder:text-moto-mute focus:outline-none"
              />
              <button
                type="submit"
                className="bg-moto-accent px-4 text-xs font-extrabold tracking-wide text-moto-on-accent uppercase transition hover:brightness-110"
              >
                {t.showroom.search}
              </button>
            </form>
          </div>

          <div className="mb-8 flex flex-wrap gap-2">
            <FilterPill href={`${base}#products`} active={!activeCategory} label={t.storeHome.all} />
            {categories.map((c) => (
              <FilterPill
                key={c.id}
                href={`${base}?category=${c.slug}#products`}
                active={activeCategory === c.slug}
                label={c.name}
              />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`${base}/product/${product.slug}`}
                className="group overflow-hidden rounded-2xl bg-moto-ink/[0.04] ring-1 ring-moto-ink/10 transition hover:ring-moto-accent/60"
              >
                <div className="aspect-square overflow-hidden">
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    width={400}
                    height={400}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-semibold">{product.name}</h3>
                  <p className="mt-1 text-sm font-bold text-moto-accent">{formatPrice(product.priceCents)}</p>
                </div>
              </Link>
            ))}
          </div>

          {products.length === 0 && <p className="text-moto-mute">{t.storeHome.noProducts}</p>}
        </div>
      </section>
    </div>
  );
}

function FilterPill({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide uppercase transition ${
        active ? "bg-moto-accent text-moto-on-accent" : "text-moto-ink/75 ring-1 ring-moto-ink/15 hover:text-moto-ink"
      }`}
    >
      + {label}
    </Link>
  );
}
