import * as THREE from 'three';
import type { DerivedStructure } from '../../core/types';

type Ctx = CanvasRenderingContext2D;

function makeCanvas(width: number, height: number): [HTMLCanvasElement, Ctx] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponível para gerar textura.');
  return [canvas, ctx];
}

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTexture(
  canvas: HTMLCanvasElement,
  options: { srgb?: boolean; repeat?: boolean; anisotropy?: number } = {},
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = options.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  texture.anisotropy = options.anisotropy ?? 8;
  if (options.repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
  }
  texture.needsUpdate = true;
  return texture;
}

function clamp255(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function rgb(r: number, g: number, b: number, alpha = 1): string {
  return `rgba(${clamp255(r)},${clamp255(g)},${clamp255(b)},${alpha})`;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/* ---------- paredes / gesso ---------- */

export interface PlasterTextures {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
}

export function makePlasterTextures(
  baseHex: string,
  seed: number,
  contrast = 5,
): PlasterTextures {
  const size = 512;
  const [colorCanvas, cctx] = makeCanvas(size, size);
  const [bumpCanvas, bctx] = makeCanvas(size, size);
  const random = rng(seed);
  const [br, bg, bb] = hexToRgb(baseHex);
  const colorData = cctx.createImageData(size, size);
  const bumpData = bctx.createImageData(size, size);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const broad =
        Math.sin((x / size) * Math.PI * 5 + seed) * 0.5 +
        Math.cos((y / size) * Math.PI * 4 + seed * 0.7) * 0.5;
      const grain = (random() - 0.5) * contrast * 2;
      const fine = (random() - 0.5) * 9;
      const offset = broad * contrast * 0.7 + grain;
      colorData.data[i] = clamp255(br + offset);
      colorData.data[i + 1] = clamp255(bg + offset * 0.96);
      colorData.data[i + 2] = clamp255(bb + offset * 0.9);
      colorData.data[i + 3] = 255;

      const bump = clamp255(128 + fine + broad * 5);
      bumpData.data[i] = bump;
      bumpData.data[i + 1] = bump;
      bumpData.data[i + 2] = bump;
      bumpData.data[i + 3] = 255;
    }
  }
  cctx.putImageData(colorData, 0, 0);
  bctx.putImageData(bumpData, 0, 0);

  return {
    map: canvasTexture(colorCanvas, { repeat: true }),
    bump: canvasTexture(bumpCanvas, { srgb: false, repeat: true }),
  };
}

/* ---------- piso cerâmico principal ---------- */

export interface FloorTextures {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
}

