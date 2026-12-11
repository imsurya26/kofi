'use client';

/* eslint-disable react/no-unknown-property */
import { Component, Suspense, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useFBX, useGLTF } from '@react-three/drei';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import * as THREE from 'three';
import { createKofiCoffeeObject } from './kofiCoffeeModel';

const FOV = 30;
const INTRO_SECONDS = 1.3;
const DRAG_SPEED = 0.0065;
const PITCH_LIMIT = (65 * Math.PI) / 180;

const toRadians = degrees => (degrees * Math.PI) / 180;

const measured = new WeakMap();
const announced = new WeakSet();

const measure = object => {
  if (measured.has(object)) return measured.get(object);
  const box = new THREE.Box3().setFromObject(object);
  const extent = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = 2 / Math.max(extent.x, extent.y, extent.z, 0.0001);
  const bounds = { scale, center, radius: (extent.length() / 2) * scale, floor: (extent.y / 2) * scale };
  measured.set(object, bounds);
  return bounds;
};

const disposeObject3D = root => {
  if (!root) return;
  const geometries = new Set();
  const materials = new Set();
  root.traverse(child => {
    if (child.geometry) geometries.add(child.geometry);
    if (child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach(mat => mat && materials.add(mat));
      } else {
        materials.add(child.material);
      }
    }
  });
  geometries.forEach(geometry => geometry.dispose?.());
  materials.forEach(material => {
    Object.values(material).forEach(value => {
      if (value && typeof value.dispose === 'function' && value.isTexture) {
        value.dispose();
      }
    });
    material.dispose?.();
  });
};

const checkWebGLSupport = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
};

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const GltfModel = ({ url, children }) => {
  const { scene } = useGLTF(url, true, true);
  const object = useMemo(() => scene.clone(true), [scene]);
  return children(object);
};

const FbxModel = ({ url, children }) => {
  const fbx = useFBX(url);
  const object = useMemo(() => fbx.clone(true), [fbx]);
  return children(object);
};

const ObjModel = ({ url, children }) => {
  const obj = useLoader(OBJLoader, url);
  const object = useMemo(() => obj.clone(true), [obj]);
  return children(object);
};

const Model = ({ url, children }) => {
  const extension = url.split('?')[0].split('.').pop().toLowerCase();
  if (extension === 'fbx') return <FbxModel url={url}>{children}</FbxModel>;
  if (extension === 'obj') return <ObjModel url={url}>{children}</ObjModel>;
  return <GltfModel url={url}>{children}</GltfModel>;
};

const ProceduralModel = ({ proceduralModel, children }) => {
  const [object, setObject] = useState(null);

  useEffect(() => {
    const built =
      typeof proceduralModel === 'function'
        ? proceduralModel()
        : proceduralModel === 'kofi-pour-over'
          ? createKofiCoffeeObject()
          : null;
    setObject(built);
    return () => {
      setObject(null);
      disposeObject3D(built);
    };
  }, [proceduralModel]);

  if (!object) return null;
  return children(object);
};

const Exposure = ({ value }) => {
  const gl = useThree(state => state.gl);
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => {
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = value;
    invalidate();
  }, [gl, value, invalidate]);
  return null;
};

const Refresh = () => {
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => {
    invalidate();
  });
  return null;
};

