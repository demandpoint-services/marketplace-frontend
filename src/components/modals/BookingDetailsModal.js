"use client";

import { CalendarDays, MapPin, MessageSquareText, X } from "lucide-react";
import { getStatusStyles } from "@/app/artisan/dashboard/dashboardConfig";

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

export default function BookingDetailsModal({ booking, onClose }) {
  if (!booking) return null;

  const formattedDate = booking.date
    ? new Date(booking.date).toLocaleDateString("en-NG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date not provided";

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md">
      <div className="my-8 w-full max-w-lg rounded-3xl border border-white/10 bg-[#101010] p-5 text-white shadow-2xl sm:p-7">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-semibold">
              {booking.client?.name || "Client request"}
            </h2>

            <p className="mt-1 truncate text-sm text-white/40">
              {booking.service || "Service request"}
            </p>

            <span
              className={`mt-3 inline-flex rounded-full border px-3 py-1.5 text-xs font-medium capitalize ${getStatusStyles(
                booking.status,
              )}`}
            >
              {booking.status || "pending"}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/5 text-white/45 transition hover:bg-white/10 hover:text-white"
            aria-label="Close booking details"
          >
            <X size={18} />
          </button>
        </div>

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
            label="Address"
            value={booking.address || "No address provided"}
          />

          <BookingDetail
            icon={MessageSquareText}
            label="Additional details"
            value={booking.notes || "No additional notes"}
          />
        </div>

        {booking.status === "pending" && (
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              className="h-12 flex-1 cursor-pointer rounded-2xl border border-emerald-500/20 bg-emerald-500/10 font-medium text-emerald-300 transition hover:bg-emerald-500/15"
            >
              Accept job
            </button>

            <button
              type="button"
              className="h-12 flex-1 cursor-pointer rounded-2xl border border-red-500/20 bg-red-500/10 font-medium text-red-300 transition hover:bg-red-500/15"
            >
              Decline
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
