import * as THREE from 'three';
import EventEmitter from './Utils/EventEmitter.js';
import Experience from './Experience.js';

export default class Controller extends EventEmitter {
  constructor() {
    super();
    this.experience = new Experience();
    this.camera = this.experience.camera;

    this.state = 'HOME';

    this.states = {
      HOME: {
        position: new THREE.Vector3(7, 4.5, 7),
        target: new THREE.Vector3(0, 1.2, 0),
        constraints: {
          minDistance: 3,
          maxDistance: 15,
          minPolarAngle: Math.PI / 6,
          maxPolarAngle: Math.PI / 2.05
        }
      },
      ABOUT: {
        position: new THREE.Vector3(0.0, 1.55, 1.8),
        target: new THREE.Vector3(0.0, 1.45, 0.4),
        constraints: {
          minDistance: 1.0,
          maxDistance: 2.5,
          minPolarAngle: Math.PI / 2.3,
          maxPolarAngle: Math.PI / 1.8,
          minAzimuthAngle: -Math.PI / 8,
          maxAzimuthAngle: Math.PI / 8
        }
      },
      PROJECTS: {
        position: new THREE.Vector3(-1.8, 1.6, 1.6),
        target: new THREE.Vector3(-2.8, 1.45, 0.5),
        constraints: {
          minDistance: 1.0,
          maxDistance: 2.5,
          minPolarAngle: Math.PI / 2.3,
          maxPolarAngle: Math.PI / 1.8,
          minAzimuthAngle: -Math.PI / 3,
          maxAzimuthAngle: -Math.PI / 6
        }
      },
      RESUME: {
        position: new THREE.Vector3(0, 2.1, -1.0),
        target: new THREE.Vector3(0, 2.1, -3.0),
        constraints: {
          minDistance: 1.0,
          maxDistance: 3.0,
          minPolarAngle: Math.PI / 2.3,
          maxPolarAngle: Math.PI / 1.8,
          minAzimuthAngle: -Math.PI / 8,
          maxAzimuthAngle: Math.PI / 8
        }
      },
      CONTACT: {
        position: new THREE.Vector3(1.8, 1.6, 0.5),
        target: new THREE.Vector3(2.8, 1.55, -0.5),
        constraints: {
          minDistance: 1.0,
          maxDistance: 2.5,
          minPolarAngle: Math.PI / 2.3,
          maxPolarAngle: Math.PI / 1.8,
          minAzimuthAngle: Math.PI / 6,
          maxAzimuthAngle: Math.PI / 2.2
        }
      }
    };
  }

  changeState(newState) {
    const uppercaseState = newState.toUpperCase();
    if (!this.states[uppercaseState]) return;

    const prevState = this.state;
    this.state = uppercaseState;
    const targetData = this.states[this.state];

    this.camera.transitionTo(targetData.position, targetData.target, targetData.constraints);
    this.trigger('stateChange', [this.state, prevState]);
  }
}
