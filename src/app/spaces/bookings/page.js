"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Users,
  Wallet,
  X,
  MapPin,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import { API_URL } from "@/lib/api";

const STATUS_LABELS = {
  pending_payment: "Awaiting payment",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  expired: "Expired",
  declined: "Declined",
};

const STATUS_STYLES = {
  pending_payment: "border-amber-500/25 bg-amber-500/10 text-amber-300",
  confirmed: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  completed: "border-violet-500/25 bg-violet-500/10 text-violet-300",
  cancelled: "border-red-500/25 bg-red-500/10 text-red-300",
  expired: "border-white/10 bg-white/5 text-gray-400",
  declined: "border-red-500/25 bg-red-500/10 text-red-300",
};

const FILTERS = [
  { value: "all", label: "All" },
  { value: "pending_payment", label: "Awaiting payment" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "expired", label: "Expired" },
  { value: "declined", label: "Declined" },
];

function money(kobo, currency = "NGN") {
  const amount = Number(kobo || 0) / 100;

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(`${value}T12:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatTime(value) {
  if (!value || !/^\d{2}:\d{2}$/.test(value)) return "—";

  const [hour, minute] = value.split(":").map(Number);
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;

  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${
        STATUS_STYLES[status] || STATUS_STYLES.expired
      }`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d0d12] p-5">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-gray-400">{label}</span>
        <Icon size={19} className="text-violet-400" />
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
    </div>
  );
}

