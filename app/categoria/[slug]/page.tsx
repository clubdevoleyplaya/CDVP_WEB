import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { ProductCard } from "@/components/product-card";
import {
  CATEGORY_PAGES,
  CUSTOM_SERVICES,
  PERSONAL_TRAINING_FORM,
  categoryGroups,
  isCategoryPageSlug,
} from "@/lib/menu";
import { getProductBySlug } from "@/lib/products";

export function generateStaticParams() {
  return Object.keys(CATEGORY_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isCategoryPageSlug(slug)) return {};
  const t = await getTranslations("Menu");
  return { title: `${t(CATEGORY_PAGES[slug].key)} — Club de Voley Playa` };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isCategoryPageSlug(slug)) notFound();
  const page = CATEGORY_PAGES[slug];
  const t = await getTranslations("Menu");
  const tc = await getTranslations("CategoryPage");
  const groups = categoryGroups(page);
  // Pocas piezas (un producto y un servicio): se centran en vez de quedar pegadas a la izquierda.
  const centered = slug === "personalizado";

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <h1
        className={`font-display text-4xl font-bold uppercase leading-none ${centered ? "text-center" : ""}`}
      >
        {t(page.key)}
      </h1>
      <p
        className={`mt-3 max-w-[65ch] text-base text-ink-soft ${centered ? "mx-auto text-center" : ""}`}
      >
        {tc(`${page.key}.intro`)}
      </p>

      {groups.map((group) => {
        const items = group.products.map(getProductBySlug).filter((p) => p !== undefined);
        if (items.length === 0) return null;
        return (
          <div key={group.key ?? "all"} className="mt-10">
            {group.key && (
              <h2 className="font-display text-xl font-bold uppercase">
                {tc(`groups.${group.key}`)}
              </h2>
            )}
            <div
              className={
                centered
                  ? "mt-4 flex flex-wrap justify-center gap-5"
                  : "mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
              }
            >
              {items.map((product) =>
                centered ? (
                  <div key={product.slug} className="w-full max-w-xs">
                    <ProductCard product={product} />
                  </div>
                ) : (
                  <ProductCard key={product.slug} product={product} />
                ),
              )}
            </div>
          </div>
        );
      })}

      {slug === "personalizado" && (
        <>
          <ul className="mx-auto mt-8 grid max-w-xl gap-5">
            {CUSTOM_SERVICES.map((service) => (
              <li key={service} className="overflow-hidden rounded-xl border border-line bg-card-bg text-center">
                <div className="relative aspect-video w-full">
                  <Image
                    src="/images/services/entrenamiento-fisico-personalizado.png"
                    alt={tc(`services.${service}.title`)}
                    fill
                    sizes="(min-width: 640px) 36rem, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                <h2 className="font-display text-lg font-bold uppercase">
                  {tc(`services.${service}.title`)}
                </h2>
                <p className="mt-2 text-sm text-ink-soft">{tc(`services.${service}.text`)}</p>
                <a
                  href={PERSONAL_TRAINING_FORM}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block rounded-lg bg-blue px-5 py-2 font-display text-xs font-bold uppercase tracking-wide text-primary-foreground transition-colors hover:brightness-110"
                >
                  {tc(`services.${service}.cta`)}
                </a>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <Link
              href="/contacto"
              className="inline-block rounded-lg bg-blue px-7 py-3 font-display text-sm font-bold uppercase tracking-wide text-primary-foreground transition-colors hover:brightness-110"
            >
              {tc("services.cta")}
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
