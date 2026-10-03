"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  MapPin,
  Package,
  ShoppingBag,
  Star,
} from "lucide-react";

import { API_URL, getMarketplaceProducts } from "@/lib/api";

const PROFESSIONAL_LIMIT = 4;
const PRODUCT_LIMIT = 4;

function ProfessionalSkeleton() {
  return (
    <div className="overflow-hidden rounded-[22px] border border-white/[0.08] bg-white/[0.025]">
      <div className="aspect-[4/3] animate-pulse bg-white/[0.05]" />

      <div className="space-y-3 p-5">
        <div className="h-3 w-20 animate-pulse rounded-full bg-white/[0.06]" />
        <div className="h-5 w-3/4 animate-pulse rounded-full bg-white/[0.06]" />
        <div className="h-3 w-1/2 animate-pulse rounded-full bg-white/[0.05]" />
      </div>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="overflow-hidden rounded-[22px] border border-white/[0.08] bg-white/[0.025]">
      <div className="aspect-square animate-pulse bg-white/[0.05]" />

      <div className="space-y-3 p-5">
        <div className="h-3 w-16 animate-pulse rounded-full bg-white/[0.05]" />
        <div className="h-5 w-3/4 animate-pulse rounded-full bg-white/[0.06]" />
        <div className="h-4 w-24 animate-pulse rounded-full bg-white/[0.06]" />
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="col-span-full rounded-[24px] border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04]">
        <Icon size={20} className="text-white/35" />
      </div>

      <h4 className="mt-4 text-base font-medium text-white">{title}</h4>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/40">{description}</p>
    </div>
  );
}

function formatPrice(priceKobo) {
  if (typeof priceKobo !== "number") return null;

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(priceKobo / 100);
}

