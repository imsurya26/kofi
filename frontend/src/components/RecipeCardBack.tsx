import type { MouseEvent } from 'react';
import { Check, Plus, RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MenuItem } from '@/types/kofi';

interface RecipeCardBackProps {
  item: MenuItem;
  headerLabel: string;
  selectionSummary: string;
  displayPrice: number;
  justAdded: boolean;
  onFlipBack: () => void;
  onAdd: (event: MouseEvent<HTMLButtonElement>) => void;
  addLabel?: string;
  addedLabel?: string;
  compact?: boolean;
}

export function RecipeCardBack({
  item,
  headerLabel,
  selectionSummary,
  displayPrice,
  justAdded,
  onFlipBack,
  onAdd,
  addLabel = 'Add to Tray',
  addedLabel = 'Added',
  compact = false,
}: RecipeCardBackProps) {
  const recipe = item.recipe;

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col justify-between bg-[var(--kofi-surface-elevated)] text-[var(--kofi-ink)]',
        compact ? 'p-5' : 'p-6 sm:p-7',
      )}
    >
      <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
        <div
          className={cn(
            'flex items-center justify-between gap-2 border-b border-[var(--kofi-border)]',
            compact ? 'pb-2.5' : 'pb-3',
          )}
        >
          <span className="truncate font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--kofi-accent)]">
            {headerLabel}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFlipBack();
            }}
            aria-label={`Flip ${item.name} back to front`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--kofi-border-strong)] px-3 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--kofi-ink-muted)] transition-colors hover:border-[var(--kofi-accent)] hover:text-[var(--kofi-ink)] cursor-pointer"
          >
            <RotateCw className="h-3 w-3" aria-hidden="true" />
            Front
          </button>
        </div>

        <h3
          className={cn(
            'font-display font-semibold leading-tight text-[var(--kofi-ink)]',
            compact ? 'mt-2.5 text-[22px]' : 'mt-4 text-3xl',
          )}
        >
          {item.name}
        </h3>

        {(recipe?.method || item.origin) && (
          <p className="mt-1 truncate font-mono-tech text-[11px] text-[var(--kofi-accent)]">
            {recipe?.method ?? item.origin}
            {recipe?.method && item.origin ? ` · ${item.origin}` : ''}
          </p>
        )}

        {recipe ? (
          <>
            <dl
              className={cn(
                'grid grid-cols-3 gap-1.5',
                compact ? 'mt-2.5' : 'mt-4',
              )}
            >
              <div className="rounded-lg border border-[var(--kofi-border)] bg-[var(--kofi-surface)]/80 px-2 py-1.5">
                <dt className="font-mono-tech text-[9px] uppercase tracking-[0.12em] text-[var(--kofi-ink-subtle)]">
                  Ratio / Yield
                </dt>
                <dd className="mt-0.5 text-[11px] font-semibold leading-snug text-[var(--kofi-ink)]">
                  {recipe.doseOrYield}
                </dd>
              </div>
              <div className="rounded-lg border border-[var(--kofi-border)] bg-[var(--kofi-surface)]/80 px-2 py-1.5">
                <dt className="font-mono-tech text-[9px] uppercase tracking-[0.12em] text-[var(--kofi-ink-subtle)]">
                  Temp
                </dt>
                <dd className="mt-0.5 text-[11px] font-semibold leading-snug text-[var(--kofi-ink)]">
                  {recipe.temperature}
                </dd>
              </div>
              <div className="rounded-lg border border-[var(--kofi-border)] bg-[var(--kofi-surface)]/80 px-2 py-1.5">
                <dt className="font-mono-tech text-[9px] uppercase tracking-[0.12em] text-[var(--kofi-ink-subtle)]">
                  Time
                </dt>
                <dd className="mt-0.5 text-[11px] font-semibold leading-snug text-[var(--kofi-ink)]">
                  {recipe.duration}
                </dd>
              </div>
            </dl>

            <div className={cn(compact ? 'mt-2.5' : 'mt-3.5')}>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--kofi-ink-subtle)]">
                Key Components
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {recipe.ingredients.map((ingredient) => (
                  <span
                    key={ingredient}
                    className="rounded-md border border-[var(--kofi-border)] bg-[var(--kofi-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--kofi-ink-muted)]"
                  >
                    {ingredient}
                  </span>
                ))}
              </div>
            </div>

            <div className={cn(compact ? 'mt-2.5' : 'mt-3.5')}>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--kofi-ink-subtle)]">
                Preparation Recipe
              </p>
              <ol className={cn('mt-1', compact ? 'space-y-1' : 'space-y-1.5')}>
                {recipe.steps.map((step, idx) => (
                  <li
                    key={step}
                    className="flex items-start gap-2 text-xs leading-snug text-[var(--kofi-ink-muted)]"
                  >
                    <span className="mt-0.5 font-mono-tech text-[10px] font-semibold text-[var(--kofi-accent)]">
                      0{idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </>
        ) : (
          <div className="mt-4 rounded-xl border border-[var(--kofi-border)] bg-[var(--kofi-surface)]/80 p-4">
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--kofi-ink-subtle)]">
              Brew &amp; Preparation Note
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--kofi-ink)]">
              {item.recipeNote ?? item.description}
            </p>
          </div>
        )}
      </div>

      <div
        className={cn(
          'flex items-center justify-between gap-3 border-t border-[var(--kofi-border)]',
          compact ? 'mt-3 pt-3' : 'mt-4 pt-4',
        )}
      >
        <div className="min-w-0">
          <p className="truncate font-mono-tech text-[10px] uppercase tracking-wider text-[var(--kofi-ink-subtle)]">
            {selectionSummary}
          </p>
          <p className="font-mono-tech text-base font-semibold text-[var(--kofi-ink)]">
            ${displayPrice.toFixed(2)}
          </p>
        </div>

        <button
          type="button"
          onClick={onAdd}
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap',
            compact ? 'min-h-9 px-4 py-1.5 text-xs' : 'min-h-11 px-5 py-2.5 text-xs',
            justAdded
              ? 'bg-[var(--kofi-sage)] text-[var(--kofi-accent-contrast)]'
              : 'bg-[var(--kofi-accent)] text-[var(--kofi-accent-contrast)] hover:opacity-90',
          )}
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {addedLabel}
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {addLabel}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
