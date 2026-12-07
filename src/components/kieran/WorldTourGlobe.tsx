import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useKieranMotion';

export interface GlobeStop {
  slug: string;
  title: string;
  shortName: string;
  country: string;
  lat: number;
  lng: number;
}

interface WorldTourGlobeProps {
  stops: GlobeStop[];
  activeSlug: string;
  drawerOpen: boolean;
  recenterSignal: number;
  onSelectStop: (slug: string) => void;
}

const SEOUL_HQ = { lat: 37.5665, lng: 126.978 };
const EARTH_RADIUS = 1.0;
const DEG = Math.PI / 180;

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = (lat2 - lat1) * DEG;
  const dLng = (lng2 - lng1) * DEG;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(dLng / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * DEG;
  const theta = (lng + 180) * DEG;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function targetRotationFor(lat: number, lng: number): { x: number; y: number } {
  return {
    x: THREE.MathUtils.clamp(lat * DEG * 0.9, -0.82, 0.82),
    y: -(lng + 90) * DEG,
  };
}

function shortestAngleDelta(current: number, target: number): number {
  const twoPi = Math.PI * 2;
  return ((((target - current + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI;
}

/**
 * Computes camera Z distance so the full Earth + Fresnel halo + orbital rings
 * (outer bound ~1.30 radius) NEVER clip at top, bottom, or sides on any viewport.
 */
function computeSafeCamZ(fovDeg: number, aspect: number, zoomed: boolean): number {
  const tanHalf = Math.tan((fovDeg * DEG) / 2);
  const targetHalfExtent = zoomed ? 1.44 : 1.62;
  const zForHeight = targetHalfExtent / tanHalf;
  const effectiveAspect = Math.max(0.55, Math.min(aspect, 1.45));
  const zForWidth = (targetHalfExtent * 0.94) / (tanHalf * effectiveAspect);
  return Math.max(zForHeight, zForWidth);
}

interface ProjectedTag {
  slug: string;
  title: string;
  country: string;
  x: number;
  y: number;
  visible: boolean;
}

export function WorldTourGlobe({
  stops,
  activeSlug,
  drawerOpen,
  recenterSignal,
  onSelectStop,
}: WorldTourGlobeProps) {
  const reduced = useReducedMotion();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoveredTag, setHoveredTag] = useState<ProjectedTag | null>(null);
  const [activeTag, setActiveTag] = useState<ProjectedTag | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHoveringPin, setIsHoveringPin] = useState(false);
  const [texturesReady, setTexturesReady] = useState(false);
  const [shouldBoot, setShouldBoot] = useState(false);

  // Defer WebGL + 4x 2048px NASA Earth texture boot until user scrolls within 750px
  useEffect(() => {
    const el = mountRef.current;
    if (!el || shouldBoot) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldBoot(true);
      return;
    }
    const bootObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldBoot(true);
          bootObs.disconnect();
        }
      },
      { rootMargin: '750px 0px' }
    );
    bootObs.observe(el);
    return () => bootObs.disconnect();
  }, [shouldBoot]);

  const activeStop = useMemo(
    () => stops.find((s) => s.slug === activeSlug) ?? stops[0],
    [stops, activeSlug]
  );

  const activeSlugRef = useRef(activeSlug);
  const drawerOpenRef = useRef(drawerOpen);
  const onSelectStopRef = useRef(onSelectStop);
  const stopsRef = useRef(stops);
  const targetRotRef = useRef(targetRotationFor(activeStop?.lat ?? 24.47, activeStop?.lng ?? 54.6));
  const userAutoOrbitPausedUntilRef = useRef(0);
  const resetViewRef = useRef<() => void>(() => {});

  useEffect(() => {
    activeSlugRef.current = activeSlug;
    if (activeStop) {
      targetRotRef.current = targetRotationFor(activeStop.lat, activeStop.lng);
      userAutoOrbitPausedUntilRef.current = performance.now() + 2600;
    }
  }, [activeSlug, activeStop]);

  useEffect(() => {
    drawerOpenRef.current = drawerOpen;
  }, [drawerOpen]);

  useEffect(() => {
    onSelectStopRef.current = onSelectStop;
  }, [onSelectStop]);

  useEffect(() => {
    stopsRef.current = stops;
  }, [stops]);

  useEffect(() => {
    if (recenterSignal > 0) {
      resetViewRef.current();
    }
  }, [recenterSignal]);

  useEffect(() => {
    if (!shouldBoot) return;
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(420, container.clientHeight);
    const fov = 38;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 120);
    const initialZ = computeSafeCamZ(fov, width / height, drawerOpenRef.current);
    camera.position.set(0, 0.04, initialZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // 3-Point Orbital Lighting Rig
    const sunLight = new THREE.DirectionalLight('#fff7eb', 2.45);
    sunLight.position.set(5.4, 3.0, 5.8);
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight('#8dc2ff', '#071430', 0.96);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight('#4a94ff', 1.0);
    rimLight.position.set(-5.8, 1.8, -4.5);
    scene.add(rimLight);

    // Wide Deep-Space Starfield Filling Entire Full-Bleed Stage
    const starCount = 460;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 9 + Math.random() * 18;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: '#d4e6ff',
      size: 0.048,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Precision 3D Orbital Telemetry Gyroscope Rings (Ultra-thin instrument feel)
    const gyroGroup = new THREE.Group();
    scene.add(gyroGroup);

    const gyroRing1Geo = new THREE.TorusGeometry(1.21, 0.0022, 8, 140);
    const gyroRing1Mat = new THREE.MeshBasicMaterial({
      color: '#60A5FA',
      transparent: true,
      opacity: 0.19,
      depthWrite: false,
    });
    const gyroRing1 = new THREE.Mesh(gyroRing1Geo, gyroRing1Mat);
    gyroRing1.rotation.set(Math.PI * 0.43, Math.PI * 0.12, 0);
    gyroGroup.add(gyroRing1);

    const gyroRing2Geo = new THREE.TorusGeometry(1.27, 0.0018, 8, 140);
    const gyroRing2Mat = new THREE.MeshBasicMaterial({
      color: '#E73B24',
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    const gyroRing2 = new THREE.Mesh(gyroRing2Geo, gyroRing2Mat);
    gyroRing2.rotation.set(-Math.PI * 0.36, -Math.PI * 0.22, Math.PI * 0.15);
    gyroGroup.add(gyroRing2);

    // Master Earth Assembly
    const globeGroup = new THREE.Group();
    globeGroup.rotation.order = 'XYZ';
    const initialRot = targetRotationFor(activeStop?.lat ?? 24.47, activeStop?.lng ?? 54.6);
    globeGroup.rotation.set(initialRot.x, initialRot.y, 0);
    scene.add(globeGroup);

    // Load Local High-Res NASA/Three.js Earth Textures
    const manager = new THREE.LoadingManager(() => {
      setTexturesReady(true);
    });
    const loader = new THREE.TextureLoader(manager);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const dayTex = loader.load('/assets/globe/earth_atmos_2048.jpg');
    dayTex.colorSpace = THREE.SRGBColorSpace;
    dayTex.anisotropy = maxAniso;

    const normalTex = loader.load('/assets/globe/earth_normal_2048.jpg');
    normalTex.anisotropy = maxAniso;

    const specTex = loader.load('/assets/globe/earth_specular_2048.jpg');
    specTex.anisotropy = maxAniso;

    const cloudsTex = loader.load('/assets/globe/earth_clouds_1024.png');
    cloudsTex.colorSpace = THREE.SRGBColorSpace;
    cloudsTex.anisotropy = maxAniso;

    // 1. Earth Surface Mesh
    const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, 72, 72);
    const earthMat = new THREE.MeshPhongMaterial({
      map: dayTex,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(0.88, 0.88),
      specularMap: specTex,
      specular: new THREE.Color('#3b73b0'),
      shininess: 22,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earthMesh);

    // 2. Drifting 3D Cloud Sphere
    const cloudsGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.013, 64, 64);
    const cloudsMat = new THREE.MeshPhongMaterial({
      map: cloudsTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      shininess: 4,
    });
    const cloudsMesh = new THREE.Mesh(cloudsGeo, cloudsMat);
    globeGroup.add(cloudsMesh);

    // 3. Inner Daylight Horizon Scatter
    const innerAtmoGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.006, 64, 64);
    const innerAtmoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewPos = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewPos)), 0.0), 3.6);
          vec3 col = vec3(0.32, 0.68, 1.0);
          gl_FragColor = vec4(col, fresnel * 0.44);
        }
      `,
    });
    const innerAtmoMesh = new THREE.Mesh(innerAtmoGeo, innerAtmoMat);
    globeGroup.add(innerAtmoMesh);

    // 4. Outer Atmospheric Fresnel Rim Halo (Zero outer edge seam)
    const outerAtmoGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.135, 64, 64);
    const outerAtmoMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewPos = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          float viewDot = max(dot(normalize(-vNormal), normalize(vViewPos)), 0.0);
          float glow = pow(viewDot, 3.2) * 4.2;
          vec3 col = mix(vec3(0.08, 0.34, 0.88), vec3(0.42, 0.78, 1.0), clamp(viewDot * 1.6, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(glow, 0.0, 0.78));
        }
      `,
    });
    const outerAtmoMesh = new THREE.Mesh(outerAtmoGeo, outerAtmoMat);
    scene.add(outerAtmoMesh);

    // 5. Seoul HQ Home Beacon
    const seoulPos = latLngToVec3(SEOUL_HQ.lat, SEOUL_HQ.lng, EARTH_RADIUS * 1.018);
    const hqHeadGeo = new THREE.SphereGeometry(0.019, 16, 16);
    const hqHeadMat = new THREE.MeshBasicMaterial({ color: '#38BDF8' });
    const hqMesh = new THREE.Mesh(hqHeadGeo, hqHeadMat);
    hqMesh.position.copy(seoulPos);
    globeGroup.add(hqMesh);

    const hqRingGeo = new THREE.RingGeometry(0.025, 0.036, 28);
    const hqRingMat = new THREE.MeshBasicMaterial({
      color: '#38BDF8',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    const hqRing = new THREE.Mesh(hqRingGeo, hqRingMat);
    hqRing.position.copy(latLngToVec3(SEOUL_HQ.lat, SEOUL_HQ.lng, EARTH_RADIUS * 1.016));
    hqRing.lookAt(seoulPos.clone().multiplyScalar(2));
    globeGroup.add(hqRing);

    // 6. Raycastable 3D Circuit Pins + Radar Pulse Ring
    const pinHitMeshes: THREE.Mesh[] = [];
    const pinHitMats: THREE.MeshBasicMaterial[] = [];
    const pinEntries: Array<{
      stop: GlobeStop;
      headMat: THREE.MeshBasicMaterial;
      headMesh: THREE.Mesh;
      stemMat: THREE.MeshBasicMaterial;
      ringMesh: THREE.Mesh;
      ringMat: THREE.MeshBasicMaterial;
    }> = [];

    const sharedHitGeo = new THREE.SphereGeometry(0.078, 12, 12);
    const sharedHeadGeo = new THREE.SphereGeometry(0.021, 18, 18);
    const sharedStemGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.038, 8);
    const sharedRingGeo = new THREE.RingGeometry(0.028, 0.042, 32);

    stopsRef.current.forEach((stop) => {
      const surfacePos = latLngToVec3(stop.lat, stop.lng, EARTH_RADIUS * 1.012);
      const normal = surfacePos.clone().normalize();

      const pinAnchor = new THREE.Group();
      pinAnchor.position.copy(surfacePos);
      pinAnchor.lookAt(normal.clone().multiplyScalar(2.5));

      const stemMat = new THREE.MeshBasicMaterial({
        color: '#F2F4F8',
        transparent: true,
        opacity: 0.8,
      });
      const stemMesh = new THREE.Mesh(sharedStemGeo, stemMat);
      stemMesh.rotation.x = Math.PI / 2;
      stemMesh.position.z = 0.018;
      pinAnchor.add(stemMesh);

      const headMat = new THREE.MeshBasicMaterial({ color: '#F2F4F8' });
      const headMesh = new THREE.Mesh(sharedHeadGeo, headMat);
      headMesh.position.z = 0.038;
      pinAnchor.add(headMesh);

      const ringMat = new THREE.MeshBasicMaterial({
        color: '#E73B24',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      });
      const ringMesh = new THREE.Mesh(sharedRingGeo, ringMat);
      ringMesh.position.z = 0.006;
      pinAnchor.add(ringMesh);

      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(sharedHitGeo, hitMat);
      hitMesh.position.z = 0.03;
      hitMesh.userData = { slug: stop.slug };
      pinAnchor.add(hitMesh);
      pinHitMeshes.push(hitMesh);
      pinHitMats.push(hitMat);

      globeGroup.add(pinAnchor);
      pinEntries.push({
        stop,
        headMat,
        headMesh,
        stemMat,
        ringMesh,
        ringMat,
      });
    });

    // 7. Dynamic 3D Flight Arc (Seoul HQ -> Active Circuit) + Traveling Spark
    let activeArcSlug = '';
    let arcMesh: THREE.Mesh | null = null;
    let arcCurve: THREE.QuadraticBezierCurve3 | null = null;
    const sparkGeo = new THREE.SphereGeometry(0.017, 14, 14);
    const sparkMat = new THREE.MeshBasicMaterial({ color: '#FF7D66' });
    const sparkMesh = new THREE.Mesh(sparkGeo, sparkMat);
    sparkMesh.visible = false;
    globeGroup.add(sparkMesh);

    const rebuildArc = (slug: string) => {
      if (arcMesh) {
        globeGroup.remove(arcMesh);
        arcMesh.geometry.dispose();
        (arcMesh.material as THREE.Material).dispose();
        arcMesh = null;
      }
      const target = stopsRef.current.find((s) => s.slug === slug);
      if (!target) {
        arcCurve = null;
        sparkMesh.visible = false;
        return;
      }

      const start = latLngToVec3(SEOUL_HQ.lat, SEOUL_HQ.lng, EARTH_RADIUS * 1.022);
      const end = latLngToVec3(target.lat, target.lng, EARTH_RADIUS * 1.022);
      const chordDist = start.distanceTo(end);

      const lift = Math.max(0.14, Math.min(0.54, chordDist * 0.32));
      const mid = start
        .clone()
        .add(end)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(EARTH_RADIUS + lift);

      arcCurve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tubeGeo = new THREE.TubeGeometry(arcCurve, 64, 0.0055, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: '#E73B24',
        transparent: true,
        opacity: 0.92,
      });
      arcMesh = new THREE.Mesh(tubeGeo, tubeMat);
      globeGroup.add(arcMesh);
      sparkMesh.visible = true;
    };

    rebuildArc(activeSlugRef.current);
    activeArcSlug = activeSlugRef.current;

    // Pointer Interaction: Drag-to-Orbit + Click-to-Select Pin + Hover Detection
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);
    let pointerDown = false;
    let lastX = 0;
    let lastY = 0;
    let dragDist = 0;
    let hoveredSlug: string | null = null;
    let manualOrbitActive = false;

    resetViewRef.current = () => {
      manualOrbitActive = false;
      const cur = stopsRef.current.find((s) => s.slug === activeSlugRef.current);
      if (cur) {
        targetRotRef.current = targetRotationFor(cur.lat, cur.lng);
      }
    };

    const getHitSlug = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const hits = raycaster.intersectObjects(pinHitMeshes, false);
      if (hits.length === 0) return null;

      const worldPin = new THREE.Vector3();
      for (const hit of hits) {
        hit.object.getWorldPosition(worldPin);
        const toCam = camera.position.clone().sub(worldPin).normalize();
        const outward = worldPin.clone().normalize();
        if (outward.dot(toCam) > 0.08) {
          return (hit.object.userData?.slug as string) ?? null;
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dragDist = 0;
      setIsDragging(true);
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointerDown) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        dragDist += Math.hypot(dx, dy);

        if (dragDist > 4) {
          manualOrbitActive = true;
          globeGroup.rotation.y += dx * 0.0056;
          globeGroup.rotation.x = THREE.MathUtils.clamp(
            globeGroup.rotation.x + dy * 0.0048,
            -1.05,
            1.05
          );
          targetRotRef.current = {
            x: globeGroup.rotation.x,
            y: globeGroup.rotation.y,
          };
        }
        return;
      }

      const slug = getHitSlug(e.clientX, e.clientY);
      if (slug !== hoveredSlug) {
        hoveredSlug = slug;
        setIsHoveringPin(Boolean(slug));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      setIsDragging(false);
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }

      if (dragDist < 7) {
        const slug = getHitSlug(e.clientX, e.clientY);
        if (slug) {
          manualOrbitActive = false;
          onSelectStopRef.current(slug);
        }
      }
    };

    const onPointerLeave = () => {
      hoveredSlug = null;
      setIsHoveringPin(false);
      setHoveredTag(null);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('pointercancel', onPointerUp);
    domEl.addEventListener('pointerleave', onPointerLeave);

    let viewW = width;
    let viewH = height;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      viewW = Math.max(300, Math.floor(entry.contentRect.width));
      viewH = Math.max(400, Math.floor(entry.contentRect.height));
      camera.aspect = viewW / viewH;
      camera.updateProjectionMatrix();
      renderer.setSize(viewW, viewH);
    });
    ro.observe(container);

    const projVec = new THREE.Vector3();
    const projectEntry = (entry: (typeof pinEntries)[number]): ProjectedTag => {
      entry.headMesh.getWorldPosition(projVec);
      const outward = projVec.clone().normalize();
      const toCam = camera.position.clone().sub(projVec).normalize();
      const facing = outward.dot(toCam) > 0.14;

      projVec.project(camera);
      return {
        slug: entry.stop.slug,
        title: entry.stop.shortName,
        country: entry.stop.country,
        x: (projVec.x * 0.5 + 0.5) * viewW,
        y: (-projVec.y * 0.5 + 0.5) * viewH,
        visible: facing,
      };
    };

    let rafId = 0;
    let isRunning = false;
    let isVisibleInViewport = true;
    let lastTagSync = 0;
    let elapsed = 0;
    let lastFrameMs = performance.now();

    const animate = (nowMs: number) => {
      if (!isVisibleInViewport || document.hidden) {
        isRunning = false;
        return;
      }
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0, (nowMs - lastFrameMs) / 1000));
      lastFrameMs = nowMs;
      elapsed += dt;

      if (activeSlugRef.current !== activeArcSlug) {
        activeArcSlug = activeSlugRef.current;
        manualOrbitActive = false;
        rebuildArc(activeArcSlug);
      }

      if (!reduced) {
        cloudsMesh.rotation.y += 0.00032;
        stars.rotation.y += 0.00006;
        gyroRing1.rotation.z += 0.0006;
        gyroRing2.rotation.z -= 0.00045;
      }

      if (!pointerDown) {
        const lerpK = reduced ? 1 : 0.075;
        const dy = shortestAngleDelta(globeGroup.rotation.y, targetRotRef.current.y);
        const dx = targetRotRef.current.x - globeGroup.rotation.x;
        globeGroup.rotation.y += dy * lerpK;
        globeGroup.rotation.x += dx * lerpK;

        if (
          !reduced &&
          !manualOrbitActive &&
          !drawerOpenRef.current &&
          performance.now() > userAutoOrbitPausedUntilRef.current
        ) {
          targetRotRef.current.y += 0.0004;
        }
      }

      // Dynamic unclipped framing: Earth always stays 100% inside viewport with full halo
      const aspect = viewW / Math.max(1, viewH);
      const isWideDesktop = viewW >= 960;
      const desiredCamZ = computeSafeCamZ(fov, aspect, drawerOpenRef.current);
      const desiredCamX = drawerOpenRef.current && isWideDesktop ? 0.68 : 0;
      const camLerp = reduced ? 1 : 0.068;

      camera.position.z += (desiredCamZ - camera.position.z) * camLerp;
      camera.position.x += (desiredCamX - camera.position.x) * camLerp;
      camera.lookAt(desiredCamX * 0.42, 0, 0);

      const pulsePhase = (elapsed * 0.85) % 1;
      for (const entry of pinEntries) {
        const isActive = entry.stop.slug === activeSlugRef.current;
        const isHovered = entry.stop.slug === hoveredSlug;

        if (isActive) {
          entry.headMat.color.set('#E73B24');
          entry.stemMat.color.set('#E73B24');
          const s = 1.42 + Math.sin(elapsed * 4.2) * 0.14;
          entry.headMesh.scale.setScalar(s);
          entry.ringMat.opacity = (1 - pulsePhase) * 0.88;
          entry.ringMesh.scale.setScalar(1 + pulsePhase * 2.25);
        } else if (isHovered) {
          entry.headMat.color.set('#FF6B52');
          entry.stemMat.color.set('#F2F4F8');
          entry.headMesh.scale.setScalar(1.34);
          entry.ringMat.opacity = 0.52;
          entry.ringMesh.scale.setScalar(1.3);
        } else {
          entry.headMat.color.set('#F2F4F8');
          entry.stemMat.color.set('#A8B2C1');
          entry.headMesh.scale.setScalar(0.9);
          entry.ringMat.opacity = 0;
        }
      }

      if (arcCurve) {
        const t = reduced ? 0.55 : (elapsed * 0.36) % 1;
        arcCurve.getPoint(t, sparkMesh.position);
      }

      renderer.render(scene, camera);

      const now = performance.now();
      if (now - lastTagSync > 32) {
        lastTagSync = now;
        const activeEntry = pinEntries.find((e) => e.stop.slug === activeSlugRef.current);
        if (activeEntry) {
          setActiveTag(projectEntry(activeEntry));
        }
        if (hoveredSlug && hoveredSlug !== activeSlugRef.current) {
          const hovEntry = pinEntries.find((e) => e.stop.slug === hoveredSlug);
          setHoveredTag(hovEntry ? projectEntry(hovEntry) : null);
        } else {
          setHoveredTag(null);
        }
      }
    };

    const startLoop = () => {
      if (isRunning || !isVisibleInViewport || document.hidden) return;
      isRunning = true;
      lastFrameMs = performance.now();
      rafId = window.requestAnimationFrame(animate);
    };

    const stopLoop = () => {
      isRunning = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Pause 60fps WebGL loop completely when globe scrolls off-screen or tab is hidden
    const viewObs =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisibleInViewport = entry.isIntersecting;
              if (isVisibleInViewport && !document.hidden) startLoop();
              else stopLoop();
            },
            { rootMargin: '160px 0px' }
          )
        : null;
    viewObs?.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      viewObs?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      ro.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('pointercancel', onPointerUp);
      domEl.removeEventListener('pointerleave', onPointerLeave);

      if (arcMesh) {
        arcMesh.geometry.dispose();
        (arcMesh.material as THREE.Material).dispose();
      }
      earthGeo.dispose();
      earthMat.dispose();
      cloudsGeo.dispose();
      cloudsMat.dispose();
      innerAtmoGeo.dispose();
      innerAtmoMat.dispose();
      outerAtmoGeo.dispose();
      outerAtmoMat.dispose();
      gyroRing1Geo.dispose();
      gyroRing1Mat.dispose();
      gyroRing2Geo.dispose();
      gyroRing2Mat.dispose();
      starGeo.dispose();
      starMat.dispose();
      hqHeadGeo.dispose();
      hqHeadMat.dispose();
      hqRingGeo.dispose();
      hqRingMat.dispose();
      sharedHitGeo.dispose();
      sharedHeadGeo.dispose();
      sharedStemGeo.dispose();
      sharedRingGeo.dispose();
      pinEntries.forEach((p) => {
        p.headMat.dispose();
        p.stemMat.dispose();
        p.ringMat.dispose();
      });
      pinHitMats.forEach((m) => m.dispose());
      sparkGeo.dispose();
      sparkMat.dispose();
      dayTex.dispose();
      normalTex.dispose();
      specTex.dispose();
      cloudsTex.dispose();
      renderer.dispose();

      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, shouldBoot]);

  return (
    <div
      className="absolute inset-0 h-full w-full"
      style={{
        cursor: isDragging ? 'grabbing' : isHoveringPin ? 'pointer' : 'grab',
      }}
    >
      <div
        ref={mountRef}
        aria-label="Interactive full-screen photorealistic 3D World Tour Earth globe"
        className={`h-full w-full touch-none select-none transition-opacity duration-700 ${
          texturesReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Active Circuit Floating Beacon Tag (Always clickable directly on the planet) */}
      {activeTag && activeTag.visible && !drawerOpen && (
        <button
          type="button"
          onClick={() => onSelectStop(activeTag.slug)}
          style={{
            transform: `translate3d(${activeTag.x}px, ${activeTag.y}px, 0) translate(-50%, -145%)`,
          }}
          className="pit-chamfer-sm absolute top-0 left-0 z-20 flex items-center gap-2 border border-[#E73B24]/80 bg-[#030A1C]/90 px-3 py-1.5 text-left shadow-[0_8px_28px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors hover:border-[#F2F4F8] hover:bg-[#081736]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#E73B24]" aria-hidden="true" />
          <span className="font-mono-data text-[10px] font-semibold tracking-[0.14em] text-[#F2F4F8] uppercase">
            {activeTag.title}
          </span>
          <span className="font-mono-data text-[9px] font-semibold tracking-[0.14em] text-[#E73B24] uppercase">
            Open Brief &rarr;
          </span>
        </button>
      )}

      {/* Hovered Pin Floating Preview Tag */}
      {hoveredTag && hoveredTag.visible && (
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${hoveredTag.x}px, ${hoveredTag.y}px, 0) translate(-50%, -145%)`,
          }}
          className="pit-chamfer-sm pointer-events-none absolute top-0 left-0 z-30 flex items-center gap-2 border border-[#F2F4F8]/45 bg-[#030A1C]/92 px-3 py-1.5 backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#F2F4F8]" />
          <span className="font-mono-data text-[10px] font-semibold tracking-[0.14em] text-[#F2F4F8] uppercase">
            {hoveredTag.title} · {hoveredTag.country}
          </span>
        </div>
      )}
    </div>
  );
}
