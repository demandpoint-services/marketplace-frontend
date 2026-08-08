"use client";

import { CheckCheck, Download, FileText } from "lucide-react";

export default function MessageBubble({ message, currentUser }) {
  const own =
    String(message?.sender?._id || message?.sender) ===
    String(currentUser?._id);

  const attachments = Array.isArray(message?.attachments)
    ? message.attachments
    : [];

  return (
    <div className={`flex ${own ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] sm:max-w-[72%] ${
          own ? "items-end" : "items-start"
        }`}
      >
        {attachments.length > 0 && (
          <div
            className={`mb-1.5 overflow-hidden rounded-2xl ${
              own ? "rounded-br-md" : "rounded-bl-md"
            }`}
          >
            <MessageAttachments attachments={attachments} />
          </div>
        )}

        {message.text && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm leading-6 ${
              own
                ? "rounded-br-md bg-[#7C3BFF] text-white"
                : "rounded-bl-md border border-white/[0.07] bg-white/[0.055] text-white/75"
            }`}
          >
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
          </div>
        )}

        <div
          className={`mt-1.5 flex items-center gap-1.5 px-1 text-[10px] text-white/20 ${
            own ? "justify-end" : "justify-start"
          }`}
        >
          <span>{formatMessageTime(message.createdAt)}</span>

          {own && (
            <CheckCheck
              size={12}
              className={message.read ? "text-[#B59AFF]" : "text-white/20"}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function MessageAttachments({ attachments }) {
  const images = attachments.filter(
    (attachment) => attachment.type === "image",
  );

  const files = attachments.filter((attachment) => attachment.type !== "image");

  return (
    <div className="space-y-1.5">
      {images.length > 0 && (
        <div className={`grid gap-1 ${images.length > 1 ? "grid-cols-2" : ""}`}>
          {images.map((attachment, index) => (
            <a
              key={attachment.publicId || `${attachment.url}-${index}`}
              href={attachment.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block overflow-hidden rounded-xl bg-black/30"
            >
              <img
                src={attachment.url}
                alt={attachment.originalName || "Message attachment"}
                className="max-h-72 w-full object-cover"
              />
            </a>
          ))}
        </div>
      )}

      {files.map((attachment, index) => (
        <a
          key={attachment.publicId || `${attachment.url}-${index}`}
          href={attachment.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-w-56 items-center gap-3 rounded-xl border border-white/10 bg-black/25 p-3 transition hover:bg-white/[0.05]"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-[#B59AFF]">
            <FileText size={18} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-white/70">
              {attachment.originalName || "Attachment"}
            </p>

            <p className="mt-1 text-[10px] text-white/25">
              {formatFileSize(attachment.size)}
            </p>
          </div>

          <Download size={14} className="shrink-0 text-white/30" />
        </a>
      ))}
    </div>
  );
}

function formatMessageTime(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatFileSize(bytes) {
  const size = Number(bytes) || 0;

  if (!size) return "";

  if (size < 1024 * 1024) {
    return `${Math.ceil(size / 1024)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}
