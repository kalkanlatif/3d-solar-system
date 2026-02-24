export type TextureType = 'sun' | 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'moon' | 'io' | 'europa' | 'ganymede' | 'callisto' | 'titan' | 'pluto' | 'ceres' | 'eris';

export interface PlanetData {
  name: string;
  radius: number;
  distance: number;
  orbitSpeed: number;
  rotationSpeed: number;
  tilt: number;
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  roughness: number;
  metalness: number;
  description: string;
  mass: string;
  diameter: string;
  distanceFromSun: string;
  dayLength: string;
  yearLength: string;
  temperature: string;
  moons: number;
  hasRings?: boolean;
  ringInner?: number;
  ringOuter?: number;
  ringColor?: string;
  ringOpacity?: number;
  atmosphereColor?: string;
  atmosphereOpacity?: number;
  textureType: TextureType;
}

export interface MoonData {
  name: string;
  parentPlanet: string;
  radius: number;
  distance: number;
  orbitSpeed: number;
  color: string;
  textureType: TextureType;
  description: string;
  diameter: string;
  mass: string;
  temperature: string;
}

export interface DwarfPlanetData {
  name: string;
  radius: number;
  distance: number;
  orbitSpeed: number;
  rotationSpeed: number;
  tilt: number;
  color: string;
  textureType: TextureType;
  description: string;
  mass: string;
  diameter: string;
  distanceFromSun: string;
  temperature: string;
}

export interface CometData {
  name: string;
  semiMajorAxis: number;
  eccentricity: number;
  orbitSpeed: number;
  inclination: number;
  color: string;
  tailLength: number;
  description: string;
}

export const SUN_DATA = {
  name: 'Sun',
  radius: 5,
  color: '#FFF4E0',
  emissive: '#FF8C00',
  emissiveIntensity: 2,
  description: 'The star at the center of our Solar System',
  mass: '1.989 × 10³⁰ kg',
  diameter: '1,392,700 km',
  temperature: '5,500°C (surface)',
  type: 'G-type main-sequence star',
  age: '4.6 billion years',
};

