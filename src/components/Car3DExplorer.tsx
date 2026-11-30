import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { CarAngle } from '../data/teamData';

interface Car3DExplorerProps {
  activeAngle: CarAngle;
  onSelectAngle: (id: string) => void;
  angles: CarAngle[];
}

function buildConceptF1Hull(scene: THREE.Scene) {
  const carGroup = new THREE.Group();

  const blueMat = new THREE.MeshStandardMaterial({
    color: 0x081f48,
    metalness: 0.45,
    roughness: 0.32,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x0d0f14,
    metalness: 0.25,
    roughness: 0.55,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xe73b24,
    metalness: 0.35,
    roughness: 0.35,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x16181d,
    roughness: 0.85,
  });
  const rimRingMat = new THREE.MeshStandardMaterial({
    color: 0xe8c925,
    roughness: 0.4,
  });

  // Ground-effect floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.06, 1.8), carbonMat);
  floor.position.set(0, 0.08, 0);
  carGroup.add(floor);

  // Monocoque survival cell & nosecone
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.34, 0.62), blueMat);
  chassis.position.set(0.1, 0.3, 0);
  carGroup.add(chassis);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 0.42), blueMat);
  nose.position.set(1.95, 0.22, 0);
  nose.rotation.z = -0.07;
  carGroup.add(nose);

  const noseAccent = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 0.44), redMat);
  noseAccent.position.set(1.95, 0.3, 0);
  noseAccent.rotation.z = -0.07;
  carGroup.add(noseAccent);

  // Sidepods + Racing Red undercut accent
  for (const side of [-1, 1]) {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.34, 0.5), blueMat);
    pod.position.set(-0.15, 0.28, side * 0.56);
    carGroup.add(pod);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 0.52), redMat);
    stripe.position.set(-0.15, 0.41, side * 0.56);
    carGroup.add(stripe);
  }

  // Engine cover & shark fin
  const cover = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.45, 0.44), blueMat);
  cover.position.set(-0.85, 0.55, 0);
  carGroup.add(cover);

  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.04), blueMat);
  fin.position.set(-1.15, 0.82, 0);
  carGroup.add(fin);

  const finRed = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.05), redMat);
  finRed.position.set(-1.1, 0.92, 0);
  finRed.rotation.z = 0.22;
  carGroup.add(finRed);

  // Halo arch
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 10, 24, Math.PI), redMat);
  halo.rotation.x = Math.PI / 2;
  halo.rotation.z = -Math.PI / 2;
  halo.position.set(0.5, 0.55, 0);
  carGroup.add(halo);

  // Front Wing
  const frontWingMain = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 1.95), carbonMat);
  frontWingMain.position.set(2.58, 0.1, 0);
  carGroup.add(frontWingMain);

  const frontWingFlap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 1.92), redMat);
  frontWingFlap.position.set(2.44, 0.15, 0);
  frontWingFlap.rotation.z = 0.18;
  carGroup.add(frontWingFlap);

  for (const side of [-1, 1]) {
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.26, 0.04), blueMat);
    endplate.position.set(2.55, 0.2, side * 0.98);
    carGroup.add(endplate);
  }

  // Rear Wing
  const rearWingMain = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.06, 1.1), blueMat);
  rearWingMain.position.set(-2.22, 0.9, 0);
  rearWingMain.rotation.z = 0.2;
  carGroup.add(rearWingMain);

  const rearWingDrs = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 1.08), redMat);
  rearWingDrs.position.set(-2.32, 1.02, 0);
  rearWingDrs.rotation.z = 0.3;
  carGroup.add(rearWingDrs);

  for (const side of [-1, 1]) {
    const rwPlate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.55, 0.04), carbonMat);
    rwPlate.position.set(-2.22, 0.72, side * 0.56);
    carGroup.add(rwPlate);
  }

  // 4 Wheels
  const wheelCoords: [number, number, number][] = [
    [1.68, 0.33, 0.85],
    [1.68, 0.33, -0.85],
    [-1.68, 0.34, 0.88],
    [-1.68, 0.34, -0.88],
  ];

  for (const [wx, wy, wz] of wheelCoords) {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.34, 28), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(wx, wy, wz);
    carGroup.add(tire);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 8, 24), rimRingMat);
    ring.position.set(wx, wy, wz + (wz > 0 ? 0.175 : -0.175));
    carGroup.add(ring);
  }

  scene.add(carGroup);
  return carGroup;
}

