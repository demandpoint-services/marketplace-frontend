"use client";

import { useState } from "react";

import {
  ArrowLeft,
  Box,
  ChevronRight,
  CircleAlert,
  LoaderCircle,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from "lucide-react";

import { useRouter } from "next/navigation";

import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const router = useRouter();

  const {
    cart,
    loading,
    error,
    setError,

    itemCount,
    subtotal,

    updatingProductId,

    updateItemQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [clearing, setClearing] = useState(false);

  const handleQuantityChange = async (item, nextQuantity) => {
    const product = item?.product;

    if (!product?._id) return;

    if (nextQuantity < 1) return;

    const stock = Number(product.stock || 0);

    if (stock > 0 && nextQuantity > stock) {
      setError(
        `Only ${stock} ${
          stock === 1 ? "unit is" : "units are"
        } currently available.`,
      );

      return;
    }

    try {
      await updateItemQuantity(product._id, nextQuantity);
    } catch {
      // Error already handled by context.
    }
  };

  const handleRemove = async (productId) => {
    try {
      await removeItem(productId);
    } catch {
      // Context handles the message.
    }
  };

  const handleClear = async () => {
    if (clearing) return;

    const confirmed = window.confirm("Remove all products from your cart?");

    if (!confirmed) return;

    setClearing(true);

    try {
      await clearCart();
    } catch {
      // Context handles the message.
    } finally {
      setClearing(false);
    }
  };

  if (loading) {
    return <CartLoadingState />;
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.13),transparent_40%)]" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => router.push("/marketplace")}
          className="mb-7 inline-flex cursor-pointer items-center gap-2 text-sm text-white/40 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Continue shopping
        </button>

        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-sm font-medium text-[#A98CFF]">
              Marketplace
            </p>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Your cart
            </h1>

            <p className="mt-3 text-sm text-white/40">
              {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
            </p>
          </div>

          {cart.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              disabled={clearing}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-500/15 bg-red-500/[0.05] px-4 text-sm text-red-300/70 transition hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {clearing ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}
              Clear cart
            </button>
          )}
        </header>

        {error && (
          <div className="mb-6 flex items-start justify-between gap-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3.5 text-sm text-red-300">
            <div className="flex items-start gap-3">
              <CircleAlert size={18} className="mt-0.5 shrink-0" />

              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={() => setError("")}
              className="text-red-300/60 transition hover:text-red-200"
              aria-label="Dismiss cart error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {cart.length === 0 ? (
          <EmptyCart onShop={() => router.push("/marketplace")} />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            {/* Cart items */}
            <section className="space-y-4">
              {cart.map((item) => (
                <CartItemCard
                  key={item._id || item.product?._id}
                  item={item}
                  busy={updatingProductId === item.product?._id}
                  onDecrease={() =>
                    handleQuantityChange(item, Number(item.quantity) - 1)
                  }
                  onIncrease={() =>
                    handleQuantityChange(item, Number(item.quantity) + 1)
                  }
                  onRemove={() => handleRemove(item.product?._id)}
                  onOpen={() =>
                    router.push(`/marketplace/products/${item.product?._id}`)
                  }
                />
              ))}
            </section>

            {/* Summary */}
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
                <h2 className="text-lg font-semibold">Order summary</h2>

                <div className="mt-6 space-y-4">
                  <SummaryRow
                    label={`Items (${itemCount})`}
                    value={formatNaira(subtotal)}
                  />

                  <SummaryRow
                    label="Delivery"
                    value="Calculated at checkout"
                    subtle
                  />
                </div>

                <div className="mt-6 border-t border-white/10 pt-5">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-sm text-white/40">Subtotal</p>

                      <p className="mt-1 text-xs text-white/25">
                        Delivery not included
                      </p>
                    </div>

                    <p className="text-2xl font-semibold">
                      {formatNaira(subtotal)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    /*
                     * Checkout is our next
                     * Phase 8D module.
                     *
                     * For now this route will be
                     * implemented immediately after
                     * cart testing.
                     */
                    router.push("/checkout");
                  }}
                  className="mt-6 flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] text-sm font-semibold transition hover:bg-[#6A2EE6]"
                >
                  Proceed to checkout
                  <ChevronRight size={17} />
                </button>

                <div className="mt-5 flex items-start gap-2 rounded-2xl border border-white/[0.07] bg-black/20 p-3">
                  <ShieldCheck
                    size={15}
                    className="mt-0.5 shrink-0 text-emerald-300"
                  />

                  <p className="text-xs leading-5 text-white/30">
                    Product availability and pricing are validated again before
                    your order is placed.
                  </p>
                </div>
              </section>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <CartInfo
                  icon={Package}
                  title="Stock protected"
                  description="Cart quantities cannot exceed available inventory."
                />

                <CartInfo
                  icon={Truck}
                  title="Delivery next"
                  description="Provide delivery details during checkout."
                />
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

function CartItemCard({
  item,
  busy,
  onDecrease,
  onIncrease,
  onRemove,
  onOpen,
}) {
  const product = item?.product;

  if (!product) {
    return null;
  }

  const image = getProductImage(product);

  const vendorName = product?.vendor?.storeName || "DemandPoint vendor";

  const stock = Number(product.stock || 0);

  const unitPrice = getItemPrice(item);

  const lineTotal = unitPrice * Number(item.quantity || 0);

  return (
    <article className="rounded-3xl border border-white/10 bg-white/[0.035] p-4 transition hover:border-white/[0.16] sm:p-5">
      <div className="flex gap-4 sm:gap-5">
        <button
          type="button"
          onClick={onOpen}
          className="h-24 w-24 shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.04] sm:h-28 sm:w-28"
        >
          {image ? (
            <img
              src={image}
              alt={product.title || "Product"}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Box size={27} className="text-white/15" />
            </div>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <button
                type="button"
                onClick={onOpen}
                className="line-clamp-2 cursor-pointer text-left font-semibold leading-6 transition hover:text-[#B59AFF]"
              >
                {product.title}
              </button>

              <div className="mt-1 flex items-center gap-1.5 text-xs text-white/30">
                <Store size={11} />

                <span className="truncate">{vendorName}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onRemove}
              disabled={busy}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white/25 transition hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label={`Remove ${product.title}`}
            >
              {busy ? (
                <LoaderCircle size={15} className="animate-spin" />
              ) : (
                <Trash2 size={15} />
              )}
            </button>
          </div>

          <p className="mt-4 text-sm font-medium text-white/65">
            {formatNaira(unitPrice)}{" "}
            <span className="font-normal text-white/25">each</span>
          </p>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[11px] text-white/25">Quantity</p>

              <div className="flex h-10 items-center rounded-xl border border-white/10 bg-black/25">
                <button
                  type="button"
                  onClick={onDecrease}
                  disabled={busy || Number(item.quantity) <= 1}
                  className="flex h-full w-10 cursor-pointer items-center justify-center text-white/45 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-20"
                >
                  <Minus size={14} />
                </button>

                <span className="min-w-8 text-center text-sm font-medium">
                  {item.quantity}
                </span>

                <button
                  type="button"
                  onClick={onIncrease}
                  disabled={busy || Number(item.quantity) >= stock}
                  className="flex h-full w-10 cursor-pointer items-center justify-center text-white/45 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-20"
                >
                  <Plus size={14} />
                </button>
              </div>

              <p className="mt-2 text-[10px] text-white/20">
                {stock} available
              </p>
            </div>

            <div className="text-right">
              <p className="text-[11px] text-white/25">Total</p>

              <p className="mt-1 text-lg font-semibold">
                {formatNaira(lineTotal)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function SummaryRow({ label, value, subtle = false }) {
  return (
    <div className="flex items-center justify-between gap-5">
      <span className="text-sm text-white/40">{label}</span>

      <span
        className={`text-right text-sm ${
          subtle ? "text-white/35" : "font-medium text-white/70"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function CartInfo({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7C3BFF]/10 text-[#A98CFF]">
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

function EmptyCart({ onShop }) {
  return (
    <section className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
        <ShoppingBag size={27} />
      </div>

      <h2 className="mt-6 text-xl font-semibold">Your cart is empty</h2>

      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/40">
        Explore the marketplace and add products you'd like to buy.
      </p>

      <button
        type="button"
        onClick={onShop}
        className="mt-6 h-12 cursor-pointer rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold transition hover:bg-[#6A2EE6]"
      >
        Explore marketplace
      </button>
    </section>
  );
}

function CartLoadingState() {
  return (
    <main className="min-h-screen bg-black px-5 pb-32 pt-28 text-white sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="h-9 w-48 animate-pulse rounded bg-white/[0.07]" />

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            {Array.from({
              length: 3,
            }).map((_, index) => (
              <div
                key={index}
                className="h-40 animate-pulse rounded-3xl border border-white/10 bg-white/[0.035]"
              />
            ))}
          </div>

          <div className="h-72 animate-pulse rounded-3xl border border-white/10 bg-white/[0.035]" />
        </div>
      </div>
    </main>
  );
}

function getProductImage(product) {
  const image = product?.images?.[0];

  if (!image) return "";

  if (typeof image === "string") {
    return image;
  }

  return image.url || image.secure_url || image.secureUrl || "";
}

function getItemPrice(item) {
  if (Number.isFinite(Number(item?.priceKobo))) {
    return Number(item.priceKobo) / 100;
  }

  return Number(item?.price || 0);
}

function formatNaira(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}
