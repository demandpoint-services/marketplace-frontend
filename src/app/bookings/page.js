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
  Star,
} from "lucide-react";

import ConfirmationModal from "@/components/ConfirmationModal";
import ReviewModal from "@/components/reviews/ReviewModal";

import { useRouter } from "next/navigation";

import {
  API_URL,
  getBookingReview,
  openBookingConversation,
  sendConversationMessage,
  updateBookingStatus,
} from "@/lib/api";

const API = API_URL;

const bookingFilters = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "accepted", label: "Accepted" },
  { id: "in_progress", label: "In progress" },
  { id: "awaiting_confirmation", label: "Awaiting confirmation" },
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

function normalizeBookingStatus(status) {
  return status === "in-progress" ? "in_progress" : status || "pending";
}

function getStatusStyles(status) {
  switch (normalizeBookingStatus(status)) {
    case "completed":
      return "border-emerald-500/25 bg-emerald-500/10 text-emerald-300";

    case "accepted":
      return "border-blue-500/25 bg-blue-500/10 text-blue-300";

    case "in_progress":
      return "border-cyan-500/25 bg-cyan-500/10 text-cyan-300";

    case "awaiting_confirmation":
      return "border-violet-500/25 bg-violet-500/10 text-violet-300";

    case "declined":
    case "cancelled":
      return "border-red-500/25 bg-red-500/10 text-red-300";

    default:
      return "border-amber-500/25 bg-amber-500/10 text-amber-300";
  }
}

function getBookingStatusLabel(status) {
  const labels = {
    pending: "Pending",
    accepted: "Accepted",
    in_progress: "In progress",
    awaiting_confirmation: "Awaiting confirmation",
    completed: "Completed",
    declined: "Declined",
    cancelled: "Cancelled",
  };

  return labels[normalizeBookingStatus(status)] || "Pending";
}

function formatTimelineDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function buildBookingTimeline(booking) {
  const history = Array.isArray(booking?.statusHistory) ? [...booking.statusHistory] : [];

  if (
    !history.some((item) => normalizeBookingStatus(item.status) === "pending") &&
    booking?.createdAt
  ) {
    history.push({
      status: "pending",
      changedAt: booking.createdAt,
      actorRole: "client",
    });
  }

  const currentStatus = normalizeBookingStatus(booking?.status);

  if (
    currentStatus !== "pending" &&
    !history.some((item) => normalizeBookingStatus(item.status) === currentStatus)
  ) {
    const statusDateMap = {
      accepted: booking?.acceptedAt,
      declined: booking?.declinedAt,
      in_progress: booking?.startedAt,
      awaiting_confirmation: booking?.completionRequestedAt,
      completed: booking?.completedAt,
      cancelled: booking?.cancelledAt,
    };

    history.push({
      status: currentStatus,
      changedAt: statusDateMap[currentStatus] || booking?.updatedAt,
      actorRole: "system",
    });
  }

  return history
    .map((item) => ({
      ...item,
      status: normalizeBookingStatus(item.status),
    }))
    .sort((a, b) => new Date(a.changedAt || 0).getTime() - new Date(b.changedAt || 0).getTime());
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

  const handleBookingUpdated = useCallback((updatedBooking) => {
    if (!updatedBooking?._id) return;

    setBookings((currentBookings) =>
      currentBookings.map((booking) =>
        booking._id === updatedBooking._id ? updatedBooking : booking
      )
    );

    setSelectedBooking(updatedBooking);
  }, []);

  const pendingCount = useMemo(
    () => bookings.filter((booking) => normalizeBookingStatus(booking.status) === "pending").length,
    [bookings]
  );

  const acceptedCount = useMemo(
    () =>
      bookings.filter((booking) => normalizeBookingStatus(booking.status) === "accepted").length,
    [bookings]
  );

  const completedCount = useMemo(
    () =>
      bookings.filter((booking) => normalizeBookingStatus(booking.status) === "completed").length,
    [bookings]
  );

  const cancelledCount = useMemo(
    () =>
      bookings.filter((booking) => {
        const status = normalizeBookingStatus(booking.status);

        return status === "cancelled" || status === "declined";
      }).length,
    [bookings]
  );

  const filteredBookings = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const rawStatus = normalizeBookingStatus(booking.status);

      const normalizedStatus = rawStatus === "declined" ? "cancelled" : rawStatus;

      const matchesStatus = activeFilter === "all" || normalizedStatus === activeFilter;

      const artisanName = booking.artisan?.businessName || booking.artisan?.user?.name || "";

      const searchableText = [booking.service, artisanName, booking.address, booking.notes]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !keyword || searchableText.includes(keyword);

      return matchesStatus && matchesSearch;
    });
  }, [activeFilter, bookings, search]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        <header className="mb-9">
          <p className="mb-3 text-sm font-medium text-[#A98CFF]">Service requests</p>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">My bookings</h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-white/45 sm:text-base">
            Review your requests, monitor status updates, and manage upcoming appointments.
          </p>
        </header>

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <BookingStatCard label="Pending" value={pendingCount} icon={Clock3} accent="amber" />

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

          <BookingStatCard label="Cancelled" value={cancelledCount} icon={XCircle} accent="red" />
        </section>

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
                className="absolute right-4 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white/35 transition hover:bg-white/5 hover:text-white"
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

        {!loading && !error && (
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">
                {activeFilter === "all"
                  ? "All bookings"
                  : `${
                      bookingFilters.find((filter) => filter.id === activeFilter)?.label
                    } bookings`}
              </h2>

              <p className="mt-1 text-sm text-white/35">
                {filteredBookings.length} booking
                {filteredBookings.length === 1 ? "" : "s"} found
              </p>
            </div>
          </div>
        )}

        {loading && <BookingsLoadingState />}

        {!loading && !error && filteredBookings.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
            <CalendarDays className="mx-auto text-white/20" size={36} />

            <h2 className="mt-5 text-xl font-semibold">No bookings found</h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/40">
              Your bookings matching this filter will appear here.
            </p>
          </div>
        )}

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
        onBookingUpdated={handleBookingUpdated}
      />
    </main>
  );
}

