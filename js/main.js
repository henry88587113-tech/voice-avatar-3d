// 음성 명령 3D 아바타 교실 — 메인 로직 (음성 인식 · TTS · 퀴즈 · UI)
import * as THREE from '../vendor/three.module.min.js';
import { createClassroom } from './classroom.js';
import { createAvatarRig, AvatarController, ACTION_NAMES } from './avatar.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------------- 문구 (한국어 / English) ----------------
const I18N = {
  ko: {
    docTitle: '🎤 음성 명령 3D 아바타 교실',
    title: '음성 명령 3D 아바타 교실',
    sub: '말해 보세요! 아바타가 움직여요',
    addProblem: '문제 넣기',
    dragHint: '👆 드래그해서 돌려 보세요 · 휠로 확대',
    loading: '3D 교실을 준비하고 있어요…',
    mic: '말하기',
    micStop: '듣는 중… (누르면 멈춤)',
    inputPh: '예: 앉아 / 점프 / 손 흔들어',
    send: '보내기',
    a_sit: '앉아', a_stand: '일어나', a_lie: '누워', a_jump: '점프',
    a_wave: '손 흔들어', a_clap: '박수', a_spin: '돌아', a_walk: '걸어',
    quizClose: '문제 그만두기', quizPh: '정답을 입력하세요', quizCheck: '확인', quizReveal: '정답 보기', quizNext: '다음 문제 →', quizRetry: '다시 풀기',
    modalTitle: '＋ 선생님 문제 넣기',
    modalHelp: '한 줄에 하나씩 <b>문제 | 정답</b> 으로 적어 주세요. 정답을 비워 두면 문제만 칠판에 보여요. (최대 10문제)',
    modalSample: '예시 채우기', modalCancel: '닫기', modalApply: '칠판에 띄우기',
    progress: (i, n) => `문제 ${i} / ${n}`,
    feedbackCorrect: ['정답이에요! 대단해요!', '맞았어요! 최고예요!', '와! 정답이에요!'],
    feedbackWrong: '아쉬워요! 다시 한 번 생각해 봐요.',
    feedbackNoAns: '정답이 없는 문제라서 다음 문제로 넘어가요.',
    feedbackRevealed: '정답을 확인했어요. 다음 문제로 넘어가 볼까요?',
    feedbackDone: '🎉 문제 완료!',
    feedbackDoneSub: (n) => `${n}문제 모두 정답! 대단해요!`,
    quizStarted: (n) => `칠판에 문제 ${n}개를 붙였어요! 풀어 보세요!`,
    notUnderstood: "음… 잘 못 들었어요. '앉아', '점프'처럼 말해 보세요!",
    noSpeech: '잘 안 들렸어요. 한 번 더 말해 보세요!',
    noPermission: '마이크 권한이 필요해요. 주소창의 마이크를 허용해 주세요.',
    noSupport: '이 브라우저는 음성 인식을 지원하지 않아요. 아래 버튼이나 입력창을 써 주세요.',
    netErr: '음성 인식 서버에 연결하지 못했어요. 입력창을 써 주세요.',
    listening: '듣고 있어요… 말해 보세요!',
    heard: (t) => `🎤 “${t}”`,
    langName: 'EN',
    sample: "사과를 영어로 하면? | apple\n1 더하기 1은? | 2\n'안녕하세요'를 영어로 하면? | hello",
  },
  en: {
    docTitle: '🎤 Voice Command 3D Avatar Classroom',
    title: 'Voice Command 3D Avatar Classroom',
    sub: 'Say it! Your avatar will move',
    addProblem: 'Add quiz',
    dragHint: '👆 Drag to look around · Scroll to zoom',
    loading: 'Preparing the 3D classroom…',
    mic: 'Speak',
    micStop: 'Listening… (tap to stop)',
    inputPh: 'e.g. sit / jump / wave',
    send: 'Send',
    a_sit: 'Sit', a_stand: 'Stand', a_lie: 'Lie down', a_jump: 'Jump',
    a_wave: 'Wave', a_clap: 'Clap', a_spin: 'Spin', a_walk: 'Walk',
    quizClose: 'Stop quiz', quizPh: 'Type your answer', quizCheck: 'Check', quizReveal: 'Show answer', quizNext: 'Next →', quizRetry: 'Play again',
    modalTitle: '＋ Add teacher\u2019s quiz',
    modalHelp: 'One per line as <b>question | answer</b>. Leave the answer empty to show the question only. (up to 10)',
    modalSample: 'Fill example', modalCancel: 'Close', modalApply: 'Show on board',
    progress: (i, n) => `Question ${i} / ${n}`,
    feedbackCorrect: ['Correct! Awesome!', 'Yes! Great job!', 'Woohoo! Correct!'],
    feedbackWrong: 'Not quite — think again!',
    feedbackNoAns: 'This one has no answer. Moving on!',
    feedbackRevealed: 'Here is the answer. Ready for the next one?',
    feedbackDone: '🎉 Quiz complete!',
    feedbackDoneSub: (n) => `You got all ${n} right! Amazing!`,
    quizStarted: (n) => `I put ${n} question${n > 1 ? 's' : ''} on the board. Let's solve them!`,
    notUnderstood: "Hmm, I didn't catch that. Try 'sit' or 'jump'!",
    noSpeech: "I didn't hear you. Please try again!",
    noPermission: 'Microphone permission is needed. Please allow the mic in the address bar.',
    noSupport: 'This browser does not support voice recognition. Please use the buttons or the text box below.',
    netErr: "Couldn't reach the speech service. Please use the text box.",
    listening: 'Listening… say something!',
    heard: (t) => `🎤 “${t}”`,
    langName: '한국어',
    sample: 'How do you say 사과 in English? | apple\nWhat is 1 plus 1? | 2\nHow do you say 안녕하세요 in English? | hello',
  },
};

