import * as THREE from 'three';

export type FinishId = 'hyundai-blue' | 'ice-white' | 'carbon-black';
export type ArtifactPreset = 'f1-chassis' | 'aero-helmet' | 'turbine-monolith' | 'telemetry-core';

export interface ProceduralTextures {
  carbonAlbedo: THREE.CanvasTexture;
  carbonBump: THREE.CanvasTexture;
  brushedMetalBump: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const aniso = Math.max(1, Math.min(8, maxAnisotropy));

  const albCanvas = document.createElement('canvas');
  albCanvas.width = 256;
  albCanvas.height = 256;
  const actx = albCanvas.getContext('2d');
  if (actx) {
    actx.fillStyle = '#0f1422';
    actx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 400; i++) {
      const shade = 16 + ((i * 37) % 32);
      actx.fillStyle = `rgb(${shade},${shade + 4},${shade + 12})`;
      actx.fillRect((i * 53) % 256, (i * 97) % 256, 8 + (i % 12), 4 + (i % 7));
    }
  }
  const carbonAlbedo = new THREE.CanvasTexture(albCanvas);
  carbonAlbedo.colorSpace = THREE.SRGBColorSpace;
  carbonAlbedo.wrapS = THREE.RepeatWrapping;
  carbonAlbedo.wrapT = THREE.RepeatWrapping;
  carbonAlbedo.repeat.set(3, 3);
  carbonAlbedo.anisotropy = aniso;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bctx = bumpCanvas.getContext('2d');
  if (bctx) {
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 400; i++) {
      const shade = 95 + ((i * 29) % 70);
      bctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bctx.fillRect((i * 53) % 256, (i * 97) % 256, 8 + (i % 12), 4 + (i % 7));
    }
  }
  const carbonBump = new THREE.CanvasTexture(bumpCanvas);
  carbonBump.wrapS = THREE.RepeatWrapping;
  carbonBump.wrapT = THREE.RepeatWrapping;
  carbonBump.repeat.set(3, 3);
  carbonBump.anisotropy = aniso;

  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = 256;
  metalCanvas.height = 256;
  const mctx = metalCanvas.getContext('2d');
  if (mctx) {
    mctx.fillStyle = '#828282';
    mctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = 112 + ((y * 19) % 44);
      mctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      mctx.fillRect(0, y, 256, 1);
    }
  }
  const brushedMetalBump = new THREE.CanvasTexture(metalCanvas);
  brushedMetalBump.wrapS = THREE.RepeatWrapping;
  brushedMetalBump.wrapT = THREE.RepeatWrapping;
  brushedMetalBump.repeat.set(2, 2);
  brushedMetalBump.anisotropy = aniso;

  return {
    carbonAlbedo,
    carbonBump,
    brushedMetalBump,
    dispose: () => {
      carbonAlbedo.dispose();
      carbonBump.dispose();
      brushedMetalBump.dispose();
    },
  };
}

const HYUNDAI_PALETTES: Record<
  FinishId,
  {
    base: string;
    baseGrain: string;
    carbon: string;
    chips: string[];
    accent: string;
    accentHex: number;
    primaryHex: number;
    rubber: number;
    titanium: number;
  }
> = {
  'hyundai-blue': {
    base: '#081f48',
    baseGrain: '#0d2b5e',
    carbon: '#0a0d14',
    chips: ['#131b2b', '#070a10', '#18243a', '#0f1624', '#1d2d4a'],
    accent: '#e73b24',
    accentHex: 0xe73b24,
    primaryHex: 0x081f48,
    rubber: 0x0c0d0f,
    titanium: 0xa8b2c1,
  },
  'ice-white': {
    base: '#f2f4f8',
    baseGrain: '#dce2ec',
    carbon: '#081f48',
    chips: ['#0f2b5c', '#061530', '#183c78', '#0b224a', '#244b8f'],
    accent: '#e73b24',
    accentHex: 0xe73b24,
    primaryHex: 0xf2f4f8,
    rubber: 0x111317,
    titanium: 0xa8b2c1,
  },
  'carbon-black': {
    base: '#12151c',
    baseGrain: '#1a1f29',
    carbon: '#050608',
    chips: ['#141820', '#060709', '#1c222e', '#0c0e14', '#242b3a'],
    accent: '#e73b24',
    accentHex: 0xe73b24,
    primaryHex: 0x12151c,
    rubber: 0x060606,
    titanium: 0x7e8896,
  },
};

const DEG = Math.PI / 180;
const SHELL = { x: 0.78, y: 0.85, z: 1.14, yc: 0.06, zc: -0.08 };
const PHI_MAX = 156 * DEG;
const VISOR = { dA: 43 * DEG, phiC: 85 * DEG, dPhi: 14.5 * DEG, n: 3.2 };

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleShellPoint(alpha: number, phi: number, out = new THREE.Vector3()): THREE.Vector3 {
  const sp = Math.sin(phi);
  const cp = Math.cos(phi);
  const sa = Math.sin(alpha);
  const ca = Math.cos(alpha);
  let x = SHELL.x * sp * sa;
  let y = SHELL.yc + SHELL.y * cp;
  let z = SHELL.zc + SHELL.z * sp * ca;
  const front = Math.max(0, ca) ** 1.5;
  const rear = Math.max(0, -ca);
  const chin = smoothstep(72 * DEG, PHI_MAX, phi);
  z += 0.22 * front * chin;
  x *= 1 - 0.24 * front * chin;
  y += (-0.22 * front + 0.14 * rear) * chin;
  z -= 0.05 * rear * smoothstep(40 * DEG, 95 * DEG, phi) * (1 - chin);
  x *= 1 - 0.13 * rear * smoothstep(55 * DEG, 150 * DEG, phi);
  z += 0.14 * rear * smoothstep(78 * DEG, PHI_MAX, phi);
  y -= 0.07 * (1 - smoothstep(0, 55 * DEG, phi));
  const crown = Math.sin(Math.min(phi, Math.PI / 2) * 2) * 0.5 + 0.5;
  x *= 1 + 0.03 * crown * (1 - front);
  return out.set(x, y, z);
}

