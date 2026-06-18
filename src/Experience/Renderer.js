import * as THREE from 'three';
import { EffectComposer, RenderPass, EffectPass, SelectiveBloomEffect, BlendFunction } from 'postprocessing';
import Experience from './Experience.js';

export default class Renderer {
  constructor() {
    this.experience = new Experience();
    this.canvas = this.experience.canvas;
    this.sizes = this.experience.sizes;
    this.scene = this.experience.scene;
    this.camera = this.experience.camera;
    this.performance = this.experience.performance;

    this.composer = null;
    this.bloomEffect = null;

    this.setInstance();
    
    // Set up postprocessing when resources are ready
    this.experience.resources.on('ready', () => {
      this.setPostProcessing();
    });

    // Listen for performance tier changes
    this.performance.on('tierChange', (tier) => {
      this.handleTierChange(tier);
    });
  }

  setInstance() {
    this.instance = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: this.sizes.pixelRatio < 2, // disable heavy AA on high DPI
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
      alpha: false
    });

    this.instance.physicallyCorrectLights = true;
    this.instance.outputEncoding = THREE.sRGBEncoding;
    this.instance.toneMapping = THREE.ACESFilmicToneMapping;
    this.instance.toneMappingExposure = 1.2;
    this.instance.shadowMap.enabled = false;

    this.resize();
  }

  setPostProcessing() {
    // Skip bloom completely on low tier
    if (this.performance.tier === 0) return;

    try {
      this.composer = new EffectComposer(this.instance);
      
      const renderPass = new RenderPass(this.scene, this.camera.instance);
      this.composer.addPass(renderPass);

      // Create selective bloom effect
      this.bloomEffect = new SelectiveBloomEffect(this.scene, this.camera.instance, {
        blendFunction: BlendFunction.ADD,
        mipmapBlur: true,
        luminanceThreshold: 0.15,
        luminanceSmoothing: 0.3,
        intensity: 3.0
      });

      const effectPass = new EffectPass(this.camera.instance, this.bloomEffect);
      this.composer.addPass(effectPass);
      
      // Auto register existing glowing elements
      this.registerBloomObjects();
    } catch(e) {
      console.warn('Failed to initialize selective bloom postprocessing.', e);
      this.composer = null;
    }
  }

  addBloomSelection(object) {
    if (this.bloomEffect) {
      this.bloomEffect.selection.add(object);
    }
  }

  registerBloomObjects() {
    // Search the scene for neon meshes and add them to the bloom set
    this.scene.traverse((child) => {
      // Glow condition: basic meshes representing light bars/screens
      if (child instanceof THREE.Mesh || child instanceof THREE.Points) {
        const name = child.name || '';
        // If mesh uses neon glowing colors, add it to bloom
        if (
          name.includes('glow') ||
          child.userData.bloom ||
          (child.material && child.material.color && 
           (child.material.color.r > 0.8 || child.material.color.g > 0.8 || child.material.color.b > 0.8) && 
           child.material.isMeshBasicMaterial)
        ) {
          this.addBloomSelection(child);
        }
      }
    });
  }

  handleTierChange(tier) {
    if (tier === 0) {
      // Disable composer completely (fall back to basic renderer path)
      this.composer = null;
      this.bloomEffect = null;
    } else if (tier === 1 && !this.composer) {
      // Re-enable medium bloom
      this.setPostProcessing();
    }
  }

  resize() {
    this.instance.setSize(this.sizes.width, this.sizes.height);
    this.instance.setPixelRatio(this.sizes.pixelRatio);

    if (this.composer) {
      this.composer.setSize(this.sizes.width, this.sizes.height);
    }
  }

  update() {
    // If post-processing composer is attached, run composer, otherwise render direct scene
    if (this.composer) {
      this.composer.render();
    } else {
      this.instance.render(this.scene, this.camera.instance);
    }
  }
}
