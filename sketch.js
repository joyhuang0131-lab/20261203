// ==========================================
// 自動建立容器與版面樣式（相容 p5.js Web Editor 預設 index.html）
// ==========================================
(function initLayout() {
  const style = document.createElement('style');
  style.textContent = `
    html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #8fd3e0; touch-action: none; user-select: none; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    #three-container, #p5-container { position: fixed; top: 0; left: 0; width: 100%; height: 100%; }
    #three-container { z-index: 1; }
    #p5-container { z-index: 2; pointer-events: auto; }

    /* 開局角色自訂覆蓋層 */
    #customizer-overlay {
      position: fixed;
      inset: 0;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding: 20px 32px;
      box-sizing: border-box;
      background: linear-gradient(90deg, rgba(143,211,224,0.12) 0%, rgba(15,23,42,0.45) 100%);
      pointer-events: auto;
    }
    #customizer-card {
      width: min(440px, 100%);
      max-height: 92vh;
      overflow-y: auto;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(10px);
      border-radius: 22px;
      padding: 22px 24px;
      box-shadow: 0 18px 45px rgba(15, 23, 42, 0.25);
      color: #1e293b;
      user-select: auto;
    }
    #customizer-card h2 {
      margin: 0 0 4px 0;
      font-size: 20px;
      color: #0f172a;
    }
    #customizer-card .sub {
      margin: 0 0 14px 0;
      font-size: 12.5px;
      color: #64748b;
    }
    .cust-group {
      margin-bottom: 13px;
    }
    .cust-label {
      display: block;
      font-size: 12.5px;
      font-weight: 700;
      color: #334155;
      margin-bottom: 6px;
    }
    .cust-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }
    .cust-btn {
      border: 2px solid #e2e8f0;
      background: #f8fafc;
      color: #334155;
      border-radius: 10px;
      padding: 7px 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
    }
    .cust-btn:hover {
      border-color: #93c5fd;
      background: #eff6ff;
    }
    .cust-btn.active {
      border-color: #0284c7;
      background: #e0f2fe;
      color: #0369a1;
      box-shadow: 0 2px 6px rgba(2, 132, 199, 0.18);
    }
    .color-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 1px solid rgba(0,0,0,0.18);
      flex-shrink: 0;
    }
    .nick-row {
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
    }
    #nickname-input {
      width: 100%;
      box-sizing: border-box;
      padding: 10px 14px;
      font-size: 14px;
      border: 2px solid #cbd5e1;
      border-radius: 12px;
      outline: none;
      transition: border-color 0.15s;
    }
    #nickname-input:focus {
      border-color: #0284c7;
    }
    #nick-hint {
      font-size: 11.5px;
      color: #e11d48;
      margin-top: 5px;
      min-height: 16px;
    }
    #start-game-btn {
      width: 100%;
      margin-top: 8px;
      padding: 12px;
      border: none;
      border-radius: 14px;
      font-size: 15px;
      font-weight: 700;
      color: #ffffff;
      background: #94a3b8;
      cursor: not-allowed;
      transition: all 0.2s ease;
    }
    #start-game-btn.ready {
      background: linear-gradient(135deg, #0284c7, #2563eb);
      cursor: pointer;
      box-shadow: 0 6px 18px rgba(37, 99, 235, 0.35);
    }
    #start-game-btn.ready:hover {
      transform: translateY(-1px);
    }
    @media (max-width: 720px) {
      #customizer-overlay {
        align-items: flex-end;
        justify-content: center;
        padding: 12px;
      }
      #customizer-card {
        max-height: 62vh;
        padding: 16px 18px;
      }
    }
  `;
  document.head.appendChild(style);

  if (!document.getElementById('three-container')) {
    const div3 = document.createElement('div');
    div3.id = 'three-container';
    document.body.appendChild(div3);
  }
  if (!document.getElementById('p5-container')) {
    const divP5 = document.createElement('div');
    divP5.id = 'p5-container';
    document.body.appendChild(divP5);
  }
})();

// ==========================================
// 無版權雙曲目療癒輕音樂引擎（白天：島嶼微風 / 黑夜：星夜搖籃曲）
// ==========================================
const LightBGM = (() => {
  let ctx = null;
  let masterGain = null;
  let timerId = null;
  let isPlaying = false;
  let userMuted = false;
  let currentTheme = 'day';
  let step = 0;

  const TRACKS = {
    day: {
      interval: 340,
      noteDuration: 0.85,
      noteVol: 0.23,
      filterFreq: 1650,
      harmonicGain: 0.14,
      melody: [
        523.25, 0, 659.25, 783.99,  659.25, 0, 587.33, 523.25,
        440.00, 0, 523.25, 659.25,  587.33, 0, 0,      0,
        349.23, 0, 440.00, 523.25,  659.25, 0, 587.33, 523.25,
        587.33, 0, 659.25, 587.33,  523.25, 0, 0,      0
      ],
      chords: [
        [261.63, 329.63, 392.00, 493.88],
        [220.00, 261.63, 329.63, 392.00],
        [174.61, 220.00, 261.63, 329.63],
        [196.00, 246.94, 293.66, 329.63]
      ]
    },
    night: {
      interval: 480,
      noteDuration: 1.45,
      noteVol: 0.21,
      filterFreq: 950,
      harmonicGain: 0.06,
      melody: [
        440.00, 0, 523.25, 659.25,  587.33, 0, 440.00, 0,
        392.00, 0, 440.00, 523.25,  349.23, 0, 0,      0,
        329.63, 0, 392.00, 440.00,  523.25, 0, 440.00, 392.00,
        349.23, 0, 329.63, 293.66,  349.23, 0, 0,      0
      ],
      chords: [
        [174.61, 220.00, 261.63, 329.63],
        [146.83, 174.61, 220.00, 261.63],
        [116.54, 174.61, 220.00, 261.63],
        [130.81, 196.00, 246.94, 293.66]
      ]
    }
  };

  function initContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.28;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
  }

  function playNote(freq, track) {
    if (!ctx || !masterGain || freq <= 0) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const subGain = ctx.createGain();
    subGain.gain.value = track.harmonicGain;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(track.filterFreq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(track.noteVol, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + track.noteDuration);

    osc1.connect(filter);
    osc2.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + track.noteDuration + 0.06);
    osc2.stop(now + track.noteDuration + 0.06);
  }

  function playChordPad(freqs, duration, filterFreq) {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;

    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(filterFreq, 780), now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.055, now + 0.45);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(env);
      env.connect(masterGain);

      osc.start(now);
      osc.stop(now + duration + 0.06);
    });
  }

  function tick() {
    if (!isPlaying || userMuted) return;
    const track = TRACKS[currentTheme];
    const idx = step % track.melody.length;

    if (idx % 8 === 0) {
      const chordIdx = Math.floor(idx / 8) % track.chords.length;
      const padDuration = (track.interval * 8) / 1000 + 0.25;
      playChordPad(track.chords[chordIdx], padDuration, track.filterFreq);
    }

    const note = track.melody[idx];
    if (note > 0) {
      playNote(note, track);
    }
    step++;
  }

  function start() {
    if (userMuted) return;
    initContext();
    stop();
    isPlaying = true;
    tick();
    timerId = setInterval(tick, TRACKS[currentTheme].interval);
  }

  function stop() {
    isPlaying = false;
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function setTheme(theme) {
    if (currentTheme === theme) return;
    currentTheme = theme;
    step = 0;
    if (isPlaying && !userMuted) {
      start();
    }
  }

  function toggle() {
    if (isPlaying) {
      userMuted = true;
      stop();
    } else {
      userMuted = false;
      start();
    }
  }

  function autoStartOnInteraction() {
    if (!userMuted && !isPlaying) {
      start();
    } else if (ctx && ctx.state === 'suspended' && !userMuted) {
      ctx.resume();
    }
  }

  return {
    toggle,
    setTheme,
    autoStartOnInteraction,
    getStatus: () => ({
      isPlaying: isPlaying && ctx && ctx.state === 'running',
      userMuted,
      theme: currentTheme
    })
  };
})();

