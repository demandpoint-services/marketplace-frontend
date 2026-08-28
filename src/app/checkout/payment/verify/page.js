"use client";

import { Suspense, useEffect, useRef, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import {
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { verifyOrderPayment } from "@/lib/api";

export default function PaymentVerifyPage() {
  return (
    <Suspense fallback={<Verifying />}>
      <VerifyContent />
    </Suspense>
  );
}

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const reference = searchParams.get("reference");

  const verificationStarted = useRef(false);

  const [status, setStatus] = useState("verifying");

  const [message, setMessage] = useState("Confirming your payment...");

  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    if (verificationStarted.current) {
      return;
    }

    verificationStarted.current = true;

    async function verify() {
      if (!reference) {
        setStatus("failed");

        setMessage("The payment reference is missing.");

        return;
      }

      try {
        const data = await verifyOrderPayment(reference);

        if (!data?.success) {
          throw new Error(data?.message || "Payment verification failed.");
        }

        const verifiedOrderId = data?.order?._id || "";

        setOrderId(verifiedOrderId);

        setStatus("success");

        setMessage("Your payment has been verified successfully.");
      } catch (err) {
        console.error("Payment verification error:", err);

        setStatus("failed");

        setMessage(err?.message || "We couldn't verify your payment.");
      }
    }

    verify();
  }, [reference]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <BackgroundEffects />

      <div className="relative mx-auto flex min-h-screen w-full max-w-2xl items-center justify-center px-5 py-28 sm:px-6">
        <div className="w-full rounded-3xl border border-white/10 bg-white/[0.035] p-7 text-center backdrop-blur-xl sm:p-10">
          {status === "verifying" && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/10">
                <LoaderCircle
                  size={28}
                  className="animate-spin text-[#A98CFF]"
                />
              </div>

              <h1 className="mt-6 text-2xl font-semibold">Verifying payment</h1>

              <p className="mt-3 text-sm text-white/40">{message}</p>
            </>
          )}

          {status === "success" && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                <CheckCircle2 size={30} />
              </div>

              <h1 className="mt-6 text-2xl font-semibold">
                Payment successful
              </h1>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/40">
                {message} Your order is now confirmed and can proceed to
                fulfilment.
              </p>

              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-white/30">
                <ShieldCheck size={14} />
                Payment verified by Paystack
              </div>

              <button
                type="button"
                onClick={() =>
                  router.push(orderId ? `/orders/${orderId}` : "/orders")
                }
                className="mt-7 min-h-12 w-full cursor-pointer rounded-2xl bg-[#7C3BFF] px-6 py-3 text-sm font-semibold transition hover:bg-[#8B52FF]"
              >
                View order
              </button>
            </>
          )}

          {status === "failed" && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
                <CircleAlert size={29} />
              </div>

              <h1 className="mt-6 text-2xl font-semibold">
                Payment not verified
              </h1>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/40">
                {message}
              </p>

              <button
                type="button"
                onClick={() => router.push("/orders")}
                className="mt-7 min-h-12 w-full cursor-pointer rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-semibold transition hover:bg-white/[0.07]"
              >
                View my orders
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

function Verifying() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black text-white">
      <LoaderCircle size={28} className="animate-spin text-[#A98CFF]" />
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
