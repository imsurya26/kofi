import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export interface FadeContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  container?: string | HTMLElement | null;
  effect?: 'fade' | 'focus' | 'develop' | 'dissolve' | 'mist' | 'pixel' | string;
  blur?: boolean | number;
  duration?: number;
  ease?: string;
  delay?: number;
  threshold?: number;
  initialOpacity?: number;
  stagger?: number;
  staggerFrom?: 'start' | 'end' | 'center' | 'edges' | 'random' | number;
  trigger?: 'scroll' | 'mount';
  once?: boolean;
  exit?: boolean;
  scrub?: boolean | number;
  disappearAfter?: number;
  disappearDuration?: number;
  disappearEase?: string;
  onStart?: () => void;
  onComplete?: () => void;
  onDisappearanceComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

declare const FadeContent: (props: FadeContentProps) => React.JSX.Element;
export default FadeContent;
