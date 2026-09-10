"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import { CircleAlert, LoaderCircle, MessageCircle, RefreshCw, X } from "lucide-react";

import ConversationList from "@/components/messages/ConversationList";
import ChatPanel from "@/components/messages/ChatPanel";

import {
  getConversationMessages,
  getConversations,
  getCurrentUser,
  markConversationAsRead,
  sendConversationMessage,
} from "@/lib/api";

const MESSAGE_PAGE_LIMIT = 30;

export default function MessagesPage() {
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState(null);

  const [conversations, setConversations] = useState([]);

  const [selectedConversation, setSelectedConversation] = useState(null);

  const [messages, setMessages] = useState([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [loadingMessages, setLoadingMessages] = useState(false);

  const [loadingMore, setLoadingMore] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [messagePage, setMessagePage] = useState(1);

  const [hasMore, setHasMore] = useState(false);

  const initialConversationHandled = useRef(false);

  const loadConversations = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true);
      }

      setError("");

      try {
        const data = await getConversations();

        const incoming = Array.isArray(data?.conversations) ? data.conversations : [];

        setConversations(incoming);

        return incoming;
      } catch (requestError) {
        console.error("Load conversations error:", requestError);

        if (requestError?.status === 401) {
          router.replace("/login");
          return [];
        }

        setError(requestError?.message || "Unable to load your conversations.");

        return [];
      } finally {
        if (!silent) {
          setLoading(false);
        }

        setRefreshing(false);
      }
    },
    [router]
  );

  const loadMessages = useCallback(
    async (conversationId, { page = 1, appendOlder = false, silent = false } = {}) => {
      if (!conversationId) {
        return;
      }

      if (appendOlder) {
        setLoadingMore(true);
      } else if (!silent) {
        setLoadingMessages(true);
      }

      try {
        const data = await getConversationMessages(conversationId, {
          page,
          limit: MESSAGE_PAGE_LIMIT,
        });

        const incoming = Array.isArray(data?.messages) ? data.messages : [];

        if (appendOlder) {
          setMessages((current) => {
            const existingIds = new Set(current.map((message) => message._id));

            return [...incoming.filter((message) => !existingIds.has(message._id)), ...current];
          });
        } else {
          setMessages(incoming);
        }

        setMessagePage(page);

        setHasMore(Boolean(data?.pagination?.hasMore));
      } catch (requestError) {
        console.error("Load messages error:", requestError);

        setError(requestError?.message || "Unable to load messages.");
      } finally {
        setLoadingMessages(false);
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;

    async function initialise() {
      try {
        const user = await getCurrentUser();

        if (!user) {
          router.replace("/login");
          return;
        }

        if (cancelled) return;

        setCurrentUser(user);

        const incoming = await loadConversations();

        if (cancelled || initialConversationHandled.current) {
          return;
        }

        initialConversationHandled.current = true;

        const params = new URLSearchParams(window.location.search);

        const requestedConversationId = params.get("conversation");

        const initialConversation =
          incoming.find((conversation) => conversation._id === requestedConversationId) ||
          (window.innerWidth >= 1024 ? incoming[0] : null);

        if (initialConversation) {
          setSelectedConversation(initialConversation);
        }
      } catch (initialiseError) {
        console.error("Messages initialization error:", initialiseError);

        setError(initialiseError?.message || "Unable to initialize messages.");

        setLoading(false);
      }
    }

    initialise();

    return () => {
      cancelled = true;
    };
  }, [loadConversations, router]);

  useEffect(() => {
    if (!selectedConversation?._id) {
      setMessages([]);
      return;
    }

    loadMessages(selectedConversation._id, {
      page: 1,
    });

    markConversationAsRead(selectedConversation._id)
      .then((data) => {
        const updated = data?.conversation;

        setConversations((current) =>
          current.map((conversation) =>
            conversation._id === selectedConversation._id
              ? {
                  ...conversation,
                  ...(updated || {}),
                  clientUnreadCount: updated?.clientUnreadCount ?? conversation.clientUnreadCount,
                  artisanUnreadCount:
                    updated?.artisanUnreadCount ?? conversation.artisanUnreadCount,
                }
              : conversation
          )
        );

        window.dispatchEvent(new CustomEvent("messages:changed"));
      })
      .catch((readError) => {
        console.error("Mark conversation read error:", readError);
      });

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);

      url.searchParams.set("conversation", selectedConversation._id);

      window.history.replaceState({}, "", url);
    }
  }, [selectedConversation?._id, loadMessages]);

  /*
   * REST polling for now.
   * Socket.IO will replace this later.
   */
  useEffect(() => {
    if (!currentUser) return;

    const conversationTimer = window.setInterval(() => {
      loadConversations({
        silent: true,
      });
    }, 15000);

    return () => window.clearInterval(conversationTimer);
  }, [currentUser, loadConversations]);

  useEffect(() => {
    if (!selectedConversation?._id) {
      return;
    }

    const messageTimer = window.setInterval(() => {
      loadMessages(selectedConversation._id, {
        page: 1,
        silent: true,
      });
    }, 8000);

    return () => window.clearInterval(messageTimer);
  }, [selectedConversation?._id, loadMessages]);

  const handleSelectConversation = async (conversation) => {
    setSelectedConversation(conversation);

    setError("");
  };

  const handleSend = async ({ text, attachments }) => {
    if (!selectedConversation?._id) {
      return;
    }

    const data = await sendConversationMessage(selectedConversation._id, {
      text,
      attachments,
    });

    const sentMessage = data?.message;

    if (sentMessage?._id) {
      setMessages((current) => {
        if (current.some((message) => message._id === sentMessage._id)) {
          return current;
        }

        return [...current, sentMessage];
      });
    }

    await loadConversations({
      silent: true,
    });

    window.dispatchEvent(new CustomEvent("messages:changed"));

    window.dispatchEvent(new CustomEvent("notifications:changed"));
  };

  const handleLoadMore = async () => {
    if (!selectedConversation?._id || !hasMore || loadingMore) {
      return;
    }

    await loadMessages(selectedConversation._id, {
      page: messagePage + 1,
      appendOlder: true,
    });
  };

  const handleRefresh = async () => {
    if (refreshing) return;

    setRefreshing(true);

    await loadConversations({
      silent: true,
    });

    if (selectedConversation?._id) {
      await loadMessages(selectedConversation._id, {
        page: 1,
        silent: true,
      });
    }

    setRefreshing(false);
  };

  const handleBackToInbox = () => {
    setSelectedConversation(null);
    setMessages([]);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);

      url.searchParams.delete("conversation");

      window.history.replaceState({}, "", url);
    }
  };

  if (!currentUser && loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black text-white">
        <LoaderCircle size={32} className="animate-spin text-[#A98CFF]" />
      </main>
    );
  }

  return (
    <main className="relative min-h-[100dvh] overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

      <div
        className={`
        relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8

        ${
          selectedConversation
            ? "pb-[108px] pt-[88px] lg:pb-28 lg:pt-24"
            : "pb-[108px] pt-[92px] lg:pb-28 lg:pt-24"
        }
      `}
      >
        {/* ================================================= */}
        {/* PAGE HEADER */}
        {/* Hide on mobile while a conversation is open */}
        {/* ================================================= */}

        <header
          className={`
          mb-5 items-end justify-between gap-4 py-4

          ${selectedConversation ? "hidden lg:flex" : "flex"}
        `}
        >
          <div>
            <p className="text-sm font-medium text-[#A98CFF]">Conversations</p>

            <h1 className="mt-1 text-3xl font-semibold tracking-tight">Messages</h1>

            <p className="mt-2 hidden max-w-xl text-sm text-white/35 sm:block">
              Keep conversations about your bookings organised in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white/50 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />

            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        {/* ================================================= */}
        {/* ERROR */}
        {/* ================================================= */}

        {error && (
          <div className="mb-4 flex items-start justify-between gap-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <div className="flex items-start gap-3">
              <CircleAlert size={17} className="mt-0.5 shrink-0" />

              <span>{error}</span>
            </div>

            <button type="button" onClick={() => setError("")} className="cursor-pointer">
              <X size={16} />
            </button>
          </div>
        )}

        {/* ================================================= */}
        {/* MESSAGING AREA */}
        {/* ================================================= */}

        <section
          className={`
          min-h-0 overflow-hidden border border-white/10
          bg-[#0B0B0D]
          shadow-[0_35px_100px_rgba(0,0,0,0.55)]

          lg:h-[calc(100vh-190px)]
          lg:min-h-[560px]
          lg:rounded-[28px]

          ${
            selectedConversation
              ? `
                h-[calc(100dvh-196px)]
                rounded-[24px]
              `
              : `
                h-[calc(100dvh-230px)]
                min-h-[500px]
                rounded-[28px]
              `
          }
        `}
        >
          <div className="grid h-full min-h-0 lg:grid-cols-[340px_minmax(0,1fr)]">
            {/* =============================================== */}
            {/* CONVERSATION LIST */}
            {/* =============================================== */}

            <div
              className={`
              h-full min-h-0

              ${selectedConversation ? "hidden lg:block" : "block"}
            `}
            >
              <ConversationList
                conversations={conversations}
                selectedConversationId={selectedConversation?._id}
                currentUser={currentUser}
                search={search}
                onSearchChange={setSearch}
                onSelect={handleSelectConversation}
                loading={loading}
              />
            </div>

            {/* =============================================== */}
            {/* CHAT PANEL */}
            {/* =============================================== */}

            <div
              className={`
              h-full min-h-0

              ${selectedConversation ? "block" : "hidden lg:block"}
            `}
            >
              <ChatPanel
                conversation={selectedConversation}
                messages={messages}
                currentUser={currentUser}
                loading={loadingMessages}
                loadingMore={loadingMore}
                hasMore={hasMore}
                onLoadMore={handleLoadMore}
                onSend={handleSend}
                onBack={handleBackToInbox}
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
