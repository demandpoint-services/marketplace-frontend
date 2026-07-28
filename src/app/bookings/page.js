"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  MapPin,
  MessageCircle,
  MessageSquareText,
  Search,
  Send,
  X,
  XCircle,
} from "lucide-react";

import { API_URL, sendBookingMessage } from "@/lib/api";

const API = API_URL;

const bookingFilters = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "accepted", label: "Accepted" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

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

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("You are not logged in.");
      }

      const response = await fetch(`${API}/bookings/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to retrieve bookings.");
      }

      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Bookings loading error:", err);

      setError(err.message || "Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const pendingCount = useMemo(
    () => bookings.filter((booking) => booking.status === "pending").length,
    [bookings],
  );

  const acceptedCount = useMemo(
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

  const filteredBookings = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const normalizedStatus =
        booking.status === "declined" ? "cancelled" : booking.status;

      const matchesStatus =
        activeFilter === "all" || normalizedStatus === activeFilter;

      const artisanName =
        booking.artisan?.businessName || booking.artisan?.user?.name || "";

      const searchableText = [
        booking.service,
        artisanName,
        booking.address,
        booking.notes,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !keyword || searchableText.includes(keyword);

      return matchesStatus && matchesSearch;
    });
  }, [activeFilter, bookings, search]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-9">
          <p className="mb-3 text-sm font-medium text-[#A98CFF]">
            Service requests
          </p>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            My bookings
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-white/45 sm:text-base">
            Review your requests, monitor status updates, and manage upcoming
            appointments.
          </p>
        </header>

        {/* Stats */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <BookingStatCard
            label="Pending"
            value={pendingCount}
            icon={Clock3}
            accent="amber"
          />

          <BookingStatCard
            label="Accepted"
            value={acceptedCount}
            icon={CalendarDays}
            accent="blue"
          />

          <BookingStatCard
            label="Completed"
            value={completedCount}
            icon={CheckCircle2}
            accent="green"
          />

          <BookingStatCard
            label="Cancelled"
            value={cancelledCount}
            icon={XCircle}
            accent="red"
          />
        </section>

        {/* Filters */}
        <section className="mb-8 rounded-3xl border border-white/10 bg-white/[0.035] p-4 backdrop-blur-xl">
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by service, artisan or address"
              className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 pl-12 pr-12 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-white/35 transition hover:bg-white/5 hover:text-white"
                aria-label="Clear search"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {bookingFilters.map((filter) => {
              const selected = activeFilter === filter.id;

              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  className={`shrink-0 cursor-pointer rounded-full border px-4 py-2.5 text-sm transition ${
                    selected
                      ? "border-white bg-white text-black"
                      : "border-white/10 bg-white/[0.035] text-white/45 hover:border-white/20 hover:text-white"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Results heading */}
        {!loading && !error && (
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">
                {activeFilter === "all"
                  ? "All bookings"
                  : `${
                      bookingFilters.find(
                        (filter) => filter.id === activeFilter,
                      )?.label
                    } bookings`}
              </h2>

              <p className="mt-1 text-sm text-white/35">
                {filteredBookings.length} booking
                {filteredBookings.length === 1 ? "" : "s"} found
              </p>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && <BookingsLoadingState />}

        {/* Empty */}
        {!loading && !error && filteredBookings.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
            <CalendarDays className="mx-auto text-white/20" size={36} />

            <h2 className="mt-5 text-xl font-semibold">No bookings found</h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/40">
              Your bookings matching this filter will appear here.
            </p>
          </div>
        )}

        {/* Booking list */}
        {!loading && !error && filteredBookings.length > 0 && (
          <section className="space-y-3">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                onOpen={() => setSelectedBooking(booking)}
              />
            ))}
          </section>
        )}
      </div>

      <ClientBookingDetailsModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
      />
    </main>
  );
}

