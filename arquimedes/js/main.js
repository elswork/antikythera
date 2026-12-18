/**
 * main.js — Orquestador WebXR (Meta Quest VR + AR Passthrough + Seguimiento de Manos + Escritorio Táctil)
 * para el Tholos de Arquímedes (antikythera.deft.work/arquimedes/).
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
	AntikytheraModel, EventEngine, JD_START, J2000, RATES, YEAR, TAU,
	formatDate, calToJD
} from './cosmos.js';
import { Mechanism, EXTRACT_Z } from './mechanism.js';
import { Tholos, SITE } from './tholos.js';
import { CelestialHerald } from './herald.js';
import { SpatialConsole } from './console3d.js';
import { SoundEngine } from './audio.js';
import { ArchimedesHologram, MASTERCLASS_STEPS } from './hologram.js';
import { getLang, isEn, setLang, toggleLang, onLangChange, t, SPEED_LABELS } from './i18n.js';

const $ = (id) => document.getElementById(id);
const sound = new SoundEngine();
try {
	if (localStorage.getItem('arch-music') === 'off') sound.musicEnabled = false;
} catch { /* sin almacenamiento */ }

const unlockAudio = (e) => {
	if (e?.target?.closest?.('#btnMusic')) return;
	sound.resume();
	const closingTour = e?.target?.closest?.('[data-tour-cmd="close"], [data-action="masterclass"]');
	if (!closingTour && hologram?.waitingAudioUnlock) {
		hologram.unlockBlockedAudio();
	}
	if (sound.ctx?.state === 'running' && !hologram?.waitingAudioUnlock) {
		window.removeEventListener('pointerdown', unlockAudio, true);
		window.removeEventListener('keydown', unlockAudio, true);
	}
};
window.addEventListener('pointerdown', unlockAudio, true);
window.addEventListener('keydown', unlockAudio, true);

/* ------------------------------------------------------------------ */
/*  Estado de simulación                                               */
/* ------------------------------------------------------------------ */
const SPEEDS = [
	[1 / 1440, '1 min/s'],
	[1 / 96, '15 min/s'],
	[1 / 24, '1 h/s'],
	[0.25, '6 h/s'],
	[1, '1 día/s'],
	[3, '3 días/s'],
	[7, '1 sem/s'],
	[30, '1 mes/s'],
	[91, '3 meses/s'],
	[365.25, '1 año/s']
];
const SCALES = { vr: [1, 2.2, 4.5, 7.5], ar: [0.65, 1.1, 2.2, 4.0] };

const sim = {
	jd: JD_START,
	playing: true,
	speedIdx: 4,
	dir: 1,
	effSpeed: 1,
	scaleIdx: 1,
	customScale: null,
	mode: 'desktop',
	labels: true,
	sightlines: true,
	notifications: true,
	sound: true,
	help: false,
	sciencePanel: false,
	warp: null // { fromJd, toJd, t, dur }
};

try {
	if (localStorage.getItem('arch-notify') === 'off') sim.notifications = false;
} catch { /* ignore */ }

const model = new AntikytheraModel(JD_START);
const events = new EventEngine(model);

