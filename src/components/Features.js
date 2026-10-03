import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  UsersRound,
  WalletCards,
} from "lucide-react";
import Link from "next/link";

export default function Features() {
  return (
    <section className="relative overflow-hidden bg-black py-20 sm:py-24 md:py-32">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[8%] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#6100FF]/10 blur-[140px]" />

        <div className="absolute -right-40 top-[45%] h-[350px] w-[350px] rounded-full bg-[#6100FF]/8 blur-[130px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* ===================================================== */}
        {/* HEADING */}
        {/* ===================================================== */}
        <div className="mx-auto mb-14 max-w-3xl text-center sm:mb-16 md:mb-20">
          <div className="mb-4 inline-flex items-center gap-2 px-4 py-2">
            <span className="h-1.5 w-1.5" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/50 sm:text-xs">
              Platform Features
            </span>
          </div>

          <h2
            className="
              text-[2rem]
              font-semibold
              leading-[1.08]
              tracking-[-0.04em]
              text-white
              sm:text-4xl
              md:text-5xl
            "
          >
            Everything you need,
            <span className="block text-white/50">built into one ecosystem.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/50 sm:text-base md:text-lg">
            Hire professionals, discover products, book spaces and transact confidently through one
            connected marketplace.
          </p>
        </div>

        {/* ===================================================== */}
        {/* MAIN FEATURE GRID */}
        {/* ===================================================== */}
        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2">
          {/* ================================================= */}
          {/* SERVICES */}
          {/* ================================================= */}
          <article
            className="
              relative
              overflow-hidden
              rounded-[24px]
              border
              border-white/[0.09]
              bg-white/[0.025]
              p-5
              sm:rounded-[28px]
              sm:p-7
              md:p-8
            "
          >
            {/* card glow */}
            <div className="pointer-events-none absolute -left-20 top-20 h-56 w-56 rounded-full bg-[#6100FF]/12 blur-[90px]" />

            <div className="relative">
              <p className="mb-7 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9571FF] sm:text-xs">
                Services Marketplace
              </p>

              <h3 className="max-w-md text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
                Find the right professional for any job
              </h3>

              <p className="mt-4 max-w-lg text-sm leading-7 text-white/50">
                Discover skilled professionals for repairs, beauty, installations, maintenance,
                construction and everyday services.
              </p>

              {/* Visual */}
              <div className="relative mt-8 h-[230px] overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#080808] sm:h-[260px]">
                {/* grid */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:32px_32px]" />

                {/* Search bar */}
                <div className="absolute left-4 right-4 top-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 backdrop-blur-xl sm:left-6 sm:right-6 sm:top-6">
                  <Search size={15} className="text-white/40" />

                  <span className="text-[11px] text-white/40 sm:text-xs">
                    Search plumbers, designers, electricians...
                  </span>
                </div>

                {/* Professional card */}
                <div className="absolute bottom-5 left-4 right-10 rounded-2xl border border-white/10 bg-[#111]/90 p-4 shadow-2xl backdrop-blur-xl sm:bottom-6 sm:left-7 sm:right-16">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#6100FF]/15">
                      <UsersRound size={18} className="text-[#A98CFF]" />

                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#111] bg-emerald-400" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-24 rounded-full bg-white/15" />

                        <CheckCircle2 size={13} className="text-[#8B63FF]" />
                      </div>

                      <div className="mt-2 h-2 w-16 rounded-full bg-white/[0.07]" />
                    </div>

                    <div className="flex items-center gap-1 text-[10px] text-white/70">
                      <Star size={12} fill="currentColor" className="text-amber-300" />
                      4.9
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[10px] text-white/35 sm:text-xs">
                      <MapPin size={12} />
                      Nearby
                    </span>

                    <span className="rounded-full bg-[#6100FF] px-3 py-1.5 text-[10px] font-medium text-white">
                      View profile
                    </span>
                  </div>
                </div>
              </div>

              {/* footer link */}
              <Link
                href="/services"
                className="
    group
    mt-6
    inline-flex
    items-center
    gap-2
    text-sm
    font-medium
    text-white/60
    transition-colors
    duration-200
    hover:text-white
  "
              >
                Explore services
                <ArrowRight
                  size={15}
                  className="
      transition-transform
      duration-200
      ease-out
      group-hover:translate-x-1
    "
                />
              </Link>
            </div>
          </article>

          {/* ================================================= */}
          {/* PRODUCTS */}
          {/* ================================================= */}
          <article
            className="
              relative
              overflow-hidden
              rounded-[24px]
              border
              border-white/[0.09]
              bg-white/[0.025]
              p-5
              sm:rounded-[28px]
              sm:p-7
              md:p-8
            "
          >
            <div className="pointer-events-none absolute -right-20 top-24 h-56 w-56 rounded-full bg-[#6100FF]/12 blur-[90px]" />

            <div className="relative">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9571FF] sm:text-xs">
                Product Marketplace
              </p>

              <h3 className="max-w-md text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
                Shop products from trusted vendors
              </h3>

              <p className="mt-4 max-w-lg text-sm leading-7 text-white/50">
                Discover fashion, furniture, crafts, accessories and everyday products from verified
                sellers across the marketplace.
              </p>

              {/* Visual */}
              <div className="relative mt-8 h-[230px] overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#080808] sm:h-[260px]">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:32px_32px]" />

                {/* products */}
                <div className="absolute left-4 top-7 h-[145px] w-[105px] rotate-[-4deg] rounded-2xl border border-white/10 bg-white/[0.04] p-2 sm:left-7 sm:w-[120px]">
                  <div className="h-[85px] rounded-xl bg-gradient-to-br from-white/10 to-white/[0.02]" />

                  <div className="mt-3 h-2 w-16 rounded-full bg-white/10" />

                  <div className="mt-2 h-2 w-10 rounded-full bg-white/[0.06]" />
                </div>

                <div className="absolute left-[115px] top-11 h-[150px] w-[110px] rotate-[3deg] rounded-2xl border border-white/10 bg-[#121212] p-2 shadow-2xl sm:left-[145px] sm:w-[125px]">
                  <div className="h-[90px] rounded-xl bg-[#6100FF]/10" />

                  <div className="mt-3 h-2 w-20 rounded-full bg-white/10" />

                  <div className="mt-2 h-2 w-12 rounded-full bg-white/[0.06]" />
                </div>

                {/* cart */}
                <div className="absolute bottom-5 right-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/75 px-4 py-3 shadow-2xl backdrop-blur-xl sm:right-6">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6100FF]">
                    <ShoppingBag size={15} />
                  </div>

                  <div>
                    <p className="text-[10px] text-white/35">Marketplace</p>

                    <p className="text-xs font-medium text-white">Shop securely</p>
                  </div>
                </div>
              </div>

              <Link
                href="/marketplace"
                className="
    group
    mt-6
    inline-flex
    items-center
    gap-2
    text-sm
    font-medium
    text-white/60
    transition-colors
    duration-200
    hover:text-white
  "
              >
                Browse products
                <ArrowRight
                  size={15}
                  className="
      transition-transform
      duration-200
      ease-out
      group-hover:translate-x-1
    "
                />
              </Link>
            </div>
          </article>
        </div>

        {/* ===================================================== */}
        {/* SPACES + TRUST */}
        {/* ===================================================== */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:mt-5 md:gap-5 lg:grid-cols-[0.75fr_1.25fr]">
          {/* Spaces */}
          <article className="relative overflow-hidden rounded-[24px] border border-white/[0.09] bg-white/[0.025] p-5 sm:rounded-[28px] sm:p-7 md:p-8">
            <div className="relative">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9571FF] sm:text-xs">
                Spaces
              </p>

              <h3 className="text-2xl font-semibold tracking-[-0.025em] text-white sm:text-3xl">
                Find spaces that fit the moment
              </h3>

              <p className="mt-4 text-sm leading-7 text-white/50">
                Book event centres, workspaces and flexible venues directly from trusted providers.
              </p>

              <div className="mt-8 space-y-3">
                {["Event centres", "Workspaces", "Studios & venues"].map((item) => (
                  <div
                    key={item}
                    className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-3.5"
                  >
                    <span className="text-xs text-white/65 sm:text-sm">{item}</span>

                    <ArrowRight size={14} className="text-white/35" />
                  </div>
                ))}
              </div>
            </div>
          </article>

          {/* Trust ecosystem */}
          <article
            className="
              relative
              overflow-hidden
              rounded-[24px]
              border
              border-white/[0.09]
              bg-white/[0.025]
              p-5
              sm:rounded-[28px]
              sm:p-7
              md:p-8
            "
          >
            {/* subtle grid */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.018)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.018)_1px,transparent_1px)] bg-[size:38px_38px]" />

            <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full bg-[#6100FF]/10 blur-[100px]" />

            <div className="relative">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9571FF] sm:text-xs">
                Trusted Ecosystem
              </p>

              <h3 className="max-w-xl text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
                Built around trust from discovery to payment
              </h3>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/50">
                Reviews, secure payments, verification and intelligent marketplace tools help make
                every interaction more reliable.
              </p>

              {/* trust features */}
              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/30 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300">
                    <ShieldCheck size={16} />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-white">Verified providers</p>

                    <p className="mt-1 text-[10px] text-white/35">Greater confidence</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/30 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#6100FF]/10 text-[#A98CFF]">
                    <WalletCards size={16} />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-white">Secure payments</p>

                    <p className="mt-1 text-[10px] text-white/35">Protected checkout</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/30 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-300">
                    <Star size={16} />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-white">Reviews & ratings</p>

                    <p className="mt-1 text-[10px] text-white/35">Community trust</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/30 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-300">
                    <Search size={16} />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-white">Smart discovery</p>

                    <p className="mt-1 text-[10px] text-white/35">Find what matters</p>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
