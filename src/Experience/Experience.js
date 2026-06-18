import * as THREE from 'three';
import GUI from 'lil-gui';
import Stats from 'stats.js';
import Sizes from './Utils/Sizes.js';
import Time from './Utils/Time.js';
import Resources from './Resources.js';
import sources from './sources.js';
import Camera from './Camera.js';
import Renderer from './Renderer.js';
import World from './World/World.js';
import Controller from './Controller.js';
import RayCaster from './RayCaster.js';
import Performance from './Performance.js';

let instance = null;

export default class Experience {
  constructor(canvas) {
    if (instance) {
      return instance;
    }
    instance = this;
    window.experience = this; // debug hook

    // Options
    this.canvas = canvas;

    // Core Setup
    this.sizes = new Sizes();
    this.time = new Time();
    this.scene = new THREE.Scene();
    
    // Engine Controllers
    this.resources = new Resources(sources);
    this.performance = new Performance();
    this.camera = new Camera();
    this.renderer = new Renderer();
    this.world = new World();
    this.controller = new Controller();
    this.raycaster = new RayCaster();

    // Debug setup
    this.stats = null;
    this.debugFolder = null;
    
    // Webpack automatically replaces process.env.NODE_ENV with compile-time mode string
    if (process.env.NODE_ENV === 'development') {
      this.setDebug();
    }

    // Event hooks
    this.sizes.on('resize', () => {
      this.resize();
    });

    this.time.on('tick', () => {
      this.update();
    });
  }

  setDebug() {
    // 1. Stats FPS Monitor
    this.stats = new Stats();
    this.stats.showPanel(0); // Show FPS
    this.stats.dom.style.position = 'absolute';
    this.stats.dom.style.left = '10px';
    this.stats.dom.style.top = '10px';
    this.stats.dom.style.zIndex = '100';
    document.body.appendChild(this.stats.dom);

    // 2. GUI Settings Controller
    this.debugFolder = new GUI({ title: '⚙️ ENGINE DEBUGGER', closeFolders: true });
    this.debugFolder.domElement.style.zIndex = '100';

    this.debugFolder.add(this.performance, 'tier', { 'Tier 0: Low (No Bloom/Mirror)': 0, 'Tier 1: Med (No Mirror)': 1, 'Tier 2: High (All Effects)': 2 }).name('Quality Tier').onChange((value) => {
      this.performance.evaluateTier(this.performance.fps); // Re-run with updated tier
      this.performance.trigger('tierChange', [value]);
    });

    this.debugFolder.add(this.controller, 'state', ['HOME', 'ABOUT', 'PROJECTS', 'RESUME', 'CONTACT']).name('Goto Screen').listen().onChange((value) => {
      this.controller.changeState(value);
    });
  }

  resize() {
    this.camera.resize();
    this.renderer.resize();
  }

  update() {
    if (this.stats) this.stats.begin();

    this.performance.update();
    this.camera.update();
    this.world.update();
    this.renderer.update();
    this.raycaster.update();

    if (this.stats) this.stats.end();
  }

  destroy() {
    this.sizes.off('resize');
    this.time.off('tick');

    if (this.stats && this.stats.dom) {
      document.body.removeChild(this.stats.dom);
    }
    if (this.debugFolder) {
      this.debugFolder.destroy();
    }

    this.scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();

        for (const key in child.material) {
          const value = child.material[key];

          if (value && typeof value.dispose === 'function') {
            value.dispose();
          }
        }
      }
    });

    if (this.camera.controls) {
      this.camera.controls.dispose();
    }
    if (this.renderer.instance) {
      this.renderer.instance.dispose();
    }
    
    instance = null;
  }
}
