"use client";

import { useCallback, useEffect, useState } from "react";
import { getUnreadNotificationCount } from "@/lib/api";

export default function useNotificationCount({
  enabled = true,
  interval = 30000,
} = {}) {
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    if (!enabled) {
      setUnreadCount(0);
      return;
    }

    try {
      const data = await getUnreadNotificationCount();

      setUnreadCount(Number(data?.unreadCount) || 0);
    } catch (error) {
      console.error("Unread notification count error:", error);
    }
  }, [enabled]);

  useEffect(() => {
    refreshUnreadCount();

    if (!enabled) return undefined;

    const timer = window.setInterval(refreshUnreadCount, interval);

    const handleNotificationChanged = () => {
      refreshUnreadCount();
    };

    window.addEventListener("notifications:changed", handleNotificationChanged);

    return () => {
      window.clearInterval(timer);

      window.removeEventListener(
        "notifications:changed",
        handleNotificationChanged,
      );
    };
  }, [enabled, interval, refreshUnreadCount]);

  return {
    unreadCount,
    refreshUnreadCount,
  };
}
