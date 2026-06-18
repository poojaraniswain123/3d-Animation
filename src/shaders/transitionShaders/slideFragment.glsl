uniform sampler2D uTexture1;
uniform sampler2D uTexture2;
uniform float uProgress; // 0.0 to 1.0
uniform float uDirection; // 1.0 = left to right, -1.0 = right to left

varying vec2 vUv;

void main() {
    vec2 uv = vUv;
    vec4 col;
    
    if (uDirection > 0.0) { // Slide from right to left (entering new screen)
        if (uv.x < 1.0 - uProgress) {
            col = texture2D(uTexture1, vec2(uv.x + uProgress, uv.y));
        } else {
            col = texture2D(uTexture2, vec2(uv.x - (1.0 - uProgress), uv.y));
        }
    } else { // Slide from left to right (returning)
        if (uv.x > uProgress) {
            col = texture2D(uTexture1, vec2(uv.x - uProgress, uv.y));
        } else {
            col = texture2D(uTexture2, vec2(uv.x + (1.0 - uProgress), uv.y));
        }
    }
    
    gl_FragColor = col;
}
