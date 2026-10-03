"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, ShieldCheck, Store, UsersRound } from "lucide-react";

export default function Hero() {
  const heroBgRef = useRef(null);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    const heroBg = heroBgRef.current;

    if (!heroBg) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      heroBg.style.transform = "scale(1.1)";
      return;
    }

    let current = 0;

    const animate = () => {
      const target = window.scrollY * 0.05;

      current += (target - current) * 0.08;

      heroBg.style.transform = `translate3d(0, ${current}px, 0) scale(1.1)`;

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <main className="min-h-dvh overflow-x-hidden text-white">
      <section className="relative min-h-dvh overflow-hidden px-5 pt-24 sm:px-6 md:pt-32">
        {/* ===== BACKGROUND ===== */}
        <div
          ref={heroBgRef}
          className="absolute inset-0 z-0 h-full w-full overflow-hidden will-change-transform"
        >
          <img
            src="/hero-bg.jpg"
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-top opacity-70"
          />
        </div>

        {/* ===== CONTENT ===== */}
        <div className="relative z-30 text-center">
          {/* Badge */}
          <div className="mb-6 inline-flex cursor-pointer items-center rounded-full border border-white/20 bg-white/10 px-2 py-1 text-sm backdrop-blur-md">
            <button
              type="button"
              className="mr-2 cursor-pointer rounded-full bg-[#6100FF] px-2 text-white"
            >
              New
            </button>

            <span>Multi-service marketplace is now live</span>

            <button
              type="button"
              className="flex cursor-pointer items-center pl-2 text-white"
              aria-label="Explore Demand Point"
            >
              <img src="/nexticon.svg" alt="" aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>

          {/* Heading */}
          <div className="mx-auto max-w-3xl">
            <h1
              className="
        font-[family-name:var(--font-montserrat)]
        text-[2rem]
        font-bold
        leading-[1.02]
        tracking-[-0.045em]
        text-white
        sm:text-4xl
        md:text-5xl
        lg:text-[3rem]
      "
            >
              <span className="block">One Marketplace for Skills, Services & Products</span>
            </h1>
          </div>

          {/* Subtext */}
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-white/70 sm:text-base md:text-lg">
            Discover trusted professionals, quality products and flexible spaces, all from one
            platform built to make everyday needs easier.
          </p>

          {/* ===== CTA ===== */}
          <div
            className="
              mx-auto
              mt-7
              flex
              w-full
              max-w-full
              flex-col
              items-stretch
              justify-center
              gap-2.5
              sm:mt-8
              sm:max-w-none
              sm:flex-row
              sm:items-center
              sm:gap-3
            "
          >
            <Link
              href="/services"
              className="
                inline-flex
                h-12
                w-full
                items-center
                justify-center
                gap-2
                rounded-full
                bg-[#6100FF]
                px-6
                text-sm
                font-semibold
                text-white
                shadow-[0_8px_28px_rgba(97,0,255,0.3)]
                transition-[background-color,box-shadow]
                duration-200
                hover:bg-[#7119FF]
                hover:shadow-[0_8px_32px_rgba(97,0,255,0.4)]
                sm:w-auto
                sm:min-w-[190px]
              "
            >
              Hire a Professional
              <ArrowUpRight size={16} />
            </Link>

            <Link
              href="/marketplace"
              className="
                inline-flex
                h-12
                w-full
                items-center
                justify-center
                gap-2
                rounded-full
                border
                border-white/25
                bg-white/[0.08]
                px-6
                text-sm
                font-semibold
                text-white
                backdrop-blur-md
                transition-[background-color,border-color]
                duration-200
                hover:border-white/35
                hover:bg-white/[0.13]
                sm:w-auto
                sm:min-w-[190px]
              "
            >
              <Search size={16} />
              Explore Marketplace
            </Link>
          </div>
        </div>

        {/* Trust row */}
        <div
          className="
    mx-auto
    mt-7
    flex
    w-fit
    max-w-full
    flex-wrap
    items-center
    justify-center
    gap-x-5
    gap-y-2.5
    px-5
    py-2.5
    text-xs
    font-medium
    text-white/85
    drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]
    sm:text-[13px]
  "
        >
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <ShieldCheck size={15} strokeWidth={2} className="text-white" />
            Trusted ecosystem
          </span>

          <span className="hidden h-1 w-1 rounded-full bg-white/50 sm:block" />

          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <UsersRound size={15} strokeWidth={2} className="text-white" />
            Skilled professionals
          </span>

          <span className="hidden h-1 w-1 rounded-full bg-white/50 sm:block" />

          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <Store size={15} strokeWidth={2} className="text-white" />
            Products & spaces
          </span>
        </div>

        {/* ===== PREVIEW SECTION ===== */}
        <div className="relative z-10 mt-16 flex justify-center px-2 sm:mt-24 md:mt-32 lg:mt-40">
          <div className="relative w-full max-w-5xl overflow-hidden rounded-2xl border-[2px] border-white/30 bg-white/30 shadow-2xl">
            <img
              src="/hero.jpg"
              alt="Demand Point marketplace preview"
              className="h-auto w-full object-cover"
            />

            {/* internal fade */}
            <div className="absolute inset-x-0 bottom-0 h-[25%] bg-gradient-to-t from-black/60 to-transparent" />

            <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-white/10" />
          </div>
        </div>

        {/* ===== GLOBAL OVERLAY ===== */}
        <div className="pointer-events-none absolute inset-0 z-20">
          {/* overall darkening */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-black/30 to-black" />

          {/* bring the black transition higher */}
          <div className="absolute inset-x-0 bottom-0 h-[78%] bg-gradient-to-t from-black via-black/45 to-transparent" />

          {/* edge vignette */}
          <div className="absolute inset-0 bg-black/35 [mask-image:radial-gradient(ellipse_at_center,transparent_42%,black)]" />
        </div>
      </section>
    </main>
  );
}
