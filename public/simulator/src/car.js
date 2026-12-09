import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import {
  MaterialPreset,
  createMaterial,
  createRoundedBox,
  createContactShadow,
} from '../vendor/VisualKit.js';
import { BRAND_COLORS, PLAYER_PROFILE, TYRE_COMPOUNDS } from './config.js';

function hexCss(colorNum) {
  return `#${Number(colorNum).toString(16).padStart(6, '0')}`;
}

function createCarbonWeaveTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0b0e14';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 8) {
    for (let x = 0; x < 64; x += 8) {
      ctx.fillStyle = (x + y) / 8 % 2 === 0 ? '#181d26' : '#080a0f';
      ctx.fillRect(x, y, 7, 4);
      ctx.fillStyle = (x + y) / 8 % 2 === 0 ? '#080a0f' : '#1b212b';
      ctx.fillRect(x, y + 4, 7, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNumberDecalTexture(numText, bgHex, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 256, 22);
  ctx.fillRect(0, 234, 256, 22);
  ctx.fillStyle = '#f2f4f8';
  ctx.font = '900 132px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(numText, 128, 134);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSidepodSponsorTexture(label, bgHex, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(0, 100);
  ctx.lineTo(512, 82);
  ctx.lineTo(512, 108);
  ctx.lineTo(0, 118);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0b0e14';
  ctx.fillRect(0, 116, 512, 12);
  ctx.fillStyle = '#f2f4f8';
  ctx.font = '900 50px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 48);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTireSidewallTexture(outerColor, innerColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#12151b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 96, Math.PI + 0.25, Math.PI * 2 - 0.25);
  ctx.stroke();
  ctx.strokeStyle = innerColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 82, 0.15, Math.PI * 1.85);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let sharedBlenderGltfPromise = null;
function loadSharedBlenderCar() {
  if (!sharedBlenderGltfPromise) {
    const loader = new GLTFLoader();
    const modelUrl = new URL('../../assets/models/hgf1_27_showroom.glb', import.meta.url).href;
    sharedBlenderGltfPromise = new Promise((resolve) => {
      loader.load(
        modelUrl,
        (gltf) => resolve(gltf),
        undefined,
        () => resolve(null)
      );
    });
  }
  return sharedBlenderGltfPromise;
}

export class FormulaCar {
  constructor(livery = PLAYER_PROFILE) {
    this.livery = livery;
    this.root = new THREE.Group();
    this.root.name = `FormulaCar_${livery.number}`;
    this.slopeGroup = new THREE.Group();
    this.root.add(this.slopeGroup);
    this.chassis = new THREE.Group();
    this.slopeGroup.add(this.chassis);

    this.fallbackBodyGroup = new THREE.Group();
    this.chassis.add(this.fallbackBodyGroup);
    this.fallbackWheelGroup = new THREE.Group();
    this.slopeGroup.add(this.fallbackWheelGroup);

    this.helmetGroup = new THREE.Group();
    this.fallbackBodyGroup.add(this.helmetGroup);

    this.frontLeftPivot = new THREE.Group();
    this.frontRightPivot = new THREE.Group();
    this.wheels = [];
    this.rotorMats = [];
    this.steeringWheel = null;
    this.rainLightMat = null;
    this.shiftLeds = [];
    this.sidewallMat = null;
    this.glbSidewallMat = null;
    this.glbTireStickerMat = null;
    this.compoundId = 'medium';
    this.compoundTextures = {};
    this.exhaustFlame = null;
    this.flameCore = null;
    this._cockpitView = false;

    this.#buildBody();
    this.#buildWingsAndFloor();
    this.#buildCockpitAndHalo();
    this.#buildSuspensionAndWheels();

    if (livery.isGhost) {
      this.#applyGhostPass(this.root);
    } else {
      this.shadow = createContactShadow({ radius: 2.55, opacity: 0.62 });
      this.shadow.position.y = 0.025;
      this.slopeGroup.add(this.shadow);
    }

    // Upgrade asynchronously to the Blender sculpted HGF1-27 GLB chassis once loaded
    this.#attachBlenderCar();
  }

  #applyGhostPass(targetRoot) {
    targetRoot.traverse((obj) => {
      if (obj.isMesh && obj.material && obj !== this.exhaustFlame && obj !== this.flameCore) {
        const mat = obj.material.clone();
        mat.transparent = true;
        mat.opacity = 0.34;
        mat.depthWrite = false;
        if (mat.color) mat.color.lerp(new THREE.Color(8959231), 0.35);
        if (mat.emissive) {
          mat.emissive.setHex(532296);
          mat.emissiveIntensity = 0.55;
        }
        obj.material = mat;
        obj.castShadow = false;
        obj.receiveShadow = false;
      }
    });
  }

  async #attachBlenderCar() {
    const gltf = await loadSharedBlenderCar();
    if (!gltf || !gltf.scene) return;

    const sceneClone = gltf.scene.clone(true);
    const { primaryColor, accentColor, wingAccentColor, isGhost, number, isTeammate } = this.livery;
    const isHyundaiTeam = number === '27' || Boolean(isTeammate);
    const primaryCol = new THREE.Color(isHyundaiTeam ? 0x163984 : primaryColor);
    const accentCol = new THREE.Color(number === '27' ? 0xdc0f02 : accentColor);
    const wingCol = new THREE.Color(number === '27' ? 0xdc0f02 : wingAccentColor);
    const compoundCfg = TYRE_COMPOUNDS[this.compoundId] || TYRE_COMPOUNDS.medium;

    const clonedRotorMats = [];
    let clonedRainLightMat = null;
    let clonedSidewallMat = null;
    let clonedTireStickerMat = null;
    const matCache = new Map();

    // Clone & skin every material per car instance so all 6 rivals keep unique liveries & #27 matches 3D Garage 1:1
    sceneClone.traverse((node) => {
      if (!node.isMesh || !node.material) return;
      node.castShadow = !isGhost;
      node.receiveShadow = !isGhost;

      const srcMat = node.material;
      const mName = srcMat.name || '';
      const nodeName = node.name || '';

      // Hide Hyundai/sponsor/27 body decals on non-Hyundai rival AI cars, and hide #27 numerals on teammate #28
      if (mName.startsWith('Decal_') && !mName.startsWith('Decal_Tire')) {
        if (!isHyundaiTeam || (isTeammate && (nodeName === 'Decal_Nose_27' || nodeName.startsWith('Decal_Tail_27_')))) {
          node.visible = false;
          return;
        }
      }

      let mat = matCache.get(srcMat);
      if (!mat) {
        if (mName.startsWith('Decal_') && srcMat.map) {
          mat = srcMat.clone();
          mat.map = srcMat.map;
          mat.map.anisotropy = 4;
          mat.map.needsUpdate = true;
          mat.polygonOffset = true;
          mat.polygonOffsetFactor = -2;
          mat.polygonOffsetUnits = -2;
          mat.transparent = true;
          mat.depthWrite = false;
          mat.alphaTest = 0.04;
          mat.side = THREE.DoubleSide;
          if (mName.startsWith('Decal_Tire')) {
            mat.roughness = 0.72;
            mat.metalness = 0.0;
            mat.envMapIntensity = 0.14;
            mat.color.setHex(compoundCfg.id === 'soft' ? 0xff5a42 : 0xffffff);
            clonedTireStickerMat = mat;
          } else {
            mat.roughness = 0.24;
            mat.metalness = 0.04;
            mat.envMapIntensity = 0.35;
            mat.color.setHex(0xffffff);
          }
        } else if (mName.startsWith('HyundaiBlue_Paint')) {
          mat = new THREE.MeshPhysicalMaterial({
            name: mName,
            color: primaryCol,
            metalness: 0.14,
            roughness: 0.24,
            clearcoat: 0.95,
            clearcoatRoughness: 0.1,
            envMapIntensity: 0.92,
          });
        } else if (mName.startsWith('RacingRed_Accent')) {
          mat = new THREE.MeshPhysicalMaterial({
            name: mName,
            color: accentCol,
            metalness: 0.12,
            roughness: 0.24,
            clearcoat: 0.92,
            clearcoatRoughness: 0.1,
            envMapIntensity: 0.8,
          });
        } else if (mName.startsWith('Wing_Accent')) {
          mat = new THREE.MeshPhysicalMaterial({
            name: mName,
            color: wingCol,
            metalness: 0.12,
            roughness: 0.24,
            clearcoat: 0.92,
            clearcoatRoughness: 0.1,
            envMapIntensity: 0.8,
          });
        } else {
          mat = srcMat.clone();
          if (mName.startsWith('Carbon_3K')) {
            mat.color.setHex(0x181c24);
            mat.metalness = 0.14;
            mat.roughness = 0.46;
            mat.envMapIntensity = 0.4;
          } else if (mName.startsWith('AeroCover_Mat')) {
            mat.color.setHex(0x0b0d12);
            mat.metalness = 0.08;
            mat.roughness = 0.68;
            mat.envMapIntensity = 0.18;
          } else if (mName.startsWith('Tire_Rubber')) {
            mat.color.setHex(0x090a0d);
            mat.metalness = 0.0;
            mat.roughness = 0.94;
            mat.envMapIntensity = 0.06;
          } else if (mName.startsWith('Tire_YellowRing') || mName.startsWith('Tire_SidewallRing')) {
            mat.color.set(compoundCfg.ringHex);
            clonedSidewallMat = mat;
          } else if (mName.startsWith('RainLight_Mat')) {
            clonedRainLightMat = mat;
          } else if (mName.startsWith('BrakeDisc_')) {
            clonedRotorMats.push(mat);
          }
        }
        matCache.set(srcMat, mat);
      }
      node.material = mat;
    });

    if (isGhost) {
      this.#applyGhostPass(sceneClone);
    }

    // Extract articulated Blender rig nodes aligned with FormulaPhysics
    const steerFL = sceneClone.getObjectByName('Steer_FL');
    const steerFR = sceneClone.getObjectByName('Steer_FR');
    const hubRL = sceneClone.getObjectByName('Hub_RL');
    const hubRR = sceneClone.getObjectByName('Hub_RR');
    const wheelFL = sceneClone.getObjectByName('Wheel_FL');
    const wheelFR = sceneClone.getObjectByName('Wheel_FR');
    const wheelRL = sceneClone.getObjectByName('Wheel_RL');
    const wheelRR = sceneClone.getObjectByName('Wheel_RR');
    const steerWheel = sceneClone.getObjectByName('SteeringWheel');
    const helmetGrp = sceneClone.getObjectByName('HelmetGroup');

    // Move wheel/steering hub assemblies onto slopeGroup so body pitch/roll isolates cleanly from wheels
    const newWheels = [];
    for (const hub of [steerFL, steerFR, hubRL, hubRR]) {
      if (hub) this.slopeGroup.add(hub);
    }
    for (const w of [wheelFL, wheelFR, wheelRL, wheelRR]) {
      if (w) newWheels.push(w);
    }

    // Detach fallback procedural meshes and mount sculpted Blender chassis
    this.fallbackBodyGroup.visible = false;
    this.fallbackWheelGroup.visible = false;
    this.chassis.add(sceneClone);

    if (steerFL) this.frontLeftPivot = steerFL;
    if (steerFR) this.frontRightPivot = steerFR;
    if (newWheels.length === 4) this.wheels = newWheels;
    if (steerWheel) this.steeringWheel = steerWheel;
    if (helmetGrp) {
      this.helmetGroup = helmetGrp;
      this.helmetGroup.visible = !this._cockpitView;
    }
    if (clonedRainLightMat) this.rainLightMat = clonedRainLightMat;
    if (clonedRotorMats.length > 0) this.rotorMats = clonedRotorMats;
    if (clonedSidewallMat) this.glbSidewallMat = clonedSidewallMat;
    if (clonedTireStickerMat) this.glbTireStickerMat = clonedTireStickerMat;
  }

  setTyreCompound(compoundId) {
    this.compoundId = compoundId;
    const cfg = TYRE_COMPOUNDS[compoundId] || TYRE_COMPOUNDS.medium;

    if (this.glbSidewallMat) {
      this.glbSidewallMat.color.set(cfg.ringHex);
      this.glbSidewallMat.needsUpdate = true;
    }
    if (this.glbTireStickerMat) {
      this.glbTireStickerMat.color.setHex(cfg.id === 'soft' ? 0xff5a42 : 0xffffff);
      this.glbTireStickerMat.needsUpdate = true;
    }

    if (!this.sidewallMat) return;
    if (!this.compoundTextures[cfg.id]) {
      this.compoundTextures[cfg.id] = createTireSidewallTexture(cfg.ringHex, cfg.innerHex);
    }
    this.sidewallMat.map = this.compoundTextures[cfg.id];
    this.sidewallMat.needsUpdate = true;
  }

  setCockpitView(isCockpit) {
    this._cockpitView = !!isCockpit;
    if (this.helmetGroup) {
      this.helmetGroup.visible = !isCockpit;
    }
  }

  #buildBody() {
    const { primaryColor, accentColor, number, team } = this.livery;
    const primaryHex = hexCss(primaryColor);
    const accentHex = hexCss(accentColor);
    const carbonTex = createCarbonWeaveTexture();
    const bodyMat = createMaterial(MaterialPreset.PAINTED_METAL, {
      color: primaryColor,
      metalness: 0.45,
      roughness: 0.34,
      clearcoat: 0.75,
      clearcoatRoughness: 0.16,
      envMapIntensity: 0.75,
    });
    const accentMat = createMaterial(MaterialPreset.PAINTED_METAL, {
      color: accentColor,
      metalness: 0.25,
      roughness: 0.3,
      clearcoat: 0.85,
    });
    const carbonMat = new THREE.MeshStandardMaterial({
      color: BRAND_COLORS.carbonBlack,
      map: carbonTex,
      roughness: 0.65,
      metalness: 0.18,
    });

    const fuselageShape = new THREE.Shape();
    fuselageShape.moveTo(-2.62, 0.14);
    fuselageShape.lineTo(-1.35, 0.36);
    fuselageShape.lineTo(-0.55, 0.48);
    fuselageShape.lineTo(0.15, 0.5);
    fuselageShape.lineTo(0.28, 0.8);
    fuselageShape.lineTo(0.95, 0.72);
    fuselageShape.lineTo(1.78, 0.44);
    fuselageShape.lineTo(1.85, 0.16);
    fuselageShape.lineTo(-2.62, 0.12);
    fuselageShape.closePath();

    const fuselageGeo = new THREE.ExtrudeGeometry(fuselageShape, {
      depth: 0.46,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.045,
      bevelSegments: 3,
    });
    fuselageGeo.rotateY(-Math.PI / 2);
    fuselageGeo.translate(0.23, 0, 0);

    const fuselage = new THREE.Mesh(fuselageGeo, bodyMat);
    fuselage.castShadow = true;
    fuselage.receiveShadow = true;
    this.fallbackBodyGroup.add(fuselage);

    const noseTip = createRoundedBox({
      width: 0.24,
      height: 0.11,
      depth: 0.55,
      radius: 0.04,
      material: accentMat,
    });
    noseTip.position.set(0, 0.19, -2.52);
    noseTip.rotation.x = 0.09;
    this.fallbackBodyGroup.add(noseTip);

    const numPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.26),
      new THREE.MeshStandardMaterial({
        map: createNumberDecalTexture(number, primaryHex, accentHex),
        roughness: 0.35,
      })
    );
    numPlate.name = 'NoseDecalPlate';
    numPlate.rotation.x = -Math.PI / 2 + 0.18;
    numPlate.position.set(0, 0.365, -1.72);
    this.fallbackBodyGroup.add(numPlate);

    const sideLabel = team.includes('Hyundai') ? 'HYUNDAI' : team.split(' ')[0].toUpperCase();
    const sideSponsorMat = new THREE.MeshStandardMaterial({
      map: createSidepodSponsorTexture(sideLabel, primaryHex, accentHex),
      roughness: 0.36,
      metalness: 0.25,
    });

    for (const side of [-1, 1]) {
      const podMain = createRoundedBox({
        width: 0.44,
        height: 0.32,
        depth: 1.56,
        radius: 0.09,
        material: bodyMat,
      });
      podMain.position.set(side * 0.5, 0.32, 0.28);
      podMain.rotation.y = side * -0.05;
      this.fallbackBodyGroup.add(podMain);

      const undercut = createRoundedBox({
        width: 0.34,
        height: 0.12,
        depth: 1.45,
        radius: 0.03,
        material: carbonMat,
      });
      undercut.position.set(side * 0.44, 0.14, 0.34);
      this.fallbackBodyGroup.add(undercut);

      const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.23), sideSponsorMat);
      panel.position.set(side * 0.72, 0.33, 0.3);
      panel.rotation.y = (side > 0 ? Math.PI / 2 : -Math.PI / 2) + side * -0.05;
      this.fallbackBodyGroup.add(panel);
    }

    const exhaust = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.075, 0.34, 16),
      createMaterial(MaterialPreset.METAL, { color: 10463414 })
    );
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0, 0.32, 1.88);
    this.fallbackBodyGroup.add(exhaust);

    const flameOuterGeo = new THREE.ConeGeometry(0.075, 0.42, 10);
    flameOuterGeo.rotateX(Math.PI / 2);
    const flameOuterMat = new THREE.MeshBasicMaterial({
      color: 16739098,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.exhaustFlame = new THREE.Mesh(flameOuterGeo, flameOuterMat);
    this.exhaustFlame.position.set(0, 0.32, 2.22);
    this.exhaustFlame.visible = false;

    const flameCoreGeo = new THREE.ConeGeometry(0.045, 0.26, 8);
    flameCoreGeo.rotateX(Math.PI / 2);
    const flameCoreMat = new THREE.MeshBasicMaterial({
      color: 8246268,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.flameCore = new THREE.Mesh(flameCoreGeo, flameCoreMat);
    this.flameCore.position.set(0, 0, -0.06);
    this.exhaustFlame.add(this.flameCore);
    // Keep exhaust flame directly on chassis so it persists cleanly over the Blender tailpipe
    this.chassis.add(this.exhaustFlame);

    this.rainLightMat = new THREE.MeshStandardMaterial({
      color: 3869965,
      emissive: BRAND_COLORS.racingRed,
      emissiveIntensity: 0.45,
    });
    const rainLight = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.08), this.rainLightMat);
    rainLight.position.set(0, 0.24, 2.04);
    this.fallbackBodyGroup.add(rainLight);
  }

  #buildWingsAndFloor() {
    const carbonMat = new THREE.MeshStandardMaterial({
      color: BRAND_COLORS.carbonBlack,
      roughness: 0.65,
      metalness: 0.16,
    });
    const trimMat = createMaterial(MaterialPreset.PAINTED_METAL, {
      color: this.livery.wingAccentColor,
      roughness: 0.34,
    });

    const floor = createRoundedBox({
      width: 1.66,
      height: 0.045,
      depth: 3.22,
      radius: 0.015,
      material: carbonMat,
    });
    floor.position.set(0, 0.085, 0.18);
    this.fallbackBodyGroup.add(floor);

    const fwMain = createRoundedBox({
      width: 2.02,
      height: 0.04,
      depth: 0.34,
      radius: 0.012,
      material: carbonMat,
    });
    fwMain.position.set(0, 0.105, -2.56);
    const fwTop = createRoundedBox({
      width: 1.86,
      height: 0.024,
      depth: 0.14,
      radius: 0.008,
      material: trimMat,
    });
    fwTop.position.set(0, 0.185, -2.29);
    fwTop.rotation.x = 0.28;
    this.fallbackBodyGroup.add(fwMain, fwTop);

    const rwMain = createRoundedBox({
      width: 1.24,
      height: 0.045,
      depth: 0.3,
      radius: 0.012,
      material: carbonMat,
    });
    rwMain.position.set(0, 0.86, 1.86);
    this.fallbackBodyGroup.add(rwMain);
  }

  #buildCockpitAndHalo() {
    const darkMat = createMaterial(MaterialPreset.RUBBER, { color: BRAND_COLORS.carbonBlack });
    const trimMat = createMaterial(MaterialPreset.PAINTED_METAL, { color: this.livery.accentColor });
    const helmetMat = createMaterial(MaterialPreset.PAINTED_METAL, {
      color: BRAND_COLORS.iceWhite,
      clearcoat: 1,
    });

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.138, 16, 12), helmetMat);
    helmet.position.set(0, 0.64, 0.08);
    this.helmetGroup.add(helmet);

    this.steeringWheel = new THREE.Group();
    this.steeringWheel.position.set(0, 0.52, -0.44);
    this.steeringWheel.rotation.x = -0.22;
    const wheelPlate = createRoundedBox({
      width: 0.27,
      height: 0.15,
      depth: 0.035,
      radius: 0.016,
      material: darkMat,
    });
    const gripL = createRoundedBox({
      width: 0.044,
      height: 0.135,
      depth: 0.046,
      radius: 0.014,
      material: trimMat,
    });
    gripL.position.set(-0.125, 0, 0);
    this.steeringWheel.add(wheelPlate, gripL);
    this.fallbackBodyGroup.add(this.steeringWheel);
  }

  #buildSuspensionAndWheels() {
    const tireMat = createMaterial(MaterialPreset.RUBBER, { color: 1184794, roughness: 0.85 });
    const sidewallMat = new THREE.MeshStandardMaterial({
      map: createTireSidewallTexture(this.livery.sidewallRing, this.livery.sidewallInner),
      roughness: 0.72,
    });
    this.sidewallMat = sidewallMat;

    const wheelSpecs = [
      { x: -0.9, z: -1.66, r: 0.33, w: 0.32, pivot: this.frontLeftPivot },
      { x: 0.9, z: -1.66, r: 0.33, w: 0.32, pivot: this.frontRightPivot },
      { x: -0.92, z: 1.48, r: 0.355, w: 0.42, pivot: null },
      { x: 0.92, z: 1.48, r: 0.355, w: 0.42, pivot: null },
    ];

    for (const spec of wheelSpecs) {
      const wheel = new THREE.Group();
      const tireGeo = new THREE.CylinderGeometry(spec.r, spec.r, spec.w, 24);
      tireGeo.rotateZ(Math.PI / 2);
      const tire = new THREE.Mesh(tireGeo, tireMat);
      wheel.add(tire);

      if (spec.pivot) {
        spec.pivot.position.set(spec.x, spec.r, spec.z);
        spec.pivot.add(wheel);
        this.fallbackWheelGroup.add(spec.pivot);
      } else {
        const rearHub = new THREE.Group();
        rearHub.position.set(spec.x, spec.r, spec.z);
        rearHub.add(wheel);
        this.fallbackWheelGroup.add(rearHub);
      }
      this.wheels.push(wheel);
    }
  }

  syncFromPhysics(physics, isBraking = false, isLiftOff = false, nowSec = 0, isWet = false) {
    this.root.position.set(physics.x, physics.y, physics.z);
    this.root.rotation.y = physics.yaw;
    this.slopeGroup.rotation.x = physics.slopePitch || 0;
    this.chassis.rotation.x = physics.bodyPitch;
    this.chassis.rotation.z = physics.bodyRoll;
    this.frontLeftPivot.rotation.y = physics.steerAngle;
    this.frontRightPivot.rotation.y = physics.steerAngle;
    for (const w of this.wheels) w.rotation.x = -physics.wheelSpin;
    if (this.steeringWheel) this.steeringWheel.rotation.z = -physics.steerAngle * 1.9;

    if (this.exhaustFlame) {
      const showFlame = (physics.flameTimer || 0) > 0;
      this.exhaustFlame.visible = showFlame;
      if (showFlame) {
        const s = 0.85 + Math.sin(nowSec * 90) * 0.25;
        this.exhaustFlame.scale.set(1, 1, s);
      }
    }

    if (this.rainLightMat) {
      if (isBraking) {
        this.rainLightMat.emissiveIntensity = 4;
      } else if (isWet || (isLiftOff && physics.speedKmh > 80)) {
        this.rainLightMat.emissiveIntensity = Math.sin(nowSec * (isWet ? 22 : 16)) > 0 ? 2.8 : 0.22;
      } else {
        this.rainLightMat.emissiveIntensity = 0.35;
      }
    }

    const brakeGlow = isBraking && physics.speedKmh > 65 ? Math.min(2.6, (physics.speedKmh - 65) / 95) : 0;
    for (const mat of this.rotorMats) {
      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, brakeGlow, 0.25);
    }

    if (this.shiftLeds.length > 0) {
      const lit = Math.floor(((physics.rpm - 5000) / 7500) * 5);
      this.shiftLeds.forEach((mat, idx) => {
        mat.emissiveIntensity = idx < lit ? 1.8 : 0.12;
      });
    }
  }
}
