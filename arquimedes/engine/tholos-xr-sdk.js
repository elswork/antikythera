/**
 * tholos-xr-sdk.js — Tholos XR Engine (v1.0.0)
 *
 * Motor modular reutilizable en ES Modules nativos (sin bundlers) para crear demostraciones
 * científicas, arqueológicas e históricas en WebXR (Meta Quest VR, Portal AR Passthrough,
 * Hand Tracking y Escritorio/Móvil 3D) dentro del ecosistema deft.work.
 *
 * Primitivas exportadas:
 *   1. createBilingualStore(opts)     — Almacén reactivo ES/EN (+ extensible) sincronizado con URL y DOM.
 *   2. createXRStage(opts)            — Escena WebGL2 + WebXR (immersive-vr / immersive-ar / hand-tracking).
 *   3. TwoHandPinchScaler             — Escalado bimanual natural en VR/AR (×0.4 a ×8.0) para artefactos 3D.
 *   4. HoloCueScheduler               — Planificador temporal bilingüe de actos, subtítulos y cues 3D.
 *   5. encodeScenePermalink(base, st) — Serializador determinista de estados 3D/XR para citas científicas.
 *   6. decodeScenePermalink(search)   — Lector simétrico de parámetros de escena desde URLSearchParams.
 *   7. copyScenePermalink(url)        — Copia al portapapeles con fallback seguro y actualización de URL.
 *   8. validateArtifactManifest(m)    — Validador de manifiestos declarativos de exposición.
 *   9. registerExhibition(m, runtime) — Registro global en `window.__tholosXR` para introspección y extensión.
 */

export const THOLOS_ENGINE_VERSION = '1.0.0';

/* ------------------------------------------------------------------ */
/*  1. Almacén Reactivo Multilingüe (ES / EN + extensible)             */
/* ------------------------------------------------------------------ */
export function createBilingualStore({
	supportedLangs = ['es', 'en'],
	defaultLang = 'es',
	storageKey = 'tholos-xr-lang',
	dictionaries = {}
} = {}) {
	const listeners = new Set();

	const detectInitial = () => {
		try {
			if (typeof location !== 'undefined') {
				const q = new URLSearchParams(location.search);
				const ql = (q.get('lang') || q.get('idioma') || '').toLowerCase().slice(0, 2);
				if (supportedLangs.includes(ql)) return ql;
			}
			if (typeof localStorage !== 'undefined') {
				const saved = localStorage.getItem(storageKey);
				if (supportedLangs.includes(saved)) return saved;
			}
		} catch { /* entorno headless o sin storage */ }
		return defaultLang;
	};

	let currentLang = detectInitial();

	const syncDocLang = (lang) => {
		if (typeof document !== 'undefined' && document.documentElement) {
			document.documentElement.lang = lang;
		}
	};
	syncDocLang(currentLang);

	return {
		supportedLangs,
		getLang: () => currentLang,
		isEn: () => currentLang === 'en',
		pick: (esVal, enVal) => (currentLang === 'en' ? enVal : esVal),
		t: (key) => {
			const dict = dictionaries[currentLang] || dictionaries[defaultLang] || {};
			const fb = dictionaries[defaultLang] || {};
			return dict[key] ?? fb[key] ?? key;
		},
		setLang: (next) => {
			const norm = String(next || '').toLowerCase().slice(0, 2);
			if (!supportedLangs.includes(norm) || norm === currentLang) return currentLang;
			currentLang = norm;
			try { localStorage.setItem(storageKey, currentLang); } catch { /* ignore */ }
			syncDocLang(currentLang);
			for (const fn of listeners) {
				try { fn(currentLang); } catch (err) { console.error('[TholosXR i18n]', err); }
			}
			return currentLang;
		},
		toggleLang: () => {
			const idx = supportedLangs.indexOf(currentLang);
			const next = supportedLangs[(idx + 1) % supportedLangs.length];
			return (currentLang = next, syncDocLang(next), listeners.forEach((fn) => fn(next)), next);
		},
		onChange: (fn) => {
			listeners.add(fn);
			return () => listeners.delete(fn);
		}
	};
}

