import { FileText, Play, Trash2, Video } from "lucide-react";

export default function PortfolioCard({
  item,
  onOpen,
  onDelete,
  deleting,
  showActions = false,
}) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035]">
      <button
        type="button"
        onClick={onOpen}
        className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-zinc-950"
      >
        {item.mediaType === "image" && (
          <img
            src={item.url}
            alt={item.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        )}

        {item.mediaType === "video" && (
          <>
            {item.thumbnailUrl ? (
              <img
                src={item.thumbnailUrl}
                alt={item.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#7C3BFF]/20 to-black">
                <Video size={38} className="text-white/50" />
              </div>
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/20">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/60">
                <Play size={20} fill="currentColor" />
              </span>
            </span>
          </>
        )}

        {item.mediaType === "document" && (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#7C3BFF]/15 to-black px-5 text-center">
            <FileText size={38} className="text-[#A98CFF]" />
            <span className="line-clamp-2 text-sm text-white/60">
              {item.originalName || item.title}
            </span>
          </div>
        )}
      </button>

      <div className="p-4">
        <h3 className="truncate font-medium">{item.title}</h3>
        {item.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-5 text-white/40">
            {item.description}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-xs capitalize text-white/30">
            {item.mediaType}
          </span>

          {showActions && (
            <button
              type="button"
              onClick={onDelete}
              disabled={deleting}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-red-500/15 bg-red-500/[0.07] text-red-300"
            >
              {deleting ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-300/20 border-t-red-300" />
              ) : (
                <Trash2 size={16} />
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
