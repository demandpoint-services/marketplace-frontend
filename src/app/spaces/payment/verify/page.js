"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, CircleAlert, LoaderCircle } from "lucide-react";
import { verifySpaceBookingPayment } from "@/lib/api";

export default function Page() {
  return (
    <Suspense fallback={<Shell state="loading" />}>
      <Verifier />
    </Suspense>
  );
}
function Verifier() {
  const params = useSearchParams();
  const ref = params.get("reference") || params.get("trxref");
  const once = useRef(false);
  const [state, setState] = useState("loading");
  const [message, setMessage] = useState("Verifying your payment and confirming your reservation…");
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    if (!ref) {
      setState("error");
      setMessage(
        "No payment reference was returned. Please check your bookings before trying again."
      );
      return;
    }
    (async () => {
      try {
        const d = await verifySpaceBookingPayment(ref);
        setState("success");
        setMessage(d?.message || "Payment verified and your space is confirmed.");
      } catch (e) {
        setState("error");
        setMessage(e?.message || "We could not verify this payment.");
      }
    })();
  }, [ref]);
  return <Shell state={state} message={message} />;
}
function Shell({ state = "loading", message }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-5 text-white">
      <div className="w-full max-w-lg rounded-[30px] border border-white/10 bg-white/[.035] p-8 text-center sm:p-10">
        {state === "loading" ? (
          <LoaderCircle size={42} className="mx-auto animate-spin text-[#8B63FF]" />
        ) : state === "success" ? (
          <CheckCircle2 size={48} className="mx-auto text-emerald-300" />
        ) : (
          <CircleAlert size={48} className="mx-auto text-red-300" />
        )}
        <h1 className="mt-6 text-2xl font-semibold">
          {state === "loading"
            ? "Confirming your booking"
            : state === "success"
              ? "Booking confirmed"
              : "Verification needs attention"}
        </h1>
        <p className="mt-3 text-sm leading-7 text-white/50">{message || "Please wait…"}</p>
        {state !== "loading" && (
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/space-bookings"
              className="rounded-2xl bg-[#6100FF] px-5 py-3 text-sm font-semibold"
            >
              View my bookings
            </Link>
            <Link
              href="/marketplace/spaces"
              className="rounded-2xl border border-white/10 px-5 py-3 text-sm text-white/70"
            >
              Explore spaces
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
