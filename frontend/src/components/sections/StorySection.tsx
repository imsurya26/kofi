import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import FadeContent from '@/components/effects/FadeContent.jsx';
import type { ShopProfile } from '@/types/kofi';

const ModelViewer = lazy(() => import('@/components/effects/ModelViewer.jsx'));

interface StorySectionProps {
  shop: ShopProfile;
}

export function StorySection({ shop }: StorySectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0.2);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [viewerNonce, setViewerNonce] = useState(0);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => {
      setReducedMotion(media.matches);
      if (media.matches) {
        setScrollProgress(0.28);
      }
    };
    syncPreference();
    media.addEventListener('change', syncPreference);
    return () => media.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const totalTravel = rect.height + viewportHeight;
      const passed = viewportHeight - rect.top;
      const clamped = Math.max(0, Math.min(1, passed / totalTravel));
      setScrollProgress(clamped);
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [reducedMotion]);

  const chapters = shop.storyChapters.slice(0, 3);
  const metrics = shop.craftMetrics.slice(0, 4);

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-labelledby="story-heading"
      className="border-y border-[var(--kofi-border)] bg-[var(--kofi-surface)]/40 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left Column: Narrative + 3 Craft Chapters + 4 Telemetry Metrics */}
          <div className="lg:col-span-6">
            <FadeContent blur={false} duration={750}>
              <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[var(--kofi-accent)]">
                03 · Craft &amp; Roasting Telemetry
              </p>
              <h2
                id="story-heading"
                className="mt-2 font-display text-4xl font-semibold tracking-tight text-[var(--kofi-ink)] sm:text-5xl"
              >
                Built Around Water, Heat &amp; Patience
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--kofi-ink-muted)]">
                {shop.tagline} Every bag is profiled on our small-batch drum
                roaster and rested before reaching the ceramic V60 and espresso bar.
              </p>

              {/* 4 Clean Roast Telemetry Numbers */}
              <dl className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                {metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-[var(--kofi-border)] bg-[var(--kofi-surface-elevated)] p-4"
                    title={metric.note}
                  >
                    <dt className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--kofi-ink-subtle)]">
                      {metric.label}
                    </dt>
                    <dd className="mt-2 font-display text-3xl font-semibold text-[var(--kofi-ink)]">
                      {metric.value}
                      <span className="ml-0.5 font-mono-tech text-sm font-normal text-[var(--kofi-accent)]">
                        {metric.unit}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>

              {/* 3 Craft Chapters */}
              <div className="mt-10 divide-y divide-[var(--kofi-border)] border-y border-[var(--kofi-border)]">
                {chapters.map((chapter) => (
                  <article key={chapter.id} className="py-6">
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono-tech text-xs font-medium text-[var(--kofi-accent)]">
                        {chapter.step}
                      </span>
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-[var(--kofi-ink)]">
                          {chapter.title}
                        </h3>
                        <p className="mt-1.5 text-sm font-medium text-[var(--kofi-ink)]">
                          {chapter.summary}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--kofi-ink-muted)]">
                          {chapter.detail}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </FadeContent>
          </div>

          {/* Right Column: Sticky Interactive 3D Pour-Over Vessel */}
          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[var(--kofi-border-strong)] bg-[var(--kofi-surface-elevated)] shadow-sm">
              <div className="flex items-center justify-between border-b border-[var(--kofi-border)] px-5 py-3.5">
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--kofi-accent)]">
                    Interactive Pour-Over Vessel
                  </p>
                  <p className="text-xs text-[var(--kofi-ink-muted)]">
                    Drag to inspect · Scrolls with story
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono-tech text-[11px] text-[var(--kofi-ink-subtle)]">
                    {Math.round(scrollProgress * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewerNonce((prev) => prev + 1)}
                    aria-label="Reset 3D pour-over vessel camera view"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--kofi-border-strong)] px-3 py-1 text-[11px] font-medium text-[var(--kofi-ink-muted)] transition-colors hover:border-[var(--kofi-accent)] hover:text-[var(--kofi-ink)] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Reset
                  </button>
                </div>
              </div>

              <div className="relative h-[420px] w-full sm:h-[500px]">
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center bg-[var(--kofi-surface)]/45">
                      <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[var(--kofi-ink-subtle)]">
                        Loading 3D Pour-Over Study...
                      </p>
                    </div>
                  }
                >
                  <ModelViewer
                    key={viewerNonce}
                    proceduralModel="kofi-pour-over"
                    scrollProgress={scrollProgress}
                    width="100%"
                    height="100%"
                    environment="kofi-studio"
                    environmentIntensity={1.1}
                    exposure={1.05}
                    autoRotate={!reducedMotion}
                    autoRotateSpeed={0.28}
                    zoom={false}
                    dragRotate={true}
                    startAngle={-24}
                    tilt={12}
                    fit={0.82}
                    intro="rise"
                  />
                </Suspense>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--kofi-border)] bg-[var(--kofi-surface)]/70 px-5 py-3 text-[11px] text-[var(--kofi-ink-muted)]">
                <span>Smoked borosilicate server · Ribbed ivory ceramic dripper</span>
                <span className="font-mono-tech uppercase tracking-wider text-[var(--kofi-ink-subtle)]">
                  V60 · 15g / 250g
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
