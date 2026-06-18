import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import Experience from './Experience.js';

export default class Camera {
  constructor() {
    this.experience = new Experience();
    this.sizes = this.experience.sizes;
    this.scene = this.experience.scene;
    this.canvas = this.experience.canvas;

    this.setInstance();
    this.setControls();
  }

  setInstance() {
    this.instance = new THREE.PerspectiveCamera(
      60,
      this.sizes.width / this.sizes.height,
      0.1,
      120
    );
    
    // Cinematic intro starting position — dramatic high overhead angle
    this.instance.position.set(18, 16, 22);
    this.scene.add(this.instance);
  }

  setControls() {
    this.controls = new OrbitControls(this.instance, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    
    // Default constraints to keep view looking cozy
    this.controls.minDistance = 3;
    this.controls.maxDistance = 25;
    this.controls.minPolarAngle = Math.PI / 6; // Don't go completely flat below ground
    this.controls.maxPolarAngle = Math.PI / 2.1; // Don't go below floor
    
    this.controls.target.set(0, 1.5, 0);
  }

  resize() {
    this.instance.aspect = this.sizes.width / this.sizes.height;
    this.instance.updateProjectionMatrix();
  }

  update() {
    if (this.controls.enabled) {
      this.controls.update();
    }
  }

  intro() {
    this.controls.enabled = false;

    // Phase 1: Slow cinematic overhead crane-down
    // Phase 2: Sweep into the standard HOME orbit position
    gsap.timeline()
      .to(this.instance.position, {
        x: 12, y: 10, z: 14,
        duration: 1.8,
        ease: 'power1.in'
      })
      .to(this.controls.target, {
        x: 0, y: 2.5, z: 0,
        duration: 1.8,
        ease: 'power1.in'
      }, 0)
      .to(this.instance.position, {
        x: 7, y: 4.5, z: 7,
        duration: 2.0,
        ease: 'power3.out'
      })
      .to(this.controls.target, {
        x: 0, y: 1.2, z: 0,
        duration: 2.0,
        ease: 'power3.out'
      }, '-=2.0')
      .eventCallback('onComplete', () => {
        this.controls.enabled = true;
        this.controls.minDistance = 3;
        this.controls.maxDistance = 15;
        this.controls.minPolarAngle = Math.PI / 6;
        this.controls.maxPolarAngle = Math.PI / 2.05;
        this.controls.minAzimuthAngle = -Infinity;
        this.controls.maxAzimuthAngle = Infinity;
      });
  }

  transitionTo(position, target, constraints = {}) {
    // Disable controls
    this.controls.enabled = false;

    const duration = 2.0;
    const ease = 'power3.inOut';

    gsap.killTweensOf(this.instance.position);
    gsap.killTweensOf(this.controls.target);

    gsap.to(this.instance.position, {
      x: position.x,
      y: position.y,
      z: position.z,
      duration: duration,
      ease: ease
    });

    gsap.to(this.controls.target, {
      x: target.x,
      y: target.y,
      z: target.z,
      duration: duration,
      ease: ease,
      onComplete: () => {
        this.controls.enabled = true;
        
        // Apply view-specific constraints so user cannot orbit through walls
        this.controls.minDistance = constraints.minDistance ?? 1;
        this.controls.maxDistance = constraints.maxDistance ?? 15;
        this.controls.minPolarAngle = constraints.minPolarAngle ?? (Math.PI / 6);
        this.controls.maxPolarAngle = constraints.maxPolarAngle ?? (Math.PI / 2.05);
        
        if (constraints.minAzimuthAngle !== undefined) {
          this.controls.minAzimuthAngle = constraints.minAzimuthAngle;
          this.controls.maxAzimuthAngle = constraints.maxAzimuthAngle;
        } else {
          this.controls.minAzimuthAngle = -Infinity;
          this.controls.maxAzimuthAngle = Infinity;
        }
      }
    });
  }
}