/* ------------------------------------------------------------------ */
/*  2. Escenario WebGL2 + WebXR (VR Inmersivo + AR Passthrough)        */
/* ------------------------------------------------------------------ */
export function createXRStage({
	THREE,
	OrbitControls,
	RoomEnvironment,
	container,
	fov = 58,
	near = 0.02,
	far = 70,
	bgHex = 0x030610,
	exposure = 1.08,
	envIntensity = 0.5
} = {}) {
	if (!THREE) throw new Error('createXRStage requires THREE namespace');

	const attempts = [
		{ antialias: true, alpha: true, powerPreference: 'high-performance' },
		{ antialias: true, alpha: true },
		{ antialias: false, alpha: true, failIfMajorPerformanceCaveat: false }
	];
	let renderer = null, lastErr = null;
	for (const opts of attempts) {
		try { renderer = new THREE.WebGLRenderer(opts); break; } catch (e) { lastErr = e; }
	}
	if (!renderer) throw new Error(`WebGL unavailable (${lastErr?.message || 'no context'})`);

	const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
	const height = typeof window !== 'undefined' ? window.innerHeight : 720;
	const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;

	renderer.setPixelRatio(dpr);
	renderer.setSize(width, height);
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = exposure;
	renderer.xr.enabled = true;
	renderer.xr.setReferenceSpaceType('local-floor');
	if (typeof renderer.xr.setFoveation === 'function') renderer.xr.setFoveation(0.5);
	if (container) container.appendChild(renderer.domElement);

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(bgHex);
	if (RoomEnvironment) {
		const pmrem = new THREE.PMREMGenerator(renderer);
		scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
		scene.environmentIntensity = envIntensity;
	}

	const camera = new THREE.PerspectiveCamera(fov, width / height, near, far);
	camera.position.set(0.55, 2.06, 0.58);
	const controls = OrbitControls ? new OrbitControls(camera, renderer.domElement) : null;
	if (controls) {
		controls.enableDamping = true;
		controls.dampingFactor = 0.07;
	}

	let xrSession = null;
	let xrMode = 'desktop';

	if (typeof window !== 'undefined') {
		window.addEventListener('resize', () => {
			camera.aspect = window.innerWidth / window.innerHeight;
			camera.updateProjectionMatrix();
			renderer.setSize(window.innerWidth, window.innerHeight);
		});
	}

	return {
		renderer,
		scene,
		camera,
		controls,
		get xrSession() { return xrSession; },
		get mode() { return xrMode; },
		async detectSupport(timeoutMs = 4000) {
			if (typeof navigator === 'undefined' || !navigator.xr) return { vr: false, ar: false };
			const check = (m) => Promise.race([
				navigator.xr.isSessionSupported(m).catch(() => false),
				new Promise((r) => setTimeout(() => r(false), timeoutMs))
			]);
			const [vr, ar] = await Promise.all([check('immersive-vr'), check('immersive-ar')]);
			return { vr: !!vr, ar: !!ar };
		},
		async startXR(mode = 'vr', { onStart, onEnd } = {}) {
			if (xrSession) { await xrSession.end(); return; }
			const sessionMode = mode === 'ar' ? 'immersive-ar' : 'immersive-vr';
			const session = await navigator.xr.requestSession(sessionMode, {
				optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking', 'layers']
			});
			xrSession = session;
			xrMode = mode === 'ar' ? 'ar' : 'vr';
			scene.background = xrMode === 'ar' ? null : new THREE.Color(bgHex);
			session.addEventListener('end', () => {
				xrSession = null;
				xrMode = 'desktop';
				scene.background = new THREE.Color(bgHex);
				onEnd?.();
			});
			await renderer.xr.setSession(session);
			onStart?.(xrMode, session);
		},
		startLoop(onFrame) {
			let last = typeof performance !== 'undefined' ? performance.now() : 0;
			renderer.setAnimationLoop((now) => {
				const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
				last = now;
				if (!xrSession && controls) controls.update();
				onFrame?.(dt, now, { renderer, scene, camera, xrSession, mode: xrMode });
				renderer.render(scene, camera);
			});
		}
	};
}

/* ------------------------------------------------------------------ */
/*  3. Escalador Bimanual Natural para Meta Quest (Grip / Hand Pinch)  */
/* ------------------------------------------------------------------ */
export class TwoHandPinchScaler {
	constructor({ minScale = 0.4, maxScale = 8.0 } = {}) {
		this.minScale = minScale;
		this.maxScale = maxScale;
		this.active = false;
		this.initialDistance = 0;
		this.initialScale = 1;
	}

