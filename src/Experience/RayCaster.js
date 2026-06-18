import * as THREE from 'three';
import Experience from './Experience.js';

export default class RayCaster {
  constructor() {
    this.experience = new Experience();
    this.scene = this.experience.scene;
    this.camera = this.experience.camera;
    this.controller = this.experience.controller;

    // Raycaster variables
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.hoveredObject = null;

    // Register event listeners
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    window.addEventListener('click', (e) => this.onClick(e));
    window.addEventListener('touchmove', (e) => this.onTouchMove(e));
    window.addEventListener('touchend', (e) => this.onTouchEnd(e));
  }

  getInteractiveObjects() {
    // Collect interactive meshes from CoffeeCartScene
    if (this.experience.world && this.experience.world.coffeeCartScene) {
      return this.experience.world.coffeeCartScene.interactiveObjects || [];
    }
    return [];
  }

  onMouseMove(event) {
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  onTouchMove(event) {
    if (event.touches.length > 0) {
      this.mouse.x = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
    }
  }

  onClick() {
    this.clicked = true;

    // Only allow main raycasting clicks from HOME overview to avoid camera clipping issues
    if (this.controller.state !== 'HOME') return;

    const interactives = this.getInteractiveObjects();
    if (interactives.length === 0) return;

    this.raycaster.setFromCamera(this.mouse, this.camera.instance);
    const intersects = this.raycaster.intersectObjects(interactives);

    if (intersects.length > 0) {
      const hitObject = intersects[0].object;
      const section = hitObject.userData.section;
      if (section) {
        // Trigger state transition
        this.controller.changeState(section);
      }
    }
  }

  onTouchEnd(event) {
    // Simulates click on touch devices
    if (event.changedTouches.length > 0) {
      this.mouse.x = (event.changedTouches[0].clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(event.changedTouches[0].clientY / window.innerHeight) * 2 + 1;
      this.onClick();
    }
  }

  update() {
    // Only run hover checking if in HOME overview and resources are ready
    if (this.controller.state !== 'HOME') {
      document.body.style.cursor = 'default';
      // Reset clicked state at end of update tick if not consumed
      this.clicked = false;
      return;
    }

    const interactives = this.getInteractiveObjects();
    if (interactives.length === 0) return;

    this.raycaster.setFromCamera(this.mouse, this.camera.instance);
    const intersects = this.raycaster.intersectObjects(interactives);

    if (intersects.length > 0) {
      const hitObject = intersects[0].object;
      if (this.hoveredObject !== hitObject) {
        this.hoveredObject = hitObject;
        document.body.style.cursor = 'pointer';
        
        // Trigger dynamic hover visual effect (e.g. scale up or change emission color)
        if (hitObject.userData.onHoverStart) {
          hitObject.userData.onHoverStart();
        }
      }
    } else {
      if (this.hoveredObject) {
        if (this.hoveredObject.userData.onHoverEnd) {
          this.hoveredObject.userData.onHoverEnd();
        }
        this.hoveredObject = null;
        document.body.style.cursor = 'default';
      }
    }

    // Reset clicked flag at end of frame
    this.clicked = false;
  }
}