/* ------------------------------------------------------------------ */
/*  Inicialización WebGL2 + WebXR (local-floor + hand-tracking)        */
/* ------------------------------------------------------------------ */
function createRenderer() {
	const attempts = [
		{ antialias: true, alpha: true, powerPreference: 'high-performance' },
		{ antialias: true, alpha: true },
		{ antialias: false, alpha: true, failIfMajorPerformanceCaveat: false }
	];
	let lastErr;
	for (const opts of attempts) {
		try {
			return new THREE.WebGLRenderer(opts);
		} catch (e) {
			lastErr = e;
		}
	}
	throw new Error(`WebGL no disponible en este navegador (${lastErr?.message || 'sin detalle'}).`);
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
renderer.toneMappingExposure = 1.08;
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
renderer.xr.setFoveation(0.5);
$('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030610);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;

const keyLight = new THREE.DirectionalLight(0xfff3de, 1.25);
keyLight.position.set(1.4, 3.2, 2.2);
scene.add(keyLight);

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.02, 70);
camera.position.set(0.55, 2.06, 0.58);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.maxDistance = 8.8;
controls.minDistance = 0.28;

const THOLOS_POS_DESKTOP = new THREE.Vector3(0, 0, -1.70);
const THOLOS_POS_VR = new THREE.Vector3(0, -0.50, -1.70);
const THOLOS_POS = THOLOS_POS_DESKTOP.clone();
let tholos, mech, herald, panel, helpBoard, hologram;

function currentScale() {
	if (sim.customScale !== null) return sim.customScale;
	const m = sim.mode === 'ar' ? 'ar' : 'vr';
	return SCALES[m][sim.scaleIdx % SCALES[m].length];
}

function mechTargetPosition(out = new THREE.Vector3()) {
	const s = currentScale();
	return out.copy(THOLOS_POS).add(new THREE.Vector3(0, tholos.pedestalTop + 0.165 * s + 0.006, 0));
}

function applyScale() {
	const s = currentScale();
	mech.root.scale.setScalar(s);
	if (sim.mode !== 'ar' && !mech.coreFree) mechTargetPosition(mech.root.position);
	if (panel) panel.dirty = true;
}

function placeConsoleDefault() {
	// Consola 3D desplazada a la izquierda con holgura suficiente para puertas abiertas a escala ×2.2
	panel.group.position.copy(THOLOS_POS).add(new THREE.Vector3(-1.08, 1.26, 0.36));
	panel.group.lookAt(0, 1.32, 0.38);
	helpBoard.position.copy(panel.group.position).add(new THREE.Vector3(0, 0.68, 0));
	helpBoard.quaternion.copy(panel.group.quaternion);
}

/* ------------------------------------------------------------------ */
/*  Acciones unificadas (HUD 2D, Consola 3D, Teclado y Mandos Quest)   */
/* ------------------------------------------------------------------ */
function jumpTo(jd, recalibrate = true) {
	sim.warp = null;
	sim.jd = jd;
	if (recalibrate) model.calibrate(jd);
	events.reset();
	herald?.purgeNow();
	lastSarosIndex = null;
}

function warpToEclipse(kind) {
	const found = model.findNextEclipse(sim.jd, kind, sim.dir);
	if (!found) return;
	// Viaje suave de 1.35 s hasta media hora antes del máximo del eclipse y paso a velocidad contemplativa
	sim.warp = {
		fromJd: sim.jd,
		toJd: found.jd - 0.02 * sim.dir,
		elapsed: 0,
		dur: 1.35,
		found
	};
	sim.speedIdx = 1; // 15 min/s para contemplar la corona o la luna de sangre
	sim.playing = true;
	syncDomButtons();
}

function syncExplodeSliderUI(val01) {
	const sl = $('explodeSlider');
	if (!sl) return;
	const pct = Math.round(val01 * 100);
	sl.value = String(pct);
	sl.setAttribute('aria-valuetext', `${pct}%`);
	sl.style.setProperty('--control-value', String(pct));
}

function setExplodeValue(val01) {
	const clamped = THREE.MathUtils.clamp(val01, 0, 1);
	if (clamped > 0.02 && mech.caseState !== 'extracted') {
		mech.caseState = 'extracted';
	}
	mech.explodeTarget = clamped;
	syncExplodeSliderUI(clamped);
	syncDomButtons();
	if (panel) panel.dirty = true;
}

const actions = {
	masterclass: () => {
		sound.resume();
		hologram?.toggle();
		syncDomButtons();
	},
	play: () => { sim.playing = !sim.playing; syncDomButtons(); },
	slower: () => { sim.speedIdx = Math.max(0, sim.speedIdx - 1); panel.dirty = true; },
	faster: () => { sim.speedIdx = Math.min(SPEEDS.length - 1, sim.speedIdx + 1); panel.dirty = true; },
	reverse: () => { sim.dir *= -1; panel.dirty = true; },
	case: () => {
		const prev = mech.caseState;
		const next = mech.cycleCase();
		sound.playCaseSound(prev === 'closed' || next === 'closed' ? 'door' : 'slide');
		if (next === 'closed') setExplodeValue(0);
		syncDomButtons();
	},
	explode: () => {
		setExplodeValue(mech.explodeTarget > 0.35 ? 0 : 0.85);
	},
	evidence: () => {
		const next = !mech.evidenceMode;
		if (next && hologram?.active && !hologram.paused) {
			hologram.togglePause();
		}
		mech.setEvidenceMode(next);
		if (next) {
			const sel = $('trainSelect');
			if (sel) sel.value = 'all';
			if (mech.caseState === 'closed') {
				mech.caseState = 'extracted';
				sound.playCaseSound('slide');
			}
			if (mech.explodeTarget < 0.28) {
				setExplodeValue(0.32);
			}
			const gr = $('gearReadout');
			if (gr) {
				lastInspectedGear = null;
				gr.textContent = t('gearReadoutEvidence');
			}
		} else if (!lastInspectedGear) {
			const gr = $('gearReadout');
			if (gr) gr.textContent = t('gearReadoutDefault');
		}
		syncDomButtons();
	},
	lang: () => {
		toggleLang();
	},
	sciencePanel: () => {
		sim.sciencePanel = !sim.sciencePanel;
		const sp = $('sciencePanel');
		if (sp) sp.hidden = !sim.sciencePanel;
		syncDomButtons();
	},
	xray: () => {
		mech.xray = !mech.xray;
		syncDomButtons();
	},
	finish: () => {
		mech.setFinish(mech.finish === 'forged' ? 'shipwreck' : 'forged');
		syncDomButtons();
	},
	setTrain: (tid) => {
		mech.setActiveTrain(tid);
		const sel = $('trainSelect');
		if (sel && sel.value !== mech.activeTrain) sel.value = mech.activeTrain;
		syncDomButtons();
	},
	scale: () => {
		sim.customScale = null;
		const list = SCALES[sim.mode === 'ar' ? 'ar' : 'vr'];
		sim.scaleIdx = (sim.scaleIdx + 1) % list.length;
		applyScale();
	},
	nextSolar: () => warpToEclipse('solar'),
	nextLunar: () => warpToEclipse('lunar'),
	start: () => jumpTo(JD_START),
	today: () => jumpTo(Date.now() / 86400000 + 2440587.5),
	calibrate: () => jumpTo(sim.jd),
	labels: () => {
		sim.labels = !sim.labels;
		tholos.setLabelsVisible(sim.labels);
		syncDomButtons();
	},
	sightlines: () => {
		sim.sightlines = !sim.sightlines;
		tholos.sightlinesVisible = sim.sightlines;
		syncDomButtons();
	},
	notifications: () => {
		sim.notifications = !sim.notifications;
		herald.setEnabled(sim.notifications);
		try { localStorage.setItem('arch-notify', sim.notifications ? 'on' : 'off'); } catch { /* ignore */ }
		syncDomButtons();
	},
	sound: () => {
		sim.sound = !sim.sound;
		sound.sfxEnabled = sim.sound;
		syncDomButtons();
	},
	music: () => {
		const on = sound.toggleMusic();
		try { localStorage.setItem('arch-music', on ? 'on' : 'off'); } catch { /* ignore */ }
		syncDomButtons();
	},
	help: () => {
		sim.help = !sim.help;
		helpBoard.visible = sim.help;
		panel.dirty = true;
	},
	exit: () => {
		if (xrSession) xrSession.end();
		else location.href = '../';
	}
};

let xrDetectState = 'checking'; // 'checking' | 'none' | 'ready' | 'fallback'
let lastInspectedGear = null;

function formatGearReadoutText(userData) {
	if (!userData) return mech?.evidenceMode ? t('gearReadoutEvidence') : t('gearReadoutDefault');
	const prov = userData.evidenceBadge
		? ` · [${userData.evidenceBadge}: ${userData.sourceNote || ''}]`
		: '';
	return `⚙ ${userData.info} — ${userData.role}${prov}`;
}

function updateStatusText() {
	const st = $('status');
	if (!st) return;
	const key = {
		checking: 'statusCheckingXR',
		none: 'statusDesktopOnly',
		ready: 'statusXRReady',
		fallback: 'statusDesktopFallback'
	}[xrDetectState] || 'statusDesktopOnly';
	st.textContent = t(key);
}

function applyDomTranslations() {
	const lang = getLang();
	document.querySelectorAll('[data-lang]').forEach((btn) => {
		btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
	});

	const bt = $('brandTitle');
	if (bt) {
		bt.innerHTML = `<span lang="el">🏛️ ΘΟΛΟΣ ΑΡΧΙΜΗΔΟΥΣ</span> · ${isEn() ? 'Antikythera XR' : 'Anticitera XR'}`;
	}
	const setTxt = (id, key) => { const el = $(id); if (el) el.textContent = t(key); };
	const setTitle = (id, key) => { const el = $(id); if (el) el.title = t(key); };

	setTxt('brandSubtitle', 'brandSubtitle');
	setTxt('btnScienceTop', 'btnScienceTop');
	setTitle('btnScienceTop', 'btnScienceTopTitle');
	setTxt('link2DSim', 'link2DSim');
	const lsg = $('langSwitchGroup');
	if (lsg) lsg.setAttribute('aria-label', t('langGroupLabel'));

	setTitle('btnMasterTop', 'btnMasterTopTitle');
	setTxt('btnVR', 'btnVR');
	setTxt('btnAR', 'btnAR');
	setTxt('btnExit', 'btnExit');
	setTitle('btnExit', 'btnExitTitle');

	// Panel científico bilingüe
	setTxt('scienceKicker', 'scienceKicker');
	setTxt('scienceTitle', 'scienceTitle');
	setTitle('scienceCloseBtn', 'scienceCloseTitle');
	const sb = $('scienceBlocks');
	if (sb) sb.innerHTML = t('scienceBlocksHtml');
	const sl = $('scienceLegend');
	if (sl) sl.setAttribute('aria-label', t('scienceLegendAria'));
	setTxt('scienceLegendTitle', 'scienceLegendTitle');
	const slr = $('scienceLegendRows');
	if (slr) slr.innerHTML = t('scienceLegendRowsHtml');

	// Panel del Modo Maestro (Holograma de Arquímedes)
	const tp = $('tourPanel');
	if (tp) tp.setAttribute('aria-label', t('tourAriaLabel'));
	const ta = $('tourAvatar');
	if (ta) ta.alt = t('tourAvatarAlt');
	setTxt('btnUnlockVoice', 'btnUnlockVoice');
	const tch = $('tourChapters');
	if (tch) tch.setAttribute('aria-label', t('tourChaptersLabel'));
	document.querySelectorAll('[data-tour-step]').forEach((btn) => {
		const idx = Number(btn.dataset.tourStep);
		const st = MASTERCLASS_STEPS[idx];
		if (st) btn.title = st.shortTitle;
	});
	setTxt('btnTourPrev', 'btnTourPrev');
	setTitle('btnTourPrev', 'btnTourPrevTitle');
	setTxt('btnTourNext', 'btnTourNext');
	setTitle('btnTourNext', 'btnTourNextTitle');
	setTxt('btnTourReplay', 'btnTourReplay');
	setTitle('btnTourReplay', 'btnTourReplayTitle');
	setTxt('btnTourClose', 'btnTourClose');
	setTitle('btnTourClose', 'btnTourCloseTitle');

	// Dock inferior
	setTitle('btnMasterDock', 'btnMasterTopTitle');
	setTitle('btnSlower', 'slowerTitle');
	setTitle('btnFaster', 'fasterTitle');
	setTitle('btnReverse', 'reverseTitle');
	setTxt('explodeLabel', 'explodeLabel');
	setTitle('btnEvidence', 'btnEvidenceTitle');
	setTxt('trainSelectLabel', 'trainSelectAria');
	setTxt('trainOptAll', 'trainOptAll');
	setTxt('trainOptSolar', 'trainOptSolar');
	setTxt('trainOptCosmos', 'trainOptCosmos');
	setTxt('trainOptLunar', 'trainOptLunar');
	setTxt('trainOptMetonic', 'trainOptMetonic');
	setTxt('trainOptOlympiad', 'trainOptOlympiad');
	setTxt('trainOptSaros', 'trainOptSaros');
	setTxt('btnNextSolar', 'btnNextSolar');
	setTitle('btnNextSolar', 'btnNextSolarTitle');
	setTxt('btnNextLunar', 'btnNextLunar');
	setTitle('btnNextLunar', 'btnNextLunarTitle');
	setTxt('btnToday', 'btnToday');
	setTitle('btnNotify', 'btnNotifyTitle');
	setTitle('btnSight', 'btnSightTitle');
	setTxt('shortcutsHint', 'shortcutsHint');

	const gr = $('gearReadout');
	if (gr) gr.textContent = formatGearReadoutText(lastInspectedGear);
	updateStatusText();
	syncDomButtons();
}

function syncDomButtons() {
	const lang = getLang();
	document.querySelectorAll('[data-lang]').forEach((btn) => {
		btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
	});
	if (!mech) return;
	const tourOn = !!hologram?.active;
	const bmt = $('btnMasterTop');
	if (bmt) {
		bmt.setAttribute('aria-pressed', String(tourOn));
		bmt.textContent = tourOn ? t('btnMasterTopLive') : t('btnMasterTopIdle');
	}
	const bmd = $('btnMasterDock');
	if (bmd) {
		bmd.setAttribute('aria-pressed', String(tourOn));
		bmd.textContent = tourOn ? t('btnMasterDockLive') : t('btnMasterDockIdle');
	}
	const bp = $('btnPlay');
	if (bp) bp.textContent = sim.playing ? t('btnPlayPause') : t('btnPlayRun');
	const bc = $('btnCase');
	if (bc) bc.textContent = mech.caseLabel();
	const bx = $('btnXray');
	if (bx) {
		bx.setAttribute('aria-pressed', String(mech.xray));
		bx.textContent = mech.xray ? t('btnXrayOn') : t('btnXrayIdle');
	}
	const bev = $('btnEvidence');
	if (bev) {
		bev.setAttribute('aria-pressed', String(mech.evidenceMode));
		bev.textContent = mech.evidenceMode ? t('btnEvidenceOn') : t('btnEvidenceIdle');
	}
	const bs3d = $('btnScience3D');
	if (bs3d) {
		bs3d.setAttribute('aria-pressed', String(mech.evidenceMode));
		bs3d.textContent = mech.evidenceMode ? t('btnScience3DOn') : t('btnScience3DIdle');
	}
	const bstop = $('btnScienceTop');
	if (bstop) {
		bstop.setAttribute('aria-expanded', String(sim.sciencePanel));
	}
	const bf = $('btnFinish');
	if (bf) bf.textContent = mech.finish === 'forged' ? t('btnFinishForged') : t('btnFinishWreck');
	const bn = $('btnNotify');
	if (bn) {
		bn.setAttribute('aria-pressed', String(sim.notifications));
		bn.textContent = sim.notifications ? t('btnNotifyOn') : t('btnNotifyOff');
	}
	const bs = $('btnSight');
	if (bs) {
		bs.setAttribute('aria-pressed', String(sim.sightlines));
		bs.textContent = sim.sightlines ? t('btnSightOn') : t('btnSightOff');
	}
	const bm = $('btnMusic');
	if (bm) {
		bm.setAttribute('aria-pressed', String(sound.musicEnabled));
		bm.textContent = sound.musicEnabled ? t('btnMusicOn') : t('btnMusicOff');
	}
	if (panel) panel.dirty = true;
}

function simView() {
	const spLabels = SPEED_LABELS[getLang()] || SPEED_LABELS.es;
	return {
		tourActive: !!hologram?.active,
		playing: sim.playing,
		dir: sim.dir,
		caseLabel: mech.caseLabel(),
		explodeVal: mech.explodeTarget,
		xray: mech.xray,
		evidence: mech.evidenceMode,
		finish: mech.finish,
		activeTrain: mech.activeTrain,
		scale: Number(currentScale().toFixed(1)),
		labels: sim.labels,
		sightlines: sim.sightlines,
		notifications: sim.notifications,
		sound: sim.sound,
		music: sound.musicEnabled,
		help: sim.help,
		inXR: !!xrSession,
		speedLabel: (sim.dir < 0 ? '−' : '') + spLabels[sim.speedIdx],
		skyTimeLabel: SPEEDS[sim.speedIdx][0] >= 0.25 ? t('c3dSkyNightLock') : t('c3dSkyRealtime')
	};
}

function paintHelpBoard(c) {
	const ctx = c.getContext('2d');
	ctx.clearRect(0, 0, c.width, c.height);
	ctx.fillStyle = 'rgba(8, 12, 26, 0.94)';
	ctx.beginPath(); ctx.roundRect(6, 6, 1048, 588, 36); ctx.fill();
	ctx.strokeStyle = 'rgba(244, 216, 138, 0.65)'; ctx.lineWidth = 4; ctx.stroke();
	ctx.fillStyle = '#f4d88a';
	ctx.font = '700 38px "Noto Serif", Georgia, serif';
	ctx.fillText(t('xrHelpTitle'), 40, 66, 980);
	ctx.fillStyle = '#eef2fa';
	ctx.font = '28px "Plus Jakarta Sans", system-ui, sans-serif';
	t('xrHelpLines').forEach((line, i) => ctx.fillText(line, 40, 128 + i * 58, 980));
}

function makeHelpBoard() {
	const c = document.createElement('canvas');
	c.width = 1060; c.height = 600;
	paintHelpBoard(c);
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	const m = new THREE.Mesh(
		new THREE.PlaneGeometry(0.56, (0.56 * 600) / 1060),
		new THREE.MeshBasicMaterial({ map: tex, transparent: true })
	);
	m.userData.canvas = c;
	m.visible = false;
	return m;
}

/* ------------------------------------------------------------------ */
/*  WebXR: Mandos, Seguimiento de Manos y Escalado a Dos Manos         */
/* ------------------------------------------------------------------ */
const raycaster = new THREE.Raycaster();
const tmpM = new THREE.Matrix4(), tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
const inputs = [];
let twoHandState = null;

function buildXRInputs() {
	const rayGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
	const gripGeo = new THREE.CylinderGeometry(0.017, 0.023, 0.11, 14);
	const gripMat = new THREE.MeshStandardMaterial({ color: 0x262832, metalness: 0.55, roughness: 0.38 });
	const ringMat = new THREE.MeshStandardMaterial({ color: 0xd9ad55, metalness: 0.92, roughness: 0.26, emissive: 0x3b2800 });

	for (let i = 0; i < 2; i++) {
		const ctrl = renderer.xr.getController(i);
		const ray = new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: 0xf4d88a, transparent: true, opacity: 0.82 }));
		ray.scale.z = 2.6;
		ctrl.add(ray);

		const dot = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff4cf }));
		dot.visible = false;
		scene.add(dot, ctrl);

		const grip = renderer.xr.getControllerGrip(i);
		const modelGrp = new THREE.Group();
		const body = new THREE.Mesh(gripGeo, gripMat);
		body.rotation.x = Math.PI / 2 - 0.38;
		const ring = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0055, 8, 24), ringMat);
		ring.position.set(0, 0.01, -0.058);
		ring.rotation.x = 0.6;
		modelGrp.add(body, ring);
		grip.add(modelGrp);
		scene.add(grip);

		const hand = renderer.xr.getHand(i);
		scene.add(hand);
		const jointMesh = new THREE.InstancedMesh(
			new THREE.SphereGeometry(1, 10, 8),
			new THREE.MeshStandardMaterial({ color: 0xf4d88a, metalness: 0.35, roughness: 0.35, transparent: true, opacity: 0.78 }),
			25
		);
		jointMesh.frustumCulled = false;
		jointMesh.visible = false;
		scene.add(jointMesh);

		const st = {
			i, ctrl, grip, hand, ray, dot, modelGrp, jointMesh,
			source: null, isHand: false, handedness: '',
			grab: null, selecting: false, prevButtons: [], poking: false
		};
		inputs.push(st);

		ctrl.addEventListener('connected', (e) => {
			st.source = e.data;
			st.isHand = !!e.data.hand;
			st.handedness = e.data.handedness;
			modelGrp.visible = !st.isHand;
			jointMesh.visible = st.isHand;
		});
		ctrl.addEventListener('disconnected', () => {
			st.source = null;
			jointMesh.visible = false;
			endXRGrab(st);
		});
		ctrl.addEventListener('selectstart', () => { st.selecting = true; onXRSelect(st, false); });
		ctrl.addEventListener('selectend', () => { st.selecting = false; });
		ctrl.addEventListener('squeezestart', () => startXRGrab(st, gripPoint(st), true));
		ctrl.addEventListener('squeezeend', () => endXRGrab(st));
		hand.addEventListener('pinchstart', () => {
			const p = pinchPoint(st);
			if (p) startXRGrab(st, p, false);
		});
		hand.addEventListener('pinchend', () => endXRGrab(st));
	}
}

