/**
 * main.js — Bóveda celeste del Mecanismo de Anticitera para Meta Quest (WebXR VR + AR passthrough) y escritorio.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AntikytheraModel, EventEngine, JD_START, J2000, RATES, YEAR, TAU, formatDate, calToJD } from './astro.js';
import { Mechanism, EXTRACT_Z } from './mechanism.js';
import { Vault, SITE } from './vault.js';
import { Notifier } from './notify.js';
import { ControlPanel } from './panel.js';
import { AmbientMusic } from './ambient.js';

const music = new AmbientMusic();
try { if (localStorage.getItem('boveda-music') === 'off') music.enabled = false; } catch { /* sin almacenamiento */ }
/** Arranca la música (requiere gesto del usuario) y comparte el contexto de audio con los avisos. */
function startAudio() {
	music.start();
	if (music.ctx && notifier && !notifier.audio) notifier.audio = music.ctx;
	notifier?.audio?.resume?.();
}
const firstGesture = (e) => {
	if (e?.target?.id === 'btnMusic') return; // ese botón decide por sí mismo
	startAudio(); window.removeEventListener('pointerdown', firstGesture); window.removeEventListener('keydown', firstGesture); };
window.addEventListener('pointerdown', firstGesture);
window.addEventListener('keydown', firstGesture);

const $ = (id) => document.getElementById(id);

/* ------------------------------------------------------------------ */
/*  Simulación                                                         */
/* ------------------------------------------------------------------ */
const SPEEDS = [
	[1 / 1440, '1 min/s'], [1 / 96, '15 min/s'], [1 / 24, '1 h/s'], [0.25, '6 h/s'], [1, '1 día/s'],
	[3, '3 días/s'], [7, '1 semana/s'], [30, '1 mes/s'], [91, '3 meses/s'], [365.25, '1 año/s']
];
const SCALES = { vr: [1, 2.5, 5], ar: [0.6, 1, 2] };
const sim = {
	jd: JD_START, playing: true, speedIdx: 4, dir: 1, effSpeed: 1,
	scaleIdx: 1, mode: 'desktop', labels: true, sound: true, help: false
};
const model = new AntikytheraModel(JD_START);
const events = new EventEngine(model);

/* ------------------------------------------------------------------ */
/*  Escena                                                             */
/* ------------------------------------------------------------------ */
/** Diagnóstico de WebGL para explicar el fallo en lugar de mostrar un error críptico. */
function webglDiagnosis() {
	const c = document.createElement('canvas');
	let gl2 = null, gl1 = null;
	try { gl2 = c.getContext('webgl2'); } catch { /* nada */ }
	if (!gl2) { try { gl1 = c.getContext('webgl') || c.getContext('experimental-webgl'); } catch { /* nada */ } }
	return { webgl2: !!gl2, webgl1: !!gl1 };
}

class WebGLUnavailable extends Error {}

/** Intenta crear el renderer con opciones cada vez más modestas. */
function createRenderer() {
	const attempts = [
		{ antialias: true, alpha: true, powerPreference: 'high-performance' },
		{ antialias: true, alpha: true },
		{ antialias: false, alpha: true, failIfMajorPerformanceCaveat: false },
		{ antialias: false, alpha: false, failIfMajorPerformanceCaveat: false, powerPreference: 'low-power' }
	];
	let lastErr;
	for (const opts of attempts) {
		try { return new THREE.WebGLRenderer(opts); } catch (e) { lastErr = e; console.warn('WebGLRenderer', opts, e); }
	}
	const d = webglDiagnosis();
	const why = d.webgl1
		? 'Tu navegador sólo ofrece WebGL 1 y la bóveda necesita WebGL 2 (la GPU o su driver están limitados o en la lista de bloqueo del navegador).'
		: 'El navegador no puede usar la tarjeta gráfica (WebGL desactivado).';
	throw new WebGLUnavailable(`${why} Activa «Usar aceleración por hardware cuando esté disponible» en Configuración → Sistema, reinicia el navegador y revisa chrome://gpu (WebGL2 debe decir «Hardware accelerated»). Actualizar el driver de la GPU también suele resolverlo. En Meta Quest, cierra otras pestañas con contenido 3D y recarga. (${lastErr?.message || 'sin detalle'})`);
}

