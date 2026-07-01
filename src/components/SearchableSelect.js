"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, Check } from "lucide-react";

export default function SearchableSelect({
  label,
  placeholder = "Select...",
  options = [],
  value,
  onChange,
}) {
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        setSearch("");
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const filtered = useMemo(() => {
    return options.filter((item) =>
      item.toLowerCase().includes(search.toLowerCase()),
    );
  }, [options, search]);

  return (
    <div className="relative" ref={wrapperRef}>
      {label && (
        <label className="block mb-2 text-sm text-white/70">{label}</label>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full rounded-xl border border-white/10 bg-black px-4 py-3 flex items-center justify-between hover:border-[#7C3BFF] transition"
      >
        <span className={value ? "text-white" : "text-white/40"}>
          {value || placeholder}
        </span>

        <ChevronDown
          size={18}
          className={`transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-2 z-50 rounded-2xl border border-white/10 bg-zinc-900 backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className="relative p-3 border-b border-white/10">
            <Search
              size={18}
              className="absolute left-6 top-1/2 -translate-y-1/2 text-white/40"
            />

            <input
              ref={inputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full rounded-xl bg-black border border-white/10 py-2 pl-10 pr-3 outline-none focus:border-[#7C3BFF]"
            />
          </div>

          <div className="max-h-64 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-4 text-center text-white/40 text-sm">
                No results found.
              </div>
            ) : (
              filtered.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    onChange(item);
                    setOpen(false);
                    setSearch("");
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-white/5 transition"
                >
                  <span>{item}</span>

                  {value === item && (
                    <Check size={18} className="text-[#7C3BFF]" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
