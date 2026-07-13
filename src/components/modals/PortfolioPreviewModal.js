"use client";

import { FileText, X } from "lucide-react";

export default function PortfolioPreviewModal({ item, onClose }) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md">
      <div className="my-8 w-full max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-[#101010] text-white shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate font-semibold">{item.title}</h2>

            <p className="mt-1 text-xs capitalize text-white/40">
              {item.mediaType}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/5 text-white/45 transition hover:bg-white/10 hover:text-white"
            aria-label="Close portfolio preview"
          >
            <X size={18} />
          </button>
        </div>

        {item.mediaType === "image" && (
          <img
            src={item.url}
            alt={item.title}
            className="max-h-[65vh] w-full bg-black object-contain"
          />
        )}

        {item.mediaType === "video" && (
          <video
            src={item.url}
            controls
            autoPlay={false}
            className="max-h-[65vh] w-full bg-black object-contain"
          />
        )}

        {item.mediaType === "document" && (
          <div className="flex min-h-72 flex-col items-center justify-center gap-4 p-8 text-center">
            <FileText size={52} className="text-[#A98CFF]" />

            <p className="max-w-lg break-words font-medium">
              {item.originalName || item.title}
            </p>

            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/90"
            >
              Open document
            </a>
          </div>
        )}

        {item.description && (
          <div className="border-t border-white/10 p-5">
            <p className="text-sm leading-6 text-white/55">
              {item.description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