// 아바타 대답 (TTS + 말풍선)
const REPLIES = {
  ko: {
    sit: '네! 앉을게요!',
    stand: '일어났어요! 차렷!',
    lie: '누워서 쉬어 볼게요~',
    jump: '하나, 둘, 셋, 점프!',
    wave: '안녕하세요! 손 흔들어요!',
    clap: '짝짝짝! 박수!',
    spin: '빙글빙글 돌아요!',
    walk: '앞으로 걸어갔다 올게요!',
  },
  en: {
    sit: "Okay, I'll sit down!",
    stand: 'Standing up! Attention!',
    lie: "I'll lie down and rest.",
    jump: 'One, two, three, jump!',
    wave: 'Hello! Waving hello!',
    clap: 'Clap, clap, clap!',
    spin: 'Spinning around!',
    walk: "I'll walk to the front and back!",
  },
};

// 음성/텍스트 명령 키워드 (한국어·영어 모두 인식)
const KEYWORDS = {
  sit: ['앉아', '앉', 'sit', 'seat'],
  stand: ['일어나', '일어서', '일어', '차렷', 'stand', 'stand up', 'get up'],
  lie: ['누워', '누우', '눕', '엎드', '쉬어', '자자', 'lie down', 'lie', 'lay', 'sleep'],
  jump: ['점프', '뛰어', '뛰', 'jump', 'hop', 'leap'],
  wave: ['손 흔들', '흔들', '안녕', '반가', '인사', '손', 'wave', 'hello', 'hi', 'bye'],
  clap: ['박수', '짝짝', '짝', 'clap', 'applause'],
  spin: ['돌아', '빙글', '한바퀴', '회전', '돌', 'spin', 'turn around', 'turn', 'rotate'],
  walk: ['걸어', '걷', '산책', 'walk'],
};

const state = {
  lang: 'ko',
  items: [],
  index: 0,
  revealed: false,
  solved: false,
  quizActive: false,
  allDone: false,
  fb: { cls: '', text: '' },
  listening: false,
  lastAction: null,
  lastHeard: '',
};
try {
  const saved = localStorage.getItem('va3d-lang');
  if (saved === 'ko' || saved === 'en') state.lang = saved;
} catch (e) { /* 저장소 없음 */ }

// ---------------- 3D 무대 ----------------
const stage = $('stage');
const canvas = $('scene');

let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
} catch (err) {
  renderer = null;
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfe3ff);
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
let classroom = null;
let rig = null;
let controller = null;

if (renderer) {
  classroom = createClassroom(scene);
  rig = createAvatarRig();
  scene.add(rig.root);
  controller = new AvatarController(rig);
} else {
  $('loader').innerHTML = '<p style="padding:24px;text-align:center;line-height:1.6">이 브라우저에서는 3D 그래픽(WebGL)을 켤 수 없어요.<br>다른 브라우저나 최신 Chrome/Safari에서 열어 주세요.</p>';
}

