/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { 
  Volume2, 
  VolumeX, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Info, 
  MousePointer, 
  Compass, 
  HelpCircle, 
  Layers, 
  Database, 
  Orbit as OrbitIcon, 
  Flame, 
  Compass as CompassIcon,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Shield,
  Activity,
  Maximize2
} from 'lucide-react';
import { PLANETS, SUN_DATA } from './data/planets';
import { PlanetData } from './types';
import { cosmicSynth } from './components/SoundSynth';

// Image assets mapping matching generated files
const IMAGE_ASSETS: Record<string, string> = {
  bg: '/src/assets/images/cosmic_nebula_bg_1781133802256.png',
  sun: '/src/assets/images/sun_sphere_1781133858688.png',
  earth: '/src/assets/images/earth_sphere_1781133870764.png',
  jupiter: '/src/assets/images/jupiter_sphere_1781133884096.png',
  saturn: '/src/assets/images/saturn_sphere_1781133896610.png',
  mars: '/src/assets/images/mars_sphere_1781133908884.png',
};

// Asteroid particle interface
interface Asteroid {
  distance: number;
  angle: number;
  speed: number;
  size: number;
  color: string;
  zOffset: number;
}

// Background space dust particle interface
interface StarDust {
  x: number;
  y: number;
  z: number;
  size: number;
  brightness: number;
  speed: number;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Interactive state
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | typeof SUN_DATA>(SUN_DATA);
  const [focusedPlanetId, setFocusedPlanetId] = useState<string>('sun'); // 'sun', planets, or 'system'
  const [orbitSpeed, setOrbitSpeed] = useState<number>(1); // speed multiplier
  const [showOrbits, setShowOrbits] = useState<boolean>(true);
  const [isRealisticMode, setIsRealisticMode] = useState<boolean>(true); // real images vs vectors
  const [showDust, setShowDust] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [hudMaximized, setHudMaximized] = useState<boolean>(true);
  const [showHelp, setShowHelp] = useState<boolean>(true);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [loadedImages, setLoadedImages] = useState<Record<string, HTMLImageElement>>({});

  // Physics angle trackers (tracked in refs to avoid React re-render lag inside rendering loop)
  const planetOnScreenPositions = useRef<Record<string, { x: number; y: number; s: number; z: number }>>({});
  const orbitalAnglesRef = useRef<Record<string, number>>({
    mercury: Math.random() * 6.28,
    venus: Math.random() * 6.28,
    earth: Math.random() * 6.28,
    mars: Math.random() * 6.28,
    jupiter: Math.random() * 6.28,
    saturn: Math.random() * 6.28,
    uranus: Math.random() * 6.28,
    neptune: Math.random() * 6.28,
  });

  // Space camera parameters (Yaw = horizontal, Pitch = tilt, Zoom)
  const cameraRef = useRef({
    yaw: 0.15,       // horizontal angle of camera in radians
    pitch: 0.65,     // vertical tilt angle of camera in radians
    zoom: 0.95,      // visual scaling factor
    offsetX: 0,      // custom X camera pan
    offsetY: 0,      // custom Y camera pan
    targetYaw: 0.15,
    targetPitch: 0.65,
    targetZoom: 0.95,
    targetOffsetX: 0,
    targetOffsetY: 0,
  });

