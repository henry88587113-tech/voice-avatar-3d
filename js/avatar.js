// 3D 귀여운 아바타 리그 + 8가지 동작 애니메이션 (음성 명령 3D 아바타 교실)
import * as THREE from '../vendor/three.module.min.js';

export const ACTION_NAMES = ['sit', 'stand', 'lie', 'jump', 'wave', 'clap', 'spin', 'walk'];

function toonGradient() {
  const data = new Uint8Array([120, 190, 235, 255]);
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export function createAvatarRig() {
  const grad = toonGradient();
  const M = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
  const B = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });

  const mats = {
    skin: M(0xffd7b5),
    hair: M(0x4a2c1d),
    shirt: M(0xffd35c),
    overall: M(0x3d84f5),
    shoe: M(0xff6b6b),
    white: B(0xffffff),
    eye: B(0x2b1a14),
    brow: B(0x4a2c1d),
    mouth: B(0x7a2f2a),
    mouthLine: B(0x5a2a20),
    cheek: B(0xff9fb4, { transparent: true, opacity: 0.85 }),
    tie: M(0xff6fa5),
    tongue: B(0xff7d8d),
  };

  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  const root = new THREE.Group();   // 월드 배치 (위치 / 회전)
  const body = new THREE.Group();   // 스쿼시·스트레치 / 숨쉬기
  root.add(body);

  const hips = new THREE.Group();
  hips.position.y = 0.62;
  body.add(hips);
  const torso = new THREE.Group();
  hips.add(torso);

  // ---- 몸통 (노란 티셔츠 + 파란 멜빵) ----
  const torsoMesh = add(torso, new THREE.CapsuleGeometry(0.185, 0.2, 10, 20), mats.shirt, 0, 0.24, 0);
  torsoMesh.scale.set(1.06, 1, 0.86);
  const pants = add(torso, new THREE.CapsuleGeometry(0.193, 0.08, 10, 20), mats.overall, 0, 0.07, 0);
  pants.scale.set(1.05, 1, 0.9);
  const bib = add(torso, new THREE.BoxGeometry(0.22, 0.2, 0.04), mats.overall, 0, 0.3, 0.155);
  bib.rotation.x = -0.06;
  for (const s of [-1, 1]) {
    const strap = add(torso, new THREE.BoxGeometry(0.055, 0.26, 0.035), mats.overall, s * 0.105, 0.42, 0.15);
    strap.rotation.x = -0.38;
    add(torso, new THREE.SphereGeometry(0.024, 10, 8), mats.white, s * 0.105, 0.3, 0.178);
  }

  // ---- 머리 ----
  const head = new THREE.Group();
  head.position.set(0, 0.6, 0);
  torso.add(head);

  const headMesh = add(head, new THREE.SphereGeometry(0.3, 36, 28), mats.skin, 0, 0.17, 0);
  headMesh.scale.set(1.05, 0.98, 0.95);

  const hairCap = add(head, new THREE.SphereGeometry(0.318, 36, 28), mats.hair, 0, 0.2, -0.06);
  hairCap.scale.set(1.05, 1.0, 1.0);

  // 양갈래 머리 (귀여운 방울)
  for (const s of [-1, 1]) {
    const bun = add(head, new THREE.SphereGeometry(0.105, 20, 16), mats.hair, s * 0.235, 0.43, -0.05);
    bun.scale.set(1, 1, 1);
    const tie = add(head, new THREE.SphereGeometry(0.05, 14, 10), mats.tie, s * 0.185, 0.37, -0.035);
    tie.scale.set(1.2, 0.7, 1.1);
  }
  // 앞머리
  const bangs = [
    [-0.19, 0.36, 0.165, 0.075],
    [-0.07, 0.39, 0.2, 0.08],
    [0.06, 0.39, 0.2, 0.08],
    [0.18, 0.36, 0.165, 0.075],
  ];
  for (const [x, y, z, r] of bangs) {
    const b = add(head, new THREE.SphereGeometry(r, 16, 12), mats.hair, x, y, z);
    b.scale.set(1.1, 0.85, 0.6);
  }

  // 눈
  const eyes = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(s * 0.115, 0.205, 0.268);
    head.add(eg);
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.064, 18, 14), mats.white);
    sclera.scale.set(0.92, 1.12, 0.42);
    eg.add(sclera);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.046, 16, 12), mats.eye);
    pupil.position.set(s * -0.004, -0.004, 0.022);
    pupil.scale.set(0.86, 1.0, 0.4);
    eg.add(pupil);
    const hi = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), mats.white);
    hi.position.set(0.018, 0.02, 0.042);
    eg.add(hi);
    eyes.push(eg);
    // 눈썹
    const br = add(head, new THREE.BoxGeometry(0.085, 0.02, 0.02), mats.brow, s * 0.115, 0.305, 0.266);
    br.rotation.z = s * -0.12;
    br.castShadow = false;
    // 볼터치
    const ck = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), mats.cheek);
    ck.position.set(s * 0.2, 0.125, 0.21);
    ck.scale.set(1.15, 0.72, 0.25);
    ck.rotation.y = s * 0.55;
    head.add(ck);
  }

  // 입
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, 0.105, 0.272);
  head.add(mouthGroup);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 8, 20, Math.PI), mats.mouthLine);
  smile.rotation.z = Math.PI;
  smile.position.y = 0.03;
  mouthGroup.add(smile);
  const openMouth = new THREE.Mesh(new THREE.SphereGeometry(0.062, 18, 14), mats.mouth);
  openMouth.scale.set(0.95, 0.85, 0.35);
  openMouth.position.set(0, -0.005, 0.01);
  mouthGroup.add(openMouth);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), mats.tongue);
  tongue.scale.set(1, 0.5, 0.4);
  tongue.position.set(0, -0.03, 0.032);
  mouthGroup.add(tongue);

  // ---- 팔 ----
  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.245, 0.44, 0);
    torso.add(shoulder);
    const sleeve = add(shoulder, new THREE.SphereGeometry(0.088, 18, 14), mats.shirt, 0, -0.02, 0);
    sleeve.scale.set(1, 0.95, 1);
    add(shoulder, new THREE.CapsuleGeometry(0.06, 0.15, 8, 14), mats.skin, 0, -0.13, 0);
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.25, 0);
    shoulder.add(elbow);
    add(elbow, new THREE.CapsuleGeometry(0.054, 0.14, 8, 14), mats.skin, 0, -0.115, 0);
    const hand = new THREE.Group();
    hand.position.set(0, -0.235, 0);
    elbow.add(hand);
    const palm = add(hand, new THREE.SphereGeometry(0.078, 18, 14), mats.skin, 0, -0.012, 0);
    palm.scale.set(1, 1.05, 0.82);
    add(hand, new THREE.SphereGeometry(0.032, 12, 10), mats.skin, -side * 0.055, 0.015, 0.03);
    return { shoulder, elbow, hand };
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  // ---- 다리 ----
  const makeLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.105, -0.02, 0);
    hips.add(hip);
    add(hip, new THREE.CapsuleGeometry(0.078, 0.14, 8, 14), mats.overall, 0, -0.125, 0);
    const knee = new THREE.Group();
    knee.position.set(0, -0.27, 0);
    hip.add(knee);
    add(knee, new THREE.CapsuleGeometry(0.064, 0.12, 8, 14), mats.skin, 0, -0.11, 0);
    const sock = add(knee, new THREE.CapsuleGeometry(0.068, 0.03, 8, 14), mats.white, 0, -0.2, 0);
    const foot = new THREE.Group();
    foot.position.set(0, -0.24, 0);
    knee.add(foot);
    const shoe = add(foot, new THREE.SphereGeometry(0.085, 18, 14), mats.shoe, 0, -0.025, 0.05);
    shoe.scale.set(1.08, 0.78, 1.55);
    return { hip, knee, foot };
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  const rig = {
    root, body, hips, torso, head, eyes, smile, openMouth, tongue,
    armL, armR, legL, legR,
    setFace({ blink = 0, mouthOpen = 0, smileAmt = 1 }) {
      const sy = Math.max(0.07, 1 - blink * 0.93);
      eyes[0].scale.y = sy;
      eyes[1].scale.y = sy;
      const open = Math.max(0, Math.min(1, mouthOpen));
      if (open > 0.05) {
        openMouth.visible = true;
        tongue.visible = true;
        openMouth.scale.set(0.95 * (0.72 + 0.28 * open), 0.9 * open + 0.05, 0.35);
        smile.visible = false;
      } else {
        openMouth.visible = false;
        tongue.visible = false;
        smile.visible = true;
        smile.scale.set(1, 0.72 + 0.55 * smileAmt, 1);
      }
    },
  };
  return rig;
}