// ---------------- 카메라 (드래그 회전 · 휠 줌) ----------------
const CAM_TARGET = new THREE.Vector3(0, 1.02, 0.08);
const cam = { theta: 0, phi: 1.26, radius: 4.7, tTheta: 0, tPhi: 1.26, tRadius: 4.7, zoomed: false };
function defaultRadius() {
  const a = stage.clientWidth / Math.max(1, stage.clientHeight);
  return a < 0.85 ? 5.2 : 4.7;
}

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  if (renderer) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h, false);
  }
  const a = w / h;
  camera.aspect = a;
  camera.fov = a < 0.85 ? 48 : 40;
  camera.updateProjectionMatrix();
  if (!cam.zoomed) {
    cam.tRadius = defaultRadius();
    cam.radius = cam.tRadius;
  }
}

let drag = null;
canvas.addEventListener('pointerdown', (e) => {
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
  canvas.classList.add('grabbing');
});
canvas.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.x = e.clientX;
  drag.y = e.clientY;
  cam.tTheta = clamp(cam.tTheta - dx * 0.006, -0.7, 0.7);
  cam.tPhi = clamp(cam.tPhi - dy * 0.004, 1.02, 1.47);
});
const endDrag = (e) => {
  if (drag && (!e || e.pointerId === drag.id)) {
    drag = null;
    canvas.classList.remove('grabbing');
  }
};
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  cam.tRadius = clamp(cam.tRadius + e.deltaY * 0.0025, 3.2, 6.8);
  cam.zoomed = true;
}, { passive: false });
canvas.addEventListener('dblclick', () => {
  cam.tTheta = 0;
  cam.tPhi = 1.26;
  cam.tRadius = defaultRadius();
  cam.zoomed = false;
});

function updateCamera(dt) {
  cam.theta += (cam.tTheta - cam.theta) * Math.min(1, dt * 10);
  cam.phi += (cam.tPhi - cam.phi) * Math.min(1, dt * 10);
  cam.radius += (cam.tRadius - cam.radius) * Math.min(1, dt * 8);
  const sp = Math.sin(cam.phi), cp = Math.cos(cam.phi);
  camera.position.set(
    CAM_TARGET.x + cam.radius * sp * Math.sin(cam.theta),
    CAM_TARGET.y + cam.radius * cp,
    CAM_TARGET.z + cam.radius * sp * Math.cos(cam.theta)
  );
  camera.lookAt(CAM_TARGET);
}

// ---------------- 반짝이 효과 ----------------
function makeStarTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,240,170,0.95)');
  g.addColorStop(1, 'rgba(255,220,90,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  x.fillStyle = '#ffffff';
  x.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? 30 : 7;
    const a = (i * Math.PI) / 4;
    const px = 32 + Math.cos(a) * r, py = 32 + Math.sin(a) * r;
    if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
  }
  x.closePath();
  x.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const starTex = makeStarTexture();
const SPARK_COLORS = [0xffe066, 0xff8fb1, 0x7ad7f0, 0xffffff, 0xffb347];
const sparkles = [];
if (renderer) {
  const sparkleGroup = new THREE.Group();
  scene.add(sparkleGroup);
  for (let i = 0; i < 40; i++) {
    const mat = new THREE.SpriteMaterial({ map: starTex, color: 0xffe066, transparent: true, opacity: 0, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    sp.visible = false;
    sparkleGroup.add(sp);
    sparkles.push({ sp, vx: 0, vy: 0, vz: 0, life: 0, max: 1, size: 0.22 });
  }
}

const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();

function sparkleBurst(pos, count = 14) {
  let used = 0;
  for (const p of sparkles) {
    if (p.life > 0) continue;
    p.life = p.max = 0.55 + Math.random() * 0.5;
    p.vx = (Math.random() - 0.5) * 2.8;
    p.vy = 1.2 + Math.random() * 1.8;
    p.vz = (Math.random() - 0.5) * 1.2;
    p.size = 0.055 + Math.random() * 0.075;
    p.sp.position.set(
      pos.x + (Math.random() - 0.5) * 0.8,
      pos.y + (Math.random() - 0.5) * 0.55,
      pos.z + (Math.random() - 0.5) * 0.4
    );
    p.sp.material.color.setHex(SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)]);
    p.sp.visible = true;
    if (++used >= count) break;
  }
}

