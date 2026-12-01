/**
 * mechanism.js — Mecanismo de Anticitera en 3D (unidades internas: milímetros).
 *
 * - Engranajes con dientes triangulares (como los originales) y el número de dientes de Freeth et al.
 * - Ejes colocados de forma que cada par engrane de verdad (distancia = suma de radios primitivos).
 *   La disposición en planta es aproximada a las reconstrucciones publicadas; los dientes y relaciones son exactos.
 * - Caja de madera con puertas, núcleo extraíble, despiece por capas y modo "rayos X".
 */
import * as THREE from 'three';
import { GEARS, MESHES, RATES, ZODIAC, EGYPTIAN_MONTHS, PLANETS, TAU, DEG, pinSlot, egyptianDate } from './astro.js';

/* ------------------------------------------------------------------ */
/*  Disposición de ejes (mm, vista frontal, b en el origen)            */
/* ------------------------------------------------------------------ */
const polar = (p, d, aDeg) => [p[0] + d * Math.cos(aDeg * DEG), p[1] + d * Math.sin(aDeg * DEG)];
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
function intersect(p, rp, q, rq, side = 1) {
	const d = dist(p, q), a = (rp * rp - rq * rq + d * d) / (2 * d), h = Math.sqrt(Math.max(0, rp * rp - a * a));
	const ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d;
	return [p[0] + a * ux - side * h * uy, p[1] + a * uy + side * h * ux];
}
const half = (g1, g2, m) => (GEARS[g1].n + GEARS[g2].n) * m / 2;

const P = {};
P.B = [0, 0];
P.C = polar(P.B, half('b2', 'c1', 0.5), -30);
P.L = polar(P.B, half('b2', 'l1', 0.5), 110);
P.D = polar(P.C, half('c2', 'd1', 0.5), -80);
P.E = polar(P.D, half('d2', 'e2', 0.5), 160);
P.M = polar(P.L, half('l2', 'm1', 0.5), 60);
P.N = [0, 78];           // centro del dial metónico (esfera trasera superior)
P.G = [0, -78];          // centro del dial del Saros (esfera trasera inferior)
P.F = intersect(P.E, half('e4', 'f1', 0.5), P.G, half('f2', 'g1', 0.5), -1);
P.O = polar(P.N, half('n2', 'o1', 0.4), -55);
P.P = polar(P.N, half('n3', 'p1', 0.45), -150);
P.Q = polar(P.P, half('p2', 'q1', 0.45), -60);
P.H = polar(P.G, half('g2', 'h1', 0.45), -30);
P.I = polar(P.H, half('h2', 'i1', 0.45), -170);
P.A = [0, 0];
P.B3 = P.B; P.EP = P.E; P.E6 = P.E;
// Plataforma: k1 y k2 en coordenadas locales de e3 (pin-y-ranura con 1,1 mm de excentricidad)
const K1_LOCAL = [0, -half('e5', 'k1', 0.5)];
const K2_LOCAL = [1.1, K1_LOCAL[1]];
const SLOT_DIR = 0; // dirección del desplazamiento k1→k2 en la plataforma

/** Capas en profundidad (mm). +z = hacia la esfera frontal. */
const Z = {
	b1: 4, b2: 0, c1: 0, l1: 0, c2: -3, d1: -3, d2: -6, e2: -6, e3: -9, m3: -9,
	e5: -12, k1: -12, k2: -14.5, e6: -14.5, e1: -17, b3: -17, l2: -20, m1: -20,
	e4: -23, f1: -23, m2: -25.5, n1: -25.5, f2: -25.5, g1: -25.5,
	n2: -34, o1: -34, n3: -37, p1: -37, p2: -40, q1: -40, g2: -34, h1: -34, h2: -37, i1: -37
};
const PLATE = { front: 29, back: -29.5, backDial: -43.5 };
const BOX = { w: 196, h: 322, zFront: 46, zBack: -52, wall: 6 };
const SPIRAL = { rIn: 38, rOut: 68 };
const EXTRACT_Z = 175;

/** Módulo de cada engrane = 2·distancia/(n1+n2) → radio primitivo de cada rueda. */
function arborPos(id) { return P[GEARS[id].arbor] || P.E; }
const RADIUS = {};
for (const [g1, g2, frame] of MESHES) {
	let d;
	if (frame === 'EP') d = dist([0, 0], g1 === 'e5' ? K1_LOCAL : K2_LOCAL);
	else d = dist(arborPos(g1), arborPos(g2));
	const m = 2 * d / (GEARS[g1].n + GEARS[g2].n);
	RADIUS[g1] = RADIUS[g1] || GEARS[g1].n * m / 2;
	RADIUS[g2] = RADIUS[g2] || GEARS[g2].n * m / 2;
}
RADIUS.b1 = 223 * 0.5 / 2;
RADIUS.a1 = 48 * 0.5 / 2;

/* ------------------------------------------------------------------ */
/*  Texturas procedurales                                              */
/* ------------------------------------------------------------------ */
const GREEK_FONT = '"Noto Serif", "Times New Roman", Georgia, serif';

function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function toTexture(canvas, aniso = 8) {
	const t = new THREE.CanvasTexture(canvas);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = aniso;
	return t;
}

const bgCache = new Map();
function bronzeBackground(ctx, w, h, base = [150, 112, 60]) {
	const key = `${w}x${h}|${base}`;
	if (!bgCache.has(key)) {
		const c = makeCanvas(w, h), cx = c.getContext('2d');
		cx.fillStyle = `rgb(${base.join(',')})`;
		cx.fillRect(0, 0, w, h);
		const img = cx.getImageData(0, 0, w, h), d = img.data;
		for (let i = 0; i < d.length; i += 4) {
			const n = (Math.random() - 0.5) * 18;
			d[i] += n; d[i + 1] += n * 0.9; d[i + 2] += n * 0.7;
		}
		cx.putImageData(img, 0, 0);
		const g = cx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
		g.addColorStop(0, 'rgba(255,230,170,0.10)');
		g.addColorStop(1, 'rgba(40,25,5,0.35)');
		cx.fillStyle = g; cx.fillRect(0, 0, w, h);
		bgCache.set(key, c);
	}
	ctx.drawImage(bgCache.get(key), 0, 0);
}