// ---------------- 자세(포즈) 시스템 ----------------

const BASE = {
  rootX: 0, rootY: 0, rootZ: 0.3, rootRX: 0, rootRY: 0, rootRZ: 0,
  scaleX: 1, scaleY: 1, scaleZ: 1, bodyY: 0,
  hipsY: 0.62, torsoRX: 0, torsoRY: 0, torsoRZ: 0,
  headRX: 0, headRY: 0, headRZ: 0,
  legLX: 0, legLZ: -0.07, legRX: 0, legRZ: 0.07, kneeLX: 0, kneeRX: 0, footLX: 0, footRX: 0,
  armLX: 0, armLY: 0, armLZ: -0.16, armRX: 0, armRY: 0, armRZ: 0.16,
  elbowLX: -0.14, elbowLZ: 0, elbowRX: -0.14, elbowRZ: 0,
  handLX: 0, handLZ: 0, handRX: 0, handRZ: 0,
};

const ROOT_KEYS = new Set(['rootX', 'rootY', 'rootZ', 'rootRX', 'rootRY', 'rootRZ']);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const easeInOutCubic = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

export class AvatarController {
  constructor(rig) {
    this.rig = rig;
    this.cur = { ...BASE };
    this.mode = 'stand';
    this.t = 0;
    this.talking = false;
    this.onClap = null;
    this._clapN = 0;
    this._blinkT = -1;
    this._nextBlink = 2.2;
    this.apply(this.cur);
  }

