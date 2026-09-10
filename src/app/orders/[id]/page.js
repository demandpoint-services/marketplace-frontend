"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Box,
  CheckCircle2,
  CircleAlert,
  Clock3,
  CreditCard,
  MapPin,
  PackageCheck,
  ReceiptText,
  Store,
  Truck,
} from "lucide-react";

import { getOrderById } from "@/lib/api";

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

function StatusPill({ status }) {
  const normalized = String(status || "").toLowerCase();

  const config = {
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
      icon: Box,
      className: "border-blue-500/20 bg-blue-500/10 text-blue-300",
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
      icon: CircleAlert,
      className: "border-red-500/20 bg-red-500/10 text-red-300",
    },
  };

  const current = config[normalized] || {
    label: status || "Unknown",
    icon: Box,
    className: "border-white/10 bg-white/[0.04] text-white/60",
  };

  const Icon = current.icon;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${current.className}`}
    >
      <Icon size={14} />
      {current.label}
    </div>
  );
}

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const orderId = params?.id;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return;

    async function loadOrder() {
      try {
        setLoading(true);
        setError("");

        const data = await getOrderById(orderId);

        setOrder(data?.order || data);
      } catch (err) {
        console.error("Load order error:", err);

        setError(err?.message || "Unable to load this order.");
      } finally {
        setLoading(false);
      }
    }

    loadOrder();
  }, [orderId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-black px-4 pb-24 pt-28 text-white sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="h-9 w-48 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="mt-6 h-96 animate-pulse rounded-3xl border border-white/10 bg-white/[0.035]" />
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-black px-4 pb-24 pt-28 text-white sm:px-6">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-8 text-center">
            <CircleAlert size={30} className="mx-auto text-red-300" />

            <h1 className="mt-4 text-xl font-semibold">Order unavailable</h1>

            <p className="mt-2 text-sm text-red-200/70">
              {error || "The requested order could not be found."}
            </p>

            <button
              type="button"
              onClick={() => router.push("/orders")}
              className="mt-6 rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-3 text-sm font-medium"
            >
              Back to orders
            </button>
          </div>
        </div>
      </main>
    );
  }

  const address = order.shippingAddress || {};

  return (
    <main className="min-h-screen bg-black px-4 pb-28 pt-28 text-white sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <button
          type="button"
          onClick={() => router.push("/orders")}
          className="mb-7 inline-flex items-center gap-2 text-sm text-white/45 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to orders
        </button>

        <section className="flex flex-col gap-5 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#A98CFF]">Order details</p>

            <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">
              {order.orderNumber || order._id}
            </h1>

            <p className="mt-2 text-sm text-white/35">Placed {formatDate(order.createdAt)}</p>
          </div>

          <StatusPill status={order.status} />
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <ReceiptText size={19} className="text-[#A98CFF]" />

                <h2 className="text-lg font-semibold">Order items</h2>
              </div>

              <div className="mt-6 divide-y divide-white/10">
                {order.items?.map((item) => (
                  <div
                    key={item._id || item.product}
                    className="flex gap-4 py-5 first:pt-0 last:pb-0"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-white/20">
                          <Box size={22} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-medium text-white/90">{item.title}</h3>

                      <p className="mt-1 text-xs text-white/35">Quantity: {item.quantity}</p>

                      <p className="mt-3 text-sm font-medium">{formatMoney(item.lineTotalKobo)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {Array.isArray(order.vendorOrders) && order.vendorOrders.length > 0 && (
              <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <Store size={19} className="text-[#A98CFF]" />

                  <h2 className="text-lg font-semibold">Vendors</h2>
                </div>

                <div className="mt-5 space-y-3">
                  {order.vendorOrders.map((vendorOrder) => (
                    <div
                      key={vendorOrder._id}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-4 py-4"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          {vendorOrder.storeName || "Marketplace vendor"}
                        </p>

                        <p className="mt-1 text-xs capitalize text-white/35">
                          {String(vendorOrder.status || "pending").replaceAll("_", " ")}
                        </p>
                      </div>

                      <p className="text-sm font-medium">{formatMoney(vendorOrder.subtotalKobo)}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <MapPin size={19} className="text-[#A98CFF]" />

                <h2 className="text-lg font-semibold">Delivery address</h2>
              </div>

              <div className="mt-5 text-sm leading-7 text-white/55">
                <p className="font-medium text-white/85">{address.recipientName || "—"}</p>

                <p>{address.phone || "—"}</p>

                <p>
                  {[
                    address.address,
                    address.city,
                    address.state,
                    address.postalCode,
                    address.country,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>

                {address.deliveryNotes && (
                  <p className="mt-3 rounded-xl border border-white/10 bg-black/25 p-3 text-xs text-white/40">
                    Note: {address.deliveryNotes}
                  </p>
                )}
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5">
              <h2 className="text-base font-semibold">Order summary</h2>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex justify-between text-white/45">
                  <span>Subtotal</span>
                  <span>{formatMoney(order.subtotalKobo)}</span>
                </div>

                <div className="flex justify-between text-white/45">
                  <span>Delivery</span>
                  <span>{formatMoney(order.deliveryFeeKobo)}</span>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <div className="flex items-end justify-between">
                    <span className="text-white/60">Total</span>

                    <span className="text-xl font-semibold">{formatMoney(order.totalKobo)}</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5">
              <div className="flex items-center gap-3">
                <CreditCard size={18} className="text-[#A98CFF]" />

                <h2 className="text-base font-semibold">Payment</h2>
              </div>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-white/35">Status</span>

                  <span className="capitalize text-white/75">
                    {String(order.paymentStatus || "pending").replaceAll("_", " ")}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-white/35">Provider</span>

                  <span className="capitalize text-white/75">{order.paymentProvider || "—"}</span>
                </div>

                {order.paidAt && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-white/35">Paid</span>

                    <span className="text-right text-white/75">{formatDate(order.paidAt)}</span>
                  </div>
                )}

                {order.paymentReference && (
                  <div>
                    <p className="text-xs text-white/35">Reference</p>

                    <p className="mt-2 break-all rounded-xl border border-white/10 bg-black/30 p-3 font-mono text-[11px] text-white/55">
                      {order.paymentReference}
                    </p>
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5">
              <h2 className="text-base font-semibold">Fulfilment</h2>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm text-white/35">Status</span>

                <span className="text-sm capitalize text-white/75">
                  {String(order.fulfillmentStatus || "pending").replaceAll("_", " ")}
                </span>
              </div>

              {order.fulfilledAt && (
                <p className="mt-3 text-xs text-white/35">
                  Completed {formatDate(order.fulfilledAt)}
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