function woodTexture() {
	const c = makeCanvas(512, 512), ctx = c.getContext('2d');
	ctx.fillStyle = '#5a3a1e'; ctx.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 160; i++) {
		const y = Math.random() * 512, a = 0.04 + Math.random() * 0.1;
		ctx.strokeStyle = Math.random() < 0.5 ? `rgba(30,15,5,${a})` : `rgba(140,95,50,${a})`;
		ctx.lineWidth = 1 + Math.random() * 3;
		ctx.beginPath();
		for (let x = 0; x <= 512; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 4 + Math.sin(x * 0.003 * i) * 6);
		ctx.stroke();
	}
	const t = toTexture(c);
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	return t;
}

const MM = 6.6; // px por mm en las placas
const PW = 190, PH = 315;

/** Esfera frontal: zodiaco, calendario egipcio (anillo móvil aparte), anillos planetarios y parapegma. */
function frontPlateCanvas() {
	const c = makeCanvas(Math.round(PW * MM), Math.round(PH * MM)), ctx = c.getContext('2d');
	bronzeBackground(ctx, c.width, c.height);
	const cx = c.width / 2, cy = c.height / 2;
	const P2 = (r, phi) => [cx + r * MM * Math.sin(phi), cy - r * MM * Math.cos(phi)];
	ctx.strokeStyle = 'rgba(40,25,8,0.85)'; ctx.fillStyle = 'rgba(40,25,8,0.9)';
	// Anillo zodiacal 48–57 mm
	for (const r of [48, 57]) { ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r * MM, 0, TAU); ctx.stroke(); }
	for (let d = 0; d < 360; d++) {
		const phi = d * DEG, len = d % 30 === 0 ? 9 : d % 5 === 0 ? 3.2 : 1.6;
		const [x1, y1] = P2(57, phi), [x2, y2] = P2(57 - len, phi);
		ctx.lineWidth = d % 30 === 0 ? 3 : 1.2;
		ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
	}
	ctx.font = `bold ${3.2 * MM}px ${GREEK_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
	ZODIAC.forEach((z, i) => drawArcText(ctx, z.gr, cx, cy, 51.5 * MM, (i * 30 + 15) * DEG));
	// Letras del parapegma sobre el zodiaco
	const PARA = [[48, 'Α'], [62, 'Β'], [92, 'Γ'], [122, 'Δ'], [172, 'Ε'], [222, 'Ζ'], [0, 'Η'], [90, 'Θ'], [180, 'Ι'], [270, 'Κ']];
	ctx.font = `bold ${2.4 * MM}px ${GREEK_FONT}`;
	for (const [lon, ch] of PARA) { const [x, y] = P2(55.2, lon * DEG); ctx.fillText(ch, x, y); }
	// Anillos planetarios (Freeth 2021) — se leen con las cuentas de colores
	const rings = [['ΣΤΙΛΒΩΝ', 20], ['ΦΩΣΦΟΡΟΣ', 25], ['ΗΛΙΟΣ', 30], ['ΠΥΡΟΕΙΣ', 35], ['ΦΑΕΘΩΝ', 40], ['ΦΑΙΝΩΝ', 45]];
	ctx.font = `${1.9 * MM}px ${GREEK_FONT}`;
	for (const [name, r] of rings) {
		ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(40,25,8,0.45)';
		ctx.beginPath(); ctx.arc(cx, cy, r * MM, 0, TAU); ctx.stroke();
		ctx.fillStyle = 'rgba(40,25,8,0.7)';
		ctx.fillText(name, cx, cy - (r - 1.6) * MM);
	}
	// Placas del parapegma (arriba y abajo de la esfera)
	const lines = [
		'Α ΠΛΕΙΑΣ ΕΠΙΤΕΛΛΕΙ ΕΩΙΑ', 'Β ΥΑΔΕΣ ΕΠΙΤΕΛΛΟΥΣΙΝ', 'Γ ΩΡΙΩΝ ΕΠΙΤΕΛΛΕΙ', 'Δ ΚΥΩΝ ΕΠΙΤΕΛΛΕΙ', 'Ε ΑΡΚΤΟΥΡΟΣ ΕΠΙΤΕΛΛΕΙ ΕΩΙΟΣ',
		'Ζ ΠΛΕΙΑΣ ΔΥΝΕΙ ΕΩΙΑ', 'Η ΙΣΗΜΕΡΙΑ ΕΑΡΙΝΗ', 'Θ ΤΡΟΠΑΙ ΘΕΡΙΝΑΙ', 'Ι ΙΣΗΜΕΡΙΑ ΜΕΤΟΠΩΡΙΝΗ', 'Κ ΤΡΟΠΑΙ ΧΕΙΜΕΡΙΝΑΙ'
	];
	ctx.fillStyle = 'rgba(40,25,8,0.85)'; ctx.textAlign = 'left';
	ctx.font = `${3.2 * MM}px ${GREEK_FONT}`;
	for (const [top, from] of [[cy - 145 * MM, 0], [cy + 82 * MM, 5]]) {
		ctx.strokeStyle = 'rgba(40,25,8,0.6)'; ctx.lineWidth = 3;
		ctx.strokeRect(cx - 85 * MM, top - 4 * MM, 170 * MM, 62 * MM);
		for (let i = 0; i < 5; i++) ctx.fillText(lines[from + i], cx - 80 * MM, top + (5 + i * 11.5) * MM);
	}
	return c;
}

/** Anillo del calendario egipcio (365 días + 5 epagómenos), móvil como en el original. */
function egyptianRingCanvas() {
	const S = 1024, c = makeCanvas(S, S), ctx = c.getContext('2d');
	const cx = S / 2, k = S / 2 / 66;
	ctx.fillStyle = 'rgb(160,120,64)';
	ctx.beginPath(); ctx.arc(cx, cx, 66 * k, 0, TAU); ctx.arc(cx, cx, 58 * k, 0, TAU, true); ctx.fill();
	ctx.strokeStyle = 'rgba(40,25,8,0.9)'; ctx.fillStyle = 'rgba(40,25,8,0.95)';
	for (let d = 0; d < 365; d++) {
		const phi = d / 365 * TAU, long = d % 30 === 0 || d === 360;
		const r1 = 66 * k, r2 = (long ? 61 : 64.2) * k;
		ctx.lineWidth = long ? 2.4 : 0.9;
		ctx.beginPath(); ctx.moveTo(cx + r1 * Math.sin(phi), cx - r1 * Math.cos(phi)); ctx.lineTo(cx + r2 * Math.sin(phi), cx - r2 * Math.cos(phi)); ctx.stroke();
	}
	ctx.font = `bold ${2.3 * k}px ${GREEK_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
	EGYPTIAN_MONTHS.forEach((m, i) => drawArcText(ctx, m, cx, cx, 60.6 * k, ((i * 30 + (i === 12 ? 2.5 : 15)) / 365) * TAU, 0.85));
	return c;
}

