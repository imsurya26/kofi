import { lazy, Suspense, useMemo } from 'react';
import type { GalleryItem } from '@/types/kofi';

const FlexCarousel = lazy(() => import('@/components/effects/FlexCarousel.jsx'));

interface JourneySectionProps {
  items: GalleryItem[];
}

export function JourneySection({ items }: JourneySectionProps) {
  const carouselItems = useMemo(
    () =>
      items.map((item) => ({
        src: item.image,
        alt: item.alt,
        title: item.title,
        subtitle: item.subtitle,
      })),
    [items],
  );

  return (
    <section
      id="journey"
      aria-labelledby="journey-heading"
      className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--kofi-border)] pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[var(--kofi-accent)]">
            04 · Coffee Journey
          </p>
          <h2
            id="journey-heading"
            className="mt-2 font-display text-4xl font-semibold tracking-tight text-[var(--kofi-ink)] sm:text-5xl"
          >
            From Drum Roaster to Sunlit Table
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--kofi-ink-muted)]">
            Six daily scenes across the KOFI bar, pastry counter, and small-batch
            roastery.
          </p>
        </div>

        <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--kofi-ink-subtle)]">
          Drag, scroll, or use ← / → keys
        </p>
      </div>

      <div className="mt-10 h-[460px] w-full overflow-hidden rounded-3xl border border-[var(--kofi-border)] bg-[var(--kofi-surface)]/55 md:h-[540px]">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center p-8">
              <div className="space-y-3 text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[var(--kofi-border-strong)] border-t-[var(--kofi-accent)]" />
                <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[var(--kofi-ink-subtle)]">
                  Loading KOFI Gallery...
                </p>
              </div>
            </div>
          }
        >
          <FlexCarousel items={carouselItems} intro="bloom" cardHeight={0.56} radius={18} />
        </Suspense>
      </div>
    </section>
  );
}
