import * as THREE from 'three';
import gsap from 'gsap';
import Experience from '../Experience.js';

export default class CoffeeCartScene {
  constructor() {
    this.experience = new Experience();
    this.scene = this.experience.scene;
    this.resources = this.experience.resources;
    this.materials = this.experience.world.materials;
    this.controller = this.experience.controller;
    this.time = this.experience.time;

    this.interactiveObjects = [];
    this.animatedMeshes = [];
    this.steamPoints = null;
    this.steamAnchor = null;

    // Build scene pieces
    this.createGround();
    this.createCartStructure();
    this.createCoffeeMachine();
    this.createArcadeCabinet();
    this.createMenuBoard();
    this.createPayphone();
    this.createNeonSignage();
    this.createHologramSteam();
    this.createPuddleDecals();

    // Save initial hitbox list
    this._mainHitboxes = this.interactiveObjects.slice();

    // Listen for state changes
    this.controller.on('stateChange', (state) => {
      this.handleStateChange(state);
    });
  }

  // ─── GROUND ──────────────────────────────────────────────────────────────────
  createGround() {
    // Wet cobblestone look via canvas texture
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#08060e';
    ctx.fillRect(0, 0, 512, 512);

    // Cobblestone blocks
    ctx.strokeStyle = '#ff005515';
    ctx.lineWidth = 1;
    for (let row = 0; row < 16; row++) {
      for (let col = 0; col < 16; col++) {
        const x = col * 32 + (row % 2 === 0 ? 0 : 16);
        const y = row * 32;
        ctx.strokeRect(x + 2, y + 2, 28, 28);
        // subtle highlight on top-left of each stone
        ctx.fillStyle = 'rgba(255,255,255,0.02)';
        ctx.fillRect(x + 3, y + 3, 28, 6);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.MeshBasicMaterial({ map: tex, color: 0x666666 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.002;
    this.scene.add(ground);
  }

  // ─── CART STRUCTURE ───────────────────────────────────────────────────────────
  createCartStructure() {
    const group = new THREE.Group();

    // ── Counter body ──
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.9, 1.9),
      this.materials.createBakedMaterial(0x1a1829)
    );
    body.position.y = 0.45;
    group.add(body);

    // Counter top surface (slightly lighter)
    const topSurf = new THREE.Mesh(
      new THREE.BoxGeometry(4.22, 0.06, 1.92),
      this.materials.createBakedMaterial(0x2a2640)
    );
    topSurf.position.y = 0.93;
    group.add(topSurf);

    // Front neon trim bar
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(4.25, 0.07, 0.07),
      this.materials.createBakedMaterial(0xff0055)
    );
    trim.position.set(0, 0.78, 0.965);
    trim.userData.bloom = true;
    group.add(trim);

    // Bottom kick-plate neon strip
    const kick = new THREE.Mesh(
      new THREE.BoxGeometry(4.25, 0.05, 0.05),
      this.materials.createBakedMaterial(0x00ffcc)
    );
    kick.position.set(0, 0.05, 0.965);
    kick.userData.bloom = true;
    group.add(kick);

    // Side panels with darker wood-like texture
    [-2.12, 2.12].forEach((x) => {
      const side = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.88, 1.9),
        this.materials.createBakedMaterial(0x151220)
      );
      side.position.set(x, 0.45, 0);
      group.add(side);
    });

