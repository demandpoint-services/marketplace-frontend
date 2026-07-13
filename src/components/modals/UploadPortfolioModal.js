"use client";

import { FileText, UploadCloud, X } from "lucide-react";
import {
  formatFileSize,
  getMediaType,
} from "@/app/artisan/dashboard/dashboardConfig";

export default function UploadPortfolioModal({
  open,
  fileInputRef,
  selectedFile,
  filePreview,
  form,
  uploading,
  acceptedFileTypes,
  onFileSelect,
  onFormChange,
  onClose,
  onSubmit,
}) {
  if (!open) return null;

  const selectedMediaType = selectedFile ? getMediaType(selectedFile) : null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md">
      <form
        onSubmit={onSubmit}
        className="my-8 w-full max-w-xl rounded-3xl border border-white/10 bg-[#101010] p-5 text-white shadow-2xl sm:p-7"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Add portfolio work</h2>

            <p className="mt-2 text-sm leading-6 text-white/45">
              Upload a completed project that helps clients understand your
              experience and skills.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={uploading}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/5 text-white/50 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close upload modal"
          >
            <X size={19} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full cursor-pointer overflow-hidden rounded-2xl border border-dashed border-white/15 bg-white/[0.025] text-left transition hover:border-[#7C3BFF]/50 hover:bg-[#7C3BFF]/5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {selectedFile ? (
            <div>
              {selectedMediaType === "image" && (
                <img
                  src={filePreview}
                  alt="Selected portfolio preview"
                  className="h-64 w-full object-cover"
                />
              )}

              {selectedMediaType === "video" && (
                <video
                  src={filePreview}
                  controls
                  onClick={(event) => event.stopPropagation()}
                  className="h-64 w-full bg-black object-contain"
                />
              )}

              {selectedMediaType === "document" && (
                <div className="flex min-h-48 flex-col items-center justify-center gap-3 px-6 text-center">
                  <FileText size={42} className="text-[#A98CFF]" />

                  <p className="max-w-full truncate font-medium">
                    {selectedFile.name}
                  </p>

                  <p className="text-sm text-white/40">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-3 text-sm">
                <span className="min-w-0 truncate text-white/55">
                  {selectedFile.name}
                </span>

                <span className="shrink-0 text-white/35">
                  {formatFileSize(selectedFile.size)}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7C3BFF]/15 text-[#A98CFF]">
                <UploadCloud size={27} />
              </div>

              <p className="font-medium">Choose a portfolio file</p>

              <p className="mt-2 max-w-sm text-sm leading-6 text-white/40">
                Images up to 5 MB, documents up to 10 MB, and videos up to 50
                MB.
              </p>
            </div>
          )}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedFileTypes.join(",")}
          onChange={onFileSelect}
          disabled={uploading}
          className="hidden"
        />

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="portfolio-title"
              className="mb-2 block text-sm text-white/70"
            >
              Project title
            </label>

            <input
              id="portfolio-title"
              type="text"
              maxLength={100}
              value={form.title}
              onChange={(event) =>
                onFormChange((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              placeholder="e.g. Residential electrical installation"
              disabled={uploading}
              className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 px-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="portfolio-description"
                className="text-sm text-white/70"
              >
                Description
              </label>

              <span className="text-xs text-white/30">
                {form.description.length}/500
              </span>
            </div>

            <textarea
              id="portfolio-description"
              maxLength={500}
              value={form.description}
              onChange={(event) =>
                onFormChange((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              placeholder="Briefly describe the work completed..."
              disabled={uploading}
              className="h-28 w-full resize-none rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            disabled={uploading}
            className="h-14 flex-1 cursor-pointer rounded-2xl border border-white/10 bg-white/5 font-medium text-white/60 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={uploading || !selectedFile || !form.title.trim()}
            className="flex h-14 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] font-semibold text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/50"
          >
            {uploading ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                Uploading...
              </>
            ) : (
              <>
                <UploadCloud size={18} />
                Add to portfolio
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