const gripPoint = (st) => st.grip.getWorldPosition(new THREE.Vector3());
function pinchPoint(st) {
	const j = st.hand.joints;
	if (!j['index-finger-tip'] || !j['thumb-tip']) return null;
	const a = j['index-finger-tip'].getWorldPosition(new THREE.Vector3());
	const b = j['thumb-tip'].getWorldPosition(new THREE.Vector3());
	return a.add(b).multiplyScalar(0.5);
}
function activeHandPoint(st) {
	return st.isHand ? pinchPoint(st) : gripPoint(st);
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
function rayFromCtrl(st) {
	tmpM.identity().extractRotation(st.ctrl.matrixWorld);
	raycaster.ray.origin.setFromMatrixPosition(st.ctrl.matrixWorld);
	raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tmpM);
	return raycaster;
}
function haptic(st, strength = 0.5, ms = 35) {
	const a = st.source?.gamepad?.hapticActuators?.[0];
	if (a?.pulse) a.pulse(strength, ms).catch(() => {});
}

function onXRSelect(st, isDrag) {
	const rc = rayFromCtrl(st);
	if (hologram?.active && hologram.cartoucheMesh) {
		const hitCart = rc.intersectObject(hologram.cartoucheMesh, false)[0];
		if (hitCart) {
			if (!isDrag && hologram.interactCartouche(hologram.hitTestCartouche(hitCart.uv))) {
				haptic(st, 0.42, 30);
			}
			return;
		}
	}
	const hitPanel = rc.intersectObject(panel.mesh, false)[0];
	if (hitPanel) {
		const res = panel.hitTest(hitPanel.uv);
		if (panel.interact(res, isDrag)) haptic(st, isDrag ? 0.12 : 0.42, isDrag ? 10 : 30);
		return;
	}
	if (!isDrag && !st.isHand) {
		const hitDoor = rc.intersectObjects(mech.doorMeshes, false)[0];
		if (hitDoor && hitDoor.distance < 3.5) {
			actions.case();
			haptic(st, 0.45, 35);
			return;
		}
		const g = rc.intersectObjects(mech.gearMeshes, false)[0];
		if (g) {
			inspectGear(g.object.userData);
			haptic(st, 0.3, 22);
		}
	}
}

