import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import { useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import { cn } from '@/lib/utils';

export interface CardSpotlightProps extends HTMLAttributes<HTMLDivElement> {
  radius?: number;
  color?: string;
  children: ReactNode;
  className?: string;
}

export function CardSpotlight({
  children,
  radius = 350,
  color = 'var(--kofi-spotlight, rgba(154, 87, 41, 0.14))',
  className,
  onMouseMove,
  onMouseEnter,
  onMouseLeave,
  ...props
}: CardSpotlightProps) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [isHovering, setIsHovering] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const maskImage = useMotionTemplate`
    radial-gradient(
      ${radius}px circle at ${mouseX}px ${mouseY}px,
      white,
      transparent 80%
    )
  `;

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    if (!prefersReducedMotion) {
      const { left, top } = event.currentTarget.getBoundingClientRect();
      mouseX.set(event.clientX - left);
      mouseY.set(event.clientY - top);
    }
    onMouseMove?.(event);
  }

  function handleMouseEnter(event: MouseEvent<HTMLDivElement>) {
    setIsHovering(true);
    onMouseEnter?.(event);
  }

  function handleMouseLeave(event: MouseEvent<HTMLDivElement>) {
    setIsHovering(false);
    onMouseLeave?.(event);
  }

  return (
    <div
      className={cn(
        'group/spotlight relative isolate overflow-hidden rounded-xl border border-[var(--kofi-border)] bg-[var(--kofi-surface-elevated)] p-6 transition-colors duration-300',
        className
      )}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute -inset-px -z-10 rounded-[inherit] transition-opacity duration-300',
            isHovering ? 'opacity-100' : 'opacity-0'
          )}
          style={{
            backgroundColor: color,
            maskImage,
            WebkitMaskImage: maskImage,
          }}
        />
      )}
      {children}
    </div>
  );
}

export default CardSpotlight;