export const PLANETS: PlanetData[] = [
  {
    name: 'Mercury',
    radius: 0.38,
    distance: 8,
    orbitSpeed: 0.04787,
    rotationSpeed: 0.003,
    tilt: 0.034,
    color: '#9B9B9B',
    roughness: 0.95,
    metalness: 0.05,
    description: 'The smallest and innermost planet in the Solar System',
    mass: '3.285 × 10²³ kg',
    diameter: '4,879 km',
    distanceFromSun: '57.9 million km',
    dayLength: '59 Earth days',
    yearLength: '88 Earth days',
    temperature: '-180°C to 430°C',
    moons: 0,
    textureType: 'mercury',
    atmosphereColor: '#888888',
    atmosphereOpacity: 0.02,
  },
  {
    name: 'Venus',
    radius: 0.95,
    distance: 12,
    orbitSpeed: 0.035,
    rotationSpeed: -0.00073,
    tilt: 3.096,
    color: '#E8C07E',
    roughness: 0.85,
    metalness: 0.0,
    description: 'The hottest planet due to its thick atmosphere',
    mass: '4.867 × 10²⁴ kg',
    diameter: '12,104 km',
    distanceFromSun: '108.2 million km',
    dayLength: '243 Earth days',
    yearLength: '225 Earth days',
    temperature: '465°C average',
    moons: 0,
    textureType: 'venus',
    atmosphereColor: '#E8C07E',
    atmosphereOpacity: 0.4,
  },
  {
    name: 'Earth',
    radius: 1.0,
    distance: 17,
    orbitSpeed: 0.029,
    rotationSpeed: 0.05,
    tilt: 0.4101,
    color: '#4B8FCA',
    roughness: 0.7,
    metalness: 0.0,
    description: 'Our home planet, the only known world with life',
    mass: '5.972 × 10²⁴ kg',
    diameter: '12,742 km',
    distanceFromSun: '149.6 million km',
    dayLength: '24 hours',
    yearLength: '365.25 days',
    temperature: '15°C average',
    moons: 1,
    textureType: 'earth',
    atmosphereColor: '#4B8FCA',
    atmosphereOpacity: 0.15,
  },
  {
    name: 'Mars',
    radius: 0.53,
    distance: 23,
    orbitSpeed: 0.024,
    rotationSpeed: 0.049,
    tilt: 0.4396,
    color: '#C1440E',
    roughness: 0.95,
    metalness: 0.0,
    description: 'The Red Planet — a cold desert with ancient volcanoes',
    mass: '6.39 × 10²³ kg',
    diameter: '6,779 km',
    distanceFromSun: '227.9 million km',
    dayLength: '24h 37min',
    yearLength: '687 Earth days',
    temperature: '-60°C average',
    moons: 2,
    textureType: 'mars',
    atmosphereColor: '#C1440E',
    atmosphereOpacity: 0.08,
  },
  {
    name: 'Jupiter',
    radius: 3.5,
    distance: 36,
    orbitSpeed: 0.013,
    rotationSpeed: 0.12,
    tilt: 0.0546,
    color: '#C88B3A',
    roughness: 0.6,
    metalness: 0.0,
    description: 'The largest planet in our Solar System — a gas giant',
    mass: '1.898 × 10²⁷ kg',
    diameter: '139,820 km',
    distanceFromSun: '778.5 million km',
    dayLength: '9h 56min',
    yearLength: '12 Earth years',
    temperature: '-110°C average',
    moons: 95,
    textureType: 'jupiter',
    atmosphereColor: '#C88B3A',
    atmosphereOpacity: 0.1,
  },
  {
    name: 'Saturn',
    radius: 2.9,
    distance: 50,
    orbitSpeed: 0.0097,
    rotationSpeed: 0.11,
    tilt: 0.4663,
    color: '#E4D19D',
    roughness: 0.5,
    metalness: 0.0,
    description: 'The ringed jewel of our Solar System',
    mass: '5.683 × 10²⁶ kg',
    diameter: '116,460 km',
    distanceFromSun: '1.43 billion km',
    dayLength: '10h 42min',
    yearLength: '29.5 Earth years',
    temperature: '-140°C average',
    moons: 146,
    hasRings: true,
    ringInner: 3.8,
    ringOuter: 7.5,
    ringColor: '#C2A87A',
    ringOpacity: 0.75,
    textureType: 'saturn',
    atmosphereColor: '#E4D19D',
    atmosphereOpacity: 0.08,
  },
  {
    name: 'Uranus',
    radius: 2.0,
    distance: 63,
    orbitSpeed: 0.0068,
    rotationSpeed: -0.07,
    tilt: 1.706,
    color: '#9DD3D9',
    roughness: 0.3,
    metalness: 0.1,
    description: 'An ice giant rotated almost on its side',
    mass: '8.681 × 10²⁵ kg',
    diameter: '50,724 km',
    distanceFromSun: '2.87 billion km',
    dayLength: '17h 14min',
    yearLength: '84 Earth years',
    temperature: '-195°C average',
    moons: 27,
    hasRings: true,
    ringInner: 2.5,
    ringOuter: 3.5,
    ringColor: '#9DD3D9',
    ringOpacity: 0.2,
    textureType: 'uranus',
    atmosphereColor: '#9DD3D9',
    atmosphereOpacity: 0.25,
  },
  {
    name: 'Neptune',
    radius: 1.9,
    distance: 76,
    orbitSpeed: 0.0054,
    rotationSpeed: 0.075,
    tilt: 0.4944,
    color: '#3F54BA',
    roughness: 0.3,
    metalness: 0.1,
    description: 'The windiest planet with supersonic storms',
    mass: '1.024 × 10²⁶ kg',
    diameter: '49,244 km',
    distanceFromSun: '4.50 billion km',
    dayLength: '16h 6min',
    yearLength: '165 Earth years',
    temperature: '-200°C average',
    moons: 16,
    textureType: 'neptune',
    atmosphereColor: '#3F54BA',
    atmosphereOpacity: 0.2,
  },
];

