"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useRouter } from "next/navigation";

import {
  Bell,
  CalendarCheck2,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock3,
  CreditCard,
  Inbox,
  LoaderCircle,
  MailCheck,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

import {
  clearReadNotifications,
  deleteNotification,
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/lib/api";

const PAGE_LIMIT = 10;

const categoryFilters = [
  {
    id: "all",
    label: "All",
  },
  {
    id: "booking",
    label: "Bookings",
  },
  {
    id: "message",
    label: "Messages",
  },
  {
    id: "payment",
    label: "Payments",
  },
  {
    id: "security",
    label: "Security",
  },
  {
    id: "review",
    label: "Reviews",
  },
  {
    id: "system",
    label: "System",
  },
];

const statusFilters = [
  {
    id: "all",
    label: "All",
  },
  {
    id: "unread",
    label: "Unread",
  },
  {
    id: "read",
    label: "Read",
  },
];

const notificationStyles = {
  BOOKING_CREATED: {
    icon: CalendarCheck2,
    className: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  },

  BOOKING_ACCEPTED: {
    icon: CheckCircle2,
    className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  },

  BOOKING_DECLINED: {
    icon: XCircle,
    className: "border-red-500/20 bg-red-500/10 text-red-300",
  },

  BOOKING_STARTED: {
    icon: Clock3,
    className: "border-cyan-500/20 bg-cyan-500/10 text-cyan-300",
  },

  BOOKING_COMPLETION_REQUESTED: {
    icon: CheckCircle2,
    className: "border-violet-500/20 bg-violet-500/10 text-violet-300",
  },

  BOOKING_CANCELLED: {
    icon: XCircle,
    className: "border-red-500/20 bg-red-500/10 text-red-300",
  },

  BOOKING_COMPLETED: {
    icon: CheckCheck,
    className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  },

  BOOKING_REMINDER: {
    icon: Clock3,
    className: "border-blue-500/20 bg-blue-500/10 text-blue-300",
  },

  MESSAGE_RECEIVED: {
    icon: MessageSquareText,
    className: "border-blue-500/20 bg-blue-500/10 text-blue-300",
  },

  PAYMENT_SUCCESS: {
    icon: CreditCard,
    className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  },

  PAYMENT_FAILED: {
    icon: CreditCard,
    className: "border-red-500/20 bg-red-500/10 text-red-300",
  },

  REFUND_PROCESSED: {
    icon: CreditCard,
    className: "border-purple-500/20 bg-purple-500/10 text-purple-300",
  },

  PASSWORD_CHANGED: {
    icon: ShieldCheck,
    className: "border-purple-500/20 bg-purple-500/10 text-purple-300",
  },

  EMAIL_CHANGED: {
    icon: MailCheck,
    className: "border-purple-500/20 bg-purple-500/10 text-purple-300",
  },

  PROFILE_UPDATED: {
    icon: ShieldCheck,
    className: "border-purple-500/20 bg-purple-500/10 text-purple-300",
  },

  LOGIN_DETECTED: {
    icon: ShieldCheck,
    className: "border-orange-500/20 bg-orange-500/10 text-orange-300",
  },

  EMAIL_VERIFIED: {
    icon: MailCheck,
    className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  },

  NEW_REVIEW: {
    icon: Star,
    className: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  },

  NEW_RATING: {
    icon: Star,
    className: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  },

  SYSTEM: {
    icon: Sparkles,
    className: "border-[#7C3BFF]/25 bg-[#7C3BFF]/10 text-[#B59AFF]",
  },

  PROMOTION: {
    icon: Sparkles,
    className: "border-pink-500/20 bg-pink-500/10 text-pink-300",
  },

  SUBSCRIPTION_TRIAL_STARTED: {
    icon: Clock3,
    className: "border-purple-500/20 bg-purple-500/10 text-purple-300",
  },

  SUBSCRIPTION_TRIAL_ENDING: {
    icon: Clock3,
    className: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  },

  SUBSCRIPTION_TRIAL_EXPIRED: {
    icon: XCircle,
    className: "border-red-500/20 bg-red-500/10 text-red-300",
  },

  SUBSCRIPTION_ACTIVATED: {
    icon: CheckCircle2,
    className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  },

  SUBSCRIPTION_RENEWED: {
    icon: RefreshCw,
    className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  },

  SUBSCRIPTION_RENEWAL_REMINDER: {
    icon: Clock3,
    className: "border-blue-500/20 bg-blue-500/10 text-blue-300",
  },

  SUBSCRIPTION_RENEWAL_CANCELLED: {
    icon: XCircle,
    className: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  },

  SUBSCRIPTION_EXPIRED: {
    icon: CircleAlert,
    className: "border-red-500/20 bg-red-500/10 text-red-300",
  },
};

function dispatchNotificationChanged() {
  window.dispatchEvent(new Event("notifications:changed"));
}

function formatRelativeTime(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const differenceInSeconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (differenceInSeconds < 10) {
    return "Just now";
  }

  if (differenceInSeconds < 60) {
    return `${differenceInSeconds}s ago`;
  }

  const differenceInMinutes = Math.floor(differenceInSeconds / 60);

  if (differenceInMinutes < 60) {
    return `${differenceInMinutes}m ago`;
  }

  const differenceInHours = Math.floor(differenceInMinutes / 60);

  if (differenceInHours < 24) {
    return `${differenceInHours}h ago`;
  }

  const differenceInDays = Math.floor(differenceInHours / 24);

  if (differenceInDays === 1) {
    return "Yesterday";
  }

  if (differenceInDays < 7) {
    return `${differenceInDays} days ago`;
  }

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year:
      date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });
}

