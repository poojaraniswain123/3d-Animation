uniform float uTime;
varying vec3 vPosition;

void main() {
    vPosition = position;
    vec3 pos = position;
    
    // Horizontal wobble driven by height and time
    pos.x += sin(pos.y * 12.0 + uTime * 4.0) * 0.015;
    pos.z += cos(pos.y * 12.0 + uTime * 4.0) * 0.015;
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Size attenuation based on distance from camera
    gl_PointSize = 8.0 * (1.0 / -mvPosition.z);
}
