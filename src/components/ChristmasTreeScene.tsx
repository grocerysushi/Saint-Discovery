"use client";

import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  Quaternion,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

/** Deterministic PRNG so the tree is always balanced and artfully composed. */
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * High-detail procedural Norway spruce / Fraser fir branch-spray texture.
 * Draws a tapered woody shoot with lateral sub-twigs and hundreds of fine
 * individual pine needles with shadowed interiors and sunlit outer tips.
 */
function createPineSprigTexture(): CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new CanvasTexture(canvas);

  ctx.clearRect(0, 0, size, size);
  const rand = createRng(1225);

  const drawTwigWithNeedles = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    needleCount: number,
    baseLen: number,
    tipLen: number,
    stemWidth: number,
  ) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const angle = Math.atan2(dy, dx);

    // Back-layer shadowed needles first for depth
    for (let i = 0; i < needleCount; i += 1) {
      const t = i / Math.max(1, needleCount - 1);
      const px = x0 + dx * t + (rand() - 0.5) * 2.5;
      const py = y0 + dy * t + (rand() - 0.5) * 2.5;
      const side = i % 2 === 0 ? 1 : -1;
      const spread = (0.48 + rand() * 0.58) * (1 - t * 0.25);
      const nAngle = angle + side * spread + (rand() - 0.5) * 0.14;
      const len = (baseLen * (1 - t) + tipLen * t) * (0.72 + rand() * 0.45);
      const ex = px + Math.cos(nAngle) * len;
      const ey = py + Math.sin(nAngle) * len;

      // Rich conifer hue variation: deep shadowed pine inside to vibrant spruce tips
      const hue = 136 + (rand() - 0.5) * 18 + t * 5;
      const sat = 36 + rand() * 16;
      const light = 19 + t * 14 + rand() * 10;

      const grad = ctx.createLinearGradient(px, py, ex, ey);
      grad.addColorStop(0, `hsla(${hue - 5}, ${sat}%, ${Math.max(12, light - 7)}%, 0.98)`);
      grad.addColorStop(0.65, `hsla(${hue}, ${sat + 5}%, ${light + 2}%, 0.99)`);
      grad.addColorStop(1, `hsla(${hue + 6}, ${sat + 8}%, ${light + 10}%, 0.95)`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.4 + rand() * 2.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(
        (px + ex) * 0.5 + (rand() - 0.5) * 4,
        (py + ey) * 0.5 + (rand() - 0.5) * 4,
        ex,
        ey,
      );
      ctx.stroke();
    }

    // Soft dark-pine core along stem so distant mipmaps stay lush and dense
    ctx.strokeStyle = "rgba(18, 44, 26, 0.72)";
    ctx.lineWidth = stemWidth * 3.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    // Woody twig spine
    ctx.strokeStyle = "#46311f";
    ctx.lineWidth = stemWidth;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    // Forward-layer brighter needles crossing over the stem
    const frontCount = Math.floor(needleCount * 0.62);
    for (let i = 0; i < frontCount; i += 1) {
      const t = i / Math.max(1, frontCount - 1);
      const px = x0 + dx * t + (rand() - 0.5) * 2;
      const py = y0 + dy * t + (rand() - 0.5) * 2;
      const side = (i + 1) % 2 === 0 ? 1 : -1;
      const spread = (0.22 + rand() * 0.54) * (1 - t * 0.3);
      const nAngle = angle + side * spread;
      const len = (baseLen * (1 - t) + tipLen * t) * (0.68 + rand() * 0.44);
      const ex = px + Math.cos(nAngle) * len;
      const ey = py + Math.sin(nAngle) * len;

      const hue = 138 + (rand() - 0.5) * 16 + t * 6;
      const sat = 38 + rand() * 16;
      const light = 26 + t * 15 + rand() * 10;

      ctx.strokeStyle = `hsla(${hue}, ${sat}%, ${light}%, 0.98)`;
      ctx.lineWidth = 2.0 + rand() * 1.7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
  };

  // Lateral shoots fanning naturally from a central evergreen bough
  const shoots = [
    { t: 0.16, side: -1, len: 168, ang: -0.72 },
    { t: 0.2, side: 1, len: 164, ang: 0.7 },
    { t: 0.38, side: -1, len: 158, ang: -0.62 },
    { t: 0.42, side: 1, len: 154, ang: 0.6 },
    { t: 0.6, side: -1, len: 128, ang: -0.52 },
    { t: 0.64, side: 1, len: 124, ang: 0.5 },
    { t: 0.78, side: -1, len: 86, ang: -0.42 },
    { t: 0.81, side: 1, len: 84, ang: 0.42 },
  ];

  const cx = size * 0.5;
  const startY = size * 0.94;
  const endY = size * 0.06;
  const mainLen = startY - endY;

  for (const s of shoots) {
    const sy = startY - mainLen * s.t;
    const ex = cx + Math.sin(s.ang) * s.len;
    const ey = sy - Math.cos(s.ang) * s.len;
    drawTwigWithNeedles(cx, sy, ex, ey, 72, 34, 18, 3.0);
  }

  // Central leading shoot
  drawTwigWithNeedles(cx, startY, cx, endY, 152, 40, 20, 4.6);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Procedural furrowed spruce bark texture. */
function createBarkTexture(): CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new CanvasTexture(canvas);

  ctx.fillStyle = "#2b1d14";
  ctx.fillRect(0, 0, w, h);

  const rand = createRng(91);
  for (let i = 0; i < 220; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const rw = 2 + rand() * 5;
    const rh = 18 + rand() * 50;
    const shade = Math.floor(24 + rand() * 34);
    ctx.fillStyle = `rgb(${shade + 14}, ${shade + 4}, ${shade - 4})`;
    ctx.fillRect(x, y, rw, rh);
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a curved, crossed 3D evergreen frond geometry (2 intersecting arched
 * planes along the twig stem) so foliage has lush 3D volume from every angle.
 */
function createFrondGeometry(): BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Two planes rotated +/-28deg around the longitudinal Z axis + subtle upward arch
  const planes = [
    { roll: 0.24, lift: 0.05 },
    { roll: -0.24, lift: 0.03 },
    { roll: 1.18, lift: 0.01 }, // vertical depth vane
  ];

  const segsZ = 3;
  const width = 0.42;
  const length = 0.54;
  let vertOffset = 0;

  for (const p of planes) {
    const cr = Math.cos(p.roll);
    const sr = Math.sin(p.roll);
    const scaleW = Math.abs(p.roll) > 0.8 ? 0.65 : 1.0;

    for (let iz = 0; iz <= segsZ; iz += 1) {
      const v = iz / segsZ; // 0 = stem base, 1 = tip
      const z = v * length;
      // Gentle natural arch downward then slightly upturned tip
      const archY = Math.sin(v * Math.PI) * p.lift - v * v * 0.04;
      const halfW = width * 0.5 * scaleW * (0.85 + 0.2 * Math.sin(v * Math.PI));

      for (let ix = 0; ix <= 1; ix += 1) {
        const u = ix;
        const localX = (ix === 0 ? -1 : 1) * halfW;
        const x = localX * cr;
        const y = localX * sr + archY;

        positions.push(x, y, z);
        // Outward-and-upward biased normal so foliage catches overhead & candle light naturally
        const nx = -sr * 0.6 + (ix === 0 ? -0.22 : 0.22);
        const ny = cr * 0.78 + 0.28;
        const nz = 0.18;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        normals.push(nx / nLen, ny / nLen, nz / nLen);
        uvs.push(u, v);
      }
    }

    for (let iz = 0; iz < segsZ; iz += 1) {
      const a = vertOffset + iz * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    vertOffset += (segsZ + 1) * 2;
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geo.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
  geo.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  geo.setIndex(indices);
  return geo;
}

/**
 * Creates a sculpted 3D faceted 8-point Star of Bethlehem geometry with beveled
 * front and back peaks so every triangular facet catches warm specular light.
 */
function createStarGeometry(outerR = 0.23, innerR = 0.068, depth = 0.055): BufferGeometry {
  const points = 8;
  const ring: Array<[number, number]> = [];
  for (let i = 0; i < points * 2; i += 1) {
    const a = (i * Math.PI) / points + Math.PI / 2;
    const isLong = i % 2 === 0;
    const isCardinal = i % 4 === 0;
    const r = isLong ? (isCardinal ? outerR : outerR * 0.74) : innerR;
    ring.push([Math.cos(a) * r, Math.sin(a) * r]);
  }

  const positions: number[] = [];
  const total = ring.length;

  for (let i = 0; i < total; i += 1) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[(i + 1) % total];
    // Front facet
    positions.push(0, 0, depth, x1, y1, 0, x2, y2, 0);
    // Back facet
    positions.push(0, 0, -depth, x2, y2, 0, x1, y1, 0);
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a warm candlelit procedural reflection environment so physical glass
 * ornaments, antique brass, and the gold star catch lifelike highlights.
 */
function createWarmEnvMap(renderer: WebGLRenderer) {
  const envScene = new Scene();
  envScene.background = new Color(0x0c0907);

  const panels: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: [number, number]; color: number }> = [
    // Warm candlelight panel on right (matching St. Francis warm hero lighting)
    { pos: [6, 3, 4], rot: [0, -Math.PI / 3, 0], scale: [5, 7], color: 0xffe0a3 },
    // Soft warm amber overhead glow
    { pos: [0, 8, 2], rot: [Math.PI / 2, 0, 0], scale: [7, 7], color: 0xffc970 },
    // Deep warm bounce from lower left
    { pos: [-6, -2, 4], rot: [0, Math.PI / 3, 0], scale: [5, 5], color: 0x995a24 },
    // Crisp subtle cool moonlight rim high left
    { pos: [-5, 6, -4], rot: [0.3, Math.PI / 4, 0], scale: [4, 6], color: 0x6b84a8 },
    // Warm specular pinpoint strip in front
    { pos: [1.5, 2.5, 7], rot: [0, Math.PI, 0], scale: [2.4, 5.5], color: 0xfff0cc },
  ];

  const geos: BufferGeometry[] = [];
  const mats: MeshBasicMaterial[] = [];

  for (const p of panels) {
    const g = new PlaneGeometry(p.scale[0], p.scale[1]);
    const m = new MeshBasicMaterial({ color: p.color, side: DoubleSide });
    const mesh = new Mesh(g, m);
    mesh.position.set(...p.pos);
    mesh.rotation.set(...p.rot);
    envScene.add(mesh);
    geos.push(g);
    mats.push(m);
  }

  const pmrem = new PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.045);

  pmrem.dispose();
  for (const g of geos) g.dispose();
  for (const m of mats) m.dispose();

  return envRT;
}

const HALO_VERTEX = `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float wave = 0.5 + 0.5 * sin(uTime * aSpeed + aPhase);
    float micro = 0.5 + 0.5 * sin(uTime * (aSpeed * 2.3) + aPhase * 1.7);
    vTwinkle = 0.68 + 0.24 * wave + 0.14 * micro;
    vColor = aColor;
    gl_PointSize = aSize * vTwinkle * uPixelRatio * (18.0 / max(-mv.z, 0.2));
  }
`;

const HALO_FRAGMENT = `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;

    // Hot filament core + soft golden optical bloom
    float core = exp(-d * d * 42.0);
    float mid = exp(-d * d * 11.0) * 0.58;
    float outer = pow(max(0.0, 1.0 - d * 2.0), 2.4) * 0.28;
    float alpha = (core + mid + outer) * vTwinkle * uOpacity;

    vec3 col = mix(vColor, vec3(1.0, 0.99, 0.94), core * 0.85);
    gl_FragColor = vec4(col, alpha);
  }
`;

const STAR_FLARE_VERTEX = `
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vPulse;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    vPulse = 0.9 + 0.12 * sin(uTime * 1.4);
    gl_PointSize = 165.0 * vPulse * uPixelRatio * (5.2 / max(-mv.z, 0.2));
  }
`;

const STAR_FLARE_FRAGMENT = `
  varying float vPulse;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;

    float radial = exp(-d * d * 14.0) * 0.72 + pow(max(0.0, 1.0 - d * 2.0), 2.8) * 0.32;
    // Delicate cathedral cross rays
    float hRay = exp(-abs(c.y) * 34.0) * exp(-abs(c.x) * 6.5) * 0.52;
    float vRay = exp(-abs(c.x) * 34.0) * exp(-abs(c.y) * 6.5) * 0.52;
    float alpha = (radial + hRay + vRay) * vPulse;

    vec3 gold = vec3(0.98, 0.80, 0.40);
    vec3 core = vec3(1.0, 0.98, 0.90);
    gl_FragColor = vec4(mix(gold, core, exp(-d * d * 28.0)), min(alpha, 0.92));
  }
`;

export function ChristmasTreeScene({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Probe WebGL2 cleanly first so visitors without WebGL never get console errors.
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) return;
    probe.getExtension("WEBGL_lose_context")?.loseContext();

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = SRGBColorSpace;

    const host = canvas.parentElement ?? canvas;
    const measure = () => ({
      width: Math.max(1, host.clientWidth),
      height: Math.max(1, host.clientHeight),
    });

    let { width, height } = measure();
    const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(width, height, false);

    const scene = new Scene();
    const envRT = createWarmEnvMap(renderer);
    scene.environment = envRT.texture;

    const camera = new PerspectiveCamera(33, width / height, 0.1, 40);
    const updateCameraFraming = () => {
      const aspect = width / height;
      const tanHalfFov = Math.tan(((camera.fov * Math.PI) / 180) * 0.5);
      // Fit both full vertical height (urn to star) and full horizontal bough span without edge clipping
      const zForHeight = 2.18 / tanHalfFov;
      const zForWidth = 1.48 / (tanHalfFov * Math.max(0.28, aspect));
      const baseZ = Math.max(zForHeight, zForWidth);
      camera.aspect = aspect;
      camera.position.set(0.06, 1.94, baseZ);
      camera.lookAt(0, 1.9, 0);
      camera.updateProjectionMatrix();
    };
    updateCameraFraming();

    // Lighting — Baroque chiaroscuro: warm key from right (matching St. Francis),
    // gentle cool moonlit rim on left, plus warm interior candle point lights.
    const ambient = new AmbientLight(0x2a231c, 1.05);
    scene.add(ambient);

    const keyLight = new DirectionalLight(0xffe1b0, 2.35);
    keyLight.position.set(4.5, 5.2, 4.2);
    scene.add(keyLight);

    const rimLight = new DirectionalLight(0x6d89b3, 0.95);
    rimLight.position.set(-4.6, 4.8, -2.5);
    scene.add(rimLight);

    const warmLowLight = new PointLight(0xffb452, 2.6, 4.6, 1.6);
    warmLowLight.position.set(0.55, 1.05, 1.25);
    scene.add(warmLowLight);

    const warmMidLight = new PointLight(0xffc970, 2.4, 4.4, 1.6);
    warmMidLight.position.set(-0.45, 2.1, 1.15);
    scene.add(warmMidLight);

    const starLight = new PointLight(0xffe296, 2.2, 3.4, 1.8);
    starLight.position.set(0, 3.85, 0.35);
    scene.add(starLight);

    const treeGroup = new Group();
    scene.add(treeGroup);

    const disposables: Array<{ dispose: () => void }> = [envRT];
    const rand = createRng(20261225);

    // -------------------------------------------------------------------------
    // 1. Classical dark-bronze urn planter & moss bed
    // -------------------------------------------------------------------------
    const urnProfile = [
      new Vector2(0.0, 0.0),
      new Vector2(0.32, 0.0),
      new Vector2(0.34, 0.045),
      new Vector2(0.24, 0.085),
      new Vector2(0.2, 0.14),
      new Vector2(0.29, 0.26),
      new Vector2(0.38, 0.44),
      new Vector2(0.41, 0.5),
      new Vector2(0.35, 0.52),
      new Vector2(0.32, 0.48),
    ];
    const urnGeo = new LatheGeometry(urnProfile, 36);
    const urnMat = new MeshStandardMaterial({
      color: 0x261d14,
      metalness: 0.68,
      roughness: 0.38,
    });
    const urnMesh = new Mesh(urnGeo, urnMat);
    treeGroup.add(urnMesh);
    disposables.push(urnGeo, urnMat);

    // Antique gold trim bands on the urn
    const rimGeo = new CylinderGeometry(0.412, 0.405, 0.024, 36, 1, true);
    const goldMetalMat = new MeshStandardMaterial({
      color: 0xd4a64a,
      metalness: 0.88,
      roughness: 0.22,
    });
    const rimMesh = new Mesh(rimGeo, goldMetalMat);
    rimMesh.position.y = 0.495;
    treeGroup.add(rimMesh);

    const footRingGeo = new CylinderGeometry(0.335, 0.342, 0.02, 36, 1, true);
    const footRing = new Mesh(footRingGeo, goldMetalMat);
    footRing.position.y = 0.036;
    treeGroup.add(footRing);
    disposables.push(rimGeo, footRingGeo, goldMetalMat);

    // Soil / moss mound
    const soilGeo = new SphereGeometry(0.33, 20, 12);
    const soilMat = new MeshStandardMaterial({
      color: 0x16120d,
      roughness: 0.96,
      metalness: 0.02,
    });
    const soil = new Mesh(soilGeo, soilMat);
    soil.scale.set(1, 0.25, 1);
    soil.position.y = 0.47;
    treeGroup.add(soil);
    disposables.push(soilGeo, soilMat);

    // -------------------------------------------------------------------------
    // 2. Tapered spruce trunk
    // -------------------------------------------------------------------------
    const barkTex = createBarkTexture();
    const trunkGeo = new CylinderGeometry(0.022, 0.115, 3.22, 16);
    const trunkMat = new MeshStandardMaterial({
      map: barkTex,
      roughness: 0.92,
      metalness: 0.02,
    });
    const trunk = new Mesh(trunkGeo, trunkMat);
    trunk.position.y = 2.04;
    treeGroup.add(trunk);
    disposables.push(barkTex, trunkGeo, trunkMat);

    // -------------------------------------------------------------------------
    // 3. Botanical branching skeleton + thousands of instanced 3D pine sprigs
    // -------------------------------------------------------------------------
    const sprigTex = createPineSprigTexture();
    const frondGeo = createFrondGeometry();
    const frondMat = new MeshStandardMaterial({
      map: sprigTex,
      alphaTest: 0.3,
      side: DoubleSide,
      roughness: 0.72,
      metalness: 0.03,
    });
    disposables.push(sprigTex, frondGeo, frondMat);

    const branchGeo = new CylinderGeometry(0.008, 0.022, 1, 6);
    branchGeo.translate(0, 0.5, 0);
    branchGeo.rotateX(Math.PI / 2);
    const branchMat = new MeshStandardMaterial({
      color: 0x332216,
      roughness: 0.92,
    });
    disposables.push(branchGeo, branchMat);

    const branchMatrices: Matrix4[] = [];
    const frondMatrices: Matrix4[] = [];
    const frondColors: Color[] = [];

    interface OrnamentAnchor {
      pos: Vector3;
      tierNorm: number;
    }
    const ornamentAnchors: OrnamentAnchor[] = [];
    const lightPositions: Vector3[] = [];
    const innerGlowPositions: Vector3[] = [];

    const dummy = new Object3D();
    const upVec = new Vector3(0, 1, 0);
    const forwardVec = new Vector3(0, 0, 1);
    const quat = new Quaternion();
    const tempDir = new Vector3();

    const treeBottomY = 0.62;
    const treeTopY = 3.66;
    const treeHeight = treeTopY - treeBottomY;
    const tiers = 20;
    const goldenAngle = 2.399963229728653;

    const addFrond = (
      origin: Vector3,
      dir: Vector3,
      scale: number,
      roll: number,
      brightness: number,
    ) => {
      tempDir.copy(dir).normalize();
      quat.setFromUnitVectors(forwardVec, tempDir);
      dummy.position.copy(origin);
      dummy.quaternion.copy(quat);
      dummy.rotateZ(roll);
      dummy.scale.set(scale, scale, scale * (0.9 + rand() * 0.25));
      dummy.updateMatrix();
      frondMatrices.push(dummy.matrix.clone());

      // Subtle ambient-occlusion / outer-tip value multiplier over the rich pine texture
      // (avoid multiplying dark green by dark green, which would crush foliage to black)
      const c = new Color();
      const hue = 0.36 + (rand() - 0.5) * 0.05;
      const sat = 0.08 + rand() * 0.1;
      const lit = Math.min(1.0, Math.max(0.38, 0.42 + brightness * 0.54 + (rand() - 0.5) * 0.1));
      c.setHSL(hue, sat, lit);
      frondColors.push(c);
    };

    for (let tier = 0; tier < tiers; tier += 1) {
      const hNorm = tier / (tiers - 1); // 0 = bottom, 1 = top
      const tierY = treeBottomY + hNorm * treeHeight;

      // Natural Norway spruce silhouette: full low skirt tapering gently into a graceful crown
      const skirtFullness = Math.pow(1 - hNorm, 0.92);
      const subtleTierWave = 1 + Math.sin(hNorm * Math.PI * 6) * 0.04;
      const maxLen = Math.max(0.11, (1.28 * skirtFullness + 0.04) * subtleTierWave);

      const branchCount = Math.max(5, Math.round(12 - hNorm * 6.5));
      const baseAngle = tier * goldenAngle;

      // Interior warm bounce light cloud inside select tiers
      if (tier % 2 === 1 && tier < tiers - 2) {
        const glowA = baseAngle + rand() * Math.PI * 2;
        const glowR = maxLen * 0.38;
        innerGlowPositions.push(
          new Vector3(Math.cos(glowA) * glowR, tierY + 0.04, Math.sin(glowA) * glowR),
        );
      }

      for (let b = 0; b < branchCount; b += 1) {
        const azimuth =
          baseAngle + (b / branchCount) * Math.PI * 2 + (rand() - 0.5) * (0.42 / Math.max(1, branchCount * 0.2));
        const bLen = maxLen * (0.86 + rand() * 0.26);
        const yJitter = (rand() - 0.5) * 0.085;
        const startPos = new Vector3(0, tierY + yJitter, 0);

        // Lower branches droop with natural weight; upper branches sweep upward
        const pitch = -0.25 * (1 - hNorm) + 0.44 * Math.pow(hNorm, 1.35) + (rand() - 0.5) * 0.1;
        const cosP = Math.cos(pitch);
        const dir = new Vector3(
          Math.cos(azimuth) * cosP,
          Math.sin(pitch),
          Math.sin(azimuth) * cosP,
        ).normalize();

        // Add wooden bough instance
        quat.setFromUnitVectors(forwardVec, dir);
        dummy.position.copy(startPos);
        dummy.quaternion.copy(quat);
        const thickness = 0.55 + (1 - hNorm) * 0.7;
        dummy.scale.set(thickness, thickness, bLen * 0.88);
        dummy.updateMatrix();
        branchMatrices.push(dummy.matrix.clone());

        // Populate feathery pine-needle sprigs along the branch + lateral sub-shoots
        const steps = Math.max(3, Math.round(bLen * 7.8));
        const right = new Vector3().crossVectors(dir, upVec).normalize();

        for (let s = 0; s < steps; s += 1) {
          const frac = (s + 0.35) / steps;
          const pos = startPos.clone().addScaledVector(dir, bLen * frac);
          // Natural upturned spruce tip curve
          pos.y += Math.pow(frac, 2.2) * 0.11 * (1 - hNorm * 0.5);

          const baseScale = (0.52 + (1 - hNorm) * 0.42) * (1.06 - frac * 0.34);

          // Main bough top & underside sprigs
          const mainDir = dir
            .clone()
            .add(new Vector3(0, 0.12 + frac * 0.18, 0))
            .normalize();
          addFrond(pos, mainDir, baseScale, (rand() - 0.5) * 0.7, frac * 0.85 + hNorm * 0.15);

          // Lateral sub-twigs fanning left & right off the main branch
          if (frac > 0.18) {
            for (const side of [-1, 1]) {
              const lateralDir = dir
                .clone()
                .addScaledVector(right, side * (0.48 + rand() * 0.38))
                .add(new Vector3(0, 0.08 + rand() * 0.2, 0))
                .normalize();
              const subPos = pos.clone().addScaledVector(right, side * 0.04 * baseScale);
              addFrond(
                subPos,
                lateralDir,
                baseScale * (0.78 + rand() * 0.2),
                side * 0.35 + (rand() - 0.5) * 0.5,
                frac * 0.9 + 0.1,
              );
            }
          }
        }

        // Outer tip plume
        const tipPos = startPos
          .clone()
          .addScaledVector(dir, bLen * 0.96)
          .add(new Vector3(0, 0.09 * (1 - hNorm * 0.4), 0));
        const tipDir = dir.clone().add(new Vector3(0, 0.22, 0)).normalize();
        addFrond(tipPos, tipDir, 0.42 + (1 - hNorm) * 0.28, (rand() - 0.5) * 0.5, 0.96);

        // Candidate ornament hanging point (nestled visibly among outer bough tips)
        if (tier >= 1 && tier <= tiers - 3 && rand() < 0.58) {
          const hangFrac = 0.78 + rand() * 0.22;
          const hangPos = startPos
            .clone()
            .addScaledVector(dir, bLen * hangFrac + 0.05)
            .add(new Vector3(0, -0.035 + Math.pow(hangFrac, 2.2) * 0.09, 0));
          ornamentAnchors.push({ pos: hangPos, tierNorm: hNorm });
        }

        // Fairy lights woven at two depths: warm inner glow + outer sparkling tips
        if (tier <= tiers - 2 && rand() < 0.88) {
          const lightFrac = 0.62 + rand() * 0.38;
          const lPos = startPos
            .clone()
            .addScaledVector(dir, bLen * lightFrac + 0.03)
            .add(
              new Vector3(
                (rand() - 0.5) * 0.08,
                0.035 + Math.pow(lightFrac, 2) * 0.08,
                (rand() - 0.5) * 0.08,
              ),
            );
          lightPositions.push(lPos);
        }
        if (tier <= tiers - 4 && rand() < 0.44) {
          const deepFrac = 0.34 + rand() * 0.28;
          const deepPos = startPos
            .clone()
            .addScaledVector(dir, bLen * deepFrac)
            .add(new Vector3(0, 0.05, 0));
          lightPositions.push(deepPos);
        }
      }
    }

    // Lush crown spire sprigs around the very top below the star
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2 + rand() * 0.3;
      const y = treeTopY - 0.2 + (i / 16) * 0.24;
      const d = new Vector3(Math.cos(a) * 0.45, 0.9, Math.sin(a) * 0.45).normalize();
      addFrond(new Vector3(0, y, 0), d, 0.32 + rand() * 0.14, rand() * Math.PI, 0.92);
    }

    const branchMesh = new InstancedMesh(branchGeo, branchMat, branchMatrices.length);
    for (let i = 0; i < branchMatrices.length; i += 1) {
      branchMesh.setMatrixAt(i, branchMatrices[i]);
    }
    branchMesh.instanceMatrix.needsUpdate = true;
    treeGroup.add(branchMesh);

    const frondMesh = new InstancedMesh(frondGeo, frondMat, frondMatrices.length);
    for (let i = 0; i < frondMatrices.length; i += 1) {
      frondMesh.setMatrixAt(i, frondMatrices[i]);
      frondMesh.setColorAt(i, frondColors[i]);
    }
    frondMesh.instanceMatrix.needsUpdate = true;
    if (frondMesh.instanceColor) frondMesh.instanceColor.needsUpdate = true;
    treeGroup.add(frondMesh);

    // -------------------------------------------------------------------------
    // 4. Physical blown-glass ornaments + antique-brass crown caps
    // -------------------------------------------------------------------------
    const ornamentPalette = [
      { color: new Color(0x961924), weight: 0.34 }, // Venetian crimson
      { color: new Color(0xd6a648), weight: 0.28 }, // Antique gold
      { color: new Color(0xe3d2b0), weight: 0.16 }, // Champagne pearl
      { color: new Color(0x1f3e68), weight: 0.12 }, // Marian sapphire
      { color: new Color(0xa96230), weight: 0.1 }, // Warm burnished copper
    ];
    const pickOrnamentColor = () => {
      let r = rand();
      for (const item of ornamentPalette) {
        r -= item.weight;
        if (r <= 0) return item.color;
      }
      return ornamentPalette[0].color;
    };

    const baubleGeo = new SphereGeometry(1, 22, 18);
    const baubleMat = new MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.46,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0,
      envMapIntensity: 1.85,
    });
    const capGeo = new CylinderGeometry(0.18, 0.24, 0.26, 10);
    disposables.push(baubleGeo, baubleMat, capGeo);

    const ornamentCount = ornamentAnchors.length;
    const baubleMesh = new InstancedMesh(baubleGeo, baubleMat, ornamentCount);
    const capMesh = new InstancedMesh(capGeo, goldMetalMat, ornamentCount);

    for (let i = 0; i < ornamentCount; i += 1) {
      const anchor = ornamentAnchors[i];
      const radius = (0.052 + rand() * 0.026) * (1 - anchor.tierNorm * 0.26);
      const isTeardrop = rand() < 0.22;

      dummy.position.copy(anchor.pos);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(radius, isTeardrop ? radius * 1.32 : radius, radius);
      dummy.updateMatrix();
      baubleMesh.setMatrixAt(i, dummy.matrix);
      baubleMesh.setColorAt(i, pickOrnamentColor());

      dummy.position.set(
        anchor.pos.x,
        anchor.pos.y + radius * (isTeardrop ? 1.34 : 1.02),
        anchor.pos.z,
      );
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(radius, radius, radius);
      dummy.updateMatrix();
      capMesh.setMatrixAt(i, dummy.matrix);
    }
    baubleMesh.instanceMatrix.needsUpdate = true;
    if (baubleMesh.instanceColor) baubleMesh.instanceColor.needsUpdate = true;
    capMesh.instanceMatrix.needsUpdate = true;
    treeGroup.add(baubleMesh, capMesh);

    // -------------------------------------------------------------------------
    // 5. Draped metallic antique-gold beaded garland
    // -------------------------------------------------------------------------
    const beadPositions: Vector3[] = [];
    const spiralTurns = 5.4;
    const totalBeads = 540;
    for (let i = 0; i < totalBeads; i += 1) {
      const t = i / (totalBeads - 1);
      const hNorm = 0.08 + t * 0.8;
      const theta = t * spiralTurns * Math.PI * 2;
      // Gentle catenary swag dip between branch supports
      const swag = Math.abs(Math.sin(theta * 3.0)) * 0.068 * (1 - hNorm * 0.5);
      const y = treeBottomY + hNorm * treeHeight - swag;
      const r = (1.28 * Math.pow(1 - hNorm, 0.92) + 0.06) * 0.91;
      beadPositions.push(new Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r));
    }

    const beadGeo = new SphereGeometry(0.0135, 8, 6);
    const beadMesh = new InstancedMesh(beadGeo, goldMetalMat, beadPositions.length);
    for (let i = 0; i < beadPositions.length; i += 1) {
      dummy.position.copy(beadPositions[i]);
      dummy.rotation.set(0, 0, 0);
      const s = 0.88 + (i % 3 === 0 ? 0.25 : 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      beadMesh.setMatrixAt(i, dummy.matrix);
    }
    beadMesh.instanceMatrix.needsUpdate = true;
    treeGroup.add(beadMesh);
    disposables.push(beadGeo);

    // -------------------------------------------------------------------------
    // 6. Warm incandescent fairy lights (physical bulbs + GLSL optical halos)
    // -------------------------------------------------------------------------
    const bulbGeo = new SphereGeometry(0.015, 8, 6);
    const bulbMat = new MeshBasicMaterial({ color: 0xfff3d4 });
    const bulbMesh = new InstancedMesh(bulbGeo, bulbMat, lightPositions.length);
    for (let i = 0; i < lightPositions.length; i += 1) {
      dummy.position.copy(lightPositions[i]);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.85, 1.35, 0.85);
      dummy.updateMatrix();
      bulbMesh.setMatrixAt(i, dummy.matrix);
    }
    bulbMesh.instanceMatrix.needsUpdate = true;
    treeGroup.add(bulbMesh);
    disposables.push(bulbGeo, bulbMat);

    // Optical bloom halo points for every fairy light
    const haloPos = new Float32Array(lightPositions.length * 3);
    const haloSize = new Float32Array(lightPositions.length);
    const haloPhase = new Float32Array(lightPositions.length);
    const haloSpeed = new Float32Array(lightPositions.length);
    const haloColor = new Float32Array(lightPositions.length * 3);

    const warmPalette = [
      new Color(0xffdf96),
      new Color(0xffcb6e),
      new Color(0xfff0c2),
      new Color(0xf5b553),
    ];

    for (let i = 0; i < lightPositions.length; i += 1) {
      const p = lightPositions[i];
      haloPos[i * 3] = p.x;
      haloPos[i * 3 + 1] = p.y;
      haloPos[i * 3 + 2] = p.z;
      haloSize[i] = 9.5 + rand() * 8.0;
      haloPhase[i] = rand() * Math.PI * 2;
      haloSpeed[i] = 0.9 + rand() * 1.6;
      const col = warmPalette[Math.floor(rand() * warmPalette.length)];
      haloColor[i * 3] = col.r;
      haloColor[i * 3 + 1] = col.g;
      haloColor[i * 3 + 2] = col.b;
    }

    const haloGeo = new BufferGeometry();
    haloGeo.setAttribute("position", new BufferAttribute(haloPos, 3));
    haloGeo.setAttribute("aSize", new BufferAttribute(haloSize, 1));
    haloGeo.setAttribute("aPhase", new BufferAttribute(haloPhase, 1));
    haloGeo.setAttribute("aSpeed", new BufferAttribute(haloSpeed, 1));
    haloGeo.setAttribute("aColor", new BufferAttribute(haloColor, 3));

    const haloMat = new ShaderMaterial({
      vertexShader: HALO_VERTEX,
      fragmentShader: HALO_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uOpacity: { value: 0.94 },
      },
    });
    const haloPoints = new Points(haloGeo, haloMat);
    treeGroup.add(haloPoints);
    disposables.push(haloGeo, haloMat);

    // Subtle interior amber glow scattering softly through deep boughs
    const igPos = new Float32Array(innerGlowPositions.length * 3);
    const igSize = new Float32Array(innerGlowPositions.length);
    const igPhase = new Float32Array(innerGlowPositions.length);
    const igSpeed = new Float32Array(innerGlowPositions.length);
    const igColor = new Float32Array(innerGlowPositions.length * 3);
    const amberScatter = new Color(0xd98a2b);

    for (let i = 0; i < innerGlowPositions.length; i += 1) {
      const p = innerGlowPositions[i];
      igPos[i * 3] = p.x;
      igPos[i * 3 + 1] = p.y;
      igPos[i * 3 + 2] = p.z;
      igSize[i] = 56 + rand() * 24;
      igPhase[i] = rand() * Math.PI * 2;
      igSpeed[i] = 0.5 + rand() * 0.6;
      igColor[i * 3] = amberScatter.r;
      igColor[i * 3 + 1] = amberScatter.g;
      igColor[i * 3 + 2] = amberScatter.b;
    }
    const igGeo = new BufferGeometry();
    igGeo.setAttribute("position", new BufferAttribute(igPos, 3));
    igGeo.setAttribute("aSize", new BufferAttribute(igSize, 1));
    igGeo.setAttribute("aPhase", new BufferAttribute(igPhase, 1));
    igGeo.setAttribute("aSpeed", new BufferAttribute(igSpeed, 1));
    igGeo.setAttribute("aColor", new BufferAttribute(igColor, 3));

    const igMat = new ShaderMaterial({
      vertexShader: HALO_VERTEX,
      fragmentShader: HALO_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uOpacity: { value: 0.14 },
      },
    });
    const igPoints = new Points(igGeo, igMat);
    treeGroup.add(igPoints);
    disposables.push(igGeo, igMat);

    // -------------------------------------------------------------------------
    // 7. Sculpted 3D Star of Bethlehem topper + cathedral flare
    // -------------------------------------------------------------------------
    const starGeo = createStarGeometry(0.24, 0.068, 0.056);
    const starMat = new MeshStandardMaterial({
      color: 0xf4cf76,
      emissive: 0xc98d28,
      emissiveIntensity: 0.85,
      metalness: 0.88,
      roughness: 0.16,
    });
    const starMesh = new Mesh(starGeo, starMat);
    starMesh.position.set(0, treeTopY + 0.16, 0);
    treeGroup.add(starMesh);
    disposables.push(starGeo, starMat);

    const starFlareGeo = new BufferGeometry();
    starFlareGeo.setAttribute(
      "position",
      new BufferAttribute(new Float32Array([0, treeTopY + 0.16, 0.05]), 3),
    );
    const starFlareMat = new ShaderMaterial({
      vertexShader: STAR_FLARE_VERTEX,
      fragmentShader: STAR_FLARE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
      },
    });
    const starFlare = new Points(starFlareGeo, starFlareMat);
    treeGroup.add(starFlare);
    disposables.push(starFlareGeo, starFlareMat);

    // -------------------------------------------------------------------------
    // Animation loop, subtle parallax, reduced motion & lifecycle management
    // -------------------------------------------------------------------------
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;
    let running = false;
    let targetYaw = 0;
    let currentYaw = 0;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetYaw = nx * 0.12;
    };
    if (!reducedMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      haloMat.uniforms.uTime.value = elapsed;
      igMat.uniforms.uTime.value = elapsed;
      starFlareMat.uniforms.uTime.value = elapsed;

      if (!reducedMotion) {
        currentYaw += (targetYaw - currentYaw) * 0.04;
        // Very slow, stately cathedral presence
        treeGroup.rotation.y = Math.sin(elapsed * 0.24) * 0.08 + currentYaw;
        starMesh.rotation.y = Math.sin(elapsed * 0.55) * 0.16;
        warmLowLight.intensity = 2.45 + Math.sin(elapsed * 1.9) * 0.22;
        warmMidLight.intensity = 2.3 + Math.cos(elapsed * 1.5 + 1.1) * 0.22;
      }

      renderer.render(scene, camera);
    };

    const loop = (now: number) => {
      draw(now);
      frame = window.requestAnimationFrame(loop);
    };

    const play = () => {
      if (running || reducedMotion) return;
      running = true;
      frame = window.requestAnimationFrame(loop);
    };

    const pause = () => {
      if (!running) return;
      running = false;
      window.cancelAnimationFrame(frame);
    };

    draw(performance.now());
    canvas.style.opacity = "1";
    if (!reducedMotion) play();

    const inView = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) play();
        else pause();
      },
      { threshold: 0.01 },
    );
    inView.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) pause();
      else play();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const resized = new ResizeObserver(() => {
      const next = measure();
      if (next.width === width && next.height === height) return;
      width = next.width;
      height = next.height;
      renderer.setPixelRatio(pixelRatio());
      renderer.setSize(width, height, false);
      updateCameraFraming();
      const pr = renderer.getPixelRatio();
      haloMat.uniforms.uPixelRatio.value = pr;
      igMat.uniforms.uPixelRatio.value = pr;
      starFlareMat.uniforms.uPixelRatio.value = pr;
      if (!running) draw(performance.now());
    });
    resized.observe(host);

    return () => {
      pause();
      inView.disconnect();
      resized.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (!reducedMotion) {
        window.removeEventListener("pointermove", onPointerMove);
      }
      for (const item of disposables) item.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      role="presentation"
      className={"h-full w-full opacity-0 transition-opacity duration-1000 " + className}
    />
  );
}
