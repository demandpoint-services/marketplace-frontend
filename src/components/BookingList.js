import { CalendarDays, ChevronRight } from "lucide-react";
import {
  getBookingStatusLabel,
  getStatusStyles,
} from "../app/artisan/dashboard/dashboardConfig";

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

export default function BookingList({ bookings, onSelect }) {
  if (!bookings.length) {
    return (
      <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
        <CalendarDays className="mx-auto text-white/25" size={32} />
        <p className="mt-4 font-medium">No booking requests yet</p>
        <p className="mt-2 text-sm text-white/40">
          New client requests will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {bookings.map((booking) => (
        <button
          key={booking._id}
          type="button"
          onClick={() => onSelect(booking)}
          className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-4 text-left transition hover:border-white/20 hover:bg-white/[0.055]"
        >
          <div className="min-w-0">
            <p className="truncate font-medium">
              {booking.client?.name || "Client"}
            </p>
            <p className="mt-1 truncate text-sm text-white/40">
              {booking.service || "Service request"}
            </p>
            <p className="mt-2 text-xs text-white/30">
              {new Date(booking.date).toLocaleDateString("en-NG", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
              {booking.time ? ` • ${formatBookingTime(booking.time)}` : ""}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span
              className={`rounded-full border px-3 py-1.5 text-xs font-medium ${getStatusStyles(
                booking.status,
              )}`}
            >
              {getBookingStatusLabel(booking.status)}
            </span>
            <ChevronRight
              size={17}
              className="text-white/20 transition group-hover:text-white/60"
            />
          </div>
        </button>
      ))}
    </div>
  );
}
