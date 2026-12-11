import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Coffee,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { KofiApiError, submitOrder } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { OrderRecord } from '@/types/kofi';

const DEFAULT_PICKUP_WINDOWS = [
  'In 15 mins',
  'In 30 mins',
  'Tomorrow 08:30',
];

function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

interface OrderDrawerProps {
  pickupWindows?: string[];
}

export function OrderDrawer({ pickupWindows }: OrderDrawerProps) {
  const {
    items,
    itemCount,
    subtotal,
    tax,
    total,
    drawerOpen,
    closeDrawer,
    updateQty,
    removeItem,
    clearCart,
  } = useCart();

  const resolvedWindows =
    pickupWindows && pickupWindows.length > 0
      ? pickupWindows
      : DEFAULT_PICKUP_WINDOWS;

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [pickupWindow, setPickupWindow] = useState(resolvedWindows[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderRecord | null>(null);

  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!resolvedWindows.includes(pickupWindow)) {
      setPickupWindow(resolvedWindows[0]);
    }
  }, [resolvedWindows, pickupWindow]);

  useEffect(() => {
    if (!drawerOpen) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.getAttribute('aria-hidden') !== 'true' && el.offsetParent !== null);

        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const activeEl = document.activeElement;

        if (event.shiftKey && (activeEl === first || !dialogRef.current.contains(activeEl))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (activeEl === last || !dialogRef.current.contains(activeEl))) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [drawerOpen, closeDrawer]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (items.length === 0) {
      setErrorMessage('Add at least one drink or pastry to place a pickup order.');
      return;
    }

    const trimmedName = customerName.trim();
    if (trimmedName.length < 2) {
      setErrorMessage('Please enter your name (at least 2 characters) for the cup label.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await submitOrder({
        customerName: trimmedName,
        ...(customerEmail.trim() ? { customerEmail: customerEmail.trim() } : {}),
        pickupWindow,
        ...(notes.trim() ? { notes: notes.trim() } : {}),
        items: items.map((entry) => ({
          itemId: entry.menuItem.id,
          quantity: entry.quantity,
          ...(entry.sizeLabel ? { sizeLabel: entry.sizeLabel } : {}),
          ...(entry.milkOption ? { milkOption: entry.milkOption } : {}),
        })),
      });

      setReceipt(order);
      clearCart();
      setNotes('');
    } catch (error) {
      if (error instanceof KofiApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Something went wrong submitting your order. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleBrowseMenu = () => {
    closeDrawer();
    const target = document.getElementById('menu');
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!drawerOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        aria-hidden="true"
        onClick={closeDrawer}
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity cursor-pointer"
      />

      <aside
        ref={dialogRef}
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--kofi-border)] bg-[var(--kofi-bg)] text-[var(--kofi-ink)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--kofi-border)] px-6 py-5">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--kofi-ink-subtle)]">
              Bar Pickup
            </p>
            <h2
              id={titleId}
              className="font-display text-2xl font-semibold tracking-tight text-[var(--kofi-ink)]"
            >
              Pickup Order Tray {itemCount > 0 ? `(${itemCount})` : ''}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Close pickup tray"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--kofi-border-strong)] bg-[var(--kofi-surface-elevated)] text-[var(--kofi-ink)] transition-colors hover:border-[var(--kofi-accent)] hover:text-[var(--kofi-accent)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {receipt ? (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[var(--kofi-border-strong)] bg-[var(--kofi-surface-elevated)] p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4 border-b border-dashed border-[var(--kofi-border-strong)] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--kofi-sage)]/15 text-[var(--kofi-sage)]">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--kofi-sage)]">
                        Ticket Confirmed
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[var(--kofi-ink)]">
                        {receipt.orderCode}
                      </h3>
                    </div>
                  </div>
                  <span className="rounded-full border border-[var(--kofi-border)] bg-[var(--kofi-surface)] px-3 py-1 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--kofi-ink-muted)]">
                    {receipt.status}
                  </span>
                </div>

                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-[var(--kofi-ink-subtle)]">Guest</dt>
                    <dd className="font-medium text-[var(--kofi-ink)]">
                      {receipt.customerName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[var(--kofi-ink-subtle)]">Pickup Window</dt>
                    <dd className="font-medium text-[var(--kofi-accent)]">
                      {receipt.pickupWindow}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[var(--kofi-ink-subtle)]">Placed</dt>
                    <dd className="font-mono-tech text-xs text-[var(--kofi-ink-muted)]">
                      {new Date(receipt.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 border-t border-dashed border-[var(--kofi-border-strong)] pt-4">
                  <p className="mb-3 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--kofi-ink-subtle)]">
                    Bar Summary
                  </p>
                  <ul className="space-y-2.5 text-sm">
                    {receipt.items.map((line, index) => (
                      <li
                        key={`${line.itemId}-${index}`}
                        className="flex items-start justify-between gap-3"
                      >
                        <div>
                          <p className="font-medium text-[var(--kofi-ink)]">
                            {line.quantity}× {line.name}
                          </p>
                          {(line.sizeLabel || line.milkOption) && (
                            <p className="text-xs text-[var(--kofi-ink-muted)]">
                              {[line.sizeLabel, line.milkOption]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}
                        </div>
                        <span className="font-mono-tech text-xs text-[var(--kofi-ink)]">
                          {formatUsd(line.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {receipt.notes && (
                  <p className="mt-4 rounded-lg bg-[var(--kofi-surface)] px-3 py-2 text-xs text-[var(--kofi-ink-muted)]">
                    Note: {receipt.notes}
                  </p>
                )}

                <div className="mt-5 space-y-1.5 border-t border-[var(--kofi-border)] pt-4 text-sm">
                  <div className="flex justify-between text-[var(--kofi-ink-muted)]">
                    <span>Subtotal</span>
                    <span className="font-mono-tech">{formatUsd(receipt.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[var(--kofi-ink-muted)]">
                    <span>Tax ({Math.round(receipt.taxRate * 100)}%)</span>
                    <span className="font-mono-tech">{formatUsd(receipt.tax)}</span>
                  </div>
                  <div className="flex justify-between pt-1 text-base font-semibold text-[var(--kofi-ink)]">
                    <span>Total Due at Counter</span>
                    <span className="font-mono-tech">{formatUsd(receipt.total)}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="flex-1 rounded-full border border-[var(--kofi-border-strong)] px-4 py-2.5 text-sm font-medium text-[var(--kofi-ink)] transition-colors hover:border-[var(--kofi-accent)] cursor-pointer"
                >
                  New Order
                </button>
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="flex-1 rounded-full bg-[var(--kofi-accent)] px-4 py-2.5 text-sm font-medium text-[var(--kofi-accent-contrast)] transition-opacity hover:opacity-90 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full border border-[var(--kofi-border)] bg-[var(--kofi-surface)] text-[var(--kofi-accent)]">
                <Coffee className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-2xl font-medium text-[var(--kofi-ink)]">
                Your tray is empty
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[var(--kofi-ink-muted)]">
                Choose a single-origin pour-over, velvet cortado, or warm cardamom
                knot from the bar menu to schedule counter pickup.
              </p>
              <button
                type="button"
                onClick={handleBrowseMenu}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--kofi-accent)] px-5 py-2.5 text-sm font-medium text-[var(--kofi-accent-contrast)] transition-opacity hover:opacity-90 cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Browse the Menu
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Line items */}
              <ul className="divide-y divide-[var(--kofi-border)]">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-3.5 py-4 first:pt-0">
                    <img
                      src={item.menuItem.image}
                      alt={item.menuItem.alt}
                      className="h-16 w-16 shrink-0 rounded-xl border border-[var(--kofi-border)] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold leading-snug text-[var(--kofi-ink)]">
                          {item.menuItem.name}
                        </h3>
                        <span className="font-mono-tech text-xs font-medium text-[var(--kofi-ink)]">
                          {formatUsd(item.unitPrice * item.quantity)}
                        </span>
                      </div>

                      {(item.sizeLabel || item.milkOption) && (
                        <p className="mt-0.5 text-xs text-[var(--kofi-ink-muted)]">
                          {[item.sizeLabel, item.milkOption]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[var(--kofi-border-strong)] bg-[var(--kofi-surface-elevated)]">
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, item.quantity - 1)}
                            aria-label={`Decrease quantity of ${item.menuItem.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-l-full text-[var(--kofi-ink-muted)] transition-colors hover:text-[var(--kofi-ink)] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-7 text-center font-mono-tech text-xs font-medium text-[var(--kofi-ink)]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, item.quantity + 1)}
                            aria-label={`Increase quantity of ${item.menuItem.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-r-full text-[var(--kofi-ink-muted)] transition-colors hover:text-[var(--kofi-ink)] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.menuItem.name} from tray`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--kofi-ink-subtle)] transition-colors hover:bg-[var(--kofi-surface)] hover:text-[var(--kofi-ink)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Pickup Details Form */}
              <form id="kofi-order-form" onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <span className="mb-2 flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--kofi-ink-subtle)]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Pickup Window
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {resolvedWindows.slice(0, 4).map((windowOption) => {
                      const active = pickupWindow === windowOption;
                      return (
                        <button
                          key={windowOption}
                          type="button"
                          onClick={() => setPickupWindow(windowOption)}
                          aria-pressed={active}
                          className={cn(
                            'rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer',
                            active
                              ? 'border-[var(--kofi-accent)] bg-[var(--kofi-accent)]/12 text-[var(--kofi-ink)]'
                              : 'border-[var(--kofi-border)] bg-[var(--kofi-surface-elevated)] text-[var(--kofi-ink-muted)] hover:border-[var(--kofi-border-strong)]',
                          )}
                        >
                          {windowOption}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="kofi-customer-name"
                    className="mb-1.5 block text-xs font-medium text-[var(--kofi-ink)]"
                  >
                    Name for Cup <span className="text-[var(--kofi-accent)]">*</span>
                  </label>
                  <input
                    id="kofi-customer-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Maya"
                    className="w-full rounded-xl border border-[var(--kofi-border-strong)] bg-[var(--kofi-surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--kofi-ink)] placeholder:text-[var(--kofi-ink-subtle)] focus:border-[var(--kofi-accent)] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="kofi-customer-email"
                    className="mb-1.5 block text-xs font-medium text-[var(--kofi-ink)]"
                  >
                    Receipt Email{' '}
                    <span className="text-[var(--kofi-ink-subtle)] font-normal">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="kofi-customer-email"
                    type="email"
                    maxLength={120}
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="maya@example.com"
                    className="w-full rounded-xl border border-[var(--kofi-border-strong)] bg-[var(--kofi-surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--kofi-ink)] placeholder:text-[var(--kofi-ink-subtle)] focus:border-[var(--kofi-accent)] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="kofi-order-notes"
                    className="mb-1.5 block text-xs font-medium text-[var(--kofi-ink)]"
                  >
                    Barista Notes{' '}
                    <span className="text-[var(--kofi-ink-subtle)] font-normal">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    id="kofi-order-notes"
                    rows={2}
                    maxLength={300}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Light ice, warm pastry, sleeve..."
                    className="w-full resize-none rounded-xl border border-[var(--kofi-border-strong)] bg-[var(--kofi-surface-elevated)] px-3.5 py-2 text-sm text-[var(--kofi-ink)] placeholder:text-[var(--kofi-ink-subtle)] focus:border-[var(--kofi-accent)] focus:outline-none"
                  />
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-xs leading-relaxed text-red-700 dark:text-red-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>

        {/* Footer Totals & Submit */}
        {items.length > 0 && !receipt && (
          <div className="border-t border-[var(--kofi-border)] bg-[var(--kofi-surface)] px-6 py-5">
            <div className="mb-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-[var(--kofi-ink-muted)]">
                <span>Subtotal</span>
                <span className="font-mono-tech">{formatUsd(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--kofi-ink-muted)]">
                <span>Tax (8%)</span>
                <span className="font-mono-tech">{formatUsd(tax)}</span>
              </div>
              <div className="flex justify-between pt-1 text-base font-semibold text-[var(--kofi-ink)]">
                <span>Total</span>
                <span className="font-mono-tech">{formatUsd(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="kofi-order-form"
              disabled={submitting}
              className="w-full rounded-full bg-[var(--kofi-accent)] px-5 py-3 text-sm font-semibold tracking-wide text-[var(--kofi-accent-contrast)] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'Sending to Bar...'
                : `Place Pickup Order · ${formatUsd(total)}`}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