export const MOONS: MoonData[] = [
  {
    name: 'Moon', parentPlanet: 'Earth', radius: 0.27, distance: 2.5,
    orbitSpeed: 0.08, color: '#C0C0C0', textureType: 'moon',
    description: "Earth's only natural satellite",
    diameter: '3,474 km', mass: '7.34 × 10²² kg', temperature: '-233°C to 123°C',
  },
  {
    name: 'Io', parentPlanet: 'Jupiter', radius: 0.28, distance: 5.5,
    orbitSpeed: 0.12, color: '#E8C84A', textureType: 'io',
    description: 'The most volcanically active body in the Solar System',
    diameter: '3,643 km', mass: '8.93 × 10²² kg', temperature: '-143°C average',
  },
  {
    name: 'Europa', parentPlanet: 'Jupiter', radius: 0.25, distance: 7.0,
    orbitSpeed: 0.09, color: '#D4C9A8', textureType: 'europa',
    description: 'Ice-covered moon with a possible subsurface ocean',
    diameter: '3,122 km', mass: '4.80 × 10²² kg', temperature: '-160°C average',
  },
  {
    name: 'Ganymede', parentPlanet: 'Jupiter', radius: 0.41, distance: 9.0,
    orbitSpeed: 0.06, color: '#A89E8C', textureType: 'ganymede',
    description: 'The largest moon in the Solar System',
    diameter: '5,268 km', mass: '1.48 × 10²³ kg', temperature: '-163°C average',
  },
  {
    name: 'Callisto', parentPlanet: 'Jupiter', radius: 0.38, distance: 11.5,
    orbitSpeed: 0.04, color: '#6B6150', textureType: 'callisto',
    description: 'The most heavily cratered object in the Solar System',
    diameter: '4,821 km', mass: '1.08 × 10²³ kg', temperature: '-139°C average',
  },
  {
    name: 'Titan', parentPlanet: 'Saturn', radius: 0.40, distance: 8.0,
    orbitSpeed: 0.05, color: '#CC9933', textureType: 'titan',
    description: 'The only moon with a dense atmosphere and surface lakes',
    diameter: '5,150 km', mass: '1.35 × 10²³ kg', temperature: '-179°C average',
  },
  {
    name: 'Charon', parentPlanet: 'Pluto', radius: 0.10, distance: 1.0,
    orbitSpeed: 0.06, color: '#AAA099', textureType: 'moon',
    description: "Pluto's largest moon — nearly half its size",
    diameter: '1,212 km', mass: '1.59 × 10²¹ kg', temperature: '-220°C average',
  },
];

export const DWARF_PLANETS: DwarfPlanetData[] = [
  {
    name: 'Ceres',
    radius: 0.07,
    distance: 29,
    orbitSpeed: 0.018,
    rotationSpeed: 0.04,
    tilt: 0.07,
    color: '#8A8A7A',
    textureType: 'ceres',
    description: 'The largest object in the asteroid belt',
    mass: '9.39 × 10²⁰ kg',
    diameter: '946 km',
    distanceFromSun: '413.7 million km',
    temperature: '-106°C average',
  },
  {
    name: 'Pluto',
    radius: 0.18,
    distance: 90,
    orbitSpeed: 0.0015,
    rotationSpeed: -0.012,
    tilt: 2.14,
    color: '#C2B59B',
    textureType: 'pluto',
    description: 'A dwarf planet in the Kuiper belt with a heart-shaped feature',
    mass: '1.30 × 10²² kg',
    diameter: '2,377 km',
    distanceFromSun: '5.91 billion km',
    temperature: '-230°C average',
  },
  {
    name: 'Eris',
    radius: 0.18,
    distance: 105,
    orbitSpeed: 0.001,
    rotationSpeed: 0.03,
    tilt: 0.77,
    color: '#E0DDD5',
    textureType: 'eris',
    description: 'The most massive dwarf planet in the Solar System',
    mass: '1.66 × 10²² kg',
    diameter: '2,326 km',
    distanceFromSun: '10.1 billion km',
    temperature: '-243°C average',
  },
];

export const COMETS: CometData[] = [
  {
    name: "Halley's Comet",
    semiMajorAxis: 55,
    eccentricity: 0.967,
    orbitSpeed: 0.003,
    inclination: 0.31,
    color: '#88CCFF',
    tailLength: 8,
    description: 'The most famous periodic comet, visible every ~76 years',
  },
];
