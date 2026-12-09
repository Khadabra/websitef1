import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import {
  MaterialPreset,
  createMaterial,
  createSeededRandom,
} from '../vendor/VisualKit.js';
import { BRAND_COLORS, TRACK_DIMENSIONS } from './config.js';

function createStadiumGroundTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0c1018';
  ctx.fillRect(0, 0, 512, 512);
  const rand = createSeededRandom(309);
  for (let i = 0; i < 14000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const v = 12 + Math.floor(rand() * 14);
    ctx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = 'rgba(168, 178, 193, 0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(42, 42);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCrowdLightsTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0d1320';
  ctx.fillRect(0, 0, 512, 128);
  const rand = createSeededRandom(881);
  for (let row = 0; row < 8; row++) {
    const y = row * 16;
    ctx.fillStyle = row % 2 === 0 ? '#131b2b' : '#0b101b';
    ctx.fillRect(0, y, 512, 14);
    for (let x = 2; x < 510; x += 6) {
      const r = rand();
      if (r < 0.14) {
        ctx.fillStyle = r < 0.05 ? '#ffe7b8' : r < 0.1 ? '#e73b24' : '#f2f4f8';
        ctx.fillRect(x, y + 4, 3, 4);
      } else if (r < 0.45) {
        ctx.fillStyle = '#1e2c44';
        ctx.fillRect(x, y + 3, 4, 7);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFenceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(168, 178, 193, 0.48)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 128; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(40, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloodlightGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 246, 224, 0.92)');
  grad.addColorStop(0.28, 'rgba(255, 224, 178, 0.45)');
  grad.addColorStop(0.65, 'rgba(255, 198, 140, 0.12)');
  grad.addColorStop(1, 'rgba(255, 198, 140, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const envLoader = new GLTFLoader();
const sharedEnvCache = new Map();
function loadEnvGlb(filename) {
  if (!sharedEnvCache.has(filename)) {
    const url = new URL(`../assets/env/${filename}`, import.meta.url).href;
    sharedEnvCache.set(
      filename,
      new Promise((resolve) => {
        envLoader.load(
          url,
          (gltf) => resolve(gltf?.scene ?? null),
          undefined,
          () => resolve(null)
        );
      })
    );
  }
  return sharedEnvCache.get(filename);
}

export class CircuitEnvironment {
  constructor(circuit) {
    this.circuit = circuit;
    this.group = new THREE.Group();
    this.group.name = 'TwilightStadiumEnvironment';
    this.detailMeshes = [];
    this._pylonKey = '';
    this._pylonCanvas = null;
    this._pylonCtx = null;
    this._pylonTex = null;

    this.#buildStadiumGround();
    this.#buildFloodlightTowers();
    this.#buildCatchFencing();
    this.#buildArchitecturalStructures();
    this.#buildScoringPylon();
    this.#buildHorizonSkyline();
  }

  sampleTerrainHeight(x, z) {
    return this.circuit.getClosestPoint(x, z).sample.point.y - 0.08;
  }

  #buildStadiumGround() {
    const geo = new THREE.PlaneGeometry(1650, 1650, 72, 72);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i) + 190;
      const vz = pos.getZ(i);
      const probe = this.circuit.getClosestPoint(vx, vz);
      const dist = Math.abs(probe.lateralOffset);
      const t = Math.max(0, Math.min(1, (dist - 24) / 48));
      const vy = THREE.MathUtils.lerp(probe.sample.point.y - 0.08, -0.18, t * t * (3 - 2 * t));
      pos.setXYZ(i, vx, vy, vz);
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      map: createStadiumGroundTexture(),
      roughness: 0.9,
      metalness: 0.08,
    });
    const ground = new THREE.Mesh(geo, mat);
    ground.receiveShadow = true;
    ground.name = 'StadiumApron';
    this.group.add(ground);
  }

  #buildFloodlightTowers() {
    const towerSamples = [];
    for (let i = 8; i < this.circuit.sampleCount; i += 24) {
      const s = this.circuit.samples[i];
      const side = Math.floor(i / 24) % 2 === 0 ? 1 : -1;
      const dist = TRACK_DIMENSIONS.barrierOffset + 10.5;
      const lx = s.point.x + s.normal.x * dist * side;
      const lz = s.point.z + s.normal.z * dist * side;
      const probe = this.circuit.getClosestPoint(lx, lz);
      if (Math.abs(probe.lateralOffset) >= TRACK_DIMENSIONS.barrierOffset + 6) {
        towerSamples.push({ x: lx, y: s.point.y - 0.1, z: lz, lookX: s.point.x, lookZ: s.point.z });
      }
    }
    const count = towerSamples.length;
    if (count === 0) return;

    const steelMat = createMaterial(MaterialPreset.GUNMETAL, { color: 1975862, roughness: 0.45 });
    const trimBlueMat = createMaterial(MaterialPreset.PAINTED_METAL, { color: BRAND_COLORS.hyundaiBlue });
    const headMat = new THREE.MeshStandardMaterial({
      color: 16777215,
      emissive: 16773852,
      emissiveIntensity: 2.6,
      roughness: 0.2,
    });

    const poleGeo = new THREE.CylinderGeometry(0.26, 0.44, 21, 8);
    const armGeo = new THREE.BoxGeometry(0.45, 0.45, 3.4);
    const housingGeo = new THREE.BoxGeometry(4.4, 1.5, 0.55);
    const bulbPanelGeo = new THREE.PlaneGeometry(4, 1.2);

    const poles = new THREE.InstancedMesh(poleGeo, steelMat, count);
    const arms = new THREE.InstancedMesh(armGeo, trimBlueMat, count);
    const housings = new THREE.InstancedMesh(housingGeo, steelMat, count);
    const panels = new THREE.InstancedMesh(bulbPanelGeo, headMat, count);
    poles.castShadow = true;

    const glowTex = createFloodlightGlowTexture();
    const haloMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(11.5, 6.5), haloMat, count);
    const groundGlowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 16764825,
      transparent: true,
      opacity: 0.065,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const groundGlowGeo = new THREE.PlaneGeometry(34, 34);
    groundGlowGeo.rotateX(-Math.PI / 2);
    const groundPools = new THREE.InstancedMesh(groundGlowGeo, groundGlowMat, count);

    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const t = towerSamples[i];
      const yaw = Math.atan2(t.lookX - t.x, t.lookZ - t.z);
      dummy.position.set(t.x, t.y + 10.5, t.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      poles.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x + Math.sin(yaw) * 1.4, t.y + 20.8, t.z + Math.cos(yaw) * 1.4);
      dummy.rotation.set(0.2, yaw, 0);
      dummy.updateMatrix();
      arms.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x + Math.sin(yaw) * 2.9, t.y + 20.5, t.z + Math.cos(yaw) * 2.9);
      dummy.rotation.set(0.48, yaw, 0);
      dummy.updateMatrix();
      housings.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x + Math.sin(yaw) * 3.15, t.y + 20.32, t.z + Math.cos(yaw) * 3.15);
      dummy.rotation.set(0.48, yaw, 0);
      dummy.updateMatrix();
      panels.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x + Math.sin(yaw) * 3.65, t.y + 20.1, t.z + Math.cos(yaw) * 3.65);
      dummy.rotation.set(0.48, yaw, 0);
      dummy.updateMatrix();
      halos.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.lookX, t.y + 0.14, t.lookZ);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      groundPools.setMatrixAt(i, dummy.matrix);
    }

    this.group.add(poles, arms, housings, panels, halos, groundPools);
    this.detailMeshes.push(halos, groundPools);
  }

  #buildCatchFencing() {
    const postPositions = [];
    for (let i = 0; i < this.circuit.sampleCount; i += 3) {
      const s = this.circuit.samples[i];
      const isMainStraight = i < 40 || i > this.circuit.sampleCount - 30;
      if (!isMainStraight && s.curvature < 0.12) continue;
      const nextT = this.circuit.samples[(i + 4) % this.circuit.sampleCount].tangent;
      const turnCross = s.tangent.x * nextT.z - s.tangent.z * nextT.x;
      const outSide = isMainStraight || turnCross > 0 ? -1 : 1;
      const dist = TRACK_DIMENSIONS.barrierOffset + 0.5;
      postPositions.push({
        x: s.point.x + s.normal.x * dist * outSide,
        y: s.point.y,
        z: s.point.z + s.normal.z * dist * outSide,
        yaw: s.yaw,
      });
    }

    if (postPositions.length > 0) {
      const postGeo = new THREE.CylinderGeometry(0.08, 0.09, 3.8, 6);
      const postMat = createMaterial(MaterialPreset.METAL, { color: BRAND_COLORS.metallicGray, roughness: 0.4 });
      const posts = new THREE.InstancedMesh(postGeo, postMat, postPositions.length);
      const dummy = new THREE.Object3D();
      postPositions.forEach((p, idx) => {
        dummy.position.set(p.x, p.y + 2, p.z);
        dummy.rotation.set(0, p.yaw, 0);
        dummy.updateMatrix();
        posts.setMatrixAt(idx, dummy.matrix);
      });
      this.group.add(posts);
      this.detailMeshes.push(posts);
    }

    const fenceTex = createFenceTexture();
    const fenceMat = new THREE.MeshBasicMaterial({
      map: fenceTex,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const standFence = new THREE.Mesh(new THREE.PlaneGeometry(132, 3.1), fenceMat);
    standFence.position.set(-18.5, 2.75, 20);
    standFence.rotation.y = Math.PI / 2;
    const pitFence = new THREE.Mesh(new THREE.PlaneGeometry(132, 2.8), fenceMat);
    pitFence.position.set(18.5, 2.55, 20);
    pitFence.rotation.y = Math.PI / 2;
    this.group.add(standFence, pitFence);
    this.detailMeshes.push(standFence, pitFence);
  }

  #buildArchitecturalStructures() {
    const concreteMat = createMaterial(MaterialPreset.CONCRETE, { color: 1449000, roughness: 0.85 });
    const hyundaiMat = createMaterial(MaterialPreset.PAINTED_METAL, { color: BRAND_COLORS.hyundaiBlue });
    const crowdMat = new THREE.MeshStandardMaterial({
      map: createCrowdLightsTexture(),
      emissiveMap: createCrowdLightsTexture(),
      emissive: 16777215,
      emissiveIntensity: 0.42,
      roughness: 0.75,
    });

    // 1. Race Control Tower anchor + lightweight placeholder swapped by Blender GLB
    const towerAnchor = new THREE.Group();
    towerAnchor.position.set(37, -0.05, -48);
    const towerPlaceholder = new THREE.Mesh(new THREE.BoxGeometry(6.5, 22, 6.5), concreteMat);
    towerPlaceholder.position.y = 11;
    towerAnchor.add(towerPlaceholder);
    this.group.add(towerAnchor);

    // 2. Stepped Stadium Grandstands around circuit
    const standIndices = [108, 205, 305, 390];
    const standAnchors = [];
    for (const idx of standIndices) {
      const s = this.circuit.samples[idx];
      const dist = TRACK_DIMENSIONS.barrierOffset + 12.5;
      const sx = s.point.x + s.normal.x * dist;
      const sz = s.point.z + s.normal.z * dist;
      const probe = this.circuit.getClosestPoint(sx, sz);
      if (Math.abs(probe.lateralOffset) < TRACK_DIMENSIONS.barrierOffset + 8) continue;

      const stand = new THREE.Group();
      stand.position.set(sx, s.point.y - 0.1, sz);
      stand.lookAt(s.point.x, s.point.y, s.point.z);

      const placeholder = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(40, 6.4, 9.5), concreteMat);
      base.position.y = 3.2;
      const crowdFace = new THREE.Mesh(new THREE.PlaneGeometry(39, 5.8), crowdMat);
      crowdFace.position.set(0, 3.6, 4.82);
      placeholder.add(base, crowdFace);
      stand.add(placeholder);

      this.group.add(stand);
      this.detailMeshes.push(stand);
      standAnchors.push({ anchor: stand, placeholder });
    }

    // 3. Pit-Lane Team Hospitality Pavilions
    const paddock = new THREE.Group();
    paddock.position.set(52, -0.05, 14);
    const pitSlots = [];
    for (let i = 0; i < 4; i++) {
      const z = -42 + i * 28;
      const slot = new THREE.Group();
      slot.position.set(4, 0, z);
      const placeholder = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.6, 17), concreteMat);
      placeholder.position.y = 2.3;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.35, 18), hyundaiMat);
      trim.position.set(-0.5, 4.75, 0);
      const phWrap = new THREE.Group();
      phWrap.add(placeholder, trim);
      slot.add(phWrap);
      paddock.add(slot);
      pitSlots.push({ anchor: slot, placeholder: phWrap });
    }
    this.group.add(paddock);
    this.detailMeshes.push(paddock);

    // 4. Trackside Marshal Posts
    const marshalIndices = [68, 148, 228, 318, 405];
    const marshalAnchors = [];
    for (const idx of marshalIndices) {
      const s = this.circuit.samples[idx];
      const dist = TRACK_DIMENSIONS.barrierOffset + 4.8;
      const mx = s.point.x + s.normal.x * dist;
      const mz = s.point.z + s.normal.z * dist;
      const probe = this.circuit.getClosestPoint(mx, mz);
      if (Math.abs(probe.lateralOffset) < TRACK_DIMENSIONS.barrierOffset + 3.2) continue;

      const post = new THREE.Group();
      post.position.set(mx, s.point.y - 0.08, mz);
      post.lookAt(s.point.x, s.point.y, s.point.z);

      const placeholder = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.5, 2.2), concreteMat);
      placeholder.position.y = 1.25;
      post.add(placeholder);
      this.group.add(post);
      this.detailMeshes.push(post);
      marshalAnchors.push({ anchor: post, placeholder });
    }

    // Asynchronously upgrade all placeholders with sculpted Blender 5.3 GLB assets
    this.#upgradeWithBlenderAssets(towerAnchor, towerPlaceholder, standAnchors, pitSlots, marshalAnchors);
  }

  async #upgradeWithBlenderAssets(towerAnchor, towerPh, standAnchors, pitSlots, marshalAnchors) {
    const [towerScene, standScene, pitScene, marshalScene] = await Promise.all([
      loadEnvGlb('race_control_tower.glb'),
      loadEnvGlb('grandstand.glb'),
      loadEnvGlb('pit_building.glb'),
      loadEnvGlb('marshal_post.glb'),
    ]);

    const applyShadowFlags = (root) => {
      root.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
    };

    if (towerScene) {
      const model = towerScene.clone(true);
      applyShadowFlags(model);
      towerAnchor.remove(towerPh);
      towerAnchor.add(model);
    }

    if (standScene) {
      for (const { anchor, placeholder } of standAnchors) {
        const model = standScene.clone(true);
        applyShadowFlags(model);
        anchor.remove(placeholder);
        anchor.add(model);
      }
    }

    if (pitScene) {
      for (const { anchor, placeholder } of pitSlots) {
        const model = pitScene.clone(true);
        applyShadowFlags(model);
        anchor.remove(placeholder);
        anchor.add(model);
      }
    }

    if (marshalScene) {
      for (const { anchor, placeholder } of marshalAnchors) {
        const model = marshalScene.clone(true);
        applyShadowFlags(model);
        anchor.remove(placeholder);
        anchor.add(model);
      }
    }
  }

  #buildScoringPylon() {
    const pylonGroup = new THREE.Group();
    pylonGroup.position.set(-14.6, 0, -28);
    pylonGroup.rotation.y = 0.16;
    const frameMat = createMaterial(MaterialPreset.CONCRETE, { color: BRAND_COLORS.carbonBlack, roughness: 0.65 });
    const blueCapMat = createMaterial(MaterialPreset.PAINTED_METAL, { color: BRAND_COLORS.hyundaiBlue });
    const redTrimMat = createMaterial(MaterialPreset.EMISSIVE, {
      color: BRAND_COLORS.racingRed,
      emissive: BRAND_COLORS.racingRed,
      emissiveIntensity: 1.5,
    });

    const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.2), frameMat);
    base.position.y = 1.1;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(2.2, 12.6, 1.6), frameMat);
    shaft.position.y = 8.4;
    shaft.castShadow = true;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.2, 1.8), blueCapMat);
    crown.position.y = 15.2;
    const redFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 14.4, 1.8), redTrimMat);
    redFin.position.set(1.18, 8.6, 0);

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    this._pylonCanvas = canvas;
    this._pylonCtx = ctx;
    this._pylonTex = new THREE.CanvasTexture(canvas);
    this._pylonTex.colorSpace = THREE.SRGBColorSpace;

    const screenMat = new THREE.MeshStandardMaterial({
      map: this._pylonTex,
      emissiveMap: this._pylonTex,
      emissive: 16777215,
      emissiveIntensity: 0.95,
      roughness: 0.25,
    });
    const screenFront = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 11.4), screenMat);
    screenFront.position.set(0, 8.5, 0.82);
    const screenBack = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 11.4), screenMat);
    screenBack.position.set(0, 8.5, -0.82);
    screenBack.rotation.y = Math.PI;

    pylonGroup.add(base, shaft, crown, redFin, screenFront, screenBack);
    this.group.add(pylonGroup);

    this.updateScoringPylon(
      [
        { number: '28', driver: 'KIM' },
        { number: '14', driver: 'ROS' },
        { number: '07', driver: 'VAN' },
      ],
      1,
      3
    );
  }

  updateScoringPylon(standings, lap = 1, totalLaps = 3) {
    if (!this._pylonCtx || !Array.isArray(standings) || standings.length < 3) return;
    const p1 = standings[0];
    const p2 = standings[1];
    const p3 = standings[2];
    const key = `${lap}/${totalLaps}:${p1.number}:${p2.number}:${p3.number}`;
    if (key === this._pylonKey) return;
    this._pylonKey = key;

    const ctx = this._pylonCtx;
    ctx.fillStyle = '#0b0e14';
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = '#081f48';
    ctx.fillRect(0, 0, 256, 76);
    ctx.fillStyle = '#e73b24';
    ctx.fillRect(0, 72, 256, 8);
    ctx.fillStyle = '#f2f4f8';
    ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HYUNDAI GP', 128, 30);
    ctx.fillStyle = '#a8b2c1';
    ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`LAP ${Math.min(lap, totalLaps)} / ${totalLaps}`, 128, 56);

    [
      { rank: 'P1', car: p1, accent: '#e73b24' },
      { rank: 'P2', car: p2, accent: '#f2f4f8' },
      { rank: 'P3', car: p3, accent: '#a8b2c1' },
    ].forEach((item, idx) => {
      const y = 104 + idx * 124;
      ctx.fillStyle = '#121927';
      ctx.fillRect(14, y, 228, 104);
      ctx.fillStyle = item.accent;
      ctx.fillRect(14, y, 10, 104);
      ctx.textAlign = 'left';
      ctx.fillStyle = item.accent;
      ctx.font = '900 32px monospace';
      ctx.fillText(item.rank, 34, y + 36);
      ctx.fillStyle = '#f2f4f8';
      ctx.font = '900 28px monospace';
      ctx.fillText(`#${item.car.number}`, 96, y + 36);
      const code = (item.car.driver || 'HYN').split(' ').pop().slice(0, 8).toUpperCase();
      ctx.fillStyle = '#a8b2c1';
      ctx.font = '800 22px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(code, 34, y + 78);
    });

    this._pylonTex.needsUpdate = true;
  }

  #buildHorizonSkyline() {
    const rand = createSeededRandom(407);
    const count = 88;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: 594210,
      emissive: 1055796,
      emissiveIntensity: 0.35,
      roughness: 0.9,
      metalness: 0.1,
    });
    const skyline = new THREE.InstancedMesh(geo, mat, count);
    const dummy = new THREE.Object3D();
    const cx = 195;
    const cz = 0;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.04;
      const dist = 480 + rand() * 140;
      const w = 16 + rand() * 28;
      const h = 24 + rand() * 88;
      const d = 16 + rand() * 24;
      dummy.position.set(cx + Math.cos(ang) * dist, h * 0.5 - 2, cz + Math.sin(ang) * dist);
      dummy.rotation.set(0, -ang, 0);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      skyline.setMatrixAt(i, dummy.matrix);
    }
    this.group.add(skyline);
  }

  setGraphicsTier(tierConfig) {
    const density = tierConfig.propDensity ?? 1;
    this.detailMeshes.forEach((m, idx) => {
      m.visible = (idx % 4) / 4 < density;
    });
  }
}