export function makeMainFloorTextures(s: DerivedStructure): FloorTextures {
  const scale = 3;
  const width = Math.round(s.totalW * scale);
  const height = Math.round(s.totalH * scale);
  const [colorCanvas, ctx] = makeCanvas(width, height);
  const [bumpCanvas, bctx] = makeCanvas(width, height);
  const random = rng(4217);
  const tile = s.tileSize;
  const startX = s.xDivWall % tile;

  ctx.fillStyle = '#b7a895';
  ctx.fillRect(0, 0, width, height);
  bctx.fillStyle = '#9a9a9a';
  bctx.fillRect(0, 0, width, height);

  const tones: Array<[number, number, number]> = [
    [186, 173, 156],
    [176, 162, 145],
    [194, 181, 164],
    [168, 155, 139],
  ];

  const tileCoords: Array<{ x: number; y: number; size: number; index: number }> = [];
  for (let i = -1; i * tile + startX < s.totalW + tile; i += 1) {
    for (let j = -1; j * tile < s.totalH + tile; j += 1) {
      const x = startX + i * tile;
      const y = j * tile;
      tileCoords.push({ x, y, size: tile, index: tileCoords.length });
    }
  }

  for (const cell of tileCoords) {
    const px = Math.round(cell.x * scale);
    const py = Math.round(cell.y * scale);
    const ps = Math.ceil(cell.size * scale);
    const tone = tones[Math.floor(random() * tones.length)];
    const variation = (random() - 0.5) * 16;
    const base = `rgb(${clamp255(tone[0] + variation)},${clamp255(tone[1] + variation)},${clamp255(tone[2] + variation)})`;

    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, ps, ps);
    ctx.clip();
    ctx.fillStyle = base;
    ctx.fillRect(px, py, ps, ps);

    for (let k = 0; k < 14; k += 1) {
      const cx = px + random() * ps;
      const cy = py + random() * ps;
      const r = 8 + random() * 30;
      const light = random() > 0.45;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(
        0,
        light ? 'rgba(238,229,214,0.16)' : 'rgba(88,74,60,0.14)',
      );
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }

    for (let k = 0; k < 240; k += 1) {
      const cx = px + random() * ps;
      const cy = py + random() * ps;
      const r = 0.35 + random() * 1.15;
      const pick = random();
      ctx.fillStyle =
        pick < 0.42
          ? `rgba(91,77,63,${0.16 + random() * 0.25})`
          : pick < 0.8
            ? `rgba(235,226,212,${0.16 + random() * 0.24})`
            : `rgba(133,115,97,${0.2 + random() * 0.2})`;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(255,248,236,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 2, py + 2);
    ctx.lineTo(px + ps - 2, py + 2);
    ctx.moveTo(px + 2, py + 2);
    ctx.lineTo(px + 2, py + ps - 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(58,46,36,0.28)';
    ctx.beginPath();
    ctx.moveTo(px + 2, py + ps - 2);
    ctx.lineTo(px + ps - 2, py + ps - 2);
    ctx.lineTo(px + ps - 2, py + 2);
    ctx.stroke();
    ctx.restore();

    bctx.save();
    bctx.beginPath();
    bctx.rect(px, py, ps, ps);
    bctx.clip();
    bctx.fillStyle = `rgb(${clamp255(150 + variation * 1.4)},${clamp255(150 + variation * 1.4)},${clamp255(150 + variation * 1.4)})`;
    bctx.fillRect(px, py, ps, ps);
    for (let k = 0; k < 120; k += 1) {
      const cx = px + random() * ps;
      const cy = py + random() * ps;
      const r = 0.4 + random() * 1.1;
      const bright = random() > 0.5 ? 195 : 115;
      bctx.fillStyle = `rgba(${bright},${bright},${bright},0.35)`;
      bctx.beginPath();
      bctx.arc(cx, cy, r, 0, Math.PI * 2);
      bctx.fill();
    }
    bctx.restore();
  }

  const grout = '#6c5c4d';
  ctx.strokeStyle = grout;
  ctx.globalAlpha = 0.88;
  ctx.lineWidth = 1.5;
  bctx.strokeStyle = '#3c3c3c';
  bctx.lineWidth = 2.2;
  ctx.beginPath();
  bctx.beginPath();
  for (let x = startX; x <= s.totalW + tile; x += tile) {
    const px = Math.round(x * scale) + 0.5;
    ctx.moveTo(px, 0);
    ctx.lineTo(px, height);
    bctx.moveTo(px, 0);
    bctx.lineTo(px, height);
  }
  for (let y = 0; y <= s.totalH + tile; y += tile) {
    const py = Math.round(y * scale) + 0.5;
    ctx.moveTo(0, py);
    ctx.lineTo(width, py);
    bctx.moveTo(0, py);
    bctx.lineTo(width, py);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
  bctx.stroke();

  return {
    map: canvasTexture(colorCanvas, { anisotropy: 16 }),
    bump: canvasTexture(bumpCanvas, { srgb: false, anisotropy: 8 }),
  };
}

/* ---------- piso do banheiro ---------- */

export function makeBathFloorTextures(s: DerivedStructure): FloorTextures {
  const scale = 4;
  const width = Math.round(s.bathW * scale);
  const height = Math.round(s.wallFridgeInternal * scale);
  const [colorCanvas, ctx] = makeCanvas(width, height);
  const [bumpCanvas, bctx] = makeCanvas(width, height);
  const random = rng(9031);
  const tile = 43.75;
  const cols = Math.ceil(s.bathW / tile);
  const rows = Math.ceil(s.wallFridgeInternal / tile);

  ctx.fillStyle = '#c0beb9';
  ctx.fillRect(0, 0, width, height);
  bctx.fillStyle = '#9c9c9c';
  bctx.fillRect(0, 0, width, height);

  for (let i = 0; i < cols; i += 1) {
    for (let j = 0; j < rows; j += 1) {
      const px = i * tile * scale;
      const py = j * tile * scale;
      const ps = tile * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, ps, ps);
      ctx.clip();
      const variation = (random() - 0.5) * 14;
      ctx.fillStyle = rgb(196 + variation, 194 + variation, 190 + variation);
      ctx.fillRect(px, py, ps, ps);
      for (let k = 0; k < 7; k += 1) {
        const cx = px + random() * ps;
        const cy = py + random() * ps;
        const r = 20 + random() * 60;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, random() > 0.5 ? 'rgba(235,233,228,0.22)' : 'rgba(120,118,114,0.16)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
      for (let v = 0; v < 5; v += 1) {
        ctx.strokeStyle = v % 2 === 0 ? 'rgba(105,103,100,0.25)' : 'rgba(245,243,238,0.35)';
        ctx.lineWidth = 1 + random() * 1.6;
        ctx.beginPath();
        let vx = px + random() * ps;
        let vy = py + random() * ps;
        ctx.moveTo(vx, vy);
        for (let seg = 0; seg < 4; seg += 1) {
          vx += (random() - 0.35) * ps * 0.4;
          vy += (random() - 0.5) * ps * 0.35;
          ctx.quadraticCurveTo(
            vx + (random() - 0.5) * 40,
            vy + (random() - 0.5) * 40,
            vx,
            vy,
          );
        }
        ctx.stroke();
      }
      bctx.fillStyle = rgb(150 + variation, 150 + variation, 150 + variation);
      bctx.fillRect(px, py, ps, ps);
      ctx.restore();
    }
  }

  ctx.strokeStyle = 'rgba(132,128,122,0.9)';
  ctx.lineWidth = 2.2;
  bctx.strokeStyle = '#3f3f3f';
  bctx.lineWidth = 2.4;
  ctx.beginPath();
  bctx.beginPath();
  for (let i = 0; i <= cols; i += 1) {
    const px = i * tile * scale;
    ctx.moveTo(px, 0);
    ctx.lineTo(px, height);
    bctx.moveTo(px, 0);
    bctx.lineTo(px, height);
  }
  for (let j = 0; j <= rows; j += 1) {
    const py = j * tile * scale;
    ctx.moveTo(0, py);
    ctx.lineTo(width, py);
    bctx.moveTo(0, py);
    bctx.lineTo(width, py);
  }
  ctx.stroke();
  bctx.stroke();

  return {
    map: canvasTexture(colorCanvas, { anisotropy: 16 }),
    bump: canvasTexture(bumpCanvas, { srgb: false }),
  };
}

/* ---------- azulejos ---------- */

export interface TileAtlas {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
}

export interface TileAtlasSpec {
  cols: number;
  rows: number;
  size: number;
  base: string;
  edge: string;
  grout: string;
  groutPx: number;
  seed: number;
  glossy?: boolean;
}

export function makeTileAtlas(spec: TileAtlasSpec): TileAtlas {
  const [colorCanvas, ctx] = makeCanvas(spec.size, spec.size);
  const [bumpCanvas, bctx] = makeCanvas(spec.size, spec.size);
  const random = rng(spec.seed);
  const cellW = spec.size / spec.cols;
  const cellH = spec.size / spec.rows;
  const [br, bg, bb] = hexToRgb(spec.base);
  const [er, eg, eb] = hexToRgb(spec.edge);

  ctx.fillStyle = spec.grout;
  ctx.fillRect(0, 0, spec.size, spec.size);
  bctx.fillStyle = '#4e4e4e';
  bctx.fillRect(0, 0, spec.size, spec.size);

  for (let row = 0; row < spec.rows; row += 1) {
    for (let col = 0; col < spec.cols; col += 1) {
      const x = col * cellW + spec.groutPx / 2;
      const y = row * cellH + spec.groutPx / 2;
      const w = cellW - spec.groutPx;
      const h = cellH - spec.groutPx;
      const shift = (random() - 0.5) * 7;

      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, rgb(br + shift + 5, bg + shift + 5, bb + shift + 4));
      grad.addColorStop(0.55, rgb(br + shift, bg + shift, bb + shift));
      grad.addColorStop(1, rgb(er + shift, eg + shift, eb + shift));
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      if (spec.glossy) {
        const shine = ctx.createLinearGradient(x, y, x + w * 0.8, y + h * 0.7);
        shine.addColorStop(0, 'rgba(255,255,255,0.22)');
        shine.addColorStop(0.35, 'rgba(255,255,255,0.02)');
        shine.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = shine;
        ctx.fillRect(x, y, w, h);
      }

      for (let k = 0; k < 40; k += 1) {
        ctx.fillStyle = random() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(60,60,55,0.04)';
        ctx.beginPath();
        ctx.arc(x + random() * w, y + random() * h, 1 + random() * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      const bh = h;
      const bgrad = bctx.createLinearGradient(x, y, x + w, y + bh);
      bgrad.addColorStop(0, '#d8d8d8');
      bgrad.addColorStop(0.5, '#c4c4c4');
      bgrad.addColorStop(1, '#a8a8a8');
      bctx.fillStyle = bgrad;
      bctx.fillRect(x, y, w, bh);
      bctx.strokeStyle = 'rgba(255,255,255,0.5)';
      bctx.lineWidth = 1;
      bctx.strokeRect(x + 1, y + 1, w - 2, bh - 2);
    }
  }

  return {
    map: canvasTexture(colorCanvas, { repeat: true, anisotropy: 8 }),
    bump: canvasTexture(bumpCanvas, { srgb: false, repeat: true, anisotropy: 4 }),
  };
}

export function makeKitchenTileAtlas(): TileAtlas {
  return makeTileAtlas({
    cols: 3,
    rows: 3,
    size: 768,
    base: '#efece5',
    edge: '#dedad2',
    grout: '#96938d',
    groutPx: 5,
    seed: 7741,
    glossy: true,
  });
}

export function makeIslandTileAtlas(): TileAtlas {
  return makeTileAtlas({
    cols: 4,
    rows: 4,
    size: 1024,
    base: '#f1efea',
    edge: '#dfdcd5',
    grout: '#77736d',
    groutPx: 7,
    seed: 1184,
    glossy: true,
  });
}

/* ---------- porcelanato mármore do banheiro ---------- */

export function makeBathWallTileAtlas(): TileAtlas {
  const cols = 3;
  const rows = 3;
  const size = 1024;
  const [colorCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bctx] = makeCanvas(size, size);
  const random = rng(5562);
  const cellW = size / cols;
  const cellH = size * (768 / 1024) / rows;
  const bw = size;
  const bh = Math.round(size * 0.75);

  const [c2, ctx2] = [colorCanvas, ctx];
  c2.height = bh;
  const [b2, bctx2] = [bumpCanvas, bctx];
  b2.height = bh;

  ctx2.fillStyle = '#94908a';
  ctx2.fillRect(0, 0, bw, bh);
  bctx2.fillStyle = '#555555';
  bctx2.fillRect(0, 0, bw, bh);

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = col * cellW + 2;
      const y = row * cellH + 2;
      const w = cellW - 4;
      const h = cellH - 4;
      const variation = (random() - 0.5) * 11;
      const grad = ctx2.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, rgb(221 + variation, 219 + variation, 215 + variation));
      grad.addColorStop(0.5, rgb(211 + variation, 209 + variation, 204 + variation));
      grad.addColorStop(1, rgb(201 + variation, 199 + variation, 194 + variation));
      ctx2.fillStyle = grad;
      ctx2.fillRect(x, y, w, h);

      ctx2.save();
      ctx2.beginPath();
      ctx2.rect(x, y, w, h);
      ctx2.clip();
      for (let k = 0; k < 9; k += 1) {
        const cx = x + random() * w;
        const cy = y + random() * h;
        const r = 50 + random() * 130;
        const g = ctx2.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, random() > 0.4 ? 'rgba(240,238,233,0.28)' : 'rgba(140,137,132,0.18)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx2.fillStyle = g;
        ctx2.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
      for (let v = 0; v < 8; v += 1) {
        ctx2.strokeStyle = v % 3 === 0 ? 'rgba(244,242,238,0.5)' : 'rgba(118,115,110,0.3)';
        ctx2.lineWidth = 0.8 + random() * 2.4;
        ctx2.beginPath();
        let vx = x - 20 + random() * (w + 40);
        let vy = y - 10;
        ctx2.moveTo(vx, vy);
        for (let seg = 0; seg < 5; seg += 1) {
          const nx = vx + (random() - 0.3) * w * 0.4;
          const ny = vy + h / 4.4;
          ctx2.quadraticCurveTo(
            vx + (random() - 0.5) * 80,
            vy + h * 0.12,
            nx,
            ny,
          );
          vx = nx;
          vy = ny;
        }
        ctx2.stroke();
      }
      for (let k = 0; k < 90; k += 1) {
        ctx2.fillStyle = random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(90,88,84,0.07)';
        ctx2.beginPath();
        ctx2.arc(x + random() * w, y + random() * h, 0.5 + random() * 1.6, 0, Math.PI * 2);
        ctx2.fill();
      }
      ctx2.restore();

      bctx2.fillStyle = rgb(190 + variation, 190 + variation, 190 + variation);
      bctx2.fillRect(x, y, w, h);
    }
  }

  return {
    map: canvasTexture(colorCanvas, { repeat: true, anisotropy: 8 }),
    bump: canvasTexture(bumpCanvas, { srgb: false, repeat: true, anisotropy: 4 }),
  };
}

/* ---------- faixa decorativa ---------- */

export function makeBorderTileTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 64);
  ctx.fillStyle = '#e9e6df';
  ctx.fillRect(0, 0, 512, 64);

  ctx.fillStyle = '#8e9195';
  ctx.fillRect(0, 3, 512, 2);
  ctx.fillRect(0, 59, 512, 2);
  ctx.fillStyle = 'rgba(126,133,140,0.55)';
  ctx.fillRect(0, 9, 512, 1);
  ctx.fillRect(0, 54, 512, 1);

  for (let x = 16; x < 512; x += 32) {
    ctx.save();
    ctx.translate(x, 32);
    ctx.strokeStyle = '#7f868d';
    ctx.fillStyle = 'rgba(127,134,141,0.55)';
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 4; k += 1) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.ellipse(0, -7, 2.6, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#6d747b';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e9e6df';
    ctx.beginPath();
    ctx.arc(0, 0, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#989ea4';
    ctx.beginPath();
    ctx.arc(x + 16, 32, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvasTexture(canvas, { repeat: true, anisotropy: 8 });
}

/* ---------- granito ---------- */

export interface GraniteTextures {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
}

export function makeGraniteTextures(variant: 'dark' | 'bath'): GraniteTextures {
  const size = 512;
  const [colorCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bctx] = makeCanvas(size, size);
  const random = rng(variant === 'dark' ? 3109 : 8823);

  const palette =
    variant === 'dark'
      ? ['#121416', '#1e2225', '#34393d', '#555b60', '#868b8f', '#b7b9ba', '#e2e0db', '#6f6a61']
      : ['#ffffff', '#f2f3f3', '#e3e5e6', '#d4d7d9', '#c2c6c9', '#a9adb1', '#8c9196', '#555a5f'];

  ctx.fillStyle = variant === 'dark' ? '#3f4346' : '#eeeeec';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, size, size);

  for (let k = 0; k < 26; k += 1) {
    const cx = random() * size;
    const cy = random() * size;
    const r = 35 + random() * 80;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(
      0,
      random() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.16)',
    );
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  for (let k = 0; k < 8200; k += 1) {
    const x = random() * size;
    const y = random() * size;
    const r = 0.5 + random() * (random() > 0.94 ? 3.2 : 1.9);
    ctx.fillStyle = palette[Math.floor(random() * palette.length)];
    ctx.globalAlpha = 0.55 + random() * 0.45;
    ctx.beginPath();
    ctx.ellipse(x, y, r * (0.7 + random() * 0.9), r * (0.6 + random() * 0.7), random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (let k = 0; k < 1100; k += 1) {
    const x = random() * size;
    const y = random() * size;
    const r = 0.5 + random() * 1.4;
    const v = random() > 0.55 ? 200 : 70;
    bctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.fill();
  }

  return {
    map: canvasTexture(colorCanvas, { repeat: true, anisotropy: 8 }),
    bump: canvasTexture(bumpCanvas, { srgb: false, repeat: true, anisotropy: 4 }),
  };
}

/* ---------- madeiras ---------- */

export interface WoodTextures {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
}

export function makeWoodTextures(
  baseHex: string,
  darkHex: string,
  lightHex: string,
  seed: number,
): WoodTextures {
  const size = 512;
  const [colorCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bctx] = makeCanvas(size, size);
  const random = rng(seed);
  const [br, bg, bb] = hexToRgb(baseHex);
  const [dr, dg, db] = hexToRgb(darkHex);
  const [lr, lg, lb] = hexToRgb(lightHex);

  const baseGrad = ctx.createLinearGradient(0, 0, size, 0);
  baseGrad.addColorStop(0, rgb(br, bg, bb));
  baseGrad.addColorStop(0.5, rgb(br + 6, bg + 5, bb + 4));
  baseGrad.addColorStop(1, rgb(br - 4, bg - 4, bb - 4));
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#8a8a8a';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 150; i += 1) {
    const xBase = random() * size;
    const amp = 2 + random() * 7;
    const freq = 0.008 + random() * 0.022;
    const phase = random() * Math.PI * 2;
    const width = 0.5 + random() * 2.8;
    const dark = random() > 0.36;
    ctx.strokeStyle = dark
      ? rgb(dr, dg, db, 0.1 + random() * 0.28)
      : rgb(lr, lg, lb, 0.1 + random() * 0.24);
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let y = -10; y <= size + 10; y += 10) {
      const x = xBase + Math.sin(y * freq + phase) * amp;
      if (y === -10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    bctx.strokeStyle = dark ? 'rgba(60,60,60,0.18)' : 'rgba(230,230,230,0.18)';
    bctx.lineWidth = width;
    bctx.beginPath();
    for (let y = -10; y <= size + 10; y += 10) {
      const x = xBase + Math.sin(y * freq + phase) * amp;
      if (y === -10) bctx.moveTo(x, y);
      else bctx.lineTo(x, y);
    }
    bctx.stroke();
  }

  for (let k = 0; k < 3; k += 1) {
    const cx = 60 + random() * (size - 120);
    const cy = 60 + random() * (size - 120);
    for (let ring = 0; ring < 5; ring += 1) {
      ctx.strokeStyle = rgb(dr, dg, db, 0.16 - ring * 0.02);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 5 + ring * 6, 12 + ring * 13, 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  return {
    map: canvasTexture(colorCanvas, { repeat: true, anisotropy: 8 }),
    bump: canvasTexture(bumpCanvas, { srgb: false, repeat: true, anisotropy: 4 }),
  };
}

/* ---------- tecidos ---------- */

export interface FabricTextures {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
}

export function makeFabricTextures(colorHex: string, seed: number): FabricTextures {
  const size = 256;
  const [colorCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bctx] = makeCanvas(size, size);
  const random = rng(seed);
  const [br, bg, bb] = hexToRgb(colorHex);
  ctx.fillStyle = rgb(br, bg, bb);
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 3) {
    const light = (y / 3) % 2 === 0;
    ctx.fillStyle = light ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.10)';
    ctx.fillRect(0, y, size, 1);
    bctx.fillStyle = light ? 'rgba(230,230,230,0.6)' : 'rgba(70,70,70,0.6)';
    bctx.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 3) {
    const light = (x / 3) % 2 === 0;
    ctx.fillStyle = light ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(x, 0, 1, size);
    bctx.fillStyle = light ? 'rgba(220,220,220,0.5)' : 'rgba(60,60,60,0.5)';
    bctx.fillRect(x, 0, 1, size);
  }
  for (let k = 0; k < 2400; k += 1) {
    const v = random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},0.05)`;
    ctx.fillRect(random() * size, random() * size, 1 + random() * 2, 1);
    bctx.fillStyle = `rgba(${v},${v},${v},0.12)`;
    bctx.fillRect(random() * size, random() * size, 1, 2);
  }
  return {
    map: canvasTexture(colorCanvas, { repeat: true }),
    bump: canvasTexture(bumpCanvas, { srgb: false, repeat: true }),
  };
}

export function makeVoileTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#f7f3eb';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 1) {
    const f = Math.sin((x / 256) * Math.PI * 2 * 6) * 0.5 + 0.5;
    ctx.fillStyle = `rgba(255,255,255,${0.05 + f * 0.13})`;
    ctx.fillRect(x, 0, 1, 256);
    ctx.fillStyle = `rgba(190,180,166,${0.03 + (1 - f) * 0.07})`;
    ctx.fillRect(x, 0, 1, 256);
  }
  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.fillRect(0, y, 256, 1);
  }
  return canvasTexture(canvas, { repeat: true });
}

export function makeWovenTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#b08a61';
  ctx.fillRect(0, 0, 256, 256);
  const rows = 16;
  const step = 256 / rows;
  for (let i = 0; i < rows; i += 1) {
    for (let j = 0; j < rows; j += 1) {
      const x = j * step;
      const y = i * step;
      const even = (i + j) % 2 === 0;
      const grad = ctx.createLinearGradient(x, y, x + step, y + step);
      grad.addColorStop(0, even ? '#d2b089' : '#8d6b49');
      grad.addColorStop(0.5, even ? '#c19c73' : '#a37e58');
      grad.addColorStop(1, even ? '#9e7a54' : '#c7a37b');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  return canvasTexture(canvas, { repeat: true });
}

export function makeSinkBowlTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  const c = size / 2;
  const rim = ctx.createRadialGradient(c, c, size * 0.08, c, c, size * 0.5);
  rim.addColorStop(0, '#343a40');
  rim.addColorStop(0.35, '#6e767e');
  rim.addColorStop(0.62, '#a7aeb5');
  rim.addColorStop(0.82, '#c3c8cd');
  rim.addColorStop(0.92, '#8d959d');
  rim.addColorStop(0.97, '#d7dbde');
  rim.addColorStop(1, '#a9b0b6');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, size, size);

  const sweep = ctx.createLinearGradient(0, 0, size, size);
  sweep.addColorStop(0, 'rgba(255,255,255,0.28)');
  sweep.addColorStop(0.4, 'rgba(255,255,255,0)');
  sweep.addColorStop(0.7, 'rgba(20,24,28,0.12)');
  sweep.addColorStop(1, 'rgba(255,255,255,0.14)');
  ctx.fillStyle = sweep;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.48, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 5; i += 1) {
    const r = size * (0.14 + i * 0.07);
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(244,247,249,0.22)' : 'rgba(40,46,52,0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.3, Math.PI * 1.05, Math.PI * 1.55);
  ctx.stroke();

  ctx.fillStyle = '#23282d';
  ctx.beginPath();
  ctx.arc(c, c, size * 0.055, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,225,230,0.85)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.062, 0, Math.PI * 2);
  ctx.stroke();

  return canvasTexture(canvas, { anisotropy: 8 });
}

/* ---------- exterior visto pelas janelas ---------- */

export function makeExteriorTextures(): {
  building: THREE.CanvasTexture;
  garden: THREE.CanvasTexture;
} {
  return {
    building: makeExteriorBuilding(),
    garden: makeExteriorGarden(),
  };
}

function drawFoliageCluster(
  ctx: Ctx,
  x: number,
  y: number,
  radius: number,
  random: () => number,
  palette: string[],
  count = 26,
): void {
  for (let i = 0; i < count; i += 1) {
    const angle = random() * Math.PI * 2;
    const dist = Math.sqrt(random()) * radius;
    const cx = x + Math.cos(angle) * dist;
    const cy = y + Math.sin(angle) * dist * 0.8;
    const r = radius * (0.18 + random() * 0.3);
    ctx.fillStyle = palette[Math.floor(random() * palette.length)];
    ctx.globalAlpha = 0.55 + random() * 0.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * (0.65 + random() * 0.35), random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function makeExteriorBuilding(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1280, 800);
  const random = rng(1987);

  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, '#b7d4e8');
  sky.addColorStop(0.55, '#dbe9ef');
  sky.addColorStop(1, '#eef1ec');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 800);

  for (let i = 0; i < 12; i += 1) {
    const cx = random() * 1280;
    const cy = 40 + random() * 220;
    const rx = 90 + random() * 170;
    const ry = 24 + random() * 42;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const farGreen = ['#7f9d7a', '#6d8f6e', '#8caa83', '#5d8064'];
  for (let x = -60; x < 900; x += 80) {
    drawFoliageCluster(ctx, x, 350 + random() * 90, 110, random, farGreen, 18);
  }

  // prédio vizinho claro
  const bx = 640;
  const by = 90;
  const bw = 520;
  const bh = 560;
  const facade = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  facade.addColorStop(0, '#e7dccb');
  facade.addColorStop(0.55, '#d9ccb9');
  facade.addColorStop(1, '#c4b6a2');
  ctx.fillStyle = facade;
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(bx + 18, by + 18, 140, bh - 36);
  ctx.fillStyle = 'rgba(96,84,68,0.16)';
  ctx.fillRect(bx + bw - 90, by, 90, bh);
  ctx.fillStyle = '#bfb19e';
  ctx.fillRect(bx - 10, by - 14, bw + 20, 22);
  ctx.fillStyle = 'rgba(72,62,50,0.22)';
  ctx.fillRect(bx + 22, by + 250, bw - 44, 3);
  ctx.fillRect(bx + 22, by + 400, bw - 44, 3);

  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const wx = bx + 36 + col * 122;
      const wy = by + 44 + row * 128;
      const ww = 78;
      const wh = 92;
      ctx.fillStyle = 'rgba(70,62,52,0.28)';
      ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
      ctx.fillStyle = '#f0ece2';
      ctx.fillRect(wx, wy, ww, wh);
      const glass = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
      glass.addColorStop(0, '#73818a');
      glass.addColorStop(0.55, '#5c6b75');
      glass.addColorStop(1, '#8998a0');
      ctx.fillStyle = glass;
      ctx.fillRect(wx + 5, wy + 5, ww - 10, wh - 10);
      ctx.fillStyle = 'rgba(235,237,234,0.9)';
      if ((row + col) % 2 === 0) {
        for (let slat = 0; slat < 11; slat += 1) {
          ctx.fillRect(wx + 5, wy + 7 + slat * 8, ww - 10, 5);
        }
      } else {
        ctx.fillRect(wx + ww / 2 - 2, wy + 4, 4, wh - 8);
        ctx.fillRect(wx + 4, wy + wh / 2 - 2, ww - 8, 4);
      }
      if (col === 2 || (col === 0 && row === 1)) {
        ctx.fillStyle = '#d7d4cc';
        ctx.fillRect(wx + ww + 8, wy + wh - 28, 34, 26);
        ctx.fillStyle = 'rgba(76,74,70,0.55)';
        ctx.beginPath();
        ctx.arc(wx + ww + 25, wy + wh - 15, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // térreo, muro azul e calçada
  ctx.fillStyle = '#b9b3a8';
  ctx.fillRect(0, 650, 1280, 150);
  ctx.fillStyle = '#8f8a80';
  ctx.fillRect(0, 648, 1280, 10);

  const fenceX = 720;
  const fenceY = 548;
  const fenceW = 520;
  const fenceH = 100;
  ctx.fillStyle = '#2f77b7';
  ctx.fillRect(fenceX, fenceY, fenceW, fenceH);
  ctx.fillStyle = '#e8edf1';
  ctx.fillRect(fenceX, fenceY, fenceW, 12);
  for (let x = fenceX + 10; x < fenceX + fenceW; x += 56) {
    ctx.fillStyle = '#e7edf2';
    ctx.fillRect(x, fenceY + 4, 24, fenceH - 4);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(fenceX, fenceY, fenceW, 4);

  // carro vermelho estilizado
  ctx.fillStyle = '#a51f2a';
  ctx.beginPath();
  ctx.roundRect(840, 588, 120, 44, 14);
  ctx.fill();
  ctx.fillStyle = '#8a1822';
  ctx.beginPath();
  ctx.roundRect(870, 566, 62, 34, 12);
  ctx.fill();
  ctx.fillStyle = '#22303a';
  ctx.beginPath();
  ctx.arc(866, 630, 13, 0, Math.PI * 2);
  ctx.arc(936, 630, 13, 0, Math.PI * 2);
  ctx.fill();

  // árvores e folhagem em primeiro plano (lado esquerdo e topo)
  const greensDark = ['#2e5234', '#3a6340', '#274529', '#446f46'];
  const greensMid = ['#4c7b4e', '#5f915b', '#6ea064', '#7daf6f'];
  const greensLight = ['#95c17f', '#aad18c', '#86b573', '#b9da9d'];

  ctx.fillStyle = '#4b3828';
  ctx.beginPath();
  ctx.moveTo(420, 800);
  ctx.lineTo(452, 800);
  ctx.lineTo(520, 360);
  ctx.lineTo(490, 330);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 8; i += 1) {
    drawFoliageCluster(ctx, 80 + i * 88, 250 + random() * 150, 125, random, greensDark, 26);
    drawFoliageCluster(ctx, 60 + i * 92, 180 + random() * 140, 95, random, greensMid, 24);
  }
  for (let i = 0; i < 7; i += 1) {
    drawFoliageCluster(ctx, 110 + i * 96, 150 + random() * 170, 65, random, greensLight, 16);
  }
  for (let i = 0; i < 9; i += 1) {
    drawFoliageCluster(ctx, 40 + i * 110, 440 + random() * 120, 90, random, greensMid, 18);
  }
  for (let i = 0; i < 6; i += 1) {
    drawFoliageCluster(ctx, 70 + i * 100, 500 + random() * 80, 50, random, greensLight, 12);
  }

  // galhos e folhas invadindo o canto superior direito
  drawFoliageCluster(ctx, 1170, 40, 150, random, greensDark, 26);
  drawFoliageCluster(ctx, 1210, 90, 110, random, greensMid, 20);
  drawFoliageCluster(ctx, 1120, 140, 70, random, greensLight, 12);

  return canvasTexture(canvas, { anisotropy: 8 });
}

function makeExteriorGarden(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 800);
  const random = rng(6112);

  const sky = ctx.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, '#c4dce9');
  sky.addColorStop(0.6, '#e5eff0');
  sky.addColorStop(1, '#eef2ea');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 800);

  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  for (let i = 0; i < 8; i += 1) {
    const cx = random() * 1024;
    const cy = 40 + random() * 170;
    const rx = 80 + random() * 150;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, 30 + random() * 30, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const deep = ['#24432b', '#2f5634', '#3b663c', '#213c26'];
  const mid = ['#456f44', '#55834f', '#64925a', '#769f65'];
  const light = ['#8eb872', '#a4c884', '#bad594', '#7eab68'];

  // telhado alaranjado ao fundo à direita
  ctx.fillStyle = '#bd6d3f';
  ctx.beginPath();
  ctx.moveTo(680, 330);
  ctx.lineTo(1024, 180);
  ctx.lineTo(1024, 390);
  ctx.lineTo(720, 430);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,55,26,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.moveTo(720 + i * 30, 330 - i * 14);
    ctx.lineTo(740 + i * 34, 430 - i * 4);
    ctx.stroke();
  }

  // muro azul e calçada no canto inferior esquerdo
  ctx.fillStyle = '#c7c2b6';
  ctx.fillRect(0, 620, 1024, 180);
  ctx.fillStyle = '#a9a398';
  ctx.fillRect(0, 700, 1024, 100);
  ctx.save();
  ctx.translate(60, 610);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#2c6fb0';
  ctx.fillRect(0, 0, 560, 96);
  for (let x = 0; x < 560; x += 54) {
    ctx.fillStyle = '#e8eef2';
    ctx.fillRect(x + 8, 4, 24, 72);
  }
  ctx.restore();

  // tronco principal
  ctx.fillStyle = '#503d2c';
  ctx.beginPath();
  ctx.moveTo(360, 800);
  ctx.lineTo(420, 800);
  ctx.lineTo(520, 270);
  ctx.lineTo(486, 240);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(34,25,18,0.35)';
  ctx.beginPath();
  ctx.moveTo(400, 800);
  ctx.lineTo(420, 800);
  ctx.lineTo(520, 270);
  ctx.lineTo(505, 260);
  ctx.closePath();
  ctx.fill();

  // copa exuberante
  for (let i = 0; i < 10; i += 1) {
    drawFoliageCluster(ctx, 90 + i * 96, 260 + random() * 180, 135, random, deep, 30);
  }
  for (let i = 0; i < 11; i += 1) {
    drawFoliageCluster(ctx, 50 + i * 94, 200 + random() * 190, 105, random, mid, 28);
  }
  for (let i = 0; i < 12; i += 1) {
    drawFoliageCluster(ctx, 80 + i * 82, 150 + random() * 200, 68, random, light, 18);
  }
  for (let i = 0; i < 8; i += 1) {
    drawFoliageCluster(ctx, 120 + i * 110, 470 + random() * 110, 85, random, mid, 20);
  }
  for (let i = 0; i < 5; i += 1) {
    drawFoliageCluster(ctx, 160 + i * 140, 500 + random() * 80, 55, random, light, 12);
  }

  // folhas caindo no canto superior direito
  drawFoliageCluster(ctx, 960, 90, 150, random, deep, 24);
  drawFoliageCluster(ctx, 890, 180, 100, random, mid, 20);

  return canvasTexture(canvas, { anisotropy: 8 });
}

/* ---------- exterior ---------- */

function drawWrappedEllipse(
  ctx: Ctx,
  size: number,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rotation: number,
): void {
  for (const ox of [-size, 0, size]) {
    for (const oy of [-size, 0, size]) {
      if (
        x + ox + rx < 0 ||
        x + ox - rx > size ||
        y + oy + ry < 0 ||
        y + oy - ry > size
      ) {
        continue;
      }
      ctx.beginPath();
      ctx.ellipse(x + ox, y + oy, rx, ry, rotation, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function makeExteriorSkyTexture(): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const [canvas, ctx] = makeCanvas(width, height);
  const random = rng(7711);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#6f9ac2');
  sky.addColorStop(0.28, '#9cb9d4');
  sky.addColorStop(0.45, '#cfdfe7');
  sky.addColorStop(0.51, '#eef2ed');
  sky.addColorStop(0.62, '#dfe8e2');
  sky.addColorStop(1, '#b8c5b9');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 42; i += 1) {
    const cx = random() * width;
    const cy = 20 + random() * 195;
    const rx = 60 + random() * 190;
    const ry = 14 + random() * 38;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
    g.addColorStop(0, `rgba(255,255,255,${0.16 + random() * 0.3})`);
    g.addColorStop(0.55, `rgba(250,252,253,${0.08 + random() * 0.15})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const texture = canvasTexture(canvas, { anisotropy: 4 });
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export function makePeelingFacadeTextures(): PlasterTextures {
  const size = 1024;
  const [colorCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bctx] = makeCanvas(size, size);
  const random = rng(812);
  const [br, bg, bb] = hexToRgb('#cdc5b2');
  const colorData = ctx.createImageData(size, size);
  const bumpData = bctx.createImageData(size, size);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const broad =
        Math.sin((x / size) * Math.PI * 4.5 + 0.6) * 0.5 +
        Math.cos((y / size) * Math.PI * 3.2) * 0.5;
      const stain = Math.max(0, Math.sin((x / size) * Math.PI * 17)) * 4;
      const offset = broad * 4 + (random() - 0.5) * 10 - stain;
      colorData.data[i] = clamp255(br + offset);
      colorData.data[i + 1] = clamp255(bg + offset * 0.97);
      colorData.data[i + 2] = clamp255(bb + offset * 0.9);
      colorData.data[i + 3] = 255;
      const bump = clamp255(128 + (random() - 0.5) * 34 + broad * 8);
      bumpData.data[i] = bump;
      bumpData.data[i + 1] = bump;
      bumpData.data[i + 2] = bump;
      bumpData.data[i + 3] = 255;
    }
  }
  ctx.putImageData(colorData, 0, 0);
  bctx.putImageData(bumpData, 0, 0);

  const patchColors = ['#c7b79d', '#b9aa90', '#a9aca3', '#d0c3ad', '#b3b0a5'];
  const blob = (
    target: Ctx,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    color: string,
    alpha: number,
    seedOffset: number,
  ) => {
    const local = rng(seedOffset);
    const pts: Array<[number, number]> = [];
    const count = 16;
    for (let k = 0; k < count; k += 1) {
      const a = (k / count) * Math.PI * 2;
      const wobble = 0.72 + local() * 0.5;
      pts.push([
        cx + Math.cos(a) * rx * wobble,
        cy + Math.sin(a) * ry * wobble,
      ]);
    }
    target.save();
    target.globalAlpha = alpha;
    target.fillStyle = color;
    target.beginPath();
    target.moveTo((pts[0][0] + pts[count - 1][0]) / 2, (pts[0][1] + pts[count - 1][1]) / 2);
    for (let k = 0; k < count; k += 1) {
      const next = pts[(k + 1) % count];
      target.quadraticCurveTo(pts[k][0], pts[k][1], (pts[k][0] + next[0]) / 2, (pts[k][1] + next[1]) / 2);
    }
    target.closePath();
    target.fill();
    target.restore();
  };

  const patches: Array<[number, number, number, number, number]> = [
    [0.73, 0.36, 0.115, 0.15, 61],
    [0.71, 0.31, 0.065, 0.08, 62],
    [0.16, 0.13, 0.075, 0.085, 63],
    [0.21, 0.52, 0.085, 0.11, 64],
    [0.66, 0.79, 0.095, 0.07, 65],
    [0.39, 0.21, 0.055, 0.06, 66],
    [0.47, 0.68, 0.05, 0.09, 67],
    [0.87, 0.57, 0.065, 0.1, 68],
    [0.1, 0.8, 0.06, 0.065, 69],
    [0.55, 0.08, 0.07, 0.05, 70],
  ];
  for (const [px, py, rx, ry, seedOffset] of patches) {
    const outer = patchColors[seedOffset % patchColors.length];
    const inner = patchColors[(seedOffset + 2) % patchColors.length];
    blob(ctx, px * size, py * size, rx * size, ry * size, outer, 1, seedOffset);
    blob(ctx, px * size + 8, py * size + 4, rx * size * 0.62, ry * size * 0.64, inner, 0.92, seedOffset + 17);
    blob(bctx, px * size, py * size, rx * size, ry * size, '#6a6a6a', 0.5, seedOffset);
  }

  for (let i = 0; i < 34; i += 1) {
    const x = random() * size;
    const top = random() * size * 0.55;
    const len = 90 + random() * 320;
    const w = 4 + random() * 18;
    const g = ctx.createLinearGradient(0, top, 0, top + len);
    g.addColorStop(0, `rgba(76,70,60,${0.17 + random() * 0.17})`);
    g.addColorStop(1, 'rgba(76,70,60,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, top, w, len);
  }

  ctx.save();
  ctx.globalAlpha = 0.32;
  for (let i = 0; i < 1400; i += 1) {
    const x = random() * size;
    const y = size * 0.65 + random() * size * 0.35;
    ctx.fillStyle = random() > 0.5 ? '#4e5148' : '#6b6a5d';
    ctx.fillRect(x, y, 1 + random() * 3, 1 + random() * 6);
  }
  ctx.restore();

  const map = canvasTexture(colorCanvas, { anisotropy: 8 });
  const bump = canvasTexture(bumpCanvas, { srgb: false, anisotropy: 8 });
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
  bump.wrapS = bump.wrapT = THREE.ClampToEdgeWrapping;
  return { map, bump };
}

export function makeExteriorGravelTextures(seed = 901): PlasterTextures {
  const size = 512;
  const [colorCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bctx] = makeCanvas(size, size);
  const random = rng(seed);
  const [br, bg, bb] = hexToRgb('#978f7f');
  const colorData = ctx.createImageData(size, size);
  const bumpData = bctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const n = (random() - 0.5) * 26;
      const broad = Math.sin((x / size) * Math.PI * 6) * Math.sin((y / size) * Math.PI * 5) * 7;
      colorData.data[i] = clamp255(br + n + broad);
      colorData.data[i + 1] = clamp255(bg + n * 0.96 + broad);
      colorData.data[i + 2] = clamp255(bb + n * 0.88 + broad * 0.8);
      colorData.data[i + 3] = 255;
      const bump = clamp255(128 + n * 2.3);
      bumpData.data[i] = bump;
      bumpData.data[i + 1] = bump;
      bumpData.data[i + 2] = bump;
      bumpData.data[i + 3] = 255;
    }
  }
  ctx.putImageData(colorData, 0, 0);
  bctx.putImageData(bumpData, 0, 0);

  const pebbleColors = ['#bdb6a5', '#8f887a', '#c8c0ae', '#7d776b', '#9d9585', '#a8a090'];
  for (let i = 0; i < 2200; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const rx = 1.1 + random() * 3.2;
    const ry = rx * (0.55 + random() * 0.5);
    const color = pebbleColors[Math.floor(random() * pebbleColors.length)];
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.55 + random() * 0.35;
    drawWrappedEllipse(ctx, size, x, y, rx, ry, random() * Math.PI);
    ctx.globalAlpha = 0.32;
    bctx.fillStyle = random() > 0.5 ? '#d8d8d8' : '#585858';
    drawWrappedEllipse(bctx, size, x, y, rx, ry, random() * Math.PI);
  }
  ctx.globalAlpha = 1;
  bctx.globalAlpha = 1;
  const map = canvasTexture(colorCanvas, { repeat: true });
  const bump = canvasTexture(bumpCanvas, { srgb: false, repeat: true });
  return { map, bump };
}