let renderer;
try {
	renderer = createRenderer();
} catch (err) {
	const el = $('loading');
	if (el) { el.textContent = err.message; el.classList.add('problem'); }
	window.__webglFailed = true;
	throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
renderer.xr.setFoveation(0.6);
$('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020308);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
const keyLight = new THREE.DirectionalLight(0xfff2dd, 1.1);
keyLight.position.set(1.2, 3, 2);
scene.add(keyLight);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.02, 60);
camera.position.set(0.55, 1.55, 0.55);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxDistance = 7.5;
controls.minDistance = 0.25;

const VAULT_POS = new THREE.Vector3(0, 0, -1.0);
let vault, mech, notifier, panel, helpBoard;

function mechTargetPosition(out = new THREE.Vector3()) {
	const scale = currentScale();
	return out.copy(VAULT_POS).add(new THREE.Vector3(0, vault.pedestalTop + 0.161 * scale + 0.004, 0));
}
function currentScale() { const m = sim.mode === 'ar' ? 'ar' : 'vr'; return SCALES[m][sim.scaleIdx]; }

function applyScale() {
	const s = currentScale();
	mech.root.scale.setScalar(s);
	if (sim.mode !== 'ar') mechTargetPosition(mech.root.position);
	panel.dirty = true;
}

function placePanelDefault() {
	panel.group.position.copy(VAULT_POS).add(new THREE.Vector3(-0.62, 1.22, 0.42));
	panel.group.lookAt(0, 1.3, 0.35);
	helpBoard.position.copy(panel.group.position).add(new THREE.Vector3(0, 0.62, 0));
	helpBoard.quaternion.copy(panel.group.quaternion);
}

/* ------------------------------------------------------------------ */
/*  Acciones (panel, teclado, botones de los mandos)                   */
/* ------------------------------------------------------------------ */
function jumpTo(jd, recalibrate = true) {
	sim.jd = jd;
	if (recalibrate) model.calibrate(jd);
	events.reset();
	notifier.clear();
	lastSarosIndex = null;
}

const actions = {
	play: () => { sim.playing = !sim.playing; },
	slower: () => { sim.speedIdx = Math.max(0, sim.speedIdx - 1); },
	faster: () => { sim.speedIdx = Math.min(SPEEDS.length - 1, sim.speedIdx + 1); },
	reverse: () => { sim.dir *= -1; },
	case: () => { mech.cycleCase(); if (mech.caseState === 'closed') mech.explodeTarget = 0; },
	explode: () => {
		if (mech.caseState !== 'extracted') { mech.caseState = 'extracted'; }
		mech.explodeTarget = mech.explodeTarget > 0.5 ? 0 : 1;
	},
	xray: () => { mech.xray = !mech.xray; },
	scale: () => { sim.scaleIdx = (sim.scaleIdx + 1) % 3; applyScale(); },
	start: () => jumpTo(JD_START),
	today: () => jumpTo(Date.now() / 86400000 + 2440587.5),
	calibrate: () => jumpTo(sim.jd),
	labels: () => { sim.labels = !sim.labels; vault.setLabelsVisible(sim.labels); },
	sound: () => { sim.sound = !sim.sound; notifier.sound = sim.sound; },
	music: () => {
		const on = music.toggle();
		if (on) startAudio();
		try { localStorage.setItem('boveda-music', on ? 'on' : 'off'); } catch { /* sin almacenamiento */ }
		const b = $('btnMusic'); if (b) b.textContent = on ? '♪ Música: sí' : '♪ Música: no';
	},
	help: () => { sim.help = !sim.help; helpBoard.visible = sim.help; },
	// En VR/AR termina la sesión inmersiva; en escritorio vuelve al simulador 2D
	exit: () => { if (xrSession) xrSession.end(); else location.href = '../'; }
};

function simView() {
	return {
		playing: sim.playing, dir: sim.dir, caseLabel: mech.caseLabel(), explode: mech.explodeTarget > 0.5, xray: mech.xray,
		scale: currentScale(), labels: sim.labels, sound: sim.sound, music: music.enabled, help: sim.help, inXR: !!xrSession,
		speedLabel: (sim.dir < 0 ? '−' : '') + SPEEDS[sim.speedIdx][1],
		skyTimeLabel: SPEEDS[sim.speedIdx][0] >= 0.25 ? 'a las 22:00' : 'en tiempo real'
	};
}

/* ------------------------------------------------------------------ */
/*  Ayuda flotante                                                     */
/* ------------------------------------------------------------------ */
function makeHelpBoard() {
	const c = document.createElement('canvas'); c.width = 1024; c.height = 560;
	const ctx = c.getContext('2d');
	ctx.fillStyle = 'rgba(8,10,22,0.92)'; ctx.beginPath(); ctx.roundRect(6, 6, 1012, 548, 36); ctx.fill();
	ctx.strokeStyle = 'rgba(242,217,141,0.6)'; ctx.lineWidth = 4; ctx.stroke();
	ctx.fillStyle = '#f2d98d'; ctx.font = '700 40px "Plus Jakarta Sans", system-ui, sans-serif'; ctx.fillText('Cómo se maneja', 40, 70);
	ctx.fillStyle = '#eef1f8'; ctx.font = '30px "Plus Jakarta Sans", system-ui, sans-serif';
	[
		'Gatillo: pulsar botones · apuntar a un engranaje muestra su ficha',
		'Agarre (grip) / pellizco: coger el mecanismo, la caja o la manivela',
		'Con la caja abierta, agarra y TIRA hacia ti para sacarlo',
		'Gira la manivela con la mano para mover el tiempo',
		'Stick dcho. ↔ arrastrar el tiempo · ↕ despiece',
		'Stick izq. ↔ girar el mecanismo sobre el pedestal',
		'A: marcha/pausa · B: traer el panel · X: caja · Y: rayos X',
		'Manos: toca los botones del panel con el índice'
	].forEach((t, i) => ctx.fillText('· ' + t, 40, 130 + i * 52));
	const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
	const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5 * 560 / 1024), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
	m.visible = false;
	return m;
}

