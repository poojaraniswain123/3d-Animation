import * as THREE from 'three';
import Experience from '../Experience.js';

import hologramVertexShader from '../../shaders/hologramShaders/vertex.glsl';
import hologramFragmentShader from '../../shaders/hologramShaders/fragment.glsl';
import chromaVertexShader from '../../shaders/chromaShaders/vertex.glsl';
import chromaFragmentShader from '../../shaders/chromaShaders/fragment.glsl';
import transitionVertexShader from '../../shaders/transitionShaders/vertex.glsl';
import transitionSlideFragmentShader from '../../shaders/transitionShaders/slideFragment.glsl';
import bigScreenVertexShader from '../../shaders/bigScreenShaders/vertex.glsl';
import bigScreenFragmentShader from '../../shaders/bigScreenShaders/fragment.glsl';
import glowVertexShader from '../../shaders/bloomShaders/vertex.glsl';
import glowFragmentShader from '../../shaders/bloomShaders/fragment.glsl';

export default class Materials {
  constructor() {
    this.experience = new Experience();
    this.time = this.experience.time;
    this.activeShaderMaterials = [];
  }

  createBakedMaterial(colorHex, texture = null) {
    if (texture) {
      const mat = new THREE.MeshBasicMaterial({ map: texture });
      return mat;
    }
    return new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex)
    });
  }

  createHologramMaterial(colorHex) {
    const material = new THREE.ShaderMaterial({
      vertexShader: hologramVertexShader,
      fragmentShader: hologramFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(colorHex) }
      }
    });
    this.activeShaderMaterials.push(material);
    return material;
  }

  createChromaVideoMaterial(videoElement, keyColorHex = '#00ff00') {
    const videoTexture = new THREE.VideoTexture(videoElement);
    videoTexture.encoding = THREE.sRGBEncoding;
    videoTexture.minFilter = THREE.LinearFilter;
    videoTexture.magFilter = THREE.LinearFilter;

    const material = new THREE.ShaderMaterial({
      vertexShader: chromaVertexShader,
      fragmentShader: chromaFragmentShader,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uTexture: { value: videoTexture },
        uKeyColor: { value: new THREE.Color(keyColorHex) },
        uSimilarity: { value: 0.4 },
        uSmoothness: { value: 0.08 }
      }
    });
    return material;
  }

  createScreenTransitionMaterial(texture1, texture2) {
    const material = new THREE.ShaderMaterial({
      vertexShader: transitionVertexShader,
      fragmentShader: transitionSlideFragmentShader,
      uniforms: {
        uTexture1: { value: texture1 },
        uTexture2: { value: texture2 },
        uProgress: { value: 0 },
        uDirection: { value: 1.0 }
      }
    });
    return material;
  }

  createCrtScreenMaterial(texture) {
    const material = new THREE.ShaderMaterial({
      vertexShader: bigScreenVertexShader,
      fragmentShader: bigScreenFragmentShader,
      uniforms: {
        uTexture: { value: texture },
        uTime: { value: 0 }
      }
    });
    this.activeShaderMaterials.push(material);
    return material;
  }

  createFresnelGlowMaterial(colorHex) {
    return new THREE.ShaderMaterial({
      vertexShader: glowVertexShader,
      fragmentShader: glowFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color(colorHex) },
        uGlowPower: { value: 3.0 }
      }
    });
  }

  update() {
    const elapsedTime = this.time.elapsed * 0.001;
    for (const material of this.activeShaderMaterials) {
      if (material.uniforms && material.uniforms.uTime) {
        material.uniforms.uTime.value = elapsedTime;
      }
    }
  }
}
