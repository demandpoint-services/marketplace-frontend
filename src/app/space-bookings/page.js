"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CalendarDays,
  CircleAlert,
  Clock3,
  LoaderCircle,
  MapPin,
  Users,
} from "lucide-react";
import { cancelMySpaceBooking, getMySpaceBookings, initializeSpaceBookingPayment } from "@/lib/api";

const money = (k) => `₦${Math.round(Number(k || 0) / 100).toLocaleString("en-NG")}`;
const statuses = {
  pending_payment: "Awaiting payment",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  expired: "Expired",
  declined: "Declined",
};
export default function SpaceBookings() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const load = useCallback(async () => {
    if (!localStorage.getItem("token")) {
      router.replace("/login");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const d = await getMySpaceBookings();
      setItems(Array.isArray(d?.bookings) ? d.bookings : []);
    } catch (e) {
      setError(e?.message || "Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  }, [router]);
  useEffect(() => {
    load();
  }, [load]);
  async function pay(b) {
    setBusy(b._id);
    setError("");
    try {
      const d = await initializeSpaceBookingPayment(b._id);
      if (d?.alreadyPaid) {
        await load();
        return;
      }
      if (!d?.payment?.authorizationUrl) throw new Error("Checkout URL was not returned.");
      window.location.assign(d.payment.authorizationUrl);
    } catch (e) {
      setError(e?.message || "Unable to continue payment.");
      setBusy("");
    }
  }
  async function cancel(b) {
    if (!window.confirm("Cancel this reservation?")) return;
    setBusy(b._id);
    setError("");
    try {
      await cancelMySpaceBooking(b._id, "Cancelled by customer.");
      await load();
    } catch (e) {
      setError(e?.message || "Unable to cancel this booking.");
    } finally {
      setBusy("");
    }
  }
  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,.13),transparent_38%)]" />
      <div className="relative mx-auto max-w-5xl px-5 pb-32 pt-28 sm:px-6">
        <p className="text-sm text-[#A98CFF]">DemandPoint Spaces</p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">My space bookings</h1>
        <p className="mt-3 text-sm text-white/45">
          Track reservations, complete active payments and review your booking history.
        </p>
        {error && (
          <div className="mt-7 flex gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <CircleAlert size={18} />
            {error}
          </div>
        )}
        {loading ? (
          <div className="flex justify-center py-28">
            <LoaderCircle className="animate-spin text-[#8B63FF]" />
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 rounded-[30px] border border-white/10 bg-white/[.025] py-20 text-center">
            <Building2 size={40} className="mx-auto text-white/20" />
            <h2 className="mt-5 text-xl font-semibold">No space bookings yet</h2>
            <button
              onClick={() => router.push("/marketplace/spaces")}
              className="mt-6 rounded-2xl bg-[#6100FF] px-5 py-3 text-sm font-semibold"
            >
              Explore spaces
            </button>
          </div>
        ) : (
          <div className="mt-9 space-y-4">
            {items.map((b) => {
              const image = b.spaceSnapshot?.coverImage || b.space?.coverImage;
              const pending = b.status === "pending_payment";
              return (
                <article
                  key={b._id}
                  className="overflow-hidden rounded-[26px] border border-white/10 bg-white/[.03] p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-5 sm:flex-row">
                    <div className="h-36 w-full shrink-0 overflow-hidden rounded-2xl bg-white/[.04] sm:h-32 sm:w-40">
                      {image ? (
                        <img src={image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Building2 className="text-white/15" size={34} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-semibold">
                            {b.spaceSnapshot?.name || b.space?.name || "Space booking"}
                          </h2>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-white/40">
                            <MapPin size={13} />
                            {[b.spaceSnapshot?.location?.city, b.spaceSnapshot?.location?.state]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${b.status === "confirmed" ? "bg-emerald-400/10 text-emerald-300" : pending ? "bg-amber-400/10 text-amber-200" : "bg-white/[.06] text-white/50"}`}
                        >
                          {statuses[b.status] || b.status}
                        </span>
                      </div>
                      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/45">
                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {b.bookingDate}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock3 size={14} />
                          {b.startTime} – {b.endTime}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users size={14} />
                          {b.guests} guests
                        </span>
                      </div>
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/[.07] pt-4">
                        <p className="font-semibold">{money(b.pricingSnapshot?.totalKobo)}</p>
                        <div className="flex gap-2">
                          {pending && (
                            <>
                              <button
                                disabled={busy === b._id}
                                onClick={() => cancel(b)}
                                className="rounded-xl border border-white/10 px-4 py-2 text-xs text-white/55 hover:text-white"
                              >
                                Cancel
                              </button>
                              <button
                                disabled={busy === b._id}
                                onClick={() => pay(b)}
                                className="rounded-xl bg-[#6100FF] px-4 py-2 text-xs font-semibold disabled:opacity-50"
                              >
                                {busy === b._id ? "Please wait…" : "Complete payment"}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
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