function drawArcText(ctx, text, cx, cy, r, centerAngle, spacing = 1) {
	const chars = [...text];
	const w = chars.map((ch) => ctx.measureText(ch).width * spacing);
	const total = w.reduce((a, b) => a + b, 0);
	let a = centerAngle - total / r / 2;
	for (let i = 0; i < chars.length; i++) {
		const mid = a + w[i] / r / 2;
		ctx.save();
		ctx.translate(cx + r * Math.sin(mid), cy - r * Math.cos(mid));
		ctx.rotate(mid);
		ctx.fillText(chars[i], 0, 0);
		ctx.restore();
		a += w[i] / r;
	}
}

/** Esfera trasera: espiral metónica (5×47 = 235) arriba y del Saros (4 × 55¾ = 223) abajo, vista desde detrás. */
function backPlateCanvas(glyphs) {
	const c = makeCanvas(Math.round(PW * MM), Math.round(PH * MM)), ctx = c.getContext('2d');
	bronzeBackground(ctx, c.width, c.height, [140, 104, 56]);
	const toPx = (x, y) => [(PW / 2 - x) * MM, (PH / 2 - y) * MM]; // espejo: visto desde atrás
	const drawSpiral = (center, turns, cells, labelFn) => {
		const [cx, cy] = toPx(center[0], center[1]);
		const pitch = (SPIRAL.rOut - SPIRAL.rIn) / turns;
		const perTurn = cells / turns;
		const rc = (phi) => SPIRAL.rIn + pitch * (0.5 + phi / TAU);
		ctx.strokeStyle = 'rgba(35,22,6,0.9)'; ctx.lineWidth = 2.2;
		for (const off of [-0.5, 0.5]) {
			ctx.beginPath();
			for (let phi = 0; phi <= turns * TAU + 0.001; phi += 0.02) {
				const r = (rc(phi) + off * pitch) * MM;
				ctx.lineTo(cx + r * Math.sin(phi), cy - r * Math.cos(phi));
			}
			ctx.stroke();
		}
		ctx.lineWidth = 1.1;
		for (let i = 0; i <= cells; i++) {
			const phi = i / perTurn * TAU;
			const r1 = (rc(phi) - pitch / 2) * MM, r2 = (rc(phi) + pitch / 2) * MM;
			ctx.beginPath(); ctx.moveTo(cx + r1 * Math.sin(phi), cy - r1 * Math.cos(phi)); ctx.lineTo(cx + r2 * Math.sin(phi), cy - r2 * Math.cos(phi)); ctx.stroke();
			if (i < cells && labelFn) {
				const mid = (i + 0.5) / perTurn * TAU, r = rc(mid) * MM;
				labelFn(i, cx + r * Math.sin(mid), cy - r * Math.cos(mid), mid);
			}
		}
		return [cx, cy];
	};
	ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
	// Metónico
	ctx.font = `${1.7 * MM}px ${GREEK_FONT}`;
	drawSpiral(P.N, 5, 235, (i, x, y) => { if (i % 5 === 0) { ctx.fillStyle = 'rgba(35,22,6,0.75)'; ctx.fillText(String(i + 1), x, y); } });
	// Saros con glifos Σ (eclipse lunar) y Η (eclipse solar)
	ctx.font = `bold ${2.6 * MM}px ${GREEK_FONT}`;
	drawSpiral(P.G, 4, 223, (i, x, y, mid) => {
		const g = glyphs && glyphs[i];
		if (!g || (!g.solar && !g.lunar)) return;
		ctx.save(); ctx.translate(x, y); ctx.rotate(mid);
		ctx.fillStyle = g.solar ? 'rgba(120,40,0,0.95)' : 'rgba(30,20,60,0.95)';
		ctx.fillText(g.solar && g.lunar ? 'ΣΗ' : g.solar ? 'Η' : 'Σ', 0, 0);
		ctx.restore();
	});
	// Subdiales
	const subDial = (center, r, labels, title) => {
		const [cx, cy] = toPx(center[0], center[1]);
		ctx.strokeStyle = 'rgba(35,22,6,0.85)'; ctx.lineWidth = 2;
		ctx.beginPath(); ctx.arc(cx, cy, r * MM, 0, TAU); ctx.stroke();
		ctx.beginPath(); ctx.arc(cx, cy, r * 0.55 * MM, 0, TAU); ctx.stroke();
		ctx.font = `bold ${1.55 * MM}px ${GREEK_FONT}`; ctx.fillStyle = 'rgba(35,22,6,0.9)';
		labels.forEach((lab, i) => {
			const a0 = i / labels.length * TAU;
			ctx.beginPath(); ctx.moveTo(cx + r * 0.55 * MM * Math.sin(a0), cy - r * 0.55 * MM * Math.cos(a0)); ctx.lineTo(cx + r * MM * Math.sin(a0), cy - r * MM * Math.cos(a0)); ctx.stroke();
			drawArcText(ctx, lab, cx, cy, r * 0.78 * MM, a0 + Math.PI / labels.length, 0.9);
		});
		ctx.font = `${1.5 * MM}px ${GREEK_FONT}`;
		ctx.fillText(title, cx, cy + (r + 2.3) * MM);
	};
	subDial(P.O, 9.5, ['ΙΣΘΜΙΑ·ΟΛΥΜΠΙΑ', 'ΝΕΜΕΑ·ΝΑΑ', 'ΙΣΘΜΙΑ·ΠΥΘΙΑ', 'ΝΕΜΕΑ·ΑΛΙΕΙΑ'], 'ΟΛΥΜΠΙΑΣ');
	subDial(P.Q, 9.5, ['Α', 'Β', 'Γ', 'Δ'], 'ΚΑΛΛΙΠΠΟΣ');
	subDial(P.I, 9.5, ['', 'Η', 'ΙϚ'], 'ΕΞΕΛΙΓΜΟΣ');
	ctx.font = `bold ${4 * MM}px ${GREEK_FONT}`; ctx.fillStyle = 'rgba(35,22,6,0.8)';
	const [mx, my] = toPx(0, 150); ctx.fillText('ΜΕΤΩΝ · 19 ΕΤΗ · ΜΗΝΕΣ ΣΛΕ', mx, my);
	const [sx, sy] = toPx(0, -151); ctx.fillText('ΣΑΡΟΣ · ΜΗΝΕΣ ΣΚΓ', sx, sy);
	return c;
}

