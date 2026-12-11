import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark
    ? 'Switch to warm paper theme'
    : 'Switch to dark espresso theme';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={cn(
        'inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[var(--kofi-border-strong)] bg-[var(--kofi-surface-elevated)] px-2.5 sm:px-3.5 py-2 text-xs font-medium tracking-wide text-[var(--kofi-ink)] transition-colors duration-200 hover:border-[var(--kofi-accent)] hover:text-[var(--kofi-accent)] cursor-pointer',
        className,
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[var(--kofi-accent)]" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-[var(--kofi-accent)]" aria-hidden="true" />
      )}
      <span className="hidden sm:inline font-mono-tech text-[11px] uppercase tracking-[0.14em]">
        {isDark ? 'Espresso' : 'Paper'}
      </span>
    </button>
  );
}
