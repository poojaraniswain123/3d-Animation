uniform vec3 uColor;
uniform float uGlowPower; // Default ~2.0 to 4.0

varying vec3 vNormal;
varying vec3 vViewPosition;

void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);

    // Fresnel dot product factor
    float intensity = pow(1.0 - max(dot(normal, viewDir), 0.0), uGlowPower);
    
    // Core neon halo color
    gl_FragColor = vec4(uColor, intensity);
}