    // Wheels (4)
    const wheelGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.12, 10);
    const wheelMat = this.materials.createBakedMaterial(0x111018);
    [[-1.7, -0.7], [1.7, -0.7], [-1.7, 0.7], [1.7, 0.7]].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.18, wz);
      group.add(wheel);
      // Hubcap ring
      const hub = new THREE.Mesh(
        new THREE.TorusGeometry(0.1, 0.018, 6, 12),
        this.materials.createBakedMaterial(0x00ffcc)
      );
      hub.rotation.y = Math.PI / 2;
      hub.position.set(wx + 0.07, 0.18, wz);
      hub.userData.bloom = true;
      group.add(hub);
    });

    // ── Pillars (4 corners) ──
    const pillarGeo = new THREE.CylinderGeometry(0.045, 0.045, 2.2, 8);
    const pillarMat = this.materials.createBakedMaterial(0x201d30);
    [[-2.0, 0.8], [2.0, 0.8], [-2.0, -0.8], [2.0, -0.8]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(pillarGeo, pillarMat);
      p.position.set(px, 0.9 + 1.1, pz);
      group.add(p);

      // Neon ring on each pillar
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.06, 0.012, 6, 16),
        this.materials.createBakedMaterial(0xff0055)
      );
      ring.position.set(px, 2.6, pz);
      ring.userData.bloom = true;
      group.add(ring);
    });

    // ── Awning / Canopy ──
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 0.18, 2.1),
      this.materials.createBakedMaterial(0x0e0c1a)
    );
    canopy.position.y = 3.0;
    group.add(canopy);

    // Awning front overhang
    const overhang = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 0.08, 0.6),
      this.materials.createBakedMaterial(0x1a1529)
    );
    overhang.position.set(0, 2.92, 1.35);
    overhang.rotation.x = Math.PI / 14;
    group.add(overhang);

    // Awning stripes (alternating colored bands)
    const stripeColors = [0xff0055, 0x0e0c1a];
    for (let i = 0; i < 7; i++) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.085, 0.62),
        this.materials.createBakedMaterial(stripeColors[i % 2])
      );
      stripe.position.set(-1.8 + i * 0.6, 2.92, 1.35);
      stripe.rotation.x = Math.PI / 14;
      group.add(stripe);
    }

    // Awning fringe dangles (tiny rectangles along front edge)
    for (let i = 0; i < 18; i++) {
      const fringe = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.14, 0.02),
        this.materials.createBakedMaterial(i % 3 === 0 ? 0xff0055 : 0xffffff)
      );
      fringe.position.set(-2.0 + i * 0.23, 2.82, 1.63);
      group.add(fringe);
    }

    // Canopy top neon edge strip
    const canopyNeon = new THREE.Mesh(
      new THREE.BoxGeometry(4.52, 0.06, 0.06),
      this.materials.createBakedMaterial(0x00ffcc)
    );
    canopyNeon.position.set(0, 3.1, 1.06);
    canopyNeon.userData.bloom = true;
    group.add(canopyNeon);

    this.scene.add(group);
  }

  // ─── COFFEE MACHINE ──────────────────────────────────────────────────────────
  createCoffeeMachine() {
    const group = new THREE.Group();
    group.position.set(0.2, 0.92, 0.35);

    // Main body — brushed steel look (dark grey)
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.65, 0.55),
      this.materials.createBakedMaterial(0x2e2b40)
    );
    body.position.y = 0.325;
    group.add(body);

    // Front panel slightly recessed
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.60, 0.04),
      this.materials.createBakedMaterial(0x1e1c2e)
    );
    panel.position.set(0, 0.325, 0.285);
    group.add(panel);

    // Cyan top neon accent strip
    const neonTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.045, 0.56),
      this.materials.createBakedMaterial(0x00ffcc)
    );
    neonTop.position.y = 0.67;
    neonTop.userData.bloom = true;
    group.add(neonTop);

    // Portafilter — horizontal cylinder sticking out
    const portaGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8);
    const portaMesh = new THREE.Mesh(portaGeo, this.materials.createBakedMaterial(0x555060));
    portaMesh.rotation.x = Math.PI / 2;
    portaMesh.position.set(-0.14, 0.18, 0.31);
    group.add(portaMesh);

    // Steam wand — thin cylinder angled down-right
    const wand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.25, 6),
      this.materials.createBakedMaterial(0x888898)
    );
    wand.position.set(0.22, 0.18, 0.28);
    wand.rotation.z = Math.PI / 7;
    group.add(wand);

    // Pressure gauge — circle on panel
    const gauge = new THREE.Mesh(
      new THREE.CircleGeometry(0.06, 12),
      this.materials.createBakedMaterial(0x0a0810)
    );
    gauge.position.set(0.18, 0.44, 0.29);
    group.add(gauge);
    // Gauge needle
    const needle = new THREE.Mesh(
      new THREE.BoxGeometry(0.005, 0.045, 0.005),
      this.materials.createBakedMaterial(0xff0055)
    );
    needle.position.set(0.18, 0.465, 0.30);
    needle.userData.isNeedle = true;
    group.add(needle);
    this.pressureNeedle = needle;

    // Animate pressure needle oscillating
    gsap.to(needle.rotation, {
      z: Math.PI / 5,
      duration: 2.5,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    });

    // Cup tray
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.04, 0.3),
      this.materials.createBakedMaterial(0x333045)
    );
    tray.position.set(0, 0.02, 0.18);
    group.add(tray);

    // Coffee cup on tray
    const cupGeo = new THREE.CylinderGeometry(0.055, 0.04, 0.09, 10);
    const cup = new THREE.Mesh(cupGeo, this.materials.createBakedMaterial(0xeeeeee));
    cup.position.set(0.1, 0.065, 0.22);
    group.add(cup);
    // Saucer
    const saucer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.01, 10),
      this.materials.createBakedMaterial(0xdddddd)
    );
    saucer.position.set(0.1, 0.025, 0.22);
    group.add(saucer);

    // Steam anchor above cup
    this.steamAnchor = new THREE.Object3D();
    this.steamAnchor.position.set(0.1, 0.12, 0.22);
    group.add(this.steamAnchor);

    // Screen texture — About Me screen
    const aboutTex = this._makeAboutCanvas();
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.32),
      this.materials.createCrtScreenMaterial(aboutTex)
    );
    screen.position.set(-0.04, 0.42, 0.292);
    screen.rotation.x = -Math.PI / 20;
    group.add(screen);

    // Invisible hitbox
    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.72, 0.62),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.position.y = 0.325;
    hitbox.userData = {
      section: 'about',
      onHoverStart: () => { neonTop.material.color.setHex(0xff0055); },
      onHoverEnd:   () => { neonTop.material.color.setHex(0x00ffcc); }
    };
    group.add(hitbox);
    this.interactiveObjects.push(hitbox);

    this.scene.add(group);

    // Animate body subtle breathing scale
    gsap.to(group.scale, { y: 1.008, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }

  _makeAboutCanvas() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 320;
    const ctx = c.getContext('2d');

    // Background
    ctx.fillStyle = '#050410';
    ctx.fillRect(0, 0, 512, 320);

    // Scanline texture
    for (let y = 0; y < 320; y += 4) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(0, y, 512, 2);
    }

    // Border
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 504, 312);

    // Inner accent corners
    const drawCorner = (x, y, dx, dy) => {
      ctx.beginPath();
      ctx.moveTo(x, y + dy * 18); ctx.lineTo(x, y); ctx.lineTo(x + dx * 18, y);
      ctx.strokeStyle = '#ff0055'; ctx.lineWidth = 2; ctx.stroke();
    };
    drawCorner(4, 4, 1, 1); drawCorner(508, 4, -1, 1);
    drawCorner(4, 316, 1, -1); drawCorner(508, 316, -1, -1);

    // Title
    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 28px Orbitron, sans-serif';
    ctx.fillText('DEVELOPER.EXE', 30, 52);
    ctx.fillStyle = '#ff0055';
    ctx.font = '12px "Share Tech Mono", monospace';
    ctx.fillText('v2.0.4 ● RUNTIME: ACTIVE', 30, 74);

    // Divider
    ctx.strokeStyle = '#ff005544';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(30, 85); ctx.lineTo(482, 85); ctx.stroke();

    // Stats rows
    const rows = [
      { label: 'STACK',   value: 'Three.js / GSAP / GLSL / Webpack',  color: '#a5f3fc' },
      { label: 'FOCUS',   value: 'Creative WebGL & Interactive Design', color: '#a5f3fc' },
      { label: 'STYLE',   value: 'Cyberpunk · Minimal · Brutalist',    color: '#a5f3fc' },
      { label: 'STATUS',  value: '🟢  FULLY CHARGED',                  color: '#00ffcc' },
    ];
    rows.forEach((r, i) => {
      ctx.fillStyle = '#ff0055';
      ctx.font = 'bold 13px "Share Tech Mono", monospace';
      ctx.fillText(`› ${r.label}`, 30, 112 + i * 38);
      ctx.fillStyle = r.color;
      ctx.font = '13px "Share Tech Mono", monospace';
      ctx.fillText(r.value, 110, 112 + i * 38);
    });

    // Blinking cursor at bottom
    ctx.fillStyle = '#00ffcc';
    ctx.fillRect(30, 298, 8, 14);

    return new THREE.CanvasTexture(c);
  }

  // ─── ARCADE CABINET ───────────────────────────────────────────────────────────
  createArcadeCabinet() {
    const group = new THREE.Group();
    group.position.set(-2.8, 0, 0.5);
    group.rotation.y = Math.PI / 6;

    // Cabinet shell
    const shell = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 1.85, 0.82),
      this.materials.createBakedMaterial(0x0e0c1a)
    );
    shell.position.y = 0.925;
    group.add(shell);

    // Front face panel (inset)
    const front = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 1.80, 0.04),
      this.materials.createBakedMaterial(0x12101e)
    );
    front.position.set(0, 0.925, 0.425);
    group.add(front);

    // Side art panels — vivid magenta
    [-0.42, 0.42].forEach(x => {
      const art = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 1.4, 0.78),
        this.materials.createBakedMaterial(0xff0055)
      );
      art.position.set(x, 1.1, 0.01);
      group.add(art);
    });

    // Marquee header (top lit box)
    const marquee = new THREE.Mesh(
      new THREE.BoxGeometry(0.80, 0.22, 0.06),
      this.materials.createBakedMaterial(0xff0055)
    );
    marquee.position.set(0, 1.75, 0.44);
    marquee.userData.bloom = true;
    group.add(marquee);

    // Marquee text via canvas
    const mCan = document.createElement('canvas');
    mCan.width = 256; mCan.height = 64;
    const mCtx = mCan.getContext('2d');
    mCtx.fillStyle = '#ff0055';
    mCtx.fillRect(0, 0, 256, 64);
    mCtx.fillStyle = '#ffffff';
    mCtx.font = 'bold 26px Orbitron, sans-serif';
    mCtx.textAlign = 'center';
    mCtx.fillText('ARCADE OS', 128, 42);
    const marqueeScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.18),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(mCan) })
    );
    marqueeScreen.position.set(0, 1.75, 0.475);
    group.add(marqueeScreen);

    // Screen bezel + CRT screen
    const bezel = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.54, 0.06),
      this.materials.createBakedMaterial(0x1c1a2e)
    );
    bezel.position.set(0, 1.32, 0.42);
    bezel.rotation.x = -Math.PI / 14;
    group.add(bezel);

    // Generate arcade pages
    this.arcadePages = [
      this._makeArcadePage0(),
      this._makeArcadePageDetail('3D VIRTUAL CART',
        'Fully interactive WebGL coffee shop built',
        'using vanilla Three.js. Custom GLSL shaders,',
        'selective bloom & spatial Howler.js audio.',
        'Three.js · GSAP · GLSL · Webpack'),
      this._makeArcadePageDetail('NEON RAMEN ENGINE',
        'Procedural ramen minigame with baked light',
        'mapping in Blender + real-time Ammo.js',
        'liquid physics simulation.',
        'Three.js · Ammo.js · Blender'),
      this._makeArcadePageDetail('SYNTHWAVE RACER',
        'Procedural highway racer with retrowave',
        'grids, CRT post-processing shaders and',
        'Web Audio spectrum-reactive scaling.',
        'WebGL · Custom Shaders · Web Audio API'),
    ];

    this.arcadeTransitionMaterial = this.materials.createScreenTransitionMaterial(
      this.arcadePages[0], this.arcadePages[1]
    );
    this.arcadeTransitionMaterial.uniforms.uProgress.value = 1.0;
    this.arcadeTransitionMaterial.uniforms.uTexture1.value = this.arcadePages[0];

    this.arcadeMonitor = new THREE.Mesh(
      new THREE.PlaneGeometry(0.66, 0.48),
      this.arcadeTransitionMaterial
    );
    this.arcadeMonitor.position.set(0, 1.32, 0.452);
    this.arcadeMonitor.rotation.x = -Math.PI / 14;
    group.add(this.arcadeMonitor);

    // Control deck
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.14, 0.42),
      this.materials.createBakedMaterial(0x1e1c30)
    );
    deck.position.set(0, 0.9, 0.25);
    deck.rotation.x = Math.PI / 10;
    group.add(deck);

    // Joystick
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.13, 6),
      this.materials.createBakedMaterial(0x888898)
    );
    stick.position.set(-0.18, 1.0, 0.22);
    group.add(stick);
    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 8),
      this.materials.createBakedMaterial(0xff0055)
    );
    knob.position.set(-0.18, 1.065, 0.22);
    group.add(knob);

    // Action buttons (3 colored)
    const btnColors = [0xff0055, 0x00ffcc, 0xffcc00];
    btnColors.forEach((col, i) => {
      const btn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.025, 10),
        this.materials.createBakedMaterial(col)
      );
      btn.position.set(0.1 + i * 0.1, 0.965, 0.22);
      btn.userData.bloom = true;
      group.add(btn);
    });

    // Coin slot
    const coinSlot = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.015, 0.01),
      this.materials.createBakedMaterial(0x444455)
    );
    coinSlot.position.set(0.05, 1.15, 0.46);
    group.add(coinSlot);

    // Cabinet base foot
    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.08, 0.86),
      this.materials.createBakedMaterial(0x0a0810)
    );
    foot.position.y = 0.04;
    group.add(foot);

    // Neon base strip
    const baseStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.04, 0.02),
      this.materials.createBakedMaterial(0xff0055)
    );
    baseStrip.position.set(0, 0.08, 0.44);
    baseStrip.userData.bloom = true;
    group.add(baseStrip);

    // Invisible main hitbox
    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.9, 0.9),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.position.y = 0.95;
    hitbox.userData = {
      section: 'projects',
      onHoverStart: () => { marquee.material.color.setHex(0x00ffcc); baseStrip.material.color.setHex(0x00ffcc); },
      onHoverEnd:   () => { marquee.material.color.setHex(0xff0055); baseStrip.material.color.setHex(0xff0055); }
    };
    group.add(hitbox);
    this.interactiveObjects.push(hitbox);

    // Sub-hitboxes for project row buttons (active only when zoomed in)
    this.arcadeProjectHitboxes = [];
    this.currentArcadePageIndex = 0;

    [1, 2, 3, 0].forEach((idx, i) => {
      const hb = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.09, 0.04),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hb.position.set(0, 1.43 - i * 0.1, 0.47);
      hb.rotation.x = -Math.PI / 14;
      hb.userData = { projectIndex: idx };
      group.add(hb);
      this.arcadeProjectHitboxes.push(hb);
    });

    this.scene.add(group);
    this.arcadeGroup = group;

    // Idle sway animation
    gsap.to(group.rotation, { y: Math.PI / 6 + 0.04, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }

  _makeArcadePage0() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 360;
    const ctx = c.getContext('2d');
    this._drawArcadeBg(ctx, 'ARCADE OS v2.0');

    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 20px Orbitron, sans-serif';
    ctx.fillText('SELECT ROM:', 40, 100);

    const items = [
      '[A] › 3D VIRTUAL CART',
      '[B] › NEON RAMEN ENGINE',
      '[C] › SYNTHWAVE RACER',
    ];
    items.forEach((txt, i) => {
      ctx.fillStyle = i === 0 ? '#ff0055' : '#7dd3fc';
      ctx.font = `${i === 0 ? 'bold ' : ''}17px "Share Tech Mono", monospace`;
      ctx.fillText(txt, 40, 148 + i * 46);
    });

    ctx.fillStyle = '#ff005588';
    ctx.font = '13px "Share Tech Mono", monospace';
    ctx.fillText('INSERT COIN TO CONTINUE', 40, 332);
    return new THREE.CanvasTexture(c);
  }

  _makeArcadePageDetail(title, l1, l2, l3, tech) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 360;
    const ctx = c.getContext('2d');
    this._drawArcadeBg(ctx, 'PROJECT DETAIL');

    ctx.fillStyle = '#ff0055';
    ctx.font = 'bold 20px Orbitron, sans-serif';
    ctx.fillText(title, 40, 100);

    ctx.font = '15px "Share Tech Mono", monospace';
    ctx.fillStyle = '#a5f3fc';
    [l1, l2, l3].forEach((line, i) => ctx.fillText(line, 40, 138 + i * 28));

    ctx.strokeStyle = '#ff005544';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(40, 228); ctx.lineTo(472, 228); ctx.stroke();

    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 13px "Share Tech Mono", monospace';
    ctx.fillText('TECH STACK:', 40, 250);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '13px "Share Tech Mono", monospace';
    ctx.fillText(tech, 40, 272);

    ctx.fillStyle = '#ff0055';
    ctx.font = '13px "Share Tech Mono", monospace';
    ctx.fillText('‹‹ BACK', 40, 330);
    return new THREE.CanvasTexture(c);
  }

  _drawArcadeBg(ctx, title) {
    ctx.fillStyle = '#06050b';
    ctx.fillRect(0, 0, 512, 360);
    // Grid
    ctx.strokeStyle = '#1a0d1a';
    ctx.lineWidth = 1;
    for (let i = 0; i < 512; i += 24) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 360); ctx.stroke(); }
    for (let j = 0; j < 360; j += 24) { ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(512, j); ctx.stroke(); }
    // Header
    ctx.fillStyle = '#ff0055';
    ctx.fillRect(4, 4, 504, 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Orbitron, sans-serif';
    ctx.fillText(title, 20, 34);
    // Border
    ctx.strokeStyle = '#ff005588';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 504, 352);
  }

  // ─── MENU BOARD (RESUME) ──────────────────────────────────────────────────────
  createMenuBoard() {
    const group = new THREE.Group();
    group.position.set(0, 2.0, -2.95);

    // Outer neon frame
    const outerNeon = new THREE.Mesh(
      new THREE.BoxGeometry(2.12, 1.32, 0.06),
      this.materials.createBakedMaterial(0xff0055)
    );
    outerNeon.userData.bloom = true;
    group.add(outerNeon);

    // Inner board body
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 1.2, 0.08),
      this.materials.createBakedMaterial(0x0d0b13)
    );
    board.position.z = 0.005;
    group.add(board);

    // Resume screen content
    const tex = this._makeResumeCanvas();
    const display = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.1),
      this.materials.createBakedMaterial(0xffffff, tex)
    );
    display.position.z = 0.055;
    group.add(display);

    // Small neon label above board
    const labelGeo = new THREE.BoxGeometry(0.9, 0.1, 0.04);
    const label = new THREE.Mesh(labelGeo, this.materials.createBakedMaterial(0x00ffcc));
    label.position.set(0, 0.72, 0.02);
    label.userData.bloom = true;
    group.add(label);

    // Hitbox
    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 1.35, 0.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.userData = {
      section: 'resume',
      onHoverStart: () => { outerNeon.material.color.setHex(0x00ffcc); },
      onHoverEnd:   () => { outerNeon.material.color.setHex(0xff0055); }
    };
    group.add(hitbox);
    this.interactiveObjects.push(hitbox);

    this.scene.add(group);
  }

  _makeResumeCanvas() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 300;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0a0812';
    ctx.fillRect(0, 0, 512, 300);

    // Scanlines
    for (let y = 0; y < 300; y += 4) {
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(0, y, 512, 2);
    }

    ctx.fillStyle = '#ff0055';
    ctx.font = 'bold 22px Orbitron, sans-serif';
    ctx.fillText('═══ RÉSUMÉ.EXE ═══', 28, 42);

    const sections = [
      { h: '▸ EXPERIENCE',  items: ['Creative Dev @ Retro Labs  2024–Now', 'WebGL Engineer @ Pixels Interactive  2022'] },
      { h: '▸ EDUCATION',   items: ['B.S. Computer Science  GPA 3.9  2022'] },
      { h: '▸ CORE STACK',  items: ['Three.js · GLSL · JS · Webpack · GSAP'] },
    ];

    let y = 72;
    sections.forEach(sec => {
      ctx.fillStyle = '#00ffcc';
      ctx.font = 'bold 13px "Share Tech Mono", monospace';
      ctx.fillText(sec.h, 28, y); y += 22;
      ctx.fillStyle = '#a5f3fc';
      ctx.font = '12px "Share Tech Mono", monospace';
      sec.items.forEach(item => { ctx.fillText('  ' + item, 28, y); y += 20; });
      y += 8;
    });

    return new THREE.CanvasTexture(c);
  }

  // ─── PAYPHONE (CONTACT) ───────────────────────────────────────────────────────
  createPayphone() {
    const group = new THREE.Group();
    group.position.set(2.8, 1.15, -0.5);
    group.rotation.y = -Math.PI / 5;

    // Body shell with rivets look
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.95, 0.38),
      this.materials.createBakedMaterial(0x141220)
    );
    group.add(body);

    // Cyan glowing outer trim
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.99, 0.42),
      this.materials.createBakedMaterial(0x00ffcc)
    );
    trim.userData.bloom = true;
    group.add(trim);

    // Inner body recess
    const inner = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.92, 0.35),
      this.materials.createBakedMaterial(0x0e0c1e)
    );
    inner.position.z = 0.02;
    group.add(inner);

    // Screen
    const contactTex = this._makeContactCanvas();
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.30),
      this.materials.createCrtScreenMaterial(contactTex)
    );
    screen.position.set(0.06, 0.14, 0.205);
    group.add(screen);

    // Handset hook
    const hook = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.04, 0.12),
      this.materials.createBakedMaterial(0x555566)
    );
    hook.position.set(-0.18, 0.1, 0.21);
    group.add(hook);

    // Handset body
    const handset = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.32, 8),
      this.materials.createBakedMaterial(0xff0055)
    );
    handset.position.set(-0.18, 0.1, 0.24);
    handset.rotation.z = Math.PI / 12;
    group.add(handset);

    // Keypad buttons (3x4 grid)
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const key = new THREE.Mesh(
          new THREE.BoxGeometry(0.045, 0.03, 0.015),
          this.materials.createBakedMaterial(0x222235)
        );
        key.position.set(-0.07 + col * 0.075, -0.2 + row * 0.065, 0.21);
        group.add(key);
      }
    }

    // Coin return slot
    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.018, 0.01),
      this.materials.createBakedMaterial(0x444455)
    );
    slot.position.set(-0.04, -0.42, 0.2);
    group.add(slot);

    // Hitbox
    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 1.05, 0.52),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.userData = {
      section: 'contact',
      onHoverStart: () => { trim.material.color.setHex(0xff0055); },
      onHoverEnd:   () => { trim.material.color.setHex(0x00ffcc); }
    };
    group.add(hitbox);
    this.interactiveObjects.push(hitbox);

    this.scene.add(group);

    // Gentle idle float animation
    gsap.to(group.position, { y: 1.18, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }

  _makeContactCanvas() {
    const c = document.createElement('canvas');
    c.width = 380; c.height = 320;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#04030e';
    ctx.fillRect(0, 0, 380, 320);
    for (let y = 0; y < 320; y += 4) {
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(0, y, 380, 2);
    }
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 372, 312);

    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 20px Orbitron, sans-serif';
    ctx.fillText('DIAL CONNECTION', 24, 48);

    ctx.fillStyle = '#ff0055';
    ctx.font = 'bold 12px "Share Tech Mono", monospace';
    ctx.fillText('› CONTACT CHANNELS:', 24, 88);

    const links = [
      '✉  dev@neoncoffee.io',
      '⌘  github.com/cyber-coffee',
      '◎  @cyber_coffee',
    ];
    links.forEach((l, i) => {
      ctx.fillStyle = '#a5f3fc';
      ctx.font = '13px "Share Tech Mono", monospace';
      ctx.fillText(l, 24, 120 + i * 44);
    });

    ctx.fillStyle = '#00ffcc88';
    ctx.font = '12px "Share Tech Mono", monospace';
    ctx.fillText('STATUS: 🟢  ONLINE FOR HIRE', 24, 278);

    return new THREE.CanvasTexture(c);
  }

  // ─── NEON SIGNAGE ─────────────────────────────────────────────────────────────
  createNeonSignage() {
    // Main sign above awning — "NEON COFFEE CO."
    this._makeTextSign('NEON COFFEE CO.', 0, 3.32, 1.05, 0x00ffcc, 2.0, 0.18);

    // Side sign: "OPEN 24/7"
    this._makeTextSign('OPEN  24/7', -3.2, 2.0, 0.0, 0xff0055, 0.75, 0.12);

    // Right side mini sign
    this._makeTextSign('EST. 2077', 3.1, 2.1, 0.0, 0xffcc00, 0.6, 0.10);

    // Decorative neon cup icon (two arcs + a cylinder)
    const cupGroup = new THREE.Group();
    cupGroup.position.set(-0.0, 3.42, 1.06);

    // Cup body (box)
    const cupBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.22, 0.04),
      this.materials.createBakedMaterial(0x00ffcc)
    );
    cupBody.userData.bloom = true;
    cupGroup.add(cupBody);

    // Handle (torus half)
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.08, 0.018, 6, 10, Math.PI),
      this.materials.createBakedMaterial(0x00ffcc)
    );
    handle.position.set(0.17, 0, 0);
    handle.userData.bloom = true;
    cupGroup.add(handle);

    this.scene.add(cupGroup);

    // Animate cup sign pulsing
    gsap.to(cupGroup.scale, { x: 1.06, y: 1.06, duration: 1.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }

  _makeTextSign(text, x, y, z, color, width, height) {
    // Background glow bar
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, 0.035),
      this.materials.createBakedMaterial(color)
    );
    bar.position.set(x, y, z);
    bar.userData.bloom = true;
    this.scene.add(bar);

    // Canvas text label overlaid
    const canW = Math.round(width * 220), canH = Math.round(height * 220);
    const c = document.createElement('canvas');
    c.width = canW; c.height = canH;
    const ctx = c.getContext('2d');
    ctx.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    ctx.fillRect(0, 0, canW, canH);
    ctx.fillStyle = '#050408';
    const fontSize = Math.max(12, Math.round(canH * 0.6));
    ctx.font = `bold ${fontSize}px Orbitron, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canW / 2, canH / 2);
    const textMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width - 0.02, height - 0.02),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true })
    );
    textMesh.position.set(x, y, z + 0.02);
    this.scene.add(textMesh);
  }

  // ─── HOLOGRAM STEAM ───────────────────────────────────────────────────────────
  createHologramSteam() {
    const count = 280;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.07;
      pos[i * 3]     = Math.cos(theta) * r;
      pos[i * 3 + 1] = Math.random() * 0.9;
      pos[i * 3 + 2] = Math.sin(theta) * r;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const holoMat = this.materials.createHologramMaterial(0x00ffcc);
    this.steamPoints = new THREE.Points(geo, holoMat);

    if (this.steamAnchor) {
      this.steamAnchor.add(this.steamPoints);
    }
  }

  // ─── PUDDLE DECALS ────────────────────────────────────────────────────────────
  createPuddleDecals() {
    // Flat elliptical puddles that catch light using slightly reflective basic mat
    const puddles = [
      { x: 1.5,  z: 2.2, rx: 0.9, rz: 0.5, color: 0x8822ff },
      { x: -2.0, z: 1.8, rx: 0.7, rz: 0.4, color: 0xff0055 },
      { x: 0.5,  z: 3.5, rx: 1.2, rz: 0.6, color: 0x0044ff },
    ];

    puddles.forEach(p => {
      const geo = new THREE.EllipseCurve(0, 0, p.rx, p.rz, 0, Math.PI * 2);
      const points = geo.getPoints(32);
      const shapeGeo = new THREE.ShapeGeometry(new THREE.Shape(points));
      const mat = new THREE.MeshBasicMaterial({
        color: p.color,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const puddle = new THREE.Mesh(shapeGeo, mat);
      puddle.rotation.x = -Math.PI / 2;
      puddle.position.set(p.x, 0.004, p.z);
      this.scene.add(puddle);

      // Subtle ripple animation
      gsap.to(puddle.scale, {
        x: 1.1, z: 1.1,
        duration: 1.8 + Math.random(),
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut'
      });
    });
  }

  // ─── ARCADE TRANSITION ────────────────────────────────────────────────────────
  triggerArcadeTransition(targetIndex) {
    if (targetIndex === this.currentArcadePageIndex) return;

    const mat = this.arcadeTransitionMaterial;
    const direction = targetIndex > this.currentArcadePageIndex ? 1.0 : -1.0;

    mat.uniforms.uTexture1.value = this.arcadePages[this.currentArcadePageIndex];
    mat.uniforms.uTexture2.value = this.arcadePages[targetIndex];
    mat.uniforms.uProgress.value = 0.0;
    mat.uniforms.uDirection.value = direction;

    this.currentArcadePageIndex = targetIndex;

    gsap.to(mat.uniforms.uProgress, {
      value: 1.0,
      duration: 0.55,
      ease: 'power2.inOut',
      onComplete: () => {
        mat.uniforms.uTexture1.value = this.arcadePages[this.currentArcadePageIndex];
      }
    });
  }

  // ─── STATE CHANGE ─────────────────────────────────────────────────────────────
  handleStateChange(state) {
    if (state === 'PROJECTS') {
      this.interactiveObjects = this.arcadeProjectHitboxes.slice();
    } else {
      this.interactiveObjects = this._mainHitboxes ? this._mainHitboxes.slice() : [];
      if (this.currentArcadePageIndex !== 0) {
        this.currentArcadePageIndex = 0;
        const mat = this.arcadeTransitionMaterial;
        if (mat && mat.uniforms) {
          mat.uniforms.uTexture1.value = this.arcadePages[0];
          mat.uniforms.uProgress.value = 1.0;
        }
      }
    }
  }

  // ─── UPDATE ───────────────────────────────────────────────────────────────────
  update() {
    // Tick shader uniforms
    if (this.materials) this.materials.update();

    // Animate steam particles rising
    if (this.steamPoints) {
      const pos = this.steamPoints.geometry.attributes.position.array;
      const count = pos.length / 3;
      for (let i = 0; i < count; i++) {
        pos[i * 3 + 1] += 0.003;
        if (pos[i * 3 + 1] > 0.9) {
          pos[i * 3 + 1] = 0;
          const theta = Math.random() * Math.PI * 2;
          const r = Math.random() * 0.07;
          pos[i * 3]     = Math.cos(theta) * r;
          pos[i * 3 + 2] = Math.sin(theta) * r;
        }
      }
      this.steamPoints.geometry.attributes.position.needsUpdate = true;
    }

    // Handle sub-hitbox clicks when zoomed into PROJECTS view
    if (this.controller.state === 'PROJECTS') {
      const raycaster = this.experience.raycaster.raycaster;
      const mouse = this.experience.raycaster.mouse;
      raycaster.setFromCamera(mouse, this.experience.camera.instance);
      const hits = raycaster.intersectObjects(this.arcadeProjectHitboxes);

      if (hits.length > 0) {
        document.body.style.cursor = 'pointer';
        if (window.experience.raycaster.clicked) {
          window.experience.raycaster.clicked = false;
          const idx = hits[0].object.userData.projectIndex;
          this.triggerArcadeTransition(idx);
          const sfx = this.resources.items.clickSfx;
          if (sfx && typeof sfx.play === 'function') sfx.play();
        }
      } else {
        document.body.style.cursor = 'default';
      }
    }
  }
}
