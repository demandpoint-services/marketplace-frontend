"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  MessageSquareText,
  Play,
  ShieldCheck,
  UserRound,
  X,
  XCircle,
} from "lucide-react";

import {
  getBookingStatusLabel,
  getStatusStyles,
} from "@/app/artisan/dashboard/dashboardConfig";

import ConfirmationModal from "@/components/ConfirmationModal";

import { updateBookingStatus } from "@/lib/api";

function normalizeBookingStatus(status) {
  return status === "in-progress" ? "in_progress" : status || "pending";
}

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

function formatTimelineDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function buildTimeline(booking) {
  const history = Array.isArray(booking?.statusHistory)
    ? [...booking.statusHistory]
    : [];

  const hasPending = history.some(
    (item) => normalizeBookingStatus(item.status) === "pending",
  );

  if (!hasPending && booking?.createdAt) {
    history.push({
      status: "pending",
      changedAt: booking.createdAt,
      actorRole: "client",
    });
  }

  const currentStatus = normalizeBookingStatus(booking?.status);

  if (
    currentStatus &&
    currentStatus !== "pending" &&
    !history.some(
      (item) => normalizeBookingStatus(item.status) === currentStatus,
    )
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
    .sort(
      (a, b) =>
        new Date(a.changedAt || 0).getTime() -
        new Date(b.changedAt || 0).getTime(),
    );
}

const artisanActions = {
  pending: [
    {
      status: "accepted",
      label: "Accept job",
      icon: CheckCircle2,
      className:
        "border-emerald-500/20 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15",
    },
    {
      status: "declined",
      label: "Decline",
      icon: XCircle,
      className:
        "border-red-500/20 bg-red-500/[0.07] text-red-300 hover:bg-red-500/15",
    },
  ],

  accepted: [
    {
      status: "in_progress",
      label: "Start job",
      icon: Play,
      className:
        "border-cyan-500/20 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/15",
    },
  ],

  in_progress: [
    {
      status: "awaiting_confirmation",
      label: "Mark work finished",
      icon: ShieldCheck,
      className:
        "border-violet-500/20 bg-violet-500/10 text-violet-300 hover:bg-violet-500/15",
    },
  ],
};

function BookingDetail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-black/25 p-4">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-white/35">
        <Icon size={17} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-white/30">{label}</p>

        <p className="mt-1 break-words text-sm leading-6 text-white/75">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function BookingDetailsModal({
  booking,
  onClose,
  onBookingUpdated,
}) {
  const [updatingStatus, setUpdatingStatus] = useState("");
  const [error, setError] = useState("");
  const [clientImageError, setClientImageError] = useState(false);
  const [confirmationAction, setConfirmationAction] = useState(null);

  useEffect(() => {
    setUpdatingStatus("");
    setError("");
    setClientImageError(false);
    setConfirmationAction(null);
  }, [booking?._id, booking?.status]);

  if (!booking) return null;

  const normalizedStatus = normalizeBookingStatus(booking.status);

  const actions = artisanActions[normalizedStatus] || [];

  const timeline = buildTimeline(booking);

  const clientName = booking.client?.name || "Client";

  const rawClientImage = booking.client?.profileImage;

  const clientImage =
    typeof rawClientImage === "string"
      ? rawClientImage
      : rawClientImage?.url ||
        rawClientImage?.secure_url ||
        rawClientImage?.secureUrl ||
        "";

  const formattedDate = booking.date
    ? new Date(booking.date).toLocaleDateString("en-NG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date not provided";

  const handleStatusChange = (nextStatus) => {
    if (updatingStatus) return;

    setError("");

    /*
     * Actions that should require explicit confirmation.
     *
     * Accept job and Start job remain instant because they are
     * ordinary lifecycle actions and can be corrected by following
     * the normal booking workflow.
     */
    if (nextStatus === "declined" || nextStatus === "awaiting_confirmation") {
      setConfirmationAction(nextStatus);
      return;
    }

    performStatusChange(nextStatus);
  };

  const performStatusChange = async (nextStatus) => {
    if (!nextStatus || updatingStatus) return;

    setUpdatingStatus(nextStatus);
    setError("");

    try {
      const updatedBooking = await updateBookingStatus(booking._id, nextStatus);

      onBookingUpdated?.(updatedBooking);

      window.dispatchEvent(new CustomEvent("notifications:changed"));

      setConfirmationAction(null);
    } catch (requestError) {
      console.error("Update booking status error:", requestError);

      setError(requestError?.message || "Unable to update this booking.");
    } finally {
      setUpdatingStatus("");
    }
  };

  const closeConfirmation = () => {
    if (updatingStatus) return;

    setConfirmationAction(null);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
        onMouseDown={(event) => {
          if (
            event.target === event.currentTarget &&
            !updatingStatus &&
            !confirmationAction
          ) {
            onClose();
          }
        }}
      >
        <div className="relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#0B0B0D] text-white shadow-[0_40px_120px_rgba(0,0,0,0.75)]">
          {/* Header */}
          <header className="relative shrink-0 border-b border-white/[0.07] px-5 py-5 sm:px-7">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(124,59,255,0.16),transparent_48%)]" />

            <div className="relative flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05]">
                  {clientImage && !clientImageError ? (
                    <img
                      src={clientImage}
                      alt={clientName}
                      className="h-full w-full object-cover"
                      onError={() => setClientImageError(true)}
                    />
                  ) : (
                    <UserRound size={23} className="text-white/30" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-medium uppercase tracking-[0.15em] text-[#A98CFF]">
                      Client booking
                    </p>

                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium ${getStatusStyles(
                        booking.status,
                      )}`}
                    >
                      {getBookingStatusLabel(booking.status)}
                    </span>
                  </div>

                  <h2 className="mt-2 truncate text-xl font-semibold sm:text-2xl">
                    {clientName}
                  </h2>

                  <p className="mt-1 truncate text-sm text-white/40">
                    {booking.service || "Service request"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={
                  Boolean(updatingStatus) || Boolean(confirmationAction)
                }
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-white/40 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Close booking details"
              >
                <X size={18} />
              </button>
            </div>
          </header>

          {/* Main content */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]">
              {/* Left */}
              <section className="p-5 sm:p-7 lg:border-r lg:border-white/[0.07]">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/25">
                  Job information
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <BookingDetail
                    icon={CalendarDays}
                    label="Date and time"
                    value={`${formattedDate}${
                      booking.time
                        ? ` • ${formatBookingTime(booking.time)}`
                        : ""
                    }`}
                  />

                  <BookingDetail
                    icon={MapPin}
                    label="Service address"
                    value={booking.address || "No address provided"}
                  />
                </div>

                <div className="mt-3">
                  <BookingDetail
                    icon={MessageSquareText}
                    label="Client instructions"
                    value={booking.notes || "No additional details provided."}
                  />
                </div>

                {error && (
                  <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {error}
                  </div>
                )}

                {normalizedStatus === "awaiting_confirmation" && (
                  <div className="mt-5 rounded-2xl border border-violet-500/20 bg-violet-500/[0.07] p-4">
                    <div className="flex items-start gap-3">
                      <ShieldCheck
                        size={19}
                        className="mt-0.5 shrink-0 text-violet-300"
                      />

                      <div>
                        <p className="text-sm font-medium text-violet-300">
                          Waiting for client confirmation
                        </p>

                        <p className="mt-1 text-sm leading-6 text-white/45">
                          You've marked the work as finished. {clientName} must
                          now confirm completion before the booking is closed.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {normalizedStatus === "completed" && (
                  <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.07] p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        size={19}
                        className="mt-0.5 shrink-0 text-emerald-300"
                      />

                      <div>
                        <p className="text-sm font-medium text-emerald-300">
                          Booking completed
                        </p>

                        <p className="mt-1 text-sm leading-6 text-white/45">
                          {clientName} has confirmed completion of this job.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {normalizedStatus === "declined" && (
                  <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/[0.07] p-4">
                    <div className="flex items-start gap-3">
                      <XCircle
                        size={19}
                        className="mt-0.5 shrink-0 text-red-300"
                      />

                      <div>
                        <p className="text-sm font-medium text-red-300">
                          Booking declined
                        </p>

                        <p className="mt-1 text-sm leading-6 text-white/45">
                          You declined this service request.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {normalizedStatus === "cancelled" && (
                  <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/[0.07] p-4">
                    <div className="flex items-start gap-3">
                      <XCircle
                        size={19}
                        className="mt-0.5 shrink-0 text-red-300"
                      />

                      <div>
                        <p className="text-sm font-medium text-red-300">
                          Booking cancelled
                        </p>

                        <p className="mt-1 text-sm leading-6 text-white/45">
                          {clientName} cancelled this booking.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* Right */}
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
                  <p className="mt-5 text-sm text-white/30">
                    No booking activity yet.
                  </p>
                )}
              </aside>
            </div>
          </div>

          {/* Actions */}
          {actions.length > 0 && (
            <footer className="shrink-0 border-t border-white/[0.07] bg-[#0B0B0D]/95 px-5 py-4 sm:px-7">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {actions.map((action) => {
                  const Icon = action.icon;

                  const busy = updatingStatus === action.status;

                  return (
                    <button
                      key={action.status}
                      type="button"
                      onClick={() => handleStatusChange(action.status)}
                      disabled={
                        Boolean(updatingStatus) || Boolean(confirmationAction)
                      }
                      className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border px-5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${action.className}`}
                    >
                      {busy ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current/20 border-t-current" />
                      ) : (
                        <Icon size={16} />
                      )}

                      {busy ? "Updating..." : action.label}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={onClose}
                  disabled={
                    Boolean(updatingStatus) || Boolean(confirmationAction)
                  }
                  className="h-11 cursor-pointer rounded-xl px-5 text-sm font-medium text-white/40 transition hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:ml-auto"
                >
                  Close
                </button>
              </div>
            </footer>
          )}

          {/* Footer when no actions */}
          {actions.length === 0 && (
            <footer className="shrink-0 border-t border-white/[0.07] bg-[#0B0B0D]/95 px-5 py-4 sm:px-7">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={Boolean(confirmationAction)}
                  className="h-11 cursor-pointer rounded-xl px-5 text-sm font-medium text-white/40 transition hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Close
                </button>
              </div>
            </footer>
          )}
        </div>
      </div>

      <ConfirmationModal
        open={Boolean(confirmationAction)}
        title={
          confirmationAction === "declined"
            ? "Decline this booking?"
            : "Mark work as finished?"
        }
        description={
          confirmationAction === "declined"
            ? `You're about to decline ${clientName}'s booking request. They will be notified that you won't be taking this job.`
            : `This will let ${clientName} know that you've finished the agreed work. They'll be asked to review the job and confirm completion.`
        }
        confirmLabel={
          confirmationAction === "declined"
            ? "Yes, decline booking"
            : "Yes, work is finished"
        }
        cancelLabel="Go back"
        variant={confirmationAction === "declined" ? "danger" : "primary"}
        loading={Boolean(updatingStatus)}
        onConfirm={() => performStatusChange(confirmationAction)}
        onCancel={closeConfirmation}
      />
    </>
  );
}