  // Interactive mouse dragging variables
  const isDragging = useRef<boolean>(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  // Generate background stars and asteroids
  const spaceDust = useMemo<StarDust[]>(() => {
    const list: StarDust[] = [];
    for (let i = 0; i < 300; i++) {
      list.push({
        x: (Math.random() - 0.5) * 4000,
        y: (Math.random() - 0.5) * 4000,
        z: (Math.random() - 0.5) * 4000,
        size: Math.random() * 1.5 + 0.5,
        brightness: Math.random() * 0.4 + 0.6,
        speed: Math.random() * 0.1 + 0.05
      });
    }
    return list;
  }, []);

  const asteroids = useMemo<Asteroid[]>(() => {
    const list: Asteroid[] = [];
    // Centered mostly between Mars (R~200) and Jupiter (R~270) (The Asteroid Belt!)
    for (let i = 0; i < 450; i++) {
      const distance = 215 + Math.random() * 45;
      list.push({
        distance,
        angle: Math.random() * Math.PI * 2,
        speed: (0.001 + Math.random() * 0.0015) * (Math.random() > 0.5 ? 1 : 1),
        size: Math.random() * 2 + 0.5,
        color: Math.random() > 0.4 ? '#8a7d75' : '#574d46',
        zOffset: (Math.random() - 0.5) * 12
      });
    }
    return list;
  }, []);

  // Pre-load atmospheric photographic planet images
  useEffect(() => {
    const total = Object.keys(IMAGE_ASSETS).length;
    let count = 0;
    const loaded: Record<string, HTMLImageElement> = {};

    Object.entries(IMAGE_ASSETS).forEach(([key, url]) => {
      const img = new Image();
      img.src = url;
      img.onload = () => {
        count += 1;
        loaded[key] = img;
        setLoadingProgress(Math.round((count / total) * 100));
        if (count === total) {
          setLoadedImages(loaded);
        }
      };
      img.onerror = () => {
        // Continue regardless of individual image failures to enable robust fallback
        count += 1;
        setLoadingProgress(Math.round((count / total) * 100));
        if (count === total) {
          setLoadedImages(loaded);
        }
      };
    });
  }, []);

  // Responsive Canvas Resizing with requestAnimationFrame observer
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Audio synthesizer control bridge
  useEffect(() => {
    cosmicSynth.setMute(!soundEnabled);
    if (soundEnabled) {
      cosmicSynth.transitionToPlanet(selectedPlanet.id === 'sun' ? 110 : selectedPlanet.synthNote);
    }
  }, [soundEnabled]);

  // Planet selecting transition trigger
  const handleSelectPlanet = (planet: PlanetData | typeof SUN_DATA) => {
    setSelectedPlanet(planet);
    setFocusedPlanetId(planet.id);
    
    // Play sound synth key chord trigger
    if (soundEnabled) {
      cosmicSynth.transitionToPlanet(planet.id === 'sun' ? 110 : planet.synthNote);
      cosmicSynth.triggerChime(planet.id === 'sun' ? 440 : planet.synthNote * 2, 'sine');
    }

    // Move camera coordinates dynamically to frame this planet nicely
    const cam = cameraRef.current;
    if (planet.id === 'sun') {
      cam.targetZoom = 1.0;
      cam.targetPitch = 0.6;
      cam.targetOffsetX = 0;
      cam.targetOffsetY = 0;
    } else {
      // Rocky vs Gas Giants require different camera zooms
      const isGiant = planet.type.includes('giant');
      cam.targetZoom = isGiant ? 1.6 : 2.5;
      cam.targetPitch = 0.55; // aesthetic isometric viewing angle
    }
  };

  // Traversal of camera through the Solar system based on step index / scroll interaction
  const triggerNextPlanet = (forward = true) => {
    const list = [SUN_DATA, ...PLANETS];
    const currentIndex = list.findIndex(p => p.id === focusedPlanetId);
    let nextIndex = forward ? currentIndex + 1 : currentIndex - 1;
    
    if (nextIndex >= list.length) nextIndex = 0;
    if (nextIndex < 0) nextIndex = list.length - 1;

    handleSelectPlanet(list[nextIndex]);
  };

  // Keyboard navigation controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        triggerNextPlanet(true);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        triggerNextPlanet(false);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        cameraRef.current.targetZoom = Math.min(cameraRef.current.zoom + 0.15, 6.0);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        cameraRef.current.targetZoom = Math.max(cameraRef.current.zoom - 0.15, 0.2);
      } else if (e.key === 'r' || e.key === 'R') {
        // Reset camera positions
        const cam = cameraRef.current;
        cam.targetYaw = 0.15;
        cam.targetPitch = 0.65;
        cam.targetZoom = 0.95;
        cam.targetOffsetX = 0;
        cam.targetOffsetY = 0;
        setFocusedPlanetId('sun');
        setSelectedPlanet(SUN_DATA);
        if (soundEnabled) cosmicSynth.triggerChime(220, 'triangle');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedPlanetId, soundEnabled]);

  // Handle Drag-to-Rotate mouse action
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDragging.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging.current) {
      // Orbit hovering checklist
      detectPlanetHover(e.clientX, e.clientY);
      return;
    }
    const deltaX = e.clientX - lastMousePos.current.x;
    const deltaY = e.clientY - lastMousePos.current.y;
    lastMousePos.current = { x: e.clientX, y: e.clientY };

    const cam = cameraRef.current;
    cam.targetYaw += deltaX * 0.007;
    // Limit vertical pitch to avoid flipping upside down
    cam.targetPitch = Math.max(-0.4, Math.min(Math.PI / 2 - 0.05, cam.targetPitch + deltaY * 0.007));
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  // Scroll detection to navigate planet by planet
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    // If user scrolls heavily, trigger smooth transition travel of camera!
    if (Math.abs(e.deltaY) > 40) {
      const isScrollDown = e.deltaY > 0;
      triggerNextPlanet(isScrollDown);
    }
  };

  // Detect which planet is closest to mouse cursor for immediate focus/hover display
  const detectPlanetHover = (mouseX: number, mouseY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = mouseX - rect.left;
    const cy = mouseY - rect.top;

    // Check all recorded screen coordinates of bodies on screen
    let matchedId: string | null = null;
    let minDistance = 25; // hover sensitivity pixel radius

    Object.entries(planetOnScreenPositions.current).forEach(([id, val]) => {
      const pos = val as { x: number; y: number; s: number; z: number };
      const dist = Math.hypot(pos.x - cx, pos.y - cy);
      if (dist < minDistance) {
        minDistance = dist;
        matchedId = id;
      }
    });

    if (matchedId) {
      const target = [SUN_DATA, ...PLANETS].find(p => p.id === matchedId);
      if (target && target.id !== selectedPlanet.id) {
        // Trigger soft spatial sound tick
        if (soundEnabled) {
          cosmicSynth.triggerChime(600, 'sine');
        }
        setSelectedPlanet(target);
      }
    }
  };

  // Main canvas rendering animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const render = () => {
      // 1. CLEAR FRAME & RESIZE SAFEGUARD
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Deep space background gradient
      ctx.fillStyle = '#010103';
      ctx.fillRect(0, 0, width, height);

      // 2. STAGE BACKGROUND NEBULA GRAPHICS
      const imgNebula = loadedImages['bg'];
      if (imgNebula) {
        ctx.save();
        ctx.globalAlpha = 0.35 + Math.sin(Date.now() * 0.0005) * 0.05; // soft breathing visual
        ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(imgNebula, 0, 0, width, height);
        ctx.restore();
      } else {
        // Fallback breathing geometric nebula glow
        const radialNebula = ctx.createRadialGradient(width/2, height/2, 50, width/2, height/2, width * 0.7);
        radialNebula.addColorStop(0, '#0c071a');
        radialNebula.addColorStop(0.5, '#05040e');
        radialNebula.addColorStop(1, '#010103');
        ctx.fillStyle = radialNebula;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. INTERPOLATIONS: Smooth Camera Transitions in Real-time
      const cam = cameraRef.current;
      cam.yaw += (cam.targetYaw - cam.yaw) * 0.08;
      cam.pitch += (cam.targetPitch - cam.pitch) * 0.08;
      cam.zoom += (cam.targetZoom - cam.zoom) * 0.08;
      cam.offsetX += (cam.targetOffsetX - cam.offsetX) * 0.08;
      cam.offsetY += (cam.targetOffsetY - cam.offsetY) * 0.08;

      // Draw custom speed audio filter
      cosmicSynth.updateSpeedFilter(orbitSpeed);

      // Calculate localized physical center
      let cx = width / 2 + cam.offsetX;
      let cy = height / 2 + cam.offsetY;

      // 4. ANIMATE ORBITS IN REAL-TIME
      // Increment astronomical orbit angles by physical speeds
      const orbitsDelta = 0.001 * orbitSpeed;
      PLANETS.forEach(planet => {
        // Real translation speed formula scaled: 365 days base
        const speed = (365.25 / planet.orbitalPeriod) * orbitsDelta;
        orbitalAnglesRef.current[planet.id] += speed;
      });

      // 5. RENDER STARDUST BACKGROUND FIELD (3D perspective point rendering)
      if (showDust) {
        ctx.save();
        spaceDust.forEach(dust => {
          // Project dust particle relative coordinates
          // Apply 3D math projection
          // Let yaw rotate x and z
          const cosY = Math.cos(cam.yaw);
          const sinY = Math.sin(cam.yaw);
          const cosP = Math.cos(cam.pitch);
          const sinP = Math.sin(cam.pitch);

          const rotX = dust.x * cosY - dust.z * sinY;
          const z1 = dust.x * sinY + dust.z * cosY;
          const rotY = dust.y * cosP - z1 * sinP;
          const rotZ = dust.y * sinP + z1 * cosP;

          const baseDistance = 1500;
          const scale = baseDistance / (baseDistance + rotZ) * cam.zoom;
          
          if (scale > 0) {
            const screenX = cx + rotX * scale;
            const screenY = cy + rotY * scale;

            if (screenX >= 0 && screenX < width && screenY >= 0 && screenY < height) {
              const b = dust.brightness * (1.0 - rotZ / 4000); // depth fades
              ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, Math.min(b, 1))})`;
              ctx.beginPath();
              ctx.arc(screenX, screenY, dust.size * scale, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        });
        ctx.restore();
      }

      // 6. BUILD CELESTIAL DRAW LIST (Z-Sort Painter's algorithm for flawless overlaps)
      interface SpaceObject {
        id: string;
        type: 'sun' | 'planet' | 'rings' | 'moon' | 'hover_line' | 'asteroid';
        x: number;
        y: number;
        z: number;
        screenX?: number;
        screenY?: number;
        drawnSize?: number;
        rawPlanet?: PlanetData;
        depthZ: number; // sort weight
      }

      const drawList: SpaceObject[] = [];

      // Add Sun
      drawList.push({
        id: 'sun',
        type: 'sun',
        x: 0,
        y: 0,
        z: 0,
        depthZ: 0 // centered
      });

      // Calculate planets coordinates in 3D
      PLANETS.forEach(planet => {
        const theta = orbitalAnglesRef.current[planet.id];
        // Calculate coordinate X, Y, Z for current astronomical angle
        const planetX = planet.distanceToSun * Math.cos(theta);
        const planetY = 0; // flat plane
        const planetZ = planet.distanceToSun * Math.sin(theta);

        drawList.push({
          id: planet.id,
          type: 'planet',
          x: planetX,
          y: planetY,
          z: planetZ,
          rawPlanet: planet,
          depthZ: 0 // populated below
        });

        // Add rings behind planets if present
        if (planet.rings) {
          drawList.push({
            id: `${planet.id}_rings`,
            type: 'rings',
            x: planetX,
            y: planetY,
            z: planetZ,
            rawPlanet: planet,
            depthZ: 0
          });
        }
      });

      // Add asteroid particles
      asteroids.forEach((ast, idx) => {
        // Update asteroid angle
        ast.angle += ast.speed * orbitSpeed;
        const ax = ast.distance * Math.cos(ast.angle);
        const ay = ast.zOffset;
        const az = ast.distance * Math.sin(ast.angle);

        drawList.push({
          id: `ast_${idx}`,
          type: 'asteroid',
          x: ax,
          y: ay,
          z: az,
          depthZ: 0
        });
      });

      // Dynamic cinematic camera tracker centered on the focused index!
      // If a planet is targeted/selected, we apply soft offset vectors to bring it gracefully to the viewport center!
      let targetTranslateX = 0;
      let targetTranslateY = 0;

      if (focusedPlanetId !== 'sun' && focusedPlanetId !== 'system') {
        const focusData = PLANETS.find(p => p.id === focusedPlanetId);
        if (focusData) {
          const theta = orbitalAnglesRef.current[focusData.id];
          const px = focusData.distanceToSun * Math.cos(theta);
          const pz = focusData.distanceToSun * Math.sin(theta);

          // Apply rotation math to target position
          const cosY = Math.cos(cam.yaw);
          const sinY = Math.sin(cam.yaw);
          const cosP = Math.cos(cam.pitch);
          const sinP = Math.sin(cam.pitch);

          const rotX = px * cosY - pz * sinY;
          const z1 = px * sinY + pz * cosY;
          const rotY = 0 * cosP - z1 * sinP;

          // Camera smoothly slides to offset the planet directly in the center helper
          targetTranslateX = -rotX * cam.zoom;
          targetTranslateY = -rotY * cam.zoom;
        }
      }

      cam.targetOffsetX = targetTranslateX;
      cam.targetOffsetY = targetTranslateY;

      // Project all celestial coordinates into actual screen positions
      const cosY = Math.cos(cam.yaw);
      const sinY = Math.sin(cam.yaw);
      const cosP = Math.cos(cam.pitch);
      const sinP = Math.sin(cam.pitch);

      drawList.forEach(obj => {
        const rx1 = obj.x * cosY - obj.z * sinY;
        const rz1 = obj.x * sinY + obj.z * cosY;
        const rx = rx1;
        const ry = obj.y * cosP - rz1 * sinP;
        const rz = obj.y * sinP + rz1 * cosP;

        const focalLength = 1000;
        const perspectiveScale = focalLength / (focalLength + rz) * cam.zoom;

        obj.screenX = cx + rx * perspectiveScale;
        obj.screenY = cy + ry * perspectiveScale;
        obj.depthZ = rz; // Sort factor: higher rz is deeper, meaning drawn first!

        // Size calculation
        if (obj.type === 'sun') {
          obj.drawnSize = SUN_DATA.size * perspectiveScale;
        } else if (obj.type === 'planet' && obj.rawPlanet) {
          obj.drawnSize = obj.rawPlanet.size * perspectiveScale;
        } else if (obj.type === 'asteroid') {
          obj.drawnSize = 1.3 * perspectiveScale;
        }
      });

      // Sort components from deep space back to screen front
      drawList.sort((a, b) => b.depthZ - a.depthZ);

      // 7. DRAW UNDERLAY ORBIT LINES (Ellipses scaled with 3D perspective orientation)
      if (showOrbits) {
        ctx.save();
        PLANETS.forEach(planet => {
          const isSelected = planet.id === selectedPlanet.id;
          ctx.strokeStyle = isSelected 
            ? 'rgba(255, 255, 255, 0.45)' 
            : 'rgba(255, 255, 255, 0.08)';
          ctx.lineWidth = isSelected ? 1.8 : 0.8;
          
          ctx.beginPath();
          // Draw nested projected ellipse loop representing orbital line
          const segments = 120;
          for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const ox = planet.distanceToSun * Math.cos(angle);
            const oz = planet.distanceToSun * Math.sin(angle);

            // Project
            const rxRot = ox * cosY - oz * sinY;
            const rzRot1 = ox * sinY + oz * cosY;
            const ryRot = 0 - rzRot1 * sinP;
            const rzRot = rzRot1 * cosP;

            const baseFocal = 1000;
            const orbitScale = baseFocal / (baseFocal + rzRot) * cam.zoom;
            
            const sx = cx + rxRot * orbitScale;
            const sy = cy + ryRot * orbitScale;

            if (i === 0) {
              ctx.moveTo(sx, sy);
            } else {
              ctx.lineTo(sx, sy);
            }
          }
          ctx.stroke();

          // Render interactive orbit designation text
          if (isSelected) {
            const angle = orbitalAnglesRef.current[planet.id];
            const px = planet.distanceToSun * Math.cos(angle);
            const pz = planet.distanceToSun * Math.sin(angle);
            
            const rxRot = px * cosY - pz * sinY;
            const rzRot1 = px * sinY + pz * cosY;
            const ryRot = 0 - rzRot1 * sinP;
            const rzRot = rzRot1 * cosP;

            const baseFocal = 1000;
            const orbitScale = baseFocal / (baseFocal + rzRot) * cam.zoom;
            
            const sx = cx + rxRot * orbitScale;
            const sy = cy + ryRot * orbitScale;

            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.font = '9px monospace';
            ctx.fillText(`${planet.name.toUpperCase()} ORBIT : v=${(365.25 / planet.orbitalPeriod).toFixed(2)} AU/s`, sx + 12, sy - 8);
          }
        });
        ctx.restore();
      }

      // 8. RENDER IMMERSIVE CELESTIAL OBJECTS (Back to Front)
      drawList.forEach(obj => {
        const sx = obj.screenX ?? 0;
        const sy = obj.screenY ?? 0;
        const size = obj.drawnSize ?? 5;

        // Skip drawn objects outside reasonable bounds
        if (sx < -200 || sx > width + 200 || sy < -200 || sy > height + 200) return;

        // 8a. ASTEROIDS
        if (obj.type === 'asteroid') {
          ctx.fillStyle = 'rgba(150, 140, 130, 0.55)';
          ctx.beginPath();
          ctx.arc(sx, sy, size, 0, Math.PI * 2);
          ctx.fill();
          return;
        }

        // 8b. SUN (Fiery layers and lens flare)
        if (obj.type === 'sun') {
          ctx.save();
          // Glow and Energy Corona
          const pulsingRate = 1.0 + Math.sin(Date.now() * 0.002) * 0.04;
          const finalSize = size * pulsingRate;

          // Solar background radial flare
          const outerGlow = ctx.createRadialGradient(sx, sy, finalSize * 0.2, sx, sy, finalSize * 1.8);
          outerGlow.addColorStop(0, 'rgba(255, 240, 200, 0.95)');
          outerGlow.addColorStop(0.2, 'rgba(255, 160, 50, 0.45)');
          outerGlow.addColorStop(0.5, 'rgba(240, 75, 10, 0.15)');
          outerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = outerGlow;
          ctx.beginPath();
          ctx.arc(sx, sy, finalSize * 1.9, 0, Math.PI * 2);
          ctx.fill();

          // Render solar flares (expanding spikes)
          ctx.strokeStyle = 'rgba(255, 180, 50, 0.2)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
            const startX = sx + Math.cos(angle) * (finalSize * 0.8);
            const startY = sy + Math.sin(angle) * (finalSize * 0.8);
            const endX = sx + Math.cos(angle) * (finalSize * (1.3 + Math.sin(Date.now() * 0.005 + angle) * 0.1));
            const endY = sy + Math.sin(angle) * (finalSize * (1.3 + Math.sin(Date.now() * 0.005 + angle) * 0.1));
            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, endY);
          }
          ctx.stroke();

          // Physical Sun Sphere
          const imgSun = loadedImages['sun'];
          if (isRealisticMode && imgSun) {
            ctx.beginPath();
            ctx.arc(sx, sy, finalSize, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(imgSun, sx - finalSize, sy - finalSize, finalSize * 2, finalSize * 2);
          } else {
            // Schematic vector sun gradient
            const sunGrad = ctx.createRadialGradient(sx, sy, finalSize * 0.1, sx, sy, finalSize);
            sunGrad.addColorStop(0, '#ffffff');
            sunGrad.addColorStop(0.35, '#ffea73');
            sunGrad.addColorStop(0.8, '#ff8000');
            sunGrad.addColorStop(1, '#cc3300');
            ctx.fillStyle = sunGrad;
            ctx.beginPath();
            ctx.arc(sx, sy, finalSize, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();

          // Register position for hovering actions
          planetOnScreenPositions.current['sun'] = { x: sx, y: sy, s: finalSize, z: obj.depthZ };
          return;
        }

        // 8c. RING SYSTEMS
        if (obj.type === 'rings' && obj.rawPlanet && obj.rawPlanet.rings) {
          ctx.save();
          const p = obj.rawPlanet;
          const r = p.rings;
          
          // Outer perspective ellipses
          ctx.strokeStyle = r.color;
          ctx.lineWidth = size * 0.35;
          ctx.scale(1, Math.sin(cam.pitch)); // Perspective tilt deformation
          
          ctx.beginPath();
          // Draw Saturnian golden wide ring arrays
          ctx.ellipse(sx, sy / Math.sin(cam.pitch), size * r.innerRadius, size * r.innerRadius * 1.3, 0, 0, Math.PI * 2);
          ctx.stroke();
          
          ctx.restore();
          return;
        }

        // 8d. ACTIVE PLANET SPHERES
        if (obj.type === 'planet' && obj.rawPlanet) {
          const p = obj.rawPlanet;
          ctx.save();

          const isSelected = p.id === selectedPlanet.id;

          // Planetary atmosphere outer glow
          const atmosGlow = ctx.createRadialGradient(sx, sy, size * 0.8, sx, sy, size * 1.3);
          atmosGlow.addColorStop(0, p.atmosphereColor);
          atmosGlow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = atmosGlow;
          ctx.beginPath();
          ctx.arc(sx, sy, size * 1.3, 0, Math.PI * 2);
          ctx.fill();

          // Outer orbit selection ring indicator
          if (isSelected) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 4]);
            ctx.beginPath();
            ctx.arc(sx, sy, size * 1.5 + 4, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          // Main Planet Sphere representation
          const imgPlanet = loadedImages[p.id];
          ctx.beginPath();
          ctx.arc(sx, sy, size, 0, Math.PI * 2);
          ctx.clip(); // Mask circular body

          if (isRealisticMode && imgPlanet) {
            ctx.drawImage(imgPlanet, sx - size, sy - size, size * 2, size * 2);
          } else {
            // Procedural gradient fallback
            const fallbackGrad = ctx.createRadialGradient(sx - size * 0.3, sy - size * 0.2, size * 0.1, sx, sy, size);
            fallbackGrad.addColorStop(0, '#ffffff');
            fallbackGrad.addColorStop(0.3, p.color);
            fallbackGrad.addColorStop(0.9, '#110c08');
            fallbackGrad.addColorStop(1, '#000000');
            ctx.fillStyle = fallbackGrad;
            ctx.beginPath();
            ctx.arc(sx, sy, size, 0, Math.PI * 2);
            ctx.fill();
          }

          // 9. HIGH REALISM SPHERICAL DIRECTIONAL LIGHTING MASK
          // Calculate angle relative to central Sun (0, 0, 0)
          // Light is cast directly outward from the Sun, so we draw a pitch-black crescent shadow overlay!
          // Shadow center offsets away from sx/sy opposite of sun coordinates
          const angleToSun = Math.atan2(sy - (cy), sx - (cx));
          const shadowX = Math.cos(angleToSun) * (size * 0.6);
          const shadowY = Math.sin(angleToSun) * (size * 0.6);

          const shadowGrad = ctx.createRadialGradient(
            sx + shadowX, sy + shadowY, size * 0.45, 
            sx + shadowX, sy + shadowY, size * 1.2
          );
          // High contrast shading: dark is opaque black, bright is transparent
          shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
          shadowGrad.addColorStop(0.4, 'rgba(0, 0, 0, 0.85)');
          shadowGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.15)');
          shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          
          ctx.fillStyle = shadowGrad;
          ctx.beginPath();
          ctx.arc(sx, sy, size * 1.05, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();

          // 10. DRAW ORBITING MOONS PER PLANET (If close/zoomed in)
          if (p.moons.length > 0 && cam.zoom > 1.2) {
            ctx.save();
            p.moons.forEach((name, mIdx) => {
              const moonAngle = (Date.now() * 0.001 * (1 + mIdx * 0.5)) + (mIdx * Math.PI / 3);
              const orbitRadius = size * (1.6 + mIdx * 0.25);
              const mx = sx + Math.cos(moonAngle) * orbitRadius;
              const my = sy + Math.sin(moonAngle) * orbitRadius * Math.sin(cam.pitch);

              ctx.fillStyle = '#b5bac9';
              ctx.beginPath();
              ctx.arc(mx, my, 1.5 * Math.min(1.2, cam.zoom), 0, Math.PI * 2);
              ctx.fill();

              // Draw fine lunar paths if focused
              if (isSelected) {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
                ctx.beginPath();
                ctx.ellipse(sx, sy, orbitRadius, orbitRadius * Math.sin(cam.pitch), 0, 0, Math.PI * 2);
                ctx.stroke();
              }
            });
            ctx.restore();
          }

          // Register coordinates for hover detection
          planetOnScreenPositions.current[p.id] = { x: sx, y: sy, s: size, z: obj.depthZ };

          // 11. DRAW SCIENTIFIC HUD VECTOR HUD POINTERS & TARGET SIGNS
          if (isSelected) {
            ctx.save();
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 1;
            
            // HUD Targeting square bracket edges
            const bracket = size * 1.4 + 4;
            ctx.beginPath();
            // Top-left corner
            ctx.moveTo(sx - bracket, sy - bracket + 6);
            ctx.lineTo(sx - bracket, sy - bracket);
            ctx.lineTo(sx - bracket + 6, sy - bracket);

            // Top-right corner
            ctx.moveTo(sx + bracket, sy - bracket + 6);
            ctx.lineTo(sx + bracket, sy - bracket);
            ctx.lineTo(sx + bracket - 6, sy - bracket);

            // Bottom-left corner
            ctx.moveTo(sx - bracket, sy + bracket - 6);
            ctx.lineTo(sx - bracket, sy + bracket);
            ctx.lineTo(sx - bracket + 6, sy + bracket);

            // Bottom-right corner
            ctx.moveTo(sx + bracket, sy + bracket - 6);
            ctx.lineTo(sx + bracket, sy + bracket);
            ctx.lineTo(sx + bracket - 6, sy + bracket);
            ctx.stroke();

            // Holographic label line
            ctx.strokeStyle = 'rgba(255,255,255,0.25)';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(sx + bracket, sy);
            ctx.lineTo(sx + bracket + 35, sy - 15);
            ctx.lineTo(sx + bracket + 95, sy - 15);
            ctx.stroke();

            // Diagnostic Telemetry text
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px monospace';
            ctx.fillText(`${p.name.toUpperCase()}`, sx + bracket + 38, sy - 22);
            ctx.fillStyle = '#a1a1aa';
            ctx.font = '8px monospace';
            ctx.fillText(`DIST: ${p.actualDistanceToSun}M km`, sx + bracket + 38, sy - 5);
            ctx.restore();
          }
        }
      });

      // 12. DRAW CORONA LENS FLARES (Crossing directly through Sun center if visible)
      const sunPos = planetOnScreenPositions.current['sun'];
      if (sunPos) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        
        // Lens gradient
        const flareGrad = ctx.createLinearGradient(sunPos.x - width, sunPos.y - height * 0.4, sunPos.x + width, sunPos.y + height * 0.4);
        flareGrad.addColorStop(0, 'rgba(255, 120, 50, 0)');
        flareGrad.addColorStop(0.48, 'rgba(255, 180, 100, 0.05)');
        flareGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.4)');
        flareGrad.addColorStop(0.52, 'rgba(255, 185, 100, 0.05)');
        flareGrad.addColorStop(1, 'rgba(255, 120, 50, 0)');
        
        ctx.fillStyle = flareGrad;
        ctx.beginPath();
        // Thin glowing lens-strip
        ctx.ellipse(sunPos.x, sunPos.y, width * 1.5, 4, Math.PI / 8, 0, Math.PI * 2);
        ctx.fill();

        // Glowing chromatic circles along visual solar path
        const flareCircles = [
          { d: -0.3, r: 25, c: 'rgba(200, 100, 255, 0.04)' },
          { d: -0.15, r: 12, c: 'rgba(100, 255, 250, 0.05)' },
          { d: 0.1, r: 8, c: 'rgba(255, 200, 100, 0.06)' },
          { d: 0.35, r: 40, c: 'rgba(255, 100, 120, 0.03)' },
          { d: 0.5, r: 15, c: 'rgba(50, 200, 255, 0.05)' },
          { d: 0.8, r: 50, c: 'rgba(200, 50, 255, 0.02)' }
        ];

        flareCircles.forEach(circle => {
          const fx = sunPos.x + (width/2 - sunPos.x) * circle.d;
          const fy = sunPos.y + (height/2 - sunPos.y) * circle.d;

          const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, circle.r);
          fg.addColorStop(0, circle.c);
          fg.addColorStop(0.8, circle.c);
          fg.addColorStop(1, 'rgba(0,0,0,0)');
          
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(fx, fy, circle.r, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [loadedImages, orbitSpeed, showOrbits, isRealisticMode, showDust, selectedPlanet]);

  return (
    <div id="solar_system_interface" className="relative w-screen h-screen bg-[#010103] text-zinc-100 overflow-hidden font-sans select-none antialiased">
      
      {/* 1. LOADING OVERLAY */}
      {loadingProgress < 100 && (
        <div id="cosmos_preloader" className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#010103] bg-gradient-to-b from-[#010103] via-[#05040f] to-[#010103] transition-opacity duration-1000">
          <div className="relative flex flex-col items-center">
            {/* Pulsing solar eclipse flare */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 animate-pulse blur-md opacity-75"></div>
            <div className="absolute w-20 h-20 rounded-full bg-[#010103] top-2 flex items-center justify-center border border-zinc-800">
              <span className="text-xl font-bold font-mono text-amber-500">{loadingProgress}%</span>
            </div>
            
            <h1 className="mt-8 text-lg font-mono tracking-[0.25em] text-white font-semibold">SISTEMA SOLAR</h1>
            <p className="mt-2 text-xs text-zinc-500 tracking-[0.1em] font-mono text-center max-w-[280px]">
              Carregando dados astronômicos de alta fidelidade...
            </p>

            <div className="w-48 h-1 bg-zinc-900 rounded-full mt-6 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 transition-all duration-300" 
                style={{ width: `${loadingProgress}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MAIN 3D SIMULATION STAGE */}
      <canvas
        id="celestial_canvas"
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing block"
      />

      {/* 3. SCIENTIFIC HUD VECTOR OVERLAY (Grid overlay for galactic aesthetic) */}
      <div className="absolute inset-y-12 inset-x-12 pointer-events-none border border-zinc-500/10 rounded-2xl flex items-center justify-center">
        {/* Reticles */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-zinc-500/25"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-zinc-500/25"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-zinc-500/25"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-zinc-500/25"></div>
      </div>

      {/* 4. UPPER DEEP-SPACE LOGO HUD & AUDIO CONTROLS */}
      <header className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-20 bg-gradient-to-b from-[#010103]/80 via-[#010103]/40 to-transparent backdrop-blur-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg border border-white/10 animate-spin-slow">
            <OrbitIcon className="w-5 h-5 text-[#010103]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold tracking-[0.2em] uppercase text-white font-mono">SISTEMA SOLAR</h1>
              <span className="px-1.5 py-0.5 text-[8px] tracking-wider bg-orange-500/20 text-orange-400 border border-orange-500/35 rounded font-mono font-bold animate-pulse">
                REALISTA 3D
              </span>
            </div>
            <p className="text-[10px] text-zinc-500 tracking-wider font-mono">
              PREVISÃO DE PERSPECTIVA OBLÍQUA V1.2
            </p>
          </div>
        </div>

        {/* Global Control Dashboard */}
        <div className="flex items-center gap-3 pointer-events-auto">
          {/* Quick Sound synth engine trigger */}
          <button
            id="sound_toggle_btn"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`flex items-center gap-2 px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-wider rounded-lg transition-all duration-300 pointer-events-auto border ${
              soundEnabled 
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-400 hover:bg-amber-500/25' 
                : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:bg-zinc-800/80'
            }`}
            title="Procedural sound synthesis utilizing Web Audio API"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 animate-pulse" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>SINTETIZADOR DE COLO</span>
          </button>

          {/* Realistic Render Switch */}
          <button
            id="render_mode_btn"
            onClick={() => setIsRealisticMode(!isRealisticMode)}
            className="flex items-center gap-2 px-3.5 py-2 font-mono text-[11px] tracking-wider rounded-lg border border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:bg-zinc-800 transition-all pointer-events-auto"
          >
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            <span>{isRealisticMode ? 'FOTO-REALISTA' : 'ESQUEMÁTICO'}</span>
          </button>

          {/* Quick Help Toggler */}
          <button
            id="help_toggle_btn"
            onClick={() => setShowHelp(!showHelp)}
            className={`p-2 rounded-lg border transition-all duration-300 ${
              showHelp ? 'border-zinc-700 bg-zinc-800 text-white' : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:bg-zinc-800'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 5. HELPER INSTRUMENTS POP-UP (Left bottom drawer) */}
      {showHelp && (
        <div id="flight_manual_drawer" className="absolute top-24 left-6 w-72 bg-zinc-950/90 border border-zinc-800/80 rounded-xl p-4 shadow-2xl backdrop-blur-md z-20 pointer-events-auto transition-all">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-xs font-bold tracking-widest text-[#ffaa44] font-mono flex items-center gap-1.5 uppercase">
              <CompassIcon className="w-3.5 h-3.5" />
              Manual de Voo
            </h3>
            <button 
              onClick={() => setShowHelp(false)} 
              className="text-[10px] text-zinc-500 hover:text-white uppercase font-mono"
            >
              [ocultar]
            </button>
          </div>
          <div className="space-y-2 text-xs text-zinc-300 font-mono">
            <div className="flex gap-2.5 items-start">
              <span className="w-4 h-4 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[10px] shrink-0">1</span>
              <p>Arrastar o mouse rotaciona o espaço solar (Y&nbsp;e&nbsp;X).</p>
            </div>
            <div className="flex gap-2.5 items-start">
              <span className="w-4 h-4 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[10px] shrink-0">2</span>
              <p>Roda do mouse&nbsp;/ Scroll viaja instantaneamente de órbita em órbita.</p>
            </div>
            <div className="flex gap-2.5 items-start">
              <span className="w-4 h-4 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[10px] shrink-0">3</span>
              <p>Clique em qualquer planeta no mapa para travar a câmera nele.</p>
            </div>
            <div className="flex gap-2.5 items-start">
              <span className="w-4 h-4 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[10px] shrink-0">4</span>
              <p>Use as teclas <kbd className="px-1 py-0.5 bg-zinc-800 border border-zinc-700 text-[10px] rounded">←</kbd>&nbsp;<kbd className="px-1 py-0.5 bg-zinc-800 border border-zinc-700 text-[10px] rounded">→</kbd> para navegar e <kbd className="px-1 py-0.5 bg-zinc-800 border border-zinc-700 text-[10px] rounded">R</kbd> para resetar.</p>
            </div>
          </div>
        </div>
      )}

      {/* 6. LEFT DIAGNOSTICS & FLIGHT telemetry CONTROL HUB */}
      <div className="absolute bottom-6 left-6 w-80 flex flex-col gap-4 z-20 pointer-events-auto">
        
        {/* Orbital Mechanics Control Card */}
        <div id="telemetry_card" className="bg-zinc-950/85 border border-zinc-800/80 shadow-xl rounded-xl p-4 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-zinc-800/60 pb-2 mb-3">
            <span className="text-xs font-bold font-mono tracking-widest text-[#44aeff] flex items-center gap-1.5 uppercase">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              Mecânica Celeste
            </span>
            <span className="text-[10px] font-mono text-zinc-500">
              TIME.SYS: AUTO
            </span>
          </div>

          <div className="space-y-4 font-mono text-xs">
            {/* Speed selection */}
            <div>
              <div className="flex justify-between text-[11px] text-zinc-400 mb-1.5">
                <span>FLUXO DE TEMPO ORBITAL</span>
                <span className="text-cyan-400 font-bold">{orbitSpeed === 0 ? 'PAUSADO' : `${orbitSpeed}x`}</span>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {[0, 1, 10, 45].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => setOrbitSpeed(speed)}
                    className={`py-1 text-[10px] rounded font-bold border transition-all ${
                      orbitSpeed === speed 
                        ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-sm' 
                        : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800'
                    }`}
                  >
                    {speed === 0 ? 'Pausa' : speed === 1 ? '1x (Normal)' : `${speed}x`}
                  </button>
                ))}
              </div>
            </div>

            {/* Orbit paths togglers */}
            <div className="flex justify-between items-center pt-1">
              <span className="text-[11px] text-zinc-400 uppercase">Linhas de Órbita</span>
              <button
                onClick={() => setShowOrbits(!showOrbits)}
                className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                  showOrbits ? 'bg-cyan-500/20 border border-cyan-500/50' : 'bg-zinc-900 border border-zinc-800'
                }`}
              >
                <div className={`w-3.5 h-3.5 rounded-full transition-transform duration-300 ${
                  showOrbits ? 'bg-cyan-400 translate-x-6' : 'bg-zinc-500'
                }`} />
              </button>
            </div>

            {/* Starfield togglers */}
            <div className="flex justify-between items-center">
              <span className="text-[11px] text-zinc-400 uppercase">Poeira de Estrelas</span>
              <button
                onClick={() => setShowDust(!showDust)}
                className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                  showDust ? 'bg-cyan-500/20 border border-cyan-500/50' : 'bg-zinc-900 border border-zinc-800'
                }`}
              >
                <div className={`w-3.5 h-3.5 rounded-full transition-transform duration-300 ${
                  showDust ? 'bg-cyan-400 translate-x-6' : 'bg-zinc-500'
                }`} />
              </button>
            </div>

            {/* Live Camera State logs (Calculated on camera state rotations) */}
            <div className="border-t border-zinc-800/60 pt-3 space-y-1.5 text-[10px] text-zinc-400">
              <div className="flex justify-between">
                <span>GRAU HORIZONTAL (YAW)</span>
                <span>{(cameraRef.current.yaw * (180 / Math.PI)).toFixed(1)}°</span>
              </div>
              <div className="flex justify-between">
                <span>TILT VERTICAL (PITCH)</span>
                <span>{(cameraRef.current.pitch * (180 / Math.PI)).toFixed(1)}°</span>
              </div>
              <div className="flex justify-between">
                <span>RELAÇÃO ZOOM SPACIAL</span>
                <span>{cameraRef.current.zoom.toFixed(2)}x</span>
              </div>
            </div>
          </div>
        </div>

        {/* Space Mission cockpit console logs */}
        <div className="bg-zinc-950/85 border border-zinc-800/80 rounded-xl p-3 backdrop-blur-md hidden md:block">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-zinc-500 border-b border-zinc-900 pb-1.5 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            DIAGNÓSTICO DA NAVE DE CORRIDA
          </div>
          <div className="text-[9px] font-mono text-emerald-400/80 space-y-1 h-16 overflow-y-auto scrolling-thin">
            <div>&gt; ÓRBITA ENGAJADA COM SUCESSO.</div>
            <div>&gt; TRAJETÓRIA CAMERA: ROT {selectedPlanet.name.toUpperCase()} ACCEP.</div>
            {soundEnabled && <div>&gt; CORONA ACOUSTIC FEED: {selectedPlanet.synthNote}Hz ACTIVE.</div>}
            <div>&gt; SOLAR ENERGY PRESSURE: 1.34e-4 N/m²</div>
          </div>
        </div>
      </div>

      {/* 7. RIGHT DETAIL DISPLAY SIDEBAR: HOLOGRAM DATA MODULE */}
      <section 
        id="hologram_detail_panel" 
        className={`absolute top-20 right-6 w-96 max-h-[calc(100vh-140px)] bg-zinc-950/90 border border-zinc-800/90 rounded-2xl p-5 shadow-2xl backdrop-blur-lg z-20 flex flex-col pointer-events-auto transition-all overflow-y-auto scrolling-thin shadow-orange-500/5 ${
          hudMaximized ? 'opacity-100' : 'opacity-20 translate-x-8 hover:opacity-100'
        }`}
      >
        {/* Planet title indicator header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: selectedPlanet.color, boxShadow: `0 0 10px ${selectedPlanet.glowColor}` }}></div>
            <div>
              <span className="text-[10px] font-mono tracking-widest text-[#ffaa44] uppercase font-bold">
                {selectedPlanet.type === 'star' ? 'Estrela Principal' : 'Mundo Planetário'}
              </span>
              <h2 className="text-xl font-bold tracking-wider font-mono text-white select-text">
                {selectedPlanet.name.toUpperCase()}
              </h2>
            </div>
          </div>
          <button 
            onClick={() => setHudMaximized(!hudMaximized)}
            className="p-1 px-2 rounded bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs text-zinc-400 font-mono transition-all uppercase"
          >
            {hudMaximized ? 'Minimizar' : 'Maximizar'}
          </button>
        </div>

        {hudMaximized && (
          <div className="space-y-5 flex-1 pr-1">
            
            {/* Quick description text */}
            <p className="text-xs text-zinc-300 leading-relaxed font-mono select-text italic border-l-2 border-zinc-700 pl-3">
              "{selectedPlanet.shortDescription}"
            </p>

            {/* Quick telemetry parameters (Mass, Gravity, Day length, Moons count) */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-lg p-2.5 text-center font-mono">
                <div className="text-[8px] text-zinc-500 uppercase tracking-wider">Massa Estimada</div>
                <div className="text-xs text-white font-bold select-text mt-0.5">{selectedPlanet.mass}</div>
              </div>
              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-lg p-2.5 text-center font-mono">
                <div className="text-[8px] text-zinc-500 uppercase tracking-wider">Gravidade Superfície</div>
                <div className="text-xs text-white font-bold select-text mt-0.5">{selectedPlanet.gravity} m/s²</div>
              </div>
              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-lg p-2.5 text-center font-mono">
                <div className="text-[8px] text-zinc-500 uppercase tracking-wider">Período Orbital</div>
                <div className="text-xs text-white font-bold select-text mt-0.5">
                  {selectedPlanet.orbitalPeriod === 1 && selectedPlanet.id === 'sun' ? 'Imóvel' : `${selectedPlanet.orbitalPeriod} dias`}
                </div>
              </div>
              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-lg p-2.5 text-center font-mono">
                <div className="text-[8px] text-zinc-500 uppercase tracking-wider">Duração do Dia</div>
                <div className="text-xs text-white font-bold select-text mt-0.5">{selectedPlanet.dayLength} horas</div>
              </div>
            </div>

            {/* Thermic diagnostics dial gauge */}
            <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-3 font-mono">
              <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold mb-2">DIAGNÓSTICO SECTOR SOLAR TÉRMICO</div>
              
              <div className="flex justify-between items-end text-xs mb-1">
                <span className="text-[10px] text-zinc-500">
                  Min: <span className="text-blue-400">{(selectedPlanet.temperature.min) ?? 'N/A'}°C</span>
                </span>
                <span className="text-amber-500 font-bold text-sm">{(selectedPlanet.temperature.mean)}°C</span>
                <span className="text-[10px] text-zinc-500">
                  Max: <span className="text-red-400">{(selectedPlanet.temperature.max) ?? 'N/A'}°C</span>
                </span>
              </div>
              
              {/* Dial gauge filler bar visual bar */}
              <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden flex">
                <div className="h-full bg-blue-500" style={{ width: '30%' }}></div>
                <div className="h-full bg-gradient-to-r from-blue-500 via-amber-500 to-red-500" style={{ width: '40%' }}></div>
                <div className="h-full bg-red-600" style={{ width: '30%' }}></div>
              </div>
            </div>

            {/* Atmosphere Gas Compositions Chart displays */}
            <div>
              <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono font-bold mb-2.5 flex items-center gap-1">
                <Database className="w-3.5 h-3.5 text-sky-400" />
                Composição Atmosférica
              </div>
              <div className="space-y-1.5 font-mono text-xs">
                {selectedPlanet.composition.map((g, idx) => (
                  <div key={g.gas}>
                    <div className="flex justify-between text-[10px] text-zinc-300 mb-0.5">
                      <span>{g.gas}</span>
                      <span className="text-[#a8a29e] font-bold">{g.percentage}%</span>
                    </div>
                    <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full" 
                        style={{ 
                          width: `${g.percentage}%`,
                          backgroundColor: idx === 0 ? selectedPlanet.color : idx === 1 ? '#e11d48' : '#38bdf8'
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Moons pills lists */}
            {selectedPlanet.moons.length > 0 && (
              <div>
                <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono font-bold mb-2">
                  Satélites Orbitando ({selectedPlanet.moons.length})
                </div>
                <div className="flex flex-wrap gap-1">
                  {selectedPlanet.moons.map(moon => (
                    <span 
                      key={moon} 
                      className="px-2 py-0.5 text-[9px] font-mono bg-zinc-900/80 border border-zinc-800 rounded text-zinc-300 select-all"
                    >
                      🌘 {moon}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Full descriptive text history log */}
            <div>
              <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono font-bold mb-1.5">
                Enciclopédia Planetária
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed select-text font-mono text-justify bg-zinc-950 p-2.5 rounded border border-zinc-900">
                {selectedPlanet.description}
              </p>
            </div>

            {/* Space explorations list timeline */}
            {selectedPlanet.exploration && (
              <div>
                <div className="text-[10px] text-zinc-400 tracking-widest font-mono font-bold mb-2 uppercase flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  Marco Científico e Explorações
                </div>
                <div className="space-y-2.5 pl-2 font-mono">
                  {selectedPlanet.exploration.map((exp, expIdx) => (
                    <div key={expIdx} className="relative pl-4 border-l border-zinc-800">
                      {/* Circle node marker */}
                      <span className="absolute -left-[4px] top-1 w-2.5 h-2.5 rounded-full bg-zinc-900 border border-orange-500 flex items-center justify-center">
                        <span className="w-1 h-1 bg-orange-400 rounded-full"></span>
                      </span>
                      <p className="text-[11px] text-zinc-300 leading-relaxed font-mono select-text">
                        {exp}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 8. CENTER TIMEPATH CONTROL SIGHT (HUD central sight target overlay) */}
      <div className="absolute top-[50%] left-[50%] -translate-x-[50%] -translate-y-[50%] pointer-events-none text-zinc-600/35 flex flex-col items-center justify-center">
        <div className="w-56 h-56 rounded-full border border-dashed border-zinc-600/10 flex items-center justify-center animate-spin-slow">
          <div className="w-48 h-48 rounded-full border border-dotted border-zinc-600/15"></div>
        </div>
        <div className="absolute w-8 h-8 flex items-center justify-center">
          <ChevronRight className="w-4 h-4 rotate-45 text-zinc-500/30 translate-x-4 -translate-y-4" />
          <ChevronRight className="w-4 h-4 rotate-135 text-zinc-500/30 -translate-x-4 -translate-y-4" />
          <ChevronRight className="w-4 h-4 rotate-225 text-zinc-500/30 -translate-x-4 translate-y-4" />
          <ChevronRight className="w-4 h-4 rotate-315 text-zinc-500/30 translate-x-4 translate-y-4" />
        </div>
      </div>

      {/* 9. BOTTOM CAROUSEL TIMELINE SELECTION BAR */}
      <footer className="absolute bottom-0 left-0 right-0 p-4 z-20 bg-gradient-to-t from-[#010103]/90 via-[#010103]/65 to-transparent backdrop-blur-xs flex flex-col items-center gap-2">
        
        {/* Orbital Timeline Map */}
        <div className="flex items-center gap-1 scrollbar-none w-full max-w-4xl justify-between overflow-x-auto h-20 pointer-events-auto bg-zinc-950/70 border border-zinc-900/60 p-1.5 rounded-xl backdrop-blur-sm">
          
          {/* Base Sun Option */}
          <button
            onClick={() => handleSelectPlanet(SUN_DATA)}
            className={`flex flex-col items-center justify-center p-2 rounded-lg pointer-events-auto transition-all cursor-pointer select-none outline-none ${
              focusedPlanetId === 'sun'
                ? 'bg-amber-500/15 border border-amber-500 text-amber-300 font-bold scale-105'
                : 'bg-transparent border border-transparent text-zinc-400 hover:text-amber-400'
            }`}
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-r from-yellow-400 to-amber-600 shadow-md flex items-center justify-center font-bold text-[9px] text-zinc-950">
              SOL
            </div>
            <span className="text-[9px] font-mono mt-1 font-bold">SOL</span>
          </button>

          {/* Division lines with dots representing outer rocky orbits */}
          <div className="w-[1.5px] h-6 bg-zinc-800 shrink-0"></div>

          {/* Individual planet selectors with custom inline colors and sizes */}
          {PLANETS.map(planet => {
            const isFocused = focusedPlanetId === planet.id;
            return (
              <button
                key={planet.id}
                onClick={() => handleSelectPlanet(planet)}
                className={`flex-1 flex flex-col items-center justify-center py-1.5 rounded-lg border transition-all cursor-pointer min-w-[62px] ${
                  isFocused
                    ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300 font-bold scale-105 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                    : 'bg-zinc-900/30 border-transparent text-zinc-500 hover:text-white hover:bg-zinc-800/40 hover:border-zinc-800'
                }`}
              >
                {/* Visual miniature helper */}
                <div 
                  className="w-4 h-4 rounded-full transition-shadow duration-300 shadow-inner"
                  style={{ 
                    backgroundColor: planet.color, 
                    boxShadow: isFocused ? `0 0 10px ${planet.glowColor}` : 'none' 
                  }}
                />
                <span className="text-[9px] font-mono mt-1 tracking-tight">{planet.name}</span>
              </button>
            );
          })}
        </div>
        
        {/* Navigation bottom metrics readouts */}
        <div className="text-[9.5px] text-zinc-500 font-mono tracking-[0.2em] uppercase max-w-2xl text-center select-none hidden md:block">
          USE SCROLL DO MOUSE EM QUALQUER LUGAR PARA VIAJAR • {PLANETS.length} CORPOS CELESTES EM ÓRBITA • COMPOSIÇÕES HOLOGRÁFICAS DISPONÍVEIS
        </div>
      </footer>
    </div>
  );
}
