import { ArrowDownRight, MapPin } from 'lucide-react';
import FadeContent from '@/components/effects/FadeContent.jsx';
import type { DataSourceMode, ShopProfile } from '@/types/kofi';

interface HeroSectionProps {
  shop: ShopProfile;
  dataSource: DataSourceMode;
}

export function HeroSection({ shop, dataSource }: HeroSectionProps) {
  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="px-3 pt-24 pb-8 sm:px-6 sm:pt-28 sm:pb-12 lg:px-10"
    >
      <div className="relative isolate mx-auto flex min-h-[78vh] max-w-[1440px] items-end overflow-hidden rounded-[28px] border border-[var(--kofi-border-strong)] p-6 shadow-sm sm:p-10 lg:min-h-[82vh] lg:p-14">
        {/* Framed Editorial Espresso Bar Photography */}
        <img
          src={shop.heroImage || '/images/hero-kofi-bar.png'}
          alt={shop.heroAlt}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />

        {/* Warm Dark Scrim for Crisp Editorial Legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(16, 11, 8, 0.36) 0%, rgba(16, 11, 8, 0.56) 45%, rgba(16, 11, 8, 0.90) 100%)',
          }}
        />

        <div className="grid w-full gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <FadeContent trigger="mount" blur={false} duration={750} delay={60}>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[#e6bd90]">
                <span className="font-mono-tech text-xs uppercase tracking-[0.26em]">
                  Neighborhood Coffee Bar &amp; Micro-Roastery
                </span>
                {dataSource === 'fallback' && (
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#f4ece1]/75">
                    · Static Preview Mode
                  </span>
                )}
              </div>

              <h1
                id="hero-heading"
                className="mt-4 font-display text-5xl font-semibold tracking-tight text-[#fbf8f2] sm:text-7xl lg:text-[5.25rem] lg:leading-[0.95]"
              >
                <span className="mb-3 block text-[0.42em] font-medium uppercase tracking-[0.34em] text-[#e6bd90]">
                  KOFI
                </span>
                Slow-roasted morning ritual, poured to order.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#f4ece1]/88 sm:text-lg">
                {shop.subheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#menu"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#d69b63] px-7 py-3 text-sm font-semibold tracking-wide text-[#17110d] transition-colors hover:bg-[#e6bd90]"
                >
                  Explore the Menu
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href="#visit"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#f4ece1]/45 bg-[#130e0b]/45 px-7 py-3 text-sm font-medium tracking-wide text-[#fbf8f2] backdrop-blur-sm transition-colors hover:border-[#e6bd90] hover:text-[#e6bd90]"
                >
                  <MapPin className="h-4 w-4 text-[#e6bd90]" aria-hidden="true" />
                  Visit &amp; Hours
                </a>
              </div>
            </FadeContent>
          </div>

          {/* Quiet Editorial Bar Details */}
          <div className="lg:col-span-4">
            <FadeContent trigger="mount" blur={false} duration={800} delay={180}>
              <div className="border-t border-[#f4ece1]/25 pt-5 text-sm text-[#f4ece1]/85 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#e6bd90]">
                  Today at the Bar
                </p>
                <p className="mt-2 font-medium text-[#fbf8f2]">
                  {shop.hoursSummary}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#f4ece1]/75">
                  {shop.address}
                </p>
                <p className="mt-3 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#f4ece1]/70">
                  93°C Water · 204°C Drop · 18g Dial-In
                </p>
              </div>
            </FadeContent>
          </div>
        </div>
      </div>
    </section>
  );
}