/* ------------------------------------------------------------------ */
/*  Geometría de engranajes                                            */
/* ------------------------------------------------------------------ */
const gearGeoCache = new Map();
function gearGeometry(n, r, thick = 1.6) {
	const key = `${n}|${r.toFixed(3)}|${thick}`;
	if (gearGeoCache.has(key)) return gearGeoCache.get(key);
	const m = 2 * r / n;
	const tip = r + 1.05 * m, root = r - 1.15 * m;
	const shape = new THREE.Shape();
	for (let k = 0; k < n; k++) {
		const a = k / n * TAU, b = (k + 0.5) / n * TAU;
		const pTip = [tip * Math.cos(a), tip * Math.sin(a)], pRoot = [root * Math.cos(b), root * Math.sin(b)];
		if (k === 0) shape.moveTo(pTip[0], pTip[1]); else shape.lineTo(pTip[0], pTip[1]);
		shape.lineTo(pRoot[0], pRoot[1]);
	}
	shape.closePath();
	// Radios calados (como b1, e3…) en ruedas grandes
	if (r > 11) {
		const spokes = r > 40 ? 4 : r > 20 ? 4 : 3;
		const rimIn = root - Math.max(1.6, r * 0.08), hub = Math.max(2.2, r * 0.17);
		const sw = Math.max(1.2, r * 0.05);
		for (let s = 0; s < spokes; s++) {
			const a0 = s / spokes * TAU, a1 = (s + 1) / spokes * TAU;
			const dOut = Math.asin(Math.min(0.9, sw / rimIn)), dIn = Math.asin(Math.min(0.9, sw / (hub + 1.5)));
			const hole = new THREE.Path();
			hole.absarc(0, 0, rimIn, a0 + dOut, a1 - dOut, false);
			hole.absarc(0, 0, hub + 1.5, a1 - dIn, a0 + dIn, true);
			hole.closePath();
			shape.holes.push(hole);
		}
	}
	const axle = new THREE.Path(); axle.absarc(0, 0, 0.9, 0, TAU, true); shape.holes.push(axle);
	const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 10 });
	geo.translate(0, 0, -thick / 2);
	geo.computeBoundingSphere();
	gearGeoCache.set(key, geo);
	return geo;
}