  trigger(name) {
    if (!ACTION_NAMES.includes(name)) return false;
    this.mode = name;
    this.t = 0;
    this._clapN = 0;
    return true;
  }

  apply(p) {
    const r = this.rig;
    r.root.position.set(p.rootX, p.rootY, p.rootZ);
    r.root.rotation.set(p.rootRX, p.rootRY, p.rootRZ);
    r.body.scale.set(p.scaleX, p.scaleY, p.scaleZ);
    r.body.position.y = p.bodyY;
    r.hips.position.y = p.hipsY;
    r.torso.rotation.set(p.torsoRX, p.torsoRY, p.torsoRZ);
    r.head.rotation.set(p.headRX, p.headRY, p.headRZ);
    r.armL.shoulder.rotation.set(p.armLX, p.armLY, p.armLZ);
    r.armR.shoulder.rotation.set(p.armRX, p.armRY, p.armRZ);
    r.armL.elbow.rotation.set(p.elbowLX, 0, p.elbowLZ);
    r.armR.elbow.rotation.set(p.elbowRX, 0, p.elbowRZ);
    r.armL.hand.rotation.set(p.handLX, 0, p.handLZ);
    r.armR.hand.rotation.set(p.handRX, 0, p.handRZ);
    r.legL.hip.rotation.set(p.legLX, 0, p.legLZ);
    r.legR.hip.rotation.set(p.legRX, 0, p.legRZ);
    r.legL.knee.rotation.x = p.kneeLX;
    r.legR.knee.rotation.x = p.kneeRX;
    r.legL.foot.rotation.x = p.footLX;
    r.legR.foot.rotation.x = p.footRX;
  }

