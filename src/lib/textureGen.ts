'use client';

import * as THREE from 'three';
import { TextureType } from './planetData';

function noise(x: number, y: number, seed = 0): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.3) * 43758.5453;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, seed = 0): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = noise(ix, iy, seed);
  const b = noise(ix + 1, iy, seed);
  const c = noise(ix, iy + 1, seed);
  const d = noise(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (d - a + a - b - c + b + c - d) * ux * uy;
}

function fbm(x: number, y: number, octaves: number, seed = 0): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  let max = 0;
  for (let i = 0; i < octaves; i++) {
    v += smoothNoise(x * freq, y * freq, seed + i) * amp;
    max += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return v / max;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// ── Texture Cache ────────────────────────────────────────
// Pre-generates all textures once, outside the React render tree,
// so GPU uploads don't happen during Canvas mount.
const textureCache = new Map<string, THREE.CanvasTexture>();

export function getOrCreateTexture(type: TextureType, size = 128): THREE.CanvasTexture {
  const key = `${type}_${size}`;
  let tex = textureCache.get(key);
  if (!tex) {
    tex = generatePlanetTexture(type, size);
    textureCache.set(key, tex);
  }
  return tex;
}

export function preGenerateAllTextures(): void {
  // Planet textures at 128px
  const planetTypes: TextureType[] = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
  for (const type of planetTypes) {
    getOrCreateTexture(type, 128);
  }
  // Moon/dwarf planet textures at 64px
  const smallTypes: TextureType[] = ['moon', 'io', 'europa', 'ganymede', 'callisto', 'titan', 'pluto', 'ceres', 'eris'];
  for (const type of smallTypes) {
    getOrCreateTexture(type, 64);
  }
}

export function disposeAllTextures(): void {
  textureCache.forEach(tex => tex.dispose());
  textureCache.clear();
}

export function generatePlanetTexture(type: TextureType, size = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const imageData = ctx.createImageData(size, size);
  const data = imageData.data;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const v = py / size;
      const idx = (py * size + px) * 4;
      let r = 0, g = 0, b = 0;
      const a = 255;

      switch (type) {
        case 'sun': {
          const n = fbm(u * 4, v * 4, 6, 0);
          const n2 = fbm(u * 8 + 10, v * 8 + 10, 4, 5);
          const heat = n * 0.7 + n2 * 0.3;
          r = Math.min(255, 200 + heat * 55);
          g = Math.min(255, 80 + heat * 120);
          b = Math.min(255, heat * 30);
          if (heat > 0.75) { r = 255; g = 240; b = 180; }
          break;
        }
        case 'mercury': {
          const n = fbm(u * 8, v * 8, 6, 1);
          const base = 100 + n * 80;
          r = base + 20; g = base + 10; b = base;
          const cn = fbm(u * 16, v * 16, 3, 99);
          if (cn > 0.65) { r -= 30; g -= 30; b -= 30; }
          break;
        }
        case 'venus': {
          const n = fbm(u * 3, v * 3, 5, 2);
          const n2 = fbm(u * 6 + 5, v * 2, 4, 12);
          r = Math.min(255, 200 + n * 40);
          g = Math.min(255, 160 + n2 * 50);
          b = Math.min(255, 60 + n * 30);
          break;
        }
        case 'earth': {
          const n = fbm(u * 4, v * 4, 7, 3);
          const n2 = fbm(u * 8, v * 8, 4, 30);
          const landMask = fbm(u * 2.5, v * 2.5, 5, 3);
          if (landMask > 0.52) {
            if (v < 0.1 || v > 0.9) {
              r = 220 + n * 35; g = 230 + n * 25; b = 240 + n * 15;
            } else if (landMask > 0.62) {
              r = Math.min(255, 130 + n * 80); g = Math.min(255, 110 + n * 70); b = Math.min(255, 80 + n * 50);
            } else {
              r = Math.min(255, 50 + n * 80); g = Math.min(255, 120 + n2 * 60); b = Math.min(255, 40 + n * 40);
            }
          } else {
            const depth = (0.52 - landMask) / 0.52;
            r = Math.min(255, 10 + depth * 20 + n * 20);
            g = Math.min(255, 50 + depth * 60 + n * 30);
            b = Math.min(255, 150 + depth * 80 + n * 20);
          }
          break;
        }
        case 'mars': {
          const n = fbm(u * 5, v * 5, 6, 4);
          const n2 = fbm(u * 12, v * 12, 4, 40);
          r = Math.min(255, 160 + n * 60);
          g = Math.min(255, 60 + n * 40);
          b = Math.min(255, 30 + n * 20);
          if (v < 0.08 || v > 0.92) {
            const iceFade = Math.min(1, Math.abs(v < 0.08 ? (0.08 - v) : (v - 0.92)) / 0.08);
            r = lerp(r, 230, iceFade); g = lerp(g, 235, iceFade); b = lerp(b, 240, iceFade);
          }
          if (n2 > 0.68) { r -= 20; g -= 10; b -= 5; }
          break;
        }
        case 'jupiter': {
          const band = Math.sin(v * Math.PI * 20) * 0.5 + 0.5;
          const turb = fbm(u * 6, v * 3, 5, 5);
          const turb2 = fbm(u * 10 + turb, v * 5, 4, 55);
          const c = band * 0.6 + turb * 0.3 + turb2 * 0.1;
          if (c > 0.65) {
            r = Math.min(255, 200 + turb * 55); g = Math.min(255, 160 + turb * 40); b = Math.min(255, 100 + turb * 30);
          } else if (c > 0.4) {
            r = Math.min(255, 180 + turb * 40); g = Math.min(255, 120 + turb * 50); b = Math.min(255, 70 + turb * 30);
          } else {
            r = Math.min(255, 150 + turb * 50); g = Math.min(255, 100 + turb * 40); b = Math.min(255, 60 + turb * 30);
          }
          const grsU = Math.abs(u - 0.3); const grsV = Math.abs(v - 0.42);
          if (grsU < 0.06 && grsV < 0.03) {
            const grsD = Math.sqrt((grsU / 0.06) ** 2 + (grsV / 0.03) ** 2);
            if (grsD < 1) { r = Math.min(255, lerp(r, 200, 1 - grsD)); g = Math.min(255, lerp(g, 80, 1 - grsD)); b = Math.min(255, lerp(b, 60, 1 - grsD)); }
          }
          break;
        }
        case 'saturn': {
          const band = Math.sin(v * Math.PI * 18) * 0.5 + 0.5;
          const turb = fbm(u * 5, v * 2.5, 5, 6);
          const c = band * 0.7 + turb * 0.3;
          r = Math.min(255, 200 + c * 50); g = Math.min(255, 170 + c * 40); b = Math.min(255, 100 + c * 30);
          break;
        }
        case 'uranus': {
          const n = fbm(u * 3, v * 3, 4, 7);
          const n2 = fbm(u * 8, v * 2, 3, 70);
          r = Math.min(255, 100 + n * 60); g = Math.min(255, 180 + n2 * 40); b = Math.min(255, 200 + n * 30);
          break;
        }
        case 'neptune': {
          const n = fbm(u * 4, v * 4, 5, 8);
          const n2 = fbm(u * 8 + 3, v * 3, 4, 80);
          r = Math.min(255, 40 + n * 40); g = Math.min(255, 60 + n * 50); b = Math.min(255, 180 + n2 * 60);
          const dsU = Math.abs(u - 0.6); const dsV = Math.abs(v - 0.45);
          if (dsU < 0.04 && dsV < 0.025) {
            const dsD = Math.sqrt((dsU / 0.04) ** 2 + (dsV / 0.025) ** 2);
            if (dsD < 1) { r = lerp(r, 20, 1 - dsD); g = lerp(g, 20, 1 - dsD); b = lerp(b, 80, 1 - dsD); }
          }
          break;
        }
        // --- New body textures ---
        case 'moon': {
          const n = fbm(u * 8, v * 8, 6, 100);
          const base = 140 + n * 60;
          r = base; g = base - 5; b = base - 10;
          const cn = fbm(u * 20, v * 20, 3, 110);
          if (cn > 0.62) { r -= 25; g -= 25; b -= 20; }
          break;
        }
        case 'io': {
          const n = fbm(u * 5, v * 5, 5, 200);
          const n2 = fbm(u * 12, v * 12, 3, 210);
          r = Math.min(255, 220 + n * 30);
          g = Math.min(255, 180 + n * 40);
          b = Math.min(255, 50 + n * 30);
          // volcanic spots
          if (n2 > 0.7) { r = 255; g = Math.min(255, 120 + n * 40); b = 20; }
          break;
        }
        case 'europa': {
          const n = fbm(u * 4, v * 4, 5, 220);
          const cracks = fbm(u * 15, v * 15, 4, 225);
          r = Math.min(255, 200 + n * 40);
          g = Math.min(255, 195 + n * 35);
          b = Math.min(255, 180 + n * 30);
          // brown crack lines
          if (cracks > 0.55 && cracks < 0.58) { r = 140; g = 100; b = 70; }
          break;
        }
        case 'ganymede': {
          const n = fbm(u * 6, v * 6, 5, 230);
          const n2 = fbm(u * 3, v * 3, 4, 235);
          const lightTerrain = n2 > 0.5;
          if (lightTerrain) {
            r = Math.min(255, 170 + n * 50); g = Math.min(255, 160 + n * 45); b = Math.min(255, 140 + n * 40);
          } else {
            r = Math.min(255, 100 + n * 40); g = Math.min(255, 90 + n * 35); b = Math.min(255, 80 + n * 30);
          }
          break;
        }
        case 'callisto': {
          const n = fbm(u * 7, v * 7, 5, 240);
          const base = 70 + n * 50;
          r = base + 10; g = base + 5; b = base;
          // bright crater spots
          const cn = fbm(u * 18, v * 18, 3, 245);
          if (cn > 0.72) { r += 60; g += 55; b += 50; }
          break;
        }
        case 'titan': {
          const n = fbm(u * 3, v * 3, 5, 250);
          const n2 = fbm(u * 6, v * 6, 4, 255);
          r = Math.min(255, 190 + n * 40);
          g = Math.min(255, 140 + n2 * 35);
          b = Math.min(255, 50 + n * 25);
          break;
        }
        case 'pluto': {
          const n = fbm(u * 5, v * 5, 5, 300);
          const n2 = fbm(u * 10, v * 10, 3, 305);
          r = Math.min(255, 180 + n * 40);
          g = Math.min(255, 170 + n * 35);
          b = Math.min(255, 150 + n * 30);
          // heart-shaped brighter region (Tombaugh Regio)
          const hU = Math.abs(u - 0.35);
          const hV = Math.abs(v - 0.45);
          const heartD = Math.sqrt((hU / 0.12) ** 2 + (hV / 0.1) ** 2);
          if (heartD < 1) {
            const f = 1 - heartD;
            r = Math.min(255, lerp(r, 230, f));
            g = Math.min(255, lerp(g, 220, f));
            b = Math.min(255, lerp(b, 200, f));
          }
          break;
        }
        case 'ceres': {
          const n = fbm(u * 8, v * 8, 5, 310);
          const base = 90 + n * 50;
          r = base + 5; g = base + 5; b = base;
          const cn = fbm(u * 16, v * 16, 3, 315);
          if (cn > 0.68) { r -= 15; g -= 15; b -= 15; }
          // bright spots (Occator crater)
          if (cn < 0.15) { r += 80; g += 80; b += 70; }
          break;
        }
        case 'eris': {
          const n = fbm(u * 4, v * 4, 5, 320);
          r = Math.min(255, 210 + n * 30);
          g = Math.min(255, 205 + n * 28);
          b = Math.min(255, 200 + n * 25);
          break;
        }
      }

      data[idx] = Math.max(0, Math.min(255, r));
      data[idx + 1] = Math.max(0, Math.min(255, g));
      data[idx + 2] = Math.max(0, Math.min(255, b));
      data[idx + 3] = a;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

const ringCache = new Map<string, THREE.CanvasTexture>();

export function getOrCreateRingTexture(innerColor: string, outerColor: string): THREE.CanvasTexture {
  const key = `ring_${innerColor}_${outerColor}`;
  let tex = ringCache.get(key);
  if (!tex) {
    tex = generateRingTexture(innerColor, outerColor);
    ringCache.set(key, tex);
  }
  return tex;
}

export function generateRingTexture(innerColor: string, outerColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;

  for (let x = 0; x < 512; x++) {
    const t = x / 512;
    const ir = parseInt(innerColor.slice(1, 3), 16);
    const ig = parseInt(innerColor.slice(3, 5), 16);
    const ib = parseInt(innerColor.slice(5, 7), 16);
    const or2 = parseInt(outerColor.slice(1, 3), 16);
    const og = parseInt(outerColor.slice(3, 5), 16);
    const ob = parseInt(outerColor.slice(5, 7), 16);

    let opacity = 0;
    if (t < 0.05) opacity = t / 0.05;
    else if (t > 0.95) opacity = (1 - t) / 0.05;
    else opacity = 0.6 + 0.4 * Math.sin(t * Math.PI * 8) * 0.5;

    // Cassini Division gap for Saturn-like rings
    if (t > 0.55 && t < 0.62) {
      opacity *= 0.15;
    }

    // Add noise variation
    const n = noise(t * 50, 0, 42);
    opacity *= 0.7 + n * 0.3;

    const cr = lerp(ir, or2, t);
    const cg = lerp(ig, og, t);
    const cb = lerp(ib, ob, t);

    for (let y = 0; y < 32; y++) {
      ctx.fillStyle = `rgba(${Math.floor(cr)},${Math.floor(cg)},${Math.floor(cb)},${opacity})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function generateStarfield(count = 8000): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const starColors = [
    [1.0, 0.9, 0.8],
    [0.9, 0.95, 1.0],
    [1.0, 0.8, 0.6],
    [0.7, 0.8, 1.0],
    [1.0, 1.0, 0.7],
  ];

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 500 + Math.random() * 500;

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    const sc = starColors[Math.floor(Math.random() * starColors.length)];
    const brightness = 0.5 + Math.random() * 0.5;
    colors[i * 3] = sc[0] * brightness;
    colors[i * 3 + 1] = sc[1] * brightness;
    colors[i * 3 + 2] = sc[2] * brightness;

    sizes[i] = Math.random() < 0.02 ? 3 + Math.random() * 2 : 1 + Math.random() * 1.5;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('phase', new THREE.BufferAttribute(phases, 1));
  return geo;
}