const mechBox = new THREE.Box3(), coreBox = new THREE.Box3();
function crankAngleWorld(worldPt) {
	const local = mech.core.worldToLocal(worldPt.clone()).sub(mech.crank.position);
	return Math.atan2(local.z, local.y);
}

function startXRGrab(st, point, allowRay) {
	if (!point) return;
	mech.root.updateMatrixWorld(true);

	// 1. Pomo de la manivela
	const knobPos = mech.knob.getWorldPosition(new THREE.Vector3());
	if (knobPos.distanceTo(point) < 0.065 + 0.012 * currentScale()) {
		sim.playing = false;
		syncDomButtons();
		st.grab = { type: 'crank', lastAngle: crankAngleWorld(point) };
		haptic(st, 0.65, 40);
		return;
	}

	coreBox.setFromObject(mech.core).expandByScalar(0.035);
	mechBox.setFromObject(mech.content).expandByScalar(0.035);
	let target = null;
	const nearCore = coreBox.containsPoint(point);
	const nearMech = mechBox.containsPoint(point);
	if (nearCore || nearMech) target = nearCore ? 'core' : 'root';
	else if (allowRay) {
		const hit = rayFromCtrl(st).intersectObject(mech.content, true)[0];
		if (hit && hit.distance < 4.2) {
			let o = hit.object, inCore = false;
			while (o) { if (o === mech.core) inCore = true; o = o.parent; }
			target = inCore ? 'core' : 'root';
		}
	}
	if (!target) return;

	// Si la caja está cerrada y agarra la puerta, abrirla primero
	if (mech.caseState === 'closed' && target === 'core') {
		mech.caseState = 'open';
		sound.playCaseSound('door');
		syncDomButtons();
	}

	if (target === 'core' && mech.caseState === 'open' && !mech.coreFree) {
		st.grab = { type: 'slide', startLocal: mech.content.worldToLocal(point.clone()), startZ: mech.core.position.z };
	} else if (target === 'core' && (mech.caseState === 'extracted' || mech.coreFree)) {
		mech.coreFree = true;
		st.grab = {
			type: 'free',
			obj: mech.core,
			offset: new THREE.Matrix4().copy(holderMatrix(st, new THREE.Matrix4())).invert().multiply(mech.core.matrixWorld)
		};
	} else {
		st.grab = {
			type: 'free',
			obj: mech.root,
			offset: new THREE.Matrix4().copy(holderMatrix(st, new THREE.Matrix4())).invert().multiply(mech.root.matrixWorld)
		};
	}
	checkTwoHandStart();
	haptic(st, 0.5, 35);
}

function endXRGrab(st) {
	if (!st.grab) return;
	if (st.grab.type === 'slide') {
		mech.endSlide();
		syncDomButtons();
	}
	st.grab = null;
	twoHandState = null;
}

function checkTwoHandStart() {
	if (inputs.length < 2) return;
	const [a, b] = inputs;
	if (a.grab?.type === 'free' && b.grab?.type === 'free') {
		const pA = activeHandPoint(a), pB = activeHandPoint(b);
		if (pA && pB) {
			twoHandState = {
				startDist: Math.max(0.06, pA.distanceTo(pB)),
				startScale: currentScale()
			};
		}
	}
}

function updateTwoHandScale() {
	if (!twoHandState || inputs.length < 2) return false;
	const [a, b] = inputs;
	if (a.grab?.type !== 'free' || b.grab?.type !== 'free') {
		twoHandState = null;
		return false;
	}
	const pA = activeHandPoint(a), pB = activeHandPoint(b);
	if (!pA || !pB) return false;
	const d = Math.max(0.05, pA.distanceTo(pB));
	sim.customScale = THREE.MathUtils.clamp(twoHandState.startScale * (d / twoHandState.startDist), 0.4, 8.0);
	mech.root.scale.setScalar(sim.customScale);
	panel.dirty = true;
	return true;
}

function updateXRGrab(st, skipFreeTransform) {
	const g = st.grab;
	if (!g) return;
	const p = activeHandPoint(st);
	if (!p) return;

	if (g.type === 'crank') {
		const a = crankAngleWorld(p);
		let d = a - g.lastAngle;
		if (d > Math.PI) d -= TAU;
		if (d < -Math.PI) d += TAU;
		g.lastAngle = a;
		const dDays = (d / TAU / RATES.A) * YEAR;
		sim.jd += dDays;
		sound.updateMechanicalTicks(dDays, true);
		if (Math.abs(d) > 0.12) haptic(st, 0.16, 10);
	} else if (g.type === 'slide') {
		const cur = mech.content.worldToLocal(p.clone());
		const ext = mech.slideTo(g.startZ + (cur.z - g.startLocal.z));
		if (ext > 0.96) {
			mech.endSlide();
			mech.caseState = 'extracted';
			sound.playCaseSound('slide');
			syncDomButtons();
			startXRGrab(st, p, false);
			haptic(st, 0.82, 55);
		}
	} else if (g.type === 'free' && !skipFreeTransform) {
		const desired = holderMatrix(st, new THREE.Matrix4()).multiply(g.offset);
		const parentInv = new THREE.Matrix4().copy(g.obj.parent.matrixWorld).invert();
		const local = parentInv.multiply(desired);
		const s = g.obj.scale.clone();
		local.decompose(g.obj.position, g.obj.quaternion, tmpV);
		g.obj.scale.copy(s);
	}
}

