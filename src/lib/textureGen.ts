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
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function clamp(v: number, min = 0, max = 255): number {
  return Math.max(min, Math.min(max, v));
}

// ── Texture Cache ────────────────────────────────────────
const textureCache = new Map<string, THREE.CanvasTexture>();
const normalCache = new Map<string, THREE.CanvasTexture>();

export function getOrCreateTexture(type: TextureType, size = 256): THREE.CanvasTexture {
  const key = `${type}_${size}`;
  let tex = textureCache.get(key);
  if (!tex) {
    tex = generatePlanetTexture(type, size);
    textureCache.set(key, tex);
  }
  return tex;
}

export function getOrCreateNormalMap(type: TextureType, size = 256): THREE.CanvasTexture {
  const key = `normal_${type}_${size}`;
  let tex = normalCache.get(key);
  if (!tex) {
    tex = generateNormalMap(type, size);
    normalCache.set(key, tex);
  }
  return tex;
}

export function preGenerateAllTextures(): void {
  const planetTypes: TextureType[] = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
  for (const type of planetTypes) {
    getOrCreateTexture(type, 256);
    getOrCreateNormalMap(type, 256);
  }
  const smallTypes: TextureType[] = ['moon', 'io', 'europa', 'ganymede', 'callisto', 'titan', 'pluto', 'ceres', 'eris'];
  for (const type of smallTypes) {
    getOrCreateTexture(type, 128);
    getOrCreateNormalMap(type, 128);
  }
}

export function disposeAllTextures(): void {
  textureCache.forEach(tex => tex.dispose());
  textureCache.clear();
  normalCache.forEach(tex => tex.dispose());
  normalCache.clear();
}

