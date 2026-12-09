import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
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
import type { ChassisComponentId } from '../data/hyundaiF1Data';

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
      if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);
    const resizeObs =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObs?.observe(el);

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
  studio: { keyColor: 0xfffaf2, keyIntensity: 2.35, skyColor: 0xd8e5ff, groundColor: 0x0a1730, rimColor: 0xd8e6ff, rimIntensity: 1.45 },
  dusk: { keyColor: 0xffb36b, keyIntensity: 2.05, skyColor: 0x5677b0, groundColor: 0x081326, rimColor: 0xf2f4f8, rimIntensity: 1.5 },
  rim: { keyColor: 0xd9e4f5, keyIntensity: 1.45, skyColor: 0x8ea4c9, groundColor: 0x050b16, rimColor: 0xe73b24, rimIntensity: 1.9 },
} as const;

interface TwillTextures {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

/** Generate a tight 2x2 diagonal twill 3K carbon fiber albedo + bump texture pair. */
function createTwillCarbonTextures(maxAnisotropy: number): TwillTextures {
  const aniso = Math.max(1, Math.min(8, maxAnisotropy));
  const size = 64;
  const cell = 8;

  const drawWeave = (isBump: boolean) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      for (let y = 0; y < size; y += cell) {
        for (let x = 0; x < size; x += cell) {
          const phase = ((x / cell + y / cell) % 4 + 4) % 4;
          const isWarp = phase < 2;
          if (isBump) {
            ctx.fillStyle = isWarp ? '#b4b4b4' : '#585858';
          } else {
            ctx.fillStyle = isWarp ? '#1b2029' : '#0b0e13';
          }
          ctx.fillRect(x, y, cell, cell);
          ctx.fillStyle = isBump ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)';
          ctx.fillRect(x + 1, y + 1, cell - 2, isWarp ? 2 : cell - 2);
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 14);
    tex.anisotropy = aniso;
    if (!isBump) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const map = drawWeave(false);
  const bumpMap = drawWeave(true);
  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

/** Populate box-projected meter-scale UVs on procedural GLB meshes lacking TEXCOORD_0. */
function ensureBoxUVs(geometry: THREE.BufferGeometry) {
  if (geometry.attributes.uv) return;
  const pos = geometry.attributes.position;
  if (!pos) return;
  if (!geometry.attributes.normal) geometry.computeVertexNormals();
  const norm = geometry.attributes.normal;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = norm ? Math.abs(norm.getX(i)) : 0;
    const ny = norm ? Math.abs(norm.getY(i)) : 1;
    const nz = norm ? Math.abs(norm.getZ(i)) : 0;
    if (ny >= nx && ny >= nz) {
      uvs[i * 2] = x;
      uvs[i * 2 + 1] = z;
    } else if (nx >= nz) {
      uvs[i * 2] = z;
      uvs[i * 2 + 1] = y;
    } else {
      uvs[i * 2] = x;
      uvs[i * 2 + 1] = y;
    }
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/** Resolve a showroom mesh/node into one of the eight inspectable chassis assemblies. */
function resolveChassisComponentId(obj: THREE.Object3D): ChassisComponentId | null {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    const name = cur.name || '';
    if (cur.userData?.isTurntable) return null;
    if (
      name.startsWith('FrontWing_') ||
      name === 'Accent_NoseCap' ||
      name.startsWith('Accent_NoseEdge_') ||
      name.startsWith('Decal_Nose_') ||
      name.startsWith('Decal_FW_') ||
      name.startsWith('Aero_Pitot')
    ) {
      return 'front-wing';
    }
    if (
      name.startsWith('Steer_') ||
      name.startsWith('Hub_') ||
      name.startsWith('Wheel_') ||
      name.startsWith('Tire_') ||
      name.startsWith('Rim') ||
      name.startsWith('WheelNut') ||
      name.startsWith('Brake') ||
      name.startsWith('Rotor_') ||
      name.startsWith('Caliper_')
    ) {
      return 'wheel-assembly';
    }
    if (name.startsWith('Wishbone_') || name.startsWith('Pushrod_')) {
      return 'suspension';
    }
    if (
      name.startsWith('Cockpit_') ||
      name === 'HelmetGroup' ||
      name.startsWith('Driver_') ||
      name === 'SteeringWheel' ||
      name.startsWith('Steering_') ||
      name.startsWith('Mirror_') ||
      name.startsWith('Decal_Collar_')
    ) {
      return 'halo-cockpit';
    }
    if (
      name.startsWith('Body_Sidepod') ||
      name.startsWith('Accent_Sidepod') ||
      name.startsWith('Accent_InletLip') ||
      name.startsWith('Carbon_Radiator') ||
      name.startsWith('Carbon_Inlet') ||
      name.startsWith('Decal_Samsung_Side_')
    ) {
      return 'sidepod';
    }
    if (name.startsWith('Floor_') || name.startsWith('Decal_Floor_')) {
      return 'floor-venturi';
    }
    if (
      name.startsWith('RearWing_') ||
      name.startsWith('Decal_RW_') ||
      name.startsWith('Exhaust_') ||
      name === 'RainLight'
    ) {
      return 'rear-wing';
    }
    if (
      name === 'Body_Monocoque' ||
      name.startsWith('Carbon_Airbox') ||
      name.startsWith('Aero_TCam') ||
      name === 'Aero_SharkFin' ||
      name === 'Accent_FinSpine' ||
      name.startsWith('Accent_EngineSlash') ||
      name.startsWith('EngineCover_') ||
      name.startsWith('Decal_Airbox_') ||
      name.startsWith('Decal_Engine_') ||
      name.startsWith('Decal_Tail_27_')
    ) {
      return 'engine-cover';
    }
    cur = cur.parent;
  }
  return null;
}

/** Build a calibrated dark-navy photography dome with soft studio diffusers for rich glossy paint without red washout. */
function createDarkStudioEnvScene(): THREE.Scene {
  const studio = new THREE.Scene();
  const domeGeo = new THREE.BoxGeometry(30, 24, 30);
  const domeMat = new THREE.MeshBasicMaterial({ color: 0x0c1933, side: THREE.BackSide });
  studio.add(new THREE.Mesh(domeGeo, domeMat));

  const addPanel = (
    pos: [number, number, number],
    rot: [number, number, number],
    size: [number, number, number],
    hex: number,
    power: number
  ) => {
    const geo = new THREE.BoxGeometry(...size);
    const mat = new THREE.MeshBasicMaterial({ color: hex });
    mat.color.multiplyScalar(power);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    studio.add(mesh);
  };

  // Large overhead + side softboxes giving clean white specular ribbons along curved Hyundai Blue bodywork
  addPanel([0, 10.6, 1.4], [0, 0, 0], [16.0, 0.25, 4.6], 0xfffcf8, 5.2);
  addPanel([11.2, 4.4, 5.8], [0, -0.5, 0], [0.25, 6.2, 10.0], 0xe8f1ff, 4.4);
  addPanel([-10.2, 5.0, 6.4], [0, 0.5, 0], [0.25, 5.4, 9.0], 0xfff8f0, 3.8);
  addPanel([-3.5, 5.2, -11.0], [0, 0, 0], [12.0, 3.6, 0.25], 0xcfe0ff, 3.4);

  studio.userData.dispose = () => {
    studio.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
  };
  return studio;
}

/** Apply delicate hover/selection emphasis without tinting dark tires or livery blue/pink. */
function applyComponentHighlight(
  group: THREE.Object3D,
  selectedId: ChassisComponentId | null,
  hoveredId: ChassisComponentId | null
) {
  group.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || obj.userData?.isTurntable) return;
    const cid = obj.userData.componentId as ChassisComponentId | undefined;
    if (!cid) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (!(m instanceof THREE.MeshStandardMaterial)) return;
      if (m.userData.baseEmissive === undefined) {
        m.userData.baseEmissive = m.emissive.getHex();
        m.userData.baseEmissiveIntensity = m.emissiveIntensity;
      }
      const mName = m.name || '';
      const isDarkRubber = mName.startsWith('Tire_Rubber') || mName.startsWith('Decal_');
      const isSelected = selectedId === cid;
      const isHovered = hoveredId === cid && !isSelected;

      if (isSelected && !isDarkRubber) {
        m.emissive.setHex(0xffffff);
        m.emissiveIntensity = 0.08;
      } else if (isHovered && !isDarkRubber) {
        m.emissive.setHex(0xffffff);
        m.emissiveIntensity = 0.04;
      } else {
        m.emissive.setHex(m.userData.baseEmissive);
        m.emissiveIntensity = m.userData.baseEmissiveIntensity;
      }
    });
  });
}

