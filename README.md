# ☕ Neon Coffee Co. — 3D Interactive Portfolio

> A single-page **3D interactive portfolio** styled as a **Cozy Cyberpunk Coffee Cart & Retro Arcade** at night.  
> Every portfolio section (About, Projects, Resume, Contact) is a **clickable 3D object** inside the scene.

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?logo=vercel)](https://vercel.com)
[![Three.js](https://img.shields.io/badge/Three.js-r139-blue)](https://threejs.org)
[![Webpack](https://img.shields.io/badge/Webpack-5-blueviolet)](https://webpack.js.org)

---

## 🎮 Features

- 🌃 **Procedural neon cyberpunk scene** — built entirely with Three.js primitives
- ☕ **Coffee cart + 🕹 arcade cabinet + 📞 payphone** as interactive portfolio sections
- 🌧 **Live rain particle system** (3,000 particles)
- 🌆 **City skyline backdrop** with lit windows & rooftop neon signs
- ⭐ **Star field + Moon** with atmospheric fog
- 💡 **Fairy light strings**, animated neon flicker, puddle reflections
- 🎬 **Cinematic camera intro** with OrbitControls on HOME view
- 🖥 **Canvas-rendered CRT screens** with scanlines on every prop
- 🔊 **Howler.js ambient audio** + click SFX (mutable)
- ✨ **GSAP animations** — pressure gauge needle, breathing machine, floating payphone
- 🌸 **Selective Bloom** post-processing via the `postprocessing` package
- 📐 **Performance tier system** — auto-detects GPU tier and scales effects

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| 3D Engine | [Three.js r139](https://threejs.org) (vanilla, no React) |
| Animations | [GSAP 3](https://gsap.com) |
| Audio | [Howler.js](https://howlerjs.com) |
| Post-Processing | [postprocessing](https://github.com/pmndrs/postprocessing) |
| Bundler | [Webpack 5](https://webpack.js.org) + Babel |
| Deployment | [Vercel](https://vercel.com) |

---

## 🛠 Local Development

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:8082)
npm run dev

# Production build → ./dist/
npm run build
```

---

## 📁 Project Structure

```
src/
├── index.html              # Entry HTML with HUD overlay
├── index.css               # Global styles (CRT, HUD, loader)
├── index.js                # Bootstrap + UI event wiring
├── Experience/
│   ├── Experience.js       # Singleton root
│   ├── Camera.js           # Perspective camera + OrbitControls + cinematic intro
│   ├── Renderer.js         # WebGLRenderer + postprocessing bloom composer
│   ├── Controller.js       # State machine (HOME / ABOUT / PROJECTS / RESUME / CONTACT)
│   ├── RayCaster.js        # Click & hover detection on interactive hitboxes
│   ├── Performance.js      # GPU tier detection (FPS sampling)
│   ├── Resources.js        # Asset preloader (audio, textures) with fallback stubs
│   ├── sources.js          # Asset manifest
│   └── World/
│       ├── World.js        # Orchestrates all scene components
│       ├── Environment.js  # Lighting, fog, rain, stars, city skyline, fairy lights
│       ├── CoffeeCartScene.js  # All interactive 3D objects
│       ├── Materials.js    # Shader material factory
│       └── Reflections.js  # Floor grid + Reflector mirror
└── shaders/
    ├── hologramShaders/    # Steam hologram point shader
    ├── chromaShaders/      # Chroma-key video shader
    ├── transitionShaders/  # Slide transition for arcade screen
    ├── bigScreenShaders/   # CRT scanline screen shader
    └── bloomShaders/       # Fresnel glow shader
```

---

## 🌐 Deploy to Vercel

The repo includes a `vercel.json` config. Simply:

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import the GitHub repo
3. Vercel auto-detects settings from `vercel.json` — hit **Deploy**

No extra configuration needed.

---

## 📸 Scene Objects

| Object | Portfolio Section | Location |
|---|---|---|
| ☕ Espresso Machine | **About Me** | Centre of cart counter |
| 🕹 Arcade Cabinet | **Projects** | Left of cart |
| 📋 Menu Chalkboard | **Resume** | Back wall |
| 📞 Neon Payphone | **Contact** | Right of cart |

---

*Built with ❤️ and ☕ by [@poojaraniswain123](https://github.com/poojaraniswain123)*
