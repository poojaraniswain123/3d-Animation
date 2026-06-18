import * as THREE from 'three';
import gsap from 'gsap';
import Experience from '../Experience.js';

export default class Environment {
  constructor() {
    this.experience = new Experience();
    this.scene = this.experience.scene;
    this.time = this.experience.time;

    this.flickerLights = [];

    this.setFog();
    this.setAmbientLight();
    this.setMoonAndSky();
    this.setCityBackdrop();
    this.setNeonGlowLights();
    this.setFairyLights();
    this.setRainSystem();
    this.startFlickerAnimations();
  }

  setFog() {
    // Exponential fog for deep cyberpunk atmosphere
    this.scene.fog = new THREE.FogExp2('#0a0614', 0.055);
    this.scene.background = new THREE.Color('#03020a');
  }

  setAmbientLight() {
    this.ambientLight = new THREE.AmbientLight('#180d2e', 1.2);
    this.scene.add(this.ambientLight);
  }

  setMoonAndSky() {
    // Moon sphere with glow halo
    const moonGeo = new THREE.SphereGeometry(0.8, 16, 16);
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xd0e8ff });
    this.moon = new THREE.Mesh(moonGeo, moonMat);
    this.moon.position.set(12, 14, -18);
    this.scene.add(this.moon);

    // Moon halo glow (outer sphere, larger)
    const haloGeo = new THREE.SphereGeometry(1.4, 16, 16);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x4488ff,
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    this.moon.add(halo);

    // Directional moonlight from moon position
    this.moonLight = new THREE.DirectionalLight('#5599ff', 0.5);
    this.moonLight.position.set(12, 14, -18);
    this.scene.add(this.moonLight);

    // Star field — random points scattered in a hemisphere
    const starCount = 1200;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 45 + Math.random() * 15;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.5; // upper hemisphere only
      starPositions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi) + 5;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.08,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true
    });
    this.stars = new THREE.Points(starGeo, starMat);
    this.scene.add(this.stars);
  }

  setCityBackdrop() {
    // Dark building silhouettes far in the background
    const buildingConfigs = [
      { x: -18, z: -20, w: 4,  h: 10, d: 2 },
      { x: -13, z: -22, w: 3,  h: 15, d: 2 },
      { x: -8,  z: -21, w: 5,  h: 8,  d: 2 },
      { x:  0,  z: -24, w: 6,  h: 13, d: 2 },
      { x:  8,  z: -21, w: 4,  h: 9,  d: 2 },
      { x: 14,  z: -20, w: 3,  h: 14, d: 2 },
      { x: 19,  z: -19, w: 5,  h: 7,  d: 2 },
      { x: -23, z: -18, w: 3,  h: 11, d: 2 },
      { x:  23, z: -18, w: 4,  h: 12, d: 2 },
    ];

    const buildingMat = new THREE.MeshBasicMaterial({ color: 0x080610 });
    const windowMat   = new THREE.MeshBasicMaterial({ color: 0xffcc44, transparent: true, opacity: 0.7 });
    const accentMat   = new THREE.MeshBasicMaterial({ color: 0xff0055, transparent: true, opacity: 0.5 });

    buildingConfigs.forEach(cfg => {
      const geo = new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d);
      const mesh = new THREE.Mesh(geo, buildingMat);
      mesh.position.set(cfg.x, cfg.h / 2, cfg.z);
      this.scene.add(mesh);

      // Scattered lit windows as small yellow quads
      const winRows = Math.floor(cfg.h / 1.5);
      const winCols = Math.floor(cfg.w / 1.2);
      for (let row = 0; row < winRows; row++) {
        for (let col = 0; col < winCols; col++) {
          if (Math.random() < 0.5) { // 50% chance of being lit
            const wGeo = new THREE.PlaneGeometry(0.25, 0.35);
            const wMat = Math.random() < 0.15 ? accentMat : windowMat;
            const w = new THREE.Mesh(wGeo, wMat);
            w.position.set(
              cfg.x - cfg.w / 2 + 0.6 + col * 1.2,
              1.0 + row * 1.5,
              cfg.z + cfg.d / 2 + 0.01
            );
            this.scene.add(w);
          }
        }
      }

      // Rooftop neon accent — random color per building
      const colors = [0xff0055, 0x00ffcc, 0xff6600, 0x8800ff];
      const roofColor = colors[Math.floor(Math.random() * colors.length)];
      const roofGeo = new THREE.BoxGeometry(cfg.w + 0.2, 0.12, cfg.d + 0.2);
      const roofMat = new THREE.MeshBasicMaterial({ color: roofColor });
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.set(cfg.x, cfg.h + 0.06, cfg.z);
      this.scene.add(roof);
    });

    // Wide distant glow on horizon (colored city light pollution)
    const glowGeo = new THREE.PlaneGeometry(80, 8);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x220044,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(0, 4, -26);
    this.scene.add(glow);
  }

  setNeonGlowLights() {
    // Cart counter warm amber
    this.cartLight = new THREE.PointLight('#ff8800', 2.5, 7);
    this.cartLight.position.set(0, 1.9, 0.6);
    this.scene.add(this.cartLight);

    // Arcade machine vivid magenta
    this.arcadeLight = new THREE.PointLight('#ff0066', 3.0, 6);
    this.arcadeLight.position.set(-2.8, 1.6, 0.8);
    this.scene.add(this.arcadeLight);

    // Payphone cyan
    this.phoneLight = new THREE.PointLight('#00ffcc', 2.5, 5);
    this.phoneLight.position.set(2.8, 1.5, -0.3);
    this.scene.add(this.phoneLight);

    // Overhead sign purple wash
    this.signLight = new THREE.PointLight('#8800ff', 1.8, 8);
    this.signLight.position.set(0, 3.2, 0);
    this.scene.add(this.signLight);

    // Left fill neon blue
    this.fillLeft = new THREE.PointLight('#0044ff', 1.2, 10);
    this.fillLeft.position.set(-5, 2.5, 2);
    this.scene.add(this.fillLeft);

    // Ground puddle pink bounce light
    this.groundLight = new THREE.PointLight('#ff0055', 0.8, 6);
    this.groundLight.position.set(1, 0.1, 2);
    this.scene.add(this.groundLight);

    // Track flickering lights
    this.flickerLights = [this.arcadeLight, this.signLight];
  }

  setFairyLights() {
    // String of fairy lights hanging across the canopy
    const lightPositions = [];
    const segCount = 20;
    for (let i = 0; i <= segCount; i++) {
      const t = i / segCount;
      const x = -2.1 + t * 4.2;
      const y = 2.75 + Math.sin(t * Math.PI) * (-0.18); // slight sag
      const z = 0.85;
      lightPositions.push(x, y, z);
    }

    // Line connecting all lights
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lightPositions), 3));
    const lineMat = new THREE.LineBasicMaterial({ color: 0x443322, transparent: true, opacity: 0.6 });
    this.scene.add(new THREE.Line(lineGeo, lineMat));

    // Individual bulbs as small spheres
    const colors = [0xffcc00, 0xff4400, 0x00ffcc, 0xff0088, 0x4488ff, 0xffffff];
    for (let i = 0; i <= segCount; i++) {
      const t = i / segCount;
      const x = -2.1 + t * 4.2;
      const y = 2.75 + Math.sin(t * Math.PI) * (-0.18);
      const bulbGeo = new THREE.SphereGeometry(0.04, 6, 6);
      const color = colors[i % colors.length];
      const bulbMat = new THREE.MeshBasicMaterial({ color });
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(x, y, 0.85);
      this.scene.add(bulb);

      // Tiny point light every 4th bulb to save draw calls
      if (i % 4 === 0) {
        const pl = new THREE.PointLight(color, 0.6, 1.2);
        pl.position.set(x, y, 0.85);
        this.scene.add(pl);
      }
    }
  }

  setRainSystem() {
    // Thousands of thin rain streaks as a Points system
    const count = 3000;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count); // y velocity

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = Math.random() * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 40;
      velocities[i] = 0.06 + Math.random() * 0.08;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.userData.velocities = velocities;

    const mat = new THREE.PointsMaterial({
      color: 0x88aacc,
      size: 0.04,
      transparent: true,
      opacity: 0.35,
      sizeAttenuation: true
    });

    this.rainPoints = new THREE.Points(geo, mat);
    this.scene.add(this.rainPoints);
  }

  startFlickerAnimations() {
    // Randomly flicker the arcade and sign lights
    const flicker = (light, baseIntensity) => {
      const delay = 2 + Math.random() * 6;
      gsap.delayedCall(delay, () => {
        // Quick stutter sequence
        gsap.timeline()
          .to(light, { intensity: baseIntensity * 0.1, duration: 0.05 })
          .to(light, { intensity: baseIntensity,       duration: 0.05 })
          .to(light, { intensity: baseIntensity * 0.2, duration: 0.05 })
          .to(light, { intensity: baseIntensity,       duration: 0.1  })
          .to(light, { intensity: baseIntensity * 0.05,duration: 0.04 })
          .to(light, { intensity: baseIntensity,       duration: 0.08 })
          .eventCallback('onComplete', () => flicker(light, baseIntensity));
      });
    };

    // Slight slow breathing pulse on cart light
    gsap.to(this.cartLight, {
      intensity: 1.5,
      duration: 1.8,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    });

    // Phone light slow pulse
    gsap.to(this.phoneLight, {
      intensity: 1.2,
      duration: 2.2,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    });

    flicker(this.arcadeLight, 3.0);
    flicker(this.signLight, 1.8);
  }

  update() {
    // Animate rain falling
    if (this.rainPoints) {
      const pos = this.rainPoints.geometry.attributes.position.array;
      const vel = this.rainPoints.geometry.userData.velocities;
      const count = pos.length / 3;

      for (let i = 0; i < count; i++) {
        pos[i * 3 + 1] -= vel[i];
        // Wrap back to top when below ground
        if (pos[i * 3 + 1] < -0.5) {
          pos[i * 3 + 1] = 18;
          pos[i * 3]     = (Math.random() - 0.5) * 40;
          pos[i * 3 + 2] = (Math.random() - 0.5) * 40;
        }
      }
      this.rainPoints.geometry.attributes.position.needsUpdate = true;
    }
  }
}
