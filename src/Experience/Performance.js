import EventEmitter from './Utils/EventEmitter.js';
import Experience from './Experience.js';

export default class Performance extends EventEmitter {
  constructor() {
    super();
    this.experience = new Experience();
    this.time = this.experience.time;

    // Default Configuration
    this.tier = 2; // 0 = Low, 1 = Med, 2 = High
    this.fps = 60;
    
    // Benchmarking
    this.frames = 0;
    this.lastTime = Date.now();
    this.benchmarkDuration = 2000;
    this.benchmarking = true;
    this.measurements = [];

    // Restart benchmark once experience begins
    this.experience.resources.on('ready', () => {
      this.lastTime = Date.now();
      this.frames = 0;
    });
  }

  update() {
    if (!this.benchmarking) return;

    this.frames++;
    const currentTime = Date.now();
    const elapsed = currentTime - this.lastTime;

    // Measure FPS every 500ms
    if (elapsed >= 500) {
      const currentFps = Math.round((this.frames * 1000) / elapsed);
      this.measurements.push(currentFps);
      this.fps = currentFps;
      this.frames = 0;
      this.lastTime = currentTime;

      // Evaluate after 2 seconds (4 measurements)
      if (this.measurements.length >= 4) {
        this.benchmarking = false;
        const averageFps = this.measurements.reduce((a, b) => a + b, 0) / this.measurements.length;
        this.evaluateTier(averageFps);
      }
    }
  }

  evaluateTier(fps) {
    // Known-device heuristic fallbacks (e.g. mobile check)
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (fps < 35 || isMobile) {
      this.tier = isMobile && fps >= 50 ? 1 : 0; // Caps mobile to Tier 1 max for battery
    } else if (fps < 50) {
      this.tier = 1;
    } else {
      this.tier = 2;
    }

    console.log(`[Performance] Benchmark finished. Avg FPS: ${Math.round(fps)}. Setting Tier: ${this.tier}`);
    this.trigger('tierChange', [this.tier]);
  }
}
