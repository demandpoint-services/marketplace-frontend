"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Search,
  ShoppingBag,
  UserRound,
  XCircle,
} from "lucide-react";

import { API_URL, getCurrentUser } from "@/lib/api";

const API = API_URL;

function formatBookingTime(time) {
  if (!time) return "Time not provided";

  const [hours, minutes] = time.split(":").map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return time;
  }

  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function getStatusStyles(status) {
  switch (status) {
    case "completed":
      return "border-emerald-500/25 bg-emerald-500/10 text-emerald-300";

    case "accepted":
      return "border-blue-500/25 bg-blue-500/10 text-blue-300";

    case "declined":
    case "cancelled":
      return "border-red-500/25 bg-red-500/10 text-red-300";

    default:
      return "border-amber-500/25 bg-amber-500/10 text-amber-300";
  }
}

export default function ClientDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      const [currentUser, bookingsResponse] = await Promise.all([
        getCurrentUser(),

        fetch(`${API}/bookings/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }),
      ]);

      const bookingsData = await bookingsResponse.json();

      if (!currentUser) {
        throw new Error("Unable to retrieve your account.");
      }

      if (!bookingsResponse.ok) {
        throw new Error(
          bookingsData.message || "Unable to retrieve your bookings.",
        );
      }

      setUser(currentUser);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);

      localStorage.setItem("user", JSON.stringify(currentUser));
    } catch (err) {
      console.error("Client dashboard error:", err);

      setError(err.message || "Unable to load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const pendingCount = useMemo(
    () => bookings.filter((booking) => booking.status === "pending").length,
    [bookings],
  );

  const activeCount = useMemo(
    () => bookings.filter((booking) => booking.status === "accepted").length,
    [bookings],
  );

  const completedCount = useMemo(
    () => bookings.filter((booking) => booking.status === "completed").length,
    [bookings],
  );

  const cancelledCount = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          booking.status === "cancelled" || booking.status === "declined",
      ).length,
    [bookings],
  );

  const recentBookings = useMemo(() => bookings.slice(0, 5), [bookings]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-[#7C3BFF]" />
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

      <div className="pointer-events-none absolute -left-40 top-72 h-96 w-96 rounded-full bg-[#6100FF]/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-9 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 text-sm font-medium text-[#A98CFF]">
              Client workspace
            </p>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Welcome back
              {user?.name ? `, ${user.name.split(" ")[0]}` : ""}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/45 sm:text-base">
              Find trusted professionals, manage your requests, and track every
              booking from one place.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/services")}
            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold text-white transition hover:bg-[#6A2EE6]"
          >
            <Search size={18} />
            Find a professional
          </button>
        </header>

        {error && (
          <div className="mb-7 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Stats */}
        <section className="mb-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardStatCard
            label="Active bookings"
            value={activeCount}
            icon={CalendarDays}
            accent="blue"
          />

          <DashboardStatCard
            label="Pending requests"
            value={pendingCount}
            icon={Clock3}
            accent="amber"
          />

          <DashboardStatCard
            label="Completed"
            value={completedCount}
            icon={CheckCircle2}
            accent="green"
          />

          <DashboardStatCard
            label="Cancelled"
            value={cancelledCount}
            icon={XCircle}
            accent="red"
          />
        </section>

        {/* Main content */}
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
          {/* Recent bookings */}
          <section>
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Recent bookings</h2>

                <p className="mt-1 text-sm text-white/35">
                  Your most recent service requests.
                </p>
              </div>

              {bookings.length > 0 && (
                <button
                  type="button"
                  onClick={() => router.push("/bookings")}
                  className="inline-flex items-center gap-1 text-sm text-[#A98CFF] transition hover:text-white"
                >
                  View all
                  <ChevronRight size={16} />
                </button>
              )}
            </div>

            {recentBookings.length === 0 ? (
              <EmptyBookingsState onBrowse={() => router.push("/services")} />
            ) : (
              <div className="space-y-3">
                {recentBookings.map((booking) => (
                  <ClientBookingCard
                    key={booking._id}
                    booking={booking}
                    onOpen={() => router.push("/bookings")}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Quick actions */}
          <section>
            <div className="mb-5">
              <h2 className="text-xl font-semibold">Quick actions</h2>

              <p className="mt-1 text-sm text-white/35">
                Access the areas you use most.
              </p>
            </div>

            <div className="space-y-3">
              <QuickAction
                icon={Search}
                title="Browse professionals"
                description="Find artisans and request a service."
                onClick={() => router.push("/services")}
              />

              <QuickAction
                icon={CalendarDays}
                title="My bookings"
                description="Track requests and appointment updates."
                onClick={() => router.push("/bookings")}
              />

              <QuickAction
                icon={ShoppingBag}
                title="Marketplace"
                description="Browse products from trusted vendors."
                onClick={() => router.push("/marketplace")}
              />

              <QuickAction
                icon={UserRound}
                title="My profile"
                description="Update your account and personal details."
                onClick={() => router.push("/profile")}
              />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function DashboardStatCard({ label, value, icon: Icon, accent = "neutral" }) {
  const styles = {
    neutral: "border-white/10 bg-white/[0.035] text-white",
    blue: "border-blue-500/20 bg-blue-500/[0.07] text-blue-300",
    amber: "border-amber-500/20 bg-amber-500/[0.07] text-amber-300",
    green: "border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300",
    red: "border-red-500/20 bg-red-500/[0.07] text-red-300",
  };

  return (
    <div className={`rounded-2xl border p-5 ${styles[accent]}`}>
      <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">
        <Icon size={19} />
      </div>

      <p className="text-sm opacity-65">{label}</p>

      <p className="mt-1 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}

function QuickAction({ icon: Icon, title, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-4 text-left transition hover:border-[#7C3BFF]/30 hover:bg-white/[0.055]"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
        <Icon size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-medium">{title}</p>

        <p className="mt-1 text-sm leading-5 text-white/35">{description}</p>
      </div>

      <ChevronRight
        size={18}
        className="shrink-0 text-white/20 transition group-hover:translate-x-0.5 group-hover:text-white/60"
      />
    </button>
  );
}

function ClientBookingCard({ booking, onOpen }) {
  const artisanName =
    booking.artisan?.businessName ||
    booking.artisan?.user?.name ||
    "Professional";

  const formattedDate = booking.date
    ? new Date(booking.date).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Date not provided";

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-4 text-left transition hover:border-white/20 hover:bg-white/[0.055]"
    >
      <div className="min-w-0">
        <p className="truncate font-medium">
          {booking.service || "Service request"}
        </p>

        <p className="mt-1 truncate text-sm text-white/40">{artisanName}</p>

        <p className="mt-2 text-xs text-white/30">
          {formattedDate}

          {booking.time ? ` • ${formatBookingTime(booking.time)}` : ""}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span
          className={`rounded-full border px-3 py-1.5 text-xs font-medium capitalize ${getStatusStyles(
            booking.status,
          )}`}
        >
          {booking.status || "pending"}
        </span>

        <ChevronRight
          size={17}
          className="text-white/20 transition group-hover:text-white/60"
        />
      </div>
    </button>
  );
}

function EmptyBookingsState({ onBrowse }) {
  return (
    <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
      <CalendarDays className="mx-auto text-white/20" size={36} />

      <h3 className="mt-5 text-lg font-semibold">No bookings yet</h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/40">
        Find a trusted professional and send your first service request.
      </p>

      <button
        type="button"
        onClick={onBrowse}
        className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#7C3BFF] px-5 text-sm font-semibold text-white transition hover:bg-[#6A2EE6]"
      >
        <Search size={17} />
        Browse professionals
      </button>
    </div>
  );
}