// 動態載入 Three.js
import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js').then((THREE) => {
  // ==========================================
  // 1. 統一調色盤
  // ==========================================
  const C = {
    waterDay: 0x8fd3e0,
    waterNight: 0x12263a,
    platformBase: 0xd8d3c8,
    templeRed: 0xc84b31,
    templeGold: 0xf2c230,
    brick: 0xb55d4c,
    skyBlue: 0x38bdf8,
    nouBlue: 0x2b6cb0,
    mrtOrange: 0xf59e0b,
    mrtBlue: 0x3b82f6,
    trackRed: 0xc95b45,
    orange: 0xe8743b,
    yellow: 0xf2c230,
    white: 0xfaf9f5,
    dark: 0x3a3f47,
    road: 0x555b66,
    leaves: [0x9cc77a, 0x86b86a, 0xb3d68f],
    stampPending: 0xe8743b,
    stampDone: 0x4caf50
  };

  // ==========================================
  // 2. Three.js 場景、攝影機、燈光設定
  // ==========================================
  const threeContainer = document.getElementById('three-container');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.waterDay);
  scene.fog = new THREE.FogExp2(C.waterDay, 0.005);

  let viewSize = window.innerWidth < 600 ? 34 : 26;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 300);

  let camYaw = Math.PI / 4;
  let camPitch = 0.615;
  const CAM_DIST = 55;

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  threeContainer.appendChild(renderer.domElement);

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x9fbfa0, 1.45);
  scene.add(hemiLight);

  const sun = new THREE.DirectionalLight(0xfff2dd, 1.65);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;
  const d = 48;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 140;
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  scene.add(sun.target);

  // ==========================================
  // 3. 程式化貼圖工具
  // ==========================================
  function canvasTex(type, repeatX = 4, repeatY = 4) {
    const cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 128;
    const ctx = cv.getContext('2d');

    if (type === 'templeTile') {
      ctx.fillStyle = '#d98a6c';
      ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = '#b8684c';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, 60, 60);
      ctx.strokeRect(66, 2, 60, 60);
      ctx.strokeRect(2, 66, 60, 60);
      ctx.strokeRect(66, 66, 60, 60);
    } else if (type === 'mrtPlaza') {
      ctx.fillStyle = '#e5e2dc';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#d4d0c8';
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillRect(64, 64, 64, 64);
    } else if (type === 'grass') {
      ctx.fillStyle = '#9ec97f';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#8db86e';
      for (let i = 0; i < 18; i++) {
        ctx.fillRect((i * 37) % 120, (i * 53) % 120, 6, 6);
      }
    } else if (type === 'deck') {
      ctx.fillStyle = '#c49a6c';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#a87e52';
      for (let y = 0; y < 128; y += 16) {
        ctx.fillRect(0, y, 128, 3);
      }
    } else if (type === 'campus') {
      ctx.fillStyle = '#d8e2dc';
      ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = '#b7c7be';
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, 120, 120);
      ctx.fillStyle = '#c5d6cc';
      ctx.fillRect(32, 32, 64, 64);
    } else if (type === 'school') {
      ctx.fillStyle = '#a8d38d';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#e2dfd7';
      ctx.fillRect(0, 0, 128, 48);
    } else if (type === 'hazard') {
      ctx.fillStyle = '#f2c230';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#33373d';
      for (let i = -128; i < 256; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 16, 0);
        ctx.lineTo(i - 16, 128);
        ctx.lineTo(i - 32, 128);
        ctx.closePath();
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // ==========================================
  // 4. 三個萬用幾何小工具（box, cyl, ball）
  // ==========================================
  function box(w, h, d, color, x = 0, y = 0, z = 0, parent = scene, emissive = 0x000000) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshLambertMaterial({ color, emissive });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function cyl(rt, rb, h, color, x = 0, y = 0, z = 0, parent = scene, seg = 12) {
    const geo = new THREE.CylinderGeometry(rt, rb, h, seg);
    const mat = new THREE.MeshLambertMaterial({ color });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function ball(r, color, x = 0, y = 0, z = 0, parent = scene, detail = 1) {
    const geo = new THREE.IcosahedronGeometry(r, detail);
    const mat = new THREE.MeshLambertMaterial({ color, flatShading: true });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // ==========================================
  // 5. 場景道具與蘆洲地標建築
  // ==========================================
  const walkRects = [];
  const blockRects = [];
  const blockCircles = [];
  const lampHeads = [];
  const stamps = [];

  const waterMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 340),
    new THREE.MeshLambertMaterial({ color: C.waterDay })
  );
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = -0.8;
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  function tree(x, z, scale = 1) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    cyl(0.18, 0.28, 1.5, 0x7c5338, 0, 0.75, 0, g, 8);
    ball(1.1, C.leaves[0], 0, 2.0, 0, g, 1);
    ball(0.85, C.leaves[1], 0.55, 1.75, 0.35, g, 1);
    ball(0.8, C.leaves[2], -0.5, 1.85, -0.3, g, 1);
    scene.add(g);
    blockCircles.push({ x, z, r: 0.55 * scale });
  }

  function bench(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    box(1.6, 0.1, 0.5, 0xb07d52, 0, 0.45, 0, g);
    box(1.6, 0.4, 0.08, 0xb07d52, 0, 0.72, -0.22, g);
    for (const s of [-0.65, 0.65]) box(0.08, 0.45, 0.45, C.dark, s, 0.22, 0, g);
    scene.add(g);
  }

  function lamp(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    cyl(0.07, 0.11, 3.2, C.dark, 0, 1.6, 0, g, 8);
    const head = box(0.42, 0.35, 0.42, 0xfff3b0, 0, 3.3, 0, g);
    lampHeads.push(head);
    scene.add(g);
    blockCircles.push({ x, z, r: 0.35 });
  }

  function bike(x, z, rotY = 0, color = C.orange, parent = scene) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const wheelGeo = new THREE.TorusGeometry(0.32, 0.06, 8, 16);
    const wheelMat = new THREE.MeshLambertMaterial({ color: C.dark });
    for (const wx of [-0.55, 0.55]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, 0.35, 0);
      w.castShadow = true;
      g.add(w);
    }
    box(1.0, 0.08, 0.08, color, 0, 0.55, 0, g);
    box(0.08, 0.55, 0.08, color, -0.2, 0.55, 0, g);
    box(0.08, 0.65, 0.08, color, 0.35, 0.62, 0, g);
    box(0.08, 0.08, 0.45, C.dark, 0.35, 0.92, 0, g);
    parent.add(g);
    return g;
  }

  function buildYonglianTemple(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    box(5.6, 0.4, 4.2, 0x999999, 0, 0.2, 0, g);
    box(4.8, 2.4, 3.2, C.templeRed, 0, 1.6, -0.2, g);
    for (const px of [-1.9, -0.7, 0.7, 1.9]) {
      cyl(0.14, 0.14, 2.4, C.templeGold, px, 1.6, 1.45, g, 10);
    }
    box(5.8, 0.35, 4.2, C.templeGold, 0, 2.95, -0.1, g);
    box(4.2, 0.55, 2.8, C.templeRed, 0, 3.4, -0.2, g);
    box(4.8, 0.3, 3.4, C.templeGold, 0, 3.8, -0.2, g);
    box(0.4, 0.45, 0.3, C.templeGold, -2.8, 3.25, -0.1, g);
    box(0.4, 0.45, 0.3, C.templeGold, 2.8, 3.25, -0.1, g);

    cyl(0.45, 0.38, 0.75, 0xb8860b, 0, 0.5, 2.8, g, 12);
    for (const lx of [-2.3, 2.3]) {
      const lantern = ball(0.28, 0xff4d4d, lx, 2.35, 1.5, g, 1);
      lampHeads.push(lantern);
    }

    box(2.2, 0.9, 1.1, 0xd99b66, -4.6, 0.45, 2.2, g);
    box(2.4, 0.15, 1.3, C.templeRed, -4.6, 2.1, 2.2, g);
    cyl(0.06, 0.06, 1.2, C.dark, -5.6, 1.5, 1.7, g);
    cyl(0.06, 0.06, 1.2, C.dark, -3.6, 1.5, 1.7, g);

    scene.add(g);
    blockRects.push({ minX: x - 3.0, maxX: x + 3.0, minZ: z - 2.3, maxZ: z + 2.1 });
    blockRects.push({ minX: x - 5.8, maxX: x - 3.4, minZ: z + 1.5, maxZ: z + 2.9 });
    blockCircles.push({ x: x, z: z + 2.8, r: 0.75 });
  }

  function buildLuzhouMRT(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    box(3.0, 2.6, 5.4, 0xe8edf2, 6.4, 1.3, 0, g);
    box(3.6, 0.32, 5.8, C.mrtBlue, 6.4, 2.75, 0, g);
    box(0.2, 1.8, 3.6, 0x8fd3e0, 7.92, 1.0, 0, g);

    box(7.8, 0.22, 7.2, C.mrtOrange, 0.2, 2.85, 0, g);
    for (const px of [-3.4, 3.8]) {
      for (const pz of [-3.2, 3.2]) {
        cyl(0.08, 0.08, 2.85, C.dark, px, 1.42, pz, g, 8);
      }
    }

    const egret = new THREE.Group();
    egret.position.set(7.4, 0, 5.4);
    cyl(0.7, 0.85, 0.3, 0x7a828c, 0, 0.15, 0, egret, 12);
    cyl(0.05, 0.05, 1.1, C.orange, -0.15, 0.8, 0, egret, 6);
    cyl(0.05, 0.05, 1.1, C.orange, 0.15, 0.8, 0.1, egret, 6);
    ball(0.48, C.white, 0, 1.5, 0, egret, 1);
    cyl(0.08, 0.14, 0.85, C.white, 0.25, 2.05, 0.15, egret, 8);
    ball(0.22, C.white, 0.38, 2.5, 0.22, egret, 1);
    const beak = cyl(0.01, 0.08, 0.45, C.yellow, 0.65, 2.48, 0.28, egret, 6);
    beak.rotation.z = -Math.PI / 2.2;
    g.add(egret);

    scene.add(g);
    blockRects.push({ minX: x + 4.9, maxX: x + 7.9, minZ: z - 2.7, maxZ: z + 2.7 });
    blockCircles.push({ x: x + 7.4, z: z + 5.4, r: 0.9 });
  }

  function buildLiMansion(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    box(5.8, 1.8, 2.2, C.brick, 0, 0.9, -1.6, g);
    box(6.2, 0.35, 2.6, 0x3b424c, 0, 1.95, -1.6, g);
    box(1.8, 1.5, 3.6, C.brick, -2.2, 0.75, 1.1, g);
    box(2.1, 0.3, 3.9, 0x3b424c, -2.2, 1.62, 1.1, g);
    box(1.8, 1.5, 3.6, C.brick, 2.2, 0.75, 1.1, g);
    box(2.1, 0.3, 3.9, 0x3b424c, 2.2, 1.62, 1.1, g);
    box(0.9, 1.3, 0.15, C.templeGold, 0, 0.65, -0.48, g);

    scene.add(g);
    blockRects.push({ minX: x - 3.1, maxX: x + 3.1, minZ: z - 2.8, maxZ: z - 0.4 });
    blockRects.push({ minX: x - 3.2, maxX: x - 1.2, minZ: z - 0.7, maxZ: z + 3.0 });
    blockRects.push({ minX: x + 1.2, maxX: x + 3.2, minZ: z - 0.7, maxZ: z + 3.0 });
  }

  function buildNationalOpenUniversity(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    box(6.4, 2.8, 3.2, 0xf4f1ea, 0, 1.4, 1.8, g);
    box(6.8, 0.35, 3.6, C.nouBlue, 0, 2.95, 1.8, g);
    for (const wx of [-2.2, -1.1, 0, 1.1, 2.2]) {
      box(0.65, 0.6, 0.15, 0x8fd3e0, wx, 1.9, 0.18, g);
      box(0.65, 0.6, 0.15, 0x8fd3e0, wx, 0.9, 0.18, g);
    }

    box(1.5, 4.2, 1.5, 0xe6dfd3, -3.8, 2.1, 1.5, g);
    box(1.8, 0.35, 1.8, C.templeRed, -3.8, 4.35, 1.5, g);
    cyl(0.45, 0.45, 0.15, C.white, -3.8, 3.4, 0.72, g, 16).rotation.x = Math.PI / 2;

    box(0.6, 1.8, 0.6, C.brick, -1.8, 0.9, -3.2, g);
    box(0.6, 1.8, 0.6, C.brick, 1.8, 0.9, -3.2, g);
    box(4.4, 0.3, 0.7, C.nouBlue, 0, 1.95, -3.2, g);

    scene.add(g);
    blockRects.push({ minX: x - 4.6, maxX: x + 3.4, minZ: z + 0.1, maxZ: z + 3.6 });
    blockRects.push({ minX: x - 2.2, maxX: x - 1.4, minZ: z - 3.6, maxZ: z - 2.8 });
    blockRects.push({ minX: x + 1.4, maxX: x + 2.2, minZ: z - 3.6, maxZ: z - 2.8 });
  }

  function buildSanminHighSchoolAndMRT(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    box(3.0, 2.4, 5.2, 0xe8edf2, 6.4, 1.2, -3.0, g);
    box(3.6, 0.3, 5.6, C.mrtOrange, 6.4, 2.55, -3.0, g);

    box(7.8, 0.2, 6.8, C.mrtBlue, 0.2, 2.75, -3.0, g);
    for (const px of [-3.4, 3.8]) {
      for (const pz of [-6.0, 0.0]) {
        cyl(0.08, 0.08, 2.75, C.dark, px, 1.37, pz, g, 8);
      }
    }

    box(6.8, 2.5, 2.2, 0xf7efe5, 3.6, 1.25, 4.8, g);
    box(7.2, 0.32, 2.5, C.brick, 3.6, 2.65, 4.8, g);
    for (const wx of [1.2, 2.4, 3.6, 4.8, 6.0]) {
      box(0.55, 0.55, 0.12, 0x8fd3e0, wx, 1.75, 3.68, g);
      box(0.55, 0.55, 0.12, 0x8fd3e0, wx, 0.85, 3.68, g);
    }

    box(4.6, 0.06, 5.4, C.trackRed, -3.4, 0.06, 3.6, g);
    box(2.8, 0.07, 3.8, 0x86b86a, -3.4, 0.065, 3.6, g);

    scene.add(g);
    blockRects.push({ minX: x + 4.9, maxX: x + 7.9, minZ: z - 5.6, maxZ: z - 0.4 });
    blockRects.push({ minX: x + 0.2, maxX: x + 7.0, minZ: z + 3.7, maxZ: z + 5.9 });
  }

  // ==========================================
  // 6. 浮水平台、橋樑與高架捷運軌道建構
  // ==========================================
  const platforms = [
    { no: '01', name: '湧蓮寺廟口', desc: '蘆洲信仰中心與切仔麵發源地', x: 0, z: 0, w: 16, d: 14, top: 'templeTile' },
    { no: '02', name: '蘆洲捷運站', desc: '中和新蘆線端點站・月台可搭捷運前往三民高中站', x: -23, z: 0, w: 20, d: 15, top: 'mrtPlaza' },
    { no: '03', name: '李宅古蹟', desc: '百年紅磚三合院・傳統建築之美', x: 1, z: -19, w: 16, d: 11, top: 'grass' },
    { no: '04', name: '微風運河', desc: '水岸單車道・風帆與夕陽漫步', x: 20, z: -1, w: 13, d: 16, top: 'deck' },
    { no: '05', name: '空中大學', desc: '國立空中大學校本部・終身學習綠意校園', x: 0, z: 20, w: 16, d: 12, top: 'campus' },
    { no: '06', name: '三民高中站', desc: '捷運三民高中站與國立三民高級中學・月台可搭捷運回蘆洲站', x: -23, z: 22, w: 20, d: 15, top: 'school' }
  ];

  const hazardTex = canvasTex('hazard', 6, 1);

  platforms.forEach((pf) => {
    const g = new THREE.Group();
    g.position.set(pf.x, 0, pf.z);

    box(pf.w, 1.1, pf.d, C.platformBase, 0, -0.6, 0, g);

    const topMat = new THREE.MeshLambertMaterial({
      map: canvasTex(pf.top, Math.round(pf.w / 3), Math.round(pf.d / 3))
    });
    const topMesh = new THREE.Mesh(new THREE.BoxGeometry(pf.w, 0.12, pf.d), topMat);
    topMesh.position.y = 0;
    topMesh.receiveShadow = true;
    g.add(topMesh);

    const stripMat = new THREE.MeshLambertMaterial({ map: hazardTex });
    const frontStrip = new THREE.Mesh(new THREE.BoxGeometry(pf.w + 0.06, 0.22, 0.08), stripMat);
    frontStrip.position.set(0, -0.15, pf.d / 2);
    g.add(frontStrip);

    const rightStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, pf.d + 0.06), stripMat);
    rightStrip.position.set(pf.w / 2, -0.15, 0);
    g.add(rightStrip);

    scene.add(g);

    walkRects.push({
      minX: pf.x - pf.w / 2 + 0.45,
      maxX: pf.x + pf.w / 2 - 0.45,
      minZ: pf.z - pf.d / 2 + 0.45,
      maxZ: pf.z + pf.d / 2 - 0.45
    });
  });

  function bridge(x1, z1, x2, z2, width = 2.6) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const isHorizontal = Math.abs(dx) > Math.abs(dz);

    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    if (!isHorizontal) g.rotation.y = Math.PI / 2;

    box(len, 0.25, width, C.road, 0, -0.05, 0, g);
    const posts = Math.floor(len / 1.5);
    for (let i = -posts / 2; i <= posts / 2; i++) {
      const px = i * 1.4;
      cyl(0.06, 0.06, 0.65, C.yellow, px, 0.32, width / 2 - 0.12, g, 6);
      cyl(0.06, 0.06, 0.65, C.yellow, px, 0.32, -width / 2 + 0.12, g, 6);
    }
    box(len, 0.08, 0.08, C.yellow, 0, 0.62, width / 2 - 0.12, g);
    box(len, 0.08, 0.08, C.yellow, 0, 0.62, -width / 2 + 0.12, g);
    scene.add(g);

    if (isHorizontal) {
      walkRects.push({
        minX: Math.min(x1, x2) - 0.5,
        maxX: Math.max(x1, x2) + 0.5,
        minZ: cz - width / 2 + 0.35,
        maxZ: cz + width / 2 - 0.35
      });
    } else {
      walkRects.push({
        minX: cx - width / 2 + 0.35,
        maxX: cx + width / 2 - 0.35,
        minZ: Math.min(z1, z2) - 0.5,
        maxZ: Math.max(z1, z2) + 0.5
      });
    }
  }

  bridge(-13, 0.5, -8, 0.5, 2.8);
  bridge(0.5, -13.5, 0.5, -7, 2.8);
  bridge(8, -0.5, 13.5, -0.5, 2.8);
  bridge(0, 7, 0, 14, 2.8);

  const TRACK_X = -34.3;
  const STATION_LUZHOU_Z = -0.5;
  const STATION_SANMIN_Z = 19.0;

  function buildRailwayTrack(x, zStart, zEnd) {
    const g = new THREE.Group();
    const len = Math.abs(zEnd - zStart) + 9;
    const midZ = (zStart + zEnd) / 2;

    box(2.4, 0.35, len, 0x9aa2ad, x, -0.1, midZ, g);
    box(0.12, 0.16, len, 0x4b5563, x - 0.6, 0.14, midZ, g);
    box(0.12, 0.16, len, 0x4b5563, x + 0.6, 0.14, midZ, g);

    for (let z = zStart - 4.0; z <= zEnd + 4.0; z += 1.1) {
      box(1.8, 0.1, 0.32, 0x6b4f3a, x, 0.08, z, g);
    }
    for (let z = zStart - 2; z <= zEnd + 2; z += 4.5) {
      cyl(0.55, 0.7, 1.2, 0x858e99, x, -0.7, z, g, 10);
    }

    scene.add(g);
    blockRects.push({ minX: x - 1.2, maxX: x + 1.2, minZ: zStart - 6, maxZ: zEnd + 6 });
  }

  buildRailwayTrack(TRACK_X, STATION_LUZHOU_Z, STATION_SANMIN_Z);

  const mrtTrain = new THREE.Group();
  mrtTrain.position.set(TRACK_X, 0.22, STATION_LUZHOU_Z);

  for (const cz of [-2.0, 2.0]) {
    box(1.75, 1.55, 3.6, C.white, 0, 0.85, cz, mrtTrain);
    box(1.79, 0.35, 3.62, C.mrtOrange, 0, 0.55, cz, mrtTrain);
    box(1.2, 0.22, 2.4, 0xcbd5e1, 0, 1.72, cz, mrtTrain);
    for (const wz of [-1.0, 0, 1.0]) {
      box(1.81, 0.55, 0.7, 0x38bdf8, 0, 1.08, cz + wz, mrtTrain);
    }
  }
  box(1.4, 1.35, 0.5, C.dark, 0, 0.8, 0, mrtTrain);
  const headLightN = box(1.2, 0.25, 0.1, 0xfef08a, 0, 0.55, -3.82, mrtTrain);
  const headLightS = box(1.2, 0.25, 0.1, 0xfef08a, 0, 0.55, 3.82, mrtTrain);
  lampHeads.push(headLightN, headLightS);
  scene.add(mrtTrain);

  const boardingZones = [
    {
      fromId: '02',
      fromName: '蘆洲捷運站',
      toName: '三民高中站',
      boardX: -24.5,
      boardZ: STATION_LUZHOU_Z,
      stationZ: STATION_LUZHOU_Z
    },
    {
      fromId: '06',
      fromName: '三民高中站',
      toName: '蘆洲捷運站',
      boardX: -24.5,
      boardZ: STATION_SANMIN_Z,
      stationZ: STATION_SANMIN_Z
    }
  ];

  boardingZones.forEach((bz) => {
    const padMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 1.1, 24),
      new THREE.MeshBasicMaterial({ color: C.mrtBlue, side: THREE.DoubleSide })
    );
    padMesh.rotation.x = -Math.PI / 2;
    padMesh.position.set(bz.boardX, 0.09, bz.boardZ);
    scene.add(padMesh);
    bz.ringMesh = padMesh;
  });

  buildYonglianTemple(0, -2.5);
  tree(-6.2, -5.2, 1.1);
  tree(6.0, -5.0, 1.0);
  lamp(-5.5, 4.8);
  lamp(5.5, 4.8);
  bench(4.2, 3.2, -Math.PI / 4);

  buildLuzhouMRT(-23, -0.5);
  tree(-14.5, -5.8, 1.05);
  bench(-17.5, 5.8, Math.PI);
  lamp(-15.5, 5.4);

  buildLiMansion(1, -20.5);
  tree(-5.2, -22.2, 1.2);
  tree(6.5, -21.5, 1.1);
  tree(-5.5, -16.0, 0.9);
  lamp(5.8, -15.5);

  tree(24, -6.5, 1.1);
  tree(24.5, 5.2, 1.0);
  bench(23.5, -1.5, -Math.PI / 2);
  bench(23.5, 2.2, -Math.PI / 2);
  lamp(16, -6.8);
  lamp(16, 5.8);
  bike(17.5, 5.2, 0.4, C.orange);

  buildNationalOpenUniversity(0, 20.5);
  tree(-6.2, 17.5, 1.15);
  tree(6.2, 17.5, 1.15);
  tree(6.0, 23.5, 0.95);
  bench(4.2, 18.8, -Math.PI / 2);
  lamp(-5.0, 15.2);
  lamp(5.0, 15.2);

  buildSanminHighSchoolAndMRT(-23, 22);
  tree(-14.5, 16.2, 1.05);
  tree(-29.5, 27.5, 1.1);
  bench(-16.5, 23.2, -Math.PI / 2);
  lamp(-15.2, 21.5);

  const stampConfigs = [
    { id: '01', name: '湧蓮寺廟口', x: 0, z: 4.5, yLabel: 4.6, lx: 0, lz: -2.5 },
    { id: '02', name: '蘆洲捷運站', x: -21.0, z: STATION_LUZHOU_Z, yLabel: 3.8, lx: -17.5, lz: STATION_LUZHOU_Z },
    { id: '03', name: '李宅古蹟', x: 1, z: -15.5, yLabel: 3.2, lx: 1, lz: -20.5 },
    { id: '04', name: '微風運河', x: 19.5, z: -1.0, yLabel: 2.5, lx: 22.5, lz: -1.0 },
    { id: '05', name: '空中大學', x: 0, z: 18.8, yLabel: 4.9, lx: 0, lz: 22.0 },
    { id: '06', name: '三民高中站', x: -21.0, z: STATION_SANMIN_Z, yLabel: 3.8, lx: -17.5, lz: STATION_SANMIN_Z }
  ];

  stampConfigs.forEach((sc) => {
    const ringGeo = new THREE.RingGeometry(0.65, 1.05, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: C.stampPending,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(sc.x, 0.08, sc.z);
    scene.add(ring);

    stamps.push({
      ...sc,
      mesh: ring,
      collected: false
    });
  });

  // ==========================================
  // 7. 可自訂大頭公仔角色系統（帽子6款 / 衣服6色 / 髮型6款 / 背包6款）
  // ==========================================
  const CUSTOM_OPTIONS = {
    hats: [
      { id: 'none', name: '無帽子' },
      { id: 'helmet', name: '安全帽' },
      { id: 'cap', name: '棒球帽' },
      { id: 'tophat', name: '紳士高帽' },
      { id: 'straw', name: '草帽' },
      { id: 'catears', name: '貓耳髮箍' }
    ],
    shirts: [
      { id: 'sky', name: '天藍色', hex: 0x38bdf8, css: '#38bdf8' },
      { id: 'coral', name: '珊瑚橘', hex: 0xf97316, css: '#f97316' },
      { id: 'mint', name: '薄荷綠', hex: 0x34d399, css: '#34d399' },
      { id: 'sun', name: '向日葵黃', hex: 0xfacc15, css: '#facc15' },
      { id: 'sakura', name: '櫻花粉', hex: 0xf472b6, css: '#f472b6' },
      { id: 'lavender', name: '薰衣草紫', hex: 0xa78bfa, css: '#a78bfa' }
    ],
    hairs: [
      { id: 'ponytail', name: '元氣馬尾' },
      { id: 'bob', name: '俏麗短髮' },
      { id: 'twintails', name: '雙丸子頭' },
      { id: 'parted', name: '日系中分' },
      { id: 'curly', name: '蓬鬆捲髮' },
      { id: 'spiky', name: '陽光刺蝟' }
    ],
    hairColors: [
      { id: 'darkbrown', name: '深棕', hex: 0x3b2314, css: '#3b2314' },
      { id: 'black', name: '黑棕', hex: 0x1e1b18, css: '#1e1b18' },
      { id: 'caramel', name: '焦糖棕', hex: 0x854d27, css: '#854d27' },
      { id: 'ashgold', name: '亞麻金', hex: 0xd4a359, css: '#d4a359' },
      { id: 'berry', name: '莓果紅', hex: 0x9f1239, css: '#9f1239' },
      { id: 'mistblue', name: '霧灰藍', hex: 0x475569, css: '#475569' }
    ],
    bags: [
      { id: 'none', name: '無背包' },
      { id: 'classic', name: '雙肩背包' },
      { id: 'explorer', name: '方塊探險箱' },
      { id: 'messenger', name: '郵差斜背包' },
      { id: 'duffel', name: '圓筒旅行袋' },
      { id: 'wings', name: '天使小翅膀' }
    ]
  };

  const playerConfig = {
    hat: 'none',
    shirtColor: 0x38bdf8,
    hairStyle: 'ponytail',
    hairColor: 0x3b2314,
    bagStyle: 'none',
    nickname: ''
  };

  let gameStarted = false;

  function buildBagAttachment(bagStyle, bagGroup) {
    bagGroup.clear();
    if (bagStyle === 'none') return;

    if (bagStyle === 'classic') {
      box(0.36, 0.42, 0.20, 0x334155, 0, 0.72, -0.26, bagGroup);
      box(0.28, 0.20, 0.06, 0x64748b, 0, 0.64, -0.37, bagGroup);
    } else if (bagStyle === 'explorer') {
      box(0.42, 0.44, 0.24, 0xd97706, 0, 0.73, -0.28, bagGroup);
      box(0.44, 0.08, 0.26, 0xfef08a, 0, 0.86, -0.28, bagGroup);
    } else if (bagStyle === 'messenger') {
      const strap = box(0.06, 0.56, 0.56, 0x78350f, 0, 0.76, 0, bagGroup);
      strap.rotation.z = 0.65;
      box(0.28, 0.24, 0.14, 0xb45309, -0.22, 0.54, -0.22, bagGroup);
    } else if (bagStyle === 'duffel') {
      const roll = cyl(0.14, 0.14, 0.48, 0x0d9488, 0, 0.72, -0.28, bagGroup, 12);
      roll.rotation.z = Math.PI / 2;
      box(0.10, 0.30, 0.30, 0x115e59, -0.14, 0.72, -0.28, bagGroup);
      box(0.10, 0.30, 0.30, 0x115e59, 0.14, 0.72, -0.28, bagGroup);
    } else if (bagStyle === 'wings') {
      for (const side of [-1, 1]) {
        const w1 = box(0.30, 0.16, 0.05, 0xffffff, side * 0.22, 0.84, -0.24, bagGroup);
        w1.rotation.y = side * -0.45;
        w1.rotation.z = side * 0.3;
        const w2 = box(0.22, 0.12, 0.05, 0xe0f2fe, side * 0.18, 0.70, -0.23, bagGroup);
        w2.rotation.y = side * -0.4;
        w2.rotation.z = side * -0.15;
      }
    }
  }

  function buildHeadStyle(headGroup, { hat = 'none', hairStyle = 'ponytail', hairColor = 0x3b2314 }) {
    // 清除既有頭髮與帽子節點
    const toRemove = [];
    headGroup.children.forEach((child) => {
      if (child.userData && child.userData.isCustomHeadPart) {
        toRemove.push(child);
      }
    });
    toRemove.forEach((c) => headGroup.remove(c));

    const partContainer = new THREE.Group();
    partContainer.userData.isCustomHeadPart = true;
    headGroup.add(partContainer);

    const hairMat = new THREE.MeshLambertMaterial({ color: hairColor });
    let ponytailPivot = null;

    // 1. 基礎髮帽（有戴全罩帽時稍微壓低避免穿模）
    const fullCapHat = hat === 'helmet' || hat === 'cap' || hat === 'tophat' || hat === 'straw';
    const capArc = fullCapHat ? Math.PI * 0.44 : Math.PI * 0.56;
    const capGeo = new THREE.SphereGeometry(0.405, 16, 14, 0, Math.PI * 2, 0, capArc);
    const capMesh = new THREE.Mesh(capGeo, hairMat);
    capMesh.rotation.x = -0.28;
    capMesh.position.y = 0.03;
    capMesh.castShadow = true;
    partContainer.add(capMesh);

    // 2. 六種髮型細節
    if (hairStyle === 'ponytail') {
      const tie = new THREE.Mesh(
        new THREE.TorusGeometry(0.085, 0.03, 8, 14),
        new THREE.MeshLambertMaterial({ color: C.yellow })
      );
      tie.position.set(0, 0.10, -0.39);
      tie.rotation.x = -0.35;
      partContainer.add(tie);

      ponytailPivot = new THREE.Group();
      ponytailPivot.position.set(0, 0.10, -0.41);
      ponytailPivot.rotation.x = 0.45;

      const tailBase = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.48, 10), hairMat);
      tailBase.rotation.x = Math.PI;
      tailBase.position.set(0, -0.22, -0.05);
      tailBase.castShadow = true;
      ponytailPivot.add(tailBase);

      const tailTop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), hairMat);
      tailTop.position.set(0, -0.02, -0.02);
      ponytailPivot.add(tailTop);
      partContainer.add(ponytailPivot);
    } else if (hairStyle === 'bob') {
      // 俏麗短髮：兩側垂墜髮束 + 後腦鮑伯弧度
      for (const sx of [-0.34, 0.34]) {
        const sideHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.24, 4, 8), hairMat);
        sideHair.position.set(sx, -0.08, 0.06);
        sideHair.rotation.z = sx > 0 ? -0.15 : 0.15;
        partContainer.add(sideHair);
      }
      const backBob = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), hairMat);
      backBob.position.set(0, -0.06, -0.14);
      partContainer.add(backBob);
    } else if (hairStyle === 'twintails') {
      // 雙丸子頭（有全罩帽時下移至耳側雙丸子）
      const by = fullCapHat ? 0.02 : 0.30;
      const bx = fullCapHat ? 0.42 : 0.30;
      for (const sx of [-bx, bx]) {
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), hairMat);
        bun.position.set(sx, by, -0.08);
        bun.castShadow = true;
        partContainer.add(bun);

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.12, 0.025, 6, 12),
          new THREE.MeshLambertMaterial({ color: 0xf472b6 })
        );
        ring.position.set(sx * 0.88, by - 0.03, -0.08);
        ring.rotation.y = Math.PI / 2;
        partContainer.add(ring);
      }
    } else if (hairStyle === 'parted') {
      // 日系中分瀏海
      for (const sx of [-0.16, 0.16]) {
        const bang = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 8), hairMat);
        bang.position.set(sx, 0.12, 0.34);
        bang.rotation.x = Math.PI + 0.25;
        bang.rotation.z = sx > 0 ? -0.35 : 0.35;
        partContainer.add(bang);
      }
    } else if (hairStyle === 'curly') {
      // 蓬鬆捲髮泡芙球
      const puffs = [
        [-0.36, 0.05, -0.05], [0.36, 0.05, -0.05],
        [-0.32, -0.12, -0.18], [0.32, -0.12, -0.18],
        [0, -0.12, -0.34], [-0.20, 0.22, -0.25], [0.20, 0.22, -0.25]
      ];
      puffs.forEach(([px, py, pz]) => {
        const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 1), hairMat);
        puff.position.set(px, py, pz);
        partContainer.add(puff);
      });
    } else if (hairStyle === 'spiky' && !fullCapHat) {
      // 陽光刺蝟頭（未戴全罩帽時顯示）
      const spikes = [
        [0, 0.45, 0.05, 0.1],
        [-0.18, 0.40, 0.02, 0.3],
        [0.18, 0.40, 0.02, -0.3],
        [0, 0.38, -0.18, -0.35]
      ];
      spikes.forEach(([sx, sy, sz, rz]) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), hairMat);
        sp.position.set(sx, sy, sz);
        sp.rotation.z = rz;
        partContainer.add(sp);
      });
    }

    // 3. 六種帽子樣式
    if (hat === 'helmet') {
      const hGeo = new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54);
      const hMesh = new THREE.Mesh(hGeo, new THREE.MeshLambertMaterial({ color: C.yellow }));
      hMesh.position.y = 0.04;
      partContainer.add(hMesh);
      box(0.42, 0.05, 0.16, 0x334155, 0, 0.16, 0.38, partContainer);
    } else if (hat === 'cap') {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.415, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshLambertMaterial({ color: 0xef4444 })
      );
      dome.position.y = 0.05;
      partContainer.add(dome);
      const brim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.34, 0.04, 16, 1, false, -Math.PI * 0.35, Math.PI * 0.7),
        new THREE.MeshLambertMaterial({ color: 0xdc2626 })
      );
      brim.position.set(0, 0.14, 0.24);
      brim.rotation.x = 0.15;
      partContainer.add(brim);
    } else if (hat === 'tophat') {
      cyl(0.50, 0.50, 0.05, 0x1e293b, 0, 0.32, 0, partContainer, 16);
      cyl(0.30, 0.32, 0.42, 0x1e293b, 0, 0.54, 0, partContainer, 16);
      cyl(0.325, 0.325, 0.08, C.templeRed, 0, 0.39, 0, partContainer, 16);
    } else if (hat === 'straw') {
      cyl(0.62, 0.66, 0.04, 0xfde047, 0, 0.28, 0, partContainer, 20);
      cyl(0.32, 0.38, 0.24, 0xfacc15, 0, 0.40, 0, partContainer, 16);
      cyl(0.385, 0.385, 0.06, 0x0284c7, 0, 0.32, 0, partContainer, 16);
    } else if (hat === 'catears') {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.39, 0.03, 8, 18, Math.PI),
        new THREE.MeshLambertMaterial({ color: 0x1e293b })
      );
      band.position.set(0, 0.05, 0.04);
      partContainer.add(band);
      for (const side of [-1, 1]) {
        const ear = new THREE.Mesh(
          new THREE.ConeGeometry(0.11, 0.22, 4),
          new THREE.MeshLambertMaterial({ color: 0x1e293b })
        );
        ear.position.set(side * 0.24, 0.44, 0.04);
        ear.rotation.z = side * -0.25;
        partContainer.add(ear);
      }
    }

    return ponytailPivot;
  }

  function makeChibi({
    shirt = C.skyBlue,
    hair = 0x2b1d14,
    hairStyle = 'ponytail',
    hat = 'none',
    bagStyle = 'none',
    parent = scene
  } = {}) {
    const root = new THREE.Group();

    const bodyGeo = new THREE.CapsuleGeometry(0.26, 0.34, 6, 12);
    const bodyMat = new THREE.MeshLambertMaterial({ color: shirt });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.68;
    body.castShadow = true;
    root.add(body);

    const bagGroup = new THREE.Group();
    root.add(bagGroup);
    buildBagAttachment(bagStyle, bagGroup);

    const headGroup = new THREE.Group();
    headGroup.position.y = 1.28;
    root.add(headGroup);

    const headGeo = new THREE.SphereGeometry(0.38, 16, 16);
    const headMat = new THREE.MeshLambertMaterial({ color: 0xffdfc4 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.castShadow = true;
    headGroup.add(head);

    for (const ex of [-0.13, 0.13]) {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x222222 })
      );
      eye.position.set(ex, 0.02, 0.35);
      headGroup.add(eye);
    }

    const ponytailPivot = buildHeadStyle(headGroup, { hat, hairStyle, hairColor: hair });

    function makeLimb(x, y, r, len, color) {
      const pivot = new THREE.Group();
      pivot.position.set(x, y, 0);
      const limbGeo = new THREE.CapsuleGeometry(r, len, 4, 8);
      const limbMat = new THREE.MeshLambertMaterial({ color });
      const m = new THREE.Mesh(limbGeo, limbMat);
      m.position.y = -len / 2 - r * 0.4;
      m.castShadow = true;
      pivot.add(m);
      root.add(pivot);
      return pivot;
    }

    const armL = makeLimb(-0.34, 0.88, 0.075, 0.24, 0xffdfc4);
    const armR = makeLimb(0.34, 0.88, 0.075, 0.24, 0xffdfc4);
    const legL = makeLimb(-0.13, 0.44, 0.085, 0.24, 0x3b4d6b);
    const legR = makeLimb(0.13, 0.44, 0.085, 0.24, 0x3b4d6b);

    root.userData = {
      armL,
      armR,
      legL,
      legR,
      bodyMat,
      headGroup,
      bagGroup,
      ponytailPivot,
      phase: 0
    };
    parent.add(root);
    return root;
  }

  function applyPlayerAppearance(ch) {
    const u = ch.userData;
    u.bodyMat.color.setHex(playerConfig.shirtColor);
    buildBagAttachment(playerConfig.bagStyle, u.bagGroup);
    u.ponytailPivot = buildHeadStyle(u.headGroup, {
      hat: playerConfig.hat,
      hairStyle: playerConfig.hairStyle,
      hairColor: playerConfig.hairColor
    });
  }

  function animateWalk(ch, amount, dt) {
    const u = ch.userData;
    if (amount > 0.02) {
      u.phase += dt * 10 * amount;
      const sw = Math.sin(u.phase) * 0.7 * amount;
      u.legL.rotation.x = sw;
      u.legR.rotation.x = -sw;
      u.armL.rotation.x = -sw;
      u.armR.rotation.x = sw;
      if (u.ponytailPivot) {
        u.ponytailPivot.rotation.z = Math.sin(u.phase) * 0.25 * amount;
        u.ponytailPivot.rotation.x = 0.45 + Math.abs(Math.sin(u.phase)) * 0.15 * amount;
      }
    } else {
      u.legL.rotation.x *= 0.8;
      u.legR.rotation.x *= 0.8;
      u.armL.rotation.x *= 0.8;
      u.armR.rotation.x *= 0.8;
      if (u.ponytailPivot) {
        u.ponytailPivot.rotation.z *= 0.8;
      }
    }
  }

  const player = makeChibi({
    shirt: playerConfig.shirtColor,
    hair: playerConfig.hairColor,
    hairStyle: playerConfig.hairStyle,
    hat: playerConfig.hat,
    bagStyle: playerConfig.bagStyle
  });
  player.position.set(0, 0, 5.2);

  // ==========================================
  // 7.5 開局角色自訂面板建構（帽子6種 / 衣服6色 / 髮型6種 / 背包6種 + 暱稱必填）
  // ==========================================
  (function buildCustomizerUI() {
    const overlay = document.createElement('div');
    overlay.id = 'customizer-overlay';
    overlay.innerHTML = `
      <div id="customizer-card">
        <h2>✨ 打造你的蘆洲漫遊角色</h2>
        <p class="sub">選擇帽子、衣服、髮型與背包（各 6 種），輸入暱稱後即可出發！</p>

        <div class="cust-group">
          <span class="cust-label">🎩 帽子樣式（6 種）</span>
          <div class="cust-grid" id="grid-hats"></div>
        </div>

        <div class="cust-group">
          <span class="cust-label">👕 衣服顏色（6 種）</span>
          <div class="cust-grid" id="grid-shirts"></div>
        </div>

        <div class="cust-group">
          <span class="cust-label">💇 髮型樣式（6 種）</span>
          <div class="cust-grid" id="grid-hairs"></div>
        </div>

        <div class="cust-group">
          <span class="cust-label">🎨 髮色選擇（6 種）</span>
          <div class="cust-grid" id="grid-haircolors"></div>
        </div>

        <div class="cust-group">
          <span class="cust-label">🎒 背包樣式（6 種）</span>
          <div class="cust-grid" id="grid-bags"></div>
        </div>

        <div class="nick-row">
          <label class="cust-label" for="nickname-input">✏️ 玩家暱稱（必填）</label>
          <input id="nickname-input" type="text" maxlength="12" placeholder="請輸入 1～12 字角色暱稱..." autocomplete="off" />
          <div id="nick-hint">⚠️ 請先輸入暱稱才能開始遊戲</div>
          <button id="start-game-btn" type="button">🔒 請先輸入暱稱</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    function renderOptionButtons(containerId, items, isSelectedFn, onSelectFn, getDotCssFn = null) {
      const boxEl = document.getElementById(containerId);
      items.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cust-btn' + (isSelectedFn(item) ? ' active' : '');
        if (getDotCssFn) {
          const dot = document.createElement('span');
          dot.className = 'color-dot';
          dot.style.background = getDotCssFn(item);
          btn.appendChild(dot);
        }
        const txt = document.createElement('span');
        txt.textContent = item.name;
        btn.appendChild(txt);

        btn.addEventListener('click', () => {
          onSelectFn(item);
          boxEl.querySelectorAll('.cust-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          applyPlayerAppearance(player);
        });
        boxEl.appendChild(btn);
      });
    }

    renderOptionButtons(
      'grid-hats',
      CUSTOM_OPTIONS.hats,
      (it) => it.id === playerConfig.hat,
      (it) => { playerConfig.hat = it.id; }
    );

    renderOptionButtons(
      'grid-shirts',
      CUSTOM_OPTIONS.shirts,
      (it) => it.hex === playerConfig.shirtColor,
      (it) => { playerConfig.shirtColor = it.hex; },
      (it) => it.css
    );

    renderOptionButtons(
      'grid-hairs',
      CUSTOM_OPTIONS.hairs,
      (it) => it.id === playerConfig.hairStyle,
      (it) => { playerConfig.hairStyle = it.id; }
    );

    renderOptionButtons(
      'grid-haircolors',
      CUSTOM_OPTIONS.hairColors,
      (it) => it.hex === playerConfig.hairColor,
      (it) => { playerConfig.hairColor = it.hex; },
      (it) => it.css
    );

    renderOptionButtons(
      'grid-bags',
      CUSTOM_OPTIONS.bags,
      (it) => it.id === playerConfig.bagStyle,
      (it) => { playerConfig.bagStyle = it.id; }
    );

    const nickInput = document.getElementById('nickname-input');
    const nickHint = document.getElementById('nick-hint');
    const startBtn = document.getElementById('start-game-btn');

    function validateNickname() {
      const val = nickInput.value.trim();
      playerConfig.nickname = val;
      if (val.length > 0) {
        nickHint.textContent = '';
        startBtn.classList.add('ready');
        startBtn.textContent = `🏝️ 以「${val}」開始漫遊`;
        return true;
      } else {
        nickHint.textContent = '⚠️ 請先輸入暱稱才能開始遊戲';
        startBtn.classList.remove('ready');
        startBtn.textContent = '🔒 請先輸入暱稱';
        return false;
      }
    }

    function launchGame() {
      if (!validateNickname()) {
        nickInput.focus();
        return;
      }
      gameStarted = true;
      player.rotation.y = 0;
      viewSize = window.innerWidth < 600 ? 34 : 26;
      const aspect = window.innerWidth / window.innerHeight;
      camera.left = (-viewSize * aspect) / 2;
      camera.right = (viewSize * aspect) / 2;
      camera.top = viewSize / 2;
      camera.bottom = -viewSize / 2;
      camera.updateProjectionMatrix();

      overlay.remove();
      LightBGM.autoStartOnInteraction();
    }

    nickInput.addEventListener('input', validateNickname);
    nickInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        launchGame();
      }
    });
    startBtn.addEventListener('click', launchGame);
  })();

  const walkers = [
    {
      mesh: makeChibi({ shirt: 0xf2a6b8, hair: 0x4a2e1b, hairStyle: 'bob' }),
      path: [
        new THREE.Vector3(-4.5, 0, 4.2),
        new THREE.Vector3(4.5, 0, 4.2),
        new THREE.Vector3(4.5, 0, 5.8),
        new THREE.Vector3(-4.5, 0, 5.8)
      ],
      idx: 0,
      speed: 2.1
    },
    {
      mesh: makeChibi({ shirt: 0x6bc4a6, hairStyle: 'parted', bagStyle: 'classic' }),
      path: [
        new THREE.Vector3(-19.5, 0, 4.5),
        new THREE.Vector3(-15.5, 0, 4.5),
        new THREE.Vector3(-15.5, 0, 6.2),
        new THREE.Vector3(-19.5, 0, 6.2)
      ],
      idx: 0,
      speed: 2.2
    },
    {
      mesh: makeChibi({ shirt: C.yellow, hair: 0x2b1d14, hairStyle: 'spiky', bagStyle: 'messenger' }),
      path: [
        new THREE.Vector3(-4.5, 0, 16.5),
        new THREE.Vector3(4.5, 0, 16.5),
        new THREE.Vector3(4.5, 0, 19.2),
        new THREE.Vector3(-4.5, 0, 19.2)
      ],
      idx: 0,
      speed: 2.0
    },
    {
      mesh: makeChibi({ shirt: 0x93c5fd, hairStyle: 'ponytail', bagStyle: 'classic' }),
      path: [
        new THREE.Vector3(-19.5, 0, 24.5),
        new THREE.Vector3(-15.5, 0, 24.5),
        new THREE.Vector3(-15.5, 0, 22.5),
        new THREE.Vector3(-19.5, 0, 22.5)
      ],
      idx: 0,
      speed: 2.1
    }
  ];

  const cyclistGroup = new THREE.Group();
  bike(0, 0, -Math.PI / 2, C.templeRed, cyclistGroup);
  const cyclistChibi = makeChibi({ shirt: C.white, hat: 'helmet', parent: cyclistGroup });
  cyclistChibi.position.set(0, 0.45, -0.1);
  cyclistChibi.userData.armL.rotation.x = -0.9;
  cyclistChibi.userData.armR.rotation.x = -0.9;
  scene.add(cyclistGroup);
  let cyclistZ = -6;
  let cyclistDir = 1;

  // ==========================================
  // 8. 移動、防卡死碰撞偵測、目標導向捷運自動下車系統
  // ==========================================
  let targetPoint = null;
  let isNight = false;

  const trainState = {
    z: STATION_LUZHOU_Z,
    dir: 1,
    dwellTimer: 2.0,
    speed: 11.5,
    playerRiding: false,
    destZone: null,
    arrivalNotice: '',
    arrivalTimer: 0
  };

  function startRidingMRT(fromZone) {
    if (trainState.playerRiding) return;
    const destination = boardingZones.find((b) => b.fromId !== fromZone.fromId);
    if (!destination) return;

    trainState.playerRiding = true;
    trainState.destZone = destination;
    trainState.arrivalNotice = '';
    trainState.arrivalTimer = 0;
    targetPoint = null;
    clickMarker.visible = false;

    trainState.z = fromZone.stationZ;
    trainState.dir = destination.stationZ > fromZone.stationZ ? 1 : -1;
    trainState.dwellTimer = 0.15;
    player.visible = false;
  }

  function disembarkPlayerAtDestination(dest) {
    trainState.playerRiding = false;
    trainState.destZone = null;

    trainState.z = dest.stationZ;
    trainState.dir = dest.stationZ === STATION_SANMIN_Z ? -1 : 1;
    trainState.dwellTimer = 2.8;

    player.visible = true;
    player.position.set(dest.boardX, 0, dest.boardZ);
    player.rotation.y = Math.PI / 2;
    targetPoint = null;
    clickMarker.visible = false;
    animateWalk(player, 0, 0);

    const targetStamp = stamps.find((s) => s.id === dest.fromId);
    if (targetStamp && !targetStamp.collected) {
      targetStamp.collected = true;
      targetStamp.mesh.material.color.setHex(C.stampDone);
    }

    trainState.arrivalNotice = `✅ 已抵達「${dest.fromName}」，人物已下車於乘車處`;
    trainState.arrivalTimer = 3.5;
  }

  function canStandAt(x, z) {
    let inWalkArea = false;
    for (const r of walkRects) {
      if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
        inWalkArea = true;
        break;
      }
    }
    if (!inWalkArea) return false;

    const pad = 0.32;
    for (const b of blockRects) {
      if (x > b.minX - pad && x < b.maxX + pad && z > b.minZ - pad && z < b.maxZ + pad) {
        return false;
      }
    }

    for (const c of blockCircles) {
      if (Math.hypot(x - c.x, z - c.z) < c.r + 0.30) {
        return false;
      }
    }
    return true;
  }

  function tryMove(dx, dz) {
    const cx = player.position.x;
    const cz = player.position.z;
    const nx = cx + dx;
    const nz = cz + dz;

    if (canStandAt(nx, nz)) {
      player.position.x = nx;
      player.position.z = nz;
      return true;
    }
    if (canStandAt(nx, cz)) {
      player.position.x = nx;
      return true;
    }
    if (canStandAt(cx, nz)) {
      player.position.z = nz;
      return true;
    }

    if (!canStandAt(cx, cz)) {
      for (const r of walkRects) {
        if (nx >= r.minX && nx <= r.maxX && nz >= r.minZ && nz <= r.maxZ) {
          player.position.x = nx;
          player.position.z = nz;
          return true;
        }
      }
    }

    return false;
  }

  function toggleNightMode() {
    isNight = !isNight;
    const bg = isNight ? C.waterNight : C.waterDay;
    scene.background.setHex(bg);
    scene.fog.color.setHex(bg);
    waterMesh.material.color.setHex(bg);
    hemiLight.intensity = isNight ? 0.32 : 1.45;
    sun.intensity = isNight ? 0.22 : 1.65;
    lampHeads.forEach((h) => {
      h.material.emissive.setHex(isNight ? 0xffaa22 : 0x000000);
      h.material.emissiveIntensity = isNight ? 1.6 : 0;
    });

    LightBGM.setTheme(isNight ? 'night' : 'day');
  }

  const clickMarker = new THREE.Mesh(
    new THREE.RingGeometry(0.25, 0.45, 20),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  clickMarker.rotation.x = -Math.PI / 2;
  clickMarker.position.y = 0.09;
  clickMarker.visible = false;
  scene.add(clickMarker);

  const raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  // ==========================================
  // 9. p5.js 實例模式：開局 3D 預覽旋轉 + 島嶼漫遊控制與 HUD
  // ==========================================
  new p5((p) => {
    let lastTime = 0;
    let isDragging = false;
    let dragMoved = false;
    let pressX = 0;
    let pressY = 0;
    let prevX = 0;
    let prevY = 0;
    let activeBoardZone = null;

    function updateCameraAspect() {
      const aspect = p.width / p.height;
      camera.left = (-viewSize * aspect) / 2;
      camera.right = (viewSize * aspect) / 2;
      camera.top = viewSize / 2;
      camera.bottom = -viewSize / 2;
      camera.updateProjectionMatrix();
    }

    p.setup = () => {
      const cnv = p.createCanvas(window.innerWidth, window.innerHeight);
      cnv.parent('p5-container');
      p.textFont('sans-serif');
      updateCameraAspect();
    };

    p.windowResized = () => {
      p.resizeCanvas(window.innerWidth, window.innerHeight);
      renderer.setSize(window.innerWidth, window.innerHeight);
      updateCameraAspect();
    };

    p.keyPressed = () => {
      if (!gameStarted) return;

      if (p.key === 'm' || p.key === 'M') {
        LightBGM.toggle();
        return;
      }
      LightBGM.autoStartOnInteraction();
      if (p.key === 'n' || p.key === 'N') {
        toggleNightMode();
      } else if (p.key === 'r' || p.key === 'R') {
        camYaw = Math.PI / 4;
        camPitch = 0.615;
      } else if ((p.key === 'e' || p.key === 'E' || p.keyCode === 13) && activeBoardZone) {
        startRidingMRT(activeBoardZone);
      }
    };

    p.mouseWheel = (event) => {
      if (!gameStarted) return;
      viewSize = p.constrain(viewSize + event.delta * 0.015, 14, 48);
      updateCameraAspect();
      return false;
    };

    p.mousePressed = () => {
      if (!gameStarted) return;

      const isMobile = p.width < 640;
      const themeBtnW = isMobile ? 88 : 108;
      const musicBtnW = isMobile ? 96 : 114;
      const btnH = 38;
      const themeBtnX = p.width - themeBtnW - 16;
      const musicBtnX = themeBtnX - musicBtnW - 8;
      const btnY = 16;

      if (p.mouseX >= musicBtnX && p.mouseX <= musicBtnX + musicBtnW && p.mouseY >= btnY && p.mouseY <= btnY + btnH) {
        LightBGM.toggle();
        return;
      }

      LightBGM.autoStartOnInteraction();

      isDragging = true;
      dragMoved = false;
      pressX = prevX = p.mouseX;
      pressY = prevY = p.mouseY;
    };

    p.mouseDragged = () => {
      if (!gameStarted || !isDragging) return;
      const dx = p.mouseX - prevX;
      const dy = p.mouseY - prevY;
      prevX = p.mouseX;
      prevY = p.mouseY;

      if (Math.hypot(p.mouseX - pressX, p.mouseY - pressY) > 6) {
        dragMoved = true;
      }

      if (dragMoved) {
        camYaw -= dx * 0.008;
        camPitch = p.constrain(camPitch + dy * 0.006, 0.35, 1.32);
      }
    };

    p.mouseReleased = () => {
      if (!gameStarted) return;

      const wasDragged = dragMoved;
      isDragging = false;
      dragMoved = false;

      if (wasDragged) return;

      const isMobile = p.width < 640;
      const themeBtnW = isMobile ? 88 : 108;
      const musicBtnW = isMobile ? 96 : 114;
      const btnH = 38;
      const themeBtnX = p.width - themeBtnW - 16;
      const musicBtnX = themeBtnX - musicBtnW - 8;
      const btnY = 16;

      if (p.mouseX >= themeBtnX && p.mouseX <= themeBtnX + themeBtnW && p.mouseY >= btnY && p.mouseY <= btnY + btnH) {
        toggleNightMode();
        return;
      }

      if (p.mouseX >= musicBtnX && p.mouseX <= musicBtnX + musicBtnW && p.mouseY >= btnY && p.mouseY <= btnY + btnH) {
        return;
      }

      if (activeBoardZone && !trainState.playerRiding) {
        const rideW = Math.min(p.width - 32, 330);
        const rideX = (p.width - rideW) / 2;
        const rideY = p.height - 168;
        if (p.mouseX >= rideX && p.mouseX <= rideX + rideW && p.mouseY >= rideY && p.mouseY <= rideY + 44) {
          startRidingMRT(activeBoardZone);
          return;
        }
      }

      const zY = p.height - 54;
      if (p.mouseY >= zY && p.mouseY <= zY + 38) {
        if (p.mouseX >= p.width - 140 && p.mouseX <= p.width - 102) {
          camYaw = Math.PI / 4;
          camPitch = 0.615;
          return;
        }
        if (p.mouseX >= p.width - 96 && p.mouseX <= p.width - 58) {
          viewSize = p.constrain(viewSize - 4, 14, 48);
          updateCameraAspect();
          return;
        }
        if (p.mouseX >= p.width - 52 && p.mouseX <= p.width - 14) {
          viewSize = p.constrain(viewSize + 4, 14, 48);
          updateCameraAspect();
          return;
        }
      }

      if (trainState.playerRiding) return;

      const ndc = new THREE.Vector2(
        (p.mouseX / p.width) * 2 - 1,
        -(p.mouseY / p.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);

      const trainHits = raycaster.intersectObjects(mrtTrain.children, true);
      if (trainHits.length > 0 && activeBoardZone) {
        startRidingMRT(activeBoardZone);
        return;
      }

      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(groundPlane, hit)) {
        targetPoint = hit;
        clickMarker.position.set(hit.x, 0.09, hit.z);
        clickMarker.visible = true;
      }
    };

    function updateTrain(dt) {
      if (trainState.arrivalTimer > 0) {
        trainState.arrivalTimer -= dt;
      }

      if (trainState.playerRiding && trainState.destZone) {
        const dest = trainState.destZone;
        if (trainState.dwellTimer > 0) {
          trainState.dwellTimer -= dt;
        } else {
          const step = trainState.speed * dt;
          const diff = dest.stationZ - trainState.z;

          if (Math.abs(diff) <= step + 0.05) {
            disembarkPlayerAtDestination(dest);
            mrtTrain.position.z = trainState.z;
            return;
          } else {
            trainState.z += Math.sign(diff) * step;
          }
        }
        mrtTrain.position.z = trainState.z;
        player.position.set(TRACK_X, 0.4, trainState.z);
        return;
      }

      if (trainState.dwellTimer > 0) {
        trainState.dwellTimer -= dt;
      } else {
        trainState.z += trainState.dir * trainState.speed * dt;
        if (trainState.dir === 1 && trainState.z >= STATION_SANMIN_Z) {
          trainState.z = STATION_SANMIN_Z;
          trainState.dir = -1;
          trainState.dwellTimer = 2.6;
        } else if (trainState.dir === -1 && trainState.z <= STATION_LUZHOU_Z) {
          trainState.z = STATION_LUZHOU_Z;
          trainState.dir = 1;
          trainState.dwellTimer = 2.6;
        }
      }

      mrtTrain.position.z = trainState.z;
    }

    function updateWorld(dt, t) {
      updateTrain(dt);

      // 若尚未完成角色自訂，讓主角在鏡頭前展示並緩慢自轉方便檢視帽子與背包
      if (!gameStarted) {
        player.rotation.y = t * 0.9;
        animateWalk(player, 0.25, dt);

        const previewSize = window.innerWidth < 720 ? 11 : 9.5;
        if (Math.abs(viewSize - previewSize) > 0.1) {
          viewSize = previewSize;
          updateCameraAspect();
        }
        const offsetRight = window.innerWidth < 720 ? 0 : 1.6;
        const offsetUp = window.innerWidth < 720 ? -0.9 : 0.75;
        const focusPos = new THREE.Vector3(
          player.position.x + offsetRight,
          player.position.y + offsetUp,
          player.position.z
        );
        camera.position.set(player.position.x + offsetRight, player.position.y + 3.2, player.position.z + 14);
        camera.lookAt(focusPos);
        sun.position.set(player.position.x + 12, 24, player.position.z + 14);
        sun.target.position.copy(player.position);
        return;
      }

      if (!trainState.playerRiding) {
        const forward = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw)).normalize();
        const right = new THREE.Vector3(Math.cos(camYaw), 0, -Math.sin(camYaw)).normalize();

        let kx = 0;
        let ky = 0;
        if (p.keyIsDown(p.LEFT_ARROW) || p.keyIsDown(65)) kx -= 1;
        if (p.keyIsDown(p.RIGHT_ARROW) || p.keyIsDown(68)) kx += 1;
        if (p.keyIsDown(p.UP_ARROW) || p.keyIsDown(87)) ky += 1;
        if (p.keyIsDown(p.DOWN_ARROW) || p.keyIsDown(83)) ky -= 1;

        let moveX = 0;
        let moveZ = 0;
        const speed = 6.2;

        if (kx !== 0 || ky !== 0) {
          targetPoint = null;
          clickMarker.visible = false;
          moveX = right.x * kx + forward.x * ky;
          moveZ = right.z * kx + forward.z * ky;
          const len = Math.hypot(moveX, moveZ);
          moveX = (moveX / len) * speed * dt;
          moveZ = (moveZ / len) * speed * dt;
        } else if (targetPoint) {
          const dx = targetPoint.x - player.position.x;
          const dz = targetPoint.z - player.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.2) {
            moveX = (dx / dist) * speed * dt;
            moveZ = (dz / dist) * speed * dt;
          } else {
            targetPoint = null;
            clickMarker.visible = false;
          }
        }

        if (moveX !== 0 || moveZ !== 0) {
          const moved = tryMove(moveX, moveZ);
          if (!moved) {
            targetPoint = null;
            clickMarker.visible = false;
          }
          player.rotation.y = Math.atan2(moveX, moveZ);
          animateWalk(player, 1, dt);
        } else {
          animateWalk(player, 0, dt);
        }
      }

      activeBoardZone = null;
      if (!trainState.playerRiding) {
        for (const bz of boardingZones) {
          const pulse = 1 + Math.sin(t * 5) * 0.1;
          bz.ringMesh.scale.set(pulse, pulse, 1);
          if (Math.hypot(player.position.x - bz.boardX, player.position.z - bz.boardZ) < 1.35) {
            activeBoardZone = bz;
          }
        }
      }

      walkers.forEach((w) => {
        const dest = w.path[w.idx];
        const dx = dest.x - w.mesh.position.x;
        const dz = dest.z - w.mesh.position.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.25) {
          w.idx = (w.idx + 1) % w.path.length;
        } else {
          w.mesh.position.x += (dx / d) * w.speed * dt;
          w.mesh.position.z += (dz / d) * w.speed * dt;
          w.mesh.rotation.y = Math.atan2(dx, dz);
          animateWalk(w.mesh, 0.85, dt);
        }
      });

      cyclistZ += cyclistDir * 4.2 * dt;
      if (cyclistZ > 5.5) cyclistDir = -1;
      if (cyclistZ < -6.5) cyclistDir = 1;
      cyclistGroup.position.set(15.2, 0, cyclistZ);
      cyclistGroup.rotation.y = cyclistDir > 0 ? 0 : Math.PI;
      cyclistChibi.userData.phase += dt * 12;
      cyclistChibi.userData.legL.rotation.x = Math.sin(cyclistChibi.userData.phase) * 0.6;
      cyclistChibi.userData.legR.rotation.x = -Math.sin(cyclistChibi.userData.phase) * 0.6;

      stamps.forEach((st) => {
        const pulse = 1 + Math.sin(t * 4) * 0.08;
        st.mesh.scale.set(pulse, pulse, 1);
        if (!st.collected && Math.hypot(player.position.x - st.x, player.position.z - st.z) < 1.35) {
          st.collected = true;
          st.mesh.material.color.setHex(C.stampDone);
        }
      });

      const focusPos = trainState.playerRiding ? mrtTrain.position : player.position;
      const horizDist = CAM_DIST * Math.cos(camPitch);
      camera.position.set(
        focusPos.x + horizDist * Math.sin(camYaw),
        focusPos.y + CAM_DIST * Math.sin(camPitch),
        focusPos.z + horizDist * Math.cos(camYaw)
      );
      camera.lookAt(focusPos);

      sun.position.set(focusPos.x + 22, 36, focusPos.z + 18);
      sun.target.position.copy(focusPos);
    }

    function worldToScreen(wx, wy, wz) {
      const v = new THREE.Vector3(wx, wy, wz).project(camera);
      return {
        x: ((v.x + 1) / 2) * p.width,
        y: ((1 - v.y) / 2) * p.height,
        visible: v.z < 1
      };
    }

    function drawHUD() {
      if (!gameStarted) return;

      const isMobile = p.width < 640;

      // 0. 玩家頭頂暱稱銘牌
      if (player.visible && playerConfig.nickname) {
        const namePos = worldToScreen(player.position.x, 2.25, player.position.z);
        if (namePos.visible) {
          p.push();
          p.translate(namePos.x, namePos.y);
          p.noStroke();
          p.textSize(12);
          p.textStyle(p.BOLD);
          const nw = p.textWidth(playerConfig.nickname) + 18;
          p.fill(15, 23, 42, 215);
          p.rect(-nw / 2, -12, nw, 22, 11);
          p.fill(255);
          p.textAlign(p.CENTER, p.CENTER);
          p.text(playerConfig.nickname, 0, -1);
          p.pop();
        }
      }

      // 1. 地標白色編號標籤
      stamps.forEach((st) => {
        const pos = worldToScreen(st.lx, st.yLabel, st.lz);
        if (!pos.visible) return;

        p.push();
        p.translate(pos.x, pos.y);
        p.noStroke();

        const labelText = `${st.id} ${st.name}`;
        p.textSize(isMobile ? 12 : 13);
        const tw = p.textWidth(labelText) + 22;
        p.fill(255, 255, 255, 238);
        p.rect(-tw / 2, -14, tw, 26, 13);

        p.fill(st.collected ? '#4caf50' : '#e8743b');
        p.circle(-tw / 2 + 12, -1, 8);

        p.fill(40);
        p.textAlign(p.LEFT, p.CENTER);
        p.textStyle(p.BOLD);
        p.text(labelText, -tw / 2 + 21, -1);
        p.pop();
      });

      // 月台乘車處浮動小提示
      boardingZones.forEach((bz) => {
        const pos = worldToScreen(bz.boardX, 2.2, bz.boardZ);
        if (!pos.visible) return;
        p.push();
        p.translate(pos.x, pos.y);
        p.noStroke();
        p.fill(37, 99, 235, 230);
        p.rect(-46, -11, 92, 22, 11);
        p.fill(255);
        p.textAlign(p.CENTER, p.CENTER);
        p.textStyle(p.BOLD);
        p.textSize(11);
        p.text('🚇 捷運乘車處', 0, 0);
        p.pop();
      });

      // 2. 左上角標題（顯示玩家暱稱）與六站集章護照卡片
      const cardX = 16;
      const cardY = 16;
      const cardW = isMobile ? Math.min(p.width - 228, 230) : 310;
      const cardH = isMobile ? 96 : 114;

      p.push();
      p.noStroke();
      p.fill(255, 255, 255, 232);
      p.rect(cardX, cardY, cardW, cardH, 14);

      p.fill(35);
      p.textAlign(p.LEFT, p.TOP);
      p.textStyle(p.BOLD);
      p.textSize(isMobile ? 13.5 : 16);
      p.text(`🏝️ ${playerConfig.nickname} 的蘆洲漫遊`, cardX + 14, cardY + 12);

      p.fill(100);
      p.textStyle(p.NORMAL);
      p.textSize(isMobile ? 10.5 : 12);
      const collectedCount = stamps.filter((s) => s.collected).length;
      p.text(
        collectedCount === stamps.length
          ? '🎉 恭喜完成蘆洲六大景點集章！'
          : `已收集地標印章：${collectedCount} / ${stamps.length}`,
        cardX + 14,
        cardY + 35
      );

      const badgeGap = (cardW - 28) / stamps.length;
      stamps.forEach((st, i) => {
        const bx = cardX + 14 + badgeGap * i + badgeGap / 2;
        const by = cardY + (isMobile ? 70 : 82);
        p.fill(st.collected ? '#4caf50' : '#ece8df');
        p.circle(bx, by, isMobile ? 22 : 28);

        p.fill(st.collected ? 255 : 120);
        p.textAlign(p.CENTER, p.CENTER);
        p.textStyle(p.BOLD);
        p.textSize(10);
        p.text(st.collected ? '✓' : st.id, bx, by);
      });
      p.pop();

      // 3. 右上角：無版權雙曲目輕音樂開關 & 白天/黑夜切換按鈕
      const themeBtnW = isMobile ? 88 : 108;
      const musicBtnW = isMobile ? 96 : 114;
      const btnH = 38;
      const themeBtnX = p.width - themeBtnW - 16;
      const musicBtnX = themeBtnX - musicBtnW - 8;
      const btnY = 16;

      const bgmStatus = LightBGM.getStatus();
      const musicLabel = bgmStatus.isPlaying
        ? (bgmStatus.theme === 'night' ? '🎶 星夜曲開' : '🎵 微風曲開')
        : bgmStatus.userMuted
          ? '🔇 已靜音'
          : '▶️ 播輕音樂';

      p.push();
      p.noStroke();
      p.fill(
        bgmStatus.isPlaying
          ? (bgmStatus.theme === 'night' ? '#6366f1' : '#38bdf8')
          : 'rgba(255,255,255,0.95)'
      );
      p.rect(musicBtnX, btnY, musicBtnW, btnH, 19);
      p.fill(bgmStatus.isPlaying ? 255 : 45);
      p.textAlign(p.CENTER, p.CENTER);
      p.textStyle(p.BOLD);
      p.textSize(isMobile ? 11 : 12);
      p.text(musicLabel, musicBtnX + musicBtnW / 2, btnY + btnH / 2);
      p.pop();

      // 白天/黑夜切換按鈕
      p.push();
      p.noStroke();
      p.fill(isNight ? '#1e293b' : '#ffffff');
      p.rect(themeBtnX, btnY, themeBtnW, btnH, 19);
      p.fill(isNight ? '#fde047' : 35);
      p.textAlign(p.CENTER, p.CENTER);
      p.textStyle(p.BOLD);
      p.textSize(isMobile ? 11.5 : 12.5);
      p.text(isNight ? '☀️ 白天模式' : '🌙 黑夜模式', themeBtnX + themeBtnW / 2, btnY + btnH / 2);
      p.pop();

      // 4. 搭乘捷運互動按鈕 / 行駛中橫幅 / 到站自動下車通知
      if (trainState.playerRiding && trainState.destZone) {
        const bannerW = Math.min(p.width - 32, 330);
        const bannerX = (p.width - bannerW) / 2;
        const bannerY = p.height - 168;
        p.push();
        p.noStroke();
        p.fill(245, 158, 11, 245);
        p.rect(bannerX, bannerY, bannerW, 44, 22);
        p.fill(255);
        p.textAlign(p.CENTER, p.CENTER);
        p.textStyle(p.BOLD);
        p.textSize(13.5);
        p.text(`🚇 捷運前往「${trainState.destZone.fromName}」中...`, p.width / 2, bannerY + 22);
        p.pop();
      } else if (activeBoardZone) {
        const rideW = Math.min(p.width - 32, 330);
        const rideX = (p.width - rideW) / 2;
        const rideY = p.height - 168;
        p.push();
        p.noStroke();
        p.fill(37, 99, 235, 245);
        p.rect(rideX, rideY, rideW, 44, 22);
        p.fill(255);
        p.textAlign(p.CENTER, p.CENTER);
        p.textStyle(p.BOLD);
        p.textSize(13.5);
        p.text(
          isMobile
            ? `🚇 點擊搭乘捷運前往「${activeBoardZone.toName}」`
            : `🚇 按 E 或點擊搭乘前往「${activeBoardZone.toName}」`,
          p.width / 2,
          rideY + 22
        );
        p.pop();
      } else if (trainState.arrivalTimer > 0 && trainState.arrivalNotice) {
        const toastW = Math.min(p.width - 32, 360);
        const toastX = (p.width - toastW) / 2;
        const toastY = p.height - 168;
        p.push();
        p.noStroke();
        p.fill(22, 163, 74, 240);
        p.rect(toastX, toastY, toastW, 40, 20);
        p.fill(255);
        p.textAlign(p.CENTER, p.CENTER);
        p.textStyle(p.BOLD);
        p.textSize(13);
        p.text(trainState.arrivalNotice, p.width / 2, toastY + 20);
        p.pop();
      }

      // 5. 靠近地標簡介卡片
      let nearStamp = null;
      for (const st of stamps) {
        if (Math.hypot(player.position.x - st.x, player.position.z - st.z) < 3.2) {
          nearStamp = st;
          break;
        }
      }

      if (nearStamp && !trainState.playerRiding) {
        const infoW = Math.min(p.width - 32, 360);
        const infoX = (p.width - infoW) / 2;
        const infoY = p.height - 115;
        const pfInfo = platforms.find((pf) => pf.no === nearStamp.id);

        p.push();
        p.noStroke();
        p.fill(35, 42, 52, 235);
        p.rect(infoX, infoY, infoW, 54, 12);
        p.fill('#f2c230');
        p.textAlign(p.LEFT, p.TOP);
        p.textStyle(p.BOLD);
        p.textSize(13);
        p.text(`📍 ${pfInfo.no} ${pfInfo.name}`, infoX + 14, infoY + 10);

        p.fill(235);
        p.textStyle(p.NORMAL);
        p.textSize(12);
        p.text(pfInfo.desc, infoX + 14, infoY + 30);
        p.pop();
      }

      // 左下角操作提示
      p.push();
      p.noStroke();
      p.fill(255, 255, 255, 210);
      const hintText = isMobile
        ? '點擊移動・拖曳轉視角・月台可搭捷運'
        : '點擊/WASD移動・拖曳轉視角・滾輪縮放・R重置・N日夜・M音樂';
      p.textSize(11);
      const hw = p.textWidth(hintText) + 20;
      p.rect(16, p.height - 46, hw, 30, 15);
      p.fill(50);
      p.textAlign(p.LEFT, p.CENTER);
      p.text(hintText, 26, p.height - 31);
      p.pop();

      // 右下角控制按鈕（重置視角 ⟲、放大 +、縮小 −）
      p.push();
      p.noStroke();
      p.fill(255, 255, 255, 230);
      p.rect(p.width - 140, p.height - 54, 38, 38, 10);
      p.rect(p.width - 96, p.height - 54, 38, 38, 10);
      p.rect(p.width - 52, p.height - 54, 38, 38, 10);
      p.fill(40);
      p.textAlign(p.CENTER, p.CENTER);
      p.textStyle(p.BOLD);
      p.textSize(16);
      p.text('⟲', p.width - 121, p.height - 35);
      p.textSize(18);
      p.text('+', p.width - 77, p.height - 35);
      p.text('−', p.width - 33, p.height - 35);
      p.pop();
    }

    p.draw = () => {
      const now = p.millis() * 0.001;
      const dt = Math.min(now - lastTime, 0.05);
      lastTime = now;

      p.clear();
      updateWorld(dt, now);
      renderer.render(scene, camera);
      drawHUD();
    };
  });
});