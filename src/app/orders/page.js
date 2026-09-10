"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Clock3,
  PackageCheck,
  PackageOpen,
  ShoppingBag,
  Truck,
} from "lucide-react";

import { getMyOrders } from "@/lib/api";

function formatMoney(kobo = 0) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(Number(kobo || 0) / 100);
}

function formatDate(value) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getStatusConfig(status) {
  const normalized = String(status || "").toLowerCase();

  const map = {
    pending_payment: {
      label: "Pending payment",
      icon: Clock3,
      className: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    },

    paid: {
      label: "Paid",
      icon: CheckCircle2,
      className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
    },

    processing: {
      label: "Processing",
      icon: PackageOpen,
      className: "border-blue-500/20 bg-blue-500/10 text-blue-300",
    },

    partially_shipped: {
      label: "Partially shipped",
      icon: Truck,
      className: "border-violet-500/20 bg-violet-500/10 text-violet-300",
    },

    shipped: {
      label: "Shipped",
      icon: Truck,
      className: "border-cyan-500/20 bg-cyan-500/10 text-cyan-300",
    },

    delivered: {
      label: "Delivered",
      icon: PackageCheck,
      className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
    },

    cancelled: {
      label: "Cancelled",
      icon: Box,
      className: "border-red-500/20 bg-red-500/10 text-red-300",
    },
  };

  return (
    map[normalized] || {
      label: status || "Unknown",
      icon: Box,
      className: "border-white/10 bg-white/[0.04] text-white/60",
    }
  );
}

export default function OrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        setLoading(true);
        setError("");

        const data = await getMyOrders();

        const list = Array.isArray(data) ? data : data?.orders || [];

        setOrders(list);
      } catch (err) {
        console.error("Load orders error:", err);

        setError(err?.message || "Unable to load your orders.");
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  return (
    <main className="min-h-screen bg-black px-4 pb-28 pt-28 text-white sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <section className="mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 px-3 py-1 text-xs font-medium text-[#B69DFF]">
            <ShoppingBag size={14} />
            Marketplace
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">My Orders</h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/45">
            Track your marketplace purchases, payment status, fulfilment, and delivery progress.
          </p>
        </section>

        {loading && (
          <div className="grid gap-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-3xl border border-white/10 bg-white/[0.035]"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-6">
            <p className="text-sm font-medium text-red-300">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium transition hover:bg-white/[0.08]"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="rounded-3xl border border-white/10 bg-white/[0.035] px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 text-[#A98CFF]">
              <ShoppingBag size={28} />
            </div>

            <h2 className="mt-5 text-xl font-semibold">No orders yet</h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/40">
              When you purchase products from the marketplace, your orders will appear here.
            </p>

            <button
              type="button"
              onClick={() => router.push("/marketplace")}
              className="mt-6 rounded-2xl bg-[#7C3BFF] px-5 py-3 text-sm font-semibold transition hover:bg-[#8B52FF]"
            >
              Browse marketplace
            </button>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="grid gap-5">
            {orders.map((order) => {
              const status = getStatusConfig(order.status);
              const StatusIcon = status.icon;

              const previewItems = Array.isArray(order.items) ? order.items.slice(0, 3) : [];

              return (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] backdrop-blur-xl"
                >
                  <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-white/30">Order</p>

                      <h2 className="mt-1 text-base font-semibold sm:text-lg">
                        {order.orderNumber || order._id}
                      </h2>

                      <p className="mt-1 text-xs text-white/35">{formatDate(order.createdAt)}</p>
                    </div>

                    <div
                      className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${status.className}`}
                    >
                      <StatusIcon size={14} />
                      {status.label}
                    </div>
                  </div>

                  <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_auto]">
                    <div className="space-y-3">
                      {previewItems.map((item) => (
                        <div key={item._id || item.product} className="flex items-center gap-4">
                          <div className="h-14 w-14 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04]">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title || "Product"}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-white/20">
                                <Box size={20} />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white/85">
                              {item.title}
                            </p>

                            <p className="mt-1 text-xs text-white/35">Qty {item.quantity}</p>
                          </div>
                        </div>
                      ))}

                      {order.items?.length > 3 && (
                        <p className="text-xs text-white/35">
                          +{order.items.length - 3} more item
                          {order.items.length - 3 === 1 ? "" : "s"}
                        </p>
                      )}
                    </div>

                    <div className="flex min-w-[200px] flex-col justify-between gap-5 border-t border-white/10 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                      <div>
                        <p className="text-xs text-white/35">Total</p>

                        <p className="mt-1 text-xl font-semibold">{formatMoney(order.totalKobo)}</p>

                        <p className="mt-2 text-xs text-white/35">
                          Payment:{" "}
                          <span className="capitalize text-white/60">
                            {String(order.paymentStatus || "pending").replaceAll("_", " ")}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => router.push(`/orders/${order._id}`)}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium transition hover:border-[#7C3BFF]/30 hover:bg-[#7C3BFF]/10"
                      >
                        View order
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