const JOINT_NAMES = [
	'wrist', 'thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip',
	'index-finger-metacarpal', 'index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip',
	'middle-finger-metacarpal', 'middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip',
	'ring-finger-metacarpal', 'ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip',
	'pinky-finger-metacarpal', 'pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip'
];

function updateHandTracking(st) {
	const j = st.hand.joints;
	if (!st.isHand || !j.wrist) return;
	const m = new THREE.Matrix4();
	JOINT_NAMES.forEach((n, k) => {
		const jt = j[n];
		if (!jt) return;
		const r = (jt.jointRadius || 0.008) * 0.9;
		m.compose(jt.getWorldPosition(tmpV), tmpQ.identity(), tmpV2.set(r, r, r));
		st.jointMesh.setMatrixAt(k, m);
	});
	st.jointMesh.instanceMatrix.needsUpdate = true;

	// Toque directo con el dedo índice sobre la Consola Espacial 3D o la Cartela del Holograma
	const tip = j['index-finger-tip'];
	if (tip) {
		const tipWorld = tip.getWorldPosition(new THREE.Vector3());
		if (hologram?.active && hologram.cartoucheMesh) {
			const cLocal = hologram.cartoucheMesh.worldToLocal(tipWorld.clone());
			const chw = hologram.cartPhysW / 2, chh = hologram.cartPhysH / 2;
			const cIn = Math.abs(cLocal.x) < chw && Math.abs(cLocal.y) < chh;
			if (cIn && cLocal.z < 0.014 && cLocal.z > -0.03) {
				if (!st.pokingCart) {
					const cHit = hologram.hitTestCartouche({ x: cLocal.x / (2 * chw) + 0.5, y: cLocal.y / (2 * chh) + 0.5 });
					hologram.interactCartouche(cHit);
					st.pokingCart = true;
				}
				return;
			} else if (!cIn || cLocal.z > 0.03) {
				st.pokingCart = false;
			}
		}
		const local = panel.mesh.worldToLocal(tipWorld);
		const hw = panel.physW / 2, hh = panel.physH / 2;
		const inside = Math.abs(local.x) < hw && Math.abs(local.y) < hh;
		if (inside && local.z < 0.014 && local.z > -0.03) {
			const hit = panel.hitTest({ x: local.x / (2 * hw) + 0.5, y: local.y / (2 * hh) + 0.5 });
			panel.interact(hit, st.poking);
			st.poking = true;
		} else if (!inside || local.z > 0.03) {
			st.poking = false;
		}
	}
}

let hoverTick = 0;
function updateXRInputs(dt) {
	const twoHandActive = updateTwoHandScale();
	let consoleHover = null;
	let cartHover = null;

	for (const st of inputs) {
		if (!st.source) {
			st.ray.visible = false;
			st.dot.visible = false;
			continue;
		}
		updateHandTracking(st);
		updateXRGrab(st, twoHandActive && st.i === 1);

		const rc = rayFromCtrl(st);
		const hitCart = hologram?.active && hologram.cartoucheMesh ? rc.intersectObject(hologram.cartoucheMesh, false)[0] : null;
		const hitPanel = !hitCart ? rc.intersectObject(panel.mesh, false)[0] : null;
		let len = 2.6;
		if (hitCart) {
			len = hitCart.distance;
			cartHover = hologram.hitTestCartouche(hitCart.uv);
			st.dot.position.copy(hitCart.point);
		} else if (hitPanel) {
			len = hitPanel.distance;
			const h = panel.hitTest(hitPanel.uv);
			consoleHover = h;
			st.dot.position.copy(hitPanel.point);
			if (st.selecting && h?.type === 'slider') panel.interact(h, true);
		}
		const uiHit = hitCart || hitPanel;
		st.ray.visible = !st.grab && (!st.isHand || !!uiHit);
		st.ray.scale.z = len;
		st.dot.visible = !!uiHit;

		if (!st.isHand && !uiHit && st.handedness === 'right' && ++hoverTick % 4 === 0) {
			const g = rc.intersectObjects(mech.gearMeshes, false)[0];
			mech.highlight(g ? g.object : null);
			if (g) inspectGear(g.object.userData);
		}

		const gp = st.source.gamepad;
		if (!gp) continue;
		const ax = gp.axes[2] || 0, ay = gp.axes[3] || 0;
		const pressed = gp.buttons.map((b) => b.pressed);
		const edge = (k) => pressed[k] && !st.prevButtons[k];

		if (st.handedness === 'right') {
			if (Math.abs(ax) > 0.15) {
				const dDays = Math.sign(ax) * Math.pow(Math.abs(ax), 2.4) * 190 * dt;
				sim.jd += dDays;
				sound.updateMechanicalTicks(dDays, false);
			}
			if (Math.abs(ay) > 0.28) {
				setExplodeValue(mech.explodeTarget - ay * dt * 0.85);
			}
			if (edge(4)) actions.play();
			if (edge(5)) summonConsole();
		} else if (st.handedness === 'left') {
			if (Math.abs(ax) > 0.2) mech.root.rotateY(ax * dt * 1.45);
			if (edge(4)) actions.case();
			if (edge(5)) actions.xray();
		}
		st.prevButtons = pressed;
	}
	panel.setHover(consoleHover);
	hologram?.setCartoucheHover(cartHover);
}

function summonConsole() {
	const head = camera.getWorldPosition(new THREE.Vector3());
	const dir = camera.getWorldDirection(new THREE.Vector3());
	dir.y = 0;
	if (dir.lengthSq() < 1e-4) dir.set(0, 0, -1);
	dir.normalize();
	const left = new THREE.Vector3(dir.z, 0, -dir.x);
	panel.group.position.copy(head).addScaledVector(dir, 0.58).addScaledVector(left, 0.24);
	panel.group.position.y = head.y - 0.22;
	panel.group.lookAt(head.x, head.y - 0.08, head.z);
	helpBoard.position.copy(panel.group.position).add(new THREE.Vector3(0, 0.68, 0));
	helpBoard.quaternion.copy(panel.group.quaternion);
}

/* ------------------------------------------------------------------ */
/*  Interacción Táctil Directa en Escritorio / Móvil                   */
/* ------------------------------------------------------------------ */
const mouse = new THREE.Vector2();
let pointerGesture = null; // { mode: 'orbit'|'crank'|'slide'|'console', ... }

function mouseRay(e) {
	const r = renderer.domElement.getBoundingClientRect();
	mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
	raycaster.setFromCamera(mouse, camera);
	return raycaster;
}

function inspectGear(userData) {
	if (!userData || panel.info.gear === userData) return;
	lastInspectedGear = userData;
	panel.info.gear = userData;
	panel.dirty = true;
	const gr = $('gearReadout');
	if (gr) {
		gr.textContent = formatGearReadoutText(userData);
	}
}

