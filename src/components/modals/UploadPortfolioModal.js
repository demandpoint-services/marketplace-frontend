"use client";

import { FileText, ImageIcon, UploadCloud, Video, X } from "lucide-react";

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
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !uploading) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={onSubmit}
        className="relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#0B0B0D] text-white shadow-[0_40px_120px_rgba(0,0,0,0.75)]"
      >
        {/* Header */}
        <header className="relative shrink-0 border-b border-white/[0.07] px-5 py-5 sm:px-7">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(124,59,255,0.16),transparent_48%)]" />

          <div className="relative flex items-start justify-between gap-5">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 text-[#B59AFF]">
                  <UploadCloud size={17} />
                </div>

                <p className="text-xs font-medium uppercase tracking-[0.15em] text-[#A98CFF]">
                  Portfolio
                </p>
              </div>

              <h2 className="mt-3 text-xl font-semibold sm:text-2xl">
                Add portfolio work
              </h2>

              <p className="mt-1.5 max-w-xl text-sm leading-6 text-white/40">
                Showcase a completed project so clients can understand your
                experience, skills and quality of work.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={uploading}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-white/40 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Close upload modal"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Main content */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid lg:grid-cols-[minmax(0,1.08fr)_minmax(320px,0.92fr)]">
            {/* Preview / file section */}
            <section className="p-5 sm:p-7 lg:border-r lg:border-white/[0.07]">
              <div className="mb-4">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/25">
                  Project media
                </p>

                <p className="mt-1.5 text-sm text-white/35">
                  Add an image, video or document that represents your work.
                </p>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="group w-full cursor-pointer overflow-hidden rounded-2xl border border-dashed border-white/15 bg-black/25 text-left transition hover:border-[#7C3BFF]/50 hover:bg-[#7C3BFF]/[0.04] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {selectedFile ? (
                  <SelectedFilePreview
                    selectedFile={selectedFile}
                    filePreview={filePreview}
                    mediaType={selectedMediaType}
                  />
                ) : (
                  <EmptyUploadState />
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

              <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                <FileSupportItem
                  icon={ImageIcon}
                  title="Images"
                  value="JPG, PNG, WEBP"
                  size="Up to 5 MB"
                />

                <FileSupportItem
                  icon={Video}
                  title="Videos"
                  value="MP4, WEBM, MOV"
                  size="Up to 50 MB"
                />

                <FileSupportItem
                  icon={FileText}
                  title="Documents"
                  value="PDF, DOC, DOCX"
                  size="Up to 10 MB"
                />
              </div>

              {selectedFile && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-white/55 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <UploadCloud size={15} />
                  Choose another file
                </button>
              )}
            </section>

            {/* Project information */}
            <section className="bg-white/[0.018] p-5 sm:p-7">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/25">
                  Project information
                </p>

                <p className="mt-1.5 text-sm text-white/35">
                  Give clients enough context to understand what you completed.
                </p>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label
                      htmlFor="portfolio-title"
                      className="text-sm font-medium text-white/65"
                    >
                      Project title
                    </label>

                    <span className="text-[11px] text-white/25">
                      {form.title.length}/100
                    </span>
                  </div>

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
                    className="h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label
                      htmlFor="portfolio-description"
                      className="text-sm font-medium text-white/65"
                    >
                      Description
                    </label>

                    <span className="text-[11px] text-white/25">
                      {form.description.length}/500
                    </span>
                  </div>

                  <textarea
                    id="portfolio-description"
                    maxLength={500}
                    rows={7}
                    value={form.description}
                    onChange={(event) =>
                      onFormChange((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Describe the project, what you worked on, the result, materials used, or any important details..."
                    disabled={uploading}
                    className="w-full resize-none rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-black/20 p-4">
                  <p className="text-sm font-medium text-white/60">
                    Portfolio tip
                  </p>

                  <p className="mt-1.5 text-xs leading-5 text-white/30">
                    Use clear, high-quality work samples. A descriptive project
                    title and a short explanation can help potential clients
                    better understand your experience.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Footer */}
        <footer className="shrink-0 border-t border-white/[0.07] bg-[#0B0B0D]/95 px-5 py-4 sm:px-7">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={uploading}
              className="h-11 cursor-pointer rounded-xl border border-white/10 bg-white/[0.035] px-5 text-sm font-medium text-white/55 transition hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={uploading || !selectedFile || !form.title.trim()}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#7C3BFF] px-6 text-sm font-semibold text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/40"
            >
              {uploading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                  Adding to portfolio...
                </>
              ) : (
                <>
                  <UploadCloud size={16} />
                  Add to portfolio
                </>
              )}
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}

function SelectedFilePreview({ selectedFile, filePreview, mediaType }) {
  return (
    <div>
      <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden bg-black/30">
        {mediaType === "image" && (
          <img
            src={filePreview}
            alt="Selected portfolio preview"
            className="h-[340px] w-full object-cover"
          />
        )}

        {mediaType === "video" && (
          <video
            src={filePreview}
            controls
            onClick={(event) => event.stopPropagation()}
            className="h-[340px] w-full bg-black object-contain"
          />
        )}

        {mediaType === "document" && (
          <div className="flex min-h-[280px] w-full flex-col items-center justify-center px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 text-[#B59AFF]">
              <FileText size={29} />
            </div>

            <p className="mt-4 max-w-sm truncate font-medium text-white/75">
              {selectedFile.name}
            </p>

            <p className="mt-1.5 text-sm text-white/35">
              {formatFileSize(selectedFile.size)}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-white/[0.07] px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white/65">
            {selectedFile.name}
          </p>

          <p className="mt-0.5 text-[11px] capitalize text-white/25">
            {mediaType || "File"}
          </p>
        </div>

        <span className="shrink-0 text-xs text-white/30">
          {formatFileSize(selectedFile.size)}
        </span>
      </div>
    </div>
  );
}

function EmptyUploadState() {
  return (
    <div className="flex min-h-[340px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 text-[#B59AFF] transition group-hover:scale-105">
        <UploadCloud size={28} />
      </div>

      <p className="mt-5 font-medium text-white/75">Choose a portfolio file</p>

      <p className="mt-2 max-w-xs text-sm leading-6 text-white/35">
        Upload an image, video or document showing a project you've completed.
      </p>

      <span className="mt-5 inline-flex rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white/45">
        Browse files
      </span>
    </div>
  );
}

function FileSupportItem({ icon: Icon, title, value, size }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] text-white/35">
        <Icon size={15} />
      </div>

      <p className="mt-3 text-xs font-medium text-white/55">{title}</p>

      <p className="mt-1 text-[10px] leading-4 text-white/25">{value}</p>

      <p className="mt-0.5 text-[10px] text-white/20">{size}</p>
    </div>
  );
}
