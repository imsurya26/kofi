import { Marquee } from '@/components/magicui/Marquee';

const ROASTERY_NOTES = [
  'Ethiopia Yirgacheffe Washed V60 · Bergamot & White Peach',
  'KOFI Velvet Cortado · 18g Ristretto · 60°C Microfoam',
  'Yuzu Espresso Tonic · Kochi Citrus & Single-Origin Shot',
  'Colombia Huila Pink Bourbon · Blood Orange & Hibiscus',
  'Warm Cardamom Knots · Pulled Fresh at 07:30',
  'Uji Ceremonial Matcha · Stone-Milled First Harvest',
  'Drop Temp 204°C · Small-Batch Light-Medium Roast',
  '93°C Remineralized Water · Balanced Mineral Profile',
];

export function RoasteryMarquee() {
  return (
    <section
      aria-label="Daily roastery and bar notes"
      className="border-y border-[var(--kofi-border)] bg-[var(--kofi-surface)]/70 py-3"
    >
      <Marquee pauseOnHover className="[--duration:34s] [--gap:2rem] py-1">
        {ROASTERY_NOTES.map((note) => (
          <span
            key={note}
            className="inline-flex items-center gap-8 font-mono-tech text-xs tracking-[0.14em] uppercase text-[var(--kofi-ink-muted)]"
          >
            <span>{note}</span>
            <span
              aria-hidden="true"
              className="text-[var(--kofi-accent)] select-none"
            >
              ·
            </span>
          </span>
        ))}
      </Marquee>
    </section>
  );
}