// ── Normal map generator (height → normal) ────────────────
export function generateNormalMap(type: TextureType, size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const imageData = ctx.createImageData(size, size);
  const data = imageData.data;

  const strength = getNormalStrength(type);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const v = py / size;
      const idx = (py * size + px) * 4;

      const h = getHeightAt(type, u, v);
      const hR = getHeightAt(type, (px + 1) / size, v);
      const hU = getHeightAt(type, u, (py + 1) / size);

      const dx = (hR - h) * strength;
      const dy = (hU - h) * strength;
      const len = Math.sqrt(dx * dx + dy * dy + 1);

      data[idx]     = clamp(Math.floor((-dx / len * 0.5 + 0.5) * 255));
      data[idx + 1] = clamp(Math.floor((-dy / len * 0.5 + 0.5) * 255));
      data[idx + 2] = clamp(Math.floor((1 / len * 0.5 + 0.5) * 255));
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function getNormalStrength(type: TextureType): number {
  switch (type) {
    case 'mercury': return 8;
    case 'moon': return 10;
    case 'mars': return 7;
    case 'earth': return 4;
    case 'io': return 5;
    case 'europa': return 3;
    case 'ganymede': return 6;
    case 'callisto': return 9;
    case 'ceres': return 8;
    case 'pluto': return 4;
    default: return 2;
  }
}

function getHeightAt(type: TextureType, u: number, v: number): number {
  switch (type) {
    case 'mercury':
    case 'moon':
    case 'callisto':
    case 'ceres':
      return fbm(u * 8, v * 8, 5, type === 'mercury' ? 1 : type === 'moon' ? 100 : type === 'callisto' ? 240 : 310);
    case 'mars':
      return fbm(u * 5, v * 5, 6, 4);
    case 'earth': {
      const land = fbm(u * 2.5, v * 2.5, 5, 3);
      return land > 0.52 ? land : land * 0.3;
    }
    case 'jupiter':
    case 'saturn': {
      const band = Math.sin(v * Math.PI * 18) * 0.5 + 0.5;
      return band * 0.5 + fbm(u * 5, v * 2, 4, type === 'jupiter' ? 5 : 6) * 0.5;
    }
    default:
      return fbm(u * 4, v * 4, 4, 0);
  }
}

// ── Main texture generator ────────────────────────────────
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

      switch (type) {

        // ── SUN ──────────────────────────────────────────────
        case 'sun': {
          const n1 = fbm(u * 5, v * 5, 7, 0);
          const n2 = fbm(u * 10 + n1 * 2, v * 10 + n1 * 2, 5, 5);
          const n3 = fbm(u * 20, v * 20, 4, 10);
          const heat = n1 * 0.5 + n2 * 0.35 + n3 * 0.15;
          // Core bright (white-yellow), edges dark orange-red
          if (heat > 0.72) {
            r = clamp(240 + heat * 15); g = clamp(220 + heat * 20); b = clamp(80 + heat * 60);
          } else if (heat > 0.5) {
            r = clamp(220 + heat * 30); g = clamp(130 + heat * 80); b = clamp(heat * 40);
          } else {
            r = clamp(160 + heat * 80); g = clamp(50 + heat * 80); b = clamp(heat * 20);
          }
          // sunspots
          const spot = fbm(u * 15, v * 15, 3, 20);
          if (spot < 0.22) { r = clamp(r - 80); g = clamp(g - 60); b = clamp(b - 20); }
          break;
        }

        // ── MERCURY ──────────────────────────────────────────
        case 'mercury': {
          const n = fbm(u * 9, v * 9, 7, 1);
          const n2 = fbm(u * 18, v * 18, 4, 99);
          // Base: warm grey with slight tan
          const base = 85 + n * 90;
          r = clamp(base + 22);
          g = clamp(base + 12);
          b = clamp(base + 3);
          // Dark crater interiors
          if (n2 > 0.67) { r = clamp(r - 40); g = clamp(g - 38); b = clamp(b - 35); }
          // Bright crater rims/rays
          if (n2 < 0.12) { r = clamp(r + 50); g = clamp(g + 48); b = clamp(b + 45); }
          // Subtle warm/cool tonal variation
          const tonal = fbm(u * 3, v * 3, 3, 7);
          r = clamp(r + tonal * 12);
          g = clamp(g + tonal * 6);
          break;
        }

        // ── VENUS ─────────────────────────────────────────────
        case 'venus': {
          // Dense layered cloud bands — creamy orange-yellow
          const band1 = fbm(u * 3, v * 1.5, 6, 2);
          const band2 = fbm(u * 5 + band1, v * 2.5, 5, 12);
          const swirl = fbm(u * 8 + band2 * 0.5, v * 4, 4, 22);
          const c = band1 * 0.45 + band2 * 0.35 + swirl * 0.2;
          r = clamp(195 + c * 55);
          g = clamp(155 + c * 55);
          b = clamp(45 + c * 40);
          // Subtle bright streaks
          if (band2 > 0.72) { r = clamp(r + 20); g = clamp(g + 15); b = clamp(b + 5); }
          break;
        }

        // ── EARTH ─────────────────────────────────────────────
        case 'earth': {
          const landMask = fbm(u * 2.5, v * 2.5, 6, 3);
          const detail = fbm(u * 9, v * 9, 5, 30);
          const cloud = fbm(u * 4, v * 4, 5, 33);

          const isIceCap = v < 0.07 || v > 0.93;
          const iceTransition = v < 0.07 ? (0.07 - v) / 0.07 : v > 0.93 ? (v - 0.93) / 0.07 : 0;

          if (isIceCap && iceTransition > 0.3) {
            const iceN = fbm(u * 10, v * 10, 4, 36);
            r = clamp(220 + iceN * 35); g = clamp(228 + iceN * 27); b = clamp(235 + iceN * 20);
          } else if (landMask > 0.52) {
            if (landMask > 0.64) {
              // Mountains / highlands — brown/rocky
              r = clamp(110 + detail * 75); g = clamp(90 + detail * 60); b = clamp(65 + detail * 45);
            } else {
              // Lowlands / forests — green
              r = clamp(40 + detail * 65); g = clamp(100 + detail * 80); b = clamp(35 + detail * 40);
            }
            // Ice cap fade at poles
            if (iceTransition > 0) {
              r = clamp(lerp(r, 225, iceTransition));
              g = clamp(lerp(g, 230, iceTransition));
              b = clamp(lerp(b, 240, iceTransition));
            }
          } else {
            // Ocean — deep to shallow
            const depth = (0.52 - landMask) / 0.52;
            r = clamp(8 + depth * 18 + detail * 15);
            g = clamp(45 + depth * 55 + detail * 25);
            b = clamp(130 + depth * 95 + detail * 20);
          }

          // Clouds overlay (partial)
          if (cloud > 0.62) {
            const cf = (cloud - 0.62) / 0.18;
            r = clamp(lerp(r, 240, cf * 0.7));
            g = clamp(lerp(g, 245, cf * 0.7));
            b = clamp(lerp(b, 250, cf * 0.7));
          }
          break;
        }

        // ── MARS ──────────────────────────────────────────────
        case 'mars': {
          const n = fbm(u * 6, v * 6, 7, 4);
          const n2 = fbm(u * 14, v * 14, 5, 40);
          const n3 = fbm(u * 3, v * 3, 4, 44);

          // Base rusty red-orange
          r = clamp(155 + n * 65 + n3 * 25);
          g = clamp(65 + n * 40 + n3 * 15);
          b = clamp(28 + n * 18);

          // Dark basalt lowlands (Valles Marineris region)
          if (n3 < 0.38) { r = clamp(r - 35); g = clamp(g - 20); b = clamp(b - 10); }

          // Craters
          if (n2 > 0.70) { r = clamp(r - 25); g = clamp(g - 15); b = clamp(b - 8); }

          // Polar ice caps
          const iceV = v < 0.07 ? (0.07 - v) / 0.07 : v > 0.93 ? (v - 0.93) / 0.07 : 0;
          if (iceV > 0) {
            r = clamp(lerp(r, 225, iceV));
            g = clamp(lerp(g, 232, iceV));
            b = clamp(lerp(b, 238, iceV));
          }

          // Olympus Mons — subtle bright highland
          const omU = u - 0.22; const omV = v - 0.42;
          const omD = Math.sqrt(omU * omU + omV * omV);
          if (omD < 0.06) {
            const f = (0.06 - omD) / 0.06;
            r = clamp(lerp(r, 195, f * 0.5));
            g = clamp(lerp(g, 105, f * 0.5));
            b = clamp(lerp(b, 60, f * 0.5));
          }
          break;
        }

        // ── JUPITER ───────────────────────────────────────────
        case 'jupiter': {
          // Wide alternating belts/zones
          const band = Math.sin(v * Math.PI * 22 + fbm(u * 3, v * 1, 3, 5) * 2.5) * 0.5 + 0.5;
          const turb = fbm(u * 7 + band * 1.5, v * 3.5, 6, 55);
          const turb2 = fbm(u * 12 + turb, v * 6, 5, 56);
          const c = band * 0.55 + turb * 0.3 + turb2 * 0.15;

          // Belt colors: dark brownish-red bands
          if (c > 0.62) {
            // Bright zones — cream/white
            r = clamp(215 + turb * 35); g = clamp(185 + turb * 30); b = clamp(140 + turb * 25);
          } else if (c > 0.42) {
            // Mid belt — warm tan
            r = clamp(185 + turb * 40); g = clamp(130 + turb * 45); b = clamp(75 + turb * 30);
          } else {
            // Dark belt — brown-red
            r = clamp(145 + turb * 50); g = clamp(85 + turb * 40); b = clamp(45 + turb * 25);
          }

          // Great Red Spot
          const grsU = Math.abs(u - 0.32); const grsV = Math.abs(v - 0.42);
          if (grsU < 0.07 && grsV < 0.035) {
            const grsD = Math.sqrt((grsU / 0.07) ** 2 + (grsV / 0.035) ** 2);
            if (grsD < 1) {
              const f = 1 - grsD;
              const swirl = fbm(u * 20, v * 20, 4, 60);
              r = clamp(lerp(r, 185 + swirl * 40, f * 0.9));
              g = clamp(lerp(g, 70 + swirl * 30, f * 0.9));
              b = clamp(lerp(b, 50 + swirl * 20, f * 0.9));
            }
          }
          break;
        }

        // ── SATURN ────────────────────────────────────────────
        case 'saturn': {
          const band = Math.sin(v * Math.PI * 16 + fbm(u * 2, v * 0.8, 3, 6) * 1.5) * 0.5 + 0.5;
          const turb = fbm(u * 5, v * 2.5, 5, 6);
          const turb2 = fbm(u * 9, v * 4, 4, 66);
          const c = band * 0.65 + turb * 0.25 + turb2 * 0.1;

          // Pale gold palette — subtler than Jupiter
          if (c > 0.65) {
            r = clamp(225 + turb * 25); g = clamp(200 + turb * 22); b = clamp(140 + turb * 18);
          } else if (c > 0.4) {
            r = clamp(200 + turb * 30); g = clamp(175 + turb * 28); b = clamp(110 + turb * 20);
          } else {
            r = clamp(175 + turb * 35); g = clamp(148 + turb * 30); b = clamp(88 + turb * 22);
          }

          // Polar hexagon hint
          const pV = Math.abs(v - 0.05);
          if (pV < 0.06) {
            const hex = fbm(u * 6, v * 6, 3, 67);
            r = clamp(lerp(r, 190, 0.3 * hex));
            g = clamp(lerp(g, 175, 0.3 * hex));
            b = clamp(lerp(b, 130, 0.3 * hex));
          }
          break;
        }

        // ── URANUS ────────────────────────────────────────────
        case 'uranus': {
          const n = fbm(u * 2.5, v * 2.5, 5, 7);
          const n2 = fbm(u * 5, v * 1.5, 4, 70);
          const band = Math.sin(v * Math.PI * 8) * 0.5 + 0.5;
          const c = n * 0.5 + n2 * 0.3 + band * 0.2;
          // Cyan-aquamarine ice giant
          r = clamp(55 + c * 55);
          g = clamp(168 + c * 50);
          b = clamp(185 + c * 55);
          // Slightly brighter equatorial band
          if (Math.abs(v - 0.5) < 0.12) { r = clamp(r + 10); g = clamp(g + 12); b = clamp(b + 15); }
          break;
        }

        // ── NEPTUNE ───────────────────────────────────────────
        case 'neptune': {
          const n = fbm(u * 4, v * 4, 6, 8);
          const n2 = fbm(u * 8 + n, v * 3, 5, 80);
          const band = Math.sin(v * Math.PI * 10) * 0.5 + 0.5;
          const c = n * 0.4 + n2 * 0.4 + band * 0.2;
          // Deep cobalt-blue with subtle teal
          r = clamp(15 + c * 35);
          g = clamp(40 + c * 60);
          b = clamp(175 + c * 65);

          // Great Dark Spot
          const dsU = Math.abs(u - 0.6); const dsV = Math.abs(v - 0.45);
          if (dsU < 0.045 && dsV < 0.03) {
            const dsD = Math.sqrt((dsU / 0.045) ** 2 + (dsV / 0.03) ** 2);
            if (dsD < 1) {
              const f = 1 - dsD;
              r = clamp(lerp(r, 10, f * 0.8));
              g = clamp(lerp(g, 20, f * 0.8));
              b = clamp(lerp(b, 90, f * 0.8));
            }
          }

          // Bright scooter cloud
          const scU = Math.abs(u - 0.45); const scV = Math.abs(v - 0.52);
          if (scU < 0.02 && scV < 0.015) {
            const scD = Math.sqrt((scU / 0.02) ** 2 + (scV / 0.015) ** 2);
            if (scD < 1) {
              const f = 1 - scD;
              r = clamp(lerp(r, 180, f * 0.7));
              g = clamp(lerp(g, 200, f * 0.7));
              b = clamp(lerp(b, 240, f * 0.7));
            }
          }
          break;
        }

        // ── MOON ──────────────────────────────────────────────
        case 'moon': {
          const n = fbm(u * 9, v * 9, 7, 100);
          const n2 = fbm(u * 22, v * 22, 4, 110);
          const maria = fbm(u * 2.5, v * 2.5, 5, 105); // dark maria regions
          const base = 130 + n * 70;
          r = clamp(base + 8); g = clamp(base + 2); b = clamp(base - 5);
          // Dark lunar maria
          if (maria < 0.38) {
            const mf = (0.38 - maria) / 0.38;
            r = clamp(r - mf * 55); g = clamp(g - mf * 52); b = clamp(b - mf * 48);
          }
          // Crater darks
          if (n2 > 0.68) { r = clamp(r - 35); g = clamp(g - 33); b = clamp(b - 30); }
          // Bright ray craters
          if (n2 < 0.1) { r = clamp(r + 60); g = clamp(g + 58); b = clamp(b + 55); }
          break;
        }

        // ── IO ────────────────────────────────────────────────
        case 'io': {
          const n = fbm(u * 5, v * 5, 6, 200);
          const n2 = fbm(u * 11, v * 11, 4, 210);
          const n3 = fbm(u * 3, v * 3, 4, 215);
          // Sulphur palette: yellow-green to orange
          r = clamp(215 + n * 35);
          g = clamp(175 + n * 45);
          b = clamp(25 + n * 25);
          // Orange volcanic plains
          if (n3 < 0.38) { r = clamp(220 + n * 30); g = clamp(115 + n * 35); b = clamp(15 + n * 15); }
          // Dark volcanic vents / lava flows
          if (n2 > 0.72) { r = clamp(35 + n * 20); g = clamp(20 + n * 15); b = clamp(10 + n * 10); }
          // White SO2 frost patches
          if (n2 < 0.12) { r = clamp(235 + n * 15); g = clamp(230 + n * 15); b = clamp(215 + n * 15); }
          break;
        }

        // ── EUROPA ────────────────────────────────────────────
        case 'europa': {
          const n = fbm(u * 4, v * 4, 6, 220);
          const cracks = fbm(u * 16, v * 16, 5, 225);
          const ridges = fbm(u * 25, v * 25, 4, 226);
          // Ice surface — white to pale blue-grey
          r = clamp(205 + n * 40);
          g = clamp(200 + n * 35);
          b = clamp(190 + n * 30);
          // Reddish-brown crack lines (chaos terrain)
          if (cracks > 0.56 && cracks < 0.61) {
            r = clamp(155 + n * 30); g = clamp(108 + n * 20); b = clamp(78 + n * 15);
          }
          // Fine ridge network
          if (ridges > 0.64 && ridges < 0.67) {
            r = clamp(r - 20); g = clamp(g - 25); b = clamp(b - 15);
          }
          break;
        }

        // ── GANYMEDE ──────────────────────────────────────────
        case 'ganymede': {
          const n = fbm(u * 6, v * 6, 6, 230);
          const terrain = fbm(u * 2.5, v * 2.5, 5, 235);
          const detail = fbm(u * 14, v * 14, 4, 236);
          if (terrain > 0.5) {
            // Bright grooved terrain
            r = clamp(160 + n * 55); g = clamp(148 + n * 48); b = clamp(128 + n * 40);
            if (detail > 0.62) { r = clamp(r - 20); g = clamp(g - 18); b = clamp(b - 15); }
          } else {
            // Dark ancient cratered terrain
            r = clamp(85 + n * 45); g = clamp(78 + n * 38); b = clamp(68 + n * 32);
          }
          // Bright fresh craters
          if (detail < 0.08) { r = clamp(r + 65); g = clamp(g + 60); b = clamp(b + 55); }
          break;
        }

        // ── CALLISTO ──────────────────────────────────────────
        case 'callisto': {
          const n = fbm(u * 7, v * 7, 6, 240);
          const cn = fbm(u * 20, v * 20, 4, 245);
          const dark = fbm(u * 3, v * 3, 4, 248);
          // Dark ancient surface
          const base = 55 + n * 55 + dark * 20;
          r = clamp(base + 12); g = clamp(base + 6); b = clamp(base - 2);
          // Multi-ring impact basins — darker
          if (dark < 0.33) { r = clamp(r - 25); g = clamp(g - 22); b = clamp(b - 18); }
          // Bright crater rims and ray systems
          if (cn > 0.75) { r = clamp(r + 70); g = clamp(g + 65); b = clamp(b + 60); }
          if (cn < 0.08) { r = clamp(r - 20); g = clamp(g - 18); b = clamp(b - 15); }
          break;
        }

        // ── TITAN ─────────────────────────────────────────────
        case 'titan': {
          const n = fbm(u * 3, v * 3, 6, 250);
          const n2 = fbm(u * 7, v * 7, 5, 255);
          const haze = fbm(u * 1.5, v * 1.5, 4, 256);
          // Orange-brown haze atmosphere
          r = clamp(185 + n * 45 + haze * 25);
          g = clamp(118 + n * 38 + haze * 15);
          b = clamp(35 + n * 22 + haze * 8);
          // Dark hydrocarbon seas (polar)
          if (v < 0.2 && n2 < 0.35) {
            const sf = (0.35 - n2) / 0.35;
            r = clamp(lerp(r, 40, sf * 0.7));
            g = clamp(lerp(g, 28, sf * 0.7));
            b = clamp(lerp(b, 18, sf * 0.7));
          }
          break;
        }

        // ── PLUTO ─────────────────────────────────────────────
        case 'pluto': {
          const n = fbm(u * 6, v * 6, 6, 300);
          const n2 = fbm(u * 12, v * 12, 4, 305);
          const tonal = fbm(u * 2, v * 2, 4, 308);
          // Varied terrain: reddish-brown to pale grey
          if (tonal > 0.55) {
            r = clamp(170 + n * 45); g = clamp(140 + n * 38); b = clamp(115 + n * 30);
          } else {
            r = clamp(125 + n * 50); g = clamp(100 + n * 42); b = clamp(82 + n * 35);
          }
          if (n2 > 0.68) { r = clamp(r - 22); g = clamp(g - 18); b = clamp(b - 15); }

          // Tombaugh Regio (heart-shaped bright nitrogen ice plain)
          const hU = u - 0.35; const hV = v - 0.45;
          const heartD = Math.sqrt((hU / 0.13) ** 2 + (hV / 0.10) ** 2);
          if (heartD < 1) {
            const f = Math.max(0, 1 - heartD);
            r = clamp(lerp(r, 235, f * 0.85));
            g = clamp(lerp(g, 228, f * 0.85));
            b = clamp(lerp(b, 210, f * 0.85));
          }

          // Dark equatorial region (Cthulhu Regio)
          const crU = u - 0.65; const crV = v - 0.48;
          const crD = Math.sqrt((crU / 0.18) ** 2 + (crV / 0.08) ** 2);
          if (crD < 1) {
            const f = Math.max(0, 1 - crD);
            r = clamp(lerp(r, 55, f * 0.7));
            g = clamp(lerp(g, 35, f * 0.7));
            b = clamp(lerp(b, 25, f * 0.7));
          }
          break;
        }

        // ── CERES ─────────────────────────────────────────────
        case 'ceres': {
          const n = fbm(u * 9, v * 9, 6, 310);
          const cn = fbm(u * 18, v * 18, 4, 315);
          const base = 82 + n * 52;
          r = clamp(base + 8); g = clamp(base + 7); b = clamp(base + 3);
          // Crater darks
          if (cn > 0.70) { r = clamp(r - 20); g = clamp(g - 18); b = clamp(b - 15); }
          // Occator bright spots (salt deposits)
          const ocU = Math.abs(u - 0.52); const ocV = Math.abs(v - 0.44);
          if (ocU < 0.025 && ocV < 0.018) {
            const ocD = Math.sqrt((ocU / 0.025) ** 2 + (ocV / 0.018) ** 2);
            if (ocD < 1) { r = clamp(r + 100); g = clamp(g + 100); b = clamp(b + 95); }
          }
          break;
        }

        // ── ERIS ──────────────────────────────────────────────
        case 'eris': {
          const n = fbm(u * 5, v * 5, 6, 320);
          const n2 = fbm(u * 12, v * 12, 4, 325);
          // Very bright, almost white methane ice
          r = clamp(205 + n * 40);
          g = clamp(200 + n * 38);
          b = clamp(195 + n * 35);
          if (n2 > 0.65) { r = clamp(r - 18); g = clamp(g - 16); b = clamp(b - 14); }
          break;
        }
      }

      data[idx]     = clamp(r);
      data[idx + 1] = clamp(g);
      data[idx + 2] = clamp(b);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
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