renderer.domElement.addEventListener('pointerdown', (e) => {
	if (xrSession) return;
	sound.resume();
	const rc = mouseRay(e);

	// 0. Cartela 3D del Holograma de Arquímedes
	if (hologram?.active && hologram.cartoucheMesh) {
		const hitCart = rc.intersectObject(hologram.cartoucheMesh, false)[0];
		if (hitCart) {
			const ch = hologram.hitTestCartouche(hitCart.uv);
			if (ch) {
				controls.enabled = false;
				hologram.interactCartouche(ch);
				pointerGesture = { mode: 'cartouche' };
				return;
			}
		}
	}

	// 1. Consola 3D (botones o slider 3D)
	const hitPanel = rc.intersectObject(panel.mesh, false)[0];
	if (hitPanel) {
		const h = panel.hitTest(hitPanel.uv);
		if (h) {
			controls.enabled = false;
			panel.interact(h, false);
			pointerGesture = { mode: 'console', startX: e.clientX, startY: e.clientY };
			return;
		}
	}

	// 2. Manivela lateral: girar arrastrando alrededor de su eje proyectado en pantalla
	const hitMech = rc.intersectObject(mech.content, true)[0];
	if (hitMech) {
		let obj = hitMech.object;
		let isCrank = false, isDoor = false, inCore = false;
		while (obj) {
			if (obj.userData?.interact === 'crank') isCrank = true;
			if (obj.userData?.interact === 'door') isDoor = true;
			if (obj === mech.core) inCore = true;
			obj = obj.parent;
		}
		if (isCrank) {
			controls.enabled = false;
			sim.playing = false;
			syncDomButtons();
			const pivotScreen = mech.crank.getWorldPosition(new THREE.Vector3()).project(camera);
			const rect = renderer.domElement.getBoundingClientRect();
			const cx = ((pivotScreen.x + 1) * 0.5) * rect.width + rect.left;
			const cy = ((-pivotScreen.y + 1) * 0.5) * rect.height + rect.top;
			pointerGesture = {
				mode: 'crank',
				cx, cy,
				lastAngle: Math.atan2(e.clientY - cy, e.clientX - cx)
			};
			renderer.domElement.style.cursor = 'grabbing';
			return;
		}
		if (inCore && mech.caseState === 'open') {
			controls.enabled = false;
			pointerGesture = {
				mode: 'slide',
				startX: e.clientX,
				startY: e.clientY,
				startZ: mech.core.position.z,
				moved: false
			};
			return;
		}
		pointerGesture = { mode: 'clickCheck', startX: e.clientX, startY: e.clientY, isDoor };
		return;
	}
	pointerGesture = { mode: 'clickCheck', startX: e.clientX, startY: e.clientY, isDoor: false };
});

window.addEventListener('pointermove', (e) => {
	if (xrSession || !panel) return;
	if (pointerGesture?.mode === 'console') {
		const hitPanel = mouseRay(e).intersectObject(panel.mesh, false)[0];
		if (hitPanel) {
			const h = panel.hitTest(hitPanel.uv);
			if (h?.type === 'slider') panel.interact(h, true);
		}
		return;
	}
	if (pointerGesture?.mode === 'crank') {
		const a = Math.atan2(e.clientY - pointerGesture.cy, e.clientX - pointerGesture.cx);
		let d = a - pointerGesture.lastAngle;
		if (d > Math.PI) d -= TAU;
		if (d < -Math.PI) d += TAU;
		pointerGesture.lastAngle = a;
		const dDays = (d / TAU / RATES.A) * YEAR * 3.0;
		sim.jd += dDays;
		sound.updateMechanicalTicks(dDays, true);
		return;
	}
	if (pointerGesture?.mode === 'slide') {
		const dy = e.clientY - pointerGesture.startY;
		const dx = e.clientX - pointerGesture.startX;
		if (Math.hypot(dx, dy) > 4) pointerGesture.moved = true;
		const ext = mech.slideTo(pointerGesture.startZ + (dy * 0.9 + dx * 0.35));
		if (ext > 0.96) {
			mech.caseState = 'extracted';
			syncDomButtons();
		}
		return;
	}

	// Hover normal en escritorio
	const rc = mouseRay(e);
	if (hologram?.active && hologram.cartoucheMesh) {
		const hitCart = rc.intersectObject(hologram.cartoucheMesh, false)[0];
		if (hitCart) {
			const ch = hologram.hitTestCartouche(hitCart.uv);
			hologram.setCartoucheHover(ch);
			panel.setHover(null);
			renderer.domElement.style.cursor = ch ? 'pointer' : '';
			return;
		}
		hologram.setCartoucheHover(null);
	}
	const hitPanel = rc.intersectObject(panel.mesh, false)[0];
	if (hitPanel) {
		const h = panel.hitTest(hitPanel.uv);
		panel.setHover(h);
		renderer.domElement.style.cursor = h ? 'pointer' : '';
		return;
	}
	panel.setHover(null);
	const hitGear = rc.intersectObjects(mech.gearMeshes, false)[0];
	mech.highlight(hitGear ? hitGear.object : null);
	if (hitGear) {
		inspectGear(hitGear.object.userData);
		renderer.domElement.style.cursor = 'pointer';
	} else {
		const hitDoor = rc.intersectObjects(mech.doorMeshes, false)[0];
		renderer.domElement.style.cursor = hitDoor ? 'pointer' : '';
	}
});

window.addEventListener('pointerup', (e) => {
	if (xrSession) return;
	controls.enabled = true;
	renderer.domElement.style.cursor = '';
	if (!pointerGesture) return;

	if (pointerGesture.mode === 'slide') {
		mech.endSlide();
		sound.playCaseSound('slide');
		syncDomButtons();
	} else if (pointerGesture.mode === 'clickCheck') {
		const moved = Math.hypot(e.clientX - pointerGesture.startX, e.clientY - pointerGesture.startY);
		if (moved < 6) {
			if (pointerGesture.isDoor) {
				actions.case();
			} else {
				const hitGear = mouseRay(e).intersectObjects(mech.gearMeshes, false)[0];
				if (hitGear) inspectGear(hitGear.object.userData);
			}
		}
	}
	pointerGesture = null;
});

window.addEventListener('keydown', (e) => {
	if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
	const map = {
		' ': 'play',
		m: 'masterclass',
		i: 'sciencePanel',
		c: 'evidence',
		g: 'lang',
		ArrowRight: 'faster',
		ArrowLeft: 'slower',
		r: 'reverse',
		e: 'case',
		d: 'explode',
		x: 'xray',
		n: 'labels',
		v: 'notifications',
		s: 'nextSolar',
		l: 'nextLunar',
		h: 'today'
	};
	const act = map[e.key] || map[e.key?.toLowerCase?.()];
	if (act) {
		e.preventDefault();
		actions[act]();
	} else if (hologram?.active && e.key === ']') {
		e.preventDefault();
		hologram.nextStep();
	} else if (hologram?.active && e.key === '[') {
		e.preventDefault();
		hologram.prevStep();
	} else if (e.key === 'Escape') {
		if (sim.sciencePanel) {
			e.preventDefault();
			actions.sciencePanel();
		} else if (hologram?.active) {
			e.preventDefault();
			hologram.stop();
		}
	}
});

