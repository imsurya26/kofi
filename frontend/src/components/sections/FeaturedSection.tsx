import { useMemo, useState } from 'react';
import { ArrowRight, Check, Plus, RotateCw } from 'lucide-react';
import TiltedCard, { TiltedCardLayer } from '@/components/effects/TiltedCard.jsx';
import { RecipeCardBack } from '@/components/RecipeCardBack';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';
import type { MenuItem } from '@/types/kofi';

interface FeaturedSectionProps {
  items: MenuItem[];
}

function selectSignatureDrinks(items: MenuItem[]): MenuItem[] {
  const targetSlugs = ['yuzu-espresso-tonic', 'kofi-velvet-cortado'];
  const matched = targetSlugs
    .map((slug) => items.find((item) => item.slug === slug))
    .filter((item): item is MenuItem => Boolean(item));

  if (matched.length === 2) {
    return matched;
  }

  return items
    .filter((item) => item.featured)
    .sort(
      (a, b) =>
        (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) -
        (b.featuredOrder ?? Number.MAX_SAFE_INTEGER),
    )
    .slice(0, 2);
}

interface SignatureCardProps {
  item: MenuItem;
  index: number;
}

function SignatureCard({ item, index }: SignatureCardProps) {
  const { addItem } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    addItem({
      menuItem: item,
      sizeLabel: item.sizes?.[0]?.label,
      milkOption: item.milkOptions?.[0],
      quantity: 1,
      openDrawer: false,
    });
    setAddedId(item.id);
    window.setTimeout(() => setAddedId(null), 1400);
  };

  const handleToggleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const backContent = (
    <RecipeCardBack
      item={item}
      headerLabel={`Bar Specification · 0${index + 1}`}
      selectionSummary={item.sizes?.[0]?.label ?? 'Standard Pour'}
      displayPrice={item.price}
      justAdded={addedId === item.id}
      onFlipBack={handleToggleFlip}
      onAdd={handleQuickAdd}
      addLabel="Quick Add"
      addedLabel="Added to Tray"
    />
  );

  return (
    <div className="flex flex-col">
      <div className="h-[490px] w-full sm:h-[515px]">
        <TiltedCard
          imageSrc={item.image}
          altText={item.alt}
          captionText={item.name}
          containerHeight="100%"
          containerWidth="100%"
          imageHeight="100%"
          imageWidth="100%"
          rotateAmplitude={8}
          scaleOnHover={1.03}
          glare={0.28}
          floating={false}
          showTooltip={false}
          radius={20}
          flipped={isFlipped}
          onFlip={setIsFlipped}
          backContent={backContent}
        >
          <TiltedCardLayer
            depth={18}
            className="flex h-full w-full flex-col justify-between p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-[#130e0b]/75 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#e6bd90] backdrop-blur-sm">
                {item.categoryLabel}
              </span>
              <span className="rounded-full bg-[#130e0b]/75 px-3 py-1 font-mono-tech text-xs font-semibold text-[#fbf8f2] backdrop-blur-sm">
                ${item.price.toFixed(2)}
              </span>
            </div>

            <div className="rounded-2xl bg-gradient-to-t from-[#130e0b]/92 via-[#130e0b]/76 to-transparent p-5 text-[#fbf8f2]">
              <h3 className="font-display text-3xl font-semibold leading-tight text-[#fbf8f2]">
                {item.name}
              </h3>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#f4ece1]/85">
                {item.description}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#e6bd90]">
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Tap / Enter for Recipe &amp; Specs
                </span>
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    addedId === item.id
                      ? 'bg-[var(--kofi-sage)] text-[var(--kofi-accent-contrast)]'
                      : 'bg-[#fbf8f2] text-[#17110d] hover:bg-[#e6bd90]',
                  )}
                >
                  {addedId === item.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Added
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Quick Add
                    </>
                  )}
                </button>
              </div>
            </div>
          </TiltedCardLayer>
        </TiltedCard>
      </div>

      {/* Explicit accessible flip button below card for touch & screen-reader parity */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--kofi-ink-muted)]">
        <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--kofi-ink-subtle)]">
          {item.tastingNotes.join(' · ')}
        </span>
        <button
          type="button"
          onClick={handleToggleFlip}
          aria-expanded={isFlipped}
          className="inline-flex items-center gap-1.5 font-medium text-[var(--kofi-accent)] hover:underline underline-offset-4 cursor-pointer"
        >
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          {isFlipped ? 'Show Drink Photo' : 'Flip for Recipe & Specs'}
        </button>
      </div>
    </div>
  );
}

export function FeaturedSection({ items }: FeaturedSectionProps) {
  const signatureDrinks = useMemo(() => selectSignatureDrinks(items), [items]);

  return (
    <section
      id="featured"
      aria-labelledby="featured-heading"
      className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="flex flex-col justify-between gap-6 border-b border-[var(--kofi-border)] pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[var(--kofi-accent)]">
            01 · Signature Pours
          </p>
          <h2
            id="featured-heading"
            className="mt-2 font-display text-4xl font-semibold tracking-tight text-[var(--kofi-ink)] sm:text-5xl"
          >
            Two Icons on the Bar
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--kofi-ink-muted)]">
            Flip either card to inspect recipes, brew ratios, origin lots, and
            tasting notes—or add straight to your pickup tray.
          </p>
        </div>

        <a
          href="#menu"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--kofi-accent)] transition-opacity hover:opacity-80"
        >
          Full {items.length}-Item Menu
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-2 lg:gap-12">
        {signatureDrinks.map((item, idx) => (
          <SignatureCard key={item.id} item={item} index={idx} />
        ))}
      </div>
    </section>
  );
}