const KofiStudioEnvironment = ({ intensity }) => (
  <Environment resolution={256} frames={1} environmentIntensity={intensity}>
    <Lightformer
      form="rect"
      intensity={2.25}
      color="#fff6ea"
      position={[0, 5, 1.2]}
      rotation={[Math.PI / 2, 0, 0]}
      scale={[10, 6, 1]}
    />
    <Lightformer
      form="rect"
      intensity={2.4}
      color="#f0be84"
      position={[5, 2.2, 3]}
      rotation={[0, -Math.PI / 3, 0]}
      scale={[4, 6, 1]}
    />
    <Lightformer
      form="rect"
      intensity={1.35}
      color="#f6eee2"
      position={[-5, 1.6, 2]}
      rotation={[0, Math.PI / 2.5, 0]}
      scale={[5, 5, 1]}
    />
    <Lightformer
      form="ring"
      intensity={1.4}
      color="#d69b63"
      position={[0, 2, -5]}
      scale={[5, 5, 1]}
    />
    <Lightformer
      form="circle"
      intensity={0.55}
      color="#c8b099"
      position={[0, -4, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[8, 8, 1]}
    />
  </Environment>
);

const Lighting = ({ environment, intensity }) => {
  const previous = useRef(environment);
  useEffect(() => {
    previous.current = environment;
  });

  if (environment === 'none') {
    return <Refresh />;
  }

  if (environment === 'kofi-studio' || environment === 'studio') {
    return (
      <>
        <KofiStudioEnvironment intensity={intensity} />
        <Refresh />
      </>
    );
  }

  const fallback =
    previous.current !== environment &&
    previous.current !== 'none' &&
    previous.current !== 'kofi-studio' &&
    previous.current !== 'studio' ? (
      <Environment preset={previous.current} environmentIntensity={intensity} />
    ) : (
      <KofiStudioEnvironment intensity={intensity} />
    );

  return (
    <Suspense fallback={fallback}>
      <Environment preset={environment} environmentIntensity={intensity} />
      <Refresh />
    </Suspense>
  );
};

const Stage = ({ object, settingsRef, visibleRef, onReady }) => {
  const { camera, gl, size, invalidate } = useThree();
  const placeRef = useRef(null);
  const floatRef = useRef(null);
  const tiltRef = useRef(null);
  const spinRef = useRef(null);
  const fitRef = useRef(null);
  const bounds = useMemo(() => measure(object), [object]);
  const motionRef = useRef(null);

  if (!motionRef.current) {
    const s = settingsRef.current;
    motionRef.current = {
      yaw: toRadians(s.startAngle),
      pitch: toRadians(s.tilt),
      yawVelocity: 0,
      pitchVelocity: 0,
      zoom: 1,
      zoomGoal: 1,
      tiltX: 0,
      tiltY: 0,
      tiltGoalX: 0,
      tiltGoalY: 0,
      scroll: THREE.MathUtils.clamp(Number(s.scrollProgress) || 0, 0, 1),
      spinSpeed: 0,
      idle: 0,
      dragging: false,
      intro: s.intro === 'none' ? 1 : 0,
      clock: 0,
      reset: null
    };
  }
  const motion = motionRef.current;

  useEffect(() => {
    if (announced.has(object)) return;
    announced.add(object);
    onReady?.();
  }, [object, onReady]);

  useEffect(() => {
    const element = gl.domElement;
    const pointers = new Map();
    let pinchStart = 0;
    let zoomStart = 1;

    const wake = () => invalidate();

    const onDown = event => {
      const s = settingsRef.current;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, t: event.timeStamp });
      if (pointers.size === 2 && s.zoom) {
        const [a, b] = [...pointers.values()];
        pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
        zoomStart = motion.zoomGoal;
        motion.dragging = false;
      } else if (pointers.size === 1 && s.dragRotate && (event.pointerType !== 'mouse' || event.button === 0)) {
        motion.dragging = true;
        motion.yawVelocity = 0;
        motion.pitchVelocity = 0;
        element.setPointerCapture?.(event.pointerId);
        element.style.cursor = 'grabbing';
      }
      motion.idle = 0;
      wake();
    };

    const onMove = event => {
      const s = settingsRef.current;
      const rect = element.getBoundingClientRect();
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        motion.tiltGoalX = ny * s.hoverTilt * 0.6;
        motion.tiltGoalY = nx * s.hoverTilt;
      }
      const last = pointers.get(event.pointerId);
      if (last) {
        const dx = event.clientX - last.x;
        const dy = event.clientY - last.y;
        const elapsed = Math.max((event.timeStamp - last.t) / 1000, 1 / 240);
        last.x = event.clientX;
        last.y = event.clientY;
        last.t = event.timeStamp;
        if (pointers.size === 2 && s.zoom && pinchStart > 0) {
          const [a, b] = [...pointers.values()];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          motion.zoomGoal = THREE.MathUtils.clamp((zoomStart * distance) / pinchStart, s.minZoom, s.maxZoom);
        } else if (motion.dragging) {
          const m = motion;
          m.yaw += dx * DRAG_SPEED;
          m.yawVelocity = m.yawVelocity * 0.4 + ((dx * DRAG_SPEED) / elapsed) * 0.6;
          if (!s.turntable) {
            m.pitch = THREE.MathUtils.clamp(m.pitch + dy * DRAG_SPEED, -PITCH_LIMIT, PITCH_LIMIT);
            m.pitchVelocity = m.pitchVelocity * 0.4 + ((dy * DRAG_SPEED) / elapsed) * 0.6;
          }
          m.idle = 0;
        }
      }
      wake();
    };

    const onUp = event => {
      const last = pointers.get(event.pointerId);
      if (last && event.timeStamp - last.t > 80) {
        motion.yawVelocity = 0;
        motion.pitchVelocity = 0;
      }
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinchStart = 0;
      if (pointers.size === 0) {
        motion.dragging = false;
        element.style.cursor = '';
      }
      wake();
    };

    const onLeave = () => {
      motion.tiltGoalX = 0;
      motion.tiltGoalY = 0;
      wake();
    };

    const onWheel = event => {
      const s = settingsRef.current;
      if (!s.zoom || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      const m = motion;
      m.zoomGoal = THREE.MathUtils.clamp(m.zoomGoal * Math.exp(-event.deltaY * 0.01), s.minZoom, s.maxZoom);
      m.idle = 0;
      wake();
    };

    const onDoubleClick = () => {
      const s = settingsRef.current;
      if (!s.resetOnDoubleClick) return;
      const m = motion;
      const turns = Math.round((m.yaw - toRadians(s.startAngle)) / (Math.PI * 2));
      m.reset = { yaw: toRadians(s.startAngle) + turns * Math.PI * 2, pitch: toRadians(s.tilt) };
      m.zoomGoal = 1;
      m.yawVelocity = 0;
      m.pitchVelocity = 0;
      m.idle = 0;
      wake();
    };

    element.addEventListener('pointerdown', onDown);
    element.addEventListener('pointermove', onMove);
    element.addEventListener('pointerup', onUp);
    element.addEventListener('pointercancel', onUp);
    element.addEventListener('pointerleave', onLeave);
    element.addEventListener('wheel', onWheel, { passive: false });
    element.addEventListener('dblclick', onDoubleClick);
    return () => {
      element.removeEventListener('pointerdown', onDown);
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerup', onUp);
      element.removeEventListener('pointercancel', onUp);
      element.removeEventListener('pointerleave', onLeave);
      element.removeEventListener('wheel', onWheel);
      element.removeEventListener('dblclick', onDoubleClick);
    };
  }, [gl, invalidate, settingsRef, motion]);

  useFrame((_, delta) => {
    const place = placeRef.current;
    const floatGroup = floatRef.current;
    const tiltGroup = tiltRef.current;
    const spinGroup = spinRef.current;
    if (!place || !floatGroup || !tiltGroup || !spinGroup) return;
    const s = settingsRef.current;
    const m = motion;
    const dt = Math.min(delta, 0.05);
    m.clock += dt;
    m.idle += dt;
    const reduce = s.reducedMotion;

    if (m.intro < 1) m.intro = reduce ? 1 : Math.min(1, m.intro + dt / INTRO_SECONDS);
    const eased = 1 - Math.pow(1 - m.intro, 3);

    if (m.reset) {
      m.yaw += (m.reset.yaw - m.yaw) * (1 - Math.exp(-dt * 7));
      m.pitch += (m.reset.pitch - m.pitch) * (1 - Math.exp(-dt * 7));
      if (Math.abs(m.reset.yaw - m.yaw) < 0.001 && Math.abs(m.reset.pitch - m.pitch) < 0.001) m.reset = null;
    } else if (!m.dragging) {
      const decay = Math.exp(-dt * 4.5);
      m.yaw += m.yawVelocity * dt;
      m.pitch = THREE.MathUtils.clamp(m.pitch + m.pitchVelocity * dt, -PITCH_LIMIT, PITCH_LIMIT);
      m.yawVelocity *= decay;
      m.pitchVelocity *= decay;
      if (s.turntable) m.pitch += (toRadians(s.tilt) - m.pitch) * (1 - Math.exp(-dt * 4));
    }

    const spinning = s.autoRotate && !reduce && !m.dragging && m.idle > s.autoRotateDelay;
    m.spinSpeed += ((spinning ? s.autoRotateSpeed : 0) - m.spinSpeed) * (1 - Math.exp(-dt * 2));
    m.yaw += m.spinSpeed * dt;

    m.zoom += (m.zoomGoal - m.zoom) * (1 - Math.exp(-dt * 8));
    m.tiltX += (m.tiltGoalX - m.tiltX) * (1 - Math.exp(-dt * 6));
    m.tiltY += (m.tiltGoalY - m.tiltY) * (1 - Math.exp(-dt * 6));

    const scrollTarget = THREE.MathUtils.clamp(Number(s.scrollProgress) || 0, 0, 1);
    if (reduce) {
      m.scroll = scrollTarget;
    } else {
      m.scroll += (scrollTarget - m.scroll) * (1 - Math.exp(-dt * 10));
      if (Math.abs(scrollTarget - m.scroll) < 0.0004) m.scroll = scrollTarget;
    }

    const aspect = size.width / Math.max(size.height, 1);
    const halfView = Math.tan(toRadians(FOV) / 2);
    const fitDistance = bounds.radius / (Math.max(s.fit, 0.05) * halfView * Math.min(1, aspect));
    const distance = fitDistance / m.zoom;
    camera.position.set(0, 0, distance);
    camera.near = distance / 50;
    camera.far = distance * 50;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    const halfHeight = fitDistance * halfView;
    place.position.set(s.offsetX * halfHeight * aspect, s.offsetY * halfHeight, 0);

    const intro = s.intro;
    const rise = intro === 'rise' ? (1 - eased) * -0.45 : 0;
    const grow = intro === 'rise' ? 0.9 + 0.1 * eased : 1;
    const twist = intro === 'spin' ? (1 - eased) * -Math.PI * 1.2 : intro === 'rise' ? (1 - eased) * -0.5 : 0;
    const bob = reduce ? 0 : Math.sin(m.clock * 1.3) * s.float * 0.06;
    const scrollLift = reduce ? 0 : (m.scroll - 0.5) * 0.12;
    const scrollYaw = m.scroll * Math.PI * 1.15;
    const scrollPitch = reduce ? 0 : (m.scroll - 0.5) * 0.14;

    floatGroup.position.y = rise + bob + scrollLift;
    floatGroup.scale.setScalar(grow);
    tiltGroup.rotation.set(m.tiltX, m.tiltY, 0);
    spinGroup.rotation.set(m.pitch + scrollPitch, m.yaw + twist + scrollYaw, 0, 'YXZ');

    const settling =
      m.intro < 1 ||
      m.dragging ||
      !!m.reset ||
      Math.abs(scrollTarget - m.scroll) > 0.0005 ||
      Math.abs(m.yawVelocity) + Math.abs(m.pitchVelocity) > 0.0005 ||
      Math.abs(m.zoomGoal - m.zoom) > 0.0005 ||
      Math.abs(m.tiltGoalX - m.tiltX) + Math.abs(m.tiltGoalY - m.tiltY) > 0.0005 ||
      m.spinSpeed > 0.0005 ||
      (s.autoRotate && !reduce) ||
      (s.float > 0 && !reduce);
    if (settling && visibleRef.current) invalidate();
  });

  return (
    <group ref={placeRef}>
      <group ref={floatRef}>
        <group ref={tiltRef}>
          <group ref={spinRef}>
            <group
              ref={fitRef}
              scale={bounds.scale}
              position={[
                -bounds.center.x * bounds.scale,
                -bounds.center.y * bounds.scale,
                -bounds.center.z * bounds.scale
              ]}
            >
              <primitive object={object} />
            </group>
          </group>
        </group>
      </group>
      {settingsRef.current.shadow && (
        <ContactShadows
          position={[0, -bounds.floor - 0.08, 0]}
          opacity={settingsRef.current.shadowOpacity}
          scale={bounds.radius * 4}
          blur={2.6}
          far={bounds.floor * 2 + 0.5}
          resolution={512}
          color="#000000"
        />
      )}
    </group>
  );
};