function BookingCard({ booking, onOpen }) {
  const artisanName =
    booking.artisan?.businessName || booking.artisan?.user?.name || "Professional";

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
        <p className="truncate font-semibold">{booking.service || "Service request"}</p>

        <p className="mt-1 truncate text-sm text-white/40">{artisanName}</p>

        <p className="mt-2 text-xs text-white/30">
          {formattedDate}
          {booking.time ? ` • ${formatBookingTime(booking.time)}` : ""}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span
          className={`rounded-full border px-3 py-1.5 text-xs font-medium ${getStatusStyles(
            booking.status
          )}`}
        >
          {getBookingStatusLabel(booking.status)}
        </span>

        <ChevronRight size={17} className="text-white/20 transition group-hover:text-white/60" />
      </div>
    </button>
  );
}

function ClientBookingDetailsModal({ booking, onClose, onBookingUpdated }) {
  const router = useRouter();

  const [showMessageForm, setShowMessageForm] = useState(false);

  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const [messageError, setMessageError] = useState("");
  const [messageSuccess, setMessageSuccess] = useState("");
  const [openingConversation, setOpeningConversation] = useState(false);

  const [updatingStatus, setUpdatingStatus] = useState("");
  const [statusError, setStatusError] = useState("");

  const [confirmationAction, setConfirmationAction] = useState(null);

  const [artisanImageError, setArtisanImageError] = useState(false);

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [bookingReview, setBookingReview] = useState(null);
  const [canReview, setCanReview] = useState(false);
  const [loadingReview, setLoadingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    setShowMessageForm(false);
    setMessage("");
    setMessageError("");
    setMessageSuccess("");
    setSending(false);
    setUpdatingStatus("");
    setStatusError("");
    setConfirmationAction(null);
    setArtisanImageError(false);
  }, [booking?._id]);

  useEffect(() => {
    if (!booking?._id) return;

    const status = normalizeBookingStatus(booking.status);

    if (status !== "completed") {
      setBookingReview(null);
      setCanReview(false);
      return;
    }

    let cancelled = false;

    async function loadReviewStatus() {
      setLoadingReview(true);
      setReviewError("");

      try {
        const data = await getBookingReview(booking._id);

        if (cancelled) return;

        setBookingReview(data?.review || null);
        setCanReview(Boolean(data?.canReview));
      } catch (error) {
        if (cancelled) return;

        console.error("Load booking review error:", error);

        setReviewError(error?.message || "Unable to retrieve review information.");
      } finally {
        if (!cancelled) {
          setLoadingReview(false);
        }
      }
    }

    loadReviewStatus();

    return () => {
      cancelled = true;
    };
  }, [booking?._id, booking?.status]);

  if (!booking) return null;

  const artisanName =
    booking.artisan?.businessName || booking.artisan?.user?.name || "Professional";

  const rawArtisanImage = booking.artisan?.user?.profileImage;

  const artisanImage =
    typeof rawArtisanImage === "string"
      ? rawArtisanImage
      : rawArtisanImage?.url || rawArtisanImage?.secure_url || rawArtisanImage?.secureUrl || "";

  const formattedDate = booking.date
    ? new Date(booking.date).toLocaleDateString("en-NG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date not provided";

  const normalizedStatus = normalizeBookingStatus(booking.status);

  const timeline = buildBookingTimeline(booking);

  const canCancel = ["pending", "accepted"].includes(normalizedStatus);

  const canConfirmCompletion = normalizedStatus === "awaiting_confirmation";

  const handleStatusChange = (nextStatus) => {
    if (updatingStatus) return;

    setStatusError("");
    setConfirmationAction(nextStatus);
  };

  const confirmStatusChange = async () => {
    const nextStatus = confirmationAction;

    if (!nextStatus || updatingStatus) {
      return;
    }

    setUpdatingStatus(nextStatus);
    setStatusError("");

    try {
      const updatedBooking = await updateBookingStatus(booking._id, nextStatus);

      onBookingUpdated?.(updatedBooking);

      window.dispatchEvent(new CustomEvent("notifications:changed"));

      setConfirmationAction(null);
    } catch (error) {
      console.error("Update booking status error:", error);

      setStatusError(error?.message || "Unable to update this booking.");
    } finally {
      setUpdatingStatus("");
    }
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();

    const normalizedMessage = message.trim();

    if (!normalizedMessage) {
      setMessageError("Please enter a message.");
      return;
    }

    if (normalizedMessage.length > 2000) {
      setMessageError("Message must not exceed 2,000 characters.");
      return;
    }

    if (sending) return;

    setSending(true);
    setMessageError("");
    setMessageSuccess("");

    try {
      // 1. Create the booking conversation if it doesn't exist,
      //    otherwise return the existing conversation.
      const conversationData = await openBookingConversation(booking._id);

      const conversation = conversationData?.conversation || conversationData;

      if (!conversation?._id) {
        throw new Error("Unable to open this conversation.");
      }

      // 2. Save the actual message in the messaging system.
      await sendConversationMessage(conversation._id, {
        text: normalizedMessage,
        attachments: [],
      });

      setMessage("");

      // Refresh navbar/message counters later.
      window.dispatchEvent(new CustomEvent("messages:changed"));

      window.dispatchEvent(new CustomEvent("notifications:changed"));

      // 3. Take the client directly into the conversation.
      router.push(`/messages?conversation=${conversation._id}`);
    } catch (error) {
      console.error("Send conversation message error:", error);

      setMessageError(error?.message || "Unable to send your message.");
    } finally {
      setSending(false);
    }
  };

  const handleOpenConversation = async () => {
    if (openingConversation) return;

    setOpeningConversation(true);
    setMessageError("");

    try {
      const data = await openBookingConversation(booking._id);

      const conversation = data?.conversation || data;

      if (!conversation?._id) {
        throw new Error("Unable to open this conversation.");
      }

      router.push(`/messages?conversation=${conversation._id}`);
    } catch (error) {
      console.error("Open conversation error:", error);

      setMessageError(error?.message || "Unable to open the conversation.");
    } finally {
      setOpeningConversation(false);
    }
  };

  const closeConfirmation = () => {
    if (updatingStatus) return;

    setConfirmationAction(null);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
        onMouseDown={(event) => {
          if (
            event.target === event.currentTarget &&
            !updatingStatus &&
            !sending &&
            !confirmationAction
          ) {
            onClose();
          }
        }}
      >
        <div className="relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#0B0B0D] text-white shadow-[0_40px_120px_rgba(0,0,0,0.75)]">
          <header className="relative shrink-0 border-b border-white/[0.07] px-5 py-5 sm:px-7">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(124,59,255,0.16),transparent_48%)]" />

            <div className="relative flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05]">
                  {artisanImage && !artisanImageError ? (
                    <img
                      src={artisanImage}
                      alt={artisanName}
                      className="h-full w-full object-cover"
                      onError={() => setArtisanImageError(true)}
                    />
                  ) : (
                    <MessageCircle size={23} className="text-white/30" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-medium uppercase tracking-[0.15em] text-[#A98CFF]">
                      Booking details
                    </p>

                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium ${getStatusStyles(
                        booking.status
                      )}`}
                    >
                      {getBookingStatusLabel(booking.status)}
                    </span>
                  </div>

                  <h2 className="mt-2 truncate text-xl font-semibold sm:text-2xl">
                    {booking.service || "Service request"}
                  </h2>

                  <p className="mt-1 truncate text-sm text-white/40">{artisanName}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={Boolean(updatingStatus) || sending || Boolean(confirmationAction)}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-white/40 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Close booking details"
              >
                <X size={18} />
              </button>
            </div>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="grid gap-0 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]">
              <section className="p-5 sm:p-7 lg:border-r lg:border-white/[0.07]">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/25">
                    Appointment
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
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
                  </div>

                  <div className="mt-3">
                    <BookingDetail
                      icon={MessageSquareText}
                      label="Work description"
                      value={booking.notes || "No additional notes provided."}
                    />
                  </div>
                </div>

                {statusError && (
                  <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {statusError}
                  </div>
                )}

                {canConfirmCompletion && (
                  <div className="mt-5 rounded-2xl border border-violet-500/20 bg-violet-500/[0.07] p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-violet-300" />

                      <div>
                        <p className="text-sm font-medium text-violet-300">
                          Work marked as finished
                        </p>

                        <p className="mt-1 text-sm leading-6 text-white/45">
                          Confirm completion only after you are satisfied that the agreed work has
                          been completed.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {normalizedStatus === "completed" && (
                  <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.07] p-4">
                    <p className="text-sm font-medium text-emerald-300">Booking completed</p>

                    <p className="mt-1 text-sm leading-6 text-white/45">
                      This job has been confirmed as completed.
                    </p>

                    {reviewError && <p className="mt-3 text-xs text-red-300">{reviewError}</p>}

                    {loadingReview ? (
                      <div className="mt-4 h-10 w-32 animate-pulse rounded-xl bg-white/[0.06]" />
                    ) : bookingReview ? (
                      <div className="mt-4 flex items-center gap-2 text-sm text-amber-300">
                        <Star size={16} fill="currentColor" />
                        You rated this job {bookingReview.rating}/5
                      </div>
                    ) : canReview ? (
                      <button
                        type="button"
                        onClick={() => setReviewModalOpen(true)}
                        className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 text-sm font-semibold text-black transition hover:bg-amber-300"
                      >
                        <Star size={15} />
                        Leave a review
                      </button>
                    ) : null}
                  </div>
                )}

                {normalizedStatus === "cancelled" && (
                  <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/[0.07] p-4">
                    <div className="flex items-start gap-3">
                      <XCircle size={19} className="mt-0.5 shrink-0 text-red-300" />

                      <div>
                        <p className="text-sm font-medium text-red-300">Booking cancelled</p>

                        <p className="mt-1 text-sm leading-6 text-white/45">
                          This booking has been cancelled and can no longer continue.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {normalizedStatus === "declined" && (
                  <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/[0.07] p-4">
                    <div className="flex items-start gap-3">
                      <XCircle size={19} className="mt-0.5 shrink-0 text-red-300" />

                      <div>
                        <p className="text-sm font-medium text-red-300">Booking declined</p>

                        <p className="mt-1 text-sm leading-6 text-white/45">
                          The professional declined this service request.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {showMessageForm && (
                  <form
                    onSubmit={handleSendMessage}
                    className="mt-5 rounded-2xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/[0.055] p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-semibold">Message {artisanName}</h3>

                        <p className="mt-1 text-xs leading-5 text-white/35">
                          Send an update about this booking.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setShowMessageForm(false);
                          setMessage("");
                          setMessageError("");
                          setMessageSuccess("");
                        }}
                        disabled={sending}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-white/30 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    {messageError && (
                      <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-xs text-red-300">
                        {messageError}
                      </div>
                    )}

                    {messageSuccess && (
                      <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-300">
                        {messageSuccess}
                      </div>
                    )}

                    <div className="relative mt-4">
                      <textarea
                        value={message}
                        onChange={(event) => {
                          setMessage(event.target.value);
                          setMessageError("");
                          setMessageSuccess("");
                        }}
                        rows={4}
                        maxLength={2000}
                        placeholder={`Write a message to ${artisanName}...`}
                        disabled={sending}
                        className="w-full resize-none rounded-xl border border-white/10 bg-black/30 px-4 py-3 pr-14 text-sm leading-6 text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:opacity-60"
                      />

                      <span className="absolute bottom-3 right-3 text-[10px] text-white/20">
                        {message.length}/2000
                      </span>
                    </div>

                    <div className="mt-3 flex justify-end">
                      <button
                        type="submit"
                        disabled={sending || !message.trim()}
                        className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#7C3BFF] px-4 text-sm font-semibold transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/40"
                      >
                        {sending ? (
                          <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send size={15} />
                            Send
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </section>

              <aside className="bg-white/[0.018] p-5 sm:p-7">
                <div className="flex items-center gap-2">
                  <Clock3 size={16} className="text-white/35" />

                  <p className="text-sm font-semibold">Booking timeline</p>
                </div>

                {timeline.length > 0 ? (
                  <div className="mt-6">
                    {timeline.map((item, index) => {
                      const last = index === timeline.length - 1;

                      return (
                        <div
                          key={`${item.status}-${item.changedAt || index}`}
                          className="relative flex gap-4 pb-6 last:pb-0"
                        >
                          {!last && (
                            <span className="absolute left-[7px] top-5 h-[calc(100%-6px)] w-px bg-white/10" />
                          )}

                          <span
                            className={`relative mt-1.5 h-4 w-4 shrink-0 rounded-full border ${
                              last
                                ? "border-[#8B5CF6] bg-[#7C3BFF]"
                                : "border-[#7C3BFF]/35 bg-[#7C3BFF]/15"
                            }`}
                          />

                          <div className="min-w-0">
                            <p
                              className={`text-sm font-medium ${
                                last ? "text-white" : "text-white/60"
                              }`}
                            >
                              {getBookingStatusLabel(item.status)}
                            </p>

                            <p className="mt-1 text-xs text-white/25">
                              {formatTimelineDate(item.changedAt)}
                            </p>

                            {item.actorRole && (
                              <p className="mt-1 text-[11px] capitalize text-white/20">
                                By {item.actorRole}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-white/30">No booking activity yet.</p>
                )}
              </aside>
            </div>
          </div>

          <footer className="shrink-0 border-t border-white/[0.07] bg-[#0B0B0D]/95 px-4 py-4 sm:px-7">
            <div
              className={`
      grid gap-2.5
      sm:flex sm:items-center sm:gap-3
      ${
        canCancel &&
        !showMessageForm &&
        !canConfirmCompletion &&
        !["completed", "cancelled", "declined"].includes(normalizedStatus)
          ? "grid-cols-2"
          : "grid-cols-1"
      }
    `}
            >
              {/* CANCEL BOOKING */}
              {canCancel && (
                <button
                  type="button"
                  onClick={() => handleStatusChange("cancelled")}
                  disabled={Boolean(updatingStatus) || Boolean(confirmationAction)}
                  className="
          inline-flex
          h-11
          min-w-0
          cursor-pointer
          items-center
          justify-center
          gap-1.5
          rounded-xl
          border
          border-red-500/20
          bg-red-500/[0.06]
          px-3
          text-xs
          font-medium
          text-red-300
          transition
          hover:bg-red-500/10
          disabled:cursor-not-allowed
          disabled:opacity-50
          sm:px-5
          sm:text-sm
        "
                >
                  <XCircle size={16} className="shrink-0" />

                  <span className="truncate">Cancel booking</span>
                </button>
              )}

              {/* CONFIRM COMPLETION */}
              {canConfirmCompletion && (
                <button
                  type="button"
                  onClick={() => handleStatusChange("completed")}
                  disabled={Boolean(updatingStatus) || Boolean(confirmationAction)}
                  className="
          inline-flex
          h-11
          cursor-pointer
          items-center
          justify-center
          gap-2
          rounded-xl
          bg-emerald-500
          px-4
          text-sm
          font-semibold
          text-white
          transition
          hover:bg-emerald-600
          disabled:cursor-not-allowed
          disabled:opacity-50
          sm:px-5
        "
                >
                  <CheckCircle2 size={16} className="shrink-0" />

                  <span className="sm:hidden">Confirm</span>

                  <span className="hidden sm:inline">Confirm completion</span>
                </button>
              )}

              {/* MESSAGE PROFESSIONAL */}
              {!showMessageForm &&
                !canConfirmCompletion &&
                !["completed", "cancelled", "declined"].includes(normalizedStatus) && (
                  <button
                    type="button"
                    onClick={handleOpenConversation}
                    disabled={Boolean(updatingStatus) || openingConversation}
                    className="
            inline-flex
            h-11
            min-w-0
            cursor-pointer
            items-center
            justify-center
            gap-1.5
            rounded-xl
            bg-[#7C3BFF]
            px-3
            text-xs
            font-semibold
            text-white
            transition
            hover:bg-[#6A2EE6]
            disabled:cursor-not-allowed
            disabled:opacity-50
            sm:h-12
            sm:flex-1
            sm:px-5
            sm:text-sm
          "
                  >
                    {openingConversation ? (
                      <>
                        <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-white/20 border-t-white" />

                        <span>Opening...</span>
                      </>
                    ) : (
                      <>
                        <MessageSquareText size={17} className="shrink-0" />

                        {/* MOBILE */}
                        <span className="sm:hidden">Message</span>

                        {/* DESKTOP */}
                        <span className="hidden sm:inline">Message professional</span>
                      </>
                    )}
                  </button>
                )}

              {/* CLOSE - DESKTOP ONLY */}
              <button
                type="button"
                onClick={onClose}
                disabled={Boolean(updatingStatus) || Boolean(confirmationAction)}
                className="
        hidden
        h-11
        cursor-pointer
        rounded-xl
        px-5
        text-sm
        font-medium
        text-white/40
        transition
        hover:bg-white/[0.05]
        hover:text-white
        disabled:cursor-not-allowed
        disabled:opacity-40
        sm:ml-auto
        sm:block
      "
              >
                Close
              </button>
            </div>
          </footer>
        </div>
      </div>

      <ConfirmationModal
        open={Boolean(confirmationAction)}
        title={
          confirmationAction === "cancelled" ? "Cancel this booking?" : "Confirm job completion?"
        }
        description={
          confirmationAction === "cancelled"
            ? `You're about to cancel your booking with ${artisanName}. Once cancelled, this booking cannot be resumed.`
            : `Please confirm only if ${artisanName} has completed the agreed work and you're satisfied with the service.`
        }
        confirmLabel={
          confirmationAction === "cancelled" ? "Yes, cancel booking" : "Yes, confirm completion"
        }
        loadingLabel={confirmationAction === "cancelled" ? "Cancelling..." : "Confirming..."}
        cancelLabel="Go back"
        variant={confirmationAction === "cancelled" ? "danger" : "success"}
        loading={Boolean(updatingStatus)}
        onConfirm={confirmStatusChange}
        onCancel={closeConfirmation}
      />

      <ReviewModal
        open={reviewModalOpen}
        booking={booking}
        onClose={() => setReviewModalOpen(false)}
        onReviewCreated={(data) => {
          const review = data?.review || null;

          setBookingReview(review);
          setCanReview(false);

          if (review) {
            onBookingUpdated?.({
              ...booking,
              review: review._id,
              reviewedAt: new Date().toISOString(),
            });
          }
        }}
      />
    </>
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

        <p className="mt-1 break-words text-sm leading-6 text-white/75">{value}</p>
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
