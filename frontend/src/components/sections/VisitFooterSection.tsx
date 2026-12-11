import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { CardSpotlight } from '@/components/ui/CardSpotlight';
import { KOFIWordmark } from '@/components/KOFIWordmark';
import { KofiApiError, submitInquiry } from '@/lib/api';
import type {
  DataSourceMode,
  InquiryRecord,
  InquiryTopic,
  ShopProfile,
} from '@/types/kofi';

interface VisitFooterSectionProps {
  shop: ShopProfile;
  dataSource: DataSourceMode;
}

const TOPIC_OPTIONS: Array<{ value: InquiryTopic; label: string }> = [
  { value: 'tasting-flight', label: 'Tasting Flight Reservation' },
  { value: 'roast-club', label: 'Join the Roast Dispatch' },
  { value: 'private-cupping', label: 'Private Neighborhood Cupping' },
  { value: 'feedback', label: 'General Note & Feedback' },
];

export function VisitFooterSection({
  shop,
  dataSource,
}: VisitFooterSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<InquiryTopic>('tasting-flight');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<InquiryRecord | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (name.trim().length < 2) {
      setErrorMessage('Please enter your name (at least 2 characters).');
      return;
    }
    if (!email.trim().includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 5) {
      setErrorMessage('Please add a brief note (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const record = await submitInquiry({
        name: name.trim(),
        email: email.trim(),
        topic,
        ...(preferredDate.trim() ? { preferredDate: preferredDate.trim() } : {}),
        message: message.trim(),
      });
      setConfirmation(record);
      setMessage('');
      setPreferredDate('');
    } catch (error) {
      if (error instanceof KofiApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage(
          'Unable to send inquiry right now. Please try again shortly.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer
      id="visit"
      aria-labelledby="visit-heading"
      className="border-t border-[var(--kofi-border)] bg-[var(--kofi-surface)]/55 pt-20 pb-12 lg:pt-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <div className="max-w-2xl">
          <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[var(--kofi-accent)]">
            05 · Visit &amp; Roast Dispatch
          </p>
          <h2
            id="visit-heading"
            className="mt-2 font-display text-4xl font-semibold tracking-tight text-[var(--kofi-ink)] sm:text-5xl"
          >
            Pull Up a Chair at the Bar
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--kofi-ink-muted)]">
            Drop by for morning espresso and warm viennoiserie, or reserve a
            guided single-origin tasting flight with our roasters.
          </p>
        </div>

        {/* Two Balanced Spotlight Cards */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Card 1: Visit & Sample Hours */}
          <CardSpotlight
            color="var(--kofi-spotlight)"
            radius={380}
            className="flex flex-col justify-between rounded-2xl p-7 sm:p-8"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--kofi-accent)]">
                  Neighborhood Bar
                </span>
                <span className="rounded-full border border-[var(--kofi-border)] bg-[var(--kofi-surface)] px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--kofi-ink-subtle)]">
                  Sample Placeholder Info
                </span>
              </div>

              <h3 className="mt-3 font-display text-3xl font-semibold text-[var(--kofi-ink)]">
                Visit &amp; Sample Hours
              </h3>

              <dl className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--kofi-accent)]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-mono-tech text-[11px] uppercase tracking-[0.15em] text-[var(--kofi-ink-subtle)]">
                      Address
                    </dt>
                    <dd className="mt-1 font-medium text-[var(--kofi-ink)]">
                      {shop.address}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--kofi-accent)]"
                    aria-hidden="true"
                  />
                  <div className="w-full">
                    <dt className="font-mono-tech text-[11px] uppercase tracking-[0.15em] text-[var(--kofi-ink-subtle)]">
                      Opening Hours
                    </dt>
                    <dd className="mt-1.5 space-y-1.5">
                      {shop.hours.map((entry) => (
                        <div
                          key={entry.days}
                          className="flex justify-between gap-4 border-b border-dashed border-[var(--kofi-border)] pb-1.5 last:border-b-0 last:pb-0"
                        >
                          <span className="text-[var(--kofi-ink-muted)]">
                            {entry.days}
                          </span>
                          <span className="font-mono-tech text-xs font-medium text-[var(--kofi-ink)]">
                            {entry.hours}
                          </span>
                        </div>
                      ))}
                    </dd>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Phone
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--kofi-accent)]"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-mono-tech text-[11px] uppercase tracking-[0.15em] text-[var(--kofi-ink-subtle)]">
                        Bar Line
                      </dt>
                      <dd className="mt-0.5 font-mono-tech text-xs text-[var(--kofi-ink)]">
                        {shop.phone}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--kofi-accent)]"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-mono-tech text-[11px] uppercase tracking-[0.15em] text-[var(--kofi-ink-subtle)]">
                        Roastery Desk
                      </dt>
                      <dd className="mt-0.5 text-xs font-medium text-[var(--kofi-ink)]">
                        {shop.email}
                      </dd>
                    </div>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-7 flex items-start gap-2.5 rounded-xl border border-[var(--kofi-border)] bg-[var(--kofi-surface)]/80 p-3.5 text-xs leading-relaxed text-[var(--kofi-ink-muted)]">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--kofi-accent)]"
                aria-hidden="true"
              />
              <p>
                {shop.placeholderNotice}
              </p>
            </div>
          </CardSpotlight>

          {/* Card 2: Book a Tasting Flight or Join Roast Dispatch */}
          <CardSpotlight
            color="var(--kofi-spotlight)"
            radius={380}
            className="rounded-2xl p-7 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--kofi-accent)]">
                Cupping &amp; Dispatch
              </span>
              <span className="font-mono-tech text-[11px] text-[var(--kofi-ink-subtle)]">
                {dataSource === 'live' ? 'Live API Ready' : 'Static Demo Preview'}
              </span>
            </div>

            <h3 className="mt-3 font-display text-3xl font-semibold text-[var(--kofi-ink)]">
              Book a Tasting Flight or Join the Roast Dispatch
            </h3>

            {confirmation ? (
              <div className="mt-6 space-y-4 rounded-xl border border-[var(--kofi-sage)]/35 bg-[var(--kofi-sage)]/10 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--kofi-sage)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--kofi-sage)]">
                      Dispatch Received
                    </p>
                    <h4 className="mt-1 font-display text-2xl font-semibold text-[var(--kofi-ink)]">
                      Thank you, {confirmation.name}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--kofi-ink-muted)]">
                      We logged your{' '}
                      <span className="font-medium text-[var(--kofi-ink)]">
                        {TOPIC_OPTIONS.find((t) => t.value === confirmation.topic)
                          ?.label ?? confirmation.topic}
                      </span>{' '}
                      request
                      {confirmation.preferredDate
                        ? ` for ${confirmation.preferredDate}`
                        : ''}
                      . Confirmation notes will go to {confirmation.email}.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="rounded-full border border-[var(--kofi-border-strong)] px-4 py-2 text-xs font-medium text-[var(--kofi-ink)] hover:border-[var(--kofi-accent)] cursor-pointer"
                >
                  Send Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="kofi-inquiry-name"
                      className="mb-1.5 block text-xs font-medium text-[var(--kofi-ink)]"
                    >
                      Your Name <span className="text-[var(--kofi-accent)]">*</span>
                    </label>
                    <input
                      id="kofi-inquiry-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jordan Reyes"
                      className="w-full rounded-xl border border-[var(--kofi-border-strong)] bg-[var(--kofi-bg)] px-3.5 py-2.5 text-sm text-[var(--kofi-ink)] placeholder:text-[var(--kofi-ink-subtle)] focus:border-[var(--kofi-accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="kofi-inquiry-email"
                      className="mb-1.5 block text-xs font-medium text-[var(--kofi-ink)]"
                    >
                      Email Address <span className="text-[var(--kofi-accent)]">*</span>
                    </label>
                    <input
                      id="kofi-inquiry-email"
                      type="email"
                      required
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jordan@example.com"
                      className="w-full rounded-xl border border-[var(--kofi-border-strong)] bg-[var(--kofi-bg)] px-3.5 py-2.5 text-sm text-[var(--kofi-ink)] placeholder:text-[var(--kofi-ink-subtle)] focus:border-[var(--kofi-accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="kofi-inquiry-topic"
                      className="mb-1.5 block text-xs font-medium text-[var(--kofi-ink)]"
                    >
                      Interest
                    </label>
                    <select
                      id="kofi-inquiry-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value as InquiryTopic)}
                      className="w-full rounded-xl border border-[var(--kofi-border-strong)] bg-[var(--kofi-bg)] px-3.5 py-2.5 text-sm text-[var(--kofi-ink)] focus:border-[var(--kofi-accent)] focus:outline-none"
                    >
                      {TOPIC_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="kofi-inquiry-date"
                      className="mb-1.5 block text-xs font-medium text-[var(--kofi-ink)]"
                    >
                      Preferred Date{' '}
                      <span className="font-normal text-[var(--kofi-ink-subtle)]">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="kofi-inquiry-date"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full rounded-xl border border-[var(--kofi-border-strong)] bg-[var(--kofi-bg)] px-3.5 py-2.5 text-sm text-[var(--kofi-ink)] focus:border-[var(--kofi-accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="kofi-inquiry-message"
                    className="mb-1.5 block text-xs font-medium text-[var(--kofi-ink)]"
                  >
                    Tasting Notes or Message{' '}
                    <span className="text-[var(--kofi-accent)]">*</span>
                  </label>
                  <textarea
                    id="kofi-inquiry-message"
                    required
                    minLength={5}
                    maxLength={1500}
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Interested in Saturday morning single-origin flight for two, or weekly washed Ethiopian beans..."
                    className="w-full resize-none rounded-xl border border-[var(--kofi-border-strong)] bg-[var(--kofi-bg)] px-3.5 py-2.5 text-sm text-[var(--kofi-ink)] placeholder:text-[var(--kofi-ink-subtle)] focus:border-[var(--kofi-accent)] focus:outline-none"
                  />
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-red-700 dark:text-red-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--kofi-accent)] px-5 py-3 text-sm font-semibold tracking-wide text-[var(--kofi-accent-contrast)] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {submitting ? 'Sending Dispatch...' : 'Send Tasting / Dispatch Request'}
                </button>
              </form>
            )}
          </CardSpotlight>
        </div>

        {/* Restrained Editorial Footer */}
        <div className="mt-16 flex flex-col justify-between gap-8 border-t border-[var(--kofi-border)] pt-10 md:flex-row md:items-center">
          <div className="space-y-2">
            <KOFIWordmark showSubline />
            <p className="max-w-md text-xs leading-relaxed text-[var(--kofi-ink-subtle)]">
              Fictional sample neighborhood brand &amp; roastery details for
              demonstration. Edit address, hours, and social links in{' '}
              <code className="font-mono-tech">seed.ts</code> before publishing.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--kofi-ink-muted)]"
          >
            <a href="#hero" className="transition-colors hover:text-[var(--kofi-accent)]">
              Top
            </a>
            <a href="#featured" className="transition-colors hover:text-[var(--kofi-accent)]">
              Featured
            </a>
            <a href="#menu" className="transition-colors hover:text-[var(--kofi-accent)]">
              Menu
            </a>
            <a href="#story" className="transition-colors hover:text-[var(--kofi-accent)]">
              Craft
            </a>
            <a href="#journey" className="transition-colors hover:text-[var(--kofi-accent)]">
              Journey
            </a>
            <a href="#visit" className="transition-colors hover:text-[var(--kofi-accent)]">
              Visit
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
