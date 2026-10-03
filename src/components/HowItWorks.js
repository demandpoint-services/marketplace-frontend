import { ArrowDown, CheckCircle2, CreditCard, Search, UsersRound } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Discover",
    description: "Explore professionals, products and spaces across the Demand Point marketplace.",
    icon: Search,
  },
  {
    number: "02",
    title: "Connect",
    description: "Compare options, view profiles and listings, then start a booking or purchase.",
    icon: UsersRound,
  },
  {
    number: "03",
    title: "Pay",
    description: "Complete your payment securely through the platform when you're ready.",
    icon: CreditCard,
  },
  {
    number: "04",
    title: "Complete",
    description: "Complete the transaction and share your experience through reviews and ratings.",
    icon: CheckCircle2,
  },
];

export default function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-black py-20 sm:py-24 md:py-32">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-1/3 h-[400px] w-[400px] rounded-full bg-[#6100FF]/8 blur-[140px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-6">
        {/* Heading */}
        <div className="mx-auto mb-14 max-w-3xl text-center sm:mb-16 md:mb-20">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#8B63FF] sm:text-xs">
            How It Works
          </p>

          <h2 className="text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-4xl md:text-5xl">
            From discovery
            <span className="block text-white/45">to done.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/50 sm:text-base">
            Find what you need, connect with the right provider and complete everything through one
            marketplace.
          </p>
        </div>

        {/* ===================================================== */}
        {/* DESKTOP */}
        {/* ===================================================== */}
        <div className="relative hidden md:block">
          {/* Connecting line */}
          <div className="absolute left-[12.5%] right-[12.5%] top-[35px] h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

          <div className="grid grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="relative px-5 text-center lg:px-8">
                  {/* Icon */}
                  <div
                    className="
                      relative
                      z-10
                      mx-auto
                      flex
                      h-[70px]
                      w-[70px]
                      items-center
                      justify-center
                      rounded-2xl
                      border
                      border-white/10
                      bg-[#080808]
                    "
                  >
                    <Icon size={22} className="text-[#9C75FF]" />

                    <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full border border-[#6100FF]/30 bg-[#16072F] px-1.5 text-[9px] font-semibold text-[#A98CFF]">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-7 text-lg font-semibold text-white">{step.title}</h3>

                  <p className="mx-auto mt-3 max-w-[230px] text-sm leading-6 text-white/45">
                    {step.description}
                  </p>

                  {index < steps.length - 1 && <span className="sr-only">Next step</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* ===================================================== */}
        {/* MOBILE */}
        {/* ===================================================== */}
        <div className="relative mx-auto max-w-md md:hidden">
          {/* Vertical line */}
          <div className="absolute bottom-10 left-[23px] top-6 w-px bg-gradient-to-b from-[#6100FF]/50 via-white/10 to-transparent" />

          <div className="space-y-3">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="relative flex gap-5">
                  {/* Timeline */}
                  <div className="relative z-10 shrink-0 pt-1">
                    <div className="flex h-[47px] w-[47px] items-center justify-center rounded-2xl border border-white/10 bg-[#090909]">
                      <Icon size={18} className="text-[#9C75FF]" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1 pb-8">
                    <span className="text-[10px] font-semibold tracking-[0.18em] text-[#8B63FF]">
                      STEP {step.number}
                    </span>

                    <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-white">
                      {step.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-white/45">{step.description}</p>

                    {index < steps.length - 1 && (
                      <ArrowDown size={14} className="mt-5 text-white/20" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
