"use client";

import { useCallback, useEffect, useState } from "react";

import { getUnreadMessageCount } from "@/lib/api";

export default function useMessageCount({
  enabled = true,
  interval = 30000,
} = {}) {
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);

  const refreshUnreadMessageCount = useCallback(async () => {
    if (!enabled) {
      setUnreadMessageCount(0);
      return;
    }

    try {
      const data = await getUnreadMessageCount();

      setUnreadMessageCount(Number(data?.unreadCount) || 0);
    } catch (error) {
      console.error("Unread message count error:", error);
    }
  }, [enabled]);

  useEffect(() => {
    refreshUnreadMessageCount();

    if (!enabled) {
      return undefined;
    }

    const timer = window.setInterval(refreshUnreadMessageCount, interval);

    const handleMessagesChanged = () => {
      refreshUnreadMessageCount();
    };

    window.addEventListener("messages:changed", handleMessagesChanged);

    return () => {
      window.clearInterval(timer);

      window.removeEventListener("messages:changed", handleMessagesChanged);
    };
  }, [enabled, interval, refreshUnreadMessageCount]);

  return {
    unreadMessageCount,
    refreshUnreadMessageCount,
  };
}
