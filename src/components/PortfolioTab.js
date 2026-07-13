import { Plus, UploadCloud } from "lucide-react";
import PortfolioCard from "./PortfolioCard";

export default function PortfolioTab({
  portfolio,
  maxItems,
  onUpload,
  onOpen,
  onDelete,
  deletingItemId,
}) {
  return (
    <section>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Portfolio</h2>
          <p className="mt-2 text-sm text-white/45">
            Showcase images, videos, and documents from completed work.
          </p>
        </div>
        <div className="text-sm text-white/35">
          {portfolio.length}/{maxItems} items
        </div>
      </div>

      {portfolio.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
          <UploadCloud className="mx-auto text-white/25" size={34} />
          <p className="mt-4 font-medium">Show clients what you can do</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/40">
            Upload photos, videos, or project documents from previous work.
          </p>
          <button
            type="button"
            onClick={onUpload}
            className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#7C3BFF] px-4 text-sm font-semibold"
          >
            <Plus size={17} />
            Add your first project
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {portfolio.map((item) => (
            <PortfolioCard
              key={item._id}
              item={item}
              deleting={deletingItemId === item._id}
              onOpen={() => onOpen(item)}
              onDelete={() => onDelete(item._id)}
              showActions
            />
          ))}
        </div>
      )}
    </section>
  );
}
