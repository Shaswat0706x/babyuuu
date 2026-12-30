import * as THREE from 'three';

/**
 * Procedural PBR Canvas Textures for refined semi-realistic fantasy surfaces:
 *  - Carved cobblestone / fantasy marble walkway + bump/roughness variation
 *  - Slate blue fantasy roof tiles
 *  - Rich timber planks & tree bark
 *  - Shimmering moonlight ocean water ripples
 *  - Glowing window facade texture
 *  - Soft circular glow sprite for fireflies & wisps
 *
 * Cached once at module level so switching biomes never leaks GPU memory.
 */

let cachedTextures = null;

function createSeededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeStoneTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  const rand = createSeededRandom(42);

  // Subtle mortar base
  ctx.fillStyle = '#a2adc2';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#383838';
  bctx.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : 28;
    let x = -offset;
    while (x < size) {
      const w = 44 + Math.floor(rand() * 24);
      const shade = 212 + Math.floor(rand() * 32);
      const tint = Math.floor(rand() * 14);
      ctx.fillStyle = `rgb(${shade - 6}, ${shade - 2}, ${Math.min(255, shade + tint)})`;
      ctx.fillRect(x + 2, r * rowH + 2, w - 4, rowH - 4);

      // Subtle bevel edge highlight
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(x + 3, r * rowH + 3, w - 6, 3);
      ctx.fillStyle = 'rgba(50,65,95,0.16)';
      ctx.fillRect(x + 3, r * rowH + rowH - 6, w - 6, 3);

      const bVal = 175 + Math.floor(rand() * 55);
      bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bctx.fillRect(x + 2, r * rowH + 2, w - 4, rowH - 4);
      x += w;
    }
  }

  // Fine mineral grain
  for (let i = 0; i < 650; i++) {
    const gx = rand() * size;
    const gy = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(60,72,98,0.09)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1.5, 4);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1.5, 4);

  return { map, bumpMap };
}

function makeRoofTileTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(101);

  ctx.fillStyle = '#24477d';
  ctx.fillRect(0, 0, size, size);

  const rows = 10;
  const cols = 10;
  const rw = size / cols;
  const rh = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = -1; c <= cols; c++) {
      const cx = c * rw + (r % 2 === 0 ? 0 : rw / 2);
      const cy = r * rh;
      const shade = Math.floor(rand() * 24);
      ctx.fillStyle = `rgb(${34 + shade}, ${68 + shade}, ${126 + shade})`;
      ctx.beginPath();
      ctx.roundRect(cx + 1, cy + 1, rw - 2, rh + 2, [0, 0, 8, 8]);
      ctx.fill();
      ctx.fillStyle = 'rgba(180,220,255,0.18)';
      ctx.fillRect(cx + 3, cy + 2, rw - 6, 2);
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function makeWoodTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(77);

  ctx.fillStyle = '#6f5a4b';
  ctx.fillRect(0, 0, size, size);

  const planks = 6;
  const ph = size / planks;
  for (let p = 0; p < planks; p++) {
    const shade = Math.floor(rand() * 22);
    ctx.fillStyle = `rgb(${98 + shade}, ${82 + shade}, ${72 + shade})`;
    ctx.fillRect(0, p * ph + 2, size, ph - 3);
    // Grain streaks
    for (let g = 0; g < 18; g++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,240,220,0.06)' : 'rgba(30,20,15,0.12)';
      ctx.fillRect(0, p * ph + rand() * ph, size, 1 + rand() * 2);
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 3);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function makeBarkTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(199);

  ctx.fillStyle = '#4c3e3a';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 85; i++) {
    const x = rand() * size;
    const w = 3 + rand() * 8;
    ctx.fillStyle = rand() > 0.4 ? 'rgba(36,28,28,0.45)' : 'rgba(116,130,132,0.22)';
    ctx.fillRect(x, 0, w, size);
  }

  // Faint moss patches near base
  for (let m = 0; m < 18; m++) {
    ctx.fillStyle = 'rgba(92,162,158,0.26)';
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, 8 + rand() * 16, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function makeWaterTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(314);

  ctx.fillStyle = '#153b61';
  ctx.fillRect(0, 0, size, size);

  // Soft layered wave ripples for moonlight reflection highlights
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 24 + rand() * 48;
    const h = 2 + rand() * 4;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(120, 200, 240, 0.24)' : 'rgba(12, 34, 62, 0.32)';
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(16, 18);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function makeBuildingFacadeTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Refined ivory-limestone plaster wall
  ctx.fillStyle = '#dce2ee';
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal stone molding lines
  ctx.fillStyle = 'rgba(72, 92, 130, 0.16)';
  for (let y = 0; y < size; y += 64) {
    ctx.fillRect(0, y, size, 4);
  }

  // Timber half-framing verticals
  ctx.fillStyle = 'rgba(54, 72, 112, 0.22)';
  for (let x = 0; x < size; x += 64) {
    ctx.fillRect(x, 0, 4, size);
  }

  // Arched glowing warm-gold windows
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = col * 64 + 18;
      const wy = row * 64 + 14;
      const lit = (row * 5 + col * 3) % 3 !== 0;
      // Window frame
      ctx.fillStyle = '#384c75';
      ctx.beginPath();
      ctx.roundRect(wx - 2, wy - 2, 32, 42, [14, 14, 2, 2]);
      ctx.fill();

      if (lit) {
        const g = ctx.createLinearGradient(wx, wy, wx, wy + 38);
        g.addColorStop(0, '#fff2c2');
        g.addColorStop(1, '#f4ba6d');
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = '#4c679c';
      }
      ctx.beginPath();
      ctx.roundRect(wx, wy, 28, 38, [12, 12, 1, 1]);
      ctx.fill();

      // Delicate mullion cross
      ctx.fillStyle = '#384c75';
      ctx.fillRect(wx + 13, wy, 2, 38);
      ctx.fillRect(wx, wy + 20, 28, 2);
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function makeGlowSpriteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.32, 'rgba(205,235,255,0.72)');
  grad.addColorStop(0.65, 'rgba(130,195,255,0.2)');
  grad.addColorStop(1, 'rgba(130,195,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function getProceduralTextures() {
  if (cachedTextures) return cachedTextures;
  const stone = makeStoneTexture();
  cachedTextures = {
    stoneMap: stone.map,
    stoneBump: stone.bumpMap,
    roofMap: makeRoofTileTexture(),
    woodMap: makeWoodTexture(),
    barkMap: makeBarkTexture(),
    waterMap: makeWaterTexture(),
    facadeMap: makeBuildingFacadeTexture(),
    glowSprite: makeGlowSpriteTexture(),
  };
  return cachedTextures;
}