/* ------------------------------------------------------------------ */
/*  Entrada XR: mandos y manos                                         */
/* ------------------------------------------------------------------ */
const raycaster = new THREE.Raycaster();
const tmpM = new THREE.Matrix4(), tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
const hands = [];
const inputs = [];

function buildInputs() {
	const rayGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
	const gripGeo = new THREE.CylinderGeometry(0.018, 0.024, 0.11, 12);
	const gripMat = new THREE.MeshStandardMaterial({ color: 0x2b2b30, metalness: 0.5, roughness: 0.4 });
	const ringMat = new THREE.MeshStandardMaterial({ color: 0xc9a25c, metalness: 0.9, roughness: 0.3, emissive: 0x3a2800 });
	for (let i = 0; i < 2; i++) {
		const ctrl = renderer.xr.getController(i);
		const ray = new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: 0xf2d98d, transparent: true, opacity: 0.8 }));
		ray.scale.z = 2.5;
		ctrl.add(ray);
		const dot = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff1c4 }));
		dot.visible = false;
		scene.add(dot);
		scene.add(ctrl);
		const grip = renderer.xr.getControllerGrip(i);
		const model = new THREE.Group();
		const body = new THREE.Mesh(gripGeo, gripMat); body.rotation.x = Math.PI / 2 - 0.4; model.add(body);
		const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 8, 24), ringMat); ring.position.set(0, 0.01, -0.06); ring.rotation.x = 0.6; model.add(ring);
		grip.add(model);
		scene.add(grip);
		const hand = renderer.xr.getHand(i);
		scene.add(hand);
		const jointMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf2d98d, metalness: 0.3, roughness: 0.4, transparent: true, opacity: 0.75 }), 25);
		jointMesh.frustumCulled = false; jointMesh.visible = false;
		scene.add(jointMesh);
		const st = { i, ctrl, grip, hand, ray, dot, model, jointMesh, source: null, isHand: false, handedness: '', grab: null, prevButtons: [], poking: false };
		inputs.push(st);
		ctrl.addEventListener('connected', (e) => {
			st.source = e.data; st.isHand = !!e.data.hand; st.handedness = e.data.handedness;
			model.visible = !st.isHand; jointMesh.visible = st.isHand;
		});
		ctrl.addEventListener('disconnected', () => { st.source = null; jointMesh.visible = false; endGrab(st); });
		ctrl.addEventListener('selectstart', () => onSelect(st));
		ctrl.addEventListener('squeezestart', () => startGrab(st, gripPoint(st), true));
		ctrl.addEventListener('squeezeend', () => endGrab(st));
		hand.addEventListener('pinchstart', () => { const p = pinchPoint(st); if (p) startGrab(st, p, false); });
		hand.addEventListener('pinchend', () => endGrab(st));
		hands.push(hand);
	}
}

function gripPoint(st) { return st.grip.getWorldPosition(new THREE.Vector3()); }
function pinchPoint(st) {
	const j = st.hand.joints;
	if (!j['index-finger-tip'] || !j['thumb-tip']) return null;
	const a = j['index-finger-tip'].getWorldPosition(new THREE.Vector3()), b = j['thumb-tip'].getWorldPosition(new THREE.Vector3());
	return a.add(b).multiplyScalar(0.5);
}
function holderMatrix(st, out) {
	if (st.isHand) {
		const p = pinchPoint(st) || tmpV.set(0, 0, 0);
		const wrist = st.hand.joints.wrist;
		const q = wrist ? wrist.getWorldQuaternion(tmpQ) : tmpQ.identity();
		return out.compose(p, q, tmpV2.set(1, 1, 1));
	}
	return out.copy(st.grip.matrixWorld);
}