function updateSparkles(dt) {
  for (const p of sparkles) {
    if (p.life <= 0) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.sp.visible = false;
      continue;
    }
    p.vy -= 3.2 * dt;
    p.sp.position.x += p.vx * dt;
    p.sp.position.y += p.vy * dt;
    p.sp.position.z += p.vz * dt;
    const u = p.life / p.max;
    const sc = p.size * (0.5 + 1.3 * Math.sin(Math.PI * u));
    p.sp.scale.set(sc, sc, 1);
    p.sp.material.opacity = Math.min(1, u * 1.6);
  }
}

if (controller) {
  controller.onClap = () => {
    rig.armL.hand.getWorldPosition(_v);
    rig.armR.hand.getWorldPosition(_v2);
    _v.lerp(_v2, 0.5);
    sparkleBurst(_v, 6);
  };
}

// ---------------- 말풍선 · TTS ----------------
const bubble = $('bubble');
const bubbleHeard = $('bubbleHeard');
const bubbleText = $('bubbleText');
let bubbleTimer = 0;

function showBubble(heard, text, ms = 3600) {
  bubbleHeard.textContent = heard ? `🎤 “${heard}”` : '';
  bubbleText.textContent = text || '';
  bubble.classList.add('show');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => bubble.classList.remove('show'), ms);
}

function updateBubble() {
  if (!bubble.classList.contains('show') || !rig) return;
  rig.head.getWorldPosition(_v);
  _v.y += 0.62;
  _v.project(camera);
  const w = stage.clientWidth, h = stage.clientHeight;
  let x = (_v.x * 0.5 + 0.5) * w;
  let y = (-_v.y * 0.5 + 0.5) * h;
  x = clamp(x, 95, w - 95);
  y = Math.max(84, y - 12);
  bubble.style.left = `${x}px`;
  bubble.style.top = `${y}px`;
}

let speakOn = true;
let talkingTimer = 0;

function speak(text) {
  if (controller) controller.talking = true;
  clearTimeout(talkingTimer);
  talkingTimer = setTimeout(() => { if (controller) controller.talking = false; }, Math.max(900, text.length * 115 + 700));
  if (!speakOn || typeof window.speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const tag = state.lang === 'en' ? 'en-US' : 'ko-KR';
    u.lang = tag;
    u.rate = 1.0;
    u.pitch = 1.25;
    u.volume = 1;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const v = voices.find((x) => x.lang === tag) || voices.find((x) => x.lang && x.lang.startsWith(state.lang === 'en' ? 'en' : 'ko'));
    if (v) u.voice = v;
    u.onstart = () => { if (controller) controller.talking = true; };
    u.onend = () => { if (controller) controller.talking = false; clearTimeout(talkingTimer); };
    u.onerror = () => { if (controller) controller.talking = false; clearTimeout(talkingTimer); };
    window.speechSynthesis.speak(u);
  } catch (e) { /* 음성 합성 미지원 → 말풍선만 */ }
}

// ---------------- 상태 표시 ----------------
let statusTimer = 0;
function setStatus(text, ms = 2400) {
  const el = $('status');
  el.textContent = text || '';
  clearTimeout(statusTimer);
  if (text && ms > 0) statusTimer = setTimeout(() => { el.textContent = ''; }, ms);
}

// ---------------- 동작 실행 · 명령 매칭 ----------------
function highlight(name) {
  document.querySelectorAll('.act').forEach((b) => b.classList.toggle('active', b.dataset.action === name));
}

function doAction(name, { heard = null, reply = null } = {}) {
  if (!ACTION_NAMES.includes(name) || !controller) return false;
  controller.trigger(name);
  const text = reply || REPLIES[state.lang][name];
  showBubble(heard, text);
  speak(text);
  highlight(name);
  state.lastAction = name;
  return true;
}

function matchAction(text) {
  const clean = ` ${String(text).toLowerCase().replace(/[.,!?~"'()[\]]/g, ' ').replace(/\s+/g, ' ')} `;
  let best = null;
  for (const [act, keys] of Object.entries(KEYWORDS)) {
    for (const k of keys) {
      const needle = /^[a-z ]+$/.test(k) ? ` ${k.trim()} ` : k;
      const idx = clean.indexOf(needle);
      if (idx >= 0 && (best === null || idx < best.idx)) best = { act, idx };
    }
  }
  return best ? best.act : null;
}