export function Car3DExplorer({ activeAngle, onSelectAngle, angles }: Car3DExplorerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<'3d' | '2d'>('3d');
  const [webglFailed, setWebglFailed] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const cameraGoalRef = useRef(activeAngle.cameraHint);
  const userOrbitRef = useRef({ theta: 0.72, phi: 1.18, radius: 6.4 });

  useEffect(() => {
    cameraGoalRef.current = activeAngle.cameraHint;
    const [x, y, z] = activeAngle.cameraHint.pos;
    const r = Math.sqrt(x * x + y * y + z * z);
    userOrbitRef.current = {
      radius: r,
      theta: Math.atan2(z, x),
      phi: Math.acos(Math.min(0.99, Math.max(-0.99, y / r))),
    };
  }, [activeAngle]);

  useEffect(() => {
    if (mode !== '3d' || webglFailed || !mountRef.current) return;

    const container = mountRef.current;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );

    const ambient = new THREE.AmbientLight(0xf2f4f8, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe73b24, 1.1);
    rimLight.position.set(-6, 3, -4);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x4a78c2, 0.9);
    fillLight.position.set(0, -2, 4);
    scene.add(fillLight);

    // Subtle studio floor grid
    const grid = new THREE.GridHelper(12, 24, 0xe73b24, 0x1c3563);
    grid.position.y = 0.02;
    scene.add(grid);

    buildConceptF1Hull(scene);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      userOrbitRef.current.theta -= dx * 0.008;
      userOrbitRef.current.phi = Math.min(1.48, Math.max(0.35, userOrbitRef.current.phi - dy * 0.006));
    };
    const onPointerUp = () => {
      dragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const renderLoop = () => {
      const { radius, theta, phi } = userOrbitRef.current;
      const tx = radius * Math.sin(phi) * Math.cos(theta);
      const ty = radius * Math.cos(phi);
      const tz = radius * Math.sin(phi) * Math.sin(theta);

      camera.position.lerp(new THREE.Vector3(tx, ty, tz), 0.1);
      const [gx, gy, gz] = cameraGoalRef.current.target;
      camera.lookAt(gx, gy, gz);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [mode, webglFailed]);

  const showingFallback = mode === '2d' || webglFailed;

  return (
    <div className="relative border border-[#F2F4F8]/15 bg-[#000000]">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2F4F8]/12 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 bg-[#E73B24]" />
          <span className="font-mono-data text-[11px] tracking-[0.16em] uppercase text-[#F2F4F8]">
            {showingFallback ? '2D Livery Cutaway View' : 'Interactive 3D Concept Hull (Drag to Orbit)'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!webglFailed && (
            <button
              type="button"
              onClick={() => setMode((m) => (m === '3d' ? '2d' : '3d'))}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#F2F4F8]/20 bg-[#081F48]/60 px-3 py-1.5 font-mono-data text-[11px] uppercase tracking-wider text-[#F2F4F8] transition-colors hover:border-[#E73B24]"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{mode === '3d' ? 'Switch to 2D Livery' : 'Switch to 3D Hull'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            aria-expanded={dockOpen}
            className="inline-flex cursor-pointer items-center gap-2 border border-[#F2F4F8]/20 px-3 py-1.5 font-mono-data text-[11px] uppercase tracking-wider text-[#A8B2C1] hover:border-[#F2F4F8]/50 hover:text-[#F2F4F8]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dockOpen ? 'Hide Dock' : 'Camera Dock'}</span>
          </button>
        </div>
      </div>

      {/* Main Viewport */}
      <div className="relative h-[360px] w-full sm:h-[460px] bg-gradient-to-b from-[#081F48]/55 via-[#000000] to-[#000000]">
        {showingFallback ? (
          <div className="flex h-full w-full items-center justify-center bg-[#F2F4F8] p-6 sm:p-12">
            <img
              src={activeAngle.image}
              alt={activeAngle.title}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        ) : (
          <div
            ref={mountRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
            aria-label="Interactive 3D Hyundai F1 concept model"
          />
        )}

        {/* Camera & Angle Control Dock */}
        {dockOpen && (
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 border border-[#F2F4F8]/15 bg-[#000000]/85 px-3 py-2.5 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-1.5">
              {angles.map((angle) => {
                const isActive = angle.id === activeAngle.id;
                return (
                  <button
                    key={angle.id}
                    type="button"
                    onClick={() => onSelectAngle(angle.id)}
                    className={`cursor-pointer px-3 py-1.5 font-mono-data text-[11px] uppercase tracking-wider transition-colors ${
                      isActive
                        ? 'bg-[#E73B24] text-[#F2F4F8] font-semibold'
                        : 'bg-[#081F48]/60 text-[#A8B2C1] hover:text-[#F2F4F8]'
                    }`}
                  >
                    {angle.label}
                  </button>
                );
              })}
            </div>

            {!showingFallback && (
              <button
                type="button"
                onClick={() => onSelectAngle(activeAngle.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 font-mono-data text-[10px] uppercase tracking-wider text-[#A8B2C1] hover:text-[#F2F4F8]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset View</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Caption strip */}
      <div className="flex flex-col gap-1 border-t border-[#F2F4F8]/12 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#A8B2C1]">{activeAngle.caption}</p>
        <span className="font-mono-data text-[10px] uppercase tracking-[0.14em] text-[#E73B24]">
          Concept Representation · Fallback Ready
        </span>
      </div>
    </div>
  );
}