/** Map GLB material names into automotive clearcoat, woven 3K carbon, packed decals, or metallic shaders (locked 1:1 to photo Hyundai Blue #0D214E & Scarlet Red #DC0F02). */
function buildShowroomMaterial(
  source: THREE.Material,
  twill: TwillTextures,
  brushedBump: THREE.Texture,
  maxAnisotropy: number
): THREE.Material {
  const mName = source.name || '';
  // Low-metalness automotive lacquer pigment calibrated so clearcoated midtones render true Hyundai Blue (#0D214E - #1B4296)
  const photoNavy = 0x163984;
  const photoScarlet = 0xdc0f02;

  // Embedded sponsor and tire sticker decals exported from Blender PNGs
  if (mName.startsWith('Decal_') && source instanceof THREE.MeshStandardMaterial && source.map) {
    const mat = source.clone();
    mat.map = source.map;
    mat.map.anisotropy = Math.max(1, Math.min(8, maxAnisotropy));
    mat.map.needsUpdate = true;
    mat.polygonOffset = true;
    mat.polygonOffsetFactor = -2;
    mat.polygonOffsetUnits = -2;
    mat.transparent = true;
    mat.depthWrite = false;
    mat.alphaTest = 0.04;
    mat.side = THREE.DoubleSide;
    mat.color.setHex(0xffffff);
    if (mName.startsWith('Decal_Tire')) {
      mat.roughness = 0.72;
      mat.metalness = 0.0;
      mat.envMapIntensity = 0.12;
    } else {
      mat.roughness = 0.24;
      mat.metalness = 0.04;
      mat.envMapIntensity = 0.35;
    }
    return mat;
  }

  if (mName.startsWith('HyundaiBlue_Paint')) {
    return new THREE.MeshPhysicalMaterial({
      name: mName,
      color: photoNavy,
      metalness: 0.12,
      roughness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.92,
    });
  }

  if (mName.startsWith('RacingRed_Accent') || mName.startsWith('Wing_Accent')) {
    return new THREE.MeshPhysicalMaterial({
      name: mName,
      color: photoScarlet,
      metalness: 0.1,
      roughness: 0.24,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.8,
    });
  }

  if (mName.startsWith('Carbon_3K')) {
    return new THREE.MeshPhysicalMaterial({
      name: mName,
      color: 0x606670,
      map: twill.map,
      bumpMap: twill.bumpMap,
      bumpScale: 0.014,
      metalness: 0.14,
      roughness: 0.48,
      clearcoat: 0.24,
      clearcoatRoughness: 0.24,
      envMapIntensity: 0.42,
    });
  }

  if (mName.startsWith('AeroCover_Mat')) {
    return new THREE.MeshStandardMaterial({
      name: mName,
      color: 0x0b0d12,
      metalness: 0.08,
      roughness: 0.68,
      envMapIntensity: 0.18,
    });
  }

  if (mName.startsWith('Helmet_HyundaiCobalt')) {
    return new THREE.MeshPhysicalMaterial({
      name: mName,
      color: 0x0d55b8,
      metalness: 0.38,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      envMapIntensity: 0.95,
    });
  }

  if (mName.startsWith('Visor_Iridium')) {
    return new THREE.MeshPhysicalMaterial({
      name: mName,
      color: 0x0a2558,
      metalness: 0.9,
      roughness: 0.08,
      iridescence: 0.85,
      clearcoat: 1.0,
      envMapIntensity: 1.15,
    });
  }

  const mat = source.clone() as THREE.MeshStandardMaterial;
  if (mName.startsWith('Tire_Rubber')) {
    mat.color.setHex(0x090a0d);
    mat.metalness = 0.0;
    mat.roughness = 0.94;
    mat.bumpMap = brushedBump;
    mat.bumpScale = 0.0025;
    mat.envMapIntensity = 0.06;
  } else if (mName.startsWith('Tire_YellowRing')) {
    mat.color.setHex(0xf6c616);
    mat.roughness = 0.36;
    mat.envMapIntensity = 0.3;
    mat.emissive.setHex(0x3a2c02);
    mat.emissiveIntensity = 0.2;
  } else if (mName.startsWith('Tire_SidewallRing')) {
    mat.color.setHex(0xe73b24);
    mat.roughness = 0.4;
    mat.emissive.setHex(0x3b0a04);
    mat.emissiveIntensity = 0.25;
  } else if (mName.startsWith('Alloy_Rim') || mName.startsWith('Titanium_Exhaust')) {
    mat.metalness = 0.88;
    mat.roughness = 0.26;
    mat.bumpMap = brushedBump;
    mat.bumpScale = 0.004;
    mat.envMapIntensity = 0.95;
  } else if (mName.startsWith('BrakeDisc_')) {
    mat.color.setHex(0x282b33);
    mat.metalness = 0.78;
    mat.roughness = 0.32;
    mat.emissive.setHex(0x5c1908);
    mat.emissiveIntensity = 0.28;
  } else if (mName.startsWith('RainLight_Mat')) {
    mat.color.setHex(0xff2b1a);
    mat.emissive.setHex(0xe73b24);
    mat.emissiveIntensity = 1.8;
  } else if (mName.startsWith('Steering_Screen')) {
    mat.emissive.setHex(0x14d4ff);
    mat.emissiveIntensity = 1.15;
  }
  return mat;
}

