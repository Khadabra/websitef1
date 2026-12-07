import { useEffect, useRef, useState } from 'react';
import { animate, motionValue } from 'motion';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useKieranMotion';

function highResolutionMix(globeAmount: number) {
  const amount = Math.max(globeAmount, 0);
  const start = 0.005;
  const end = 0.04;
  const t = Math.min(1, Math.max(0, (amount - start) / (end - start)));
  return 1 - t * t * (3 - 2 * t);
}

interface LoadedPhoto {
  width: number;
  height: number;
  pixels: Uint8ClampedArray;
  map: THREE.Texture;
}

function loadPhoto(url: string): Promise<LoadedPhoto> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.onload = () => {
      // Sample pixels on a lightweight <=280px canvas (10x+ faster CPU readback) while keeping full-res texture
      const maxSampleW = 280;
      const scale = Math.min(1, maxSampleW / Math.max(1, image.naturalWidth));
      const sampleW = Math.max(1, Math.round(image.naturalWidth * scale));
      const sampleH = Math.max(1, Math.round(image.naturalHeight * scale));
      const source = document.createElement('canvas');
      source.width = sampleW;
      source.height = sampleH;
      const context = source.getContext('2d', { willReadFrequently: true });
      if (!context) {
        reject(new Error('2D context unavailable'));
        return;
      }
      context.drawImage(image, 0, 0, sampleW, sampleH);
      const map = new THREE.Texture(image);
      map.colorSpace = THREE.SRGBColorSpace;
      map.needsUpdate = true;
      resolve({
        width: sampleW,
        height: sampleH,
        pixels: context.getImageData(0, 0, sampleW, sampleH).data,
        map,
      });
    };
    image.onerror = () => reject(new Error(`Failed to load portrait: ${url}`));
    image.src = url;
  });
}

const VERT_SHADER = /* glsl */ `
  attribute vec3 aImagePos;
  attribute vec3 aGlobePos;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aSpeed;

  uniform float uGlobe;
  uniform float uTime;
  uniform vec2 uParticleSize;

  varying vec3 vColor;

  void main() {
    vColor = aColor;
    vec3 turbulence = vec3(
      sin(uTime * (aSpeed + 0.6) + aPhase) * 0.055,
      cos(uTime * (aSpeed + 0.37) + aPhase * 1.71) * 0.045,
      sin(uTime * (aSpeed + 0.22) + aPhase * 2.13) * 0.055
    );
    vec3 center = mix(aImagePos, aGlobePos + turbulence, uGlobe);
    vec3 worldPos = center + vec3(position.xy * uParticleSize, 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
  }
`;

const FRAG_SHADER = /* glsl */ `
  varying vec3 vColor;
  void main() {
    gl_FragColor = vec4(vColor, 1.0);
  }
`;