function rayFrom(st) {
	tmpM.identity().extractRotation(st.ctrl.matrixWorld);
	raycaster.ray.origin.setFromMatrixPosition(st.ctrl.matrixWorld);
	raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tmpM);
	return raycaster;
}

function onSelect(st) {
	const rc = rayFrom(st);
	const hit = rc.intersectObject(panel.mesh, false)[0];
	if (hit) { panel.press(panel.hitTest(hit.uv)); pulse(st, 0.4, 30); return; }
	if (!st.isHand) {
		const g = rc.intersectObjects(mech.gearMeshes, false)[0];
		if (g) { panel.info.gear = g.object.userData; panel.dirty = true; pulse(st, 0.3, 20); }
	}
}

function pulse(st, s = 0.5, ms = 40) {
	const a = st.source?.gamepad?.hapticActuators?.[0];
	if (a?.pulse) a.pulse(s, ms).catch(() => {});
}

const mechBox = new THREE.Box3(), coreBox = new THREE.Box3();
function startGrab(st, point, allowRay) {
	if (!point) return;
	mech.root.updateMatrixWorld(true);
	// 1. Manivela
	const knobPos = mech.knob.getWorldPosition(new THREE.Vector3());
	if (knobPos.distanceTo(point) < 0.06 + 0.01 * currentScale()) {
		st.grab = { type: 'crank', lastAngle: crankAngleOf(point) };
		pulse(st, 0.6, 40);
		return;
	}
	coreBox.setFromObject(mech.core).expandByScalar(0.03);
	mechBox.setFromObject(mech.content).expandByScalar(0.03);
	let target = null;
	const nearCore = coreBox.containsPoint(point);
	const nearMech = mechBox.containsPoint(point);
	if (nearCore || nearMech) target = nearCore ? 'core' : 'root';
	else if (allowRay) {
		const hit = rayFrom(st).intersectObject(mech.content, true)[0];
		if (hit && hit.distance < 4) {
			let o = hit.object, inCore = false;
			while (o) { if (o === mech.core) inCore = true; o = o.parent; }
			target = inCore ? 'core' : 'root';
		}
	}
	if (!target) return;
	if (target === 'core' && mech.caseState === 'open' && !mech.coreFree) {
		// Deslizar fuera de la caja a lo largo de su eje frontal
		st.grab = { type: 'slide', startLocal: mech.content.worldToLocal(point.clone()), startZ: mech.core.position.z };
	} else if (target === 'core' && (mech.caseState === 'extracted' || mech.coreFree)) {
		mech.coreFree = true;
		st.grab = { type: 'free', obj: mech.core, offset: new THREE.Matrix4().copy(holderMatrix(st, new THREE.Matrix4())).invert().multiply(mech.core.matrixWorld) };
	} else {
		st.grab = { type: 'free', obj: mech.root, offset: new THREE.Matrix4().copy(holderMatrix(st, new THREE.Matrix4())).invert().multiply(mech.root.matrixWorld) };
	}
	pulse(st, 0.5, 35);
}

function endGrab(st) {
	if (!st.grab) return;
	if (st.grab.type === 'slide') mech.endSlide();
	st.grab = null;
}

function crankAngleOf(worldPoint) {
	const local = mech.core.worldToLocal(worldPoint.clone()).sub(mech.crank.position);
	return Math.atan2(local.z, local.y);
}

function updateGrab(st) {
	const g = st.grab;
	if (!g) return;
	if (g.type === 'crank') {
		const p = st.isHand ? pinchPoint(st) : gripPoint(st);
		if (!p) return;
		const a = crankAngleOf(p);
		let d = a - g.lastAngle;
		if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
		g.lastAngle = a;
		sim.jd += d / TAU / RATES.A * YEAR;
		if (Math.abs(d) > 0.13) pulse(st, 0.15, 10);
	} else if (g.type === 'slide') {
		const p = st.isHand ? pinchPoint(st) : gripPoint(st);
		if (!p) return;
		const cur = mech.content.worldToLocal(p.clone());
		const ext = mech.slideTo(g.startZ + (cur.z - g.startLocal.z));
		if (ext > 0.98) { mech.endSlide(); mech.caseState = 'extracted'; startGrab(st, p, false); pulse(st, 0.8, 60); }
	} else if (g.type === 'free') {
		const desired = holderMatrix(st, new THREE.Matrix4()).multiply(g.offset);
		const parentInv = new THREE.Matrix4().copy(g.obj.parent.matrixWorld).invert();
		const local = parentInv.multiply(desired);
		const s = g.obj.scale.clone();
		local.decompose(g.obj.position, g.obj.quaternion, tmpV);
		g.obj.scale.copy(s);
	}
}