  update(dt, time) {
    this.t += dt;
    let target;
    switch (this.mode) {
      case 'stand': target = this.standPose(time); break;
      case 'sit': target = this.sitPose(time); break;
      case 'lie': target = this.liePose(time); break;
      case 'jump':
        target = this.jumpPose();
        if (this.t > 1.45) this._next('stand');
        break;
      case 'wave':
        target = this.wavePose();
        if (this.t > 2.9) this._next('stand');
        break;
      case 'clap': {
        const freq = 2.6;
        const ph = this.t * freq;
        const c = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
        const n = Math.floor(ph + 0.5);
        if (n > this._clapN && this.t > 0.22) {
          this._clapN = n;
          if (this.onClap) this.onClap();
        }
        target = this.clapPose(c);
        if (this.t > 3.45) this._next('stand');
        break;
      }
      case 'spin':
        target = this.spinPose();
        if (this.t > 1.5) {
          this.cur.rootRY -= Math.PI * 2;
          this._next('stand');
        }
        break;
      case 'walk':
        target = this.walkPose();
        if (this.t > 4.35) this._next('stand');
        break;
      default:
        target = this.standPose(time);
    }

    const k = 1 - Math.exp(-dt * 15);
    const kr = 1 - Math.exp(-dt * 12);
    const cur = this.cur;
    for (const key in cur) {
      const rate = ROOT_KEYS.has(key) ? kr : k;
      cur[key] += (target[key] - cur[key]) * rate;
    }
    this.apply(cur);
    this._updateFace(dt, time);
  }

  _next(mode) {
    this.mode = mode;
    this.t = 0;
  }

  _updateFace(dt, time) {
    let blink = 0;
    if (this.mode === 'lie') {
      blink = 1;
    } else if (this._blinkT >= 0) {
      this._blinkT += dt;
      const u = this._blinkT / 0.16;
      blink = Math.sin(Math.PI * Math.min(1, u));
      if (u >= 1) {
        this._blinkT = -1;
        this._nextBlink = 1.8 + Math.random() * 2.8;
      }
    } else {
      this._nextBlink -= dt;
      if (this._nextBlink <= 0) this._blinkT = 0;
    }
    let mouthOpen = 0;
    if (this.talking) mouthOpen = 0.55 + 0.45 * Math.sin(time * 17);
    const happy = this.mode === 'wave' || this.mode === 'clap' || this.mode === 'spin' || this.mode === 'jump' ? 1 : 0.45;
    this.rig.setFace({ blink, mouthOpen: Math.max(0, mouthOpen), smileAmt: happy });
  }

  // ---------------- 동작별 포즈 ----------------

  standPose(time) {
    const p = { ...BASE };
    const b = Math.sin(time * 1.8);
    p.bodyY = b * 0.012;
    p.torsoRX = 0.02 + b * 0.015;
    p.headRX = -0.015 * b;
    p.headRY = 0.12 * Math.sin(time * 0.6);
    p.headRZ = 0.03 * Math.sin(time * 0.9);
    p.armLX = 0.04 * b;
    p.armRX = -0.04 * b;
    p.armLZ = -0.16 - 0.02 * b;
    p.armRZ = 0.16 + 0.02 * b;
    p.elbowLX = -0.16;
    p.elbowRX = -0.16;
    return p;
  }

  sitPose(time) {
    const p = { ...BASE };
    p.rootX = 0.95;
    p.rootY = -0.27;
    p.rootZ = -0.35;
    p.rootRY = -0.3;
    p.legLX = -1.5;
    p.legRX = -1.5;
    p.legLZ = -0.16;
    p.legRZ = 0.16;
    p.kneeLX = 1.5;
    p.kneeRX = 1.5;
    p.footLX = 0;
    p.footRX = 0;
    p.torsoRX = 0.05 + 0.015 * Math.sin(time * 1.6);
    p.headRY = 0.12 * Math.sin(time * 0.7);
    p.headRZ = 0.04 * Math.sin(time * 0.9);
    p.armLX = -0.62;
    p.armLZ = 0.26;
    p.elbowLX = -0.62;
    p.elbowLZ = -0.22;
    p.armRX = -0.62;
    p.armRZ = -0.26;
    p.elbowRX = -0.62;
    p.elbowRZ = 0.22;
    return p;
  }