export function InteractiveDriverCanvas({
  src,
  alt,
  scrollScatterRef,
  className = '',
}: {
  src: string;
  alt: string;
  scrollScatterRef?: React.MutableRefObject<number>;
  className?: string;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = useReducedMotion();
  const [scattered, setScattered] = useState(false);
  const scatteredRef = useRef(false);
  scatteredRef.current = scattered;
  const [webglReady, setWebglReady] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);

  const globeValueRef = useRef<ReturnType<typeof motionValue<number>> | null>(null);
  if (!globeValueRef.current) {
    globeValueRef.current = motionValue(0);
  }

  useEffect(() => {
    setScattered(false);
    globeValueRef.current?.jump(0);
  }, [src]);

  useEffect(() => {
    if (reduced) {
      setFallbackMode(true);
      setWebglReady(false);
      return;
    }

    const rawStage = stageRef.current;
    const rawCanvas = canvasRef.current;
    if (!rawStage || !rawCanvas) return;

    const hostEl: HTMLDivElement = rawStage;
    const targetCanvas: HTMLCanvasElement = rawCanvas;

    let cancelled = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let ro: ResizeObserver | null = null;
    let rafId = 0;
    let cleanupTexture: THREE.Texture | null = null;
    let cleanupGeos: THREE.BufferGeometry[] = [];
    let cleanupMats: THREE.Material[] = [];

    const globeVal = globeValueRef.current!;
    const globeYaw = Math.PI * 0.25;
    const COLUMNS = 140;
    let isInView = false;
    let hasBooted = false;
    let isLooping = false;
    let startLoopFn: (() => void) | null = null;
    let stopLoopFn: (() => void) | null = null;

    const viewObs =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isInView = entry.isIntersecting;
              if (isInView && !hasBooted) {
                hasBooted = true;
                boot();
              } else if (isInView && !document.hidden) {
                startLoopFn?.();
              } else if (!isInView) {
                stopLoopFn?.();
              }
            },
            { rootMargin: '420px 0px' }
          )
        : null;
    viewObs?.observe(hostEl);

    const onVisibility = () => {
      if (document.hidden) stopLoopFn?.();
      else if (isInView) startLoopFn?.();
    };
    document.addEventListener('visibilitychange', onVisibility);

    async function boot() {
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: targetCanvas,
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const photo = await loadPhoto(src);
        if (cancelled) {
          photo.map.dispose();
          renderer.dispose();
          return;
        }
        cleanupTexture = photo.map;

        const imageAspect = photo.width / Math.max(1, photo.height);
        const rows = Math.max(1, Math.round(COLUMNS / imageAspect));

        // Sample ONLY non-transparent foreground pixels so dark studio canvas stays unobstructed
        const validSamples: { x: number; y: number; r: number; g: number; b: number }[] = [];
        const tmpColor = new THREE.Color();

        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < COLUMNS; col++) {
            const sampleX = Math.min(
              photo.width - 1,
              Math.floor(((col + 0.5) / COLUMNS) * photo.width)
            );
            const sampleY = Math.min(
              photo.height - 1,
              Math.floor(((row + 0.5) / rows) * photo.height)
            );
            const pixelIdx = (sampleY * photo.width + sampleX) * 4;
            if (photo.pixels[pixelIdx + 3] > 48) {
              tmpColor.setRGB(
                photo.pixels[pixelIdx] / 255,
                photo.pixels[pixelIdx + 1] / 255,
                photo.pixels[pixelIdx + 2] / 255,
                THREE.SRGBColorSpace
              );
              validSamples.push({
                x: (col + 0.5) / COLUMNS,
                y: (row + 0.5) / rows,
                r: tmpColor.r,
                g: tmpColor.g,
                b: tmpColor.b,
              });
            }
          }
        }

        const count = Math.max(1, validSamples.length);
        const imagePositions = new Float32Array(count * 3);
        const globePositions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const phases = new Float32Array(count);
        const speeds = new Float32Array(count);

        for (let i = 0; i < validSamples.length; i++) {
          const s = validSamples[i];
          const off = i * 3;
          colors[off] = s.r;
          colors[off + 1] = s.g;
          colors[off + 2] = s.b;
          phases[i] = Math.random() * Math.PI * 2;
          speeds[i] = 0.75 + Math.random() * 0.45;
        }

        const planeBase = new THREE.PlaneGeometry(1, 1);
        const instancedGeo = new THREE.InstancedBufferGeometry();
        instancedGeo.index = planeBase.index;
        instancedGeo.setAttribute('position', planeBase.getAttribute('position'));
        instancedGeo.setAttribute('uv', planeBase.getAttribute('uv'));
        planeBase.dispose();
        instancedGeo.instanceCount = count;

        const imgAttr = new THREE.InstancedBufferAttribute(imagePositions, 3);
        const globeAttr = new THREE.InstancedBufferAttribute(globePositions, 3);
        instancedGeo.setAttribute('aImagePos', imgAttr);
        instancedGeo.setAttribute('aGlobePos', globeAttr);
        instancedGeo.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
        instancedGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
        instancedGeo.setAttribute('aSpeed', new THREE.InstancedBufferAttribute(speeds, 1));

        const particleMat = new THREE.ShaderMaterial({
          vertexShader: VERT_SHADER,
          fragmentShader: FRAG_SHADER,
          uniforms: {
            uGlobe: { value: 0 },
            uTime: { value: 0 },
            uParticleSize: { value: new THREE.Vector2(0.01, 0.01) },
          },
          transparent: false,
          depthTest: false,
        });

        const particleMesh = new THREE.Mesh(instancedGeo, particleMat);
        particleMesh.frustumCulled = false;

        const photoGeo = new THREE.PlaneGeometry(1, 1);
        const photoMat = new THREE.MeshBasicMaterial({
          map: photo.map,
          toneMapped: false,
          transparent: true,
          depthWrite: false,
          depthTest: false,
          opacity: 1,
        });
        const photoMesh = new THREE.Mesh(photoGeo, photoMat);
        photoMesh.renderOrder = 1;

        cleanupGeos = [instancedGeo, photoGeo];
        cleanupMats = [particleMat, photoMat];

        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
        camera.position.z = 4;
        scene.add(particleMesh);
        scene.add(photoMesh);

        const layoutParticles = (aspect: number) => {
          const imageHalfHeight = Math.min(0.88, (0.92 * aspect) / imageAspect);
          const imageHalfWidth = imageHalfHeight * imageAspect;
          const globeRadius = Math.min(0.62, aspect * 0.78);
          const yawCos = Math.cos(globeYaw);
          const yawSin = Math.sin(globeYaw);
          const tilt = -0.25;

          for (let i = 0; i < validSamples.length; i++) {
            const s = validSamples[i];
            const sphereY = 1 - (i / Math.max(validSamples.length - 1, 1)) * 2;
            const ringRadius = Math.sqrt(Math.max(0, 1 - sphereY * sphereY));
            const angle = i * 2.39996323;
            const sphereX = Math.cos(angle) * ringRadius;
            const sphereZ = Math.sin(angle) * ringRadius;
            const spunX = sphereX * yawCos + sphereZ * yawSin;
            const spunZ = -sphereX * yawSin + sphereZ * yawCos;

            imgAttr.setXYZ(
              i,
              (s.x - 0.5) * imageHalfWidth * 2,
              (0.5 - s.y) * imageHalfHeight * 2,
              0
            );
            globeAttr.setXYZ(
              i,
              spunX * globeRadius,
              (sphereY * Math.cos(tilt) - spunZ * Math.sin(tilt)) * globeRadius,
              (sphereY * Math.sin(tilt) + spunZ * Math.cos(tilt)) * globeRadius
            );
          }
          imgAttr.needsUpdate = true;
          globeAttr.needsUpdate = true;
          particleMat.uniforms.uParticleSize.value.set(
            ((imageHalfWidth * 2) / COLUMNS) * 1.18,
            ((imageHalfHeight * 2) / rows) * 1.18
          );
          photoMesh.scale.set(imageHalfWidth * 2, imageHalfHeight * 2, 1);
        };

        const handleResize = () => {
          if (!renderer) return;
          const width = Math.max(hostEl.clientWidth, 1);
          const height = Math.max(hostEl.clientHeight, 1);
          const aspect = width / height;
          renderer.setSize(width, height, false);
          camera.left = -aspect;
          camera.right = aspect;
          camera.top = 1;
          camera.bottom = -1;
          camera.updateProjectionMatrix();
          layoutParticles(aspect);
        };

        ro = new ResizeObserver(handleResize);
        ro.observe(hostEl);
        handleResize();

        const startT = performance.now();
        const tick = (now: number) => {
          if (cancelled || !isInView || document.hidden) {
            isLooping = false;
            return;
          }
          const clickGlobe = globeVal.get();
          const scrollGlobe = scrollScatterRef ? scrollScatterRef.current : 0;
          const gv = Math.min(
            1,
            Math.max(clickGlobe, scatteredRef.current ? clickGlobe : scrollGlobe)
          );
          particleMat.uniforms.uGlobe.value = gv;
          particleMat.uniforms.uTime.value = (now - startT) / 1000;
          photoMat.opacity = highResolutionMix(gv);
          renderer?.render(scene, camera);
          rafId = requestAnimationFrame(tick);
        };

        startLoopFn = () => {
          if (cancelled || isLooping || !isInView || document.hidden) return;
          isLooping = true;
          rafId = requestAnimationFrame(tick);
        };
        stopLoopFn = () => {
          isLooping = false;
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        };

        // Render 1 initial frame cleanly, then only loop while visible
        renderer.render(scene, camera);
        startLoopFn();

        if (!cancelled) {
          setFallbackMode(false);
          setWebglReady(true);
        }
      } catch {
        if (!cancelled) {
          setFallbackMode(true);
          setWebglReady(false);
        }
      }
    }

    if (!viewObs) {
      hasBooted = true;
      isInView = true;
      boot();
    }

    return () => {
      cancelled = true;
      stopLoopFn?.();
      cancelAnimationFrame(rafId);
      viewObs?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      ro?.disconnect();
      cleanupTexture?.dispose();
      cleanupGeos.forEach((g) => g.dispose());
      cleanupMats.forEach((m) => m.dispose());
      renderer?.dispose();
      setWebglReady(false);
    };
  }, [src, reduced, scrollScatterRef]);

  const handleToggleMorph = () => {
    const next = !scattered;
    setScattered(next);
    if (!reduced && globeValueRef.current) {
      animate(globeValueRef.current, next ? 1 : 0, {
        type: 'spring',
        stiffness: next ? 110 : 75,
        damping: 18,
        mass: 0.95,
      });
    }
  };

  return (
    <div
      ref={stageRef}
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${className}`}
    >
      {/* Keep pixel-aligned base portrait rendered cleanly until WebGL canvas takes over */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onClick={handleToggleMorph}
        className={`relative z-10 h-[88%] w-[92%] cursor-pointer object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.92)] transition-all duration-200 ${
          webglReady && !fallbackMode
            ? 'pointer-events-none opacity-0'
            : scattered && !reduced
              ? 'scale-95 opacity-60 blur-xl'
              : 'scale-100 opacity-100 blur-0'
        }`}
      />

      <canvas
        ref={canvasRef}
        role="button"
        tabIndex={0}
        aria-pressed={scattered}
        aria-label={
          scattered
            ? `${alt}: particle cloud active, click or press Enter to focus`
            : `${alt}: click or press Enter to scatter into aerodynamic particles`
        }
        onClick={handleToggleMorph}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggleMorph();
          }
        }}
        className={`absolute inset-0 z-20 h-full w-full cursor-pointer transition-opacity duration-300 ${
          webglReady && !fallbackMode ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <button
        type="button"
        onClick={handleToggleMorph}
        className="pit-chamfer-sm absolute bottom-5 left-6 z-30 inline-flex min-h-[36px] items-center gap-2 border border-[#F2F4F8]/20 bg-[#000000]/75 px-3 font-mono-data text-[10px] uppercase tracking-[0.14em] text-[#A8B2C1] transition-colors hover:border-[#E73B24] hover:text-[#F2F4F8]"
      >
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 rounded-full ${scattered ? 'bg-[#E73B24]' : 'bg-[#F2F4F8]/60'}`}
        />
        <span>{scattered ? 'Refocus Portrait' : 'Click Portrait · Particle Blur'}</span>
      </button>
    </div>
  );
}
