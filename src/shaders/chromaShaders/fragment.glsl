uniform sampler2D uTexture;
uniform vec3 uKeyColor;
uniform float uSimilarity; // Threshold for green match
uniform float uSmoothness; // Edge blend smoothing

varying vec2 vUv;

void main() {
    vec4 texColor = texture2D(uTexture, vUv);
    
    // Calculate distance between green key color and pixel RGB
    float chromaDist = distance(texColor.rgb, uKeyColor);
    
    // Smooth threshold mask
    float mask = smoothstep(uSimilarity, uSimilarity + uSmoothness, chromaDist);
    
    // If mask is close to zero, it matches the green background
    if (mask <= 0.0) {
        discard;
    }
    
    gl_FragColor = vec4(texColor.rgb, texColor.a * mask);
}
