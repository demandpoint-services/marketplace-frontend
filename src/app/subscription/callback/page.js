"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { verifySubscriptionPayment } from "@/lib/api";

function CallbackLoading() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-5 py-10 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.2),transparent_44%)]" />

      <div className="relative w-full max-w-lg rounded-[30px] border border-white/10 bg-white/[0.035] p-6 text-center backdrop-blur-xl sm:p-9">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#7C3BFF]/25 bg-[#7C3BFF]/10 text-[#B59AFF]">
          <LoaderCircle size={28} className="animate-spin" />
        </div>

        <h1 className="mt-6 text-3xl font-semibold tracking-tight">
          Loading payment details
        </h1>

        <p className="mt-3 text-sm leading-6 text-white/45">
          Please wait while we prepare your payment verification.
        </p>
      </div>
    </main>
  );
}

function SubscriptionCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState(
    "Confirming your subscription payment...",
  );
  const [subscription, setSubscription] = useState(null);

  const reference = searchParams.get("reference") || searchParams.get("trxref");

  const handleContinue = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      switch (user.role) {
        case "artisan":
          router.replace("/artisan/dashboard");
          break;

        case "client":
          router.replace("/dashboard/client");
          break;

        case "admin":
          router.replace("/admin/dashboard");
          break;

        default:
          router.replace("/");
      }
    } catch {
      router.replace("/");
    }
  };

  useEffect(() => {
    let active = true;

    const verifyPayment = async () => {
      if (!reference) {
        if (!active) return;

        setStatus("error");
        setMessage("The payment reference is missing.");
        return;
      }

      try {
        const data = await verifySubscriptionPayment(reference);

        if (!active) return;

        setSubscription(data?.subscription || null);
        setStatus("success");
        setMessage(
          data?.message ||
            "Your DemandPoint Professional subscription is active.",
        );

        window.dispatchEvent(new CustomEvent("subscription:changed"));

        const currentUser = localStorage.getItem("user");

        if (currentUser && data?.subscription) {
          try {
            const parsedUser = JSON.parse(currentUser);

            localStorage.setItem(
              "user",
              JSON.stringify({
                ...parsedUser,
                subscriptionRequired: false,
                subscription: data.subscription,
              }),
            );
          } catch (storageError) {
            console.error("Update subscription storage error:", storageError);
          }
        }
      } catch (error) {
        if (!active) return;

        console.error("Verify subscription payment error:", error);

        setStatus("error");
        setMessage(
          error?.message || "We could not verify your subscription payment.",
        );
      }
    };

    verifyPayment();

    return () => {
      active = false;
    };
  }, [reference]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-5 py-10 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.2),transparent_44%)]" />

      <div className="relative w-full max-w-lg rounded-[30px] border border-white/10 bg-white/[0.035] p-6 text-center backdrop-blur-xl sm:p-9">
        {status === "verifying" && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#7C3BFF]/25 bg-[#7C3BFF]/10 text-[#B59AFF]">
              <LoaderCircle size={28} className="animate-spin" />
            </div>

            <h1 className="mt-6 text-3xl font-semibold tracking-tight">
              Verifying payment
            </h1>

            <p className="mt-3 text-sm leading-6 text-white/45">
              Please wait while we securely confirm your payment with Paystack.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
              <CheckCircle2 size={29} />
            </div>

            <h1 className="mt-6 text-3xl font-semibold tracking-tight">
              Subscription activated
            </h1>

            <p className="mt-3 text-sm leading-6 text-white/50">{message}</p>

            {subscription && (
              <div className="mt-7 rounded-2xl border border-white/10 bg-black/30 p-5 text-left">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-white/40">Plan</span>

                  <span className="text-sm font-medium">
                    {subscription.planName || "DemandPoint Professional"}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                  <span className="text-sm text-white/40">Status</span>

                  <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium capitalize text-emerald-300">
                    {subscription.status}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                  <span className="text-sm text-white/40">Monthly fee</span>

                  <span className="text-sm font-medium">
                    ₦{Number(subscription.price || 500).toLocaleString("en-NG")}
                  </span>
                </div>

                {subscription.nextPaymentAt && (
                  <div className="mt-4 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                    <span className="text-sm text-white/40">Next billing</span>

                    <span className="text-right text-sm font-medium">
                      {new Date(subscription.nextPaymentAt).toLocaleDateString(
                        "en-NG",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        },
                      )}
                    </span>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleContinue}
              className="mt-7 inline-flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 font-semibold transition hover:bg-[#6A2EE6]"
            >
              <ShieldCheck size={18} />
              Continue to dashboard
            </button>
          </>
        )}

        {status === "error" && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/25 bg-red-500/10 text-red-300">
              <CircleAlert size={29} />
            </div>

            <h1 className="mt-6 text-3xl font-semibold tracking-tight">
              Verification unsuccessful
            </h1>

            <p className="mt-3 text-sm leading-6 text-white/50">{message}</p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/settings?section=subscription"
                className="inline-flex h-12 flex-1 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                Return to subscription
              </Link>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="h-12 flex-1 cursor-pointer rounded-xl bg-[#7C3BFF] text-sm font-semibold transition hover:bg-[#6A2EE6]"
              >
                Try verification again
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function SubscriptionCallbackPage() {
  return (
    <Suspense fallback={<CallbackLoading />}>
      <SubscriptionCallbackContent />
    </Suspense>
  );
}