function sampleShellNormal(alpha: number, phi: number, out = new THREE.Vector3()): THREE.Vector3 {
  const eps = 0.004;
  const p = Math.min(Math.max(phi, eps), PHI_MAX - eps);
  const vA = sampleShellPoint(alpha + eps, p).sub(sampleShellPoint(alpha - eps, p));
  const vP = sampleShellPoint(alpha, p + eps).sub(sampleShellPoint(alpha, p - eps));
  return out.crossVectors(vP, vA).normalize();
}

function visorPortNorm(alpha: number, phi: number) {
  if (Math.abs(alpha) > Math.PI / 2) return 99;
  const aN = Math.abs(alpha) / VISOR.dA;
  const pN = Math.abs(phi - VISOR.phiC) / VISOR.dPhi;
  return aN ** VISOR.n + pN ** VISOR.n;
}

function superellipseUvToAngle(u: number, v: number, scale: { a: number; phi: number }, phiShift = 0) {
  const exp = VISOR.n + 0.4;
  const maxAbs = Math.max(Math.abs(u), Math.abs(v));
  const lp = (Math.abs(u) ** exp + Math.abs(v) ** exp) ** (1 / exp);
  const ratio = lp > 1e-6 ? maxAbs / lp : 1;
  return {
    a: u * ratio * VISOR.dA * scale.a,
    phi: VISOR.phiC + phiShift + v * ratio * VISOR.dPhi * scale.phi,
  };
}

function createHelmetShellGeo(segU: number, segV: number, opts: { port: boolean; inset?: number }) {
  const pos = new Float32Array((segU + 1) * (segV + 1) * 3);
  const uv = new Float32Array((segU + 1) * (segV + 1) * 2);
  const pt = new THREE.Vector3();
  const center = new THREE.Vector3(0, SHELL.yc - 0.1, SHELL.zc);
  const inset = opts.inset ?? 1;

  let pi = 0;
  let ui = 0;
  for (let iv = 0; iv <= segV; iv++) {
    const phi = (iv / segV) * PHI_MAX;
    for (let iu = 0; iu <= segU; iu++) {
      sampleShellPoint((iu / segU - 0.5) * Math.PI * 2, phi, pt);
      if (inset !== 1) pt.sub(center).multiplyScalar(inset).add(center);
      pos[pi++] = pt.x;
      pos[pi++] = pt.y;
      pos[pi++] = pt.z;
      uv[ui++] = iu / segU;
      uv[ui++] = 1 - iv / segV;
    }
  }

  const indices: number[] = [];
  const row = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    const phiMid = ((iv + 0.5) / segV) * PHI_MAX;
    for (let iu = 0; iu < segU; iu++) {
      const aMid = ((iu + 0.5) / segU - 0.5) * Math.PI * 2;
      if (opts.port && visorPortNorm(aMid, phiMid) < 1) continue;
      const a = iv * row + iu;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, c, d, a, d, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const norm = geo.getAttribute('normal');
  for (let iv = 0; iv <= segV; iv++) {
    const i0 = iv * row;
    const i1 = i0 + segU;
    const nx = norm.getX(i0) + norm.getX(i1);
    const ny = norm.getY(i0) + norm.getY(i1);
    const nz = norm.getZ(i0) + norm.getZ(i1);
    const len = Math.hypot(nx, ny, nz) || 1;
    norm.setXYZ(i0, nx / len, ny / len, nz / len);
    norm.setXYZ(i1, nx / len, ny / len, nz / len);
  }
  return geo;
}

function createVisorGeo(segU: number, segV: number, offset: number) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const pt = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const scale = { a: 1.13, phi: 1.28 };

  for (let iv = 0; iv <= segV; iv++) {
    const v = (iv / segV) * 2 - 1;
    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const { a, phi } = superellipseUvToAngle(u, v, scale, 2.5 * DEG);
      sampleShellPoint(a, phi, pt);
      sampleShellNormal(a, phi, nrm);
      const bulge = 0.018 * (1 - u * u) * (1 - v * v);
      pt.addScaledVector(nrm, offset + bulge);
      pos.push(pt.x, pt.y, pt.z);
      uv.push(iu / segU, iv / segV);
    }
  }

  const row = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * row + iu;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      idx.push(a, d, c, a, b, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function portCurve(scaleFactor: number, normalOffset: number, scale = { a: 1, phi: 1 }, phiShift = 0) {
  const pts: THREE.Vector3[] = [];
  const nrm = new THREE.Vector3();
  const n = VISOR.n;
  for (let i = 0; i < 120; i++) {
    const th = (i / 120) * Math.PI * 2;
    const ct = Math.cos(th);
    const st = Math.sin(th);
    const u = Math.sign(ct) * Math.abs(ct) ** (2 / n) * scaleFactor;
    const v = Math.sign(st) * Math.abs(st) ** (2 / n) * scaleFactor;
    const alpha = u * VISOR.dA * scale.a;
    const phi = VISOR.phiC + phiShift + v * VISOR.dPhi * scale.phi;
    const pt = sampleShellPoint(alpha, phi);
    sampleShellNormal(alpha, phi, nrm);
    pts.push(pt.addScaledVector(nrm, normalOffset));
  }
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal');
}

function rimCurve(normalOffset: number) {
  const pts: THREE.Vector3[] = [];
  const nrm = new THREE.Vector3();
  for (let i = 0; i < 120; i++) {
    const alpha = (i / 120 - 0.5) * Math.PI * 2;
    const pt = sampleShellPoint(alpha, PHI_MAX);
    sampleShellNormal(alpha, PHI_MAX, nrm);
    pts.push(pt.addScaledVector(nrm, normalOffset));
  }
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal');
}

function buildHelmetCanvasMaps(palette: (typeof HYUNDAI_PALETTES)[FinishId], maxAniso: number) {
  const W = 2048;
  const H = 1024;
  const makeC = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    return c;
  };
  const albC = makeC();
  const rghC = makeC();
  const bmpC = makeC();
  const actx = albC.getContext('2d')!;
  const rctx = rghC.getContext('2d')!;
  const bctx = bmpC.getContext('2d')!;
  const rand = seededRand(27);

  actx.fillStyle = palette.base;
  actx.fillRect(0, 0, W, H);
  rctx.fillStyle = 'rgb(155,155,155)';
  rctx.fillRect(0, 0, W, H);
  bctx.fillStyle = 'rgb(128,128,128)';
  bctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 9000; i++) {
    const rx = rand() * W;
    const ry = rand() * H;
    actx.fillStyle = palette.baseGrain;
    actx.globalAlpha = 0.18 + rand() * 0.25;
    actx.fillRect(rx, ry, 2 + rand() * 5, 2 + rand() * 5);
  }
  actx.globalAlpha = 1;

  const uFn = (deg: number) => 0.5 + deg / 360;
  const topFn = (deg: number) => 0.2 + 0.045 * Math.sin(deg * 0.045) + 0.02 * Math.sin(deg * 0.11 + 1);
  const botFn = (deg: number) => 0.8 + 0.055 * Math.sin(deg * 0.055 + 1.2) + 0.025 * Math.sin(deg * 0.13);

  const clipBand = (ctx: CanvasRenderingContext2D, sign: number) => {
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = 30 + (126 * i) / 48;
      const px = uFn(sign * a) * W;
      const py = topFn(a) * H;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    for (let i = 48; i >= 0; i--) {
      const a = 30 + (126 * i) / 48;
      ctx.lineTo(uFn(sign * a) * W, botFn(a) * H);
    }
    ctx.closePath();
  };

  for (const sign of [1, -1]) {
    actx.save();
    clipBand(actx, sign);
    actx.clip();
    actx.fillStyle = palette.carbon;
    actx.fillRect(0, 0, W, H);
    for (let i = 0; i < 2400; i++) {
      const cx = uFn(sign * (30 + rand() * 126)) * W;
      const cy = (0.15 + rand() * 0.72) * H;
      const cw = 16 + rand() * 70;
      const ch = 7 + rand() * 26;
      actx.save();
      actx.translate(cx, cy);
      actx.rotate(rand() * Math.PI);
      actx.fillStyle = palette.chips[Math.floor(rand() * palette.chips.length)];
      actx.fillRect(-cw / 2, -ch / 2, cw, ch);
      actx.restore();
    }
    actx.restore();

    rctx.save();
    clipBand(rctx, sign);
    rctx.clip();
    rctx.fillStyle = 'rgb(88,88,88)';
    rctx.fillRect(0, 0, W, H);
    rctx.restore();

    bctx.save();
    clipBand(bctx, sign);
    bctx.clip();
    for (let i = 0; i < 2400; i++) {
      const cx = uFn(sign * (30 + rand() * 126)) * W;
      const cy = (0.15 + rand() * 0.72) * H;
      const cw = 16 + rand() * 70;
      const ch = 7 + rand() * 26;
      const g = 70 + Math.floor(rand() * 130);
      bctx.save();
      bctx.translate(cx, cy);
      bctx.rotate(rand() * Math.PI);
      bctx.fillStyle = `rgb(${g},${g},${g})`;
      bctx.fillRect(-cw / 2, -ch / 2, cw, ch);
      bctx.restore();
    }
    bctx.restore();
  }

  const drawStripe = (
    ctx: CanvasRenderingContext2D,
    sign: number,
    yFn: (deg: number) => number,
    lw: number
  ) => {
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const a = 18 + (160 * i) / 140;
      const sx = uFn(sign * a) * W;
      const sy = yFn(a) * H;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  for (const sign of [1, -1]) {
    actx.strokeStyle = palette.accent;
    rctx.strokeStyle = 'rgb(95,95,95)';
    for (let k = 0; k < 6; k++) {
      const fn = (d: number) =>
        0.82 + k * 0.026 + 0.04 * Math.sin(d * 0.052 + k * 0.36) + 0.024 * Math.sin(d * 0.118 + 1.3 + k * 0.5);
      drawStripe(actx, sign, fn, 4.4);
      drawStripe(rctx, sign, fn, 4.4);
    }
    for (let k = 0; k < 3; k++) {
      const fn = (d: number) => topFn(d) - 0.018 - k * 0.026 + 0.012 * Math.sin(d * 0.09 + k);
      drawStripe(actx, sign, fn, 4.0);
      drawStripe(rctx, sign, fn, 4.0);
    }
  }
  for (const sign of [1, -1]) {
    actx.strokeStyle = '#F2F4F8';
    for (let k = 0; k < 2; k++) {
      drawStripe(actx, sign, (d) => 0.08 + k * 0.032 + 0.012 * Math.sin(d * 0.08 + k), 3.6);
    }
  }

  const toTex = (c: HTMLCanvasElement, srgb: boolean) => {
    const tex = new THREE.CanvasTexture(c);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = Math.max(1, Math.min(8, maxAniso));
    tex.needsUpdate = true;
    return tex;
  };

  return {
    albedo: toTex(albC, true),
    rough: toTex(rghC, false),
    bump: toTex(bmpC, false),
  };
}