const jointNames = ['wrist', 'thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip', 'index-finger-metacarpal', 'index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip', 'middle-finger-metacarpal', 'middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip', 'ring-finger-metacarpal', 'ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip', 'pinky-finger-metacarpal', 'pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip'];

function updateHand(st) {
	const j = st.hand.joints;
	if (!st.isHand || !j.wrist) return;
	const m = new THREE.Matrix4();
	jointNames.forEach((n, k) => {
		const jt = j[n];
		if (!jt) return;
		const r = (jt.jointRadius || 0.008) * 0.9;
		m.compose(jt.getWorldPosition(tmpV), tmpQ.identity(), tmpV2.set(r, r, r));
		st.jointMesh.setMatrixAt(k, m);
	});
	st.jointMesh.instanceMatrix.needsUpdate = true;
	// Toque directo con el índice en el panel
	const tip = j['index-finger-tip'];
	if (tip) {
		const local = panel.mesh.worldToLocal(tip.getWorldPosition(new THREE.Vector3()));
		const hw = 0.25, hh = 0.25 * 1240 / 1024;
		const inside = Math.abs(local.x) < hw && Math.abs(local.y) < hh;
		if (inside && local.z < 0.012 && local.z > -0.03) {
			if (!st.poking) { st.poking = true; panel.press(panel.hitTest({ x: local.x / (2 * hw) + 0.5, y: local.y / (2 * hh) + 0.5 })); }
		} else if (!inside || local.z > 0.03) st.poking = false;
	}
}

let hoverTick = 0;
function updateInputs(dt) {
	let panelHover = null;
	for (const st of inputs) {
		if (!st.source) { st.ray.visible = false; st.dot.visible = false; continue; }
		updateHand(st);
		updateGrab(st);
		const rc = rayFrom(st);
		const hit = rc.intersectObject(panel.mesh, false)[0];
		let len = 2.5;
		if (hit) { len = hit.distance; panelHover = panel.hitTest(hit.uv); st.dot.position.copy(hit.point); }
		st.ray.visible = !st.grab && (!st.isHand || !!hit);
		st.ray.scale.z = len;
		st.dot.visible = !!hit;
		if (!st.isHand && !hit && st.handedness === 'right' && (++hoverTick % 4 === 0)) {
			const g = rc.intersectObjects(mech.gearMeshes, false)[0];
			mech.highlight(g ? g.object : null);
			if (g && panel.info.gear !== g.object.userData) { panel.info.gear = g.object.userData; panel.dirty = true; }
		}
		// Sticks y botones (xr-standard: ejes 2/3, botones 4/5)
		const gp = st.source.gamepad;
		if (!gp) continue;
		const ax = gp.axes[2] || 0, ay = gp.axes[3] || 0;
		const pressed = gp.buttons.map((b) => b.pressed);
		const edge = (k) => pressed[k] && !st.prevButtons[k];
		if (st.handedness === 'right') {
			if (Math.abs(ax) > 0.15) sim.jd += Math.sign(ax) * Math.pow(Math.abs(ax), 2.5) * 180 * dt;
			if (Math.abs(ay) > 0.3) { mech.explodeTarget = THREE.MathUtils.clamp(mech.explodeTarget - ay * dt * 0.8, 0, 1); if (mech.explodeTarget > 0 && mech.caseState !== 'extracted') mech.caseState = 'extracted'; }
			if (edge(4)) actions.play();
			if (edge(5)) summonPanel();
		} else if (st.handedness === 'left') {
			if (Math.abs(ax) > 0.2) mech.root.rotateY(ax * dt * 1.4);
			if (edge(4)) actions.case();
			if (edge(5)) actions.xray();
		}
		st.prevButtons = pressed;
	}
	panel.setHover(panelHover);
}

function summonPanel() {
	const head = camera.getWorldPosition(new THREE.Vector3());
	const dir = camera.getWorldDirection(new THREE.Vector3()); dir.y = 0; dir.normalize();
	const left = new THREE.Vector3(dir.z, 0, -dir.x);
	panel.group.position.copy(head).addScaledVector(dir, 0.55).addScaledVector(left, 0.18);
	panel.group.position.y = head.y - 0.22;
	panel.group.lookAt(head.x, head.y - 0.1, head.z);
	helpBoard.position.copy(panel.group.position).add(new THREE.Vector3(0, 0.6, 0));
	helpBoard.quaternion.copy(panel.group.quaternion);
}