function processText(text) {
  const t = String(text || '').trim();
  if (!t) return;
  state.lastHeard = t;
  const act = matchAction(t);
  if (act) {
    doAction(act, { heard: t });
  } else {
    const msg = I18N[state.lang].notUnderstood;
    showBubble(t, msg);
    speak(msg);
  }
}

// ---------------- 음성 인식 (Web Speech API) ----------------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
let recognition = null;

function setListening(on) {
  state.listening = on;
  const btn = $('micBtn');
  btn.classList.toggle('listening', on);
  btn.setAttribute('aria-pressed', String(on));
  $('micLabel').textContent = on ? I18N[state.lang].micStop : I18N[state.lang].mic;
}

function setupRecognition() {
  if (!SR) return;
  try {
    const r = new SR();
    r.lang = state.lang === 'en' ? 'en-US' : 'ko-KR';
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    r.onstart = () => {
      setListening(true);
      setStatus(I18N[state.lang].listening, 0);
    };
    r.onresult = (e) => {
      let interim = '', finalText = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += res[0].transcript;
        else interim += res[0].transcript;
      }
      if (interim) setStatus(I18N[state.lang].heard(interim), 0);
      if (finalText) {
        const t = finalText.trim();
        setStatus(I18N[state.lang].heard(t), 2800);
        processText(t);
      }
    };
    r.onerror = (e) => {
      const T = I18N[state.lang];
      const code = e && e.error;
      let msg = T.noSpeech;
      if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') msg = T.noPermission;
      else if (code === 'network') msg = T.netErr;
      else if (code === 'aborted') msg = '';
      if (msg) setStatus(msg, 3600);
      if (code === 'not-allowed' || code === 'service-not-allowed') showBubble(null, msg, 3400);
    };
    r.onend = () => {
      setListening(false);
    };
    recognition = r;
  } catch (e) { recognition = null; }
}

$('micBtn').addEventListener('click', () => {
  const T = I18N[state.lang];
  if (!recognition) {
    setStatus(T.noSupport, 4200);
    showBubble(null, T.noSupport, 3600);
    return;
  }
  if (state.listening) {
    try { recognition.stop(); } catch (e) { /* noop */ }
    return;
  }
  try {
    recognition.lang = state.lang === 'en' ? 'en-US' : 'ko-KR';
    recognition.start();
  } catch (err) {
    try { recognition.abort(); } catch (e2) { /* noop */ }
  }
});

// ---------------- 선생님 문제 (퀴즈) ----------------
let quizToken = 0;
const quizBar = $('quizBar');
const quizInput = $('quizInput');
const quizFeedback = $('quizFeedback');

function parseProblems(text) {
  const items = [];
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    let q = line, a = '';
    const parts = line.split(/\s*(?:\||=>|→)\s*/);
    if (parts.length >= 2) {
      q = parts[0].trim();
      a = parts.slice(1).join(' ').trim();
    } else {
      const m = line.match(/^(.+?)\s*[(\（]\s*(?:정답|answer)\s*[:：]?\s*(.+?)\s*[)\）]\s*$/i);
      if (m) { q = m[1].trim(); a = m[2].trim(); }
    }
    if (q) items.push({ q, a });
  }
  return items.slice(0, 10);
}

function boardView() {
  if (state.quizActive && state.items.length) {
    if (state.allDone) return { mode: 'quiz', lang: state.lang, allDone: true };
    const it = state.items[state.index] || { q: '', a: '' };
    return {
      mode: 'quiz', lang: state.lang, allDone: false,
      index: state.index + 1, total: state.items.length,
      question: it.q, answer: it.a, revealed: state.revealed, solved: state.solved,
    };
  }
  return { mode: 'commands', lang: state.lang };
}

function refreshBoard() {
  if (classroom) classroom.redrawBoard(boardView());
}

function setFb(cls, text) {
  state.fb = { cls, text };
  quizFeedback.className = `quiz-feedback ${cls}`;
  quizFeedback.textContent = text;
}

