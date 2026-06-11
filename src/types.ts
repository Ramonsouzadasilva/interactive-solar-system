export interface GasComposition {
  gas: string;
  percentage: number;
}

export interface PlanetData {
  id: string;
  name: string;
  translationName: string;
  type: 'star' | 'rocky' | 'gas_giant' | 'ice_giant';
  color: string;
  atmosphereColor: string;
  glowColor: string;
  size: number; // visual scale size
  actualSize: number; // in km
  distanceToSun: number; // visual orbit radius
  actualDistanceToSun: number; // in million km
  orbitalPeriod: number; // in Earth days (defines rotation rate)
  dayLength: number; // day duration in Earth hours
  mass: string; // e.g., "5.97 x 10^24 kg"
  gravity: number; // m/s^2
  temperature: {
    min?: number;
    max?: number;
    mean: number;
  };
  moons: string[];
  rings?: {
    innerRadius: number;
    outerRadius: number;
    color: string;
  };
  composition: GasComposition[];
  shortDescription: string;
  description: string;
  exploration: string[]; // notable space missions & history
  synthNote: number; // MIDI or frequency reference for cosmic synthesizer pad
  image?: string; // Optional space texture/sphere image path
}

export interface CameraState {
  yaw: number;     // horizontal rotation
  pitch: number;   // vertical tilt
  zoom: number;    // zoom multiplier
  offsetX: number; // pan delta x
  offsetY: number; // pan delta y
  targetPlanetId: string | 'sun' | 'system'; // scroll timeline anchor
}