/** Assign symmetric CAD-teardown vectors to top-level showroom assemblies (Blender GLB local: -Z is front). */
function getShowroomExplodeVector(name: string, obj: THREE.Object3D): THREE.Vector3 | null {
  if (name === 'Body_Monocoque') return null;

  const sideSign =
    name.includes('_Left') || name.endsWith('_L') || name.endsWith('_FL') || name.endsWith('_RL')
      ? -1
      : name.includes('_Right') || name.endsWith('_R') || name.endsWith('_FR') || name.endsWith('_RR')
        ? 1
        : Math.sign(obj.position.x);

  if (
    name.startsWith('FrontWing_') ||
    name === 'Accent_NoseCap' ||
    name.startsWith('Accent_NoseEdge_') ||
    name.startsWith('Decal_Nose_') ||
    name.startsWith('Decal_FW_') ||
    name.startsWith('Aero_Pitot')
  ) {
    const flapLift = name.includes('Flap') ? 0.16 : name.includes('Diveplane') ? 0.12 : 0;
    return new THREE.Vector3(sideSign * 0.18, flapLift, -0.78);
  }
  if (
    name.startsWith('RearWing_') ||
    name.startsWith('Decal_RW_') ||
    name === 'RainLight' ||
    name.startsWith('Exhaust_')
  ) {
    const topLift = name.includes('DRS') || name.includes('Gurney') ? 0.22 : 0;
    return new THREE.Vector3(sideSign * 0.18, topLift, 0.82);
  }
  if (name.startsWith('Steer_') || name.startsWith('Hub_')) {
    const zShift = name.endsWith('FL') || name.endsWith('FR') ? -0.18 : 0.18;
    return new THREE.Vector3((sideSign || 1) * 0.68, 0.06, zShift);
  }
  if (name.startsWith('Wishbone_') || name.startsWith('Pushrod_')) {
    const fb = name.includes('_FL') || name.includes('_FR') ? -0.08 : 0.08;
    return new THREE.Vector3((sideSign || 1) * 0.34, 0.04, fb);
  }
  if (name.startsWith('Floor_') || name.startsWith('Decal_Floor_')) {
    const edgeOut = name.includes('Edge') || name.includes('Fence') || name.includes('Bargeboard') || name.startsWith('Decal_Floor_')
      ? sideSign * 0.24
      : 0;
    return new THREE.Vector3(edgeOut, -0.38, 0);
  }
  if (
    name.startsWith('Body_Sidepod') ||
    name.startsWith('Carbon_Inlet') ||
    name.startsWith('Carbon_Radiator') ||
    name.startsWith('Accent_Sidepod') ||
    name.startsWith('Accent_InletLip') ||
    name.startsWith('Decal_Samsung_Side') ||
    name.startsWith('Mirror_')
  ) {
    return new THREE.Vector3((sideSign || 1) * 0.48, 0.1, 0);
  }
  if (
    name.startsWith('Cockpit_') ||
    name === 'HelmetGroup' ||
    name === 'SteeringWheel' ||
    name.startsWith('Aero_TCam') ||
    name === 'Aero_SharkFin' ||
    name.startsWith('EngineCover_') ||
    name.startsWith('Carbon_Airbox') ||
    name === 'Accent_FinSpine' ||
    name.startsWith('Accent_EngineSlash') ||
    name.startsWith('Decal_Airbox_') ||
    name.startsWith('Decal_Engine_') ||
    name.startsWith('Decal_Tail_27_') ||
    name.startsWith('Decal_Collar_')
  ) {
    return new THREE.Vector3(0, 0.48, 0);
  }
  return new THREE.Vector3(sideSign * 0.2, 0.22, 0);
}

