import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Howl } from 'howler';
import EventEmitter from './Utils/EventEmitter.js';

export default class Resources extends EventEmitter {
  constructor(sources) {
    super();

    // Options
    this.sources = sources;

    // Setup
    this.items = {};
    this.toLoad = this.sources.length;
    this.loaded = 0;

    this.setLoaders();
    if (this.toLoad > 0) {
      this.startLoading();
    } else {
      setTimeout(() => {
        this.trigger('ready');
      }, 50);
    }
  }

  setLoaders() {
    this.loaders = {};
    this.loaders.gltfLoader = new GLTFLoader();
    this.loaders.textureLoader = new THREE.TextureLoader();
  }

  startLoading() {
    // Load each source
    for (const source of this.sources) {
      if (source.type === 'gltf' || source.type === 'glb') {
        this.loaders.gltfLoader.load(
          source.path,
          (file) => {
            this.sourceLoaded(source, file);
          },
          undefined,
          (error) => {
            console.warn(`Failed to load GLTF asset: ${source.path}. Using procedural fallback.`, error);
            this.sourceLoaded(source, new THREE.Group());
          }
        );
      } else if (source.type === 'texture') {
        this.loaders.textureLoader.load(
          source.path,
          (file) => {
            file.encoding = THREE.sRGBEncoding;
            this.sourceLoaded(source, file);
          },
          undefined,
          (error) => {
            console.warn(`Failed to load texture: ${source.path}. Creating procedural canvas texture fallback.`);
            // Create fallback canvas texture
            const canvas = document.createElement('canvas');
            canvas.width = 128;
            canvas.height = 128;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ff0055';
            ctx.fillRect(0, 0, 128, 128);
            ctx.fillStyle = '#00ffcc';
            ctx.font = '16px monospace';
            ctx.fillText('FALLBACK', 20, 60);
            const texture = new THREE.CanvasTexture(canvas);
            texture.encoding = THREE.sRGBEncoding;
            this.sourceLoaded(source, texture);
          }
        );
      } else if (source.type === 'audio') {
        // Howler loading
        const sound = new Howl({
          src: [source.path],
          html5: true,
          preload: true,
          onload: () => {
            this.sourceLoaded(source, sound);
          },
          onloaderror: (id, error) => {
            console.warn(`Failed to load audio: ${source.path}. Initializing synthetic beep synthesizer.`, error);
            // Create fallback Howler object with mock playback (using Web Audio API internally)
            const syntheticSound = {
              play: () => {
                try {
                  const ctx = new (window.AudioContext || window.webkitAudioContext)();
                  const osc = ctx.createOscillator();
                  const gain = ctx.createGain();
                  osc.connect(gain);
                  gain.connect(ctx.destination);
                  osc.frequency.setValueAtTime(source.name === 'clickSfx' ? 880 : 220, ctx.currentTime);
                  gain.gain.setValueAtTime(0.05, ctx.currentTime);
                  osc.start();
                  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (source.name === 'clickSfx' ? 0.15 : 1.0));
                  osc.stop(ctx.currentTime + (source.name === 'clickSfx' ? 0.2 : 1.1));
                } catch(e) {
                  // Audio Context blocked or not supported
                }
              },
              stop: () => {},
              loop: () => {},
              fade: () => {},
              volume: () => {},
              mute: () => {}
            };
            this.sourceLoaded(source, syntheticSound);
          }
        });
      } else if (source.type === 'video') {
        // Video element preloading
        const video = document.createElement('video');
        video.src = source.path;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.crossOrigin = 'anonymous';
        video.setAttribute('webkit-playsinline', 'true');
        
        const onVideoCanPlay = () => {
          video.removeEventListener('canplaythrough', onVideoCanPlay);
          this.sourceLoaded(source, video);
        };
        
        video.addEventListener('canplaythrough', onVideoCanPlay);
        video.load();

        // Safety timeout for video loads (sometimes canplaythrough doesn't trigger properly on all devices/networks)
        setTimeout(() => {
          if (!this.items[source.name]) {
            console.warn(`Video load timeout for: ${source.path}. Creating fallback video texture.`);
            // Mock video element using canvas animation fallback
            const fallbackVideo = document.createElement('canvas');
            fallbackVideo.width = 256;
            fallbackVideo.height = 256;
            const ctx = fallbackVideo.getContext('2d');
            let frame = 0;
            fallbackVideo.play = () => {
              fallbackVideo.interval = setInterval(() => {
                ctx.fillStyle = '#050508';
                ctx.fillRect(0, 0, 256, 256);
                ctx.fillStyle = '#00ffcc';
                ctx.fillRect((frame % 32) * 8, 50, 40, 40);
                ctx.fillStyle = '#ff0055';
                ctx.font = '24px monospace';
                ctx.fillText('CRT CHROMA MOCK', 20, 150);
                frame++;
              }, 33);
            };
            fallbackVideo.pause = () => {
              clearInterval(fallbackVideo.interval);
            };
            this.sourceLoaded(source, fallbackVideo);
          }
        }, 3000);
      }
    }
  }

  sourceLoaded(source, file) {
    if (this.items[source.name]) return; // Avoid double loading fallbacks
    this.items[source.name] = file;
    this.loaded++;

    const percentage = Math.round((this.loaded / this.toLoad) * 100);
    this.trigger('progress', [percentage, source.name]);

    if (this.loaded === this.toLoad) {
      this.trigger('ready');
    }
  }
}