export function makeExteriorAsphaltTextures(seed = 902): PlasterTextures {
  const size = 512;
  const [colorCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bctx] = makeCanvas(size, size);
  const random = rng(seed);
  const [br, bg, bb] = hexToRgb('#5f6466');
  const colorData = ctx.createImageData(size, size);
  const bumpData = bctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const n = (random() - 0.5) * 22;
      const patch = Math.sin((x / size) * Math.PI * 2) * Math.sin((y / size) * Math.PI * 3) * 6;
      colorData.data[i] = clamp255(br + n + patch);
      colorData.data[i + 1] = clamp255(bg + n + patch);
      colorData.data[i + 2] = clamp255(bb + n + patch);
      colorData.data[i + 3] = 255;
      const bump = clamp255(145 + n * 2.5);
      bumpData.data[i] = bump;
      bumpData.data[i + 1] = bump;
      bumpData.data[i + 2] = bump;
      bumpData.data[i + 3] = 255;
    }
  }
  ctx.putImageData(colorData, 0, 0);
  bctx.putImageData(bumpData, 0, 0);
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 2600; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const r = 0.6 + random() * 1.5;
    ctx.fillStyle = random() > 0.5 ? '#9a9d9c' : '#55595a';
    drawWrappedEllipse(ctx, size, x, y, r, r, 0);
  }
  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = '#3f4344';
  ctx.lineWidth = 2;
  for (let c = 0; c < 4; c += 1) {
    let x = random() * size;
    let y = random() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 9; s += 1) {
      x += (random() - 0.5) * 70;
      y += 14 + random() * 34;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const map = canvasTexture(colorCanvas, { repeat: true });
  const bump = canvasTexture(bumpCanvas, { srgb: false, repeat: true });
  return { map, bump };
}

