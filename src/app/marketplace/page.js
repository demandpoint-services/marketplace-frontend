"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  ArrowRight,
  Box,
  Building2,
  ChevronDown,
  CircleAlert,
  MapPin,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  X,
} from "lucide-react";

import { getMarketplaceProducts } from "@/lib/api";

const CATEGORIES = [
  {
    id: "all",
    label: "All",
  },
  {
    id: "fashion",
    label: "Fashion",
  },
  {
    id: "furniture",
    label: "Furniture",
  },
  {
    id: "electronics",
    label: "Electronics",
  },
  {
    id: "handmade",
    label: "Handmade",
  },
  {
    id: "art",
    label: "Art",
  },
  {
    id: "beauty",
    label: "Beauty",
  },
  {
    id: "home",
    label: "Home & Living",
  },
  {
    id: "other",
    label: "Other",
  },
];

const SORT_OPTIONS = [
  {
    value: "newest",
    label: "Newest",
  },
  {
    value: "price_asc",
    label: "Price: Low to high",
  },
  {
    value: "price_desc",
    label: "Price: High to low",
  },
];

export default function MarketplacePage() {
  const router = useRouter();

  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [sort, setSort] = useState("newest");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMarketplaceProducts({
        category: activeCategory === "all" ? "" : activeCategory,
        search: search.trim(),
        sort,
      });

      const nextProducts = Array.isArray(data)
        ? data
        : Array.isArray(data?.products)
          ? data.products
          : [];

      setProducts(nextProducts);
    } catch (err) {
      console.error("Marketplace loading error:", err);

      setError(err?.message || "Unable to load marketplace products.");
    } finally {
      setLoading(false);
    }
  }, [activeCategory, search, sort]);

  useEffect(() => {
    const timer = setTimeout(
      () => {
        loadProducts();
      },
      search ? 350 : 0,
    );

    return () => clearTimeout(timer);
  }, [loadProducts, search]);

  const categoryCounts = useMemo(() => {
    /*
     * These counts represent the products currently
     * returned by the active backend query.
     *
     * We aren't inventing global counts because the
     * public product endpoint doesn't currently return
     * category aggregation metadata.
     */
    return products.reduce(
      (result, product) => {
        const category = product?.category || "other";

        result.all += 1;

        if (result[category] !== undefined) {
          result[category] += 1;
        }

        return result;
      },
      {
        all: 0,
        fashion: 0,
        furniture: 0,
        electronics: 0,
        handmade: 0,
        art: 0,
        beauty: 0,
        home: 0,
        other: 0,
      },
    );
  }, [products]);

  const clearFilters = () => {
    setSearch("");
    setActiveCategory("all");
    setSort("newest");
  };

  const hasFilters =
    Boolean(search.trim()) || activeCategory !== "all" || sort !== "newest";

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_40%)]" />

      <div className="pointer-events-none absolute -left-56 top-[520px] h-[520px] w-[520px] rounded-full bg-[#6100FF]/8 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-9 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 text-sm font-medium text-[#A98CFF]">
              DemandPoint Marketplace
            </p>

            <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Find products from trusted sellers
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/45 sm:text-base">
              Shop products from artisans, creators and verified vendors across
              the DemandPoint ecosystem.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/vendor/onboarding")}
            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-5 text-sm font-medium text-white/65 transition hover:border-[#7C3BFF]/30 hover:bg-[#7C3BFF]/10 hover:text-white"
          >
            <Store size={17} />
            Sell on DemandPoint
          </button>
        </header>

        {/* Marketplace search */}
        <section className="mb-7 rounded-3xl border border-white/10 bg-white/[0.035] p-4 backdrop-blur-xl">
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products, categories or descriptions"
                className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-4 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white/35 transition hover:bg-white/5 hover:text-white"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="relative lg:w-56">
              <SlidersHorizontal
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />

              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="h-14 w-full cursor-pointer appearance-none rounded-2xl border border-white/10 bg-black/40 pl-11 pr-10 text-sm text-white outline-none transition focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
              >
                {SORT_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-[#111111]"
                  >
                    {option.label}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/30"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((category) => {
              const selected = activeCategory === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  className={`shrink-0 cursor-pointer rounded-full border px-4 py-2.5 text-sm transition ${
                    selected
                      ? "border-white bg-white text-black"
                      : "border-white/10 bg-white/[0.025] text-white/45 hover:border-white/20 hover:text-white"
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Trust row */}
        <section className="mb-10 grid gap-3 sm:grid-cols-3">
          <TrustItem
            icon={ShieldCheck}
            title="Trusted sellers"
            description="Products from active DemandPoint vendors."
          />

          <TrustItem
            icon={ShoppingBag}
            title="Marketplace shopping"
            description="Browse products across multiple categories."
          />

          <TrustItem
            icon={Sparkles}
            title="Local creators"
            description="Discover work from artisans and independent sellers."
          />
        </section>

        {/* Error */}
        {error && (
          <div className="mb-7 flex items-start justify-between gap-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3.5 text-sm text-red-300">
            <div className="flex items-start gap-3">
              <CircleAlert size={18} className="mt-0.5 shrink-0" />

              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={loadProducts}
              className="shrink-0 cursor-pointer text-sm font-medium text-red-200 transition hover:text-white"
            >
              Retry
            </button>
          </div>
        )}

        {/* Product heading */}
        {!loading && !error && (
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold sm:text-2xl">
                {activeCategory === "all"
                  ? search.trim()
                    ? `Results for "${search.trim()}"`
                    : "Explore products"
                  : `${
                      CATEGORIES.find(
                        (category) => category.id === activeCategory,
                      )?.label
                    } products`}
              </h2>

              <p className="mt-1 text-sm text-white/35">
                {products.length} product
                {products.length === 1 ? "" : "s"} available
              </p>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="w-fit cursor-pointer text-sm text-[#A98CFF] transition hover:text-white"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Loading */}
        {loading && <MarketplaceLoadingState />}

        {/* Empty */}
        {!loading && !error && products.length === 0 && (
          <section className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04] text-white/20">
              <ShoppingBag size={27} />
            </div>

            <h2 className="mt-6 text-xl font-semibold">No products found</h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/40">
              We couldn't find any available products matching your current
              search or category.
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 h-11 cursor-pointer rounded-xl bg-white px-5 text-sm font-semibold text-black transition hover:bg-white/90"
              >
                Browse all products
              </button>
            )}
          </section>
        )}

        {/* Products */}
        {!loading && !error && products.length > 0 && (
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <MarketplaceProductCard
                key={product._id}
                product={product}
                onOpen={() =>
                  router.push(`/marketplace/products/${product._id}`)
                }
              />
            ))}
          </section>
        )}

        {/* Rent a Space */}
        <section className="relative mt-16 overflow-hidden rounded-[32px] border border-[#7C3BFF]/20 bg-[#7C3BFF]/[0.055]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_right,rgba(124,59,255,0.22),transparent_50%)]" />

          <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-center lg:p-10">
            <div>
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 text-[#B59AFF]">
                <Building2 size={22} />
              </div>

              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A98CFF]">
                Rent a Space
              </p>

              <h2 className="mt-3 max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">
                Find the right space for work, events and experiences.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/45">
                Discover workspaces, studios, venues, event centres and other
                rentable spaces across DemandPoint.
              </p>

              <button
                type="button"
                onClick={() => router.push("/marketplace/spaces")}
                className="mt-6 inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold transition hover:bg-[#6A2EE6]"
              >
                Explore spaces
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="rounded-3xl border border-white/10 bg-black/25 p-5 backdrop-blur-xl">
              <div className="space-y-3">
                <SpaceFeature
                  icon={MapPin}
                  title="Location based"
                  description="Find spaces where you need them."
                />

                <SpaceFeature
                  icon={Building2}
                  title="Different space types"
                  description="Venues, studios, workspaces and more."
                />

                <SpaceFeature
                  icon={ShieldCheck}
                  title="DemandPoint ecosystem"
                  description="Space listings will follow platform trust and booking rules."
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function MarketplaceProductCard({ product, onOpen }) {
  const [imageError, setImageError] = useState(false);

  const image = getProductImage(product);

  const vendorName = product?.vendor?.storeName || "DemandPoint vendor";

  const vendorLocation = [product?.vendor?.city, product?.vendor?.state]
    .filter(Boolean)
    .join(", ");

  const stock = Number(product?.stock || 0);

  const lowStockThreshold = Number(product?.lowStockThreshold || 0);

  const stockState =
    stock <= 0
      ? {
          label: "Out of stock",
          className: "text-red-300",
        }
      : stock <= lowStockThreshold
        ? {
            label: `${stock} left`,
            className: "text-amber-300",
          }
        : {
            label: "In stock",
            className: "text-emerald-300",
          };

  const rating = Number(product?.rating || 0);

  const reviewCount = Number(product?.reviewCount || 0);

  return (
    <article
      onClick={onOpen}
      className="group cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] transition duration-300 hover:-translate-y-0.5 hover:border-white/[0.18] hover:bg-white/[0.045]"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-white/[0.04]">
        {image && !imageError ? (
          <img
            src={image}
            alt={getProductImageAlt(product)}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Box size={36} className="text-white/15" />
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/65 px-3 py-1.5 text-[10px] font-medium capitalize text-white/70 backdrop-blur-md">
          {formatCategory(product.category)}
        </span>
      </div>

      {/* Info */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="line-clamp-2 font-semibold leading-6">
              {product?.title || "Untitled product"}
            </h3>

            <p className="mt-1 truncate text-xs text-white/35">{vendorName}</p>
          </div>

          {rating > 0 && (
            <div className="flex shrink-0 items-center gap-1 text-xs text-amber-300">
              <Star size={13} fill="currentColor" />

              <span>{rating.toFixed(1)}</span>

              {reviewCount > 0 && (
                <span className="text-white/25">({reviewCount})</span>
              )}
            </div>
          )}
        </div>

        <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-white/35">
          {product?.description || "No product description provided."}
        </p>

        {vendorLocation && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-white/25">
            <MapPin size={12} />
            <span className="truncate">{vendorLocation}</span>
          </div>
        )}

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/[0.07] pt-4">
          <div>
            <p className="text-lg font-semibold">
              {formatProductPrice(product)}
            </p>

            <p className={`mt-1 text-[11px] ${stockState.className}`}>
              {stockState.label}
            </p>
          </div>

          <span className="inline-flex h-9 items-center justify-center rounded-xl bg-white px-3.5 text-xs font-semibold text-black transition group-hover:bg-[#7C3BFF] group-hover:text-white">
            View
          </span>
        </div>
      </div>
    </article>
  );
}

function TrustItem({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7C3BFF]/10 text-[#A98CFF]">
        <Icon size={17} />
      </div>

      <div>
        <p className="text-sm font-medium text-white/70">{title}</p>

        <p className="mt-1 text-xs leading-5 text-white/30">{description}</p>
      </div>
    </div>
  );
}

function SpaceFeature({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-[#A98CFF]">
        <Icon size={16} />
      </div>

      <div>
        <p className="text-sm font-medium text-white/65">{title}</p>

        <p className="mt-1 text-xs leading-5 text-white/30">{description}</p>
      </div>
    </div>
  );
}

function MarketplaceLoadingState() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({
        length: 8,
      }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025]"
        >
          <div className="aspect-[4/3] animate-pulse bg-white/[0.055]" />

          <div className="p-5">
            <div className="h-5 w-2/3 animate-pulse rounded bg-white/[0.07]" />

            <div className="mt-3 h-3 w-1/2 animate-pulse rounded bg-white/[0.04]" />

            <div className="mt-5 h-4 w-full animate-pulse rounded bg-white/[0.04]" />

            <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-white/[0.04]" />

            <div className="mt-6 flex justify-between border-t border-white/[0.06] pt-4">
              <div className="h-6 w-24 animate-pulse rounded bg-white/[0.07]" />

              <div className="h-9 w-14 animate-pulse rounded-xl bg-white/[0.07]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function getProductImage(product) {
  const image = product?.images?.[0];

  if (!image) return "";

  if (typeof image === "string") {
    return image;
  }

  return image?.url || image?.secure_url || image?.secureUrl || "";
}

function getProductImageAlt(product) {
  const image = product?.images?.[0];

  if (image && typeof image === "object" && image.alt) {
    return image.alt;
  }

  return product?.title || "Product image";
}

function formatProductPrice(product) {
  /*
   * Your backend currently exposes `price`
   * for frontend compatibility while storing
   * the authoritative value in priceKobo.
   */
  const amount =
    product?.price !== undefined && product?.price !== null
      ? Number(product.price)
      : Number(product?.priceKobo || 0) / 100;

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatCategory(value) {
  if (!value) return "Other";

  return (
    CATEGORIES.find((category) => category.id === value)?.label ||
    value.replaceAll("_", " ")
  );
}
