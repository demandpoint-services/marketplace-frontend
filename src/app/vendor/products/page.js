"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  Box,
  CircleAlert,
  Edit3,
  Eye,
  LoaderCircle,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";

import ConfirmationModal from "@/components/ConfirmationModal";

import { archiveProduct, getVendorProducts } from "@/lib/api";

const statusFilters = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "draft", label: "Draft" },
  { id: "archived", label: "Archived" },
];

function formatMoneyFromKobo(value = 0) {
  const amount = Number(value || 0) / 100;

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getProductImage(product) {
  const image = product?.images?.[0];

  if (!image) return "";

  if (typeof image === "string") {
    return image;
  }

  return image?.url || image?.secure_url || image?.secureUrl || "";
}

function getStatusStyles(status) {
  switch (status) {
    case "active":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-300";

    case "draft":
      return "border-amber-500/20 bg-amber-500/10 text-amber-300";

    case "archived":
      return "border-white/10 bg-white/5 text-white/35";

    default:
      return "border-white/10 bg-white/5 text-white/40";
  }
}

function getStockState(product) {
  const stock = Number(product?.stock || 0);
  const threshold = Number(product?.lowStockThreshold || 0);

  if (product?.status === "archived") {
    return {
      label: "Archived",
      className: "text-white/30",
    };
  }

  if (stock <= 0) {
    return {
      label: "Out of stock",
      className: "text-red-300",
    };
  }

  if (stock <= threshold) {
    return {
      label: `${stock} left · Low stock`,
      className: "text-amber-300",
    };
  }

  return {
    label: `${stock} in stock`,
    className: "text-emerald-300",
  };
}

export default function VendorProductsPage() {
  const router = useRouter();

  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState("");
  const [activeStatus, setActiveStatus] = useState("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [archiveTarget, setArchiveTarget] = useState(null);
  const [archiving, setArchiving] = useState(false);

  const loadProducts = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const data = await getVendorProducts();

      setProducts(
        Array.isArray(data?.products)
          ? data.products
          : Array.isArray(data)
            ? data
            : [],
      );
    } catch (err) {
      console.error("Load vendor products error:", err);

      setError(err?.message || "Unable to retrieve your product catalogue.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const counts = useMemo(() => {
    return products.reduce(
      (result, product) => {
        const status = product?.status || "draft";

        result.all += 1;

        if (result[status] !== undefined) {
          result[status] += 1;
        }

        return result;
      },
      {
        all: 0,
        active: 0,
        draft: 0,
        archived: 0,
      },
    );
  }, [products]);

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesStatus =
        activeStatus === "all" || product?.status === activeStatus;

      const searchable = [
        product?.title,
        product?.description,
        product?.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !keyword || searchable.includes(keyword);

      return matchesStatus && matchesSearch;
    });
  }, [products, search, activeStatus]);

  const totalStock = useMemo(
    () =>
      products.reduce((sum, product) => sum + Number(product?.stock || 0), 0),
    [products],
  );

  const totalSold = useMemo(
    () =>
      products.reduce(
        (sum, product) => sum + Number(product?.totalSold || 0),
        0,
      ),
    [products],
  );

  const confirmArchive = async () => {
    if (!archiveTarget || archiving) return;

    setArchiving(true);
    setError("");

    try {
      await archiveProduct(archiveTarget._id);

      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product._id === archiveTarget._id
            ? {
                ...product,
                status: "archived",
                archivedAt: new Date().toISOString(),
              }
            : product,
        ),
      );

      setArchiveTarget(null);
    } catch (err) {
      console.error("Archive product error:", err);

      setError(err?.message || "Unable to archive this product.");
    } finally {
      setArchiving(false);
    }
  };

  return (
    <>
      <main className="relative min-h-screen overflow-hidden bg-black text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

        <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
          {/* Header */}
          <header className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-3 text-sm font-medium text-[#A98CFF]">
                Vendor catalogue
              </p>

              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Products
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-white/45 sm:text-base">
                Manage your listings, inventory, pricing and marketplace
                availability.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() =>
                  loadProducts({
                    silent: true,
                  })
                }
                disabled={refreshing}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-5 text-sm font-medium text-white/60 transition hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <button
                type="button"
                onClick={() => router.push("/vendor/products/new")}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold transition hover:bg-[#6A2EE6]"
              >
                <Plus size={17} />
                Add product
              </button>
            </div>
          </header>

          {error && (
            <div className="mb-6 flex items-start justify-between gap-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              <div className="flex items-start gap-3">
                <CircleAlert size={18} className="mt-0.5 shrink-0" />

                <span>{error}</span>
              </div>

              <button
                type="button"
                onClick={() => setError("")}
                className="shrink-0 text-red-300/60 transition hover:text-red-200"
                aria-label="Dismiss error"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {/* Stats */}
          <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <CatalogueStat
              label="Total products"
              value={products.length}
              icon={ShoppingBag}
              accent="purple"
            />

            <CatalogueStat
              label="Active listings"
              value={counts.active}
              icon={Eye}
              accent="green"
            />

            <CatalogueStat
              label="Units in stock"
              value={totalStock}
              icon={Box}
              accent="blue"
            />

            <CatalogueStat
              label="Units sold"
              value={totalSold}
              icon={Package}
              accent="amber"
            />
          </section>

          {/* Search + filters */}
          <section className="mb-8 rounded-3xl border border-white/10 bg-white/[0.035] p-4 backdrop-blur-xl">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products by title, category or description"
                  className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 pl-12 pr-12 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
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

              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                <SlidersHorizontal
                  size={16}
                  className="mr-1 shrink-0 text-white/30"
                />

                {statusFilters.map((filter) => {
                  const selected = activeStatus === filter.id;

                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setActiveStatus(filter.id)}
                      className={`shrink-0 cursor-pointer rounded-full border px-4 py-2.5 text-sm transition ${
                        selected
                          ? "border-white bg-white text-black"
                          : "border-white/10 bg-white/[0.035] text-white/45 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      {filter.label}
                      <span
                        className={`ml-2 text-xs ${
                          selected ? "text-black/50" : "text-white/25"
                        }`}
                      >
                        {counts[filter.id]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Loading */}
          {loading && <CatalogueLoading />}

          {/* Empty catalogue */}
          {!loading && products.length === 0 && !error && (
            <section className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
                <ShoppingBag size={27} />
              </div>

              <h2 className="mt-6 text-xl font-semibold">
                Your catalogue is empty
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/40">
                Add your first product to start building your marketplace store.
              </p>

              <button
                type="button"
                onClick={() => router.push("/vendor/products/new")}
                className="mt-7 inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold transition hover:bg-[#6A2EE6]"
              >
                <Plus size={17} />
                Add your first product
              </button>
            </section>
          )}

          {/* No search/filter results */}
          {!loading && products.length > 0 && filteredProducts.length === 0 && (
            <section className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
              <Search size={34} className="mx-auto text-white/20" />

              <h2 className="mt-5 text-xl font-semibold">No products found</h2>

              <p className="mt-2 text-sm text-white/35">
                Try another search or status filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveStatus("all");
                }}
                className="mt-6 h-11 cursor-pointer rounded-xl border border-white/10 bg-white/[0.04] px-5 text-sm font-medium text-white/60 transition hover:bg-white/[0.08] hover:text-white"
              >
                Clear filters
              </button>
            </section>
          )}

          {/* Product catalogue */}
          {!loading && filteredProducts.length > 0 && (
            <section>
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">
                    {activeStatus === "all"
                      ? "All products"
                      : `${
                          statusFilters.find((item) => item.id === activeStatus)
                            ?.label
                        } products`}
                  </h2>

                  <p className="mt-1 text-sm text-white/35">
                    {filteredProducts.length} product
                    {filteredProducts.length === 1 ? "" : "s"} found
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onEdit={() =>
                      router.push(`/vendor/products/${product._id}/edit`)
                    }
                    onView={() =>
                      router.push(`/marketplace/products/${product._id}`)
                    }
                    onArchive={() => setArchiveTarget(product)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <ConfirmationModal
        open={Boolean(archiveTarget)}
        title="Archive this product?"
        description={
          archiveTarget
            ? `${archiveTarget.title} will be removed from your active marketplace catalogue. Its historical sales records will remain available.`
            : ""
        }
        confirmLabel="Archive product"
        cancelLabel="Keep product"
        variant="danger"
        loading={archiving}
        onConfirm={confirmArchive}
        onCancel={() => {
          if (!archiving) {
            setArchiveTarget(null);
          }
        }}
      />
    </>
  );
}

function ProductCard({ product, onEdit, onView, onArchive }) {
  const [imageError, setImageError] = useState(false);

  const image = getProductImage(product);
  const stockState = getStockState(product);

  return (
    <article className="group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] transition hover:border-white/[0.16]">
      <div className="relative h-56 overflow-hidden bg-white/[0.04]">
        {image && !imageError ? (
          <img
            src={image}
            alt={product.title || "Product"}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.025]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Box size={36} className="text-white/15" />
          </div>
        )}

        <div className="absolute left-4 top-4">
          <span
            className={`rounded-full border px-3 py-1.5 text-[11px] font-medium capitalize backdrop-blur-md ${getStatusStyles(
              product.status,
            )}`}
          >
            {product.status || "Draft"}
          </span>
        </div>

        {product.status === "active" && Number(product.stock || 0) === 0 && (
          <div className="absolute inset-x-4 bottom-4 rounded-xl border border-red-500/20 bg-black/65 px-3 py-2 text-center text-xs font-medium text-red-300 backdrop-blur-md">
            Out of stock
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#A98CFF]/70">
              {product.category || "Other"}
            </p>

            <h3 className="mt-2 line-clamp-1 text-lg font-semibold">
              {product.title || "Untitled product"}
            </h3>
          </div>

          <p className="shrink-0 text-lg font-semibold">
            {formatMoneyFromKobo(product.priceKobo)}
          </p>
        </div>

        <p className="mt-3 line-clamp-2 min-h-[44px] text-sm leading-6 text-white/35">
          {product.description || "No product description has been added."}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/[0.07] bg-black/25 p-3">
            <p className="text-[11px] text-white/25">Inventory</p>

            <p className={`mt-1 text-sm font-medium ${stockState.className}`}>
              {stockState.label}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-black/25 p-3">
            <p className="text-[11px] text-white/25">Sold</p>

            <p className="mt-1 text-sm font-medium text-white/65">
              {Number(product.totalSold || 0)}
            </p>
          </div>
        </div>

        <div className="mt-5 flex gap-2 border-t border-white/[0.07] pt-4">
          {product.status !== "archived" && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-medium text-white/55 transition hover:bg-white/[0.08] hover:text-white"
            >
              <Edit3 size={14} />
              Edit
            </button>
          )}

          {product.status === "active" && (
            <button
              type="button"
              onClick={onView}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white text-xs font-semibold text-black transition hover:bg-white/90"
            >
              <Eye size={14} />
              View
            </button>
          )}

          {product.status !== "archived" && (
            <button
              type="button"
              onClick={onArchive}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-red-500/15 bg-red-500/[0.05] text-red-300/65 transition hover:bg-red-500/10 hover:text-red-300"
              aria-label={`Archive ${product.title}`}
            >
              <Archive size={15} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function CatalogueStat({ icon: Icon, label, value, accent = "neutral" }) {
  const styles = {
    neutral: "border-white/10 bg-white/[0.035] text-white/65",

    purple: "border-[#7C3BFF]/20 bg-[#7C3BFF]/[0.07] text-[#B59AFF]",

    green: "border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300",

    blue: "border-blue-500/20 bg-blue-500/[0.07] text-blue-300",

    amber: "border-amber-500/20 bg-amber-500/[0.07] text-amber-300",
  };

  return (
    <div className={`rounded-2xl border p-5 ${styles[accent]}`}>
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">
        <Icon size={19} />
      </div>

      <p className="mt-5 text-sm opacity-65">{label}</p>

      <p className="mt-1 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}

function CatalogueLoading() {
  return (
    <div>
      <div className="mb-5 flex items-center gap-2 text-sm text-white/35">
        <LoaderCircle size={16} className="animate-spin" />
        Loading catalogue...
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({
          length: 6,
        }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025]"
          >
            <div className="h-56 animate-pulse bg-white/[0.05]" />

            <div className="p-5">
              <div className="h-3 w-20 animate-pulse rounded bg-white/[0.06]" />

              <div className="mt-3 h-6 w-2/3 animate-pulse rounded bg-white/[0.08]" />

              <div className="mt-4 h-4 w-full animate-pulse rounded bg-white/[0.04]" />

              <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-white/[0.04]" />

              <div className="mt-6 h-20 animate-pulse rounded-xl bg-white/[0.04]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