	begin(posA, posB, currentScale) {
		const d = posA.distanceTo(posB);
		if (d < 0.03) return false;
		this.active = true;
		this.initialDistance = d;
		this.initialScale = currentScale;
		return true;
	}

	update(posA, posB) {
		if (!this.active || this.initialDistance <= 1e-4) return null;
		const ratio = posA.distanceTo(posB) / this.initialDistance;
		return Math.max(this.minScale, Math.min(this.maxScale, this.initialScale * ratio));
	}

	end() {
		this.active = false;
	}
}

/* ------------------------------------------------------------------ */
/*  4. Planificador Temporal Bilingüe para Guías Holográficos          */
/* ------------------------------------------------------------------ */
export class HoloCueScheduler {
	constructor(acts = {}) {
		this.acts = acts;
		this.actId = Object.keys(acts)[0] || 'act1';
		this.stepIdx = 0;
		this.fired = new Set();
	}

	setAct(actId, stepIdx = 0) {
		if (this.acts[actId]) this.actId = actId;
		this.stepIdx = Math.max(0, Math.min((this.acts[this.actId]?.steps?.length || 1) - 1, stepIdx));
		this.fired.clear();
		return this.currentStep;
	}

	get currentAct() {
		return this.acts[this.actId];
	}

	get currentStep() {
		return this.currentAct?.steps?.[this.stepIdx] || null;
	}

	resetStep(stepIdx = this.stepIdx) {
		const steps = this.currentAct?.steps || [];
		this.stepIdx = Math.max(0, Math.min(steps.length - 1, stepIdx));
		this.fired.clear();
		return this.currentStep;
	}

	consumeDueCues(progress01, lang = 'es') {
		const step = this.currentStep;
		if (!step?.cues) return [];
		const due = [];
		step.cues.forEach((cue, idx) => {
			const threshold = lang === 'en' && cue.atEn !== undefined
				? cue.atEn
				: lang !== 'en' && cue.atEs !== undefined
				? cue.atEs
				: cue.at;
			if (progress01 >= threshold && !this.fired.has(idx)) {
				this.fired.add(idx);
				due.push(cue);
			}
		});
		return due;
	}
}

/* ------------------------------------------------------------------ */
/*  5. Enlaces Permanentes Citables (Reproducible Scientific URLs)     */
/* ------------------------------------------------------------------ */
export function formatIsoHistoricalDate(calObj) {
	if (!calObj || !Number.isFinite(calObj.year)) return null;
	const y = calObj.year;
	const yStr = y < 0
		? `-${String(Math.abs(y)).padStart(4, '0')}`
		: String(y).padStart(4, '0');
	const mStr = String(calObj.month).padStart(2, '0');
	const dStr = String(calObj.day).padStart(2, '0');
	return `${yStr}-${mStr}-${dStr}`;
}

export function encodeScenePermalink(baseUrl, state = {}) {
	const u = new URL(baseUrl, 'https://antikythera.deft.work/arquimedes/');
	u.search = '';
	const p = u.searchParams;

	if (state.lang && state.lang !== 'es') p.set('lang', state.lang);
	if (state.isoDate) p.set('date', state.isoDate);
	if (state.tourActive) {
		const actNum = String(state.actId || 'act1').replace('act', '') || '1';
		p.set('act', actNum);
		if (Number.isFinite(state.stepIdx) && state.stepIdx > 0) {
			p.set('step', String(state.stepIdx + 1));
		}
	} else {
		p.set('guide', '0');
	}
	if (state.caseState === 'open' || state.caseState === 'extracted') {
		p.set('case', state.caseState);
	}
	if (Number.isFinite(state.explode) && state.explode > 0.02) {
		p.set('explode', state.explode.toFixed(2));
	}
	if (state.xray) p.set('xray', '1');
	if (state.fragmentMode && state.activeFragment) {
		p.set('fragment', state.activeFragment);
	} else if (state.evidence) {
		p.set('evidence', '1');
	}
	if (state.train && state.train !== 'all') p.set('train', state.train);
	if (Number.isFinite(state.pinOffsetMm) && Math.abs(state.pinOffsetMm - 1.1) > 0.02) {
		p.set('pin', Number(state.pinOffsetMm).toFixed(2));
	}
	if (state.retroPlanet && state.retroPlanet !== 'off') {
		p.set('retro', state.retroPlanet);
	}
	if (state.labOpen) p.set('lab', '1');

	return u.toString();
}

