import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  applyExplodeToGroup,
  ArtifactPreset,
  buildAeroHelmet,
  buildProceduralArtifact,
  createProceduralTextures,
  disposeThreeGroup,
  FinishId,
  setGroupWireframe,
} from './proceduralModels';

export interface ThreeModelItem {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  preset: ArtifactPreset;
  defaultScale: number;
  specs: { label: string; value: string }[];
  fallbackImage: string;
}

export function detectWebGLSupport(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof window === 'undefined') return { supported: false, isSoftwareGl: false };
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: false };
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /swiftshader|llvmpipe|software/i.test(rendererStr);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

function createShadowPlane(y: number, scale: number, opacity: number) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    g.addColorStop(0, 'rgba(0,0,0,0.55)');
    g.addColorStop(0.6, 'rgba(0,0,0,0.18)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(scale, scale),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  return {
    mesh,
    dispose: () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.MeshBasicMaterial).dispose();
      tex.dispose();
    },
  };
}

export interface HelmetPose {
  yaw: number;
  pitch: number;
  scale: number;
  lift: number;
}

export function HelmetStage({
  poseRef,
  finish = 'hyundai-blue',
  idleSpin = 0,
  cameraZ = 4.6,
  fallback = null,
  className = '',
}: {
  poseRef: React.MutableRefObject<HelmetPose>;
  finish?: FinishId;
  idleSpin?: number;
  cameraZ?: number;
  fallback?: ReactNode;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const glInfo = useMemo(() => detectWebGLSupport(), []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver((entries) => setInView(entries[0]?.isIntersecting ?? false), {
      rootMargin: '200px',
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !glInfo.supported || contextLost) return;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !glInfo.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(glInfo.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const onLost = (ev: Event) => {
      ev.preventDefault();
      setContextLost(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envRT = pmrem.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    room.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      30,
      el.clientWidth / Math.max(1, el.clientHeight),
      0.1,
      40
    );
    camera.position.set(0, 0.2, cameraZ);

    scene.add(new THREE.HemisphereLight(0xf2f4f8, 0x081f48, 0.8));
    const key = new THREE.DirectionalLight(0xfff4e4, 2);
    key.position.set(3.4, 4.2, 3.4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xe73b24, 1.4);
    rim.position.set(-3.6, 2, -3.2);
    scene.add(rim);

    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const helmet = buildAeroHelmet(
      finish,
      glInfo.isSoftwareGl,
      textures.brushedMetalBump,
      renderer.capabilities.getMaxAnisotropy()
    );
    helmet.scale.setScalar(0.86);
    const holder = new THREE.Group();
    holder.add(helmet);
    scene.add(holder);

    const shadow = createShadowPlane(-1.02, 3.6, 0.65);
    scene.add(shadow.mesh);

    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let progress = 0;
    let prev = performance.now();
    const start = prev;

    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.08);
      prev = now;
      const elapsed = (now - start) / 1000;

      if (inView) {
        progress = Math.min(1, progress + dt * 0.9);
        const pose = poseRef.current;
        const sm = progress * progress * progress * (progress * (progress * 6 - 15) + 10);
        const targetYaw = pose.yaw + elapsed * idleSpin;
        holder.rotation.y = THREE.MathUtils.damp(holder.rotation.y, targetYaw, 4.2, dt);
        holder.rotation.x = THREE.MathUtils.damp(holder.rotation.x, pose.pitch, 4.2, dt);
        const bob = Math.sin(elapsed * 0.9) * 0.025;
        holder.position.y = THREE.MathUtils.damp(holder.position.y, pose.lift + bob, 4, dt);
        const targetScale = pose.scale * (0.82 + 0.18 * sm);
        holder.scale.setScalar(THREE.MathUtils.damp(holder.scale.x, targetScale, 5, dt));
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      disposeThreeGroup(helmet);
      textures.dispose();
      shadow.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, [finish, idleSpin, cameraZ, glInfo, contextLost, inView, poseRef]);

  if (!glInfo.supported || contextLost) {
    return <div className={`absolute inset-0 ${className}`}>{fallback}</div>;
  }

  return <div ref={hostRef} className={`absolute inset-0 ${className}`} />;
}

const TOPO_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const TOPO_FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uScroll;
uniform vec2 uRes;
uniform vec2 uPointer;
uniform float uPointerStrength;
uniform vec3 uColor;
uniform float uIntensity;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.02 + 7.3;
    a *= 0.5;
  }
  return v;
}
void main() {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0) * 2.4;
  p.y += uScroll * 1.6;
  vec2 q = vec2(fbm(p * 0.9 + uTime * 0.03), fbm(p * 0.9 + 4.2 - uTime * 0.025));
  float h = fbm(p * 1.1 + q * 1.6);
  vec2 pp = (uPointer - 0.5) * vec2(aspect, 1.0) * 2.4;
  float d = length(p - pp);
  h += uPointerStrength * 0.22 * exp(-d * d * 2.4);
  float levels = 11.0;
  float x = h * levels;
  float line = abs(fract(x - 0.5) - 0.5) / max(fwidth(x), 1e-4);
  float a = 1.0 - smoothstep(0.0, 1.35, line);
  float idx = 1.0 - step(0.5, mod(floor(x + 0.5), 5.0));
  a *= mix(0.5, 1.0, idx);
  float fadeY = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
  gl_FragColor = vec4(uColor, a * fadeY * uIntensity);
}`;

export function TopoShaderCanvas({
  color = '#E73B24',
  intensity = 0.22,
  className = '',
}: {
  color?: string;
  intensity?: number;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const glInfo = useMemo(() => detectWebGLSupport(), []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver((e) => setInView(e[0]?.isIntersecting ?? false), {
      rootMargin: '120px',
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !glInfo.supported) return;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(1);
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 10);
    camera.position.set(0, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uRes: { value: new THREE.Vector2(el.clientWidth, el.clientHeight) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uPointerStrength: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: intensity },
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader: TOPO_VERT,
      fragmentShader: TOPO_FRAG,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const geo = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const targetPtr = new THREE.Vector2(0.5, 0.5);
    let ptrStrength = 0;
    const onMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetPtr.set((e.clientX - rect.left) / rect.width, 1 - (e.clientY - rect.top) / rect.height);
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      ptrStrength = inside ? 1 : 0;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      if (!el) return;
      renderer.setSize(el.clientWidth, el.clientHeight);
      uniforms.uRes.value.set(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let prev = performance.now();
    const start = prev;
    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.08);
      prev = now;
      if (inView) {
        uniforms.uTime.value = (now - start) / 1000;
        uniforms.uScroll.value = window.scrollY * 0.00055;
        uniforms.uPointer.value.lerp(targetPtr, 1 - Math.exp(-5 * dt));
        uniforms.uPointerStrength.value = THREE.MathUtils.damp(
          uniforms.uPointerStrength.value,
          ptrStrength,
          3,
          dt
        );
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, [color, intensity, glInfo, inView]);

  if (!glInfo.supported) return null;

  return <div ref={hostRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`} />;
}