export function makeExteriorSidewalkTextures(seed = 903): PlasterTextures {
  const size = 256;
  const [colorCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bctx] = makeCanvas(size, size);
  const random = rng(seed);
  const [br, bg, bb] = hexToRgb('#b4afa5');
  const colorData = ctx.createImageData(size, size);
  const bumpData = bctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const edge =
        x < 4 || y < 4 || x > size - 5 || y > size - 5 ? -34 : 0;
      const n = (random() - 0.5) * 16;
      colorData.data[i] = clamp255(br + n + edge);
      colorData.data[i + 1] = clamp255(bg + n + edge);
      colorData.data[i + 2] = clamp255(bb + n + edge);
      colorData.data[i + 3] = 255;
      const bump = clamp255(128 + n * 1.5 + (edge < 0 ? -40 : 0));
      bumpData.data[i] = bump;
      bumpData.data[i + 1] = bump;
      bumpData.data[i + 2] = bump;
      bumpData.data[i + 3] = 255;
    }
  }
  ctx.putImageData(colorData, 0, 0);
  bctx.putImageData(bumpData, 0, 0);
  ctx.globalAlpha = 0.2;
  for (let i = 0; i < 14; i += 1) {
    const cx = random() * size;
    const cy = random() * size;
    const r = 12 + random() * 40;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, random() > 0.5 ? '#7c776d' : '#d6d1c5');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
  const map = canvasTexture(colorCanvas, { repeat: true });
  const bump = canvasTexture(bumpCanvas, { srgb: false, repeat: true });
  return { map, bump };
}