/* ------------------------------------------------------------------ */
/*  Clase principal                                                    */
/* ------------------------------------------------------------------ */
export class Mechanism {
	constructor() {
		this.root = new THREE.Group();            // escala mm → m * escala de exhibición
		this.root.name = 'mechanism-root';
		this.content = new THREE.Group();
		this.content.scale.setScalar(0.001);
		this.root.add(this.content);
		this.box = new THREE.Group();
		this.core = new THREE.Group();
		this.content.add(this.box, this.core);
		this.gearMeshes = [];
		this.arbors = {};
		this.layered = [];   // objetos con z base para el despiece
		this.explode = 0; this.explodeTarget = 0;
		this.xray = false;
		this.caseState = 'closed'; // closed | open | extracted
		this.doorOpen = 0; this.extract = 0;
		this.coreFree = false;   // el núcleo está en la mano del usuario / suelto
		this.highlighted = null;
		this._target = new THREE.Vector3(); this._ident = new THREE.Quaternion();

		this.mat = {
			bronze: new THREE.MeshStandardMaterial({ color: 0xb48a4e, metalness: 0.9, roughness: 0.34 }),
			bronzeDark: new THREE.MeshStandardMaterial({ color: 0x8a6634, metalness: 0.85, roughness: 0.45 }),
			lunar: new THREE.MeshStandardMaterial({ color: 0xc9a25c, metalness: 0.92, roughness: 0.3 }),
			saros: new THREE.MeshStandardMaterial({ color: 0xb87a4b, metalness: 0.9, roughness: 0.36 }),
			metonic: new THREE.MeshStandardMaterial({ color: 0xc4a06a, metalness: 0.9, roughness: 0.33 }),
			steel: new THREE.MeshStandardMaterial({ color: 0x6d5a3c, metalness: 0.8, roughness: 0.5 }),
			wood: new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.75, metalness: 0.05 }),
			gold: new THREE.MeshStandardMaterial({ color: 0xffc94d, metalness: 1, roughness: 0.18, emissive: 0x6a4500, emissiveIntensity: 0.6 }),
			silver: new THREE.MeshStandardMaterial({ color: 0xe8ecf2, metalness: 0.9, roughness: 0.2 }),
			obsidian: new THREE.MeshStandardMaterial({ color: 0x0b0b10, metalness: 0.3, roughness: 0.25 }),
			pointer: new THREE.MeshStandardMaterial({ color: 0x3b2a14, metalness: 0.8, roughness: 0.35 })
		};
		this.buildBox();
		this.buildPlates();
		this.buildGears();
		this.buildFrontPointers();
		this.buildBackPointers();
		this.buildCrank();
	}

	/* ---------- Caja ---------- */
	buildBox() {
		const { w, h, zFront, zBack, wall } = BOX, depth = zFront - zBack;
		const zMid = (zFront + zBack) / 2;
		const mk = (sx, sy, sz, x, y, z) => {
			const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), this.mat.wood);
			m.position.set(x, y, z); this.box.add(m); return m;
		};
		mk(wall, h, depth, -w / 2 + wall / 2, 0, zMid);
		const right = mk(wall, h, depth, w / 2 - wall / 2, 0, zMid);
		right.name = 'box-right';
		mk(w, wall, depth, 0, h / 2 - wall / 2, zMid);
		mk(w, wall, depth, 0, -h / 2 + wall / 2, zMid);
		// Puertas (tapas de bronce con inscripciones), con bisagra
		const doorMat = new THREE.MeshStandardMaterial({ map: this.coverTexture('front'), metalness: 0.75, roughness: 0.5 });
		const doorMatB = new THREE.MeshStandardMaterial({ map: this.coverTexture('back'), metalness: 0.75, roughness: 0.5 });
		const mkDoor = (z, side, mat) => {
			const hinge = new THREE.Group();
			hinge.position.set(side * w / 2, 0, z);
			const door = new THREE.Mesh(new THREE.BoxGeometry(w - 2, h - 2, 2.5), [this.mat.bronzeDark, this.mat.bronzeDark, this.mat.bronzeDark, this.mat.bronzeDark, mat, mat]);
			door.position.set(-side * (w / 2 - 1), 0, 0);
			hinge.add(door); this.box.add(hinge);
			return hinge;
		};
		this.frontDoor = mkDoor(zFront + 1.5, -1, doorMat);
		this.backDoor = mkDoor(zBack - 1.5, 1, doorMatB);
	}

	coverTexture(which) {
		const c = makeCanvas(640, 1060), ctx = c.getContext('2d');
		bronzeBackground(ctx, c.width, c.height, [104, 120, 92]);
		ctx.fillStyle = 'rgba(30,40,25,0.75)'; ctx.font = `30px ${GREEK_FONT}`; ctx.textAlign = 'left';
		const text = which === 'front'
			? ['ΚΑΙ ΤΟ ΜΕΝ ΑΚΡΟΝ', 'ΤΟΥ ΓΝΩΜΟΝΙΟΥ', 'ΦΕΡΕΙ ΣΦΑΙΡΙΟΝ', 'ΧΡΥΣΟΥΝ ΗΛΙΟΥ', 'ΑΚΤΙΣ ΔΕ ΥΠΕΡ', 'ΤΟ ΣΦΑΙΡΙΟΝ', 'ΤΗΣ ΣΕΛΗΝΗΣ', 'ΠΥΡΟΕΙΣ ΦΑΕΘΩΝ', 'ΦΑΙΝΩΝ ΣΤΙΛΒΩΝ', 'ΦΩΣΦΟΡΟΣ', 'ΚΟΣΜΟΣ']
			: ['ΕΝ ΤΗΙ ΕΛΙΚΙ', 'ΜΗΝΕΣ ΣΛΕ', 'ΕΝ ΤΩΙ ΙΘ', 'ΕΤΕΙ', 'ΕΞΕΛΙΓΜΟΣ', 'ΣΑΡΟΣ ΜΗΝΕΣ', 'ΣΚΓ', 'ΕΚΛΕΙΨΙΣ', 'ΗΛΙΟΥ ΣΕΛΗΝΗΣ', 'ΩΡΑΙ'];
		text.forEach((t, i) => { ctx.fillText(t, 50 + (i % 2) * 8, 110 + i * 78); });
		ctx.strokeStyle = 'rgba(30,40,25,0.5)'; ctx.lineWidth = 6; ctx.strokeRect(24, 24, c.width - 48, c.height - 48);
		return toTexture(c);
	}

	/* ---------- Placas y esferas ---------- */
	buildPlates() {
		this.frontTex = toTexture(frontPlateCanvas());
		this.backCanvasTex = toTexture(backPlateCanvas(null));
		const plateMat = (map) => new THREE.MeshStandardMaterial({ map, metalness: 0.55, roughness: 0.5, transparent: true });
		this.mat.frontFace = plateMat(this.frontTex);
		this.mat.backFace = plateMat(this.backCanvasTex);
		this.mat.plateEdge = new THREE.MeshStandardMaterial({ color: 0x8a6634, metalness: 0.85, roughness: 0.45, transparent: true });
		this.mat.plateInner = new THREE.MeshStandardMaterial({ color: 0x9c7440, metalness: 0.85, roughness: 0.45, transparent: true });
		const e = this.mat.plateEdge;
		const front = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, 2), [e, e, e, e, this.mat.frontFace, e]);
		front.position.z = PLATE.front; this.addLayered(front, PLATE.front);
		const back = new THREE.Mesh(new THREE.BoxGeometry(PW - 6, PH - 6, 2), this.mat.plateInner);
		back.position.z = PLATE.back; this.addLayered(back, PLATE.back);
		const backDial = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, 2), [e, e, e, e, e, this.mat.backFace]);
		backDial.position.z = PLATE.backDial; this.addLayered(backDial, PLATE.backDial);
		this.plates = [front, back, backDial];
		// Pilares entre placas
		for (const [x, y] of [[-88, -150], [88, -150], [-88, 150], [88, 150]]) {
			const pillar = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, PLATE.front - PLATE.backDial, 10), this.mat.bronzeDark);
			pillar.rotation.x = Math.PI / 2;
			pillar.position.set(x, y, (PLATE.front + PLATE.backDial) / 2);
			this.core.add(pillar);
			this.pillars = (this.pillars || []).concat(pillar);
		}
		// Anillo egipcio móvil
		const ringGeo = new THREE.RingGeometry(58, 66, 180, 1);
		this.egyptRing = new THREE.Mesh(ringGeo, new THREE.MeshStandardMaterial({ map: toTexture(egyptianRingCanvas()), metalness: 0.6, roughness: 0.45, transparent: true }));
		this.remapRingUV(ringGeo, 66);
		this.egyptRing.position.z = PLATE.front + 1.15;
		this.addLayered(this.egyptRing, PLATE.front + 1.15);
	}

	remapRingUV(geo, R) {
		const pos = geo.attributes.position, uv = geo.attributes.uv;
		for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (2 * R) + 0.5, pos.getY(i) / (2 * R) + 0.5);
		uv.needsUpdate = true;
	}

	setSarosGlyphs(glyphs) {
		const old = this.backCanvasTex;
		this.backCanvasTex = toTexture(backPlateCanvas(glyphs));
		this.mat.backFace.map = this.backCanvasTex;
		this.mat.backFace.needsUpdate = true;
		old.dispose();
	}

	addLayered(obj, z, parent = this.core) { obj.userData.baseZ = z; this.layered.push(obj); parent.add(obj); }

	/* ---------- Engranajes ---------- */
	buildGears() {
		const matFor = (id) => ['c1', 'c2', 'd1', 'd2', 'e2', 'e5', 'k1', 'k2', 'e6', 'e1', 'b3', 'e3'].includes(id) ? this.mat.lunar
			: ['e4', 'f1', 'f2', 'g1', 'g2', 'h1', 'h2', 'i1'].includes(id) ? this.mat.saros
			: ['l1', 'l2', 'm1', 'm2', 'm3', 'n1', 'n2', 'n3', 'o1', 'p1', 'p2', 'q1'].includes(id) ? this.mat.metonic
			: this.mat.bronze;
		// Grupos por eje
		const mkArbor = (name, parent = this.core, pos = P[name]) => {
			const g = new THREE.Group();
			g.position.set(pos[0], pos[1], 0);
			parent.add(g);
			this.arbors[name] = g;
			return g;
		};
		for (const name of ['B', 'C', 'D', 'E', 'EP', 'E6', 'B3', 'F', 'G', 'H', 'I', 'L', 'M', 'N', 'O', 'P', 'Q']) mkArbor(name);
		mkArbor('K1', this.arbors.EP, K1_LOCAL);
		mkArbor('K2', this.arbors.EP, K2_LOCAL);

		// Fases para que los dientes encajen: θ2 = φ + π + π/N2 + (N1/N2)(φ − θ1)
		const phase = {};
		const posOf = (id) => {
			const a = GEARS[id].arbor;
			if (a === 'K1') return K1_LOCAL; if (a === 'K2') return K2_LOCAL;
			return P[a];
		};
		for (const [g1, g2, frame] of MESHES) {
			const p1 = frame ? (GEARS[g1].arbor.startsWith('K') ? posOf(g1) : [0, 0]) : posOf(g1);
			const p2 = frame ? (GEARS[g2].arbor.startsWith('K') ? posOf(g2) : [0, 0]) : posOf(g2);
			const phi = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
			const n1 = GEARS[g1].n, n2 = GEARS[g2].n;
			phase[g1] = phase[g1] ?? 0;
			if (phase[g2] === undefined) phase[g2] = phi + Math.PI + Math.PI / n2 + (n1 / n2) * (phi - phase[g1]);
		}
		phase.b1 = 0;

		for (const id of Object.keys(GEARS)) {
			if (id === 'a1') continue;
			const g = GEARS[id];
			const r = RADIUS[id];
			const mesh = new THREE.Mesh(gearGeometry(g.n, r, id === 'b1' || id === 'e3' ? 2 : 1.6), matFor(id));
			mesh.rotation.z = phase[id] || 0;
			mesh.userData = { gearId: id, baseZ: Z[id], info: `${id} · ${g.n} dientes — ${g.info}`, role: g.role, rate: RATES[g.arbor] };
			mesh.position.z = Z[id];
			this.arbors[g.arbor].add(mesh);
			this.layered.push(mesh);
			this.gearMeshes.push(mesh);
		}
		// Ejes (varillas) que atraviesan las capas
		for (const [name, g] of Object.entries(this.arbors)) {
			const zs = g.children.filter((c) => c.userData.gearId).map((c) => c.userData.baseZ);
			if (!zs.length) continue;
			const z0 = Math.min(...zs) - 1.5, z1 = Math.max(...zs) + 1.5;
			const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1, 8), this.mat.steel);
			rod.rotation.x = Math.PI / 2;
			rod.userData = { rodRange: [z0, z1] };
			g.add(rod);
			this.layered.push(rod);
		}
		// Pin de k1 y ranura de k2
		const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 4, 8), this.mat.gold);
		pin.rotation.x = Math.PI / 2; pin.position.set(9.6, 0, Z.k1 - 1.3);
		pin.userData.baseZ = Z.k1 - 1.3;
		this.arbors.K1.add(pin); this.layered.push(pin);
		const slot = new THREE.Mesh(new THREE.BoxGeometry(9, 1.8, 0.6), this.mat.obsidian);
		slot.position.set(8.5, 0, Z.k2 + 0.9); slot.userData.baseZ = Z.k2 + 0.9;
		this.arbors.K2.add(slot); this.layered.push(slot);

		// Sistema planetario frontal (Freeth 2021) — representación esquemática sobre b1
		this.cosmos = new THREE.Group();
		this.arbors.B.add(this.cosmos);
		for (let i = 0; i < 4; i++) {
			const a = i / 4 * TAU + Math.PI / 4;
			const small = new THREE.Mesh(gearGeometry(20 + i * 6, 5 + i * 1.2, 1.2), this.mat.bronze);
			small.position.set(Math.cos(a) * 32, Math.sin(a) * 32, 8 + i * 3);
			small.userData = { gearId: `planet${i}`, baseZ: 8 + i * 3, info: 'Tren planetario (Freeth 2021) · esquemático', role: 'Sistemas epicíclicos montados sobre b1 que mueven los punteros de los planetas.' };
			this.cosmos.add(small); this.layered.push(small); this.gearMeshes.push(small);
			this.planetSmalls = (this.planetSmalls || []).concat(small);
		}
		for (let i = 0; i < 6; i++) {
			const tube = new THREE.Mesh(new THREE.CylinderGeometry(2 + i * 0.9, 2 + i * 0.9, 1, 16, 1, true), this.mat.bronzeDark);
			tube.rotation.x = Math.PI / 2;
			tube.userData = { rodRange: [Z.b1 + 1, PLATE.front + 2 + i * 0.4] };
			this.arbors.B.add(tube); this.layered.push(tube);
		}
		this.phase = phase;
	}

	/* ---------- Punteros frontales ---------- */
	buildFrontPointers() {
		this.front = new THREE.Group();
		this.front.userData.baseZ = PLATE.front + 1.5;
		this.layered.push(this.front);
		this.core.add(this.front);
		const mkPointer = (len, width, z, mat = this.mat.pointer) => {
			const g = new THREE.Group();
			const shape = new THREE.Shape();
			shape.moveTo(-width / 2, -4); shape.lineTo(width / 2, -4); shape.lineTo(width * 0.2, len); shape.lineTo(-width * 0.2, len); shape.closePath();
			const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.6, bevelEnabled: false }), mat);
			m.position.z = z;
			g.add(m);
			this.front.add(g);
			return g;
		};
		this.ptr = {};
		this.ptr.date = mkPointer(65, 2.2, 0.0);
		for (const [i, p] of PLANETS.entries()) {
			const radius = [20, 25, 35, 40, 45][i];
			const g = mkPointer(radius + 2, 1.4, 0.8 + i * 0.7);
			const bead = new THREE.Mesh(new THREE.SphereGeometry(1.9, 16, 12), new THREE.MeshStandardMaterial({ color: p.color, metalness: 0.4, roughness: 0.25, emissive: p.color, emissiveIntensity: 0.25 }));
			bead.position.set(0, radius, 1.8 + i * 0.7);
			g.add(bead);
			this.ptr[p.id] = g;
		}
		this.ptr.sun = mkPointer(30, 2, 4.8, this.mat.gold);
		const sunBall = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 16), this.mat.gold);
		sunBall.position.set(0, 30, 6.5); this.ptr.sun.add(sunBall);
		this.ptr.node = new THREE.Group();
		const dragon = new THREE.Mesh(new THREE.BoxGeometry(1.2, 100, 0.5), this.mat.steel);
		dragon.position.z = 5.6; this.ptr.node.add(dragon);
		for (const s of [1, -1]) {
			const head = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 3), s > 0 ? this.mat.gold : this.mat.silver);
			head.position.set(0, s * 50, 5.6); head.rotation.z = s > 0 ? 0 : Math.PI; this.ptr.node.add(head);
		}
		this.front.add(this.ptr.node);
		this.ptr.moon = mkPointer(52, 2.4, 7.0, this.mat.silver);
		// Esfera de fases lunar: mitad plata, mitad obsidiana, gira con la elongación
		this.moonBall = new THREE.Group();
		this.moonBall.position.set(0, 13, 10);
		this.moonBall.add(new THREE.Mesh(new THREE.SphereGeometry(4.5, 24, 16, 0, Math.PI), this.mat.silver));
		this.moonBall.add(new THREE.Mesh(new THREE.SphereGeometry(4.5, 24, 16, Math.PI, Math.PI), this.mat.obsidian));
		this.ptr.moon.add(this.moonBall);
		const hub = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 12, 20), this.mat.bronzeDark);
		hub.rotation.x = Math.PI / 2; hub.position.z = 5; this.front.add(hub);
	}

	/* ---------- Punteros traseros ---------- */
	buildBackPointers() {
		this.back = new THREE.Group();
		this.back.userData.baseZ = PLATE.backDial - 1.6;
		this.layered.push(this.back);
		this.core.add(this.back);
		const mkArm = (center, len, mat = this.mat.pointer) => {
			const g = new THREE.Group();
			g.position.set(center[0], center[1], 0);
			const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, len, 0.6), mat);
			arm.position.y = len / 2 - 3;
			g.add(arm);
			const hub = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 2.5, 14), this.mat.bronzeDark);
			hub.rotation.x = Math.PI / 2; g.add(hub);
			this.back.add(g);
			return g;
		};
		this.metonicArm = mkArm(P.N, SPIRAL.rOut + 2);
		this.sarosArm = mkArm(P.G, SPIRAL.rOut + 2);
		const mkFollower = (arm) => {
			const f = new THREE.Mesh(new THREE.SphereGeometry(2, 14, 10), this.mat.gold);
			f.position.z = -1.2; arm.add(f); return f;
		};
		this.metonicFollower = mkFollower(this.metonicArm);
		this.sarosFollower = mkFollower(this.sarosArm);
		this.olympiadArm = mkArm(P.O, 10, this.mat.gold);
		this.callippicArm = mkArm(P.Q, 10);
		this.exeligmosArm = mkArm(P.I, 10);
	}

	/* ---------- Manivela ---------- */
	buildCrank() {
		this.crank = new THREE.Group();
		// a1 corona engrana con el borde de b1; su eje (x) sale por la pared derecha
		const ax = RADIUS.b1 + 2, az = Z.b1 + RADIUS.a1 + 1;
		this.crank.position.set(ax, 0, az);
		this.core.add(this.crank);
		this.crank.userData.baseZ = az;
		this.layered.push(this.crank);
		const crown = new THREE.Mesh(gearGeometry(48, RADIUS.a1, 1.6), this.mat.bronze);
		crown.rotation.y = Math.PI / 2;
		crown.userData = { gearId: 'a1', info: 'a1 · 48 dientes — Corona de la manivela', role: GEARS.a1.role, rate: RATES.A };
		this.crankSpin = new THREE.Group();
		this.crank.add(this.crankSpin);
		this.crankSpin.add(crown);
		this.gearMeshes.push(crown);
		const shaftLen = BOX.w / 2 - ax + 14;
		const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, shaftLen, 10), this.mat.steel);
		shaft.rotation.z = Math.PI / 2; shaft.position.x = shaftLen / 2;
		this.crankSpin.add(shaft);
		const arm = new THREE.Mesh(new THREE.BoxGeometry(3, 34, 5), this.mat.bronzeDark);
		arm.position.set(shaftLen, 15, 0); this.crankSpin.add(arm);
		this.knob = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 18, 14), this.mat.wood);
		this.knob.rotation.z = Math.PI / 2; this.knob.position.set(shaftLen + 9, 30, 0);
		this.knob.name = 'crank-knob';
		this.crankSpin.add(this.knob);
		this.crankAxisLocal = new THREE.Vector3(1, 0, 0);
	}

	/* ---------- Animación ---------- */
	/** Actualiza ejes, punteros y diales con el estado del modelo. */
	update(s, dt) {
		const t = s.t; // años desde la calibración
		for (const [name, g] of Object.entries(this.arbors)) {
			if (name.startsWith('K') || name === 'E6' || name === 'B3') continue;
			if (RATES[name] !== undefined) g.rotation.z = RATES[name] * TAU * t;
		}
		// Pin-y-ranura (en el marco de la plataforma EP)
		const ep = this.arbors.EP.rotation.z, e = this.arbors.E.rotation.z;
		const rel1 = -(e - ep);
		const rel2 = pinSlot(rel1 - SLOT_DIR) + SLOT_DIR;
		this.arbors.K1.rotation.z = rel1;
		this.arbors.K2.rotation.z = rel2;
		const e6rel = -rel2;
		this.arbors.E6.rotation.z = ep + e6rel;
		this.arbors.B3.rotation.z = -this.arbors.E6.rotation.z;
		this.cosmos.children.forEach((c, i) => { c.rotation.z = t * TAU * (3 + i * 2.3); });
		this.crankSpin.rotation.x = RATES.A * TAU * t;

		// Punteros frontales: longitud eclíptica en sentido horario desde arriba
		const rot = (deg) => -deg * DEG;
		this.ptr.date.rotation.z = rot(s.sunMean);
		this.ptr.sun.rotation.z = rot(s.sun);
		this.ptr.moon.rotation.z = rot(s.moon);
		this.ptr.node.rotation.z = rot(s.node);
		for (const p of PLANETS) this.ptr[p.id].rotation.z = rot(s.planets[p.id]);
		// Nueva (0°): cara de obsidiana al frente · llena (180°): plata · creciente: plata a la derecha
		this.moonBall.rotation.y = Math.PI - s.elong * DEG;
		// Anillo egipcio: el día actual queda bajo el puntero del Sol medio
		const eg = egyptianDate(s.jd);
		const frac = s.jd + 0.5 - Math.floor(s.jd + 0.5);
		this.egyptRing.rotation.z = rot(s.sunMean - (eg.dayOfYear + frac) / 365 * 360);

		// Punteros traseros (vistos desde atrás giran en sentido horario)
		const spiral = (arm, follower, months, perTurn, turns) => {
			const phi = months / perTurn * TAU;
			arm.rotation.z = phi;
			const within = ((months % (perTurn * turns)) + perTurn * turns) % (perTurn * turns);
			const pitch = (SPIRAL.rOut - SPIRAL.rIn) / turns;
			follower.position.y = SPIRAL.rIn + pitch * (0.5 + within / perTurn);
		};
		spiral(this.metonicArm, this.metonicFollower, s.metonicMonths, 47, 5);
		spiral(this.sarosArm, this.sarosFollower, s.sarosMonths, 223 / 4, 4);
		this.olympiadArm.rotation.z = -(s.olympiadYears / 4) * TAU;
		this.callippicArm.rotation.z = (s.callippicYears / 76) * TAU;
		this.exeligmosArm.rotation.z = s.exeligmos * TAU;

		this.animateCase(dt);
	}

	animateCase(dt) {
		const k = 1 - Math.exp(-dt * 3.2);
		const doorTarget = this.caseState === 'closed' ? 0 : 1;
		this.doorOpen += (doorTarget - this.doorOpen) * k;
		this.frontDoor.rotation.y = -this.doorOpen * 1.95;
		this.backDoor.rotation.y = -this.doorOpen * 1.95;
		if (!this.coreFree && !this.sliding) {
			const extTarget = this.caseState === 'extracted' && this.doorOpen > 0.6 ? 1 : 0;
			this.extract += (extTarget - this.extract) * k;
			const kk = Math.min(1, k * 2.5);
			this.core.position.lerp(this._target.set(0, 0, this.extract * EXTRACT_Z), kk);
			this.core.quaternion.slerp(this._ident, kk);
		}
		this.explode += (this.explodeTarget - this.explode) * k;
		const f = 1 + this.explode * 3.2;
		for (const o of this.layered) {
			if (o.userData.rodRange) {
				const [z0, z1] = o.userData.rodRange;
				o.scale.y = Math.max(0.01, (z1 - z0) * f);
				o.position.z = (z0 + z1) / 2 * f;
			} else if (o.userData.baseZ !== undefined) o.position.z = o.userData.baseZ * f;
		}
		for (const p of this.pillars) { p.scale.y = f; p.position.z = (PLATE.front + PLATE.backDial) / 2 * f; }
		const opacity = this.xray ? 0.16 : 1 - this.explode * 0.75;
		for (const m of [this.mat.frontFace, this.mat.backFace, this.mat.plateEdge, this.mat.plateInner, this.egyptRing.material]) {
			m.opacity = opacity;
			m.depthWrite = opacity > 0.95;
		}
	}

	/** Ciclo de la caja: cerrada → abierta → extraída → (guardar) cerrada. */
	cycleCase() {
		if (this.caseState === 'closed') this.caseState = 'open';
		else if (this.caseState === 'open') this.caseState = 'extracted';
		else { this.caseState = 'closed'; this.coreFree = false; this.explodeTarget = 0; }
		return this.caseState;
	}
	caseLabel() { return { closed: 'Abrir caja', open: 'Sacar mecanismo', extracted: 'Guardar en caja' }[this.caseState]; }

	/** Al arrastrar el núcleo dentro de la caja sólo puede deslizarse hacia fuera (eje z de la caja). */
	slideTo(zMm) {
		this.sliding = true;
		const z = Math.max(0, Math.min(EXTRACT_Z, zMm));
		this.extract = z / EXTRACT_Z;
		this.core.position.set(0, 0, z);
		return this.extract;
	}
	endSlide() {
		this.sliding = false;
		this.caseState = this.extract > 0.55 ? 'extracted' : 'open';
	}

	highlight(mesh) {
		if (this.highlighted === mesh) return;
		if (this.highlighted) { this.highlighted.material.dispose(); this.highlighted.material = this.highlighted.userData.origMat; }
		this.highlighted = mesh;
		if (mesh) {
			mesh.userData.origMat = mesh.material;
			const m = mesh.material.clone();
			m.emissive = new THREE.Color(0xffb640); m.emissiveIntensity = 0.55;
			mesh.material = m;
		}
	}
}

export { EXTRACT_Z, BOX };