/** Build a flush obsidian pit-bay turntable platform beneath the chassis tires. */
function createShowroomTurntable(topY: number, receiveShadow: boolean): THREE.Group {
  const pad = new THREE.Group();
  pad.userData.isTurntable = true;
  const baseGeo = new THREE.CylinderGeometry(1.66, 1.72, 0.036, 72);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x0b0f17,
    metalness: 0.62,
    roughness: 0.34,
  });
  const baseDisc = new THREE.Mesh(baseGeo, baseMat);
  baseDisc.userData.isTurntable = true;
  baseDisc.position.y = topY - 0.018;
  baseDisc.receiveShadow = receiveShadow;
  pad.add(baseDisc);

  const ringGeo = new THREE.RingGeometry(1.625, 1.655, 72);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xe73b24,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.72,
  });
  const outerRing = new THREE.Mesh(ringGeo, ringMat);
  outerRing.userData.isTurntable = true;
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = topY + 0.001;
  pad.add(outerRing);

  const innerRingGeo = new THREE.RingGeometry(1.06, 1.072, 72);
  const innerRingMat = new THREE.MeshBasicMaterial({
    color: 0xa8b2c1,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.24,
  });
  const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
  innerRing.userData.isTurntable = true;
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = topY + 0.001;
  pad.add(innerRing);

  return pad;
}