export function decodeScenePermalink(searchString = '') {
	const q = new URLSearchParams(searchString);
	return {
		lang: q.get('lang') || q.get('idioma') || null,
		date: q.get('fecha') || q.get('date') || null,
		act: q.get('acto') || q.get('act') || null,
		step: q.has('paso') || q.has('step') ? Number(q.get('paso') || q.get('step')) : null,
		guide: q.get('guia') ?? q.get('guide'),
		caseState: q.get('caja') || q.get('case') || null,
		explode: q.has('despiece') || q.has('explode') ? Number(q.get('despiece') ?? q.get('explode')) : null,
		xray: q.get('rayosx') === '1' || q.get('xray') === '1',
		evidence: q.get('evidencia') === '1' || q.get('evidence') === '1',
		fragment: q.get('fragmento') || q.get('fragment') || null,
		epigraphy: q.get('epigrafia') || q.get('epigraphy') || null,
		train: q.get('tren') || q.get('train') || null,
		pin: q.has('pin') ? Number(q.get('pin')) : null,
		retro: q.get('retro') || null,
		lab: (q.get('lab') || q.get('laboratorio')) === '1'
	};
}

export async function copyScenePermalink(url) {
	try {
		if (typeof history !== 'undefined' && typeof history.replaceState === 'function') {
			history.replaceState(null, '', url);
		}
	} catch { /* ignore cross-origin in tests */ }

	if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
		await navigator.clipboard.writeText(url);
		return true;
	}
	if (typeof document !== 'undefined') {
		const ta = document.createElement('textarea');
		ta.value = url;
		ta.setAttribute('readonly', '');
		ta.style.position = 'fixed';
		ta.style.opacity = '0';
		document.body.appendChild(ta);
		ta.select();
		const ok = document.execCommand('copy');
		ta.remove();
		return ok;
	}
	return false;
}

/* ------------------------------------------------------------------ */
/*  6. Contrato Declarativo de Manifiesto y Registro de Exposición     */
/* ------------------------------------------------------------------ */
export function validateArtifactManifest(manifest) {
	const errors = [];
	if (!manifest || typeof manifest !== 'object') {
		return { valid: false, errors: ['Manifest must be an object'] };
	}
	if (!manifest.id || typeof manifest.id !== 'string') errors.push('Missing string `id`');
	if (!manifest.title || typeof manifest.title.es !== 'string' || typeof manifest.title.en !== 'string') {
		errors.push('Missing bilingual `title.es` and `title.en`');
	}
	if (!Array.isArray(manifest.supportedLangs) || manifest.supportedLangs.length < 2) {
		errors.push('`supportedLangs` must list at least 2 languages (e.g. ["es","en"])');
	}
	if (!Array.isArray(manifest.acts) || manifest.acts.length < 1) {
		errors.push('`acts` must declare at least 1 narrated act');
	}
	if (!Array.isArray(manifest.evidenceTiers) || manifest.evidenceTiers.length < 1) {
		errors.push('`evidenceTiers` must declare archaeological/scientific certainty tiers');
	}
	return { valid: errors.length === 0, errors };
}

export function registerExhibition(manifest, runtime = {}) {
	const check = validateArtifactManifest(manifest);
	if (!check.valid) {
		throw new Error(`Invalid TholosXR manifest (${manifest?.id || 'unknown'}): ${check.errors.join('; ')}`);
	}
	const registryEntry = {
		engineVersion: THOLOS_ENGINE_VERSION,
		manifest,
		runtime,
		registeredAt: new Date().toISOString()
	};
	if (typeof window !== 'undefined') {
		window.__tholosXR = window.__tholosXR || {
			engineVersion: THOLOS_ENGINE_VERSION,
			exhibitions: {}
		};
		window.__tholosXR.active = registryEntry;
		window.__tholosXR.exhibitions[manifest.id] = registryEntry;
	}
	return registryEntry;
}