export function makeExteriorGardenTextures(seed = 905): PlasterTextures {
  const size = 512;
  const [colorCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bctx] = makeCanvas(size, size);
  const random = rng(seed);
  const [br, bg, bb] = hexToRgb('#5c6d4a');
  const colorData = ctx.createImageData(size, size);
  const bumpData = bctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const broad =
        Math.sin((x / size) * Math.PI * 5) * Math.cos((y / size) * Math.PI * 4) * 24 +
        Math.sin((y / size) * Math.PI * 9) * 10;
      const n = (random() - 0.5) * 12;
      const earth = broad > 10 ? 1 : 0;
      colorData.data[i] = clamp255(br + n + broad * (earth ? 1.1 : 0.45));
      colorData.data[i + 1] = clamp255(bg + n + broad * (earth ? 0.7 : 0.9));
      colorData.data[i + 2] = clamp255(bb + n + broad * (earth ? 0.4 : 0.3));
      colorData.data[i + 3] = 255;
      const bump = clamp255(128 + n * 2 + broad);
      bumpData.data[i] = bump;
      bumpData.data[i + 1] = bump;
      bumpData.data[i + 2] = bump;
      bumpData.data[i + 3] = 255;
    }
  }
  ctx.putImageData(colorData, 0, 0);
  bctx.putImageData(bumpData, 0, 0);
  const greens = ['#587347', '#4a623e', '#7a9160', '#3f5637', '#8a7b5d', '#6b7b53'];
  for (let i = 0; i < 2600; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const rx = 1 + random() * 3.5;
    const ry = 0.6 + random() * 2;
    ctx.fillStyle = greens[Math.floor(random() * greens.length)];
    ctx.globalAlpha = 0.35 + random() * 0.4;
    drawWrappedEllipse(ctx, size, x, y, rx, ry, random() * Math.PI);
  }
  ctx.globalAlpha = 1;
  const map = canvasTexture(colorCanvas, { repeat: true });
  const bump = canvasTexture(bumpCanvas, { srgb: false, repeat: true });
  return { map, bump };
}

