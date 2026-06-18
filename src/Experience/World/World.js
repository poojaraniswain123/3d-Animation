import * as THREE from 'three';
import Experience from '../Experience.js';
import Environment from './Environment.js';
import Materials from './Materials.js';
import Reflections from './Reflections.js';
import CoffeeCartScene from './CoffeeCartScene.js';

export default class World {
  constructor() {
    this.experience = new Experience();
    this.scene = this.experience.scene;
    this.resources = this.experience.resources;

    // Pre-initialize materials synchronously so CoffeeCartScene can access it
    this.materials = null;
    this.environment = null;
    this.coffeeCartScene = null;
    this.reflections = null;

    this.resources.on('ready', () => {
      this.materials = new Materials();
      this.environment = new Environment();
      this.coffeeCartScene = new CoffeeCartScene();
      this.reflections = new Reflections();
      console.log('[World] Engine populated and ready.');
    });
  }

  startAudio() {
    const music = this.resources.items.ambientMusic;
    if (!music) return;
    if (typeof music.loop === 'function') music.loop(true);
    if (typeof music.volume === 'function') music.volume(0);
    if (typeof music.play === 'function') music.play();
    if (typeof music.fade === 'function') music.fade(0, 0.3, 2000);
  }

  update() {
    if (this.environment) {
      this.environment.update();
    }
    if (this.coffeeCartScene) {
      this.coffeeCartScene.update();
    }
    if (this.reflections) {
      this.reflections.update();
    }
  }
}
