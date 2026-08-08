"use client";

import { useRef, useState } from "react";

import {
  FileText,
  ImageIcon,
  LoaderCircle,
  Paperclip,
  Send,
  X,
} from "lucide-react";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;

const MAX_ATTACHMENTS = 5;

const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export default function MessageComposer({ onSend, disabled = false }) {
  const inputRef = useRef(null);

  const [text, setText] = useState("");

  const [attachments, setAttachments] = useState([]);

  const [uploading, setUploading] = useState(false);

  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");

  const handleFiles = async (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    event.target.value = "";

    if (!selectedFiles.length) return;

    if (attachments.length + selectedFiles.length > MAX_ATTACHMENTS) {
      setError(`You can attach up to ${MAX_ATTACHMENTS} files to one message.`);
      return;
    }

    setError("");
    setUploading(true);

    try {
      const uploaded = [];

      for (const file of selectedFiles) {
        validateFile(file);

        const result = await uploadMessageAttachment(file);

        uploaded.push(result);
      }

      setAttachments((current) => [...current, ...uploaded]);
    } catch (uploadError) {
      console.error("Message attachment upload error:", uploadError);

      setError(uploadError?.message || "Unable to upload attachment.");
    } finally {
      setUploading(false);
    }
  };

  const removeAttachment = (index) => {
    setAttachments((current) =>
      current.filter((_, currentIndex) => currentIndex !== index),
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const messageText = text.trim();

    if (!messageText && !attachments.length) {
      return;
    }

    if (sending || uploading || disabled) {
      return;
    }

    setSending(true);
    setError("");

    try {
      await onSend({
        text: messageText,
        attachments,
      });

      setText("");
      setAttachments([]);
    } catch (sendError) {
      console.error("Send message error:", sendError);

      setError(sendError?.message || "Unable to send message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-white/[0.07] bg-[#0B0B0D]/95 p-3 sm:p-4"
    >
      {error && (
        <div className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-xs text-red-300">
          <span>{error}</span>

          <button type="button" onClick={() => setError("")}>
            <X size={14} />
          </button>
        </div>
      )}

      {attachments.length > 0 && (
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {attachments.map((attachment, index) => (
            <AttachmentPreview
              key={`${attachment.url}-${index}`}
              attachment={attachment}
              onRemove={() => removeAttachment(index)}
            />
          ))}
        </div>
      )}

      <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.035] p-2 focus-within:border-[#7C3BFF]/60">
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_TYPES.join(",")}
          onChange={handleFiles}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={
            disabled ||
            sending ||
            uploading ||
            attachments.length >= MAX_ATTACHMENTS
          }
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white/35 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Attach file"
        >
          {uploading ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <Paperclip size={18} />
          )}
        </button>

        <textarea
          rows={1}
          maxLength={2000}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();

              event.currentTarget.form?.requestSubmit();
            }
          }}
          disabled={disabled || sending}
          placeholder="Write a message..."
          className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-1 py-2 text-sm leading-6 text-white outline-none placeholder:text-white/20"
        />

        <button
          type="submit"
          disabled={
            disabled ||
            sending ||
            uploading ||
            (!text.trim() && !attachments.length)
          }
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#7C3BFF] text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/30"
          aria-label="Send message"
        >
          {sending ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Send size={17} />
          )}
        </button>
      </div>

      <p className="mt-2 px-2 text-[10px] text-white/20">
        Enter to send · Shift + Enter for a new line
      </p>
    </form>
  );
}

function validateFile(file) {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error("Upload JPG, PNG, WEBP, PDF, DOC or DOCX files only.");
  }

  const image = file.type.startsWith("image/");

  const maximumSize = image ? MAX_IMAGE_SIZE : MAX_DOCUMENT_SIZE;

  if (file.size > maximumSize) {
    throw new Error(
      image
        ? "Images must not exceed 5 MB."
        : "Documents must not exceed 10 MB.",
    );
  }
}

async function uploadMessageAttachment(file) {
  const image = file.type.startsWith("image/");

  const resourceType = image ? "image" : "raw";

  const formData = new FormData();

  formData.append("file", file);

  formData.append("upload_preset", "demandpoint_uploads");

  formData.append("folder", "demandpoint/messages");

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/drixqvlox/${resourceType}/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  const data = await response.json();

  if (!response.ok || !data.secure_url) {
    throw new Error(data?.error?.message || "Attachment upload failed.");
  }

  return {
    type: image ? "image" : "document",

    url: data.secure_url,

    publicId: data.public_id || "",

    thumbnailUrl: "",

    originalName: file.name,

    mimeType: file.type,

    size: file.size,
  };
}

function AttachmentPreview({ attachment, onRemove }) {
  return (
    <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/[0.035]">
      {attachment.type === "image" ? (
        <img
          src={attachment.url}
          alt={attachment.originalName}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center px-2 text-center">
          <FileText size={20} className="text-[#A98CFF]" />

          <p className="mt-1 w-full truncate text-[9px] text-white/40">
            {attachment.originalName}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={onRemove}
        className="absolute right-1 top-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/80 text-white/70 backdrop-blur transition hover:bg-red-500"
      >
        <X size={12} />
      </button>
    </div>
  );
}
