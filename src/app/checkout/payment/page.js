"use client";

import { Suspense, useEffect, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import {
  CircleAlert,
  CreditCard,
  LoaderCircle,
  LockKeyhole,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";

import { initializeOrderPayment } from "@/lib/api";

export default function CheckoutPaymentPage() {
  return (
    <Suspense fallback={<PaymentLoading />}>
      <PaymentContent />
    </Suspense>
  );
}

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const orderId = searchParams.get("order");

  const [initializing, setInitializing] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) {
      setError("We couldn't find the order for this payment.");
    }
  }, [orderId]);

  const handlePayment = async () => {
    if (!orderId || initializing) {
      return;
    }

    setError("");
    setInitializing(true);

    try {
      const data = await initializeOrderPayment(orderId);

      if (data?.alreadyPaid) {
        router.push(`/orders/${orderId}?payment=success`);

        return;
      }

      const authorizationUrl = data?.payment?.authorizationUrl;

      if (!authorizationUrl) {
        throw new Error("Paystack checkout URL was not returned.");
      }

      window.location.assign(authorizationUrl);
    } catch (err) {
      console.error("Payment initialization error:", err);

      setError(err?.message || "Unable to start payment. Please try again.");

      setInitializing(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <BackgroundEffects />

      <div className="relative mx-auto w-full max-w-5xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        <header className="mb-10">
          <div className="flex items-center gap-2 text-sm font-medium text-[#A98CFF]">
            <LockKeyhole size={15} />
            Secure checkout
          </div>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Payment
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-white/45 sm:text-base">
            Your order is ready. Continue to Paystack to complete your payment
            securely.
          </p>
        </header>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/[0.08] px-4 py-3.5 text-sm text-red-300">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />

            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-6 backdrop-blur-xl sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#7C3BFF]/25 bg-[#7C3BFF]/10 text-[#B79CFF]">
                <CreditCard size={21} />
              </div>

              <div>
                <h2 className="text-xl font-semibold">Complete payment</h2>

                <p className="mt-1 text-sm leading-6 text-white/40">
                  You'll be redirected to Paystack to choose an available
                  payment method and securely complete your order.
                </p>
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-white/[0.07] bg-black/30 p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-white/30">
                Order ID
              </p>

              <p className="mt-2 break-all text-sm font-medium text-white/75">
                {orderId || "Order reference unavailable"}
              </p>
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#7C3BFF]/15 bg-[#7C3BFF]/[0.06] p-4">
              <ShieldCheck
                size={18}
                className="mt-0.5 shrink-0 text-[#A98CFF]"
              />

              <div>
                <p className="text-sm font-medium text-white/75">
                  Secure Paystack checkout
                </p>

                <p className="mt-1 text-xs leading-5 text-white/40">
                  DemandPoint does not need to collect your card or banking
                  credentials directly.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePayment}
              disabled={initializing || !orderId}
              className="mt-7 inline-flex min-h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#8B52FF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {initializing ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Connecting to Paystack...
                </>
              ) : (
                <>
                  <LockKeyhole size={17} />
                  Pay securely
                </>
              )}
            </button>
          </section>

          <aside className="h-fit rounded-3xl border border-white/10 bg-white/[0.035] p-6 backdrop-blur-xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.05] text-white/45">
              <PackageCheck size={20} />
            </div>

            <h2 className="mt-5 text-lg font-semibold">Order created</h2>

            <p className="mt-2 text-sm leading-6 text-white/40">
              Your order is currently awaiting payment. It will only be
              confirmed after the payment has been successfully verified.
            </p>

            <div className="my-6 border-t border-white/10" />

            <div className="flex items-start gap-2 text-xs leading-5 text-white/35">
              <LockKeyhole size={14} className="mt-0.5 shrink-0" />
              Payment is securely processed through Paystack.
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function PaymentLoading() {
  return (
    <main className="relative min-h-screen bg-black text-white">
      <BackgroundEffects />

      <div className="relative flex min-h-screen items-center justify-center px-5">
        <div className="text-center">
          <LoaderCircle
            size={28}
            className="mx-auto animate-spin text-[#A98CFF]"
          />

          <p className="mt-4 text-sm text-white/40">Preparing payment...</p>
        </div>
      </div>
    </main>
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