function withExplode(obj: THREE.Object3D, base: [number, number, number], explode: [number, number, number]) {
  obj.position.set(...base);
  obj.userData.explodeSpec = {
    basePos: new THREE.Vector3(...base),
    explodeVec: new THREE.Vector3(...explode),
  };
  return obj;
}

function orientOnShell(obj: THREE.Object3D, alpha: number, phi: number, offset = 0) {
  const pt = sampleShellPoint(alpha, phi);
  const nrm = sampleShellNormal(alpha, phi);
  const tanA = sampleShellPoint(alpha + 0.01, phi).sub(sampleShellPoint(alpha - 0.01, phi)).normalize();
  const bi = new THREE.Vector3().crossVectors(nrm, tanA).normalize();
  const tan = new THREE.Vector3().crossVectors(bi, nrm).normalize();
  obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tan, bi, nrm));
  return pt.addScaledVector(nrm, offset);
}

export function buildAeroHelmet(
  finish: FinishId,
  isSoftwareGl: boolean,
  brushedBump: THREE.Texture,
  maxAniso = 4
): THREE.Group {
  const group = new THREE.Group();
  const palette = HYUNDAI_PALETTES[finish];
  const maps = buildHelmetCanvasMaps(palette, maxAniso);

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: maps.albedo,
    roughnessMap: maps.rough,
    bumpMap: maps.bump,
    bumpScale: 1.2,
    roughness: 0.72,
    metalness: 0.14,
    clearcoat: 0.55,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.85,
  });
  const rubberMat = new THREE.MeshStandardMaterial({ color: palette.rubber, roughness: 0.85, metalness: 0.05 });
  const linerMat = new THREE.MeshStandardMaterial({
    color: 0x0a0c12,
    roughness: 0.95,
    metalness: 0,
    side: THREE.BackSide,
  });
  const ventMat = new THREE.MeshStandardMaterial({
    color: finish === 'ice-white' ? 0x081f48 : 0x161b26,
    roughness: 0.35,
    metalness: 0.4,
    envMapIntensity: 0.75,
  });
  const tiMat = new THREE.MeshPhysicalMaterial({
    color: palette.titanium,
    bumpMap: brushedBump,
    bumpScale: 0.01,
    roughness: 0.25,
    metalness: 0.92,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: palette.accentHex,
    emissive: palette.accentHex,
    emissiveIntensity: 0.22,
    roughness: 0.3,
    metalness: 0.35,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x070b14,
    roughness: 0.05,
    metalness: 0.85,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.7,
    transparent: true,
    opacity: isSoftwareGl ? 0.9 : 0.94,
    side: THREE.DoubleSide,
  });

  const outerShell = new THREE.Mesh(createHelmetShellGeo(192, 96, { port: true }), shellMat);
  outerShell.castShadow = true;
  outerShell.receiveShadow = true;
  group.add(withExplode(outerShell, [0, 0, 0], [0, 0.46, 0]));

  const liner = new THREE.Mesh(createHelmetShellGeo(72, 48, { port: false, inset: 0.93 }), linerMat);
  group.add(withExplode(liner, [0, 0, 0], [0, 0.3, 0]));

  const portTrim = new THREE.Mesh(new THREE.TubeGeometry(portCurve(1, 0.004), 220, 0.03, 10, true), rubberMat);
  group.add(withExplode(portTrim, [0, 0, 0], [0, 0.46, 0]));

  const bottomTrim = new THREE.Mesh(new THREE.TubeGeometry(rimCurve(-0.005), 220, 0.042, 10, true), rubberMat);
  group.add(withExplode(bottomTrim, [0, 0, 0], [0, -0.52, 0]));

  const visor = new THREE.Mesh(createVisorGeo(64, 28, 0.03), visorMat);
  group.add(withExplode(visor, [0, 0, 0], [0, 0.14, 0.72]));

  const visorSeal = new THREE.Mesh(
    new THREE.TubeGeometry(portCurve(1, 0.03, { a: 1.13, phi: 1.28 }, 2.5 * DEG), 220, 0.012, 8, true),
    new THREE.MeshStandardMaterial({ color: 0x23262a, roughness: 0.4, metalness: 0.7 })
  );
  group.add(withExplode(visorSeal, [0, 0, 0], [0, 0.14, 0.72]));

  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    const pos = orientOnShell(pivot, side * (VISOR.dA * 1.13 + 5 * DEG), VISOR.phiC + 1 * DEG, 0.035);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.05, 36), tiMat);
    disc.rotation.x = Math.PI / 2;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.009, 10, 40), accentMat);
    ring.position.z = 0.03;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 20), rubberMat);
    pin.rotation.x = Math.PI / 2;
    pin.position.z = 0.012;
    pivot.add(disc, ring, pin);
    group.add(withExplode(pivot, [pos.x, pos.y, pos.z], [side * 0.56, 0, 0.12]));
  }

  for (const side of [-1, 1]) {
    const vent = new THREE.Group();
    const pos = orientOnShell(vent, side * 11 * DEG, 31 * DEG, 0.012);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.26, 0.05), ventMat);
    const accent = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.012), accentMat);
    accent.position.z = 0.028;
    for (let k = -2; k <= 2; k++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.012, 0.02), rubberMat);
      slat.position.set(0, k * 0.036, 0.034);
      vent.add(slat);
    }
    vent.add(box, accent);
    group.add(withExplode(vent, [pos.x, pos.y, pos.z], [side * 0.26, 0.66, 0.2]));
  }

  const chinVent = new THREE.Group();
  const chinPos = orientOnShell(chinVent, 0, 126 * DEG, 0.01);
  const chinBody = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.06), rubberMat);
  chinVent.add(chinBody);
  for (let k = -1; k <= 1; k++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.018, 0.02), accentMat);
    bar.position.set(0, k * 0.036, 0.034);
    chinVent.add(bar);
  }
  group.add(withExplode(chinVent, [chinPos.x, chinPos.y, chinPos.z], [0, -0.28, 0.52]));

  const spoilerShape = new THREE.Shape();
  spoilerShape.moveTo(-0.06, -0.08);
  spoilerShape.lineTo(0.38, 0);
  spoilerShape.lineTo(0.42, 0.055);
  spoilerShape.lineTo(0.08, 0.1);
  spoilerShape.lineTo(-0.06, 0.07);
  spoilerShape.closePath();
  const spoilerGeo = new THREE.ExtrudeGeometry(spoilerShape, {
    depth: 0.6,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  spoilerGeo.rotateY(Math.PI / 2);
  spoilerGeo.translate(-0.3, 0, 0);
  const spoiler = new THREE.Mesh(spoilerGeo, ventMat);
  spoiler.castShadow = true;
  const spAnchor = sampleShellPoint(Math.PI, 70 * DEG);
  group.add(withExplode(spoiler, [0, spAnchor.y - 0.03, spAnchor.z + 0.2], [0, 0.34, -0.66]));

  for (const side of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.012), accentMat);
    const pos = orientOnShell(strip, side * 112 * DEG, 116 * DEG, 0.008);
    group.add(withExplode(strip, [pos.x, pos.y, pos.z], [side * 0.34, -0.1, -0.1]));
  }

  group.rotation.y = -0.62;
  group.userData.disposeExtra = () => {
    maps.albedo.dispose();
    maps.rough.dispose();
    maps.bump.dispose();
  };
  return group;
}