function BookingCard({ booking, onOpen }) {
  const artisanName =
    booking.artisan?.businessName ||
    booking.artisan?.user?.name ||
    "Professional";

  const formattedDate = booking.date
    ? new Date(booking.date).toLocaleDateString("en-NG", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Date not provided";

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-4 text-left transition hover:border-white/20 hover:bg-white/[0.055] sm:p-5"
    >
      <div className="min-w-0">
        <p className="truncate font-semibold">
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

function ClientBookingDetailsModal({ booking, onClose }) {
  const [showMessageForm, setShowMessageForm] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [messageError, setMessageError] = useState("");
  const [messageSuccess, setMessageSuccess] = useState("");

  useEffect(() => {
    setShowMessageForm(false);
    setMessage("");
    setMessageError("");
    setMessageSuccess("");
    setSending(false);
  }, [booking?._id]);

  if (!booking) return null;

  const artisanName =
    booking.artisan?.businessName ||
    booking.artisan?.user?.name ||
    "Professional";

  const artisanImage = booking.artisan?.user?.profileImage || "";

  const formattedDate = booking.date
    ? new Date(booking.date).toLocaleDateString("en-NG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date not provided";

  const handleSendMessage = async (event) => {
    event.preventDefault();

    const normalizedMessage = message.trim();

    if (!normalizedMessage) {
      setMessageError("Please enter a message.");
      return;
    }

    if (normalizedMessage.length > 1000) {
      setMessageError("Message must not exceed 1,000 characters.");
      return;
    }

    setSending(true);
    setMessageError("");
    setMessageSuccess("");

    try {
      await sendBookingMessage(booking._id, normalizedMessage);

      setMessage("");
      setMessageSuccess(`${artisanName} has been notified about your message.`);

      window.dispatchEvent(new CustomEvent("notifications:changed"));
    } catch (error) {
      console.error("Send booking message error:", error);

      setMessageError(error.message || "Unable to send your message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="my-8 w-full max-w-xl overflow-hidden rounded-[28px] border border-white/10 bg-[#0D0D0F] shadow-[0_30px_100px_rgba(0,0,0,0.65)]">
        {/* Header */}
        <div className="relative overflow-hidden border-b border-white/10 px-5 py-6 sm:px-7">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(124,59,255,0.2),transparent_48%)]" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                {artisanImage ? (
                  <img
                    src={artisanImage}
                    alt={artisanName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <MessageCircle size={23} className="text-white/30" />
                )}
              </div>

              <div className="min-w-0">
                <p className="text-xs uppercase tracking-[0.16em] text-[#A98CFF]">
                  Booking details
                </p>

                <h2 className="mt-2 truncate text-2xl font-semibold">
                  {booking.service || "Service request"}
                </h2>

                <p className="mt-1 truncate text-sm text-white/45">
                  {artisanName}
                </p>

                <span
                  className={`mt-3 inline-flex rounded-full border px-3 py-1.5 text-xs font-medium capitalize ${getStatusStyles(
                    booking.status,
                  )}`}
                >
                  {booking.status || "pending"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/45 transition hover:bg-white/10 hover:text-white"
              aria-label="Close booking details"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="max-h-[70vh] overflow-y-auto p-5 sm:p-7">
          <div className="space-y-3">
            <BookingDetail
              icon={CalendarDays}
              label="Date and time"
              value={`${formattedDate}${
                booking.time ? ` • ${formatBookingTime(booking.time)}` : ""
              }`}
            />

            <BookingDetail
              icon={MapPin}
              label="Service address"
              value={booking.address || "Address not provided"}
            />

            <BookingDetail
              icon={MessageSquareText}
              label="Work description"
              value={booking.notes || "No additional notes provided."}
            />
          </div>

          {showMessageForm && (
            <form
              onSubmit={handleSendMessage}
              className="mt-6 rounded-3xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/[0.06] p-4 sm:p-5"
            >
              <div className="mb-4">
                <h3 className="font-semibold">Message {artisanName}</h3>

                <p className="mt-1 text-sm leading-6 text-white/40">
                  Your message will be delivered to the professional as a
                  booking notification.
                </p>
              </div>

              {messageError && (
                <div className="mb-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {messageError}
                </div>
              )}

              {messageSuccess && (
                <div className="mb-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                  {messageSuccess}
                </div>
              )}

              <div className="relative">
                <textarea
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value);
                    setMessageError("");
                    setMessageSuccess("");
                  }}
                  rows={5}
                  maxLength={1000}
                  placeholder={`Write a message to ${artisanName}...`}
                  disabled={sending}
                  className="w-full resize-none rounded-2xl border border-white/10 bg-black/40 px-4 py-4 text-sm leading-6 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:opacity-60"
                />

                <span className="absolute bottom-3 right-4 text-[11px] text-white/25">
                  {message.length}/1000
                </span>
              </div>

              <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowMessageForm(false);
                    setMessage("");
                    setMessageError("");
                    setMessageSuccess("");
                  }}
                  disabled={sending}
                  className="h-11 cursor-pointer rounded-xl border border-white/10 px-5 text-sm font-medium text-white/60 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={sending || !message.trim()}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#7C3BFF] px-5 text-sm font-semibold text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/40"
                >
                  {sending ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Send message
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {!showMessageForm && (
          <div className="flex flex-col-reverse gap-3 border-t border-white/10 bg-white/[0.02] p-5 sm:flex-row sm:p-6">
            <button
              type="button"
              onClick={onClose}
              className="h-12 flex-1 cursor-pointer rounded-2xl border border-white/10 bg-white/5 font-medium text-white/65 transition hover:bg-white/10 hover:text-white"
            >
              Close
            </button>

            <button
              type="button"
              onClick={() => setShowMessageForm(true)}
              className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] font-semibold text-white transition hover:bg-[#6A2EE6]"
            >
              <MessageSquareText size={17} />
              Message professional
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function BookingDetail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/30 p-4">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 text-white/40">
        <Icon size={17} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-white/35">{label}</p>

        <p className="mt-1 break-words text-sm leading-6 text-white/75">
          {value}
        </p>
      </div>
    </div>
  );
}

function BookingStatCard({ label, value, icon: Icon, accent = "neutral" }) {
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

function BookingsLoadingState() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-5"
        >
          <div className="flex-1">
            <div className="h-5 w-40 rounded bg-white/10" />

            <div className="mt-3 h-4 w-28 rounded bg-white/5" />

            <div className="mt-3 h-3 w-48 rounded bg-white/5" />
          </div>

          <div className="h-8 w-20 rounded-full bg-white/10" />
        </div>
      ))}
    </div>
  );
}
