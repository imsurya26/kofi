import type { CSSProperties, Ref } from 'react';
import type * as THREE from 'three';

export interface ModelViewerHandle {
  capture: (type?: string) => string | null;
}

export interface ModelViewerProps {
  url?: string;
  proceduralModel?: 'kofi-pour-over' | (() => THREE.Object3D);
  scrollProgress?: number;
  width?: number | string;
  height?: number | string;
  environment?: 'kofi-studio' | 'studio' | 'none' | string;
  environmentIntensity?: number;
  exposure?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  autoRotateDelay?: number;
  dragRotate?: boolean;
  turntable?: boolean;
  zoom?: boolean;
  minZoom?: number;
  maxZoom?: number;
  hoverTilt?: number;
  float?: number;
  shadow?: boolean;
  shadowOpacity?: number;
  intro?: 'rise' | 'spin' | 'none' | string;
  startAngle?: number;
  tilt?: number;
  offsetX?: number;
  offsetY?: number;
  fit?: number;
  resetOnDoubleClick?: boolean;
  className?: string;
  style?: CSSProperties;
  onModelLoaded?: () => void;
  ref?: Ref<ModelViewerHandle>;
}

declare const ModelViewer: (props: ModelViewerProps) => React.JSX.Element;
export default ModelViewer;