/* ------------------------------------------------------------------ */
/*  Sesiones XR                                                        */
/* ------------------------------------------------------------------ */
let xrSession = null, needsPlacement = false, placementFrames = 0;

async function startXR(mode) {
	if (xrSession) { xrSession.end(); return; }
	const init = { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking', 'layers'] };
	try {
		const session = await navigator.xr.requestSession(mode === 'ar' ? 'immersive-ar' : 'immersive-vr', init);
		xrSession = session;
		sim.mode = mode;
		session.addEventListener('end', onSessionEnd);
		await renderer.xr.setSession(session);
		document.body.classList.add('xr-active');
		vault.setMode(mode === 'ar' ? 'ar' : 'vr');
		scene.background = mode === 'ar' ? null : new THREE.Color(0x020308);
		sim.scaleIdx = 1;
		applyScale();
		needsPlacement = true; placementFrames = 0;
		startAudio();
	} catch (err) {
		console.error(err);
		$('status').textContent = `No se pudo iniciar la sesión ${mode.toUpperCase()}: ${err.message}`;
	}
}

function onSessionEnd() {
	xrSession = null; sim.mode = 'desktop';
	document.body.classList.remove('xr-active');
	vault.root.position.copy(VAULT_POS);
	vault.setMode('vr');
	scene.background = new THREE.Color(0x020308);
	mech.root.rotation.set(0, 0, 0);
	applyScale();
	placePanelDefault();
	for (const st of inputs) endGrab(st);
}

/** Primera pose en XR: en AR el mecanismo aparece delante y el cielo te rodea; en VR la sala ya está alrededor. */
function placeForSession() {
	const head = camera.getWorldPosition(new THREE.Vector3());
	const dir = camera.getWorldDirection(new THREE.Vector3()); dir.y = 0;
	if (dir.lengthSq() < 1e-4) return false;
	dir.normalize();
	if (sim.mode === 'ar') {
		vault.root.position.set(head.x, 0, head.z);
		mech.root.position.copy(head).addScaledVector(dir, 0.65);
		mech.root.position.y = head.y - 0.25;
		mech.root.rotation.set(0, Math.atan2(-dir.x, -dir.z), 0);
		summonPanel();
		panel.group.position.addScaledVector(new THREE.Vector3(dir.z, 0, -dir.x), 0.25);
	} else {
		vault.root.position.copy(VAULT_POS);
		mechTargetPosition(mech.root.position);
		placePanelDefault();
	}
	return true;
}

/* ------------------------------------------------------------------ */
/*  Escritorio: ratón y teclado                                        */
/* ------------------------------------------------------------------ */
const mouse = new THREE.Vector2();
let mouseDown = null;
function mouseRay(e) {
	const r = renderer.domElement.getBoundingClientRect();
	mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
	raycaster.setFromCamera(mouse, camera);
	return raycaster;
}
renderer.domElement.addEventListener('pointermove', (e) => {
	if (!panel || xrSession) return;
	const rc = mouseRay(e);
	const hit = rc.intersectObject(panel.mesh, false)[0];
	panel.setHover(hit ? panel.hitTest(hit.uv) : null);
	if (!hit) {
		const g = rc.intersectObjects(mech.gearMeshes, false)[0];
		mech.highlight(g ? g.object : null);
		if (g && panel.info.gear !== g.object.userData) { panel.info.gear = g.object.userData; panel.dirty = true; }
	}
	renderer.domElement.style.cursor = hit && panel.hover ? 'pointer' : '';
});
renderer.domElement.addEventListener('pointerdown', (e) => { mouseDown = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
	if (!mouseDown || xrSession) return;
	const moved = Math.hypot(e.clientX - mouseDown[0], e.clientY - mouseDown[1]);
	mouseDown = null;
	if (moved > 5) return;
	const hit = mouseRay(e).intersectObject(panel.mesh, false)[0];
	if (hit) panel.press(panel.hitTest(hit.uv));
	notifier.audio?.resume?.();
});
window.addEventListener('keydown', (e) => {
	if (e.target.tagName === 'INPUT') return;
	const map = { ' ': 'play', ArrowRight: 'faster', ArrowLeft: 'slower', r: 'reverse', e: 'case', d: 'explode', x: 'xray', h: 'today', n: 'labels' };
	const a = map[e.key];
	if (a) { e.preventDefault(); actions[a](); }
});
window.addEventListener('resize', () => {
	camera.aspect = window.innerWidth / window.innerHeight;
	camera.updateProjectionMatrix();
	renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ------------------------------------------------------------------ */
/*  Bucle principal                                                    */
/* ------------------------------------------------------------------ */
let lastSarosIndex = null, lastT = performance.now(), lastJd = sim.jd;

function skyJD(jd) {
	if (SPEEDS[sim.speedIdx][0] < 0.25 && sim.effSpeed < 0.5) return jd;
	const off = SITE.lon / 360, local = jd + off;
	return Math.floor(local - 0.5) + 0.5 + 22 / 24 - off;
}

function minPriority(speed) {
	if (speed <= 1.5) return 0;
	if (speed <= 8) return 1;
	if (speed <= 40) return 2;
	return 3;
}

function frame(now) {
	const dt = Math.min(0.1, (now - lastT) / 1000);
	lastT = now;
	// La pose real de la cabeza llega tras los primeros fotogramas XR
	if (xrSession && needsPlacement && ++placementFrames > 4) needsPlacement = !placeForSession();
	if (sim.playing) sim.jd += SPEEDS[sim.speedIdx][0] * sim.dir * dt;
	if (xrSession) updateInputs(dt); else controls.update();
	// Límites razonables del calendario
	sim.jd = THREE.MathUtils.clamp(sim.jd, 1355808, 2816788); // 1000 a.C. – 3000 d.C.
	sim.effSpeed += (Math.abs(sim.jd - lastJd) / Math.max(dt, 1e-3) - sim.effSpeed) * Math.min(1, dt * 4);
	lastJd = sim.jd;

	const s = model.state(sim.jd);
	if (s.sarosIndex !== lastSarosIndex) { lastSarosIndex = s.sarosIndex; mech.setSarosGlyphs(model.sarosGlyphs(s.sarosIndex)); }
	mech.update(s, dt);
	vault.update(s, skyJD(sim.jd), dt, xrSession ? 1.25 : renderer.getPixelRatio());
	const evs = events.advance(sim.jd);
	const minPri = minPriority(sim.effSpeed);
	for (const ev of evs) if (ev.pri >= minPri && (sim.effSpeed < 60 || ev.kind === 'cycle' || ev.kind.startsWith('eclipse'))) notifier.push(ev);
	notifier.update(dt, camera);
	panel.update(simView(), s, now);
	updateDomHud(s, now);
	renderer.render(scene, camera);
	frameCount++;
	if (frameCount === 3) document.documentElement.setAttribute('data-frames-ok', '1');
}
let frameCount = 0;

let lastHud = 0;
function updateDomHud(s, now) {
	if (now - lastHud < 200) return;
	lastHud = now;
	$('hudDate').textContent = formatDate(s.jd);
	$('hudSpeed').textContent = simView().speedLabel + (sim.playing ? '' : ' · pausa');
}

/**
 * Enlaces directos: ?fecha=2024-04-08 (o -0177-12-23) · ?caja=abierta|fuera · ?despiece=0..1 · ?rayosx=1
 * · ?vista=frente|detras|cielo · ?velocidad=0..9 · ?pausa=1
 */
function applyUrlParams() {
	const q = new URLSearchParams(location.search);
	const f = q.get('fecha');
	const m = f && f.match(/^(-?\d{1,4})-(\d{1,2})-(\d{1,2})$/);
	if (m) jumpTo(calToJD(+m[1], +m[2], +m[3]) + 0.5);
	const caja = q.get('caja');
	if (caja === 'abierta' || caja === 'fuera') {
		mech.caseState = caja === 'fuera' ? 'extracted' : 'open';
		mech.doorOpen = 1;
		if (caja === 'fuera') { mech.extract = 1; mech.core.position.z = EXTRACT_Z; }
	}
	if (q.has('despiece')) { mech.explodeTarget = mech.explode = THREE.MathUtils.clamp(+q.get('despiece') || 1, 0, 1); }
	if (q.get('rayosx') === '1') mech.xray = true;
	if (q.has('velocidad')) sim.speedIdx = THREE.MathUtils.clamp(+q.get('velocidad') | 0, 0, SPEEDS.length - 1);
	if (q.get('pausa') === '1') sim.playing = false;
	const t = mechTargetPosition();
	const vista = q.get('vista');
	if (vista === 'detras') { camera.position.set(-0.35, t.y + 0.15, t.z - 1.0); controls.target.copy(t); }
	else if (vista === 'cielo') { camera.position.set(0, 1.6, 0.4); controls.target.set(0, 3.6, -3.5); }
	else if (vista === 'lado') { camera.position.set(1.1, t.y + 0.25, t.z + 0.35); controls.target.copy(t); }
	camera.lookAt(controls.target);
}

/* ------------------------------------------------------------------ */
/*  Arranque                                                           */
/* ------------------------------------------------------------------ */
function step(msg) {
	window.__step = msg;
	const el = $('loading');
	if (el) el.textContent = `ΑΝΤΙΚΥΘΗΡΑ · ${msg}…`;
}
/** Deja respirar al navegador para que el mensaje de progreso se pinte. */
const nextFrame = () => new Promise((r) => setTimeout(r, 0));

async function init() {
	step('cargando el catálogo de estrellas');
	const res = await fetch('./data/sky.json');
	if (!res.ok) throw new Error(`sky.json respondió ${res.status}`);
	const skyData = await res.json();
	step('construyendo la bóveda'); await nextFrame();
	vault = new Vault(skyData);
	vault.root.position.copy(VAULT_POS);
	scene.add(vault.root);
	step('forjando los engranajes'); await nextFrame();
	mech = new Mechanism();
	scene.add(mech.root);
	step('preparando los controles'); await nextFrame();
	panel = new ControlPanel(actions);
	scene.add(panel.group);
	helpBoard = makeHelpBoard();
	scene.add(helpBoard);
	notifier = new Notifier(scene, vault, $('toasts'));
	applyScale();
	placePanelDefault();
	controls.target.copy(mechTargetPosition()).add(new THREE.Vector3(0, 0.05, 0));
	camera.lookAt(controls.target);
	buildInputs();
	applyUrlParams();
	// Ventana de bienvenida en la propia bóveda
	notifier.push({ pri: 2, kind: 'cycle', jd: sim.jd, title: 'El mecanismo se pone en marcha', gr: `ΑΝΤΙΚΥΘΗΡΑ · ${formatDate(sim.jd)}`, detail: sim.jd === JD_START ? 'Fecha de inicio propuesta (Voulgaris et al. 2022)' : 'Mecanismo calibrado en esta fecha', color: '#f2d98d' });

	$('btnVR').addEventListener('click', () => startXR('vr'));
	$('btnAR').addEventListener('click', () => startXR('ar'));
	document.querySelectorAll('[data-action]').forEach((b) => b.addEventListener('click', () => { actions[b.dataset.action](); notifier.audio?.resume?.(); }));
	$('btnMusic').textContent = music.enabled ? '♪ Música: sí' : '♪ Música: no';
	// Primero la bóveda en marcha; la detección de WebXR va aparte y nunca bloquea la carga
	step('encendiendo el cielo');
	renderer.setAnimationLoop(frame);
	$('loading')?.remove();
	detectXR();
}

/** isSessionSupported puede tardar o no responder (runtimes OpenXR de PC, permisos del visor): límite de 4 s. */
async function detectXR() {
	if (!navigator.xr) {
		$('btnVR').disabled = $('btnAR').disabled = true;
		$('status').textContent = 'WebXR no disponible (se requiere HTTPS y un navegador compatible). Modo escritorio activo.';
		return;
	}
	const check = (mode) => Promise.race([
		navigator.xr.isSessionSupported(mode).catch(() => false),
		new Promise((r) => setTimeout(() => r(null), 4000))
	]);
	const [vr, ar] = await Promise.all([check('immersive-vr'), check('immersive-ar')]);
	// Si no hubo respuesta a tiempo dejamos el botón activo: requestSession dirá la última palabra
	$('btnVR').disabled = vr === false; $('btnAR').disabled = ar === false;
	$('status').textContent = vr || ar ? 'Visor WebXR detectado. Elige VR (bóveda completa) o AR (mecanismo y cielo en tu habitación).'
		: vr === null || ar === null ? 'El navegador no respondió a la consulta de WebXR; puedes intentar entrar igualmente.'
		: 'Este navegador no ofrece WebXR inmersivo: estás en el modo escritorio. Ábrelo en el navegador de Meta Quest.';
}

init().catch((err) => {
	console.error(err);
	window.__errors?.push('init: ' + (err.stack || err.message));
	document.documentElement.setAttribute('data-errors', (window.__errors || []).join(' | '));
	const el = $('loading');
	if (el) el.textContent = `Error al cargar la bóveda (${window.__step || 'inicio'}): ${err.message}`;
});

// Exponer para depuración en consola
window.__boveda = { sim, model, get mech() { return mech; }, get vault() { return vault; }, J2000 };
