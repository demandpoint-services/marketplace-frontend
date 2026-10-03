export default function TrustedCompanies() {
  const companies = [
    { name: "Paystack", logo: "/paystack.png" },
    { name: "GIG Logistics", logo: "/gig.png" },
    { name: "Paga", logo: "/paga.png" },
    { name: "DHL", logo: "/dhl.png" },
    { name: "Sendbox", logo: "/sendbox.png" },
    { name: "Mercado", logo: "/mercado.png" },
    { name: "Flutterwave", logo: "/flutterwave.png" },
    { name: "PayPal", logo: "/PayPal.png" },
  ];

  return (
    <section className="relative z-10 overflow-hidden bg-black pb-20 pt-10 md:pb-24 md:pt-16">
      {/* Heading */}
      <div className="mx-auto max-w-5xl px-5 text-center sm:px-6">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.28em] text-white/45 sm:text-sm">
          Trusted Integrations
        </p>

        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl md:text-4xl">
          Powered By Industry Leaders
        </h2>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/45 sm:text-base">
          Integrated with trusted platforms that help power payments, logistics and commerce across
          Demand Point.
        </p>
      </div>

      {/* Logo marquee */}
      <div className="relative mt-10 w-full overflow-hidden md:mt-12">
        {/* Left fade */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-12 bg-gradient-to-r from-black to-transparent sm:w-24 lg:w-40" />

        {/* Right fade */}
        <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-12 bg-gradient-to-l from-black to-transparent sm:w-24 lg:w-40" />

        {/* Moving track */}
        <div className="trusted-marquee flex w-max items-center">
          {[0, 1].map((group) => (
            <div
              key={group}
              className="flex shrink-0 items-center gap-12 pr-12 sm:gap-16 sm:pr-16 lg:gap-20 lg:pr-20"
              aria-hidden={group === 1}
            >
              {companies.map((company) => (
                <div
                  key={`${group}-${company.name}`}
                  className="flex h-16 w-[110px] shrink-0 items-center justify-center sm:w-[130px] lg:w-[145px]"
                >
                  <img
                    src={company.logo}
                    alt={group === 0 ? company.name : ""}
                    className="
              max-h-[28px]
              max-w-[105px]
              object-contain
              opacity-70
              transition-opacity
              duration-200
              hover:opacity-100
              sm:max-h-[32px]
              sm:max-w-[120px]
              lg:max-h-[34px]
              lg:max-w-[130px]
            "
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