function getDateGroup(value) {
  const date = new Date(value);
  const today = new Date();

  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  const startOfNotificationDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  const differenceInDays = Math.floor(
    (startOfToday - startOfNotificationDay) / (1000 * 60 * 60 * 24),
  );

  if (differenceInDays === 0) {
    return "Today";
  }

  if (differenceInDays === 1) {
    return "Yesterday";
  }

  if (differenceInDays < 7) {
    return "Earlier this week";
  }

  if (
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  ) {
    return "Earlier this month";
  }

  return date.toLocaleDateString("en-NG", {
    month: "long",
    year: "numeric",
  });
}

function groupNotifications(notifications) {
  return notifications.reduce((groups, notification) => {
    const groupName = getDateGroup(notification.createdAt);

    if (!groups[groupName]) {
      groups[groupName] = [];
    }

    groups[groupName].push(notification);

    return groups;
  }, {});
}

export default function NotificationsPage() {
  const router = useRouter();

  const [notifications, setNotifications] = useState([]);
  const [selectedNotification, setSelectedNotification] = useState(null);

  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
  });

  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [markingAll, setMarkingAll] = useState(false);
  const [clearingRead, setClearingRead] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const [error, setError] = useState("");

  const loadNotifications = useCallback(
    async ({ requestedPage = 1, silent = false } = {}) => {
      if (!silent) {
        setLoading(true);
      }

      setError("");

      try {
        const data = await getNotifications({
          category,
          status,
          page: requestedPage,
          limit: PAGE_LIMIT,
        });

        const incomingNotifications = Array.isArray(data?.notifications)
          ? data.notifications
          : [];

        // Replace the current page instead of appending
        setNotifications(incomingNotifications);

        setUnreadCount(Number(data?.unreadCount) || 0);

        const currentPage = Number(data?.pagination?.page) || requestedPage;

        const totalPages = Number(data?.pagination?.pages) || 1;

        setPagination({
          page: currentPage,
          pages: totalPages,
          total: Number(data?.pagination?.total) || 0,
        });

        setPage(currentPage);

        // Move user back to top of notification list
        if (requestedPage !== 1) {
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          });
        }
      } catch (requestError) {
        console.error("Load notifications error:", requestError);

        if (requestError?.status === 401) {
          router.replace("/login");
          return;
        }

        setError(requestError?.message || "Unable to load your notifications.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [category, router, status],
  );

  useEffect(() => {
    setPage(1);
    setNotifications([]);

    loadNotifications({
      requestedPage: 1,
    });
  }, [category, status, loadNotifications]);

  const groupedNotifications = useMemo(
    () => groupNotifications(notifications),
    [notifications],
  );

  const handleRefresh = async () => {
    if (refreshing) return;

    setRefreshing(true);

    await loadNotifications({
      requestedPage: page,
      silent: true,
    });
  };

  const handleOpenNotification = async (notification) => {
    setSelectedNotification(notification);

    if (notification.read) {
      return;
    }

    setNotifications((current) =>
      current.map((item) =>
        item._id === notification._id
          ? {
              ...item,
              read: true,
              readAt: new Date().toISOString(),
            }
          : item,
      ),
    );

    setSelectedNotification((current) =>
      current
        ? {
            ...current,
            read: true,
            readAt: new Date().toISOString(),
          }
        : current,
    );

    setUnreadCount((current) => Math.max(current - 1, 0));

    dispatchNotificationChanged();

    try {
      await markNotificationAsRead(notification._id);
    } catch (requestError) {
      console.error("Mark notification read error:", requestError);

      setNotifications((current) =>
        current.map((item) =>
          item._id === notification._id
            ? {
                ...item,
                read: false,
                readAt: null,
              }
            : item,
        ),
      );

      setUnreadCount((current) => current + 1);

      setError(
        requestError?.message || "Unable to mark the notification as read.",
      );

      dispatchNotificationChanged();
    }
  };

  const handleVisitAction = async (notification) => {
    if (!notification) return;

    if (!notification.read) {
      await handleOpenNotification(notification);
    }

    setSelectedNotification(null);

    if (notification.actionUrl) {
      router.push(notification.actionUrl);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!unreadCount || markingAll) {
      return;
    }

    const previousNotifications = notifications;
    const previousUnreadCount = unreadCount;

    setMarkingAll(true);
    setError("");

    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read: true,
        readAt: notification.readAt || new Date().toISOString(),
      })),
    );

    setUnreadCount(0);

    dispatchNotificationChanged();

    try {
      await markAllNotificationsAsRead();
    } catch (requestError) {
      setNotifications(previousNotifications);
      setUnreadCount(previousUnreadCount);

      setError(
        requestError?.message || "Unable to mark all notifications as read.",
      );

      dispatchNotificationChanged();
    } finally {
      setMarkingAll(false);
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    if (!notificationId || deletingId) {
      return;
    }

    const notificationToDelete = notifications.find(
      (item) => item._id === notificationId,
    );

    const previousNotifications = notifications;
    const previousUnreadCount = unreadCount;

    setDeletingId(notificationId);
    setError("");

    setNotifications((current) =>
      current.filter((notification) => notification._id !== notificationId),
    );

    if (notificationToDelete && !notificationToDelete.read) {
      setUnreadCount((current) => Math.max(current - 1, 0));
    }

    setSelectedNotification((current) =>
      current?._id === notificationId ? null : current,
    );

    dispatchNotificationChanged();

    try {
      await deleteNotification(notificationId);
    } catch (requestError) {
      setNotifications(previousNotifications);
      setUnreadCount(previousUnreadCount);

      setError(requestError?.message || "Unable to remove the notification.");

      dispatchNotificationChanged();
    } finally {
      setDeletingId("");
    }
  };

  const handleClearRead = async () => {
    if (clearingRead) {
      return;
    }

    const readNotifications = notifications.filter(
      (notification) => notification.read,
    );

    if (!readNotifications.length) {
      return;
    }

    const previousNotifications = notifications;

    setClearingRead(true);
    setError("");

    setNotifications((current) =>
      current.filter((notification) => !notification.read),
    );

    try {
      await clearReadNotifications();
    } catch (requestError) {
      setNotifications(previousNotifications);

      setError(requestError?.message || "Unable to clear read notifications.");
    } finally {
      setClearingRead(false);
    }
  };

  const hasReadNotifications = notifications.some(
    (notification) => notification.read,
  );

  const handlePageChange = async (nextPage) => {
    if (
      nextPage === page ||
      nextPage < 1 ||
      nextPage > pagination.pages ||
      loading
    ) {
      return;
    }

    await loadNotifications({
      requestedPage: nextPage,
    });
  };

  const paginationItems = useMemo(() => {
    const totalPages = pagination.pages;

    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const items = [];

    // Beginning
    if (page <= 4) {
      items.push(1, 2, 3, 4, 5, "...", totalPages);
      return items;
    }

    // End
    if (page >= totalPages - 3) {
      items.push(
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      );

      return items;
    }

    // Middle
    items.push(1, "...", page - 1, page, page + 1, "...", totalPages);

    return items;
  }, [page, pagination.pages]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

      <div className="pointer-events-none absolute -left-40 top-60 h-96 w-96 rounded-full bg-[#6100FF]/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-6xl px-5 pb-36 pt-28 sm:px-6 lg:px-8">
        <header className="mb-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 px-4 py-2 text-sm text-[#B59AFF]">
                <Bell size={16} />
                Account activity
              </div>

              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Notifications
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-white/45 sm:text-base">
                Stay informed about bookings, payments, security updates,
                messages, and account activity.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white/65 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <button
                type="button"
                onClick={handleMarkAllAsRead}
                disabled={!unreadCount || markingAll}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#7C3BFF] px-4 text-sm font-semibold transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/40"
              >
                {markingAll ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <CheckCheck size={16} />
                )}
                Mark all read
              </button>
            </div>
          </div>
        </header>

        {error && (
          <div className="mb-7 flex items-start justify-between gap-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <div className="flex items-start gap-3">
              <CircleAlert size={18} className="mt-0.5 shrink-0" />

              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
              className="shrink-0 text-red-300/60 transition hover:text-red-200"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <section className="mb-8 rounded-3xl border border-white/10 bg-white/[0.035] p-4 backdrop-blur-xl sm:p-5">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-5">
              <div>
                <p className="text-sm font-medium">Notification inbox</p>

                <p className="mt-1 text-xs text-white/35">
                  {unreadCount} unread · {pagination.total} total
                </p>
              </div>

              <button
                type="button"
                onClick={handleClearRead}
                disabled={!hasReadNotifications || clearingRead}
                className="inline-flex cursor-pointer items-center gap-2 text-sm text-white/40 transition hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
              >
                {clearingRead ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Trash2 size={15} />
                )}
                Clear read
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {categoryFilters.map((filter) => {
                const selected = category === filter.id;

                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setCategory(filter.id)}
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

            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {statusFilters.map((filter) => {
                const selected = status === filter.id;

                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setStatus(filter.id)}
                    className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs transition ${
                      selected
                        ? "border-[#7C3BFF]/40 bg-[#7C3BFF]/15 text-[#C5B2FF]"
                        : "border-white/10 bg-black/20 text-white/40 hover:text-white"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {loading ? (
          <NotificationsLoadingState />
        ) : notifications.length === 0 ? (
          <EmptyNotificationsState
            filtered={category !== "all" || status !== "all"}
            onReset={() => {
              setCategory("all");
              setStatus("all");
            }}
          />
        ) : (
          <div className="space-y-9">
            {Object.entries(groupedNotifications).map(([groupName, items]) => (
              <section key={groupName}>
                <div className="mb-4 flex items-center gap-4">
                  <h2 className="shrink-0 text-sm font-medium text-white/50">
                    {groupName}
                  </h2>

                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <div className="space-y-3">
                  {items.map((notification) => (
                    <NotificationCard
                      key={notification._id}
                      notification={notification}
                      deleting={deletingId === notification._id}
                      onOpen={() => handleOpenNotification(notification)}
                      onDelete={() =>
                        handleDeleteNotification(notification._id)
                      }
                    />
                  ))}
                </div>
              </section>
            ))}

            {pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                {paginationItems.map((item, index) => {
                  if (item === "...") {
                    return (
                      <span
                        key={`ellipsis-${index}`}
                        className="flex h-10 w-8 items-center justify-center text-sm text-white/25"
                      >
                        ...
                      </span>
                    );
                  }

                  const isCurrentPage = item === page;

                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={isCurrentPage || loading}
                      onClick={() => handlePageChange(item)}
                      className={`flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-sm font-medium transition ${
                        isCurrentPage
                          ? "cursor-default border-[#7C3BFF]/40 bg-[#7C3BFF] text-white shadow-[0_8px_25px_rgba(124,59,255,0.22)]"
                          : "cursor-pointer border-white/10 bg-white/[0.035] text-white/45 hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
                      } disabled:pointer-events-none`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <NotificationDetailsModal
        notification={selectedNotification}
        deleting={
          selectedNotification ? deletingId === selectedNotification._id : false
        }
        onClose={() => setSelectedNotification(null)}
        onDelete={() =>
          selectedNotification &&
          handleDeleteNotification(selectedNotification._id)
        }
        onVisit={() => handleVisitAction(selectedNotification)}
      />
    </main>
  );
}

function NotificationCard({ notification, onOpen, onDelete, deleting }) {
  const style =
    notificationStyles[notification.type] || notificationStyles.SYSTEM;

  const Icon = style.icon;

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border transition ${
        notification.read
          ? "border-white/10 bg-white/[0.03]"
          : "border-[#7C3BFF]/25 bg-[#7C3BFF]/[0.07]"
      }`}
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100 bg-[radial-gradient(circle_at_top_right,rgba(124,58,255,0.12),transparent_50%)]" />

      <div className="relative flex items-start gap-4 p-4 sm:p-5">
        <button
          type="button"
          onClick={onOpen}
          className="flex min-w-0 flex-1 cursor-pointer items-start gap-4 text-left"
        >
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${style.className}`}
          >
            <Icon size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-3">
              <h3 className="min-w-0 flex-1 font-semibold">
                {notification.title}
              </h3>

              {!notification.read && (
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#7C3BFF]" />
              )}
            </div>

            <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/45">
              {notification.message}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-white/30">
              <span className="capitalize">{notification.category}</span>

              <span>•</span>

              <span>{formatRelativeTime(notification.createdAt)}</span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          aria-label={`Delete ${notification.title}`}
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white/25 transition hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {deleting ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Trash2 size={17} />
          )}
        </button>
      </div>
    </article>
  );
}

function NotificationDetailsModal({
  notification,
  deleting,
  onClose,
  onDelete,
  onVisit,
}) {
  if (!notification) {
    return null;
  }

  const style =
    notificationStyles[notification.type] || notificationStyles.SYSTEM;

  const Icon = style.icon;

  const receivedAt = notification.createdAt
    ? new Date(notification.createdAt).toLocaleString("en-NG", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    : "Not available";

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notification-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) {
          onClose();
        }
      }}
    >
      <div className="relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#0B0B0D] text-white shadow-[0_40px_120px_rgba(0,0,0,0.75)]">
        {/* Header */}
        <header className="relative shrink-0 border-b border-white/[0.07] px-5 py-5 sm:px-7">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(124,59,255,0.16),transparent_50%)]" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${style.className}`}
              >
                <Icon size={20} />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-medium uppercase tracking-[0.15em] text-white/30">
                    {notification.category || "Notification"}
                  </p>

                  <span
                    className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                      notification.read
                        ? "border-white/10 bg-white/[0.05] text-white/35"
                        : "border-[#7C3BFF]/30 bg-[#7C3BFF]/10 text-[#B59AFF]"
                    }`}
                  >
                    {notification.read ? "Read" : "Unread"}
                  </span>
                </div>

                <h2
                  id="notification-title"
                  className="mt-2 text-xl font-semibold leading-snug sm:text-2xl"
                >
                  {notification.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-white/40 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Close notification"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">
          <section>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/25">
              Details
            </p>

            <div className="mt-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5">
              <p className="text-sm leading-7 text-white/65">
                {notification.message}
              </p>
            </div>
          </section>

          <section className="mt-5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/25">
              Activity
            </p>

            <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-black/20">
              <div className="flex items-center justify-between gap-5 px-4 py-4 sm:px-5">
                <span className="text-sm text-white/35">Received</span>

                <span className="text-right text-sm text-white/65">
                  {receivedAt}
                </span>
              </div>

              <div className="flex items-center justify-between gap-5 border-t border-white/[0.07] px-4 py-4 sm:px-5">
                <span className="text-sm text-white/35">Category</span>

                <span className="text-sm capitalize text-white/65">
                  {notification.category || "System"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-5 border-t border-white/[0.07] px-4 py-4 sm:px-5">
                <span className="text-sm text-white/35">Status</span>

                <span
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    notification.read
                      ? "border-white/10 bg-white/[0.05] text-white/40"
                      : "border-[#7C3BFF]/30 bg-[#7C3BFF]/10 text-[#B59AFF]"
                  }`}
                >
                  {notification.read ? "Read" : "Unread"}
                </span>
              </div>
            </div>
          </section>

          {notification.actionUrl && (
            <div className="mt-5 rounded-2xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/[0.055] p-4">
              <p className="text-sm font-medium text-[#C5B2FF]">
                Related activity available
              </p>

              <p className="mt-1 text-sm leading-6 text-white/40">
                Open the related booking, conversation, payment or account
                activity for more details.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="shrink-0 border-t border-white/[0.07] bg-[#0B0B0D]/95 px-5 py-4 sm:px-7">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onDelete}
              disabled={deleting}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-5 text-sm font-medium text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deleting ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}

              {deleting ? "Deleting..." : "Delete"}
            </button>

            {notification.actionUrl && (
              <button
                type="button"
                onClick={onVisit}
                disabled={deleting}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#7C3BFF] px-5 text-sm font-semibold text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:opacity-50"
              >
                View activity
                <ChevronRight size={16} />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="h-11 cursor-pointer rounded-xl px-5 text-sm font-medium text-white/40 transition hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:ml-auto"
            >
              Close
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

function EmptyNotificationsState({ filtered, onReset }) {
  return (
    <section className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
      <Inbox size={38} className="mx-auto text-white/20" />

      <h2 className="mt-5 text-xl font-semibold">
        {filtered ? "No matching notifications" : "Your inbox is clear"}
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/40">
        {filtered
          ? "There are no notifications matching the selected filters."
          : "Booking updates, account activity, messages, and other alerts will appear here."}
      </p>

      {filtered && (
        <button
          type="button"
          onClick={onReset}
          className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center rounded-xl bg-white px-5 text-sm font-semibold text-black"
        >
          Reset filters
        </button>
      )}
    </section>
  );
}

function NotificationsLoadingState() {
  return (
    <div className="space-y-8">
      {Array.from({ length: 2 }).map((_, sectionIndex) => (
        <div key={sectionIndex}>
          <div className="mb-4 h-4 w-24 animate-pulse rounded bg-white/10" />

          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex animate-pulse gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-5"
              >
                <div className="h-12 w-12 shrink-0 rounded-2xl bg-white/10" />

                <div className="flex-1">
                  <div className="h-4 w-2/5 rounded bg-white/10" />
                  <div className="mt-3 h-3 w-full rounded bg-white/5" />
                  <div className="mt-2 h-3 w-3/4 rounded bg-white/5" />
                  <div className="mt-4 h-3 w-1/4 rounded bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
