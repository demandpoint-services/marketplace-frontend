import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  LayoutDashboard,
  Settings,
  UserRound,
} from "lucide-react";

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
export const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;
export const MAX_PORTFOLIO_ITEMS = 12;

export const acceptedFileTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const dashboardTabs = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    id: "bookings",
    label: "Bookings",
    icon: CalendarDays,
  },
  {
    id: "portfolio",
    label: "Portfolio",
    icon: BriefcaseBusiness,
  },
  {
    id: "spaces",
    label: "Spaces",
    icon: Building2,
  },
  {
    id: "profile",
    label: "Profile",
    icon: UserRound,
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
  },
];

export function getStatusStyles(status) {
  switch (status) {
    case "completed":
      return "border-emerald-500/25 bg-emerald-500/10 text-emerald-300";
    case "accepted":
      return "border-blue-500/25 bg-blue-500/10 text-blue-300";
    case "in_progress":
    case "in-progress":
      return "border-cyan-500/25 bg-cyan-500/10 text-cyan-300";
    case "awaiting_confirmation":
      return "border-violet-500/25 bg-violet-500/10 text-violet-300";
    case "declined":
    case "cancelled":
      return "border-red-500/25 bg-red-500/10 text-red-300";
    case "pending":
    default:
      return "border-amber-500/25 bg-amber-500/10 text-amber-300";
  }
}

export function getBookingStatusLabel(status) {
  const labels = {
    pending: "Pending",
    accepted: "Accepted",
    declined: "Declined",
    in_progress: "In progress",
    "in-progress": "In progress",
    awaiting_confirmation: "Awaiting confirmation",
    completed: "Completed",
    cancelled: "Cancelled",
  };

  return labels[status] || "Pending";
}

export function getMediaType(file) {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  return "document";
}

export function getMaximumFileSize(mediaType) {
  if (mediaType === "image") return MAX_IMAGE_SIZE;
  if (mediaType === "video") return MAX_VIDEO_SIZE;
  return MAX_DOCUMENT_SIZE;
}

export function formatFileSize(bytes) {
  if (!bytes) return "0 MB";
  const megabytes = bytes / (1024 * 1024);
  return megabytes < 1 ? `${Math.ceil(bytes / 1024)} KB` : `${megabytes.toFixed(1)} MB`;
}