export function makeFoliageTextures(
  baseHex: string,
  seed: number,
  contrast = 26,
): PlasterTextures {
  const size = 256;
  const [colorCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bctx] = makeCanvas(size, size);
  const random = rng(seed);
  const [br, bg, bb] = hexToRgb(baseHex);
  const colorData = ctx.createImageData(size, size);
  const bumpData = bctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const wave =
        Math.sin((x / size) * Math.PI * 10 + seed) * 0.5 +
        Math.cos((y / size) * Math.PI * 8 + seed * 0.3) * 0.5;
      const n = (random() - 0.5) * contrast;
      const offset = n + wave * contrast * 0.35;
      colorData.data[i] = clamp255(br + offset * 0.85);
      colorData.data[i + 1] = clamp255(bg + offset);
      colorData.data[i + 2] = clamp255(bb + offset * 0.55);
      colorData.data[i + 3] = 255;
      const bump = clamp255(128 + n * 2 + wave * 18);
      bumpData.data[i] = bump;
      bumpData.data[i + 1] = bump;
      bumpData.data[i + 2] = bump;
      bumpData.data[i + 3] = 255;
    }
  }
  ctx.putImageData(colorData, 0, 0);
  bctx.putImageData(bumpData, 0, 0);
  const light = rgb(Math.min(255, br + 42), Math.min(255, bg + 48), Math.min(255, bb + 28), 0.5);
  const dark = rgb(Math.max(0, br - 38), Math.max(0, bg - 34), Math.max(0, bb - 24), 0.45);
  for (let i = 0; i < 420; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const rx = 2 + random() * 5;
    const ry = 1 + random() * 2.6;
    ctx.fillStyle = random() > 0.48 ? light : dark;
    drawWrappedEllipse(ctx, size, x, y, rx, ry, random() * Math.PI);
  }
  const map = canvasTexture(colorCanvas, { repeat: true, anisotropy: 4 });
  const bump = canvasTexture(bumpCanvas, { srgb: false, repeat: true });
  return { map, bump };
}