window.addEventListener('resize', () => {
	camera.aspect = window.innerWidth / window.innerHeight;
	camera.updateProjectionMatrix();
	renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ------------------------------------------------------------------ */
/*  Sesiones WebXR (VR Inmersivo + AR Passthrough Meta Quest)          */
/* ------------------------------------------------------------------ */
let xrSession = null, needsPlacement = false, placementFrames = 0;

async function startXR(mode) {
	if (xrSession) {
		xrSession.end();
		return;
	}
	const init = { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking', 'layers'] };
	try {
		const session = await navigator.xr.requestSession(mode === 'ar' ? 'immersive-ar' : 'immersive-vr', init);
		xrSession = session;
		sim.mode = mode;
		sim.customScale = null;
		sim.scaleIdx = 1;
		session.addEventListener('end', onXRSessionEnd);
		await renderer.xr.setSession(session);
		document.body.classList.add('xr-active');
		tholos.setMode(mode === 'ar' ? 'ar' : 'vr');
		scene.background = mode === 'ar' ? null : new THREE.Color(0x030610);
		applyScale();
		needsPlacement = true;
		placementFrames = 0;
		sound.resume();
	} catch (err) {
		console.error(err);
		$('status').textContent = `No se pudo abrir ${mode.toUpperCase()}: ${err.message}`;
	}
}

function onXRSessionEnd() {
	xrSession = null;
	sim.mode = 'desktop';
	sim.customScale = null;
	document.body.classList.remove('xr-active');
	THOLOS_POS.copy(THOLOS_POS_DESKTOP);
	tholos.root.position.copy(THOLOS_POS);
	tholos.setMode('vr');
	scene.background = new THREE.Color(0x030610);
	mech.root.rotation.set(0, 0, 0);
	applyScale();
	placeConsoleDefault();
	hologram?.placeInTholos(THOLOS_POS);
	for (const st of inputs) endXRGrab(st);
}

function placeForXRSession() {
	const head = camera.getWorldPosition(new THREE.Vector3());
	const dir = camera.getWorldDirection(new THREE.Vector3());
	dir.y = 0;
	if (dir.lengthSq() < 1e-4) return false;
	dir.normalize();

	if (sim.mode === 'ar') {
		tholos.root.position.set(head.x, 0, head.z);
		mech.root.position.copy(head).addScaledVector(dir, 0.72);
		mech.root.position.y = head.y - 0.30;
		mech.root.rotation.set(0, Math.atan2(-dir.x, -dir.z), 0);
		tholos.arCradle.position.set(mech.root.position.x - head.x, mech.root.position.y - 0.19, mech.root.position.z - head.z);
		summonConsole();
		panel.group.position.addScaledVector(new THREE.Vector3(dir.z, 0, -dir.x), 0.28);
		hologram?.placeInAR(head, dir, mech.root.position);
	} else {
		// En VR situamos el Tholos 1 m más lejos (z = -2.0) y 1 m más abajo (y = -1.0) para una perspectiva elevada y cómoda
		THOLOS_POS.copy(THOLOS_POS_VR);
		tholos.root.position.copy(THOLOS_POS);
		mechTargetPosition(mech.root.position);
		// Consola 3D al alcance natural de la mano del visitante en VR
		panel.group.position.set(-0.82, 1.18, -0.78);
		panel.group.lookAt(0, 1.38, 0.12);
		helpBoard.position.copy(panel.group.position).add(new THREE.Vector3(0, 0.68, 0));
		helpBoard.quaternion.copy(panel.group.quaternion);
		hologram?.placeInTholos(THOLOS_POS);
	}
	return true;
}

/* ------------------------------------------------------------------ */
/*  Bucle principal de simulación y renderizado                        */
/* ------------------------------------------------------------------ */
let lastSarosIndex = null, lastT = performance.now(), lastJd = sim.jd;

function skyJD(jd) {
	if (SPEEDS[sim.speedIdx][0] < 0.25 && sim.effSpeed < 0.5) return jd;
	const off = SITE.lon / 360, local = jd + off;
	return Math.floor(local - 0.5) + 0.5 + 22 / 24 - off;
}

function minPriority(speed) {
	if (speed <= 1.6) return 0;
	if (speed <= 9) return 1;
	if (speed <= 42) return 2;
	return 3;
}

function frame(now) {
	const dt = Math.min(0.1, (now - lastT) / 1000);
	lastT = now;

	if (xrSession && needsPlacement && ++placementFrames > 4) {
		needsPlacement = !placeForXRSession();
	}

	if (sim.warp) {
		sim.warp.elapsed += dt;
		const u = Math.min(1, sim.warp.elapsed / sim.warp.dur);
		const ease = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
		sim.jd = sim.warp.fromJd + (sim.warp.toJd - sim.warp.fromJd) * ease;
		sound.updateMechanicalTicks((sim.warp.toJd - sim.warp.fromJd) * dt * 0.2, true);
		if (u >= 1) {
			const f = sim.warp.found;
			sim.warp = null;
			events.reset();
			herald.push({
				pri: 3,
				kind: f.kind === 'solar' ? 'eclipse-solar' : 'eclipse-lunar',
				jd: f.jd,
				title: f.kind === 'solar' ? t('warpSolarTitle')(f.subtype) : t('warpLunarTitle')(f.subtype),
				gr: f.kind === 'solar' ? t('warpSolarGr') : t('warpLunarGr'),
				detail: t('warpDetail'),
				body: f.kind === 'solar' ? 'sun' : 'moon',
				train: 'saros',
				color: f.kind === 'solar' ? '#ffd269' : '#ff6e54'
			});
		}
	} else if (sim.playing) {
		const dDays = SPEEDS[sim.speedIdx][0] * sim.dir * dt;
		sim.jd += dDays;
		if (SPEEDS[sim.speedIdx][0] <= 7) sound.updateMechanicalTicks(dDays, false);
	}

	if (xrSession) updateXRInputs(dt);
	else controls.update();

	sim.jd = THREE.MathUtils.clamp(sim.jd, 1355808, 2816788);
	sim.effSpeed += (Math.abs(sim.jd - lastJd) / Math.max(dt, 1e-3) - sim.effSpeed) * Math.min(1, dt * 4);
	lastJd = sim.jd;

	const s = model.state(sim.jd);
	if (s.sarosIndex !== lastSarosIndex) {
		lastSarosIndex = s.sarosIndex;
		mech.setSarosGlyphs(model.sarosGlyphs(s.sarosIndex));
	}
	mech.update(s, dt);
	tholos.update(s, skyJD(sim.jd), dt, xrSession ? 1.3 : renderer.getPixelRatio(), camera, mech);

	if (!sim.warp) {
		const evs = events.advance(sim.jd);
		const minPri = minPriority(sim.effSpeed);
		for (const ev of evs) {
			if (ev.pri >= minPri && (sim.effSpeed < 65 || ev.kind === 'cycle' || ev.kind.startsWith('eclipse'))) {
				herald.push(ev);
			}
		}
	}
	herald.update(dt, camera);
	hologram?.update(dt, now, camera, controls, !!xrSession);
	panel.update(simView(), s, now);
	updateDomHud(s, now);

	renderer.render(scene, camera);
	frameCount++;
	if (frameCount === 3) document.documentElement.setAttribute('data-frames-ok', '1');
}
let frameCount = 0, lastHud = 0;

function updateDomHud(s, now) {
	if (now - lastHud < 180) return;
	lastHud = now;
	$('hudDate').textContent = formatDate(s.jd);
	const ecTag = s.solarEclipse > 0.15 ? t('hudSolarEclipse') : s.lunarEclipse > 0.15 ? t('hudLunarEclipse') : '';
	$('hudSpeed').textContent = simView().speedLabel + (sim.playing ? '' : t('hudPausedSuffix')) + ecTag;
}

function applyUrlParams() {
	const q = new URLSearchParams(location.search);
	const f = q.get('fecha') || q.get('date');
	const m = f && f.match(/^(-?\d{1,4})-(\d{1,2})-(\d{1,2})$/);
	if (m) jumpTo(calToJD(+m[1], +m[2], +m[3]) + 0.5);
	const caja = q.get('caja') || q.get('case');
	if (caja === 'abierta' || caja === 'fuera' || caja === 'open' || caja === 'extracted') {
		const isExt = caja === 'fuera' || caja === 'extracted';
		mech.caseState = isExt ? 'extracted' : 'open';
		mech.doorOpen = 1;
		if (isExt) { mech.extract = 1; mech.core.position.z = EXTRACT_Z; }
	}
	if (q.has('despiece') || q.has('explode')) setExplodeValue(+(q.get('despiece') ?? q.get('explode')) || 0.85);
	if (q.get('rayosx') === '1' || q.get('xray') === '1') mech.xray = true;
	if (q.get('ciencia') === '1' || q.get('science') === '1') actions.sciencePanel();
	if (q.get('evidencia') === '1' || q.get('evidence') === '1') actions.evidence();
	if (q.get('avisos') === '0' || q.get('alerts') === '0') { sim.notifications = false; herald.setEnabled(false); }
	// Arrancar automáticamente la charla del Holograma de Arquímedes al entrar en la página (salvo ?guia=0 / ?guide=0)
	if (q.get('guia') !== '0' && q.get('guide') !== '0' && q.get('evidencia') !== '1' && q.get('evidence') !== '1') {
		setTimeout(() => hologram?.start(0), 180);
	}
	syncDomButtons();
}

function syncTourDom(st) {
	const tp = $('tourPanel');
	if (tp) tp.hidden = !st.active;
	const bu = $('btnUnlockVoice');
	if (bu) bu.hidden = !(st.active && st.waitingAudioUnlock);
	if (st.active) {
		const tk = $('tourKicker');
		if (tk) tk.textContent = t('tourKickerFmt')(st.roman, st.gr);
		const tt = $('tourTitle');
		if (tt) tt.textContent = st.title;
		const ts = $('tourSubtitle');
		if (ts) ts.textContent = isEn() ? `“${st.subtitle}”` : `«${st.subtitle}”`.replace('”', '»');
		const tf = $('tourProgressFill');
		if (tf) tf.style.width = `${Math.round(st.progress * 100)}%`;
		const bp = $('btnTourPause');
		if (bp) bp.textContent = st.waitingAudioUnlock ? t('btnTourPauseVoice') : st.paused ? t('btnTourPausePlay') : t('btnTourPausePause');
		document.querySelectorAll('[data-tour-step]').forEach((btn) => {
			if (Number(btn.dataset.tourStep) === st.stepIdx) btn.setAttribute('aria-current', 'step');
			else btn.removeAttribute('aria-current');
		});
	}
	syncDomButtons();
}

/* ------------------------------------------------------------------ */
/*  Arranque                                                           */
/* ------------------------------------------------------------------ */
const nextFrame = () => new Promise((r) => setTimeout(r, 0));
function step(msgKey) {
	const msg = t(msgKey);
	window.__step = msg;
	const el = $('loading');
	if (el) el.textContent = `ΑΡΧΙΜΗΔΗΣ · ${msg}…`;
}

async function init() {
	applyDomTranslations();
	step('stepSky');
	const res = await fetch('../xr/data/sky.json');
	if (!res.ok) throw new Error(`sky.json HTTP ${res.status}`);
	const skyData = await res.json();

	step('stepTholos');
	await nextFrame();
	tholos = new Tholos(skyData);
	tholos.root.position.copy(THOLOS_POS);
	scene.add(tholos.root);

	step('stepGears');
	await nextFrame();
	mech = new Mechanism();
	scene.add(mech.root);
	tholos.attachSightlinesToScene(scene);

	step('stepConsole');
	await nextFrame();
	panel = new SpatialConsole(actions, setExplodeValue);
	scene.add(panel.group);
	helpBoard = makeHelpBoard();
	scene.add(helpBoard);

	herald = new CelestialHerald(scene, tholos, sound, $('toasts'), (jd, train) => {
		sim.playing = false;
		jumpTo(jd, false);
		if (train) actions.setTrain(train);
		syncDomButtons();
	});
	herald.setEnabled(sim.notifications);

	step('stepHologram');
	await nextFrame();
	hologram = new ArchimedesHologram(scene, {
		getMech: () => mech,
		getTholos: () => tholos,
		getSim: () => sim,
		getScale: () => currentScale(),
		setScaleSmooth: (s) => {
			sim.customScale = THREE.MathUtils.clamp(s, 0.4, 8.0);
			applyScale();
		},
		sound,
		setTrain: (tid) => actions.setTrain(tid),
		setExplode: (v) => setExplodeValue(v),
		setXray: (on) => { mech.xray = !!on; syncDomButtons(); },
		setEvidence: (on) => { mech.setEvidenceMode(!!on); syncDomButtons(); },
		setFinish: (mode) => { mech.setFinish(mode); syncDomButtons(); },
		setCaseState: (targetState) => {
			if (mech.caseState === targetState) return;
			const prev = mech.caseState;
			mech.caseState = targetState;
			if (targetState === 'closed') {
				mech.coreFree = false;
				setExplodeValue(0);
			}
			sound.playCaseSound(prev === 'closed' || targetState === 'closed' ? 'door' : 'slide');
			syncDomButtons();
		},
		setSpeedIdx: (idx) => { sim.speedIdx = THREE.MathUtils.clamp(idx, 0, SPEEDS.length - 1); panel.dirty = true; },
		setPlaying: (on) => { sim.playing = !!on; syncDomButtons(); },
		setSightlines: (on) => { sim.sightlines = !!on; tholos.sightlinesVisible = !!on; syncDomButtons(); },
		warpEclipse: (kind) => warpToEclipse(kind),
		onStateChange: syncTourDom
	});
	hologram.placeInTholos(THOLOS_POS);
	controls.addEventListener('start', () => hologram?.notifyUserCameraControl());

	applyScale();
	placeConsoleDefault();
	controls.target.copy(mechTargetPosition()).add(new THREE.Vector3(0, 0.04, 0));
	camera.lookAt(controls.target);

	buildXRInputs();
	applyUrlParams();
	applyDomTranslations();

	onLangChange(() => {
		applyDomTranslations();
		tholos?.refreshLanguage();
		if (helpBoard?.userData?.canvas) {
			paintHelpBoard(helpBoard.userData.canvas);
			helpBoard.material.map.needsUpdate = true;
		}
		hologram?.onLanguageChanged();
		if (panel) panel.dirty = true;
		lastHud = 0;
	});

	document.querySelectorAll('[data-lang]').forEach((b) => {
		b.addEventListener('click', () => {
			sound.resume();
			setLang(b.dataset.lang);
		});
	});

	if (sim.notifications) {
		herald.push({
			pri: 2,
			kind: 'cycle',
			jd: sim.jd,
			title: t('welcomeTitle'),
			gr: `ΑΝΤΙΚΥΘΗΡΑ · ${formatDate(sim.jd)}`,
			detail: t('welcomeDetail'),
			color: '#f4d88a'
		});
	}

	$('btnVR').addEventListener('click', () => startXR('vr'));
	$('btnAR').addEventListener('click', () => startXR('ar'));
	$('btnUnlockVoice')?.addEventListener('click', () => {
		sound.resume();
		hologram?.unlockBlockedAudio();
	});
	document.querySelectorAll('[data-action]').forEach((b) => {
		b.addEventListener('click', () => {
			sound.resume();
			actions[b.dataset.action]?.();
		});
	});
	document.querySelectorAll('[data-tour-step]').forEach((b) => {
		b.addEventListener('click', () => {
			sound.resume();
			const idx = Number(b.dataset.tourStep);
			if (!hologram.active) hologram.start(idx);
			else hologram.goToStep(idx, false);
		});
	});
	document.querySelectorAll('[data-tour-cmd]').forEach((b) => {
		b.addEventListener('click', () => {
			sound.resume();
			const cmd = b.dataset.tourCmd;
			if (cmd === 'prev') hologram.prevStep();
			else if (cmd === 'pause') hologram.togglePause();
			else if (cmd === 'next') hologram.nextStep();
			else if (cmd === 'replay') hologram.replayStep();
			else if (cmd === 'close') hologram.stop();
		});
	});

	const expSlider = $('explodeSlider');
	expSlider.addEventListener('input', () => {
		sound.resume();
		setExplodeValue(Number(expSlider.value) / 100);
	});

	const trainSelect = $('trainSelect');
	trainSelect.addEventListener('change', () => {
		sound.resume();
		actions.setTrain(trainSelect.value);
	});

	step('stepOpenSky');
	renderer.setAnimationLoop(frame);
	$('loading')?.remove();
	detectXR();
}

async function detectXR() {
	if (!navigator.xr) {
		$('btnVR').disabled = $('btnAR').disabled = true;
		xrDetectState = 'none';
		updateStatusText();
		return;
	}
	const check = (mode) =>
		Promise.race([
			navigator.xr.isSessionSupported(mode).catch(() => false),
			new Promise((r) => setTimeout(() => r(null), 4000))
		]);
	const [vr, ar] = await Promise.all([check('immersive-vr'), check('immersive-ar')]);
	$('btnVR').disabled = vr === false;
	$('btnAR').disabled = ar === false;
	xrDetectState = (vr || ar) ? 'ready' : 'fallback';
	updateStatusText();
}

init().catch((err) => {
	console.error(err);
	window.__errors?.push('init: ' + (err.stack || err.message));
	document.documentElement.setAttribute('data-errors', (window.__errors || []).join(' | '));
	const el = $('loading');
	if (el) el.textContent = `Error al abrir el Tholos (${window.__step || 'inicio'}): ${err.message}`;
});

window.__arquimedes = {
	sim,
	model,
	actions,
	getLang,
	setLang,
	toggleLang,
	get mech() { return mech; },
	get tholos() { return tholos; },
	get herald() { return herald; },
	get hologram() { return hologram; },
	J2000
};