export default function MarketplacePreview() {
  const [professionals, setProfessionals] = useState([]);
  const [products, setProducts] = useState([]);

  const [loadingProfessionals, setLoadingProfessionals] = useState(true);

  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadProfessionals = async () => {
      try {
        const response = await fetch(`${API_URL}/artisans`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load professionals.");
        }

        const data = await response.json();

        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.artisans)
            ? data.artisans
            : [];

        if (!cancelled) {
          setProfessionals(list.slice(0, PROFESSIONAL_LIMIT));
        }
      } catch (error) {
        console.error("Homepage professionals loading error:", error);
      } finally {
        if (!cancelled) {
          setLoadingProfessionals(false);
        }
      }
    };

    const loadProducts = async () => {
      try {
        const data = await getMarketplaceProducts({
          sort: "newest",
        });

        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.products)
            ? data.products
            : [];

        if (!cancelled) {
          setProducts(list.slice(0, PRODUCT_LIMIT));
        }
      } catch (error) {
        console.error("Homepage products loading error:", error);
      } finally {
        if (!cancelled) {
          setLoadingProducts(false);
        }
      }
    };

    loadProfessionals();
    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="relative overflow-hidden bg-black py-20 sm:py-24 md:py-32">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute right-[-180px] top-[20%] h-[420px] w-[420px] rounded-full bg-[#6100FF]/8 blur-[150px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-6">
        {/* ===================================================== */}
        {/* SECTION HEADING */}
        {/* ===================================================== */}
        <div className="mb-14 max-w-2xl sm:mb-16">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#8B63FF] sm:text-xs">
            Explore Demand Point
          </p>

          <h2 className="text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-4xl md:text-5xl">
            Discover what&apos;s happening
            <span className="block text-white/45">across the marketplace.</span>
          </h2>

          <p className="mt-5 max-w-xl text-sm leading-7 text-white/50 sm:text-base">
            Browse professionals and products currently available across Demand Point.
          </p>
        </div>

        {/* ===================================================== */}
        {/* PROFESSIONALS */}
        {/* ===================================================== */}
        <div>
          <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
            <div>
              <h3 className="text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
                Explore professionals
              </h3>
            </div>

            <Link
              href="/services"
              className="group hidden items-center gap-2 text-sm font-medium text-white/50 transition-colors duration-200 hover:text-white sm:inline-flex"
            >
              Explore all
              <ArrowRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {loadingProfessionals &&
              Array.from({
                length: PROFESSIONAL_LIMIT,
              }).map((_, index) => <ProfessionalSkeleton key={index} />)}

            {!loadingProfessionals && professionals.length === 0 && (
              <EmptyState
                icon={BriefcaseBusiness}
                title="Professionals are coming soon"
                description="New professionals will appear here as they join the Demand Point marketplace."
              />
            )}

            {!loadingProfessionals &&
              professionals.map((professional) => {
                const id = professional?._id || professional?.id;

                const name =
                  professional?.businessName ||
                  professional?.displayName ||
                  professional?.user?.name ||
                  professional?.name ||
                  "Demand Point Professional";

                const service =
                  professional?.service ||
                  professional?.category ||
                  professional?.profession ||
                  professional?.serviceCategory ||
                  "Professional service";

                const location =
                  professional?.location?.city ||
                  professional?.city ||
                  professional?.state ||
                  professional?.location ||
                  null;

                const image =
                  professional?.profileImage ||
                  professional?.image ||
                  professional?.user?.profileImage ||
                  null;

                const rating = professional?.rating ?? professional?.averageRating ?? null;

                const reviewCount = professional?.reviewCount ?? professional?.totalReviews ?? 0;

                const verified = professional?.verified === true;

                return (
                  <Link
                    key={id}
                    href={`/artisan/${id}`}
                    className="group overflow-hidden rounded-[22px] border border-white/[0.08] bg-white/[0.025] transition-colors duration-200 hover:border-white/[0.15] hover:bg-white/[0.04]"
                  >
                    {/* Image */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#0A0A0A]">
                      {image ? (
                        <Image
                          src={image}
                          alt={name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <BriefcaseBusiness size={30} className="text-white/15" />
                        </div>
                      )}

                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                      {verified && (
                        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/70 px-2.5 py-1.5 text-[10px] font-medium text-white/75 backdrop-blur-md">
                          <CheckCircle2 size={11} className="text-[#9C75FF]" />
                          Verified
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="p-5">
                      <p className="mb-2 text-xs text-[#9C75FF]">{service}</p>

                      <h4 className="truncate text-base font-semibold text-white">{name}</h4>

                      <div className="mt-3 flex min-h-5 items-center justify-between gap-3">
                        {location ? (
                          <div className="flex min-w-0 items-center gap-1.5 text-xs text-white/40">
                            <MapPin size={12} className="shrink-0" />

                            <span className="truncate">
                              {typeof location === "string" ? location : ""}
                            </span>
                          </div>
                        ) : (
                          <span />
                        )}

                        {typeof rating === "number" && rating > 0 && (
                          <div className="flex shrink-0 items-center gap-1 text-xs text-white/55">
                            <Star size={12} className="fill-current" />

                            <span>{rating.toFixed(1)}</span>

                            {reviewCount > 0 && (
                              <span className="text-white/25">({reviewCount})</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
          </div>

          <Link
            href="/services"
            className="group mt-6 inline-flex items-center gap-2 text-sm font-medium text-white/55 transition-colors duration-200 hover:text-white sm:hidden"
          >
            Explore all professionals
            <ArrowRight
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* ===================================================== */}
        {/* DIVIDER */}
        {/* ===================================================== */}
        <div className="my-16 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent sm:my-20" />

        {/* ===================================================== */}
        {/* PRODUCTS */}
        {/* ===================================================== */}
        <div>
          <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <ShoppingBag size={16} className="text-[#8B63FF]" />

                <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/35">
                  Marketplace
                </p>
              </div>

              <h3 className="text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
                Latest products
              </h3>
            </div>

            <Link
              href="/marketplace"
              className="group hidden items-center gap-2 text-sm font-medium text-white/50 transition-colors duration-200 hover:text-white sm:inline-flex"
            >
              Browse marketplace
              <ArrowRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {loadingProducts &&
              Array.from({
                length: PRODUCT_LIMIT,
              }).map((_, index) => <ProductSkeleton key={index} />)}

            {!loadingProducts && products.length === 0 && (
              <EmptyState
                icon={Package}
                title="Products are coming soon"
                description="Marketplace products will appear here as vendors publish their listings."
              />
            )}

            {!loadingProducts &&
              products.map((product) => {
                const id = product?._id || product?.id;

                const image =
                  product?.images?.[0]?.url || product?.images?.[0] || product?.image || null;

                const price = formatPrice(product?.priceKobo);

                const vendorName =
                  product?.vendor?.businessName ||
                  product?.vendor?.storeName ||
                  product?.vendor?.name ||
                  null;

                return (
                  <Link
                    key={id}
                    href={`/marketplace/products/${id}`}
                    className="group min-w-0 overflow-hidden rounded-[20px] border border-white/[0.08] bg-white/[0.025] transition-colors duration-200 hover:border-white/[0.15] hover:bg-white/[0.04] sm:rounded-[22px]"
                  >
                    {/* Image */}
                    <div className="relative aspect-square overflow-hidden bg-[#0A0A0A]">
                      {image ? (
                        <Image
                          src={image}
                          alt={product?.title || "Product"}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Package size={28} className="text-white/15" />
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="p-4 sm:p-5">
                      {vendorName && (
                        <p className="mb-2 truncate text-[10px] uppercase tracking-[0.12em] text-white/30 sm:text-xs">
                          {vendorName}
                        </p>
                      )}

                      <h4 className="line-clamp-2 min-h-[40px] text-sm font-medium leading-5 text-white sm:text-base">
                        {product?.title || "Marketplace product"}
                      </h4>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-white sm:text-base">
                          {price || "View product"}
                        </p>

                        <ArrowRight
                          size={14}
                          className="shrink-0 text-white/30 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-white/60"
                        />
                      </div>
                    </div>
                  </Link>
                );
              })}
          </div>

          <Link
            href="/marketplace"
            className="group mt-6 inline-flex items-center gap-2 text-sm font-medium text-white/55 transition-colors duration-200 hover:text-white sm:hidden"
          >
            Browse marketplace
            <ArrowRight
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
