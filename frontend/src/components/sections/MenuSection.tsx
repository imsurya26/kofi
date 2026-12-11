import { useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { BookOpen, Check, Plus, Search, Sparkles, X } from 'lucide-react';
import TiltedCard from '@/components/effects/TiltedCard.jsx';
import { RecipeCardBack } from '@/components/RecipeCardBack';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';
import type {
  CategorySummary,
  DietaryTag,
  MenuCategoryId,
  MenuItem,
} from '@/types/kofi';

interface MenuSectionProps {
  items: MenuItem[];
  categories: CategorySummary[];
  loading?: boolean;
}

type CategoryFilter = 'all' | MenuCategoryId;

interface DietaryOption {
  id: 'all' | DietaryTag;
  label: string;
}

const DIETARY_FILTERS: DietaryOption[] = [
  { id: 'all', label: 'All' },
  { id: 'oat-friendly', label: 'Oat Ready' },
  { id: 'vegan', label: 'Vegan Option' },
  { id: 'gluten-free', label: 'Gluten-Free' },
  { id: 'dairy-free', label: 'Dairy-Free' },
];

const CAFFEINE_LABEL: Record<MenuItem['caffeineLevel'], string> = {
  none: 'Decaf / Zero',
  low: 'Gentle',
  medium: 'Balanced',
  high: 'Full Lift',
};

function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

interface MenuItemCardProps {
  item: MenuItem;
}

function MenuItemCard({ item }: MenuItemCardProps) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState<string | undefined>(
    item.sizes?.[0]?.label,
  );
  const [selectedMilk, setSelectedMilk] = useState<string | undefined>(
    item.milkOptions?.[0],
  );
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  const activeSizeObj = useMemo(
    () => item.sizes?.find((size) => size.label === selectedSize) ?? item.sizes?.[0],
    [item.sizes, selectedSize],
  );

  const computedPrice = item.price + (activeSizeObj?.priceDelta ?? 0);

  const selectionSummary = [
    activeSizeObj?.label,
    item.milkOptions?.length ? selectedMilk : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  const handleAdd = (event?: MouseEvent<HTMLButtonElement>) => {
    event?.stopPropagation();
    addItem({
      menuItem: item,
      sizeLabel: activeSizeObj?.label,
      milkOption: item.milkOptions?.length ? selectedMilk : undefined,
      quantity: 1,
      openDrawer: false,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1300);
  };

  const handleToggleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const hasCustomizations = Boolean(
    (item.sizes && item.sizes.length > 0) ||
      (item.milkOptions && item.milkOptions.length > 0),
  );

  const backContent = (
    <RecipeCardBack
      item={item}
      headerLabel={`Recipe · ${item.categoryLabel}`}
      selectionSummary={selectionSummary || item.recipe?.method || item.categoryLabel}
      displayPrice={computedPrice}
      justAdded={justAdded}
      onFlipBack={handleToggleFlip}
      onAdd={handleAdd}
      addLabel="Add to Tray"
      addedLabel="Added"
      compact
    />
  );

  return (
    <article className="h-[530px] sm:h-[515px]">
      <TiltedCard
        altText={item.alt}
        captionText={item.name}
        containerHeight="100%"
        containerWidth="100%"
        imageHeight="100%"
        imageWidth="100%"
        rotateAmplitude={7}
        scaleOnHover={1.02}
        glare={0.2}
        shadow={0.36}
        parallax={0.85}
        radius={16}
        floating={false}
        showTooltip={false}
        intro={false}
        flipOnClick={false}
        flipped={isFlipped}
        onFlip={setIsFlipped}
        backContent={backContent}
      >
        <div className="flex h-full w-full flex-col justify-between bg-[var(--kofi-surface-elevated)] p-5 text-[var(--kofi-ink)]">
          <div className="min-h-0">
            {/* Media + Top Meta */}
            <div className="flex gap-3.5">
              <div
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[var(--kofi-border)] bg-[var(--kofi-surface)] sm:h-22 sm:w-22"
                style={{
                  transform:
                    'translate3d(calc(var(--tc-px, 0) * 6px), calc(var(--tc-py, 0) * 6px), 0)',
                }}
              >
                {!imgError ? (
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-lg text-[var(--kofi-ink-subtle)]">
                    KOFI
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="truncate font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--kofi-accent)]">
                    {item.categoryLabel}
                  </span>
                  <span className="shrink-0 font-mono-tech text-sm font-semibold text-[var(--kofi-ink)]">
                    {formatPrice(computedPrice)}
                  </span>
                </div>

                <h3 className="mt-1 font-display text-xl font-semibold leading-snug text-[var(--kofi-ink)]">
                  {item.name}
                </h3>

                {item.origin && (
                  <p className="mt-0.5 truncate text-xs text-[var(--kofi-ink-subtle)]">
                    {item.origin}
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="mt-3.5 line-clamp-3 text-sm leading-relaxed text-[var(--kofi-ink-muted)]">
              {item.description}
            </p>

            {/* Tasting Notes */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {item.tastingNotes.map((note) => (
                <span
                  key={note}
                  className="rounded-md border border-[var(--kofi-border)] bg-[var(--kofi-surface)]/70 px-2 py-0.5 text-[11px] font-medium text-[var(--kofi-ink-muted)]"
                >
                  {note}
                </span>
              ))}
              <span className="rounded-md px-1.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--kofi-ink-subtle)]">
                {CAFFEINE_LABEL[item.caffeineLevel]}
              </span>
            </div>
          </div>

          {/* Options + Recipe Toggle + Add to Tray */}
          <div className="mt-3 space-y-2.5 border-t border-[var(--kofi-border)] pt-3">
            {item.sizes && item.sizes.length > 0 && (
              <div>
                <span className="mb-1 block font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--kofi-ink-subtle)]">
                  Size
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {item.sizes.map((size) => {
                    const isSelected = activeSizeObj?.label === size.label;
                    return (
                      <button
                        key={size.label}
                        type="button"
                        onClick={() => setSelectedSize(size.label)}
                        aria-pressed={isSelected}
                        className={cn(
                          'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                          isSelected
                            ? 'border-[var(--kofi-accent)] bg-[var(--kofi-accent)]/12 text-[var(--kofi-ink)]'
                            : 'border-[var(--kofi-border)] bg-transparent text-[var(--kofi-ink-muted)] hover:border-[var(--kofi-border-strong)]',
                        )}
                      >
                        {size.label}
                        {size.priceDelta > 0
                          ? ` (+$${size.priceDelta.toFixed(2)})`
                          : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {item.milkOptions && item.milkOptions.length > 0 && (
              <div>
                <span className="mb-1 block font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--kofi-ink-subtle)]">
                  Milk / Finish
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {item.milkOptions.map((milk) => {
                    const isSelected = selectedMilk === milk;
                    return (
                      <button
                        key={milk}
                        type="button"
                        onClick={() => setSelectedMilk(milk)}
                        aria-pressed={isSelected}
                        className={cn(
                          'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                          isSelected
                            ? 'border-[var(--kofi-sage)] bg-[var(--kofi-sage)]/14 text-[var(--kofi-ink)]'
                            : 'border-[var(--kofi-border)] bg-transparent text-[var(--kofi-ink-muted)] hover:border-[var(--kofi-border-strong)]',
                        )}
                      >
                        {milk}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {!hasCustomizations && item.recipe && (
              <div className="rounded-xl border border-[var(--kofi-border)] bg-[var(--kofi-surface)]/55 px-3 py-2">
                <span className="block font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--kofi-accent)]">
                  {item.recipe.method}
                </span>
                <p className="mt-0.5 text-xs text-[var(--kofi-ink-muted)]">
                  {item.recipe.doseOrYield} · {item.recipe.temperature} · {item.recipe.duration}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={handleToggleFlip}
                aria-expanded={isFlipped}
                aria-label={`View recipe for ${item.name}`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--kofi-border-strong)] bg-transparent px-3.5 py-1.5 text-xs font-medium text-[var(--kofi-ink-muted)] transition-colors hover:border-[var(--kofi-accent)] hover:text-[var(--kofi-ink)] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="h-3.5 w-3.5 text-[var(--kofi-accent)]" aria-hidden="true" />
                View Recipe
              </button>

              <button
                type="button"
                onClick={handleAdd}
                className={cn(
                  'inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap',
                  justAdded
                    ? 'bg-[var(--kofi-sage)] text-[var(--kofi-accent-contrast)]'
                    : 'bg-[var(--kofi-ink)] text-[var(--kofi-bg)] hover:bg-[var(--kofi-accent)] hover:text-[var(--kofi-accent-contrast)]',
                )}
              >
                {justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Added
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add to Tray
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </TiltedCard>
    </article>
  );
}

export function MenuSection({ items, categories, loading }: MenuSectionProps) {
  const { itemCount, openDrawer } = useCart();
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [activeDietary, setActiveDietary] = useState<'all' | DietaryTag>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (!item.available) return false;
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }
      if (activeDietary !== 'all' && !item.dietary.includes(activeDietary)) {
        return false;
      }
      if (query) {
        const haystack = [
          item.name,
          item.categoryLabel,
          item.description,
          item.origin ?? '',
          ...item.tastingNotes,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [items, activeCategory, activeDietary, searchQuery]);

  const activeCategoryDescription = useMemo(() => {
    if (activeCategory === 'all') {
      return 'Every cup is brewed to order with remineralized water, house-roasted beans, and morning pastries.';
    }
    return categories.find((c) => c.id === activeCategory)?.description;
  }, [activeCategory, categories]);

  const hasActiveFilters =
    activeCategory !== 'all' ||
    activeDietary !== 'all' ||
    searchQuery.trim().length > 0;

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabListOrder = useMemo<CategoryFilter[]>(
    () => ['all', ...categories.map((category) => category.id)],
    [categories],
  );

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const count = tabListOrder.length;
    if (count === 0) return;

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % count;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = count - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextCategory = tabListOrder[nextIndex];
      if (nextCategory !== undefined) {
        setActiveCategory(nextCategory);
        tabRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-6 border-b border-[var(--kofi-border)] pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[var(--kofi-accent)]">
            02 · Bar &amp; Bakery Menu
          </p>
          <h2
            id="menu-heading"
            className="mt-2 font-display text-4xl font-semibold tracking-tight text-[var(--kofi-ink)] sm:text-5xl"
          >
            {items.length} Daily Offerings
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--kofi-ink-muted)]">
            {activeCategoryDescription}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {itemCount > 0 && (
            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--kofi-accent)] bg-[var(--kofi-accent)]/10 px-4 py-2 text-xs font-semibold tracking-wide text-[var(--kofi-accent)] transition-colors hover:bg-[var(--kofi-accent)] hover:text-[var(--kofi-accent-contrast)] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Review Pickup Tray ({itemCount})
            </button>
          )}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="mt-8 space-y-5">
        <div
          role="tablist"
          aria-label="Menu categories"
          className="flex flex-wrap gap-2"
        >
          <button
            ref={(el) => {
              tabRefs.current[0] = el;
            }}
            id="kofi-tab-all"
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            aria-controls="kofi-menu-tabpanel"
            tabIndex={activeCategory === 'all' ? 0 : -1}
            onClick={() => setActiveCategory('all')}
            onKeyDown={(e) => handleTabKeyDown(e, 0)}
            className={cn(
              'min-h-10 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-colors cursor-pointer',
              activeCategory === 'all'
                ? 'border-[var(--kofi-ink)] bg-[var(--kofi-ink)] text-[var(--kofi-bg)]'
                : 'border-[var(--kofi-border)] bg-[var(--kofi-surface-elevated)] text-[var(--kofi-ink-muted)] hover:border-[var(--kofi-border-strong)] hover:text-[var(--kofi-ink)]',
            )}
          >
            All ({items.length})
          </button>

          {categories.map((category, idx) => {
            const isActive = activeCategory === category.id;
            const tabIndexPos = idx + 1;
            return (
              <button
                key={category.id}
                ref={(el) => {
                  tabRefs.current[tabIndexPos] = el;
                }}
                id={`kofi-tab-${category.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="kofi-menu-tabpanel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveCategory(category.id)}
                onKeyDown={(e) => handleTabKeyDown(e, tabIndexPos)}
                className={cn(
                  'min-h-10 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-colors cursor-pointer',
                  isActive
                    ? 'border-[var(--kofi-ink)] bg-[var(--kofi-ink)] text-[var(--kofi-bg)]'
                    : 'border-[var(--kofi-border)] bg-[var(--kofi-surface-elevated)] text-[var(--kofi-ink-muted)] hover:border-[var(--kofi-border-strong)] hover:text-[var(--kofi-ink)]',
                )}
              >
                {category.label}{' '}
                <span className="opacity-65">({category.count})</span>
              </button>
            );
          })}
        </div>

        {/* Dietary Filters + Search */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Dietary preferences"
          >
            <span className="mr-1 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--kofi-ink-subtle)]">
              Dietary:
            </span>
            {DIETARY_FILTERS.map((filter) => {
              const isSelected = activeDietary === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveDietary(filter.id)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    isSelected
                      ? 'border-[var(--kofi-accent)] bg-[var(--kofi-accent)]/14 text-[var(--kofi-ink)]'
                      : 'border-[var(--kofi-border)] bg-transparent text-[var(--kofi-ink-muted)] hover:border-[var(--kofi-border-strong)]',
                  )}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <label htmlFor="kofi-menu-search" className="sr-only">
              Search drinks, tasting notes, or origins
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--kofi-ink-subtle)]"
              aria-hidden="true"
            />
            <input
              id="kofi-menu-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search yuzu, matcha, Kenya, croissant..."
              className="w-full rounded-full border border-[var(--kofi-border-strong)] bg-[var(--kofi-surface-elevated)] py-2 pr-9 pl-10 text-sm text-[var(--kofi-ink)] placeholder:text-[var(--kofi-ink-subtle)] focus:border-[var(--kofi-accent)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear menu search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-[var(--kofi-ink-subtle)] hover:text-[var(--kofi-ink)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--kofi-ink-subtle)]">
        <p className="font-mono-tech uppercase tracking-[0.14em]">
          Showing {filteredItems.length} of {items.length} offerings
        </p>
        <div className="flex items-center gap-4">
          <span className="hidden font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--kofi-ink-subtle)] sm:inline">
            Hover to tilt · Click View Recipe on any card
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setActiveDietary('all');
                setSearchQuery('');
              }}
              className="font-medium text-[var(--kofi-accent)] underline underline-offset-4 hover:opacity-80 cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Menu Grid */}
      <div
        id="kofi-menu-tabpanel"
        role="tabpanel"
        aria-labelledby={`kofi-tab-${activeCategory}`}
      >
        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-64 animate-pulse rounded-2xl border border-[var(--kofi-border)] bg-[var(--kofi-surface)]"
              />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[var(--kofi-border-strong)] bg-[var(--kofi-surface)]/50 px-6 py-14 text-center">
            <p className="font-display text-2xl font-medium text-[var(--kofi-ink)]">
              No offerings match those filters
            </p>
            <p className="mt-2 text-sm text-[var(--kofi-ink-muted)]">
              Try clearing your dietary tag or search term to explore all {items.length} menu items.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setActiveDietary('all');
                setSearchQuery('');
              }}
              className="mt-5 rounded-full bg-[var(--kofi-accent)] px-5 py-2 text-xs font-semibold text-[var(--kofi-accent-contrast)] cursor-pointer"
            >
              Show Full Menu
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