export function makeLeafCardTexture(seed = 931): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const random = rng(seed);
  const palette = [
    '#2e5233',
    '#3e6b3c',
    '#4f8048',
    '#66975b',
    '#7ead6c',
    '#98c183',
    '#b5d497',
  ];
  for (let i = 0; i < 150; i += 1) {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 104;
    const cx = size / 2 + Math.cos(angle) * radius;
    const cy = size / 2 + Math.sin(angle) * radius;
    const rx = 5 + random() * 11;
    const ry = rx * (0.32 + random() * 0.22);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(random() * Math.PI * 2);
    ctx.fillStyle = palette[Math.floor(random() * palette.length)];
    ctx.globalAlpha = 0.86 + random() * 0.14;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const texture = canvasTexture(canvas, { anisotropy: 4 });
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export function makePalmFrondTexture(dry = false): THREE.CanvasTexture {
  const width = 512;
  const height = 128;
  const [canvas, ctx] = makeCanvas(width, height);
  const random = rng(dry ? 952 : 951);
  const cy = height / 2;
  const greens = ['#3c6b35', '#4f8440', '#65994e', '#7baa5c', '#31592d', '#8cb96b'];
  const dryColors = ['#a86b39', '#b98247', '#8d5a2e', '#c9985a', '#7a4a27', '#d0a062'];
  const palette = dry ? dryColors : greens;
  const maxLeaf = dry ? 37 : 42;
  const leafWidth = dry ? 5.6 : 3.4;
  ctx.lineCap = 'round';
  for (let x = 10; x < width - 6; x += 5) {
    const t = x / width;
    const span = Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.03)), 0.65);
    const baseLen = maxLeaf * (0.22 + span * 0.95);
    if (random() < (dry ? 0.08 : 0.04)) continue;
    for (const dir of [-1, 1]) {
      const len = baseLen * (0.78 + random() * 0.34);
      const sweep = 0.35 + random() * 0.28;
      ctx.fillStyle = palette[Math.floor(random() * palette.length)];
      ctx.globalAlpha = 0.9 + random() * 0.1;
      ctx.beginPath();
      ctx.moveTo(x, cy + dir * 1.2);
      ctx.quadraticCurveTo(
        x + len * sweep * 0.45,
        cy + dir * len * 0.58,
        x + len * sweep,
        cy + dir * len,
      );
      ctx.quadraticCurveTo(
        x + len * sweep * 0.25 + leafWidth,
        cy + dir * len * 0.46,
        x + 2.4,
        cy,
      );
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = dry ? '#6f4a28' : '#5a6f35';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(3, cy);
  ctx.quadraticCurveTo(width * 0.55, cy - 3, width - 3, cy + 1);
  ctx.stroke();
  if (dry) {
    ctx.strokeStyle = 'rgba(92,58,30,0.5)';
    ctx.lineWidth = 1;
    for (let x = 20; x < width - 30; x += 13) {
      const dir = random() > 0.5 ? 1 : -1;
      const len = 16 + random() * 26;
      ctx.beginPath();
      ctx.moveTo(x, cy);
      ctx.lineTo(x + len * 0.42, cy + dir * len);
      ctx.stroke();
    }
  }
  const texture = canvasTexture(canvas, { anisotropy: 4 });
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export function makePalmBarkTextures(): PlasterTextures {
  const width = 256;
  const height = 256;
  const [colorCanvas, ctx] = makeCanvas(width, height);
  const [bumpCanvas, bctx] = makeCanvas(width, height);
  const random = rng(941);
  const [br, bg, bb] = hexToRgb('#85755f');
  const colorData = ctx.createImageData(width, height);
  const bumpData = bctx.createImageData(width, height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      const ring = Math.sin((y / height) * Math.PI * 2 * 9 + Math.sin((x / width) * Math.PI * 2) * 1.3);
      const fine = Math.sin((x / width) * Math.PI * 2 * 7 + y * 0.2) * 5;
      const n = (random() - 0.5) * 16;
      const offset = (ring > 0.55 ? -28 : 0) + fine + n;
      colorData.data[i] = clamp255(br + offset);
      colorData.data[i + 1] = clamp255(bg + offset * 0.94);
      colorData.data[i + 2] = clamp255(bb + offset * 0.85);
      colorData.data[i + 3] = 255;
      const bump = clamp255(128 + ring * 34 + n * 1.6);
      bumpData.data[i] = bump;
      bumpData.data[i + 1] = bump;
      bumpData.data[i + 2] = bump;
      bumpData.data[i + 3] = 255;
    }
  }
  ctx.putImageData(colorData, 0, 0);
  bctx.putImageData(bumpData, 0, 0);
  ctx.strokeStyle = 'rgba(70,55,38,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i += 1) {
    const y = random() * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(width * 0.3, y + random() * 6 - 3, width * 0.7, y + random() * 6 - 3, width, y);
    ctx.stroke();
  }
  const map = canvasTexture(colorCanvas, { repeat: true });
  const bump = canvasTexture(bumpCanvas, { srgb: false, repeat: true });
  return { map, bump };
}