/** Build a soft-edged reflective studio ground pad fading smoothly into dark backdrop. */
function createShowroomStudioFloor(topY: number, receiveShadow: boolean): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    g.addColorStop(0, 'rgba(30, 56, 108, 0.58)');
    g.addColorStop(0.45, 'rgba(14, 28, 56, 0.28)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(2.65, 64),
    new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      roughness: 0.42,
      metalness: 0.3,
      depthWrite: false,
    })
  );
  mesh.userData.isTurntable = true;
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, topY - 0.002, -0.05);
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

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
  selectedComponentId = null,
  onSelectComponent,
  showTurntable = true,
  cameraPreset = null,
  pinAnchors,
  pinElementsRef,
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
  selectedComponentId?: ChassisComponentId | null;
  onSelectComponent?: (id: ChassisComponentId | null) => void;
  showTurntable?: boolean;
  cameraPreset?: { position: [number, number, number]; target: [number, number, number] } | null;
  pinAnchors?: ReadonlyArray<{ id: string; world: [number, number, number] }>;
  pinElementsRef?: React.MutableRefObject<Record<string, HTMLElement | null>>;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const inViewRef = useRef(true);
  const [contextLost, setContextLost] = useState(false);
  const glInfo = useMemo(() => detectWebGLSupport(), []);

  const groupRef = useRef<THREE.Group | null>(null);
  const hoveredRef = useRef<ChassisComponentId | null>(null);
  const onSelectRef = useRef(onSelectComponent);
  onSelectRef.current = onSelectComponent;
  const pinConfigRef = useRef({ pinAnchors, pinElementsRef });
  pinConfigRef.current = { pinAnchors, pinElementsRef };
  const cameraGoalRef = useRef<{
    position: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  } | null>(null);
  const lightsRef = useRef<{
    hemi: THREE.HemisphereLight;
    key: THREE.DirectionalLight;
    rim: THREE.DirectionalLight;
  } | null>(null);
  const stateRef = useRef({ explodeAmount, wireframe, autoRotate, selectedComponentId });
  stateRef.current = { explodeAmount, wireframe, autoRotate, selectedComponentId };

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver((e) => {
      if (e[0]) inViewRef.current = e[0].isIntersecting;
    }, { rootMargin: '600px' });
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
    renderer.toneMappingExposure = 1.04;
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
    scene.fog = new THREE.FogExp2(backgroundHex, 0.015);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene =
      model.preset === 'f1-chassis' ? createDarkStudioEnvScene() : new RoomEnvironment();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = model.preset === 'f1-chassis' ? 0.92 : 1.0;
    if (typeof envScene.userData.dispose === 'function') {
      envScene.userData.dispose();
    } else if ('dispose' in envScene && typeof (envScene as RoomEnvironment).dispose === 'function') {
      (envScene as RoomEnvironment).dispose();
    }
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      36,
      el.clientWidth / Math.max(1, el.clientHeight),
      0.1,
      50
    );
    const initialTarget = new THREE.Vector3(
      ...(cameraPreset
        ? cameraPreset.target
        : ([0, model.preset === 'f1-chassis' ? -0.12 : 0, 0] as [number, number, number]))
    );
    if (cameraPreset) {
      camera.position.set(...cameraPreset.position);
    } else {
      camera.position.set(
        model.preset === 'f1-chassis' ? 1.56 : 0.45,
        model.preset === 'f1-chassis' ? 0.48 : 0.38,
        model.preset === 'f1-chassis' ? 2.38 : 3.65
      );
    }
    camera.lookAt(initialTarget);

    const preset = LIGHTING_PRESETS[lightingPreset];
    const hemi = new THREE.HemisphereLight(preset.skyColor, preset.groundColor, 0.62);
    const key = new THREE.DirectionalLight(preset.keyColor, preset.keyIntensity);
    key.position.set(3.8, 4.6, 3.6);
    key.castShadow = !glInfo.isSoftwareGl;
    key.shadow.bias = -5e-4;
    key.shadow.normalBias = 0.02;
    const frontFill = new THREE.DirectionalLight(0xdce8ff, 1.45);
    frontFill.position.set(3.2, 1.6, 4.2);
    const rim = new THREE.DirectionalLight(preset.rimColor, preset.rimIntensity);
    rim.position.set(-3.4, 2.8, -3.4);
    const overhead = new THREE.DirectionalLight(0xf6f9ff, 0.55);
    overhead.position.set(0.0, 5.2, 0.4);
    scene.add(hemi, key, frontFill, rim, overhead);
    lightsRef.current = { hemi, key, rim };

    let cancelled = false;
    let glbReady = model.preset !== 'f1-chassis';
    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const twill =
      model.preset === 'f1-chassis'
        ? createTwillCarbonTextures(renderer.capabilities.getMaxAnisotropy())
        : null;
    // Never mount the legacy procedural F1 car for f1-chassis; show only ground floor/turntable until Blender GLB mounts.
    let artifact: THREE.Group;
    if (model.preset === 'f1-chassis') {
      artifact = new THREE.Group();
      artifact.add(
        showTurntable
          ? createShowroomTurntable(-0.34, !glInfo.isSoftwareGl)
          : createShowroomStudioFloor(-0.34, !glInfo.isSoftwareGl)
      );
    } else {
      artifact = buildProceduralArtifact(model.preset, finish, textures, glInfo.isSoftwareGl);
      artifact.scale.setScalar(model.defaultScale);
    }
    groupRef.current = artifact;
    scene.add(artifact);
    applyExplodeToGroup(artifact, stateRef.current.explodeAmount);
    setGroupWireframe(artifact, stateRef.current.wireframe);

    if (model.preset === 'f1-chassis' && twill) {
      const loader = new GLTFLoader();
      loader.load(
        '/assets/models/hgf1_27_showroom.glb',
        (gltf) => {
          if (cancelled || !gltf?.scene) return;
          glbReady = true;
          const glbGroup = new THREE.Group();
          const modelScene = gltf.scene;
          const carScale = 0.56;
          const groundY = -0.34;

          modelScene.traverse((obj) => {
            if (!(obj instanceof THREE.Mesh) || !obj.material) return;
            obj.castShadow = !glInfo.isSoftwareGl;
            obj.receiveShadow = !glInfo.isSoftwareGl;
            const cid = resolveChassisComponentId(obj);
            if (cid) obj.userData.componentId = cid;
            if (obj.geometry instanceof THREE.BufferGeometry) {
              ensureBoxUVs(obj.geometry);
            }
            const maxAniso = renderer.capabilities.getMaxAnisotropy();
            if (Array.isArray(obj.material)) {
              obj.material = obj.material.map((m) =>
                buildShowroomMaterial(m, twill, textures.brushedMetalBump, maxAniso)
              );
            } else {
              obj.material = buildShowroomMaterial(
                obj.material,
                twill,
                textures.brushedMetalBump,
                maxAniso
              );
            }
          });

          // Only assign explodeSpec to direct chassis assembly roots so wheels/cockpits stay cohesive.
          modelScene.children.forEach((child) => {
            const explodeVec = getShowroomExplodeVector(child.name, child);
            if (explodeVec) {
              child.userData.explodeSpec = {
                basePos: child.position.clone(),
                explodeVec,
              };
            }
          });

          // Flip -Z nose to face +Z camera cleanly and center car bounds over turntable origin.
          modelScene.rotation.y = Math.PI;
          modelScene.scale.setScalar(carScale);
          modelScene.position.set(0, groundY, -0.2);

          if (showTurntable) {
            glbGroup.add(createShowroomTurntable(groundY, !glInfo.isSoftwareGl));
          } else {
            glbGroup.add(createShowroomStudioFloor(groundY, !glInfo.isSoftwareGl));
          }
          glbGroup.add(modelScene);
          glbGroup.rotation.y = artifact.rotation.y;

          scene.remove(artifact);
          disposeThreeGroup(artifact);
          artifact = glbGroup;
          groupRef.current = artifact;
          scene.add(artifact);
          applyExplodeToGroup(artifact, stateRef.current.explodeAmount);
          setGroupWireframe(artifact, stateRef.current.wireframe);
          applyComponentHighlight(artifact, stateRef.current.selectedComponentId, hoveredRef.current);
        },
        undefined,
        () => {}
      );
    }

    const shadow = createShadowPlane(
      model.preset === 'f1-chassis' ? -0.338 : -1.12,
      model.preset === 'f1-chassis' ? 3.25 : 4.4,
      model.preset === 'f1-chassis' ? 0.65 : 0.78
    );
    scene.add(shadow.mesh);

    let controls: OrbitControls | null = null;
    if (interactiveOrbit) {
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enablePan = false;
      controls.enableZoom = model.preset === 'f1-chassis';
      controls.minDistance = 1.45;
      controls.maxDistance = 5.2;
      const initTarget: [number, number, number] = cameraPreset
        ? cameraPreset.target
        : [0, model.preset === 'f1-chassis' ? -0.12 : 0, 0];
      controls.target.set(initTarget[0], initTarget[1], initTarget[2]);
      controls.enableDamping = !glInfo.isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.minPolarAngle = Math.PI * 0.14;
      controls.maxPolarAngle = model.preset === 'f1-chassis' ? Math.PI * 0.49 : Math.PI * 0.7;
      controls.addEventListener('start', () => {
        if (cameraGoalRef.current) cameraGoalRef.current.active = false;
      });
    }

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const pickComponentAt = (clientX: number, clientY: number): ChassisComponentId | null => {
      if (model.preset !== 'f1-chassis') return null;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(artifact, true);
      for (const hit of hits) {
        if (hit.object.userData?.isTurntable) continue;
        const cid = hit.object.userData?.componentId as ChassisComponentId | undefined;
        if (cid) return cid;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (model.preset !== 'f1-chassis') return;
      const cid = pickComponentAt(e.clientX, e.clientY);
      if (cid !== hoveredRef.current) {
        hoveredRef.current = cid;
        applyComponentHighlight(artifact, stateRef.current.selectedComponentId, cid);
      }
      renderer.domElement.style.cursor = cid ? 'pointer' : interactiveOrbit ? 'grab' : 'default';
    };

    const onPointerUp = (e: PointerEvent) => {
      if (model.preset !== 'f1-chassis') return;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const cid = pickComponentAt(e.clientX, e.clientY);
      const next = cid === stateRef.current.selectedComponentId ? null : cid;
      onSelectRef.current?.(next);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);
    const resizeObs =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObs?.observe(el);

    const projVec = new THREE.Vector3();
    let rafId = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.08);
      prev = now;
      if (inViewRef.current) {
        const goal = cameraGoalRef.current;
        if (goal?.active) {
          const alpha = 1 - Math.exp(-5.8 * dt);
          camera.position.lerp(goal.position, alpha);
          if (controls) {
            controls.target.lerp(goal.target, alpha);
          } else {
            initialTarget.lerp(goal.target, alpha);
            camera.lookAt(initialTarget);
          }
          artifact.rotation.y = THREE.MathUtils.damp(artifact.rotation.y, 0, 5.8, dt);
          const curTarget = controls ? controls.target : initialTarget;
          if (
            camera.position.distanceToSquared(goal.position) < 0.0003 &&
            curTarget.distanceToSquared(goal.target) < 0.0003 &&
            Math.abs(artifact.rotation.y) < 0.008
          ) {
            goal.active = false;
          }
        } else if (stateRef.current.autoRotate && !glInfo.isSoftwareGl) {
          artifact.rotation.y += dt * 0.32;
        }
        controls?.update();
        camera.updateMatrixWorld();
        renderer.render(scene, camera);

        const { pinAnchors: anchors, pinElementsRef: pinsRef } = pinConfigRef.current;
        if (anchors && pinsRef?.current) {
          for (const a of anchors) {
            const pinEl = pinsRef.current[a.id];
            if (!pinEl) continue;
            if (!glbReady) {
              pinEl.style.opacity = '0';
              continue;
            }
            projVec.set(a.world[0], a.world[1], a.world[2]);
            projVec.applyMatrix4(artifact.matrixWorld);
            projVec.project(camera);
            const onScreen = projVec.z > -1 && projVec.z < 1;
            const xPct = (projVec.x * 0.5 + 0.5) * 100;
            const yPct = (-projVec.y * 0.5 + 0.5) * 100;
            pinEl.style.left = `${xPct.toFixed(2)}%`;
            pinEl.style.top = `${yPct.toFixed(2)}%`;
            pinEl.style.opacity = onScreen ? '1' : '0';
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      resizeObs?.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      controls?.dispose();
      disposeThreeGroup(artifact);
      twill?.dispose();
      textures.dispose();
      shadow.dispose();
      envRT.dispose();
      renderer.dispose();
      groupRef.current = null;
      lightsRef.current = null;
    };
  }, [model.id, model.preset, model.defaultScale, finish, backgroundHex, interactiveOrbit, showTurntable, glInfo, contextLost]);

  useEffect(() => {
    if (!cameraPreset) return;
    cameraGoalRef.current = {
      position: new THREE.Vector3(...cameraPreset.position),
      target: new THREE.Vector3(...cameraPreset.target),
      active: true,
    };
  }, [cameraPreset]);

  useEffect(() => {
    if (groupRef.current) {
      applyComponentHighlight(groupRef.current, selectedComponentId, hoveredRef.current);
    }
  }, [selectedComponentId]);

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