type ChassisStation = { x: number; halfWidth: number; halfHeight: number; centerY: number };

function createChassisLoft(stations: ChassisStation[], radialSegments = 28) {
  const centerLine = new THREE.CatmullRomCurve3(
    stations.map((s) => new THREE.Vector3(s.x, s.halfWidth, s.halfHeight)),
    false,
    'centripetal'
  );
  const heightLine = new THREE.CatmullRomCurve3(
    stations.map((s) => new THREE.Vector3(s.x, s.centerY, 0)),
    false,
    'centripetal'
  );
  const longitudinalSegments = Math.max(24, stations.length * 8);
  const positions: number[] = [];
  const indices: number[] = [];

  for (let ix = 0; ix <= longitudinalSegments; ix++) {
    const t = ix / longitudinalSegments;
    const section = centerLine.getPoint(t);
    const center = heightLine.getPoint(t).y;
    for (let ir = 0; ir <= radialSegments; ir++) {
      const angle = (ir / radialSegments) * Math.PI * 2;
      const exponent = 0.88;
      const sin = Math.sign(Math.sin(angle)) * Math.abs(Math.sin(angle)) ** exponent;
      const cos = Math.sign(Math.cos(angle)) * Math.abs(Math.cos(angle)) ** exponent;
      positions.push(section.x, center + sin * section.z, cos * section.y);
    }
  }

  const row = radialSegments + 1;
  for (let ix = 0; ix < longitudinalSegments; ix++) {
    for (let ir = 0; ir < radialSegments; ir++) {
      const a = ix * row + ir;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createWingGeometry(chord: number, span: number, thickness: number) {
  const profile = new THREE.Shape();
  profile.moveTo(-chord * 0.5, -thickness * 0.18);
  profile.quadraticCurveTo(-chord * 0.12, thickness * 0.82, chord * 0.28, thickness * 0.55);
  profile.quadraticCurveTo(chord * 0.48, thickness * 0.34, chord * 0.5, 0);
  profile.quadraticCurveTo(chord * 0.12, -thickness * 0.34, -chord * 0.5, -thickness * 0.18);
  const geometry = new THREE.ExtrudeGeometry(profile, {
    depth: span,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: Math.min(thickness * 0.16, 0.012),
    bevelThickness: Math.min(thickness * 0.16, 0.012),
    curveSegments: 8,
  });
  geometry.translate(0, 0, -span / 2);
  geometry.computeVertexNormals();
  return geometry;
}

function addChassisTube(
  parent: THREE.Group,
  start: THREE.Vector3,
  end: THREE.Vector3,
  radius: number,
  material: THREE.Material,
  radialSegments = 10
) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.82, radius, direction.length(), radialSegments),
    material
  );
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function buildConceptF1Chassis(finish: FinishId, textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const pal = HYUNDAI_PALETTES[finish];
  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: pal.primaryHex,
    metalness: finish === 'ice-white' ? 0.12 : 0.34,
    roughness: 0.23,
    clearcoat: 0.9,
    clearcoatRoughness: 0.18,
    sheen: 0.16,
    sheenRoughness: 0.45,
  });
  const carbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x11141b,
    map: textures.carbonAlbedo,
    bumpMap: textures.carbonBump,
    bumpScale: 0.008,
    metalness: 0.3,
    roughness: 0.42,
    clearcoat: 0.22,
  });
  const redMat = new THREE.MeshPhysicalMaterial({
    color: pal.accentHex,
    metalness: 0.26,
    roughness: 0.24,
    clearcoat: 0.8,
    clearcoatRoughness: 0.16,
  });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x111215, roughness: 0.92 });
  const rimMat = new THREE.MeshPhysicalMaterial({
    color: 0x7e8998,
    bumpMap: textures.brushedMetalBump,
    bumpScale: 0.006,
    metalness: 0.88,
    roughness: 0.24,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x343b46, metalness: 0.82, roughness: 0.3 });
  const cockpitMat = new THREE.MeshPhysicalMaterial({
    color: 0x06090e,
    metalness: 0.28,
    roughness: 0.16,
    clearcoat: 0.72,
  });

  // Sculpted carbon floor, shaped around the tunnels instead of a rectangular plate.
  const floor = new THREE.Mesh(
    createChassisLoft([
      { x: -1.7, halfWidth: 0.43, halfHeight: 0.045, centerY: -0.25 },
      { x: -1.28, halfWidth: 0.7, halfHeight: 0.055, centerY: -0.26 },
      { x: -0.55, halfWidth: 0.76, halfHeight: 0.055, centerY: -0.26 },
      { x: 0.35, halfWidth: 0.67, halfHeight: 0.052, centerY: -0.27 },
      { x: 1.12, halfWidth: 0.39, halfHeight: 0.04, centerY: -0.28 },
      { x: 1.84, halfWidth: 0.13, halfHeight: 0.028, centerY: -0.28 },
    ], 24),
    carbonMat
  );
  floor.castShadow = true;
  floor.receiveShadow = true;
  group.add(withExplode(floor, [0, 0, 0], [0, -0.42, 0]));

  // Continuous monocoque and tapered nose with a proper raised cockpit spine.
  const tub = new THREE.Mesh(
    createChassisLoft([
      { x: -1.36, halfWidth: 0.29, halfHeight: 0.23, centerY: 0.015 },
      { x: -0.95, halfWidth: 0.43, halfHeight: 0.34, centerY: 0.045 },
      { x: -0.43, halfWidth: 0.4, halfHeight: 0.38, centerY: 0.06 },
      { x: 0.08, halfWidth: 0.34, halfHeight: 0.34, centerY: 0.055 },
      { x: 0.54, halfWidth: 0.27, halfHeight: 0.27, centerY: 0.01 },
      { x: 0.94, halfWidth: 0.21, halfHeight: 0.22, centerY: -0.055 },
      { x: 1.35, halfWidth: 0.145, halfHeight: 0.145, centerY: -0.11 },
      { x: 1.8, halfWidth: 0.075, halfHeight: 0.075, centerY: -0.17 },
      { x: 2.03, halfWidth: 0.018, halfHeight: 0.025, centerY: -0.19 },
    ], 36),
    primaryMat
  );
  tub.castShadow = true;
  tub.receiveShadow = true;
  group.add(withExplode(tub, [0, 0, 0], [0, 0.22, 0]));

  // Rear engine cover transitions into the gearbox; sculpted ducts sit on each sidepod.
  const engineCover = new THREE.Mesh(
    createChassisLoft([
      { x: -1.36, halfWidth: 0.22, halfHeight: 0.2, centerY: 0.12 },
      { x: -1.08, halfWidth: 0.28, halfHeight: 0.3, centerY: 0.15 },
      { x: -0.72, halfWidth: 0.3, halfHeight: 0.39, centerY: 0.17 },
      { x: -0.36, halfWidth: 0.25, halfHeight: 0.34, centerY: 0.17 },
      { x: -0.08, halfWidth: 0.18, halfHeight: 0.23, centerY: 0.15 },
    ], 28),
    primaryMat
  );
  engineCover.castShadow = true;
  group.add(withExplode(engineCover, [0, 0, 0], [-0.18, 0.34, 0]));

  for (const side of [-1, 1]) {
    const pod = new THREE.Mesh(
      createChassisLoft([
        { x: -1.02, halfWidth: 0.055, halfHeight: 0.11, centerY: -0.025 },
        { x: -0.78, halfWidth: 0.16, halfHeight: 0.21, centerY: -0.045 },
        { x: -0.34, halfWidth: 0.2, halfHeight: 0.22, centerY: -0.07 },
        { x: 0.18, halfWidth: 0.18, halfHeight: 0.19, centerY: -0.08 },
        { x: 0.55, halfWidth: 0.115, halfHeight: 0.14, centerY: -0.095 },
        { x: 0.75, halfWidth: 0.025, halfHeight: 0.055, centerY: -0.12 },
      ], 28),
      primaryMat
    );
    pod.position.z = side * 0.48;
    pod.castShadow = true;
    pod.receiveShadow = true;
    group.add(withExplode(pod, [0, 0, 0], [0, 0.08, side * 0.36]));

    // Recessed inlet and dark internal throat on the forward side of each pod.
    const inlet = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 10, 32), darkMetalMat);
    inlet.scale.set(1.2, 0.72, 0.48);
    inlet.rotation.y = Math.PI / 2;
    inlet.position.set(0.48, -0.002, side * 0.48);
    group.add(withExplode(inlet, inlet.position.toArray() as [number, number, number], [0, 0.18, side * 0.48]));

    const inletCore = new THREE.Mesh(new THREE.CircleGeometry(0.092, 32), cockpitMat);
    inletCore.rotation.y = side * Math.PI / 2;
    inletCore.position.set(0.49, -0.002, side * 0.48);
    group.add(withExplode(inletCore, inletCore.position.toArray() as [number, number, number], [0, 0.18, side * 0.48]));

    // Slim, raised livery pinstripe follows the sidepod shoulder.
    const stripe = new THREE.Mesh(new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.58, 0.018, side * 0.57),
        new THREE.Vector3(0.27, 0.06, side * 0.635),
        new THREE.Vector3(-0.24, 0.045, side * 0.64),
        new THREE.Vector3(-0.7, 0.01, side * 0.56),
      ]), 36, 0.012, 8, false), redMat);
    group.add(withExplode(stripe, [0, 0, 0], [0, 0.15, side * 0.43]));
  }

  // Recessed cockpit, seat and steering wheel visible inside the survival cell.
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), cockpitMat);
  cockpit.scale.set(0.32, 0.115, 0.205);
  cockpit.position.set(0.25, 0.34, 0);
  group.add(withExplode(cockpit, cockpit.position.toArray() as [number, number, number], [0, 0.42, 0]));
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.23, 0.23), rubberMat);
  seat.position.set(-0.05, 0.23, 0);
  seat.rotation.z = -0.15;
  group.add(withExplode(seat, seat.position.toArray() as [number, number, number], [0, 0.4, 0]));
  const steering = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.012, 8, 24), darkMetalMat);
  steering.position.set(0.43, 0.34, 0);
  steering.rotation.y = Math.PI / 2;
  group.add(withExplode(steering, steering.position.toArray() as [number, number, number], [0.08, 0.44, 0]));

  // Three-pillar titanium halo with smooth bent tubes, rather than a flat half-ring.
  const haloGroup = new THREE.Group();
  const haloPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.43, 0.34, 0),
    new THREE.Vector3(0.38, 0.56, 0),
    new THREE.Vector3(0.24, 0.65, 0),
    new THREE.Vector3(-0.08, 0.64, 0),
    new THREE.Vector3(-0.26, 0.54, 0),
    new THREE.Vector3(-0.29, 0.36, 0),
  ]);
  haloGroup.add(new THREE.Mesh(new THREE.TubeGeometry(haloPath, 48, 0.022, 10, false), rimMat));
  addChassisTube(haloGroup, new THREE.Vector3(0.4, 0.39, 0), new THREE.Vector3(0.34, 0.59, 0), 0.025, rimMat);
  addChassisTube(haloGroup, new THREE.Vector3(-0.24, 0.39, 0), new THREE.Vector3(-0.18, 0.58, 0), 0.025, rimMat);
  group.add(withExplode(haloGroup, [0, 0, 0], [0, 0.52, 0]));

  // Shark-fin engine cover spine.
  const finShape = new THREE.Shape();
  finShape.moveTo(-1.08, 0.31);
  finShape.lineTo(-0.91, 0.67);
  finShape.lineTo(-0.66, 0.53);
  finShape.lineTo(-0.2, 0.39);
  finShape.lineTo(-0.47, 0.31);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.026, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 2 });
  finGeo.translate(0, 0, -0.013);
  const fin = new THREE.Mesh(finGeo, primaryMat);
  fin.castShadow = true;
  group.add(withExplode(fin, [0, 0, 0], [-0.18, 0.48, 0]));

  // Front and rear multi-element wings: cambered profiles, endplates and support pylons.
  const frontWing = new THREE.Group();
  const fwMain = new THREE.Mesh(createWingGeometry(0.48, 1.74, 0.09), carbonMat);
  fwMain.position.y = 0.01;
  const fwFlap = new THREE.Mesh(createWingGeometry(0.29, 1.68, 0.055), primaryMat);
  fwFlap.position.set(-0.18, 0.085, 0);
  const fwUpper = new THREE.Mesh(createWingGeometry(0.21, 1.52, 0.042), redMat);
  fwUpper.position.set(-0.31, 0.15, 0);
  frontWing.add(fwMain, fwFlap, fwUpper);
  for (const side of [-1, 1]) {
    const plate = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape().setFromPoints([
      new THREE.Vector2(-0.3, -0.04), new THREE.Vector2(0.23, -0.02),
      new THREE.Vector2(0.2, 0.22), new THREE.Vector2(-0.17, 0.19),
    ])), primaryMat);
    plate.position.set(-0.02, 0.025, side * 0.84);
    frontWing.add(plate);
  }
  group.add(withExplode(frontWing, [1.82, -0.3, 0], [0.78, -0.12, 0]));

  const rearWing = new THREE.Group();
  const rwMain = new THREE.Mesh(createWingGeometry(0.38, 1.04, 0.075), carbonMat);
  const rwFlap = new THREE.Mesh(createWingGeometry(0.28, 0.98, 0.052), redMat);
  rwFlap.position.set(-0.16, 0.105, 0);
  rearWing.add(rwMain, rwFlap);
  for (const side of [-1, 1]) {
    const plateShape = new THREE.Shape();
    plateShape.moveTo(-0.34, -0.32);
    plateShape.lineTo(0.22, -0.29);
    plateShape.lineTo(0.2, 0.37);
    plateShape.lineTo(-0.12, 0.4);
    plateShape.lineTo(-0.31, 0.15);
    plateShape.closePath();
    const plate = new THREE.Mesh(new THREE.ShapeGeometry(plateShape), carbonMat);
    plate.position.set(0, 0.015, side * 0.48);
    rearWing.add(plate);
  }
  for (const side of [-1, 1]) {
    addChassisTube(rearWing, new THREE.Vector3(0.04, -0.1, side * 0.19), new THREE.Vector3(0.06, 0.28, side * 0.19), 0.022, darkMetalMat);
  }
  group.add(withExplode(rearWing, [-1.63, 0.43, 0], [-0.68, 0.27, 0]));

  // Four sculpted slick tyres with sidewalls, forged rims, spokes and locking nuts.
  const wheelCoords: [number, number, number, number][] = [
    [1.12, -0.105, 0.78, 0.32], [1.12, -0.105, -0.78, 0.32],
    [-1.17, -0.11, 0.79, 0.37], [-1.17, -0.11, -0.79, 0.37],
  ];
  for (const [wx, wy, wz, radius] of wheelCoords) {
    const wheel = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.91, radius * 0.91, 0.25, 48, 1, false), rubberMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    tire.receiveShadow = true;
    wheel.add(tire);

    for (const face of [-1, 1]) {
      const faceZ = face * 0.128;
      const sidewall = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.72, radius * 0.18, 12, 48), rubberMat);
      sidewall.position.z = faceZ;
      wheel.add(sidewall);
      const rimLip = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.54, 0.018, 8, 40), rimMat);
      rimLip.position.z = face * 0.143;
      wheel.add(rimLip);
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.38, 0.012, 8, 32), darkMetalMat);
      innerRing.position.z = face * 0.15;
      wheel.add(innerRing);

      const rimCore = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.49, radius * 0.49, 0.035, 40), darkMetalMat);
      rimCore.rotation.x = Math.PI / 2;
      rimCore.position.z = face * 0.13;
      wheel.add(rimCore);

      for (let spokeIndex = 0; spokeIndex < 10; spokeIndex++) {
        const angle = (spokeIndex / 10) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.44, 0.018, 0.018), rimMat);
        spoke.position.set(Math.cos(angle) * radius * 0.25, Math.sin(angle) * radius * 0.25, face * 0.153);
        spoke.rotation.z = angle;
        wheel.add(spoke);
      }
      const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.035, 12), redMat);
      lock.rotation.x = Math.PI / 2;
      lock.position.z = face * 0.16;
      wheel.add(lock);
    }
    group.add(withExplode(wheel, [wx, wy, wz], [wx * 0.14, 0.04, Math.sign(wz) * 0.54]));
  }

  // Front/rear suspension links and pushrods, individually grouped for the explode view.
  const suspension = new THREE.Group();
  for (const side of [-1, 1]) {
    for (const axleX of [1.12, -1.17]) {
      const wheelZ = side * 0.78;
      const chassisZ = side * 0.29;
      const upperY = axleX > 0 ? 0.12 : 0.18;
      addChassisTube(suspension,
        new THREE.Vector3(axleX, upperY, chassisZ),
        new THREE.Vector3(axleX + (axleX > 0 ? 0.12 : -0.1), upperY - 0.04, wheelZ * 0.88),
        0.018, rimMat, 8);
      addChassisTube(suspension,
        new THREE.Vector3(axleX - 0.2, -0.12, chassisZ),
        new THREE.Vector3(axleX, -0.17, wheelZ * 0.86),
        0.014, darkMetalMat, 8);
      addChassisTube(suspension,
        new THREE.Vector3(axleX - 0.22, 0.12, chassisZ),
        new THREE.Vector3(axleX + 0.02, -0.13, wheelZ * 0.82),
        0.012, redMat, 8);
    }
  }
  group.add(withExplode(suspension, [0, 0, 0], [0, 0.12, 0]));

  // Carbon floor strakes and a subtle centerline livery detail.
  for (const side of [-1, 1]) {
    const strake = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.11, 0.025), carbonMat);
    strake.position.set(-0.12, -0.31, side * 0.59);
    strake.rotation.z = -0.025;
    group.add(withExplode(strake, strake.position.toArray() as [number, number, number], [0, -0.38, side * 0.18]));
  }
  const noseLine = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.012, 0.025), redMat);
  noseLine.position.set(1.26, -0.012, 0);
  noseLine.rotation.z = -0.12;
  group.add(withExplode(noseLine, noseLine.position.toArray() as [number, number, number], [0.42, 0.28, 0]));

  group.rotation.y = -0.56;
  return group;
}

