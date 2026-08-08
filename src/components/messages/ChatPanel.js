"use client";

import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  LoaderCircle,
  MapPin,
  MessageCircle,
} from "lucide-react";

import MessageBubble from "./MessageBubble";
import MessageComposer from "./MessageComposer";

import { getOtherParticipant } from "./ConversationList";

export default function ChatPanel({
  conversation,
  messages,
  currentUser,
  loading,
  loadingMore,
  hasMore,
  onLoadMore,
  onSend,
  onBack,
}) {
  if (!conversation) {
    return (
      <section className="hidden h-full min-h-0 flex-1 items-center justify-center lg:flex">
        <div className="max-w-sm px-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 text-[#B59AFF]">
            <MessageCircle size={27} />
          </div>

          <h2 className="mt-5 text-xl font-semibold">Select a conversation</h2>

          <p className="mt-2 text-sm leading-6 text-white/35">
            Choose a booking conversation from your inbox to start messaging.
          </p>
        </div>
      </section>
    );
  }

  const participant = getOtherParticipant(conversation, currentUser);

  const participantImage = getProfileImage(participant);

  return (
    <section className="flex h-full min-h-0 flex-1 flex-col bg-[#09090B]">
      <header className="shrink-0 border-b border-white/[0.07] bg-[#0B0B0D]/95 px-4 py-4 backdrop-blur sm:px-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/[0.07] text-white/45 transition hover:bg-white/[0.05] hover:text-white lg:hidden"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.05]">
            {participantImage ? (
              <img
                src={participantImage}
                alt={participant?.name || "User"}
                className="h-full w-full object-cover"
              />
            ) : (
              <MessageCircle size={19} className="text-white/30" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {participant?.name || "DemandPoint user"}
            </p>

            {conversation.booking?.service && (
              <p className="mt-0.5 truncate text-xs text-white/30">
                {conversation.booking.service}
              </p>
            )}
          </div>

          {conversation.booking?.status && (
            <span className="hidden rounded-full border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 px-3 py-1 text-[10px] capitalize text-[#B59AFF] sm:inline-flex">
              {formatBookingStatus(conversation.booking.status)}
            </span>
          )}
        </div>

        {conversation.booking && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/[0.05] pt-3 text-[11px] text-white/25">
            <span className="flex items-center gap-1.5">
              <BriefcaseBusiness size={12} />
              Booking conversation
            </span>

            {conversation.booking.date && (
              <span className="flex items-center gap-1.5">
                <CalendarDays size={12} />
                {formatBookingDate(conversation.booking.date)}
              </span>
            )}
          </div>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-end px-4 py-5 sm:px-6">
          {hasMore && (
            <div className="mb-6 text-center">
              <button
                type="button"
                onClick={onLoadMore}
                disabled={loadingMore}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs text-white/45 transition hover:bg-white/[0.07] hover:text-white disabled:opacity-50"
              >
                {loadingMore && (
                  <LoaderCircle size={13} className="animate-spin" />
                )}
                Load earlier messages
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex flex-1 items-center justify-center">
              <LoaderCircle size={28} className="animate-spin text-[#A98CFF]" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-16 text-center">
              <div>
                <MessageCircle size={30} className="mx-auto text-white/15" />

                <p className="mt-4 font-medium text-white/60">
                  Start the conversation
                </p>

                <p className="mt-2 text-sm text-white/30">
                  Send a message about this booking.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((message) => (
                <MessageBubble
                  key={message._id}
                  message={message}
                  currentUser={currentUser}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <MessageComposer
        onSend={onSend}
        disabled={conversation.status === "closed"}
      />
    </section>
  );
}

function getProfileImage(user) {
  const image = user?.profileImage;

  if (typeof image === "string") {
    return image;
  }

  return image?.url || image?.secure_url || image?.secureUrl || "";
}

function formatBookingStatus(status) {
  return String(status || "")
    .replaceAll("_", " ")
    .replaceAll("-", " ");
}

function formatBookingDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
