// 밝고 귀여운 3D 학습 교실 / 무대 공간 (Three.js)
import * as THREE from '../vendor/three.module.min.js';

function toonGradient() {
  const data = new Uint8Array([130, 195, 240, 255]);
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function makeWoodTexture() {
  const c = makeCanvas(512, 512);
  const x = c.getContext('2d');
  const shades = ['#eec38c', '#e7b175', '#f2cb97', '#e9b97f'];
  for (let i = 0; i < 8; i++) {
    x.fillStyle = shades[i % 4];
    x.fillRect(i * 64, 0, 64, 512);
    x.strokeStyle = 'rgba(150,90,40,0.16)';
    x.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      const gx = i * 64 + 8 + ((k * 37 + i * 19) % 48);
      x.beginPath();
      x.moveTo(gx, 0);
      x.bezierCurveTo(gx + 7, 170, gx - 7, 340, gx + 2, 512);
      x.stroke();
    }
    x.fillStyle = 'rgba(120,70,30,0.32)';
    x.fillRect(i * 64, 0, 3, 512);
    const jy = ((i * 137) % 4) * 128 + 40;
    x.fillRect(i * 64, jy, 64, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 5);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function makeSkyTexture() {
  const c = makeCanvas(512, 340);
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 340);
  g.addColorStop(0, '#7fc8ff');
  g.addColorStop(0.65, '#c9ecff');
  g.addColorStop(1, '#fff3c9');
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 340);
  // 해
  const sun = x.createRadialGradient(380, 96, 8, 380, 96, 90);
  sun.addColorStop(0, 'rgba(255,250,200,1)');
  sun.addColorStop(0.35, 'rgba(255,236,150,0.9)');
  sun.addColorStop(1, 'rgba(255,236,150,0)');
  x.fillStyle = sun;
  x.fillRect(270, 0, 240, 220);
  x.fillStyle = '#fff6b8';
  x.beginPath(); x.arc(380, 96, 34, 0, Math.PI * 2); x.fill();
  // 구름
  x.fillStyle = 'rgba(255,255,255,0.95)';
  const cloud = (cx, cy, s) => {
    x.beginPath();
    x.ellipse(cx, cy, 52 * s, 24 * s, 0, 0, Math.PI * 2);
    x.ellipse(cx - 36 * s, cy + 8 * s, 34 * s, 18 * s, 0, 0, Math.PI * 2);
    x.ellipse(cx + 38 * s, cy + 8 * s, 36 * s, 18 * s, 0, 0, Math.PI * 2);
    x.fill();
  };
  cloud(120, 80, 1.05);
  cloud(250, 190, 0.8);
  // 나무 언덕
  x.fillStyle = '#9fdc9a';
  x.beginPath(); x.ellipse(120, 360, 260, 120, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#7ecb7c';
  x.beginPath(); x.ellipse(430, 370, 240, 110, 0, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function addMesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

export function createClassroom(scene) {
  const grad = toonGradient();
  const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
  const lam = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });
  const g = new THREE.Group();
  scene.add(g);

  // ---------------- 조명 ----------------
  const hemi = new THREE.HemisphereLight(0xfff8e7, 0xd9b48f, 1.25);
  scene.add(hemi);
  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const sun = new THREE.DirectionalLight(0xfff0cf, 2.35);
  sun.position.set(3.4, 5.6, 3.2);
  sun.target.position.set(-0.3, 0.8, -0.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const sc = sun.shadow.camera;
  sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 0.5; sc.far = 16;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(sun);
  scene.add(sun.target);
  const fill = new THREE.PointLight(0xffe2b0, 14, 14, 2);
  fill.position.set(2.9, 2.5, -0.4);
  scene.add(fill);

  // ---------------- 바닥 · 벽 ----------------
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.2, 12),
    new THREE.MeshLambertMaterial({ map: makeWoodTexture() })
  );
  floor.position.set(0, -0.1, 0.4);
  floor.receiveShadow = true;
  g.add(floor);

  const wallMat = lam(0xfff1d6);
  const back = addMesh(g, new THREE.BoxGeometry(11.2, 4.4, 0.2), wallMat, 0, 2.2, -2.6);
  back.receiveShadow = true;
  const left = addMesh(g, new THREE.BoxGeometry(0.2, 4.4, 12), wallMat, -3.6, 2.2, 0.4);
  left.receiveShadow = true;
  const right = addMesh(g, new THREE.BoxGeometry(0.2, 4.4, 12), wallMat, 3.6, 2.2, 0.4);
  right.receiveShadow = true;

  // 벽 하단 파란 몰딩
  const wains = lam(0xbfe6ff);
  addMesh(g, new THREE.BoxGeometry(11.2, 1.05, 0.06), wains, 0, 0.52, -2.48);
  addMesh(g, new THREE.BoxGeometry(11.2, 0.09, 0.1), lam(0xffffff), 0, 1.07, -2.45);
  addMesh(g, new THREE.BoxGeometry(0.06, 1.05, 12), wains, 3.48, 0.52, 0.4);
  addMesh(g, new THREE.BoxGeometry(0.06, 1.05, 12), wains, -3.48, 0.52, 0.4);

  // ---------------- 칠판 ----------------
  const boardCanvas = makeCanvas(1024, 512);
  const boardTex = new THREE.CanvasTexture(boardCanvas);
  boardTex.colorSpace = THREE.SRGBColorSpace;
  boardTex.anisotropy = 8;
  const boardGroup = new THREE.Group();
  boardGroup.position.set(0, 1.9, -2.46);
  g.add(boardGroup);
  const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.4), new THREE.MeshBasicMaterial({ map: boardTex }));
  boardGroup.add(boardMesh);
  const frameMat = lam(0xc98a4b);
  addMesh(boardGroup, new THREE.BoxGeometry(3.0, 0.09, 0.1), frameMat, 0, 0.74, 0.02);
  addMesh(boardGroup, new THREE.BoxGeometry(3.0, 0.09, 0.1), frameMat, 0, -0.74, 0.02);
  addMesh(boardGroup, new THREE.BoxGeometry(0.09, 1.57, 0.1), frameMat, -1.46, 0, 0.02);
  addMesh(boardGroup, new THREE.BoxGeometry(0.09, 1.57, 0.1), frameMat, 1.46, 0, 0.02);
  addMesh(boardGroup, new THREE.BoxGeometry(3.02, 0.07, 0.2), frameMat, 0, -0.8, 0.09);
  // 분필 · 지우개
  [0xffffff, 0xffe066, 0xff9db1, 0x9be7ff].forEach((c, i) => {
    const m = addMesh(boardGroup, new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8), lam(c), -0.95 + i * 0.26, -0.74, 0.14);
    m.rotation.z = Math.PI / 2;
    m.rotation.y = 0.25;
  });
  addMesh(boardGroup, new THREE.BoxGeometry(0.26, 0.09, 0.1), lam(0x5b6b7c), 0.85, -0.73, 0.14);

  // ---------------- 가랜드 · 시계 ----------------
  const bannerColors = [0xff8a80, 0xffd166, 0x9be7a0, 0x7ad7f0, 0xc7a2ff, 0xffa6d1];
  for (let i = 0; i < 15; i++) {
    const shape = new THREE.Shape();
    shape.moveTo(-0.17, 0); shape.lineTo(0.17, 0); shape.lineTo(0, -0.36); shape.closePath();
    const tri = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshLambertMaterial({ color: bannerColors[i % 6], side: THREE.DoubleSide }));
    tri.position.set(-2.8 + i * 0.4, 3.42, -2.47);
    g.add(tri);
  }
  addMesh(g, new THREE.BoxGeometry(6.2, 0.025, 0.025), lam(0xffffff), 0, 3.42, -2.46);

  const clock = new THREE.Group();
  clock.position.set(2.35, 2.46, -2.47);
  g.add(clock);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 32), lam(0xffffff));
  face.rotation.x = Math.PI / 2;
  clock.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.03, 8, 32), lam(0x5b6b7c));
  rim.position.z = 0.02;
  clock.add(rim);
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.02), lam(0x3a3a3a));
  hourHand.position.set(0.03, 0.05, 0.04); hourHand.rotation.z = -0.6; clock.add(hourHand);
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.17, 0.02), lam(0x3a3a3a));
  minHand.position.set(-0.03, 0.07, 0.045); minHand.rotation.z = 0.45; clock.add(minHand);

  // ---------------- 창문 (오른쪽 벽) ----------------
  const win = new THREE.Group();
  win.position.set(3.48, 2.12, -0.3);
  win.rotation.y = -Math.PI / 2;
  g.add(win);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ map: makeSkyTexture() }));
  win.add(glass);
  const white = lam(0xffffff);
  addMesh(win, new THREE.BoxGeometry(2.04, 0.1, 0.12), white, 0, 0.65, 0.03);
  addMesh(win, new THREE.BoxGeometry(2.04, 0.1, 0.12), white, 0, -0.65, 0.03);
  addMesh(win, new THREE.BoxGeometry(0.1, 1.4, 0.12), white, -0.97, 0, 0.03);
  addMesh(win, new THREE.BoxGeometry(0.1, 1.4, 0.12), white, 0.97, 0, 0.03);
  addMesh(win, new THREE.BoxGeometry(0.055, 1.3, 0.09), white, 0, 0, 0.05);
  addMesh(win, new THREE.BoxGeometry(1.85, 0.055, 0.09), white, 0, 0.06, 0.05);
  addMesh(win, new THREE.BoxGeometry(2.16, 0.07, 0.24), white, 0, -0.73, 0.08);

  // ---------------- 둥근 러그 · 매트 ----------------
  const rug = addMesh(g, new THREE.CylinderGeometry(0.85, 0.85, 0.02, 48), lam(0xffe3ec), 0.42, 0.01, 0.5);
  rug.receiveShadow = true;
  addMesh(g, new THREE.CylinderGeometry(0.6, 0.6, 0.022, 48), lam(0xfff3c4), 0.42, 0.012, 0.5);
  addMesh(g, new THREE.TorusGeometry(0.78, 0.05, 8, 48), lam(0xffc9dc), 0.42, 0.03, 0.5).rotation.x = Math.PI / 2;

  const matBase = addMesh(g, new THREE.BoxGeometry(1.04, 0.03, 2.4), lam(0xa58cf0), -0.96, 0.015, -0.75);
  matBase.receiveShadow = true;
  const mat = addMesh(g, new THREE.BoxGeometry(0.94, 0.04, 2.3), lam(0xc9b6ff), -0.96, 0.03, -0.75);
  mat.receiveShadow = true;
  [-1.45, -0.75, -0.05].forEach((z) => {
    addMesh(g, new THREE.BoxGeometry(0.94, 0.006, 0.08), lam(0xfff0a8), -0.96, 0.052, z);
  });

  // ---------------- 의자 (앉기용) ----------------
  const chair = new THREE.Group();
  chair.position.set(0.95, 0, -0.35);
  chair.rotation.y = -0.3;
  g.add(chair);
  const blue = lam(0x7ad7f0);
  const wood = lam(0xc98a4b);
  const seat = addMesh(chair, new THREE.BoxGeometry(0.52, 0.08, 0.48), blue, 0, 0.28, 0);
  seat.castShadow = true; seat.receiveShadow = true;
  const backrest = addMesh(chair, new THREE.BoxGeometry(0.52, 0.52, 0.07), blue, 0, 0.74, -0.21);
  backrest.rotation.x = -0.08;
  backrest.castShadow = true;
  for (const s of [-1, 1]) {
    addMesh(chair, new THREE.CylinderGeometry(0.025, 0.025, 0.5, 10), wood, s * 0.2, 0.52, -0.215);
    for (const z of [-1, 1]) {
      const leg = addMesh(chair, new THREE.CylinderGeometry(0.03, 0.03, 0.3, 10), wood, s * 0.21, 0.145, z * 0.19);
      leg.castShadow = true;
    }
  }

  // ---------------- 선생님 책상 + 소품 ----------------
  const desk = new THREE.Group();
  desk.position.set(-2.55, 0, -1.95);
  desk.rotation.y = 0.3;
  g.add(desk);
  const dTop = addMesh(desk, new THREE.BoxGeometry(1.3, 0.07, 0.64), lam(0xdba56c), 0, 0.74, 0);
  dTop.castShadow = true; dTop.receiveShadow = true;
  const dBody = addMesh(desk, new THREE.BoxGeometry(1.14, 0.68, 0.52), lam(0xc98a4b), 0, 0.36, 0);
  dBody.castShadow = true;
  addMesh(desk, new THREE.BoxGeometry(1.0, 0.5, 0.03), lam(0xffd166), 0, 0.36, 0.27);
  // 책 더미
  addMesh(desk, new THREE.BoxGeometry(0.32, 0.06, 0.24), lam(0xff8a80), -0.32, 0.805, 0.05).rotation.y = 0.15;
  addMesh(desk, new THREE.BoxGeometry(0.3, 0.05, 0.22), lam(0x7ad7f0), -0.31, 0.86, 0.04).rotation.y = -0.1;
  addMesh(desk, new THREE.BoxGeometry(0.28, 0.05, 0.2), lam(0x9be7a0), -0.31, 0.91, 0.05).rotation.y = 0.2;
  // 화분
  const pot = addMesh(desk, new THREE.CylinderGeometry(0.1, 0.075, 0.16, 16), lam(0xd97b4f), 0.38, 0.855, -0.02);
  pot.castShadow = true;
  const leafMat = lam(0x4fc06a);
  [[0, 0.16, 0], [0.07, 0.12, 0.03], [-0.07, 0.13, -0.02], [0.02, 0.2, -0.04]].forEach(([x, y, z], i) => {
    const l = addMesh(desk, new THREE.SphereGeometry(0.075, 14, 10), leafMat, 0.38 + x, 0.86 + y, -0.02 + z);
    l.scale.set(1, 1.2, 1);
  });

  // ---------------- 책장 (오른쪽 뒤) ----------------
  const shelf = new THREE.Group();
  shelf.position.set(2.6, 0, -2.18);
  g.add(shelf);
  const wood2 = lam(0xc98a4b);
  addMesh(shelf, new THREE.BoxGeometry(1.06, 1.56, 0.06), wood2, 0, 0.78, -0.16);
  addMesh(shelf, new THREE.BoxGeometry(0.07, 1.6, 0.34), wood2, -0.5, 0.8, 0);
  addMesh(shelf, new THREE.BoxGeometry(0.07, 1.6, 0.34), wood2, 0.5, 0.8, 0);
  [0.05, 0.55, 1.05, 1.55].forEach((y) => addMesh(shelf, new THREE.BoxGeometry(1.06, 0.06, 0.34), wood2, 0, y, 0));
  const bookCols = [0xff8a80, 0xffd166, 0x7ad7f0, 0x9be7a0, 0xc7a2ff, 0xffa6d1, 0xffb37a, 0x8fd3ff];
  let bi = 0;
  [0.13, 0.63, 1.13].forEach((rowY) => {
    let x = -0.4;
    for (let k = 0; k < 7; k++) {
      const w = 0.07 + ((k * 3 + bi) % 3) * 0.02;
      const h = 0.26 + ((k * 5 + bi) % 4) * 0.035;
      const b = addMesh(shelf, new THREE.BoxGeometry(w, h, 0.2), lam(bookCols[(bi++) % bookCols.length]), x + w / 2, rowY + h / 2, 0.02);
      x += w + 0.02;
      if (x > 0.42) break;
    }
  });

  // ---------------- 화분 (왼쪽 뒤 코너) ----------------
  const bigPot = addMesh(g, new THREE.CylinderGeometry(0.24, 0.17, 0.36, 18), lam(0xd97b4f), -3.0, 0.18, -2.1);
  bigPot.castShadow = true;
  const bigLeaf = lam(0x45b862);
  [[0, 0.52, 0, 0.26], [0.16, 0.68, 0.02, 0.22], [-0.16, 0.66, 0.0, 0.22], [0.0, 0.82, -0.05, 0.22], [0.1, 0.5, 0.12, 0.2], [-0.12, 0.5, -0.1, 0.2]].forEach(([x, y, z, r]) => {
    const l = addMesh(g, new THREE.SphereGeometry(r, 16, 12), bigLeaf, -3.0 + x, y, -2.1 + z);
    l.scale.set(1, 1.25, 1);
    l.castShadow = true;
  });

  // ---------------- 칠판 그리기 ----------------
  const BOARD = {
    ko: {
      title: '오늘의 명령어',
      hint: '말해 보세요! 아바타가 움직여요',
      cmds: [
        ['앉아', 'sit'], ['일어나', 'stand'], ['누워', 'lie down'], ['점프', 'jump'],
        ['손 흔들어', 'wave'], ['박수', 'clap'], ['돌아', 'spin'], ['걸어', 'walk'],
      ],
      quizTitle: '선생님 문제',
      qLabel: (i, n) => `문제 ${i} / ${n}`,
      answer: '정답',
      done: '모두 맞혔어요!',
      doneSub: '참 잘했어요!',
      noAns: '(정답 없음)',
    },
    en: {
      title: 'Today\u2019s Commands',
      hint: 'Say it! The avatar will move',
      cmds: [
        ['Sit', 'sit'], ['Stand', 'stand'], ['Lie down', 'lie down'], ['Jump', 'jump'],
        ['Wave', 'wave'], ['Clap', 'clap'], ['Spin', 'spin'], ['Walk', 'walk'],
      ],
      quizTitle: 'Teacher\u2019s Quiz',
      qLabel: (i, n) => `Question ${i} / ${n}`,
      answer: 'Answer',
      done: 'All correct!',
      doneSub: 'Great job!',
      noAns: '(no answer)',
    },
  };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(ctx, text, cx, y, maxW, lineH) {
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    // 한글이 공백 없이 길면 글자 단위로 자르기
    const out = [];
    for (const l of lines) {
      if (ctx.measureText(l).width <= maxW || l.length <= 1) { out.push(l); continue; }
      let cur = '';
      for (const ch of l) {
        if (ctx.measureText(cur + ch).width > maxW && cur) { out.push(cur); cur = ch; } else cur += ch;
      }
      if (cur) out.push(cur);
    }
    out.forEach((l, i) => ctx.fillText(l, cx, y + i * lineH));
    return out.length;
  }

  function redrawBoard(view) {
    const ctx = boardCanvas.getContext('2d');
    const W = boardCanvas.width, H = boardCanvas.height;
    const lang = view.lang === 'en' ? 'en' : 'ko';
    const T = BOARD[lang];

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#2f6152');
    bg.addColorStop(1, '#234c40');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.68);
    vg.addColorStop(0, 'rgba(255,255,255,0.07)');
    vg.addColorStop(1, 'rgba(0,0,0,0.24)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 4;
    roundRect(ctx, 16, 16, W - 32, H - 32, 22);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chalk = '#f7f3e3';

    if (view.mode === 'commands') {
      ctx.fillStyle = chalk;
      ctx.font = '900 56px "Noto Sans KR","Malgun Gothic","Segoe UI",sans-serif';
      ctx.fillText(T.title, W / 2, 68);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '700 26px "Noto Sans KR","Malgun Gothic","Segoe UI",sans-serif';
      ctx.fillText(T.hint, W / 2, 112);

      const colX = [275, 749];
      const rowY = [178, 262, 346, 430];
      T.cmds.forEach(([label, en], i) => {
        const cx = colX[i < 4 ? 0 : 1];
        const cy = rowY[i % 4];
        roundRect(ctx, cx - 205, cy - 32, 410, 64, 16);
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#ffe07a';
        ctx.font = '900 30px "Noto Sans KR","Malgun Gothic","Segoe UI",sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${i + 1}`, cx - 186, cy + 1);
        ctx.fillStyle = chalk;
        ctx.font = '900 38px "Noto Sans KR","Malgun Gothic","Segoe UI",sans-serif';
        ctx.fillText(label, cx - 150, cy + 1);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#bfe9d2';
        ctx.font = '700 24px "Segoe UI",sans-serif';
        ctx.fillText(`(${en})`, cx + 190, cy + 2);
        ctx.textAlign = 'center';
      });
    } else if (view.allDone) {
      ctx.fillStyle = '#ffe07a';
      ctx.font = '900 92px "Noto Sans KR","Malgun Gothic","Segoe UI",sans-serif';
      ctx.fillText(T.done, W / 2, 205);
      ctx.fillStyle = chalk;
      ctx.font = '800 50px "Noto Sans KR","Malgun Gothic","Segoe UI",sans-serif';
      ctx.fillText(T.doneSub, W / 2, 305);
      // 별 그리기
      const star = (cx, cy, r, color) => {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rr = i % 2 === 0 ? r : r * 0.45;
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      };
      star(300, 408, 42, '#ffe07a');
      star(512, 425, 54, '#ffd166');
      star(724, 408, 42, '#ffe07a');
    } else {
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '800 30px "Noto Sans KR","Malgun Gothic","Segoe UI",sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(T.quizTitle, 52, 62);
      ctx.textAlign = 'right';
      ctx.fillText(T.qLabel(view.index, view.total), W - 52, 62);
      ctx.textAlign = 'center';

      // 문제
      ctx.fillStyle = chalk;
      const qSize = view.question.length > 40 ? 46 : 58;
      ctx.font = `900 ${qSize}px "Noto Sans KR","Malgun Gothic","Segoe UI",sans-serif`;
      const n = wrapText(ctx, view.question, W / 2, view.question.length > 40 ? 185 : 220, W - 150, qSize * 1.35);
      // 정답 표시
      const ansY = Math.max(300, 185 + n * qSize * 1.35 + 40);
      if (view.revealed || view.solved) {
        roundRect(ctx, 190, Math.min(ansY, 372), W - 380, 84, 18);
        ctx.fillStyle = view.solved ? 'rgba(155,231,160,0.22)' : 'rgba(255,224,122,0.16)';
        ctx.fill();
        ctx.strokeStyle = view.solved ? '#9be7a0' : '#ffe07a';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = view.solved ? '#b9f5bd' : '#ffe07a';
        ctx.font = '900 46px "Noto Sans KR","Malgun Gothic","Segoe UI",sans-serif';
        const ansText = view.answer ? `${view.solved ? '\u2713 ' : ''}${T.answer}: ${view.answer}` : T.noAns;
        ctx.fillText(ansText, W / 2, Math.min(ansY, 372) + 44, W - 430);
      }
    }
    boardTex.needsUpdate = true;
  }

  return { boardCanvas, boardTex, boardGroup, redrawBoard, sun, hemi };
}
