import { useState } from 'react';
import { ArrowRight, UtensilsCrossed } from 'lucide-react';

interface HeroSectionProps {
  onOrderNow: () => void;
}

const HERO_IMAGE_URL = '/src/assets/images/hero_tiffin_brass_1796118577849.jpg';

export function HeroSection({ onOrderNow }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="border-b border-[#E4E1DA] dark:border-[#2A2F2C]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 md:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Value Proposition */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="gsap-hero-enter text-xs font-medium tracking-wide text-[#54504A] dark:text-[#B5B9B4]">
                Mumbai & Pune Heritage Kitchen · Daily Steel Dabba Dispatch
              </p>

              <h1
                id="hero-heading"
                className="gsap-hero-enter text-balance mt-4 font-display text-[clamp(2.25rem,4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#181715] dark:text-[#F4F3EE]"
              >
                Home-cooked regional tiffins, packed hot at dawn.
              </h1>

              <p className="gsap-hero-enter mt-5 max-w-prose text-base leading-relaxed text-[#54504A] dark:text-[#B5B9B4]">
                Slow-simmered lentils, hand-puffed whole wheat phulkas, and rotating coastal curries prepared from stone-ground spices—delivered in insulated steel dabbas before 12:30 PM.
              </p>
            </div>

            <div className="gsap-hero-enter mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#menu"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1B4D3E] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#143B2F] whitespace-nowrap shrink-0 dark:bg-[#2A6F5A] dark:hover:bg-[#235D4B]"
              >
                <span>Explore Daily Menu</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOrderNow}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-[#D4D0C7] bg-white px-5 py-3 text-sm font-semibold text-[#181715] transition-colors duration-150 hover:bg-[#F2F0EC] whitespace-nowrap shrink-0 dark:border-[#2A2F2C] dark:bg-[#171A18] dark:text-[#F4F3EE] dark:hover:bg-[#1F2320]"
              >
                Schedule Weekly Plan
              </button>
            </div>
          </div>

          {/* 16:9 Parallax Hero Visual */}
          <div className="gsap-hero-enter lg:col-span-7">
            <div className="relative h-full min-h-[280px] w-full overflow-hidden rounded-xl border border-[#E4E1DA] bg-[#F2F0EC] aspect-[16/9] lg:aspect-auto dark:border-[#2A2F2C] dark:bg-[#171A18]">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_URL}
                  alt="Tiered stainless steel Indian tiffin dabba beside saffron basmati rice, slow-simmered black lentil dal in a hammered copper bowl, and blistered whole wheat rotis."
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="gsap-hero-parallax h-full w-full object-cover will-change-transform"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F2F0EC] to-[#E4E1DA] p-8 text-center dark:from-[#171A18] dark:to-[#1F2320]">
                  <UtensilsCrossed
                    className="h-10 w-10 text-[#1B4D3E] dark:text-[#6EE7B7]"
                    aria-hidden="true"
                  />
                  <p className="mt-3 font-display text-lg font-semibold">
                    Four-Tier Heirloom Tiffin Dabba
                  </p>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-xs text-white">
                <span className="font-medium">Today’s Copper-Pot Dispatch</span>
                <span className="font-mono tabular-nums text-white/90">
                  12:00 PM · Fresh Batch
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Operational Metrics Strip */}
        <div className="gsap-reveal mt-10 grid grid-cols-2 gap-4 border-t border-[#E4E1DA] pt-8 md:grid-cols-4 dark:border-[#2A2F2C]">
          <div>
            <p className="font-mono text-lg font-medium tabular-nums text-[#181715] dark:text-[#F4F3EE]">
              12:30 PM
            </p>
            <p className="mt-1 text-xs text-[#54504A] dark:text-[#B5B9B4]">
              Guaranteed midday lunch arrival
            </p>
          </div>
          <div>
            <p className="font-mono text-lg font-medium tabular-nums text-[#181715] dark:text-[#F4F3EE]">
              100% Steel
            </p>
            <p className="mt-1 text-xs text-[#54504A] dark:text-[#B5B9B4]">
              Zero-plastic reusable dabba exchange
            </p>
          </div>
          <div>
            <p className="font-mono text-lg font-medium tabular-nums text-[#181715] dark:text-[#F4F3EE]">
              $30.00+
            </p>
            <p className="mt-1 text-xs text-[#54504A] dark:text-[#B5B9B4]">
              Complimentary courier delivery threshold
            </p>
          </div>
          <div>
            <p className="font-mono text-lg font-medium tabular-nums text-[#181715] dark:text-[#F4F3EE]">
              4.9 / 5.0
            </p>
            <p className="mt-1 text-xs text-[#54504A] dark:text-[#B5B9B4]">
              Across 1,420 active weekly households
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
