import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useKieranMotion';

const MAX_RIPPLES = 8;

const VERT_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uTexture;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uImageRes;
  uniform vec2 uPointer;
  uniform float uHover;
  uniform float uZoom;
  uniform vec4 uRipples[${MAX_RIPPLES}]; // (uv.x, uv.y, startTime, strength)

  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 res, vec2 imgRes) {
    float screenAspect = res.x / max(1.0, res.y);
    float imgAspect = imgRes.x / max(1.0, imgRes.y);
    vec2 scale = vec2(1.0);
    if (screenAspect > imgAspect) {
      scale.y = imgAspect / screenAspect;
    } else {
      scale.x = screenAspect / imgAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 uv = coverUv(vUv, uResolution, uImageRes);

    // Smooth optional focal zoom centered slightly toward cursor when active
    if (uZoom > 1.001) {
      vec2 center = mix(vec2(0.5), clamp(coverUv(uPointer, uResolution, uImageRes), 0.15, 0.85), uHover * 0.45);
      uv = (uv - center) / uZoom + center;
    }

    vec2 totalOffset = vec2(0.0);
    float crestGlow = 0.0;
    float aspect = uResolution.x / max(1.0, uResolution.y);

    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec4 rp = uRipples[i];
      if (rp.w > 0.001) {
        float age = uTime - rp.z;
        if (age >= 0.0 && age < 2.2) {
          vec2 rpCov = coverUv(rp.xy, uResolution, uImageRes);
          vec2 diff = uv - rpCov;
          diff.x *= aspect;
          float dist = length(diff);
          float radius = age * 0.72;
          float band = exp(-pow((dist - radius) * 11.0, 2.0));
          float decay = exp(-age * 1.95) * rp.w;
          float wave = sin((dist - radius) * 44.0) * band * decay;
          vec2 dir = dist > 0.0001 ? normalize(diff) : vec2(0.0);
          dir.x /= aspect;
          totalOffset += dir * wave * 0.032;
          crestGlow += abs(wave) * 0.55;
        }
      }
    }

    // Subtle pointer aerodynamic wake around cursor
    if (uHover > 0.01) {
      vec2 pCov = coverUv(uPointer, uResolution, uImageRes);
      vec2 pDiff = uv - pCov;
      pDiff.x *= aspect;
      float pDist = length(pDiff);
      float lens = exp(-pDist * pDist * 26.0) * uHover;
      totalOffset -= pDiff * lens * 0.025;
      crestGlow += lens * 0.08;
    }

    vec2 sampleUv = clamp(uv + totalOffset, 0.002, 0.998);
    // Subtle chromatic velocity split along active ripple wave crests
    float split = crestGlow * 0.0045;
    float r = texture2D(uTexture, clamp(sampleUv + vec2(split, 0.0), 0.002, 0.998)).r;
    float g = texture2D(uTexture, sampleUv).g;
    float b = texture2D(uTexture, clamp(sampleUv - vec2(split, 0.0), 0.002, 0.998)).b;

    vec3 col = vec3(r, g, b);
    col += vec3(0.906, 0.231, 0.141) * crestGlow * 0.12;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function RipplePhotoCanvas({
  src,
  alt,
  zoom = 1,
  aeroOverlay = false,
  className = '',
}: {
  src: string;
  alt: string;
  zoom?: number;
  aeroOverlay?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [cursorCoords, setCursorCoords] = useState({ x: 50, y: 50 });

  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const triggerPulseRef = useRef<(nx: number, ny: number, strength: number) => void>(() => {});

  useEffect(() => {
    if (reduced) {
      setFallback(true);
      setReady(false);
      return;
    }

    const container = hostRef.current;
    if (!container) return;

    let cancelled = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;
    let ro: ResizeObserver | null = null;
    let viewObs: IntersectionObserver | null = null;
    let inView = true;

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(240, container.clientHeight);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.className = 'absolute inset-0 h-full w-full block';
      container.appendChild(renderer.domElement);
    } catch {
      setFallback(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
    camera.position.z = 1;

    const rippleUniforms: THREE.Vector4[] = Array.from(
      { length: MAX_RIPPLES },
      () => new THREE.Vector4(0.5, 0.5, -10, 0)
    );
    let rippleWriteIdx = 0;

    const uniforms = {
      uTexture: { value: null as THREE.Texture | null },
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
      uImageRes: { value: new THREE.Vector2(1600, 1000) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uHover: { value: 0 },
      uZoom: { value: 1 },
      uRipples: { value: rippleUniforms },
    };

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT_SHADER,
      fragmentShader: FRAG_SHADER,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(geo, mat);
    scene.add(quad);

    const texLoader = new THREE.TextureLoader();
    let loadedTex: THREE.Texture | null = null;
    const startMs = performance.now();
    let lastTrailTime = -10;
    let lastTrailX = 0.5;
    let lastTrailY = 0.5;
    let hoverTarget = 0;
    let dirtyUntilMs = performance.now() + 2600;

    const spawnRipple = (nx: number, ny: number, strength: number) => {
      const t = (performance.now() - startMs) / 1000;
      rippleUniforms[rippleWriteIdx].set(nx, ny, t, strength);
      rippleWriteIdx = (rippleWriteIdx + 1) % MAX_RIPPLES;
      dirtyUntilMs = Math.max(dirtyUntilMs, performance.now() + 2300);
    };
    triggerPulseRef.current = spawnRipple;

    texLoader.load(
      src,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        loadedTex = tex;
        uniforms.uTexture.value = tex;
        if (tex.image && tex.image.width && tex.image.height) {
          uniforms.uImageRes.value.set(tex.image.width, tex.image.height);
        }
        setFallback(false);
        setReady(true);
        // Subtle entrance shockwave across the circuit asphalt on load
        spawnRipple(0.5, 0.5, 0.95);
        renderer?.render(scene, camera);
      },
      undefined,
      () => {
        if (!cancelled) setFallback(true);
      }
    );

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
      uniforms.uPointer.value.set(nx, ny);
      hoverTarget = 1;
      dirtyUntilMs = Math.max(dirtyUntilMs, performance.now() + 900);

      if (reticleRef.current) {
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        reticleRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      setCursorCoords({ x: Math.round(nx * 100), y: Math.round((1 - ny) * 100) });

      const nowSec = (performance.now() - startMs) / 1000;
      const moveDist = Math.hypot(nx - lastTrailX, ny - lastTrailY);
      if (moveDist > 0.045 && nowSec - lastTrailTime > 0.075) {
        lastTrailTime = nowSec;
        lastTrailX = nx;
        lastTrailY = ny;
        spawnRipple(nx, ny, 0.42);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
      spawnRipple(nx, ny, 1.35);
    };

    const onPointerEnter = () => {
      hoverTarget = 1;
      setHovering(true);
      dirtyUntilMs = Math.max(dirtyUntilMs, performance.now() + 800);
    };

    const onPointerLeave = () => {
      hoverTarget = 0;
      setHovering(false);
      dirtyUntilMs = Math.max(dirtyUntilMs, performance.now() + 800);
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointerenter', onPointerEnter);
    container.addEventListener('pointerleave', onPointerLeave);

    ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || !renderer) return;
      const w = Math.max(240, Math.floor(entry.contentRect.width));
      const h = Math.max(200, Math.floor(entry.contentRect.height));
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
      dirtyUntilMs = Math.max(dirtyUntilMs, performance.now() + 300);
    });
    ro.observe(container);

    if (typeof IntersectionObserver !== 'undefined') {
      viewObs = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
        },
        { rootMargin: '120px 0px' }
      );
      viewObs.observe(container);
    }

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!inView || document.hidden || !renderer || !uniforms.uTexture.value) return;

      const nowMs = performance.now();
      const needZoomLerp = Math.abs(uniforms.uZoom.value - zoomRef.current) > 0.002;
      const needHoverLerp = Math.abs(uniforms.uHover.value - hoverTarget) > 0.005;

      if (nowMs <= dirtyUntilMs || needZoomLerp || needHoverLerp) {
        uniforms.uTime.value = (nowMs - startMs) / 1000;
        uniforms.uHover.value += (hoverTarget - uniforms.uHover.value) * 0.14;
        uniforms.uZoom.value += (zoomRef.current - uniforms.uZoom.value) * 0.12;
        renderer.render(scene, camera);
      }
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointerenter', onPointerEnter);
      container.removeEventListener('pointerleave', onPointerLeave);
      ro?.disconnect();
      viewObs?.disconnect();
      geo.dispose();
      mat.dispose();
      loadedTex?.dispose();
      if (renderer) {
        const dom = renderer.domElement;
        renderer.dispose();
        if (dom.parentNode === container) container.removeChild(dom);
      }
    };
  }, [src, reduced]);

  return (
    <div
      ref={hostRef}
      className={`group relative overflow-hidden bg-[#020816] select-none ${className}`}
    >
      {/* Clean native fallback / instant first-paint photo */}
      <img
        src={src}
        alt={alt}
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          ready && !fallback ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Toggleable Wind-Tunnel Aerodynamic Streamline Overlay */}
      {aeroOverlay && (
        <svg
          viewBox="0 0 800 500"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full opacity-75 mix-blend-screen"
        >
          <defs>
            <linearGradient id="aero-flow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(56,189,248,0)" />
              <stop offset="45%" stopColor="rgba(56,189,248,0.75)" />
              <stop offset="78%" stopColor="rgba(231,59,36,0.9)" />
              <stop offset="100%" stopColor="rgba(231,59,36,0)" />
            </linearGradient>
          </defs>
          {[75, 145, 225, 305, 385, 445].map((y, idx) => (
            <path
              key={y}
              d={`M -40 ${y} C 180 ${y - 28 + idx * 7}, 420 ${y + 34 - idx * 5}, 840 ${y - 12}`}
              fill="none"
              stroke="url(#aero-flow-grad)"
              strokeWidth={idx % 2 === 0 ? '2.2' : '1.4'}
              strokeDasharray="140 80"
            >
              {!reduced && (
                <animate
                  attributeName="stroke-dashoffset"
                  from="220"
                  to="0"
                  dur={`${1.35 + idx * 0.18}s`}
                  repeatCount="indefinite"
                />
              )}
            </path>
          ))}
        </svg>
      )}

      {/* Live Machined Corner Crosshair Reticle Following Cursor */}
      {!reduced && (
        <div
          ref={reticleRef}
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 z-20 transition-opacity duration-200 ${
            hovering ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="relative h-20 w-20 rounded-full border border-[#E73B24]/70 bg-[#38BDF8]/5 shadow-[0_0_24px_rgba(231,59,36,0.28)]">
            <span className="absolute top-1/2 left-0 h-px w-3 -translate-y-1/2 bg-[#E73B24]" />
            <span className="absolute top-1/2 right-0 h-px w-3 -translate-y-1/2 bg-[#E73B24]" />
            <span className="absolute top-0 left-1/2 h-3 w-px -translate-x-1/2 bg-[#E73B24]" />
            <span className="absolute bottom-0 left-1/2 h-3 w-px -translate-x-1/2 bg-[#E73B24]" />
          </div>
          <div className="mt-1.5 flex items-center justify-center">
            <span className="pit-chamfer-sm bg-[#020816]/90 px-2 py-0.5 font-mono-data text-[9px] tracking-[0.14em] text-[#F2F4F8] tabular-nums">
              X:{cursorCoords.x} Y:{cursorCoords.y} · PULSE
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
