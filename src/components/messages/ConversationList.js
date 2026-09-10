"use client";

import { BriefcaseBusiness, Inbox, MessageCircle, Search, X } from "lucide-react";

export default function ConversationList({
  conversations,
  selectedConversationId,
  currentUser,
  search,
  onSearchChange,
  onSelect,
  loading = false,
}) {
  const keyword = search.trim().toLowerCase();

  const filteredConversations = conversations.filter((conversation) => {
    const participant = getOtherParticipant(conversation, currentUser);

    const searchable = [
      participant?.name,
      conversation?.booking?.service,
      conversation?.lastMessage?.text,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return !keyword || searchable.includes(keyword);
  });

  return (
    <aside className="flex h-full min-h-0 flex-col bg-white/[0.018] lg:border-r lg:border-white/[0.07]">
      <header className="shrink-0 border-b border-white/[0.07] px-4 pb-4 pt-4 sm:p-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-[#A98CFF] sm:text-xs">
              Inbox
            </p>

            <h2 className="mt-1 text-lg font-semibold sm:text-xl">Messages</h2>
          </div>

          {filteredConversations.length > 0 && (
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-white/35">
              {filteredConversations.length}
            </span>
          )}
        </div>

        <div className="relative mt-4">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25"
          />

          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            type="search"
            placeholder="Search conversations"
            className="h-11 w-full rounded-xl border border-white/10 bg-black/30 pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
          />

          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-white/30 transition hover:bg-white/5 hover:text-white"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <ConversationListLoading />
        ) : filteredConversations.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
            <Inbox size={32} className="text-white/15" />

            <p className="mt-4 font-medium text-white/65">
              {keyword ? "No matching conversations" : "No conversations yet"}
            </p>

            <p className="mt-2 max-w-xs text-sm leading-6 text-white/30">
              {keyword
                ? "Try another name, service or message."
                : "Your conversations will appear here when you message someone about a booking."}
            </p>
          </div>
        ) : (
          <div>
            {filteredConversations.map((conversation) => (
              <ConversationItem
                key={conversation._id}
                conversation={conversation}
                selected={selectedConversationId === conversation._id}
                currentUser={currentUser}
                onClick={() => onSelect(conversation)}
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

function ConversationItem({ conversation, selected, currentUser, onClick }) {
  const participant = getOtherParticipant(conversation, currentUser);

  const unreadCount = getConversationUnreadCount(conversation, currentUser);

  const image = getProfileImage(participant);

  const lastMessageText =
    conversation?.lastMessage?.text ||
    getAttachmentSummary(conversation?.lastMessage?.attachments) ||
    "Start the conversation";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex w-full cursor-pointer gap-3 border-b border-white/[0.055] px-4 py-3.5 text-left transition sm:p-5 ${
        selected ? "bg-[#7C3BFF]/10" : "hover:bg-white/[0.035]"
      }`}
    >
      {selected && <span className="absolute inset-y-3 left-0 w-1 rounded-r-full bg-[#7C3BFF]" />}

      <div className="relative h-11 w-11 shrink-0 sm:h-12 sm:w-12">
        <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] sm:h-12 sm:w-12">
          {image ? (
            <img
              src={image}
              alt={participant?.name || "User"}
              className="h-full w-full object-cover"
            />
          ) : (
            <MessageCircle size={20} className="text-white/30" />
          )}
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p
            className={`min-w-0 truncate text-sm ${
              unreadCount ? "font-semibold text-white" : "font-medium text-white/70"
            }`}
          >
            {participant?.name || "DemandPoint user"}
          </p>

          <span className="shrink-0 text-[10px] text-white/20">
            {formatConversationTime(conversation.lastMessageAt || conversation.updatedAt)}
          </span>
        </div>

        {conversation?.booking?.service && (
          <div className="mt-1 flex items-center gap-1.5 text-[10px] text-[#A98CFF]/65 sm:text-[11px]">
            <BriefcaseBusiness size={11} />

            <span className="truncate">{conversation.booking.service}</span>
          </div>
        )}

        <div className="mt-1.5 flex min-w-0 items-center gap-2">
          {" "}
          <p
            className={`min-w-0 flex-1 truncate text-xs ${
              unreadCount ? "text-white/60" : "text-white/30"
            }`}
          >
            {isOwnMessage(conversation?.lastMessage, currentUser) ? "You: " : ""}
            {lastMessageText}
          </p>
          {unreadCount > 0 && (
            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#7C3BFF] px-1.5 text-[10px] font-semibold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

function ConversationListLoading() {
  return (
    <div>
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="flex animate-pulse gap-3 border-b border-white/[0.055] p-5">
          <div className="h-12 w-12 shrink-0 rounded-2xl bg-white/[0.07]" />

          <div className="flex-1">
            <div className="h-4 w-32 rounded bg-white/[0.07]" />
            <div className="mt-2 h-3 w-24 rounded bg-white/[0.04]" />
            <div className="mt-3 h-3 w-full rounded bg-white/[0.04]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function getOtherParticipant(conversation, currentUser) {
  if (!conversation || !currentUser) {
    return null;
  }

  if (String(conversation.client?._id) === String(currentUser._id)) {
    return conversation.artisan;
  }

  return conversation.client;
}

export function getConversationUnreadCount(conversation, currentUser) {
  if (!conversation || !currentUser) return 0;

  if (String(conversation.client?._id) === String(currentUser._id)) {
    return Number(conversation.clientUnreadCount || 0);
  }

  return Number(conversation.artisanUnreadCount || 0);
}

function isOwnMessage(message, user) {
  if (!message || !user) return false;

  const senderId = message.sender?._id || message.sender;

  return String(senderId) === String(user._id);
}

function getAttachmentSummary(attachments) {
  if (!Array.isArray(attachments)) return "";

  if (attachments.length === 1) {
    return "Sent an attachment";
  }

  if (attachments.length > 1) {
    return `Sent ${attachments.length} attachments`;
  }

  return "";
}

function getProfileImage(user) {
  const image = user?.profileImage;

  if (typeof image === "string") {
    return image;
  }

  return image?.url || image?.secure_url || image?.secureUrl || "";
}

function formatConversationTime(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const now = new Date();

  const sameDay = date.toDateString() === now.toDateString();

  if (sameDay) {
    return date.toLocaleTimeString("en-NG", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }

  const difference = now.getTime() - date.getTime();

  if (difference < 7 * 24 * 60 * 60 * 1000) {
    return date.toLocaleDateString("en-NG", {
      weekday: "short",
    });
  }

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
  });
}
