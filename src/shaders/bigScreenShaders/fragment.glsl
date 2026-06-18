uniform sampler2D uTexture;
uniform float uTime;
varying vec2 vUv;

// Curves texture coordinate grid to emulate curved bulbous glass CRT monitors
vec2 curveUV(vec2 uv) {
    vec2 u = uv * 2.0 - 1.0;
    u.x *= 1.0 + (u.y * u.y) * 0.04;
    u.y *= 1.0 + (u.x * u.x) * 0.04;
    return u * 0.5 + 0.5;
}

void main() {
    vec2 uv = curveUV(vUv);
    
    // Check CRT frame borders
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
    }

    // Chromatic aberration (slight channel split)
    float split = 0.0035;
    float colR = texture2D(uTexture, vec2(uv.x - split, uv.y)).r;
    float colG = texture2D(uTexture, uv).g;
    float colB = texture2D(uTexture, vec2(uv.x + split, uv.y)).b;

    // Fast moving horizontal scanlines
    float scanline = sin(uv.y * 320.0 + uTime * 6.0) * 0.08 + 0.92;
    
    // Slow vertical tracking lines
    float track = sin(uv.y * 10.0 - uTime * 1.5) * 0.03 + 0.97;

    // High frequency electric flickers
    float flicker = sin(uTime * 45.0) * cos(uTime * 20.0) * 0.01 + 0.99;

    vec3 finalColor = vec3(colR, colG, colB) * scanline * track * flicker;

    // Corner vignette shadowing
    float vignette = uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y) * 16.0;
    vignette = clamp(pow(vignette, 0.3), 0.0, 1.0);

    gl_FragColor = vec4(finalColor * vignette, 1.0);
}
