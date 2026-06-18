import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import Experience from '../Experience.js';

export default class Reflections {
  constructor() {
    this.experience = new Experience();
    this.scene = this.experience.scene;
    this.sizes = this.experience.sizes;
    this.performance = this.experience.performance;

    this.reflectorSize = 20;

    this.setFloor();

    this.performance.on('tierChange', (tier) => {
      this.handleTierChange(tier);
    });
  }

  setFloor() {
    const geometry = new THREE.PlaneGeometry(this.reflectorSize, this.reflectorSize);

    // Always add the base dark grid floor
    const gridCanvas = document.createElement('canvas');
    gridCanvas.width = 512;
    gridCanvas.height = 512;
    const ctx = gridCanvas.getContext('2d');
    ctx.fillStyle = '#06050b';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#ff005522';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    // Accent corner dots
    ctx.fillStyle = '#00ffcc33';
    for (let x = 0; x <= 512; x += 32) {
      for (let y = 0; y <= 512; y += 32) {
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }

    const gridTexture = new THREE.CanvasTexture(gridCanvas);
    gridTexture.wrapS = THREE.RepeatWrapping;
    gridTexture.wrapT = THREE.RepeatWrapping;
    gridTexture.repeat.set(8, 8);

    this.gridFloor = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        map: gridTexture,
        color: 0x888888
      })
    );
    this.gridFloor.rotation.x = -Math.PI / 2;
    this.gridFloor.position.y = 0.001;
    this.scene.add(this.gridFloor);

    // Add reflector on High/Medium tier
    if (this.performance.tier > 0) {
      this.initReflector();
    }
  }

  initReflector() {
    const w = Math.round(this.sizes.width * 0.5);
    const h = Math.round(this.sizes.height * 0.5);
    const geo = new THREE.PlaneGeometry(this.reflectorSize, this.reflectorSize);

    try {
      this.reflector = new Reflector(geo, {
        clipBias: 0.003,
        textureWidth: w,
        textureHeight: h,
        color: 0x444444
      });
      this.reflector.rotation.x = -Math.PI / 2;
      this.reflector.position.y = 0.0;
      this.scene.add(this.reflector);
    } catch (e) {
      console.warn('[Reflections] Reflector init failed:', e);
      this.reflector = null;
    }
  }

  handleTierChange(tier) {
    if (tier === 0 && this.reflector) {
      this.scene.remove(this.reflector);
      this.reflector = null;
    } else if (tier > 0 && !this.reflector) {
      this.initReflector();
    }
  }

  update() {
    // Reflector updates itself via onBeforeRender
  }
}
