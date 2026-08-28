"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  CreditCard,
  LoaderCircle,
  LockKeyhole,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { useCart } from "@/context/CartContext";
import { createOrder } from "@/lib/api";

const initialForm = {
  recipientName: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "Nigeria",
  deliveryNotes: "",
};

export default function CheckoutPage() {
  const router = useRouter();

  const { cart, loading: cartLoading, subtotal } = useCart();

  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  /*
   * Phase 4 will replace this with the shipping quote returned
   * by POST /api/shipping/quote.
   */
  const deliveryFee = 0;

  const total = useMemo(() => {
    return subtotal + deliveryFee;
  }, [subtotal, deliveryFee]);

  const totalItems = useMemo(() => {
    return cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  }, [cart]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!cart.length) {
      setError("Your cart is empty.");
      return;
    }

    setSubmitting(true);

    try {
      const data = await createOrder(form);

      if (!data?.success || !data?.order) {
        throw new Error(data?.message || "Unable to create your checkout.");
      }

      router.push(`/checkout/payment?order=${data.order._id}`);
    } catch (err) {
      console.error("Checkout error:", err);

      setError(
        err?.message || "Unable to create your checkout. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (cartLoading) {
    return <CheckoutLoading />;
  }

  if (!cart.length) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-black text-white">
        <BackgroundEffects />

        <div className="relative mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center px-5 py-28 sm:px-6 lg:px-8">
          <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.035] p-8 text-center backdrop-blur-xl sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-white/40">
              <PackageCheck size={25} />
            </div>

            <h1 className="mt-6 text-2xl font-semibold tracking-tight">
              Your cart is empty
            </h1>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/45">
              Add products from the DemandPoint marketplace before proceeding to
              checkout.
            </p>

            <button
              type="button"
              onClick={() => router.push("/marketplace")}
              className="mt-7 inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-6 text-sm font-semibold text-white transition hover:bg-[#8B52FF]"
            >
              Explore marketplace
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <BackgroundEffects />

      {/*
       * Same general page rhythm as the other DemandPoint pages:
       * generous navbar clearance and bottom breathing room.
       */}
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-8 sm:mb-10">
          <div className="flex items-center gap-2 text-sm font-medium text-[#A98CFF]">
            <LockKeyhole size={15} />
            Secure checkout
          </div>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Complete your order
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/45 sm:text-base">
            Tell us where your order should be delivered. Your delivery cost
            will be determined from your destination and the location of each
            vendor.
          </p>
        </header>

        {/* Checkout progress */}
        <div className="mb-8 flex items-center gap-3 overflow-x-auto rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3.5 sm:w-fit">
          <CheckoutStep number="1" label="Delivery" active />

          <div className="h-px w-8 shrink-0 bg-white/10" />

          <CheckoutStep number="2" label="Payment" />

          <div className="h-px w-8 shrink-0 bg-white/10" />

          <CheckoutStep number="3" label="Confirmation" />
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/[0.08] px-4 py-3.5 text-sm text-red-300">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />

            <span>{error}</span>
          </div>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px] xl:gap-8 xl:grid-cols-[minmax(0,1fr)_430px]">
          {/* Delivery form */}
          <form
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] backdrop-blur-xl"
          >
            <div className="border-b border-white/10 p-5 sm:p-7">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#7C3BFF]/25 bg-[#7C3BFF]/10 text-[#B79CFF]">
                  <MapPin size={20} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold sm:text-xl">
                    Delivery information
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-white/40">
                    Enter the address where you would like your products
                    delivered.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              <div className="grid gap-x-5 gap-y-6 md:grid-cols-2">
                <Field
                  label="Recipient name"
                  name="recipientName"
                  placeholder="Enter recipient's full name"
                  value={form.recipientName}
                  onChange={handleChange}
                  required
                  full
                />

                <Field
                  label="Phone number"
                  name="phone"
                  type="tel"
                  placeholder="08012345678"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />

                <Field
                  label="Country"
                  name="country"
                  placeholder="Nigeria"
                  value={form.country}
                  onChange={handleChange}
                  required
                />

                <Field
                  label="Delivery address"
                  name="address"
                  placeholder="House number, street, area..."
                  value={form.address}
                  onChange={handleChange}
                  required
                  textarea
                  full
                />

                <Field
                  label="City"
                  name="city"
                  placeholder="e.g. Abuja"
                  value={form.city}
                  onChange={handleChange}
                  required
                />

                <Field
                  label="State"
                  name="state"
                  placeholder="e.g. FCT"
                  value={form.state}
                  onChange={handleChange}
                  required
                />

                <Field
                  label="Postal code"
                  optional
                  name="postalCode"
                  placeholder="Postal code"
                  value={form.postalCode}
                  onChange={handleChange}
                />

                <Field
                  label="Delivery notes"
                  optional
                  name="deliveryNotes"
                  placeholder="Landmark, gate instructions, preferred contact..."
                  value={form.deliveryNotes}
                  onChange={handleChange}
                  textarea
                  full
                />
              </div>

              {/* Logistics notice */}
              <div className="mt-7 flex items-start gap-3 rounded-2xl border border-[#7C3BFF]/15 bg-[#7C3BFF]/[0.06] p-4">
                <Truck size={19} className="mt-0.5 shrink-0 text-[#A98CFF]" />

                <div>
                  <p className="text-sm font-medium text-white/80">
                    Delivery is calculated by shipment
                  </p>

                  <p className="mt-1 text-xs leading-5 text-white/40">
                    Products from different vendors may be dispatched
                    separately. Your final delivery charge will reflect the
                    required shipments.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-7 inline-flex min-h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#8B52FF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Preparing checkout...
                  </>
                ) : (
                  <>
                    Continue to payment
                    <ChevronRight size={17} />
                  </>
                )}
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-white/30">
                <ShieldCheck size={14} />
                Your checkout is securely processed
              </div>
            </div>
          </form>

          {/* Order summary */}
          <aside className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] backdrop-blur-xl lg:sticky lg:top-28">
            <div className="flex items-center justify-between border-b border-white/10 p-5 sm:p-6">
              <div>
                <h2 className="text-lg font-semibold">Order summary</h2>

                <p className="mt-1 text-xs text-white/35">
                  {totalItems} item{totalItems === 1 ? "" : "s"} in your order
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.05] text-white/45">
                <PackageCheck size={19} />
              </div>
            </div>

            {/* Products */}
            <div className="max-h-[390px] space-y-5 overflow-y-auto p-5 sm:p-6">
              {cart.map((item) => {
                const product = item.product;

                const priceKobo =
                  Number(item.priceKobo) ||
                  Math.round(Number(item.price || 0) * 100);

                const quantity = Number(item.quantity || 0);

                const lineTotal = (priceKobo * quantity) / 100;

                const firstImage = product?.images?.[0];

                const image =
                  (typeof firstImage === "object"
                    ? firstImage?.url
                    : firstImage) || "";

                return (
                  <div key={item._id || product?._id} className="flex gap-3.5">
                    <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.04]">
                      {image ? (
                        <Image
                          src={image}
                          alt={product?.title || item.title || "Product"}
                          fill
                          sizes="72px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-white/20">
                          <PackageCheck size={20} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 text-sm font-medium leading-5 text-white/85">
                        {product?.title || item.title || "Product"}
                      </h3>

                      <p className="mt-1 text-xs text-white/35">
                        Quantity: {quantity}
                      </p>

                      <p className="mt-2 text-sm font-semibold">
                        {formatNaira(lineTotal)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Totals */}
            <div className="border-t border-white/10 p-5 sm:p-6">
              <div className="space-y-3.5 text-sm">
                <SummaryRow label="Subtotal" value={formatNaira(subtotal)} />

                <div className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2 text-white/40">
                    <Truck size={14} />
                    Delivery
                  </span>

                  <span className="text-xs font-medium text-[#A98CFF]">
                    Calculated from address
                  </span>
                </div>
              </div>

              <div className="my-5 border-t border-white/10" />

              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white/65">
                    Estimated total
                  </p>

                  <p className="mt-1 text-[11px] text-white/30">
                    Before delivery
                  </p>
                </div>

                <span className="text-2xl font-semibold tracking-tight">
                  {formatNaira(total)}
                </span>
              </div>

              {/* Paystack */}
              <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/20 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-white/45">
                  <CreditCard size={17} />
                </div>

                <div>
                  <p className="text-xs font-medium text-white/65">
                    Secure payment
                  </p>

                  <p className="mt-0.5 text-[11px] text-white/30">
                    Payments are processed securely through Paystack.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Trust footer */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-white/30">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={14} />
            Secure checkout
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Truck size={14} />
            Vendor-based delivery
          </span>

          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={14} />
            Verified order details
          </span>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  optional = false,
  textarea = false,
  full = false,
  ...props
}) {
  const className = `
    w-full rounded-2xl border border-white/10
    bg-black/30 px-4 text-sm text-white
    outline-none transition
    placeholder:text-white/20
    hover:border-white/15
    focus:border-[#7C3BFF]/70
    focus:bg-black/40
    focus:ring-4 focus:ring-[#7C3BFF]/10
  `;

  return (
    <div className={full ? "md:col-span-2" : ""}>
      <label
        htmlFor={props.name}
        className="mb-2 block text-sm font-medium text-white/65"
      >
        {label}

        {optional && (
          <span className="ml-1.5 text-xs font-normal text-white/25">
            Optional
          </span>
        )}
      </label>

      {textarea ? (
        <textarea
          id={props.name}
          rows={3}
          {...props}
          className={`${className} resize-none py-3.5`}
        />
      ) : (
        <input id={props.name} {...props} className={`${className} h-13`} />
      )}
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-white/40">{label}</span>
      <span className="font-medium text-white/75">{value}</span>
    </div>
  );
}

function CheckoutStep({ number, label, active = false }) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
          active
            ? "bg-[#7C3BFF] text-white"
            : "border border-white/10 bg-white/[0.04] text-white/30"
        }`}
      >
        {number}
      </span>

      <span
        className={`text-xs font-medium ${
          active ? "text-white/75" : "text-white/30"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

function BackgroundEffects() {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

      <div className="pointer-events-none absolute -left-40 top-64 h-96 w-96 rounded-full bg-[#6100FF]/10 blur-3xl" />
    </>
  );
}

function CheckoutLoading() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <BackgroundEffects />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-4 w-28 rounded-full bg-white/10" />

          <div className="mt-4 h-10 w-72 rounded-xl bg-white/10" />

          <div className="mt-4 h-4 w-96 max-w-full rounded bg-white/5" />

          <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="h-[650px] rounded-3xl border border-white/10 bg-white/[0.025]" />

            <div className="h-[500px] rounded-3xl border border-white/10 bg-white/[0.025]" />
          </div>
        </div>
      </div>
    </main>
  );
}

function formatNaira(value) {
  const amount = Number(value || 0);

  return `₦${amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