export default function SpaceOwnerBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadBookings = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to manage your reservations.");
      }

      const response = await fetch(`${API_URL}/space-bookings/owner/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load reservations.");
      }

      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } catch (err) {
      setError(err.message || "Unable to load reservations.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const stats = useMemo(() => {
    const now = Date.now();

    const paidBookings = bookings.filter((booking) => booking.payment?.status === "paid");

    return {
      total: bookings.length,
      confirmed: bookings.filter((booking) => booking.status === "confirmed").length,
      upcoming: bookings.filter(
        (booking) => booking.status === "confirmed" && new Date(booking.startAt).getTime() > now
      ).length,
      paidTotal: paidBookings.reduce(
        (sum, booking) => sum + Number(booking.payment?.amountPaidKobo || 0),
        0
      ),
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const filtered =
      filter === "all" ? bookings : bookings.filter((booking) => booking.status === filter);

    return [...filtered].sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();

      return dateB - dateA;
    });
  }, [bookings, filter]);

  const canComplete = (booking) =>
    booking?.status === "confirmed" &&
    booking?.payment?.status === "paid" &&
    new Date(booking.endAt).getTime() <= Date.now();

  const completeBooking = async () => {
    if (!selected || !canComplete(selected) || actionLoading) return;

    const confirmed = window.confirm(
      "Mark this reservation as completed? Only do this after the customer has finished using the space."
    );

    if (!confirmed) return;

    setActionLoading(true);
    setError("");
    setNotice("");

    try {
      const token = localStorage.getItem("token");

      if (!token) throw new Error("Please log in again.");

      const response = await fetch(`${API_URL}/space-bookings/${selected._id}/complete`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to complete reservation.");
      }

      setSelected(null);
      setNotice("Reservation marked as completed successfully.");
      await loadBookings(true);
    } catch (err) {
      setError(err.message || "Unable to complete reservation.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-6 lg:px-8">
        <Link
          href="/spaces/dashboard"
          className="mb-7 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Space dashboard
        </Link>

        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-sm font-medium text-violet-400">Demand Point Spaces</p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Space reservations</h1>
            <p className="mt-3 text-gray-400">
              View customer reservations and manage completed bookings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadBookings(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium transition hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-6 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            {notice}
          </div>
        )}

        <div className="mb-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={CalendarDays}
            label="Total reservations"
            value={loading ? "—" : stats.total}
          />
          <StatCard icon={CheckCircle2} label="Confirmed" value={loading ? "—" : stats.confirmed} />
          <StatCard icon={Clock3} label="Upcoming" value={loading ? "—" : stats.upcoming} />
          <StatCard
            icon={Wallet}
            label="Payments received"
            value={loading ? "—" : money(stats.paidTotal)}
          />
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                filter === item.value
                  ? "border-violet-600 bg-violet-700 text-white"
                  : "border-white/10 bg-[#101015] text-gray-400 hover:border-white/25 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-violet-500" />
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#0c0c10] px-6 py-20 text-center">
            <CalendarDays size={38} className="mx-auto mb-4 text-gray-600" />
            <h2 className="text-lg font-semibold">No reservations found</h2>
            <p className="mt-2 text-sm text-gray-400">
              {filter === "all"
                ? "Customer reservations for your spaces will appear here."
                : "There are no reservations with this status."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const customer = booking.client?.name || "Customer";

              const spaceName = booking.spaceSnapshot?.name || booking.space?.name || "Space";

              return (
                <button
                  key={booking._id}
                  type="button"
                  onClick={() => setSelected(booking)}
                  className="flex w-full flex-wrap items-center justify-between gap-5 rounded-2xl border border-white/10 bg-[#0d0d12] p-5 text-left transition hover:border-violet-500/40 hover:bg-[#13101c]"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                      <CalendarDays size={22} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold">{spaceName}</h3>
                      <p className="mt-1 text-sm text-gray-400">
                        {customer} · {formatDate(booking.bookingDate)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {formatTime(booking.startTime)} – {formatTime(booking.endTime)} ·{" "}
                        {booking.guests} guests
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="mb-2 font-semibold">
                        {money(
                          booking.pricingSnapshot?.totalKobo,
                          booking.pricingSnapshot?.currency || "NGN"
                        )}
                      </p>
                      <StatusBadge status={booking.status} />
                    </div>
                    <ChevronRight size={18} className="text-gray-500" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Reservation details"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-[#101015] p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="mb-2 text-sm text-violet-400">Reservation details</p>
                <h2 className="text-2xl font-bold">{selected.spaceSnapshot?.name || "Space"}</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close reservation details"
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <StatusBadge status={selected.status} />

            <div className="mt-7 space-y-5">
              <Detail label="Customer" value={selected.client?.name || "Customer"} />
              <Detail label="Customer email" value={selected.client?.email || "Not available"} />
              <Detail label="Booking date" value={formatDate(selected.bookingDate)} />
              <Detail
                label="Reserved time"
                value={`${formatTime(selected.startTime)} – ${formatTime(selected.endTime)}`}
              />
              <Detail label="Guests" value={`${selected.guests} guests`} />
              <Detail
                label="Location"
                value={
                  [
                    selected.spaceSnapshot?.location?.address,
                    selected.spaceSnapshot?.location?.city,
                    selected.spaceSnapshot?.location?.state,
                  ]
                    .filter(Boolean)
                    .join(", ") || "Not available"
                }
                icon={MapPin}
              />
              <Detail
                label="Reservation amount"
                value={money(
                  selected.pricingSnapshot?.totalKobo,
                  selected.pricingSnapshot?.currency || "NGN"
                )}
              />
              <Detail label="Payment status" value={selected.payment?.status || "unpaid"} />
              <Detail
                label="Amount paid"
                value={money(selected.payment?.amountPaidKobo, selected.payment?.currency || "NGN")}
              />
              <Detail label="Customer note" value={selected.customerNote || "No note provided"} />
            </div>

            {canComplete(selected) && (
              <button
                type="button"
                onClick={completeBooking}
                disabled={actionLoading}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 font-semibold transition hover:bg-violet-600 disabled:opacity-50"
              >
                <CheckCircle2 size={18} />
                {actionLoading ? "Completing..." : "Mark reservation completed"}
              </button>
            )}

            <p className="mt-5 text-xs text-gray-500">
              Reservation times are displayed in the venue's local time (Africa/Lagos). Paid
              reservations cannot be cancelled through this page.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

function Detail({ label, value, icon: Icon }) {
  return (
    <div className="flex items-start justify-between gap-5 border-b border-white/10 pb-4">
      <div className="flex items-center gap-2 text-sm text-gray-400">
        {Icon && <Icon size={15} />}
        {label}
      </div>
      <span className="max-w-[60%] break-words text-right text-sm font-medium text-white">
        {value}
      </span>
    </div>
  );
}
