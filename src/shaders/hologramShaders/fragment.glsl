uniform float uTime;
uniform vec3 uColor;
varying vec3 vPosition;

void main() {
    // Shape points into circles
    vec2 pt = gl_PointCoord - vec2(0.5);
    float dist = dot(pt, pt);
    if (dist > 0.25) discard;

    // Moving horizontal scanline effect
    float scanline = sin(vPosition.y * 30.0 - uTime * 6.0) * 0.4 + 0.6;
    
    // Ambient signal flickering
    float flicker = sin(uTime * 30.0) * cos(uTime * 15.0) * 0.15 + 0.85;
    
    // Core glow vs edge fade
    float strength = 1.0 - (dist * 4.0);
    
    vec3 color = uColor * scanline * flicker;
    float alpha = strength * (scanline * 0.5 + 0.5) * 0.7;

    gl_FragColor = vec4(color, alpha);
}
