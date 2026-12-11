import { cn } from '@/lib/utils';

interface KOFIWordmarkProps {
  className?: string;
  showSubline?: boolean;
  tone?: 'auto' | 'light' | 'dark';
}

export function KOFIWordmark({
  className,
  showSubline = false,
  tone = 'auto',
}: KOFIWordmarkProps) {
  const toneClass =
    tone === 'light'
      ? 'text-[#f4ece1]'
      : tone === 'dark'
        ? 'text-[#1c1510]'
        : 'text-[var(--kofi-ink)]';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2.5 select-none',
        toneClass,
        className,
      )}
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="18"
          cy="18"
          r="15"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        <path
          d="M18 7.5C13.8 12.2 13.8 23.8 18 28.5"
          stroke="var(--kofi-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.45rem] font-semibold tracking-[0.28em] uppercase">
          KOFI
        </span>
        {showSubline && (
          <span className="mt-1 font-mono-tech text-[0.62rem] tracking-[0.22em] uppercase text-[var(--kofi-ink-muted)]">
            Roastery &amp; Bar
          </span>
        )}
      </span>
    </span>
  );
}
