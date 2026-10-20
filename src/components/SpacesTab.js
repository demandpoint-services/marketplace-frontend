"use client";

import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, Clock3, Plus, Settings2 } from "lucide-react";

export default function SpacesTab() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#A98CFF]">Demand Point Spaces</p>

        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Space management</h2>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/45">
          List your meeting rooms, event venues, workspaces, studios, and other spaces. Manage
          availability and reservations from one place.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Link
          href="/spaces/dashboard"
          className="group flex flex-col justify-between rounded-[26px] border border-white/10 bg-[#101014] p-6 transition hover:border-[#7C3BFF]/40 hover:bg-[#15121F]"
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/10">
              <Building2 size={23} className="text-[#A98CFF]" />
            </div>

            <h3 className="mt-6 text-xl font-semibold">Manage your spaces</h3>

            <p className="mt-3 text-sm leading-6 text-white/45">
              View your existing listings, update pricing, manage schedules, block unavailable
              dates, and maintain your spaces.
            </p>
          </div>

          <div className="mt-8 flex items-center justify-between text-sm font-medium text-[#B69CFF]">
            Open space dashboard
            <ArrowRight size={18} className="transition group-hover:translate-x-1" />
          </div>
        </Link>

        <Link
          href="/spaces/new"
          className="group flex flex-col justify-between rounded-[26px] border border-[#7C3BFF]/30 bg-[linear-gradient(145deg,rgba(97,0,255,.20),rgba(20,15,35,.65))] p-6 transition hover:border-[#9D77FF]/60"
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6100FF]">
              <Plus size={24} className="text-white" />
            </div>

            <h3 className="mt-6 text-xl font-semibold">List a new space</h3>

            <p className="mt-3 text-sm leading-6 text-white/50">
              Add your space details, location, pricing, amenities, and photos to create a new
              listing.
            </p>
          </div>

          <div className="mt-8 flex items-center justify-between text-sm font-semibold text-[#C5B4FF]">
            Create a listing
            <ArrowRight size={18} className="transition group-hover:translate-x-1" />
          </div>
        </Link>
      </div>

      <div className="rounded-[26px] border border-white/10 bg-white/[.025] p-6">
        <h3 className="text-base font-semibold">Everything you need to manage your spaces</h3>

        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          <Feature
            icon={Settings2}
            title="Listing management"
            description="Update descriptions, amenities, photos, and pricing."
          />

          <Feature
            icon={Clock3}
            title="Availability"
            description="Set opening hours and block unavailable periods."
          />

          <Feature
            icon={CalendarDays}
            title="Reservations"
            description="Keep track of customer bookings and schedules."
          />
        </div>
      </div>
    </div>
  );
}

function Feature({ icon: Icon, title, description }) {
  return (
    <div>
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[.04]">
        <Icon size={18} className="text-[#A98CFF]" />
      </div>

      <h4 className="text-sm font-semibold">{title}</h4>

      <p className="mt-2 text-xs leading-6 text-white/40">{description}</p>
    </div>
  );
}
