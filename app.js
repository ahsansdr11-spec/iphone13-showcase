(() => {
  'use strict';

  // --- AUDIO & SFX ENGINE ---
  const bgmAudio = document.getElementById('bgm-audio');
  const sfxClick = document.getElementById('sfx-click');
  const sfxSelect = document.getElementById('sfx-select');
  const sfxWhoosh = document.getElementById('sfx-whoosh');
  const soundToggle = document.getElementById('sound-toggle');
  const soundLabel = soundToggle?.querySelector('.sound-label');

  let soundEnabled = false;
  if (bgmAudio) bgmAudio.volume = 0.32;
  if (sfxClick) sfxClick.volume = 0.65;
  if (sfxSelect) sfxSelect.volume = 0.65;
  if (sfxWhoosh) sfxWhoosh.volume = 0.55;

  function playSfx(type) {
    if (!soundEnabled) return;
    const map = { click: sfxClick, select: sfxSelect, whoosh: sfxWhoosh };
    const el = map[type];
    if (!el) return;
    try {
      el.currentTime = 0;
      el.play().catch(() => {});
    } catch (_) {}
  }

  soundToggle?.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    if (soundLabel) soundLabel.textContent = soundEnabled ? 'Sound On' : 'Sound Off';
    if (soundEnabled) {
      bgmAudio?.play().catch(() => {});
      playSfx('select');
    } else {
      bgmAudio?.pause();
    }
  });

  // --- STATE ---
  const state = {
    finish: 'Midnight',
    storage: '128GB',
    price: 599
  };

  function updateSummary() {
    const sel = document.getElementById('summary-selection');
    const pr = document.getElementById('summary-price');
    if (sel) sel.textContent = `iPhone 13 · ${state.finish} · ${state.storage}`;
    if (pr) pr.textContent = `$${state.price}`;
  }

  // --- HERO ENTRANCE ---
  if (window.gsap) {
    gsap.from('[data-hero-anim]', {
      y: 26,
      opacity: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform'
    });
  }

  // --- THREE.JS 3D IPHONE 13 STUDIO ---
  const canvas = document.getElementById('three-canvas');
  const stageEl = canvas?.parentElement;
  const stageGlow = document.getElementById('stage-glow');

  let phoneGroup = null;
  let frameMaterial = null;
  let backGlassMaterial = null;
  let bumpMaterial = null;
  let camera = null;
  let controls = null;

  const cameraPresets = {
    hero: { pos: [0.18, 0.06, 0.28], target: [0, 0, 0], label: 'Hero Orbit' },
    camera: { pos: [-0.14, 0.08, -0.22], target: [-0.015, 0.04, -0.01], label: 'Camera Bump' },
    edge: { pos: [0.28, 0.01, 0.04], target: [0, 0, 0], label: 'Flat Edge' },
    front: { pos: [0, 0.0, 0.28], target: [0, 0, 0], label: 'Display' }
  };

  function roundedRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function createScreenTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    const ctx = c.getContext('2d');

    // Vibrant iPhone 13 OLED Wallpaper gradient
    const bg = ctx.createLinearGradient(0, 0, 512, 1024);
    bg.addColorStop(0, '#04122b');
    bg.addColorStop(0.38, '#0b3b75');
    bg.addColorStop(0.68, '#1e88e5');
    bg.addColorStop(1, '#040914');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 1024);

    // Sculpted light ribbon
    const orb1 = ctx.createRadialGradient(340, 320, 20, 340, 320, 310);
    orb1.addColorStop(0, 'rgba(124, 210, 255, 0.92)');
    orb1.addColorStop(0.45, 'rgba(0, 113, 227, 0.5)');
    orb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, 512, 1024);

    const orb2 = ctx.createRadialGradient(130, 740, 20, 130, 740, 290);
    orb2.addColorStop(0, 'rgba(255, 160, 180, 0.65)');
    orb2.addColorStop(0.5, 'rgba(56, 189, 248, 0.25)');
    orb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, 512, 1024);

    // iOS Lock Screen Clock
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.font = '700 108px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('9:41', 256, 225);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.font = '500 24px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Super Retina XDR', 256, 268);

    // Home indicator
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.roundRect(176, 982, 160, 8, 4);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildIPhone13Model() {
    const group = new THREE.Group();

    const W = 0.0715;
    const H = 0.1467;
    const D = 0.00765;
    const R = 0.0115;

    frameMaterial = new THREE.MeshStandardMaterial({
      color: 0x1f2024,
      metalness: 0.88,
      roughness: 0.24
    });

    backGlassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1b1c20,
      metalness: 0.12,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06
    });

    bumpMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x25272c,
      metalness: 0.25,
      roughness: 0.28,
      clearcoat: 0.6
    });

    // 1. Flat-edge aluminum chassis
    const bodyShape = roundedRectShape(W, H, R);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: D,
      bevelEnabled: true,
      bevelThickness: 0.0005,
      bevelSize: 0.0004,
      bevelSegments: 4,
      curveSegments: 24
    });
    bodyGeo.translate(0, 0, -D / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, frameMaterial);
    group.add(bodyMesh);

    // 2. Back glass plate
    const backShape = roundedRectShape(W - 0.0022, H - 0.0022, R - 0.001);
    const backGeo = new THREE.ShapeGeometry(backShape, 20);
    const backMesh = new THREE.Mesh(backGeo, backGlassMaterial);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -D / 2 - 0.00055;
    group.add(backMesh);

    // 3. Front Ceramic Shield Bezel + OLED Display
    const bezelShape = roundedRectShape(W - 0.0018, H - 0.0018, R - 0.0008);
    const bezelMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(bezelShape, 20),
      new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.15, metalness: 0.1 })
    );
    bezelMesh.position.z = D / 2 + 0.00055;
    group.add(bezelMesh);

    const screenShape = roundedRectShape(W - 0.0052, H - 0.0052, R - 0.002);
    const screenGeo = new THREE.ShapeGeometry(screenShape, 20);
    // Normalize UVs for ShapeGeometry
    const pos = screenGeo.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = (pos.getX(i) + (W - 0.0052) / 2) / (W - 0.0052);
      uvs[i * 2 + 1] = (pos.getY(i) + (H - 0.0052) / 2) / (H - 0.0052);
    }
    screenGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

    const screenMat = new THREE.MeshStandardMaterial({
      map: createScreenTexture(),
      emissive: 0xffffff,
      emissiveMap: createScreenTexture(),
      emissiveIntensity: 0.55,
      roughness: 0.12
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.z = D / 2 + 0.00072;
    group.add(screenMesh);

    // Notch
    const notchShape = roundedRectShape(0.023, 0.0048, 0.0022);
    const notchMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(notchShape, 12),
      new THREE.MeshBasicMaterial({ color: 0x050507 })
    );
    notchMesh.position.set(0, H / 2 - 0.0046, D / 2 + 0.00085);
    group.add(notchMesh);

    // 4. Iconic iPhone 13 Diagonal Dual-Camera Plateau (back top-left when viewed from back -> +X, +Y in back space)
    const bumpSize = 0.0305;
    const bumpShape = roundedRectShape(bumpSize, bumpSize, 0.0068);
    const bumpGeo = new THREE.ExtrudeGeometry(bumpShape, {
      depth: 0.0018,
      bevelEnabled: true,
      bevelThickness: 0.0003,
      bevelSize: 0.0003,
      bevelSegments: 3
    });
    const bumpMesh = new THREE.Mesh(bumpGeo, bumpMaterial);
    bumpMesh.rotation.y = Math.PI;
    bumpMesh.position.set(W / 2 - bumpSize / 2 - 0.0055, H / 2 - bumpSize / 2 - 0.0055, -D / 2 - 0.0005);
    group.add(bumpMesh);

    // Diagonal lenses
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x3a3d45, metalness: 0.92, roughness: 0.2 });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x05070e,
      metalness: 0.2,
      roughness: 0.05,
      clearcoat: 1.0
    });
    const innerGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0c2448,
      metalness: 0.9,
      roughness: 0.1
    });

    const cx = W / 2 - bumpSize / 2 - 0.0055;
    const cy = H / 2 - bumpSize / 2 - 0.0055;
    const lensOffsets = [
      [cx + 0.0068, cy + 0.0068], // Top-left (from back view)
      [cx - 0.0068, cy - 0.0068]  // Bottom-right (diagonal!)
    ];

    lensOffsets.forEach(([lx, ly]) => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.0062, 0.0064, 0.0014, 32), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(lx, ly, -D / 2 - 0.0028);
      group.add(ring);

      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.0015, 32), lensMat);
      glass.rotation.x = Math.PI / 2;
      glass.position.set(lx, ly, -D / 2 - 0.0029);
      group.add(glass);

      const optic = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0024, 0.0016, 24), innerGlassMat);
      optic.rotation.x = Math.PI / 2;
      optic.position.set(lx, ly, -D / 2 - 0.0030);
      group.add(optic);
    });

    // True Tone Flash
    const flash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0024, 0.0024, 0.0008, 24),
      new THREE.MeshStandardMaterial({ color: 0xf6e6c2, emissive: 0x443a20, roughness: 0.2 })
    );
    flash.rotation.x = Math.PI / 2;
    flash.position.set(cx - 0.0072, cy + 0.0072, -D / 2 - 0.0022);
    group.add(flash);

    // Side buttons
    const btnGeo = new THREE.BoxGeometry(0.0012, 0.015, 0.0024);
    const powerBtn = new THREE.Mesh(btnGeo, frameMaterial);
    powerBtn.position.set(W / 2 + 0.0005, 0.018, 0);
    group.add(powerBtn);

    const volUp = new THREE.Mesh(new THREE.BoxGeometry(0.0012, 0.011, 0.0024), frameMaterial);
    volUp.position.set(-W / 2 - 0.0005, 0.025, 0);
    group.add(volUp);

    const volDown = new THREE.Mesh(new THREE.BoxGeometry(0.0012, 0.011, 0.0024), frameMaterial);
    volDown.position.set(-W / 2 - 0.0005, 0.010, 0);
    group.add(volDown);

    return group;
  }

  function init3DStudio() {
    if (!canvas || !window.THREE) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new THREE.Scene();

    const width = stageEl.clientWidth || 640;
    const height = stageEl.clientHeight || 560;
    camera = new THREE.PerspectiveCamera(36, width / height, 0.01, 20);
    camera.position.set(...cameraPresets.hero.pos);

    controls = new THREE.OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.1;

    // Studio Lighting Rig
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(2.5, 3.5, 3.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7cc4ff, 1.8);
    rimLight.position.set(-3.0, 1.5, -2.5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xffffff, 1.2, 10);
    fillLight.position.set(0, -2.2, 2.0);
    scene.add(fillLight);

    phoneGroup = buildIPhone13Model();
    scene.add(phoneGroup);

    function resize() {
      const w = stageEl.clientWidth || 640;
      const h = stageEl.clientHeight || 560;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    function animate() {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();
  }

  init3DStudio();

  // Finish Swatches
  const swatches = document.querySelectorAll('.swatch');
  const finishNameEl = document.getElementById('finish-name');

  swatches.forEach((btn) => {
    btn.addEventListener('click', () => {
      swatches.forEach((s) => {
        s.classList.remove('is-active');
        s.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-checked', 'true');

      const finish = btn.dataset.finish;
      const hex = btn.dataset.hex;
      const glow = btn.dataset.glow;

      state.finish = finish;
      if (finishNameEl) finishNameEl.textContent = finish;
      if (stageGlow && glow) stageGlow.style.background = glow;
      updateSummary();

      if (window.THREE && frameMaterial && backGlassMaterial && bumpMaterial) {
        const targetColor = new THREE.Color(hex);
        const glassColor = targetColor.clone().lerp(new THREE.Color(0xffffff), 0.08);
        const bumpColor = targetColor.clone().lerp(new THREE.Color(0xffffff), 0.14);

        [
          [frameMaterial.color, targetColor],
          [backGlassMaterial.color, glassColor],
          [bumpMaterial.color, bumpColor]
        ].forEach(([src, dst]) => {
          if (window.gsap) {
            gsap.to(src, { r: dst.r, g: dst.g, b: dst.b, duration: 0.45, ease: 'power2.out' });
          } else {
            src.copy(dst);
          }
        });
      }

      playSfx('select');
    });
  });

  // Camera Angle Presets
  const angleBtns = document.querySelectorAll('.pill-btn[data-angle]');
  const angleNameEl = document.getElementById('angle-name');

  function moveCameraTo(key) {
    const preset = cameraPresets[key];
    if (!preset || !camera || !controls) return;
    controls.autoRotate = key === 'hero';
    if (angleNameEl) angleNameEl.textContent = preset.label;
    if (window.gsap) {
      gsap.to(camera.position, {
        x: preset.pos[0],
        y: preset.pos[1],
        z: preset.pos[2],
        duration: 0.85,
        ease: 'power3.out'
      });
      gsap.to(controls.target, {
        x: preset.target[0],
        y: preset.target[1],
        z: preset.target[2],
        duration: 0.85,
        ease: 'power3.out'
      });
    } else {
      camera.position.set(...preset.pos);
    }
  }

  angleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      angleBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      moveCameraTo(btn.dataset.angle);
      playSfx('whoosh');
    });
  });

  document.getElementById('reset-orbit-btn')?.addEventListener('click', () => {
    angleBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.angle === 'hero'));
    moveCameraTo('hero');
    playSfx('click');
  });

  // --- CAMERA RACK FOCUS & PHOTOGRAPHIC STYLES ---
  const cinVideo = document.getElementById('cinematic-video');
  const reticle = document.getElementById('focus-reticle');
  const apertureReadout = document.getElementById('aperture-readout');

  const focusBtns = document.querySelectorAll('[data-focus]');
  const styleBtns = document.querySelectorAll('[data-style]');

  let currentStyleFilter = '';

  function applyVideoFilters(isBack) {
    if (!cinVideo) return;
    cinVideo.classList.toggle('rack-back', isBack);
    cinVideo.style.filter = isBack ? `${currentStyleFilter} blur(1.4px)` : currentStyleFilter;
  }

  let focusIsBack = false;
  focusBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      focusBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      focusIsBack = btn.dataset.focus === 'back';
      reticle?.classList.toggle('is-back', focusIsBack);
      if (apertureReadout) apertureReadout.textContent = focusIsBack ? 'f/2.8' : 'f/1.6';
      applyVideoFilters(focusIsBack);
      playSfx('click');
    });
  });

  const styleFilterMap = {
    standard: 'contrast(1) saturate(1)',
    contrast: 'contrast(1.22) brightness(0.95)',
    vibrant: 'saturate(1.35) contrast(1.06)',
    warm: 'sepia(0.18) saturate(1.18) brightness(1.02)'
  };

  styleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      styleBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      currentStyleFilter = styleFilterMap[btn.dataset.style] || '';
      applyVideoFilters(focusIsBack);
      playSfx('select');
    });
  });

  // --- A15 BIONIC TELEMETRY TABS ---
  const archData = {
    cpu: {
      number: '+50%',
      label: 'Faster CPU vs. competition',
      desc: 'Two high-performance cores tackle demanding computational photography and 4K Dolby Vision encoding, while four efficiency cores handle everyday tasks at minimal draw.',
      bar: '92%'
    },
    gpu: {
      number: '+30%',
      label: 'Faster 4-core Metal graphics',
      desc: 'Hardware-accelerated shaders and lossless compression deliver fluid console-grade frame rates in demanding 3D titles without thermal throttling.',
      bar: '84%'
    },
    neural: {
      number: '15.8T',
      label: 'Operations per second (16-core)',
      desc: 'Dedicated machine-learning silicon drives real-time Cinematic mode depth mapping, Live Text recognition, and Smart HDR 4 multi-subject tone mapping.',
      bar: '98%'
    }
  };

  const archTabs = document.querySelectorAll('.arch-tab');
  const archNum = document.getElementById('arch-number');
  const archLabel = document.getElementById('arch-label');
  const archDesc = document.getElementById('arch-desc');
  const archBar = document.getElementById('arch-bar');

  archTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      archTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      const d = archData[tab.dataset.arch];
      if (d) {
        if (archNum) archNum.textContent = d.number;
        if (archLabel) archLabel.textContent = d.label;
        if (archDesc) archDesc.textContent = d.desc;
        if (archBar) archBar.style.width = d.bar;
      }
      playSfx('select');
    });
  });

  // --- SUPER RETINA XDR BRIGHTNESS SLIDER ---
  const nitsSlider = document.getElementById('nits-slider');
  const nitsReadout = document.getElementById('nits-readout');
  const displayShowcase = document.getElementById('display-showcase');

  nitsSlider?.addEventListener('input', () => {
    const val = Number(nitsSlider.value);
    const mode = val >= 1000 ? 'HDR Peak' : val >= 800 ? 'Outdoor Typical' : 'Indoor';
    if (nitsReadout) nitsReadout.textContent = `${val} nits (${mode})`;
    if (displayShowcase) {
      const b = 0.8 + ((val - 400) / 800) * 0.45;
      const c = 0.96 + ((val - 400) / 800) * 0.14;
      displayShowcase.style.filter = `brightness(${b.toFixed(2)}) contrast(${c.toFixed(2)})`;
    }
  });

  // --- STORAGE & RESERVE CONFIGURATOR ---
  const storageCards = document.querySelectorAll('.storage-card');
  storageCards.forEach((card) => {
    card.addEventListener('click', () => {
      storageCards.forEach((c) => c.classList.remove('is-active'));
      card.classList.add('is-active');
      state.storage = card.dataset.gb;
      state.price = Number(card.dataset.price);
      updateSummary();
      playSfx('select');
    });
  });

  const reserveBtn = document.getElementById('reserve-btn');
  const reserveToast = document.getElementById('reserve-toast');
  const toastDetail = document.getElementById('toast-detail');

  reserveBtn?.addEventListener('click', () => {
    if (toastDetail) {
      toastDetail.textContent = `iPhone 13 ${state.finish} (${state.storage}) — $${state.price} queued for pickup.`;
    }
    if (reserveToast) reserveToast.hidden = false;
    playSfx('whoosh');
  });

  // --- FILM MODAL ---
  const filmModal = document.getElementById('film-modal');
  const modalVideo = document.getElementById('modal-video');
  const watchFilmBtn = document.getElementById('watch-film-btn');
  const filmCloseBtn = document.getElementById('film-close');
  const filmBackdrop = document.getElementById('film-backdrop');

  function openModal() {
    if (!filmModal) return;
    filmModal.hidden = false;
    modalVideo?.play().catch(() => {});
    playSfx('whoosh');
  }

  function closeModal() {
    if (!filmModal) return;
    filmModal.hidden = true;
    modalVideo?.pause();
    playSfx('click');
  }

  watchFilmBtn?.addEventListener('click', openModal);
  filmCloseBtn?.addEventListener('click', closeModal);
  filmBackdrop?.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && filmModal && !filmModal.hidden) closeModal();
  });
})();