const POLY_TYPES = ['icosa', 'octa', 'knot', 'dodeca', 'torus', 'icosa'] as const;

export function PartnerWireframe({
  index,
  color = '#081F48',
  accent = '#E73B24',
  className = '',
}: {
  index: number;
  color?: string;
  accent?: string;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const glInfo = useMemo(() => detectWebGLSupport(), []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver((e) => setInView(e[0]?.isIntersecting ?? false));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !glInfo.supported) return;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !glInfo.isSoftwareGl });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 20);
    camera.position.set(0, 0, 4);

    const kind = POLY_TYPES[index % POLY_TYPES.length];
    const outerGeo =
      kind === 'octa'
        ? new THREE.OctahedronGeometry(1.15, 1)
        : kind === 'knot'
          ? new THREE.TorusKnotGeometry(0.8, 0.26, 120, 12)
          : kind === 'dodeca'
            ? new THREE.DodecahedronGeometry(1.1, 0)
            : kind === 'torus'
              ? new THREE.TorusGeometry(0.95, 0.34, 14, 36)
              : new THREE.IcosahedronGeometry(1.15, 1);

    const outerMat = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.9 });
    const innerGeo = new THREE.IcosahedronGeometry(1, 0);
    const innerMat = new THREE.MeshBasicMaterial({ color: accent, wireframe: true });

    const group = new THREE.Group();
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    innerMesh.scale.setScalar(0.5);
    group.add(outerMesh, innerMesh);
    scene.add(group);

    const ptr = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      ptr.x = (e.clientX / window.innerWidth - 0.5) * 2;
      ptr.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let rafId = 0;
    let pop = 0;
    let prev = performance.now();
    const start = prev;
    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.08);
      prev = now;
      if (inView) {
        pop = Math.min(1, pop + dt * 1.6);
        const sm = pop * pop * pop * (pop * (pop * 6 - 15) + 10);
        group.scale.setScalar(0.25 + 0.75 * sm);
        group.rotation.y += dt * (0.5 + (1 - sm) * 6);
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, ptr.y * 0.5 + 0.3, 4, dt);
        group.position.x = THREE.MathUtils.damp(group.position.x, ptr.x * 0.12, 4, dt);
        innerMesh.rotation.y -= dt * 0.9;
        group.position.y = Math.sin(((now - start) / 1000) * 1.1) * 0.06;
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      outerGeo.dispose();
      outerMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      renderer.dispose();
    };
  }, [index, color, accent, glInfo, inView]);

  if (!glInfo.supported) return null;

  return <div ref={hostRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}

const LIGHTING_PRESETS = {
  studio: { keyColor: 0xfff8f0, keyIntensity: 2.35, skyColor: 0xf2f4f8, groundColor: 0x081f48, rimColor: 0xe73b24, rimIntensity: 1.4 },
  dusk: { keyColor: 0xffb36b, keyIntensity: 2.1, skyColor: 0x5c7eb8, groundColor: 0x091326, rimColor: 0xf2f4f8, rimIntensity: 1.55 },
  rim: { keyColor: 0xd9e4f5, keyIntensity: 1.45, skyColor: 0x8ea4c9, groundColor: 0x000000, rimColor: 0xe73b24, rimIntensity: 2.4 },
} as const;