  liePose(time) {
    const p = { ...BASE };
    p.rootX = -0.96;
    p.rootZ = 0.18;
    p.rootRY = 0;
    const br = Math.sin(time * 1.5);
    if (this.t < 0.4) {
      // 먼저 매트 발치로 이동한 뒤 눕기
      p.rootY = 0;
    } else {
      p.rootY = 0.27;
      p.rootRX = -Math.PI / 2;
    }
    p.headRX = 0.25;
    p.headRZ = 0;
    p.armLZ = -0.72 - 0.05 * br;
    p.armRZ = 0.72 + 0.05 * br;
    p.armLX = 0;
    p.armRX = 0;
    p.elbowLX = -0.08;
    p.elbowRX = -0.08;
    p.legLZ = -0.12;
    p.legRZ = 0.12;
    p.scaleX = 1 + 0.015 * br;
    p.scaleY = 1 + 0.02 * br;
    p.scaleZ = 1 + 0.06 * (0.5 + 0.5 * br);
    return p;
  }

  jumpPose() {
    const t = this.t;
    const p = { ...BASE };
    if (t < 0.18) {
      const q = t / 0.18;
      p.scaleY = 1 - 0.22 * q;
      p.scaleX = 1 + 0.14 * q;
      p.scaleZ = 1 + 0.14 * q;
      p.legLX = -0.5 * q;
      p.legRX = -0.5 * q;
      p.kneeLX = 1.0 * q;
      p.kneeRX = 1.0 * q;
      p.footLX = -0.5 * q;
      p.footRX = -0.5 * q;
      p.armLX = 0.6 * q;
      p.armRX = 0.6 * q;
      p.torsoRX = 0.2 * q;
      p.headRX = -0.1 * q;
    } else if (t < 0.8) {
      const u = (t - 0.18) / 0.62;
      p.rootY = 4 * 0.62 * u * (1 - u);
      const s = Math.sin(Math.PI * u);
      p.scaleY = 1 + 0.16 * Math.sin(Math.PI * Math.min(1, u * 1.4));
      p.scaleX = 1 - 0.07 * s;
      p.scaleZ = 1 - 0.07 * s;
      const up = Math.sin(Math.PI * Math.min(1, u * 1.15));
      p.armLZ = -0.16 - 2.25 * up;
      p.armRZ = 0.16 + 2.25 * up;
      p.armLX = 0;
      p.armRX = 0;
      p.elbowLX = -0.1;
      p.elbowRX = -0.1;
      p.legLX = -0.55 * s;
      p.legRX = -0.55 * s;
      p.kneeLX = 1.0 * s;
      p.kneeRX = 1.0 * s;
      p.torsoRX = -0.08 * s;
    } else if (t < 1.0) {
      const q = Math.sin(Math.PI * ((t - 0.8) / 0.2));
      p.scaleY = 1 - 0.26 * q;
      p.scaleX = 1 + 0.16 * q;
      p.scaleZ = 1 + 0.16 * q;
      p.legLX = -0.5 * q;
      p.legRX = -0.5 * q;
      p.kneeLX = 1.0 * q;
      p.kneeRX = 1.0 * q;
      p.footLX = -0.5 * q;
      p.footRX = -0.5 * q;
      p.armLX = -0.7 * q;
      p.armRX = -0.7 * q;
      p.torsoRX = 0.15 * q;
    }
    return p;
  }

