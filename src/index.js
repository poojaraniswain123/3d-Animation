import './index.css';
import Experience from './Experience/Experience.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.querySelector('#webgl-canvas');
  const experience = new Experience(canvas);

  // ── DOM refs ──────────────────────────────────────────────────
  const loaderOverlay  = document.getElementById('loader-overlay');
  const progressBar    = document.getElementById('loader-progress-bar');
  const percentageText = document.getElementById('loader-percentage');
  const logText        = document.getElementById('loader-log');
  const startBtn       = document.getElementById('btn-start');
  const subtitleText   = document.getElementById('loader-subtitle');

  const backBtn        = document.getElementById('btn-back');
  const audioToggleBtn = document.getElementById('btn-audio-toggle');
  const menuButtons    = document.querySelectorAll('.hud-menu-btn');
  const hintText       = document.getElementById('hud-hint');
  const sectionLabel   = document.getElementById('hud-section-label');

  const SECTION_NAMES = {
    ABOUT:    '// DEVELOPER.EXE',
    PROJECTS: '// PROJECTS.ROM',
    RESUME:   '// RÉSUMÉ.EXE',
    CONTACT:  '// DIAL_CONNECTION',
  };

  let audioMuted = false;

  // Themed boot log messages
  const logs = [
    'DECRYPTING FIRMWARE CORE...',
    'CONNECTING LIQUID WATER INTAKE...',
    'WARMING ESPRESSO STEAM BOILERS...',
    'TUNING COFFEE GRINDER CALIBRATOR...',
    'MOUNTING RETRO ARCADE ROM CHIPS...',
    'SYNCHRONIZING CRT GRID EMITTERS...',
    'ENABLING NEON SIGN LIGHTING GRIDS...',
    'COFFEE CONSOLE READY.',
  ];

  // ── Loading Events ────────────────────────────────────────────
  experience.resources.on('progress', (percentage) => {
    progressBar.style.width = `${percentage}%`;
    percentageText.textContent = `${String(Math.round(percentage)).padStart(2, '0')}%`;
    const idx = Math.min(Math.floor((percentage / 100) * logs.length), logs.length - 1);
    logText.textContent = logs[idx];
    // Update aria
    const progressEl = document.querySelector('[role="progressbar"]');
    if (progressEl) progressEl.setAttribute('aria-valuenow', percentage);
  });

  experience.resources.on('ready', () => {
    subtitleText.textContent = 'SYSTEM STATUS: ONLINE. AWAITING OPERATOR INPUT.';
    startBtn.textContent = 'ENTER SYSTEM';
    startBtn.removeAttribute('disabled');
    startBtn.classList.add('ready');
  });

  // ── START Click ───────────────────────────────────────────────
  startBtn.addEventListener('click', () => {
    if (!startBtn.classList.contains('ready')) return;

    // Click SFX
    const sfx = experience.resources.items.clickSfx;
    if (sfx && typeof sfx.play === 'function') sfx.play();

    // Fade out loader
    loaderOverlay.classList.add('fade-out');

    // Start ambient audio (requires user gesture for browser unlock)
    if (experience.world && typeof experience.world.startAudio === 'function') {
      experience.world.startAudio();
    }

    // Show HUD
    document.getElementById('hud-overlay').classList.add('hud-overlay-active');

    // Cinematic camera intro
    if (experience.camera && typeof experience.camera.intro === 'function') {
      experience.camera.intro();
    }
  });

  // ── NAV Menu Buttons ──────────────────────────────────────────
  menuButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const section = btn.getAttribute('data-section');
      const sfx = experience.resources.items.clickSfx;
      if (sfx && typeof sfx.play === 'function') sfx.play();
      if (experience.controller) experience.controller.changeState(section);
    });
  });

  // ── Back Button ───────────────────────────────────────────────
  backBtn.addEventListener('click', () => {
    const sfx = experience.resources.items.clickSfx;
    if (sfx && typeof sfx.play === 'function') sfx.play();
    if (experience.controller) experience.controller.changeState('HOME');
  });

  // ── Audio Toggle ──────────────────────────────────────────────
  audioToggleBtn.addEventListener('click', () => {
    const music = experience.resources.items.ambientMusic;
    audioMuted = !audioMuted;
    if (music && typeof music.mute === 'function') music.mute(audioMuted);

    if (audioMuted) {
      audioToggleBtn.classList.add('muted');
      audioToggleBtn.innerHTML = '<span class="audio-icon" aria-hidden="true">🔇</span> MUTED';
    } else {
      audioToggleBtn.classList.remove('muted');
      audioToggleBtn.innerHTML = '<span class="audio-icon" aria-hidden="true">🔊</span> AUDIO ON';
    }
  });

  // ── State Change → update HUD ─────────────────────────────────
  experience.controller.on('stateChange', (state) => {
    // Nav pill active state
    menuButtons.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-section') === state.toLowerCase());
    });

    if (state === 'HOME') {
      backBtn.classList.remove('visible');
      if (hintText) hintText.style.opacity = '1';
      if (sectionLabel) sectionLabel.classList.remove('visible');
    } else {
      backBtn.classList.add('visible');
      if (hintText) hintText.style.opacity = '0';
      // Show section label
      if (sectionLabel) {
        sectionLabel.textContent = SECTION_NAMES[state] || state;
        sectionLabel.classList.add('visible');
      }
    }
  });
});