export function SceneViewport({
  model,
  finish,
  lightingPreset,
  explodeAmount,
  wireframe,
  autoRotate,
  interactiveOrbit = true,
  backgroundHex = '#000000',
  fallbackImage,
  fallbackAlt,
  className = '',
}: {
  model: ThreeModelItem;
  finish: FinishId;
  lightingPreset: 'studio' | 'dusk' | 'rim';
  explodeAmount: number;
  wireframe: boolean;
  autoRotate: boolean;
  interactiveOrbit?: boolean;
  backgroundHex?: string;
  fallbackImage: string;
  fallbackAlt: string;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const glInfo = useMemo(() => detectWebGLSupport(), []);

  const groupRef = useRef<THREE.Group | null>(null);
  const lightsRef = useRef<{
    hemi: THREE.HemisphereLight;
    key: THREE.DirectionalLight;
    rim: THREE.DirectionalLight;
  } | null>(null);
  const stateRef = useRef({ explodeAmount, wireframe, autoRotate });
  stateRef.current = { explodeAmount, wireframe, autoRotate };

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver((e) => {
      if (e[0]) setInView(e[0].isIntersecting);
    }, { rootMargin: '140px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !glInfo.supported || contextLost) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: !glInfo.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !glInfo.isSoftwareGl;
    renderer.setPixelRatio(glInfo.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(backgroundHex, 0.055);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envRT = pmrem.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    room.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      36,
      el.clientWidth / Math.max(1, el.clientHeight),
      0.1,
      50
    );
    camera.position.set(
      model.preset === 'f1-chassis' ? 0.36 : 0.45,
      model.preset === 'f1-chassis' ? 0.3 : 0.38,
      model.preset === 'f1-chassis' ? 3.28 : 3.65
    );

    const preset = LIGHTING_PRESETS[lightingPreset];
    const hemi = new THREE.HemisphereLight(preset.skyColor, preset.groundColor, 0.85);
    const key = new THREE.DirectionalLight(preset.keyColor, preset.keyIntensity);
    key.position.set(3.6, 4.4, 3.2);
    key.castShadow = !glInfo.isSoftwareGl;
    key.shadow.bias = -5e-4;
    key.shadow.normalBias = 0.02;
    const rim = new THREE.DirectionalLight(preset.rimColor, preset.rimIntensity);
    rim.position.set(-3.4, 2.2, -3.4);
    scene.add(hemi, key, rim);
    lightsRef.current = { hemi, key, rim };

    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const artifact = buildProceduralArtifact(model.preset, finish, textures, glInfo.isSoftwareGl);
    artifact.scale.setScalar(model.defaultScale);
    groupRef.current = artifact;
    scene.add(artifact);
    applyExplodeToGroup(artifact, stateRef.current.explodeAmount);
    setGroupWireframe(artifact, stateRef.current.wireframe);

    const shadow = createShadowPlane(model.preset === 'f1-chassis' ? -0.48 : -1.12, 4.4, 0.78);
    scene.add(shadow.mesh);

    let controls: OrbitControls | null = null;
    if (interactiveOrbit) {
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.enableDamping = !glInfo.isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.minPolarAngle = Math.PI * 0.25;
      controls.maxPolarAngle = Math.PI * 0.7;
    }

    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.08);
      prev = now;
      if (inView) {
        if (stateRef.current.autoRotate && !glInfo.isSoftwareGl) {
          artifact.rotation.y += dt * 0.32;
        }
        controls?.update();
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      controls?.dispose();
      disposeThreeGroup(artifact);
      textures.dispose();
      shadow.dispose();
      envRT.dispose();
      renderer.dispose();
      groupRef.current = null;
      lightsRef.current = null;
    };
  }, [model.id, model.preset, model.defaultScale, finish, backgroundHex, interactiveOrbit, glInfo, contextLost, inView]);

  useEffect(() => {
    if (!lightsRef.current) return;
    const p = LIGHTING_PRESETS[lightingPreset];
    lightsRef.current.hemi.color.setHex(p.skyColor);
    lightsRef.current.hemi.groundColor.setHex(p.groundColor);
    lightsRef.current.key.color.setHex(p.keyColor);
    lightsRef.current.key.intensity = p.keyIntensity;
    lightsRef.current.rim.color.setHex(p.rimColor);
    lightsRef.current.rim.intensity = p.rimIntensity;
  }, [lightingPreset]);

  useEffect(() => {
    if (groupRef.current) {
      applyExplodeToGroup(groupRef.current, explodeAmount);
    }
  }, [explodeAmount]);

  useEffect(() => {
    if (groupRef.current) {
      setGroupWireframe(groupRef.current, wireframe);
    }
  }, [wireframe]);

  if (!glInfo.supported || contextLost) {
    return (
      <div className={`relative h-full w-full bg-[#F2F4F8] p-8 flex items-center justify-center ${className}`}>
        <img src={fallbackImage} alt={fallbackAlt} className="max-h-full max-w-full object-contain" />
      </div>
    );
  }

  return <div ref={hostRef} className={`relative h-full w-full ${className}`} />;
}