export function makeLouverTextures(seed = 961): PlasterTextures {
  const width = 256;
  const height = 256;
  const [colorCanvas, ctx] = makeCanvas(width, height);
  const [bumpCanvas, bctx] = makeCanvas(width, height);
  const random = rng(seed);
  const slats = 12;
  const slatH = height / slats;
  ctx.fillStyle = '#b8bcb7';
  ctx.fillRect(0, 0, width, height);
  bctx.fillStyle = '#3c3c3c';
  bctx.fillRect(0, 0, width, height);
  for (let i = 0; i < slats; i += 1) {
    const y = i * slatH;
    const g = ctx.createLinearGradient(0, y, 0, y + slatH);
    g.addColorStop(0, '#f4f5f1');
    g.addColorStop(0.24, '#e8eae6');
    g.addColorStop(0.72, '#d4d7d2');
    g.addColorStop(0.92, '#b6bab4');
    g.addColorStop(1, '#8f948e');
    ctx.fillStyle = g;
    ctx.fillRect(0, y + 0.7, width, slatH - 1.4);
    const bg = bctx.createLinearGradient(0, y, 0, y + slatH);
    bg.addColorStop(0, '#d8d8d8');
    bg.addColorStop(0.55, '#9a9a9a');
    bg.addColorStop(1, '#404040');
    bctx.fillStyle = bg;
    bctx.fillRect(0, y + 0.7, width, slatH - 1.4);
  }
  ctx.globalAlpha = 0.12;
  for (let i = 0; i < 400; i += 1) {
    const x = random() * width;
    const y = random() * height;
    ctx.fillStyle = random() > 0.5 ? '#7d817b' : '#ffffff';
    ctx.fillRect(x, y, 1 + random() * 3, 1 + random() * 2);
  }
  ctx.globalAlpha = 1;
  const map = canvasTexture(colorCanvas, { anisotropy: 4 });
  const bump = canvasTexture(bumpCanvas, { srgb: false, anisotropy: 4 });
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
  bump.wrapS = bump.wrapT = THREE.ClampToEdgeWrapping;
  return { map, bump };
}

export function makeBarkTextures(seed = 942): PlasterTextures {
  const size = 256;
  const [colorCanvas, ctx] = makeCanvas(size, size);
  const [bumpCanvas, bctx] = makeCanvas(size, size);
  const random = rng(seed);
  const [br, bg, bb] = hexToRgb('#5c4b3a');
  const colorData = ctx.createImageData(size, size);
  const bumpData = bctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const ridges =
        Math.sin((x / size) * Math.PI * 2 * 11 + Math.sin((y / size) * Math.PI * 4) * 1.7) * 22;
      const n = (random() - 0.5) * 20;
      colorData.data[i] = clamp255(br + ridges * 0.7 + n);
      colorData.data[i + 1] = clamp255(bg + ridges * 0.62 + n * 0.95);
      colorData.data[i + 2] = clamp255(bb + ridges * 0.5 + n * 0.85);
      colorData.data[i + 3] = 255;
      const bump = clamp255(128 + ridges * 2.2 + n);
      bumpData.data[i] = bump;
      bumpData.data[i + 1] = bump;
      bumpData.data[i + 2] = bump;
      bumpData.data[i + 3] = 255;
    }
  }
  ctx.putImageData(colorData, 0, 0);
  bctx.putImageData(bumpData, 0, 0);
  const map = canvasTexture(colorCanvas, { repeat: true });
  const bump = canvasTexture(bumpCanvas, { srgb: false, repeat: true });
  return { map, bump };
}

/* ---------- cache ---------- */

export interface SceneTextures {
  wall: PlasterTextures;
  ceiling: PlasterTextures;
  floorMain: FloorTextures;
  floorBath: FloorTextures;
  kitchenTile: TileAtlas;
  islandTile: TileAtlas;
  bathTile: TileAtlas;
  border: THREE.CanvasTexture;
  graniteDark: GraniteTextures;
  graniteBath: GraniteTextures;
  woodOak: WoodTextures;
  woodHoney: WoodTextures;
  woodMahogany: WoodTextures;
  woodWalnut: WoodTextures;
  voile: THREE.CanvasTexture;
  woven: THREE.CanvasTexture;
  exteriorSky: THREE.CanvasTexture;
  peelingFacade: PlasterTextures;
  concreteSlab: PlasterTextures;
  concreteClean: PlasterTextures;
  gravel: PlasterTextures;
  asphalt: PlasterTextures;
  gardenGround: PlasterTextures;
  foliageBright: PlasterTextures;
  foliageMid: PlasterTextures;
  foliageDark: PlasterTextures;
  leafCard: THREE.CanvasTexture;
  palmFrond: THREE.CanvasTexture;
  palmFrondDry: THREE.CanvasTexture;
  palmBark: PlasterTextures;
  bark: PlasterTextures;
  louverPanel: PlasterTextures;
  creamExterior: PlasterTextures;
  whiteExterior: PlasterTextures;
  bluePaintExterior: PlasterTextures;
}

let cachedKey = '';
let cachedTextures: SceneTextures | null = null;

export function getSceneTextures(s: DerivedStructure): SceneTextures {
  const key = `${s.totalW}:${s.totalH}:${s.tileSize}:${s.bathW}:${s.wallFridgeInternal}`;
  if (cachedTextures && cachedKey === key) return cachedTextures;

  cachedTextures = {
    wall: makePlasterTextures('#e9e3d9', 11, 2.5),
    ceiling: makePlasterTextures('#f0ece5', 23, 2.0),
    floorMain: makeMainFloorTextures(s),
    floorBath: makeBathFloorTextures(s),
    kitchenTile: makeKitchenTileAtlas(),
    islandTile: makeIslandTileAtlas(),
    bathTile: makeBathWallTileAtlas(),
    border: makeBorderTileTexture(),
    graniteDark: makeGraniteTextures('dark'),
    graniteBath: makeGraniteTextures('bath'),
    woodOak: makeWoodTextures('#aa8056', '#7f5d3b', '#c8a074', 301),
    woodHoney: makeWoodTextures('#b06d36', '#7f451d', '#cf8f4f', 404),
    woodMahogany: makeWoodTextures('#6a2c1b', '#3d160d', '#8f452b', 505),
    woodWalnut: makeWoodTextures('#7d5a3f', '#543927', '#a07c5b', 606),
    voile: makeVoileTexture(),
    woven: makeWovenTexture(),
    exteriorSky: makeExteriorSkyTexture(),
    peelingFacade: makePeelingFacadeTextures(),
    concreteSlab: makeExteriorSidewalkTextures(),
    concreteClean: makePlasterTextures('#b6b3aa', 904, 4),
    gravel: makeExteriorGravelTextures(),
    asphalt: makeExteriorAsphaltTextures(),
    gardenGround: makeExteriorGardenTextures(),
    foliageBright: makeFoliageTextures('#7aa64f', 911, 32),
    foliageMid: makeFoliageTextures('#4f7f3d', 912, 30),
    foliageDark: makeFoliageTextures('#2c522b', 913, 25),
    leafCard: makeLeafCardTexture(),
    palmFrond: makePalmFrondTexture(false),
    palmFrondDry: makePalmFrondTexture(true),
    palmBark: makePalmBarkTextures(),
    bark: makeBarkTextures(),
    louverPanel: makeLouverTextures(),
    creamExterior: makePlasterTextures('#e2dccd', 921, 4),
    whiteExterior: makePlasterTextures('#eae8e1', 922, 2.5),
    bluePaintExterior: makePlasterTextures('#1f5b9c', 923, 6),
  };
  cachedKey = key;
  return cachedTextures;
}