export function buildProceduralArtifact(
  preset: ArtifactPreset,
  finish: FinishId,
  textures: ProceduralTextures,
  isSoftwareGl: boolean
): THREE.Group {
  if (preset === 'f1-chassis') {
    return buildConceptF1Chassis(finish, textures);
  }
  if (preset === 'aero-helmet') {
    return buildAeroHelmet(finish, isSoftwareGl, textures.brushedMetalBump);
  }

  const group = new THREE.Group();
  const pal = HYUNDAI_PALETTES[finish];
  const metalMat = new THREE.MeshPhysicalMaterial({
    color: finish === 'carbon-black' ? 0x5c6470 : 0xc6cdd6,
    bumpMap: textures.brushedMetalBump,
    bumpScale: 0.012,
    roughness: 0.2,
    metalness: 0.94,
    anisotropy: 0.82,
  });
  const carbonMat = new THREE.MeshPhysicalMaterial({
    color: pal.primaryHex,
    map: textures.carbonAlbedo,
    bumpMap: textures.carbonBump,
    bumpScale: 0.014,
    roughness: 0.36,
    metalness: 0.4,
    clearcoat: 0.5,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: pal.accentHex,
    emissive: pal.accentHex,
    emissiveIntensity: 0.22,
    roughness: 0.24,
    metalness: 0.5,
  });

  if (preset === 'turbine-monolith') {
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.46, 32), metalMat);
    hub.rotation.x = Math.PI / 2;
    hub.castShadow = true;
    group.add(withExplode(hub, [0, 0, 0.06], [0, 0, 0.55]));

    const backPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.11, 48), metalMat);
    backPlate.rotation.x = Math.PI / 2;
    backPlate.castShadow = true;
    group.add(withExplode(backPlate, [0, 0, -0.05], [0, 0, -0.15]));

    const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 18, 48), carbonMat);
    shroud.castShadow = true;
    group.add(withExplode(shroud, [0, 0, 0.12], [0, 0, 0.35]));

    const vaneGeo = new THREE.BoxGeometry(0.11, 0.44, 0.08);
    const vanes = new THREE.InstancedMesh(vaneGeo, metalMat, 12);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 12; i++) {
      const th = (i / 12) * Math.PI * 2;
      dummy.position.set(Math.cos(th) * 0.62, Math.sin(th) * 0.62, 0.04);
      dummy.rotation.set(0.26, 0, th + Math.PI / 2 + 0.32);
      dummy.updateMatrix();
      vanes.setMatrixAt(i, dummy.matrix);
    }
    vanes.instanceMatrix.needsUpdate = true;
    vanes.computeBoundingSphere();
    group.add(withExplode(vanes, [0, 0, 0], [0, 0, 0.25]));

    const scoopShape = new THREE.Shape();
    scoopShape.moveTo(-0.36, -0.62);
    scoopShape.lineTo(0.28, -0.48);
    scoopShape.lineTo(0.36, 0.46);
    scoopShape.lineTo(-0.28, 0.62);
    scoopShape.closePath();
    const scoopGeo = new THREE.ExtrudeGeometry(scoopShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 2,
    });
    scoopGeo.center();
    const scoop = new THREE.Mesh(scoopGeo, carbonMat);
    scoop.castShadow = true;
    group.add(withExplode(scoop, [0.88, 0.18, 0.08], [0.58, 0.12, 0.16]));

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.18, 6), accentMat);
    cap.rotation.x = Math.PI / 2;
    group.add(withExplode(cap, [0, 0, 0.34], [0, 0, 0.85]));
    return group;
  }

  // telemetry-core
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.96, 0.28, 8), carbonMat);
  basePlate.castShadow = true;
  group.add(withExplode(basePlate, [0, -0.58, 0], [0, -0.56, 0]));

  const pillarGeo = new THREE.BoxGeometry(0.14, 0.96, 0.14);
  for (let i = 0; i < 4; i++) {
    const th = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const px = Math.cos(th) * 0.72;
    const pz = Math.sin(th) * 0.72;
    const pillar = new THREE.Mesh(pillarGeo, metalMat);
    pillar.castShadow = true;
    group.add(withExplode(pillar, [px, 0, pz], [px * 0.45, 0, pz * 0.45]));
  }

  const outerGimbal = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.055, 16, 48), metalMat);
  outerGimbal.rotation.x = Math.PI / 6;
  group.add(withExplode(outerGimbal, [0, 0.05, 0], [0, 0.2, 0.35]));

  const innerGimbal = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 16, 42), accentMat);
  innerGimbal.rotation.y = Math.PI / 3;
  group.add(withExplode(innerGimbal, [0, 0.05, 0], [-0.26, 0.12, -0.24]));

  const coreMat = new THREE.MeshPhysicalMaterial({
    color: pal.accentHex,
    roughness: 0.08,
    metalness: 0.1,
    ior: 1.72,
    clearcoat: 1,
    transmission: isSoftwareGl ? 0 : 0.65,
    transparent: true,
    opacity: isSoftwareGl ? 0.75 : 0.94,
    emissive: pal.accentHex,
    emissiveIntensity: 0.18,
  });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), coreMat);
  group.add(withExplode(crystal, [0, 0.05, 0], [0, 0.45, 0]));

  const topPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 0.16, 8), carbonMat);
  topPlate.castShadow = true;
  group.add(withExplode(topPlate, [0, 0.56, 0], [0, 0.62, 0]));
  return group;
}

export function applyExplodeToGroup(group: THREE.Object3D, amount: number) {
  group.traverse((obj) => {
    const spec = obj.userData.explodeSpec as
      | { basePos: THREE.Vector3; explodeVec: THREE.Vector3 }
      | undefined;
    if (spec) {
      obj.position.set(
        spec.basePos.x + spec.explodeVec.x * amount,
        spec.basePos.y + spec.explodeVec.y * amount,
        spec.basePos.z + spec.explodeVec.z * amount
      );
    }
  });
}

export function setGroupWireframe(group: THREE.Object3D, wireframe: boolean) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (m && 'wireframe' in m) {
          (m as THREE.MeshStandardMaterial).wireframe = wireframe;
        }
      });
    }
  });
}

export function disposeThreeGroup(group: THREE.Object3D) {
  const extra = group.userData.disposeExtra as (() => void) | undefined;
  extra?.();
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (m) {
          for (const v of Object.values(m)) {
            if (v instanceof THREE.Texture) v.dispose();
          }
          m.dispose();
        }
      });
    }
  });
}