const ModelViewer = ({
  url,
  proceduralModel,
  scrollProgress = 0,
  width = 400,
  height = 400,
  environment = 'kofi-studio',
  environmentIntensity = 1,
  exposure = 1,
  autoRotate = true,
  autoRotateSpeed = 0.4,
  autoRotateDelay = 2,
  dragRotate = true,
  turntable = false,
  zoom = true,
  minZoom = 0.7,
  maxZoom = 2,
  hoverTilt = 0.15,
  float = 0.3,
  shadow = true,
  shadowOpacity = 0.45,
  intro = 'rise',
  startAngle = -30,
  tilt = 10,
  offsetX = 0,
  offsetY = 0,
  fit = 0.8,
  resetOnDoubleClick = true,
  className = '',
  style,
  onModelLoaded,
  ref
}) => {
  const glRef = useRef(null);
  const invalidateRef = useRef(null);
  const containerRef = useRef(null);
  const visibleRef = useRef(true);
  const [ready, setReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(() => !checkWebGLSupport());

  const clampedScrollProgress = THREE.MathUtils.clamp(Number(scrollProgress) || 0, 0, 1);

  const settings = {
    scrollProgress: clampedScrollProgress,
    autoRotate,
    autoRotateSpeed,
    autoRotateDelay: Math.max(0, autoRotateDelay),
    dragRotate,
    turntable,
    zoom,
    minZoom: Math.min(minZoom, maxZoom),
    maxZoom: Math.max(minZoom, maxZoom),
    hoverTilt: Math.max(0, hoverTilt),
    float: Math.max(0, float),
    shadow,
    shadowOpacity,
    intro,
    startAngle,
    tilt,
    offsetX,
    offsetY,
    fit,
    resetOnDoubleClick,
    reducedMotion: typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useImperativeHandle(
    ref,
    () => ({
      capture: (type = 'image/png') => glRef.current?.domElement.toDataURL(type) ?? null
    }),
    []
  );

  useEffect(() => {
    setReady(false);
  }, [url, proceduralModel]);

  useEffect(() => {
    if (visibleRef.current) {
      invalidateRef.current?.();
    }
  }, [clampedScrollProgress]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const observer = new IntersectionObserver(entries => {
      visibleRef.current = entries.some(entry => entry.isIntersecting);
      if (visibleRef.current) invalidateRef.current?.();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const handleReady = useCallback(() => {
    setReady(true);
    onModelLoaded?.();
  }, [onModelLoaded]);

  const fallbackView = (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-[var(--kofi-border)] bg-[var(--kofi-surface-elevated)] ${className}`.trim()}
      style={{ width, height, ...style }}
    >
      <img
        src="/images/story-roastery-craft.png"
        alt="KOFI roastery craft and precision pour-over setup"
        className="h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-4 text-left text-[#f4ece1]">
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#e6bd90]">
          KOFI Roastery Study
        </p>
        <p className="mt-1 text-xs text-[#f4ece1]/90">
          Ribbed ivory ceramic pour-over dripper &amp; smoked glass carafe.
        </p>
      </div>
    </div>
  );

  if (webglFailed) {
    return fallbackView;
  }

  return (
    <ModelErrorBoundary fallback={fallbackView} onError={() => setWebglFailed(true)}>
      <div ref={containerRef} className={`relative ${className}`.trim()} style={{ width, height, ...style }}>
        <Canvas
          frameloop="demand"
          dpr={[1, 2]}
          camera={{ fov: FOV, position: [0, 0, 6], near: 0.01, far: 100 }}
          gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
          onCreated={state => {
            glRef.current = state.gl;
            invalidateRef.current = state.invalidate;
            state.gl.domElement.addEventListener(
              'webglcontextlost',
              event => {
                event.preventDefault();
                setWebglFailed(true);
              },
              { once: true }
            );
          }}
          style={{
            touchAction: 'pan-y',
            cursor: dragRotate ? 'grab' : 'default',
            opacity: ready || intro === 'none' ? 1 : 0,
            transition: intro === 'none' ? 'none' : 'opacity 0.6s ease'
          }}
        >
          <Exposure value={exposure} />
          <ambientLight intensity={0.35} />
          <directionalLight position={[3, 5, 4]} intensity={0.75} />
          <Lighting environment={environment} intensity={environmentIntensity} />
          <Suspense fallback={null}>
            {url ? (
              <Model url={url}>
                {object => (
                  <Stage object={object} settingsRef={settingsRef} visibleRef={visibleRef} onReady={handleReady} />
                )}
              </Model>
            ) : proceduralModel ? (
              <ProceduralModel proceduralModel={proceduralModel}>
                {object => (
                  <Stage object={object} settingsRef={settingsRef} visibleRef={visibleRef} onReady={handleReady} />
                )}
              </ProceduralModel>
            ) : null}
          </Suspense>
        </Canvas>
      </div>
    </ModelErrorBoundary>
  );
};

export default ModelViewer;