function renderQuiz() {
  const T = I18N[state.lang];
  if (!state.quizActive) {
    quizBar.hidden = true;
    return;
  }
  quizBar.hidden = false;
  quizFeedback.className = `quiz-feedback ${state.fb.cls}`;
  quizFeedback.textContent = state.fb.text;

  const input = quizInput, submit = $('quizSubmit'), reveal = $('quizReveal'), next = $('quizNext'), retry = $('quizRetry');
  const total = state.items.length;

  if (state.allDone) {
    $('quizProgress').textContent = T.feedbackDone;
    $('quizQuestion').textContent = T.feedbackDoneSub(total);
    input.hidden = true;
    submit.hidden = true;
    reveal.hidden = true;
    next.hidden = true;
    retry.hidden = false;
    return;
  }

  const it = state.items[state.index] || { q: '', a: '' };
  const hasAns = !!it.a;
  const locked = state.solved || state.revealed || !hasAns;
  $('quizProgress').textContent = T.progress(state.index + 1, total);
  $('quizQuestion').textContent = it.q;
  input.hidden = !hasAns;
  submit.hidden = !hasAns;
  input.disabled = locked;
  submit.disabled = locked;
  if (state.solved) input.value = it.a;
  reveal.hidden = !hasAns || state.solved || state.revealed;
  next.hidden = !(state.solved || state.revealed || !hasAns);
  retry.hidden = true;
}

function startQuiz(items) {
  if (!items || !items.length) return;
  quizToken++;
  state.items = items;
  state.index = 0;
  state.revealed = false;
  state.solved = false;
  state.allDone = false;
  state.quizActive = true;
  state.fb = { cls: '', text: '' };
  quizInput.value = '';
  quizInput.disabled = false;
  renderQuiz();
  refreshBoard();
}

function closeQuiz() {
  quizToken++;
  state.quizActive = false;
  state.allDone = false;
  state.items = [];
  state.index = 0;
  state.fb = { cls: '', text: '' };
  quizBar.hidden = true;
  refreshBoard();
}

function nextQuestion() {
  quizToken++;
  if (state.index + 1 >= state.items.length) {
    finishQuiz();
    return;
  }
  state.index++;
  state.revealed = false;
  state.solved = false;
  state.fb = { cls: '', text: '' };
  quizInput.value = '';
  quizInput.disabled = false;
  renderQuiz();
  refreshBoard();
}

function finishQuiz() {
  const T = I18N[state.lang];
  state.allDone = true;
  state.solved = false;
  state.revealed = false;
  state.fb = { cls: 'ok', text: '' };
  renderQuiz();
  refreshBoard();
  showBubble(null, T.feedbackDoneSub(state.items.length));
  speak(T.feedbackDoneSub(state.items.length));
  if (controller) controller.trigger('wave');
  if (rig) {
    rig.head.getWorldPosition(_v);
    _v.y += 0.3;
    sparkleBurst(_v, 26);
  }
}

function onCorrect(guess) {
  const T = I18N[state.lang];
  state.solved = true;
  const praise = T.feedbackCorrect[Math.floor(Math.random() * T.feedbackCorrect.length)];
  setFb('ok', `⭕ ${praise}`);
  renderQuiz();
  refreshBoard();
  showBubble(guess, praise);
  speak(praise);
  if (controller) controller.trigger('clap');
  highlight('clap');
  if (rig) {
    rig.head.getWorldPosition(_v);
    _v.y += 0.3;
    sparkleBurst(_v, 18);
  }
  const tok = ++quizToken;
  setTimeout(() => {
    if (tok !== quizToken || !state.quizActive) return;
    nextQuestion();
  }, 2300);
}

$('quizForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!state.quizActive || state.allDone) return;
  const it = state.items[state.index];
  if (!it) return;
  if (!it.a || state.solved || state.revealed) {
    nextQuestion();
    return;
  }
  const guess = quizInput.value.trim();
  if (!guess) {
    quizInput.focus();
    return;
  }
  if (normAns(guess) === normAns(it.a)) {
    onCorrect(guess);
  } else {
    setFb('no', I18N[state.lang].feedbackWrong);
    quizInput.classList.remove('shake');
    void quizInput.offsetWidth;
    quizInput.classList.add('shake');
    quizInput.select();
  }
});

