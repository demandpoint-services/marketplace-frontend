"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
  ArrowLeft,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  LoaderCircle,
  MapPin,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";

import { useCart } from "@/context/CartContext";
import { API_URL } from "@/lib/api";

const API = API_URL;

export default function ProductDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  const [error, setError] = useState("");
  const [cartMessage, setCartMessage] = useState("");

  const fetchProduct = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/products/${id}`);

      const contentType = response.headers.get("content-type");

      let data = null;

      if (contentType?.includes("application/json")) {
        data = await response.json();
      }

      if (!response.ok) {
        throw new Error(
          data?.message ||
            (response.status === 404
              ? "This product could not be found."
              : "Unable to load this product."),
        );
      }

      const nextProduct = data?.product || data;

      if (!nextProduct?._id) {
        throw new Error("This product could not be found.");
      }

      setProduct(nextProduct);
      setSelectedImageIndex(0);
      setQuantity(1);
    } catch (err) {
      console.error("Fetch product error:", err);

      setError(err?.message || "Unable to load this product.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const images = useMemo(() => {
    if (!Array.isArray(product?.images)) {
      return [];
    }

    return product.images
      .map((image, index) => normalizeImage(image, product?.title, index))
      .filter((image) => Boolean(image.url));
  }, [product]);

  const stock = Number(product?.stock || 0);

  const lowStockThreshold = Number(product?.lowStockThreshold || 0);

  const inStock = stock > 0;

  const stockState = useMemo(() => {
    if (stock <= 0) {
      return {
        label: "Out of stock",
        description: "This product is currently unavailable for purchase.",
        className: "text-red-300",
        dotClassName: "bg-red-400",
      };
    }

    if (stock <= lowStockThreshold) {
      return {
        label: `Only ${stock} left`,
        description: "Low stock — order soon.",
        className: "text-amber-300",
        dotClassName: "bg-amber-300",
      };
    }

    return {
      label: "In stock",
      description: `${stock} unit${stock === 1 ? "" : "s"} available.`,
      className: "text-emerald-300",
      dotClassName: "bg-emerald-300",
    };
  }, [stock, lowStockThreshold]);

  const vendor = product?.vendor;

  const vendorName =
    vendor?.storeName || vendor?.businessName || "DemandPoint vendor";

  const vendorLocation = [vendor?.city, vendor?.state]
    .filter(Boolean)
    .join(", ");

  const changeQuantity = (amount) => {
    setCartMessage("");

    setQuantity((current) => {
      const nextQuantity = current + amount;

      if (nextQuantity < 1) {
        return 1;
      }

      if (stock > 0 && nextQuantity > stock) {
        return stock;
      }

      return nextQuantity;
    });
  };

  const handleAddToCart = async () => {
    if (!product?._id || !inStock || addingToCart) {
      return;
    }

    setAddingToCart(true);
    setCartMessage("");
    setError("");

    try {
      await addItem(product._id, quantity);

      setCartMessage(
        `${quantity} ${quantity === 1 ? "item" : "items"} added to your cart.`,
      );
    } catch (err) {
      console.error("Add to cart error:", err);

      setError(err?.message || "Unable to add this product to your cart.");
    } finally {
      setAddingToCart(false);
    }
  };

  const showPreviousImage = () => {
    if (images.length <= 1) return;

    setSelectedImageIndex((current) =>
      current === 0 ? images.length - 1 : current - 1,
    );
  };

  const showNextImage = () => {
    if (images.length <= 1) return;

    setSelectedImageIndex((current) =>
      current === images.length - 1 ? 0 : current + 1,
    );
  };

  if (loading) {
    return <ProductDetailsLoading />;
  }

  if (error && !product) {
    return (
      <ProductDetailsError
        message={error}
        onRetry={fetchProduct}
        onBack={() => router.push("/marketplace")}
      />
    );
  }

  if (!product) {
    return null;
  }

  const selectedImage = images[selectedImageIndex];

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(124,58,255,0.12),transparent_38%)]" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        {/* Back */}
        <button
          type="button"
          onClick={() => router.push("/marketplace")}
          className="mb-7 inline-flex cursor-pointer items-center gap-2 text-sm text-white/40 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to marketplace
        </button>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3.5 text-sm text-red-300">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(380px,0.95fr)] xl:gap-14">
          {/* Images */}
          <section>
            <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.035]">
              <div className="aspect-square sm:aspect-[4/3]">
                {selectedImage?.url ? (
                  <img
                    src={selectedImage.url}
                    alt={selectedImage.alt}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Box size={54} className="text-white/15" />
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPreviousImage}
                    className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-black/60 text-white/70 backdrop-blur-xl transition hover:bg-black hover:text-white"
                    aria-label="Previous product image"
                  >
                    <ChevronLeft size={20} />
                  </button>

                  <button
                    type="button"
                    onClick={showNextImage}
                    className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-black/60 text-white/70 backdrop-blur-xl transition hover:bg-black hover:text-white"
                    aria-label="Next product image"
                  >
                    <ChevronRight size={20} />
                  </button>

                  <span className="absolute bottom-4 right-4 rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-xs text-white/60 backdrop-blur-xl">
                    {selectedImageIndex + 1} / {images.length}
                  </span>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {images.map((image, index) => {
                  const selected = index === selectedImageIndex;

                  return (
                    <button
                      key={`${image.url}-${index}`}
                      type="button"
                      onClick={() => setSelectedImageIndex(index)}
                      className={`h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-2xl border transition sm:h-24 sm:w-24 ${
                        selected
                          ? "border-[#7C3BFF] ring-2 ring-[#7C3BFF]/20"
                          : "border-white/10 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={image.url}
                        alt={image.alt}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Product information */}
          <section className="lg:pt-2">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A98CFF]">
              {formatCategory(product.category)}
            </p>

            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              {product.title}
            </h1>

            {/* Stock */}
            <div className="mt-5 flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${stockState.dotClassName}`}
              />

              <span className={`text-sm font-medium ${stockState.className}`}>
                {stockState.label}
              </span>

              <span className="text-sm text-white/25">
                · {stockState.description}
              </span>
            </div>

            {/* Price */}
            <div className="mt-7">
              <p className="text-xs uppercase tracking-[0.15em] text-white/25">
                Price
              </p>

              <p className="mt-2 text-3xl font-semibold">
                {formatProductPrice(product)}
              </p>
            </div>

            {/* Description */}
            {product.description && (
              <div className="mt-8 border-t border-white/[0.08] pt-7">
                <h2 className="text-sm font-medium text-white/70">
                  About this product
                </h2>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-white/45">
                  {product.description}
                </p>
              </div>
            )}

            {/* Purchase */}
            <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
                <div>
                  <p className="mb-2 text-xs text-white/35">Quantity</p>

                  <div className="flex h-12 items-center rounded-2xl border border-white/10 bg-black/30">
                    <button
                      type="button"
                      onClick={() => changeQuantity(-1)}
                      disabled={quantity <= 1 || !inStock}
                      className="flex h-full w-12 cursor-pointer items-center justify-center text-white/50 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-20"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={16} />
                    </button>

                    <span className="min-w-10 text-center text-sm font-medium">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() => changeQuantity(1)}
                      disabled={!inStock || quantity >= stock}
                      className="flex h-full w-12 cursor-pointer items-center justify-center text-white/50 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-20"
                      aria-label="Increase quantity"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!inStock || addingToCart}
                  className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-white/30"
                >
                  {addingToCart ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Adding...
                    </>
                  ) : !inStock ? (
                    "Currently unavailable"
                  ) : (
                    <>
                      <ShoppingBag size={17} />
                      Add to cart
                    </>
                  )}
                </button>
              </div>

              {cartMessage && (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.06] px-4 py-3">
                  <div className="flex items-center gap-2 text-xs text-emerald-300">
                    <Check size={15} />
                    {cartMessage}
                  </div>

                  <button
                    type="button"
                    onClick={() => router.push("/cart")}
                    className="shrink-0 cursor-pointer text-xs font-medium text-white/65 transition hover:text-white"
                  >
                    View cart
                  </button>
                </div>
              )}
            </div>

            {/* Seller */}
            <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.025] p-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-white/25">
                Sold by
              </p>

              <div className="mt-4 flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
                  <Store size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium text-white/80">
                      {vendorName}
                    </p>

                    <ShieldCheck
                      size={15}
                      className="shrink-0 text-emerald-300"
                    />
                  </div>

                  {vendorLocation && (
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-white/30">
                      <MapPin size={12} />
                      <span>{vendorLocation}</span>
                    </div>
                  )}
                </div>

                {vendor?._id && (
                  <button
                    type="button"
                    onClick={() =>
                      router.push(`/marketplace/vendors/${vendor._id}`)
                    }
                    className="hidden cursor-pointer text-xs font-medium text-[#A98CFF] transition hover:text-white sm:block"
                  >
                    Visit store
                  </button>
                )}
              </div>

              {vendor?._id && (
                <button
                  type="button"
                  onClick={() =>
                    router.push(`/marketplace/vendors/${vendor._id}`)
                  }
                  className="mt-4 h-10 w-full cursor-pointer rounded-xl border border-white/10 text-xs font-medium text-white/50 transition hover:bg-white/[0.04] hover:text-white sm:hidden"
                >
                  Visit store
                </button>
              )}
            </div>

            {/* Purchase information */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <InfoCard
                icon={Package}
                title="Inventory tracked"
                description="Availability is based on the vendor's current stock."
              />

              <InfoCard
                icon={Truck}
                title="Delivery"
                description="Delivery information is confirmed during checkout."
              />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function InfoCard({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-white/35">
        <Icon size={16} />
      </div>

      <div>
        <p className="text-xs font-medium text-white/60">{title}</p>

        <p className="mt-1 text-[11px] leading-5 text-white/25">
          {description}
        </p>
      </div>
    </div>
  );
}

function ProductDetailsLoading() {
  return (
    <main className="min-h-screen bg-black px-5 pb-32 pt-28 text-white sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 h-5 w-40 animate-pulse rounded bg-white/[0.06]" />

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-[4/3] animate-pulse rounded-[30px] bg-white/[0.05]" />

          <div className="pt-3">
            <div className="h-3 w-24 animate-pulse rounded bg-white/[0.05]" />

            <div className="mt-5 h-10 w-4/5 animate-pulse rounded bg-white/[0.07]" />

            <div className="mt-3 h-10 w-1/2 animate-pulse rounded bg-white/[0.07]" />

            <div className="mt-8 h-9 w-36 animate-pulse rounded bg-white/[0.07]" />

            <div className="mt-10 h-4 w-full animate-pulse rounded bg-white/[0.04]" />

            <div className="mt-3 h-4 w-full animate-pulse rounded bg-white/[0.04]" />

            <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-white/[0.04]" />

            <div className="mt-10 h-32 animate-pulse rounded-3xl bg-white/[0.04]" />
          </div>
        </div>
      </div>
    </main>
  );
}

function ProductDetailsError({ message, onRetry, onBack }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-5 text-white">
      <div className="w-full max-w-md rounded-3xl border border-red-500/20 bg-red-500/[0.06] p-7 text-center">
        <CircleAlert size={38} className="mx-auto text-red-400" />

        <h1 className="mt-5 text-xl font-semibold">Product unavailable</h1>

        <p className="mt-3 text-sm leading-6 text-white/45">{message}</p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onBack}
            className="h-11 cursor-pointer rounded-xl border border-white/10 text-sm text-white/55 transition hover:bg-white/[0.04] hover:text-white"
          >
            Marketplace
          </button>

          <button
            type="button"
            onClick={onRetry}
            className="h-11 cursor-pointer rounded-xl bg-white text-sm font-semibold text-black"
          >
            Try again
          </button>
        </div>
      </div>
    </main>
  );
}

function normalizeImage(image, title, index) {
  if (typeof image === "string") {
    return {
      url: image,
      alt: `${title || "Product"} image ${index + 1}`,
    };
  }

  return {
    url: image?.url || image?.secure_url || image?.secureUrl || "",
    alt: image?.alt?.trim() || `${title || "Product"} image ${index + 1}`,
  };
}

function formatProductPrice(product) {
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
  const categories = {
    fashion: "Fashion",
    furniture: "Furniture",
    electronics: "Electronics",
    handmade: "Handmade",
    art: "Art",
    beauty: "Beauty",
    home: "Home & Living",
    other: "Other",
  };

  return categories[value] || value?.replaceAll("_", " ") || "Other";
}