  wavePose() {
    const t = this.t;
    const p = { ...BASE };
    const w = Math.sin(t * 9.5);
    p.armRZ = 2.3 + 0.32 * w;
    p.armRX = -0.1;
    p.elbowRX = -0.25;
    p.elbowRZ = 0.3 * Math.sin(t * 9.5 + 0.8);
    p.handRZ = 0.3 * w;
    p.armLZ = -0.35;
    p.armLX = -0.1;
    p.elbowLX = -0.5;
    p.headRZ = -0.1 + 0.05 * w;
    p.headRY = -0.06;
    p.headRX = -0.04;
    p.bodyY = 0.025 * Math.abs(Math.sin(t * 4.75));
    p.torsoRZ = -0.04 * w;
    p.kneeLX = 0.05;
    p.kneeRX = 0.05;
    return p;
  }

  clapPose(c) {
    const p = { ...BASE };
    p.armLX = -0.98;
    p.armRX = -0.98;
    p.armLZ = 0.34 + 0.26 * c;
    p.armRZ = -0.34 - 0.26 * c;
    p.elbowLX = -0.38;
    p.elbowRX = -0.38;
    p.elbowLZ = -0.5 - 0.1 * c;
    p.elbowRZ = 0.5 + 0.1 * c;
    p.headRX = 0.06 + 0.04 * c;
    p.headRZ = 0.06 * Math.sin(this.t * 5.2);
    p.bodyY = 0.02 * c;
    p.torsoRX = 0.03;
    return p;
  }

  spinPose() {
    const u = clamp(this.t / 1.05, 0, 1);
    const e = easeInOutCubic(u);
    const p = { ...BASE };
    p.rootRY = e * Math.PI * 2;
    p.rootY = 0.12 * Math.sin(Math.PI * u);
    p.armLZ = -1.35;
    p.armRZ = 1.35;
    p.armLX = -0.1;
    p.armRX = -0.1;
    p.elbowLX = -0.1;
    p.elbowRX = -0.1;
    p.scaleY = 1 + 0.06 * Math.sin(Math.PI * u);
    p.legLZ = -0.05;
    p.legRZ = 0.05;
    p.kneeLX = 0.15 * Math.sin(Math.PI * u);
    p.kneeRX = 0.15 * Math.sin(Math.PI * u);
    return p;
  }

  walkPose() {
    const t = this.t;
    const p = { ...BASE };
    const z0 = 0.3;
    const z1 = 1.25;
    const setWalk = (ph, amt) => {
      const s = Math.sin(ph);
      p.legLX = -0.55 * s * amt;
      p.legRX = 0.55 * s * amt;
      p.kneeLX = (0.12 + 0.5 * Math.max(0, s)) * amt;
      p.kneeRX = (0.12 + 0.5 * Math.max(0, -s)) * amt;
      p.footLX = 0.1 * s * amt;
      p.footRX = -0.1 * s * amt;
      p.armLX = 0.5 * s * amt;
      p.armRX = -0.5 * s * amt;
      p.elbowLX = -0.35;
      p.elbowRX = -0.35;
      p.bodyY = 0.03 * Math.abs(Math.cos(ph)) * amt;
      p.torsoRY = 0.06 * s * amt;
      p.headRY = -0.05 * s * amt;
      p.torsoRX = 0.04;
    };
    const W = Math.PI * 2 * 2.4;
    if (t < 1.7) {
      const u = smooth(t / 1.7);
      p.rootZ = z0 + (z1 - z0) * u;
      setWalk(t * W, Math.min(1, t / 0.25));
    } else if (t < 2.15) {
      const u = smooth((t - 1.7) / 0.45);
      p.rootZ = z1;
      p.rootRY = Math.PI * u;
      setWalk((t - 1.7) * W, 0.35);
    } else if (t < 3.85) {
      const u = smooth((t - 2.15) / 1.7);
      p.rootZ = z1 + (z0 - z1) * u;
      p.rootRY = Math.PI;
      setWalk(t * W, 1);
    } else if (t < 4.3) {
      const u = smooth((t - 3.85) / 0.45);
      p.rootZ = z0;
      p.rootRY = Math.PI * (1 - u);
      setWalk((t - 3.85) * W, 0.35 * (1 - u));
    } else {
      p.rootZ = z0;
    }
    return p;
  }
}