function normAns(s) {
  return String(s).toLowerCase().replace(/\s+/g, '').replace(/[.,!?'"~`]/g, '');
}

$('quizReveal').addEventListener('click', () => {
  if (!state.quizActive || state.allDone) return;
  state.revealed = true;
  setFb('', I18N[state.lang].feedbackRevealed);
  renderQuiz();
  refreshBoard();
});
$('quizNext').addEventListener('click', () => {
  if (!state.quizActive || state.allDone) return;
  nextQuestion();
});
$('quizRetry').addEventListener('click', () => {
  if (!state.quizActive) return;
  const items = state.items.slice();
  startQuiz(items);
});
$('quizClose').addEventListener('click', closeQuiz);

// ---------------- 문제 넣기 모달 ----------------
const modal = $('modal');
const problemText = $('problemText');

function openModal() {
  if (!problemText.value.trim()) problemText.value = I18N[state.lang].sample;
  modal.hidden = false;
  setTimeout(() => { try { problemText.focus(); } catch (e) { /* noop */ } }, 30);
}
function closeModal() { modal.hidden = true; }

$('problemBtn').addEventListener('click', openModal);
$('modalCancel').addEventListener('click', closeModal);
$('sampleBtn').addEventListener('click', () => {
  problemText.value = I18N[state.lang].sample;
  problemText.focus();
});
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.hidden) closeModal();
});
$('modalApply').addEventListener('click', () => {
  const items = parseProblems(problemText.value);
  if (!items.length) {
    problemText.focus();
    return;
  }
  closeModal();
  startQuiz(items);
  const msg = I18N[state.lang].quizStarted(items.length);
  setStatus(msg, 3400);
  speak(msg);
});

// ---------------- UI 이벤트 ----------------
document.querySelectorAll('.act').forEach((btn) => {
  btn.addEventListener('click', () => doAction(btn.dataset.action));
});

$('textForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = $('textInput');
  const text = inp.value.trim();
  if (!text) { inp.focus(); return; }
  inp.value = '';
  processText(text);
});

$('langBtn').addEventListener('click', () => {
  state.lang = state.lang === 'ko' ? 'en' : 'ko';
  try { localStorage.setItem('va3d-lang', state.lang); } catch (e) { /* noop */ }
  applyLang();
});

$('soundBtn').addEventListener('click', () => {
  speakOn = !speakOn;
  $('soundBtn').textContent = speakOn ? '🔊' : '🔇';
  $('soundBtn').setAttribute('aria-pressed', String(speakOn));
  if (!speakOn) {
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* noop */ }
    if (controller) controller.talking = false;
  }
});

function applyLang() {
  const T = I18N[state.lang];
  document.documentElement.lang = state.lang === 'ko' ? 'ko' : 'en';
  document.title = T.docTitle;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.getAttribute('data-i18n');
    if (T[k] !== undefined) el.innerHTML = T[k];
  });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
    const k = el.getAttribute('data-i18n-ph');
    if (T[k] !== undefined) el.setAttribute('placeholder', T[k]);
  });
  $('langLabel').textContent = T.langName;
  $('micLabel').textContent = state.listening ? T.micStop : T.mic;
  $('soundBtn').textContent = speakOn ? '🔊' : '🔇';
  $('soundBtn').setAttribute('aria-pressed', String(speakOn));
  if (recognition) recognition.lang = state.lang === 'en' ? 'en-US' : 'ko-KR';
  refreshBoard();
  if (state.quizActive) renderQuiz();
}

// ---------------- 메인 루프 ----------------
let last = performance.now();
let shownMode = null;
let loaderHidden = false;

function tick(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  const time = now / 1000;
  if (controller) {
    controller.update(dt, time);
    if (controller.mode !== shownMode) {
      shownMode = controller.mode;
      highlight(ACTION_NAMES.includes(shownMode) ? shownMode : null);
    }
  }
  updateSparkles(dt);
  updateCamera(dt);
  updateBubble();
  if (renderer) renderer.render(scene, camera);
  if (!loaderHidden) {
    loaderHidden = true;
    $('loader').classList.add('hidden');
    setTimeout(() => { $('loader').hidden = true; }, 450);
  }
  requestAnimationFrame(tick);
}

// ---------------- 시작 ----------------
setupRecognition();
resize();
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resize).observe(stage);
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 200));
applyLang();
requestAnimationFrame(tick);

// 테스트·디버그용 핸들 (읽기 전용 성격)
window.__va3d = {
  state, controller, rig, cam, camera, scene, renderer, classroom,
  doAction, processText, matchAction, startQuiz, closeQuiz, nextQuestion, parseProblems, refreshBoard, resize,
  I18N, REPLIES, rendererOk: !!renderer,
  // 테스트용: rAF 없이 애니메이션 시간을 즉시 진행
  advance(sec) {
    if (!controller) return;
    const steps = Math.max(1, Math.round(sec / 0.05));
    const t0 = performance.now() / 1000;
    for (let i = 0; i < steps; i++) controller.update(0.05, t0 + i * 0.05);
    updateSparkles(0.05 * steps);
  },
};
