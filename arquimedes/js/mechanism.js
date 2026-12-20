/**
 * mechanism.js — Reconstrucción 3D íntegra del Mecanismo de Anticitera (Edición Arquímedes).
 *
 * Mejoras clave frente a simuladores convencionales:
 *   1. Cinco trenes epicíclicos planetarios reales (Freeth et al., UCL 2021) sobre la cara frontal:
 *      ruedas portadoras, epiciclos dentados, pasadores dorados y agujas ranuradas que reproducen
 *      geométricamente las retrogradaciones de Mercurio, Venus, Marte, Júpiter y Saturno sin trucos.
 *   2. Diferencial lunar de Hiparco (pin-and-slot k1/k2 sobre plataforma apsidal e3 de 223 dientes)
 *      con puentes estructurales, árboles con chavetas y esfera lunar bicolor plata/obsidiana.
 *   3. Caja relicario de cedro y bronce con herrajes, raíles de extracción de latón y puertas batientes
 *      interactivas (tanto con manos/mandos en Quest como con ratón/táctil en escritorio).
 *   4. Conmutador en tiempo real entre "Forja de Arquímedes (c. 150 a.C.)" y "Pátina del Naufragio",
 *      más iluminador selectivo de trenes cinemáticos y puntos de anclaje para hilos de luz al cielo.
 */

import * as THREE from 'three';
import {
	GEARS, MESHES, RATES, TRAINS, EVIDENCE_TIERS, ZODIAC, EGYPTIAN_MONTHS, METONIC_MONTHS, PLANETS,
	TAU, DEG, pinSlot, egyptianDate
} from './cosmos.js?v=20261220b';
import { FRAGMENTS, getFragmentForGear } from './epigraphy.js?v=20261220b';
import { isEn, pick, t } from './i18n.js?v=20261220b';

/* ------------------------------------------------------------------ */
/*  Coordenadas exactas de árboles (mm, origen en eje principal B)     */
/* ------------------------------------------------------------------ */
const polar = (p, d, aDeg) => [p[0] + d * Math.cos(aDeg * DEG), p[1] + d * Math.sin(aDeg * DEG)];
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
function intersect(p, rp, q, rq, side = 1) {
	const d = dist(p, q);
	const a = (rp * rp - rq * rq + d * d) / (2 * d);
	const h = Math.sqrt(Math.max(0, rp * rp - a * a));
	const ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d;
	return [p[0] + a * ux - side * h * uy, p[1] + a * uy + side * h * ux];
}
const half = (g1, g2, m) => ((GEARS[g1].n + GEARS[g2].n) * m) / 2;

const P = {};
P.B = [0, 0];
P.C = polar(P.B, half('b2', 'c1', 0.5), -30);
P.L = polar(P.B, half('b2', 'l1', 0.5), 110);
P.D = polar(P.C, half('c2', 'd1', 0.5), -80);
P.E = polar(P.D, half('d2', 'e2', 0.5), 160);
P.M = polar(P.L, half('l2', 'm1', 0.5), 60);
P.N = [0, 78];
P.G = [0, -78];
P.F = intersect(P.E, half('e4', 'f1', 0.5), P.G, half('f2', 'g1', 0.5), -1);
P.O = polar(P.N, half('n2', 'o1', 0.4), -55);
P.P = polar(P.N, half('n3', 'p1', 0.45), -150);
P.Q = polar(P.P, half('p2', 'q1', 0.45), -60);
P.H = polar(P.G, half('g2', 'h1', 0.45), -30);
P.I = polar(P.H, half('h2', 'i1', 0.45), -170);
P.A = [0, 0];
P.B3 = P.B; P.EP = P.E; P.E6 = P.E;

const K1_LOCAL = [0, -half('e5', 'k1', 0.5)];
const K2_LOCAL = [1.1, K1_LOCAL[1]];
const SLOT_DIR = 0;

/** Alturas Z (mm) de cada rueda y placa. +Z apunta al observador frontal. */
const Z = {
	b1: 3.5, b2: 0, c1: 0, l1: 0, c2: -3, d1: -3, d2: -6, e2: -6, e3: -9, m3: -9,
	e5: -12, k1: -12, k2: -14.6, e6: -14.6, e1: -17.2, b3: -17.2, l2: -20, m1: -20,
	e4: -23, f1: -23, m2: -25.6, n1: -25.6, f2: -25.6, g1: -25.6,
	n2: -34, o1: -34, n3: -37, p1: -37, p2: -40, q1: -40, g2: -34, h1: -34, h2: -37, i1: -37
};
const PLATE = { front: 32, back: -29.5, backDial: -44 };
export const BOX = { w: 202, h: 328, zFront: 50, zBack: -55, wall: 7 };
const SPIRAL = { rIn: 38, rOut: 68 };
export const EXTRACT_Z = 188;

function arborPos(id) {
	return P[GEARS[id].arbor] || P.E;
}
const RADIUS = {};
for (const [g1, g2, frame] of MESHES) {
	const d = frame === 'EP' ? dist([0, 0], g1 === 'e5' ? K1_LOCAL : K2_LOCAL) : dist(arborPos(g1), arborPos(g2));
	const m = (2 * d) / (GEARS[g1].n + GEARS[g2].n);
	RADIUS[g1] = RADIUS[g1] || (GEARS[g1].n * m) / 2;
	RADIUS[g2] = RADIUS[g2] || (GEARS[g2].n * m) / 2;
}
RADIUS.b1 = (223 * 0.5) / 2;
RADIUS.a1 = (48 * 0.5) / 2;

/* ------------------------------------------------------------------ */
/*  Texturas procedurales de alta resolución (bronce torneado y cedro) */
/* ------------------------------------------------------------------ */
const GREEK_SERIF = '"Noto Serif", "Playfair Display", Georgia, serif';
const makeCanvas = (w, h) => {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	return c;
};
const toTexture = (canvas, aniso = 8) => {
	const t = new THREE.CanvasTexture(canvas);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = aniso;
	return t;
};

/** Mapa de rugosidad/microrrelieve concéntrico de bronce torneado al torno helenístico. */
function latheBumpTexture() {
	const S = 512, c = makeCanvas(S, S), ctx = c.getContext('2d');
	ctx.fillStyle = '#808080';
	ctx.fillRect(0, 0, S, S);
	const cx = S / 2;
	for (let r = 4; r < cx; r += 1.5) {
		const v = 120 + Math.sin(r * 0.9) * 18 + (Math.random() - 0.5) * 24;
		ctx.strokeStyle = `rgba(${v | 0},${v | 0},${v | 0},0.45)`;
		ctx.lineWidth = 1.2;
		ctx.beginPath();
		ctx.arc(cx, cx, r, 0, TAU);
		ctx.stroke();
	}
	const t = new THREE.CanvasTexture(c);
	t.anisotropy = 4;
	return t;
}

function brushedBronzePlate(ctx, w, h, base = [166, 126, 68], verdigris = false) {
	ctx.fillStyle = `rgb(${base.join(',')})`;
	ctx.fillRect(0, 0, w, h);
	const img = ctx.getImageData(0, 0, w, h), d = img.data;
	let seed = 1337;
	const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
	for (let i = 0; i < d.length; i += 4) {
		const n = (rnd() - 0.5) * (verdigris ? 34 : 16);
		d[i] = Math.max(0, Math.min(255, d[i] + n));
		d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n * (verdigris ? 1.15 : 0.92)));
		d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n * 0.75));
	}
	ctx.putImageData(img, 0, 0);
	if (verdigris) {
		for (let k = 0; k < 45; k++) {
			const x = rnd() * w, y = rnd() * h, rad = 20 + rnd() * 95;
			const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
			g.addColorStop(0, 'rgba(68, 128, 104, 0.34)');
			g.addColorStop(1, 'rgba(68, 128, 104, 0)');
			ctx.fillStyle = g;
			ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
		}
	}
	const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.1, w / 2, h / 2, Math.max(w, h) * 0.72);
	vig.addColorStop(0, 'rgba(255, 236, 185, 0.14)');
	vig.addColorStop(1, 'rgba(28, 18, 6, 0.42)');
	ctx.fillStyle = vig;
	ctx.fillRect(0, 0, w, h);
}

function cedarWoodTexture() {
	const c = makeCanvas(512, 512), ctx = c.getContext('2d');
	ctx.fillStyle = '#4a2c16';
	ctx.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 220; i++) {
		const y = Math.random() * 512;
		const a = 0.05 + Math.random() * 0.12;
		ctx.strokeStyle = i % 2 ? `rgba(22,10,3,${a})` : `rgba(135,84,42,${a})`;
		ctx.lineWidth = 1 + Math.random() * 2.8;
		ctx.beginPath();
		for (let x = 0; x <= 512; x += 14) {
			ctx.lineTo(x, y + Math.sin(x * 0.018 + i) * 3.5 + Math.cos(x * 0.005 * (i % 7 + 1)) * 5);
		}
		ctx.stroke();
	}
	const t = toTexture(c);
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	return t;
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

const MM = 6.8;
const PW = 190, PH = 316;

function frontPlateCanvas(verdigris = false) {
	const c = makeCanvas(Math.round(PW * MM), Math.round(PH * MM)), ctx = c.getContext('2d');
	brushedBronzePlate(ctx, c.width, c.height, verdigris ? [110, 118, 96] : [168, 128, 70], verdigris);
	const cx = c.width / 2, cy = c.height / 2;
	const P2 = (r, phi) => [cx + r * MM * Math.sin(phi), cy - r * MM * Math.cos(phi)];
	const ink = verdigris ? 'rgba(24,30,22,0.9)' : 'rgba(38,22,6,0.9)';
	ctx.strokeStyle = ink;
	ctx.fillStyle = ink;

	// Anillo Zodiacal graduado al grado (48–57.5 mm)
	for (const r of [48, 57.5]) {
		ctx.lineWidth = 3.2;
		ctx.beginPath();
		ctx.arc(cx, cy, r * MM, 0, TAU);
		ctx.stroke();
	}
	for (let d = 0; d < 360; d++) {
		const phi = d * DEG;
		const len = d % 30 === 0 ? 9.5 : d % 5 === 0 ? 3.5 : 1.7;
		const [x1, y1] = P2(57.5, phi), [x2, y2] = P2(57.5 - len, phi);
		ctx.lineWidth = d % 30 === 0 ? 3.2 : d % 5 === 0 ? 1.8 : 1.0;
		ctx.beginPath();
		ctx.moveTo(x1, y1);
		ctx.lineTo(x2, y2);
		ctx.stroke();
	}
	ctx.font = `700 ${3.15 * MM}px ${GREEK_SERIF}`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ZODIAC.forEach((z, i) => drawArcText(ctx, z.gr, cx, cy, 51.6 * MM, (i * 30 + 15) * DEG));

	// Índices alfabéticos del Parapegma
	const PARA = [[48, 'Α'], [62, 'Β'], [92, 'Γ'], [122, 'Δ'], [172, 'Ε'], [222, 'Ζ'], [0, 'Η'], [90, 'Θ'], [180, 'Ι'], [270, 'Κ']];
	ctx.fillStyle = verdigris ? 'rgba(180,220,190,0.9)' : 'rgba(128,28,16,0.95)';
	ctx.font = `700 ${2.5 * MM}px ${GREEK_SERIF}`;
	for (const [lon, ch] of PARA) {
		const [x, y] = P2(55.4, lon * DEG);
		ctx.fillText(ch, x, y);
	}

	// Órbitas concéntricas del Cosmos (Freeth 2021)
	const rings = [
		['ΣΤΙΛΒΩΝ', 20.5], ['ΦΩΣΦΟΡΟΣ', 25.5], ['ΗΛΙΟΣ', 30.5],
		['ΠΥΡΟΕΙΣ', 35.5], ['ΦΑΕΘΩΝ', 40.5], ['ΦΑΙΝΩΝ', 45.2]
	];
	ctx.font = `600 ${1.85 * MM}px ${GREEK_SERIF}`;
	for (const [name, r] of rings) {
		ctx.lineWidth = 1.3;
		ctx.strokeStyle = verdigris ? 'rgba(30,40,30,0.45)' : 'rgba(48,28,8,0.42)';
		ctx.beginPath();
		ctx.arc(cx, cy, r * MM, 0, TAU);
		ctx.stroke();
		ctx.fillStyle = ink;
		ctx.fillText(name, cx, cy - (r - 1.5) * MM);
	}

	// Tablas superior e inferior del Parapegma con filete doble helenístico
	const lines = [
		'Α · ΠΛΕΙΑΣ ΕΠΙΤΕΛΛΕΙ ΕΩΙΑ',
		'Β · ΥΑΔΕΣ ΕΠΙΤΕΛΛΟΥΣΙΝ ΕΩΙΑΙ',
		'Γ · ΩΡΙΩΝ ΕΠΙΤΕΛΛΕΙ ΕΩΙΟΣ',
		'Δ · ΚΥΩΝ ΕΠΙΤΕΛΛΕΙ ΕΩΙΟΣ',
		'Ε · ΑΡΚΤΟΥΡΟΣ ΕΠΙΤΕΛΛΕΙ ΕΩΙΟΣ',
		'Ζ · ΠΛΕΙΑΣ ΔΥΝΕΙ ΕΩΙΑ',
		'Η · ΙΣΗΜΕΡΙΑ ΕΑΡΙΝΗ',
		'Θ · ΤΡΟΠΑΙ ΘΕΡΙΝΑΙ',
		'Ι · ΙΣΗΜΕΡΙΑ ΜΕΤΟΠΩΡΙΝΗ',
		'Κ · ΤΡΟΠΑΙ ΧΕΙΜΕΡΙΝΑΙ'
	];
	ctx.fillStyle = ink;
	ctx.textAlign = 'left';
	ctx.font = `600 ${3.05 * MM}px ${GREEK_SERIF}`;
	for (const [top, from] of [[cy - 147 * MM, 0], [cy + 83 * MM, 5]]) {
		ctx.strokeStyle = ink;
		ctx.lineWidth = 2.8;
		ctx.strokeRect(cx - 86 * MM, top - 4 * MM, 172 * MM, 63 * MM);
		ctx.lineWidth = 1.1;
		ctx.strokeRect(cx - 84 * MM, top - 2 * MM, 168 * MM, 59 * MM);
		for (let i = 0; i < 5; i++) {
			ctx.fillText(lines[from + i], cx - 80 * MM, top + (5.5 + i * 11.4) * MM);
		}
	}

	// Remaches esquineros grabados
	for (const [rx, ry] of [[-88, -152], [88, -152], [-88, 152], [88, 152]]) {
		ctx.beginPath();
		ctx.arc(cx + rx * MM, cy + ry * MM, 3.2 * MM, 0, TAU);
		ctx.fillStyle = verdigris ? '#485c50' : '#6e4c20';
		ctx.fill();
		ctx.stroke();
	}
	return c;
}

function egyptianRingCanvas(verdigris = false) {
	const S = 1024, c = makeCanvas(S, S), ctx = c.getContext('2d');
	const cx = S / 2, k = S / 2 / 66.5;
	ctx.fillStyle = verdigris ? 'rgb(118,128,104)' : 'rgb(184,142,78)';
	ctx.beginPath();
	ctx.arc(cx, cx, 66.5 * k, 0, TAU);
	ctx.arc(cx, cx, 58 * k, 0, TAU, true);
	ctx.fill();
	ctx.strokeStyle = 'rgba(35,22,6,0.92)';
	ctx.fillStyle = 'rgba(35,22,6,0.95)';
	for (let d = 0; d < 365; d++) {
		const phi = (d / 365) * TAU;
		const major = d % 30 === 0 || d === 360;
		const r1 = 66.5 * k, r2 = (major ? 60.8 : 64.4) * k;
		ctx.lineWidth = major ? 2.6 : 1.0;
		ctx.beginPath();
		ctx.moveTo(cx + r1 * Math.sin(phi), cx - r1 * Math.cos(phi));
		ctx.lineTo(cx + r2 * Math.sin(phi), cx - r2 * Math.cos(phi));
		ctx.stroke();
	}
	ctx.font = `700 ${2.35 * k}px ${GREEK_SERIF}`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	EGYPTIAN_MONTHS.forEach((m, i) =>
		drawArcText(ctx, m, cx, cx, 60.5 * k, (((i * 30 + (i === 12 ? 2.5 : 15)) / 365) * TAU), 0.86)
	);
	return c;
}

function backPlateCanvas(glyphs, verdigris = false) {
	const c = makeCanvas(Math.round(PW * MM), Math.round(PH * MM)), ctx = c.getContext('2d');
	brushedBronzePlate(ctx, c.width, c.height, verdigris ? [104, 114, 92] : [156, 116, 62], verdigris);
	const toPx = (x, y) => [(PW / 2 - x) * MM, (PH / 2 - y) * MM];
	const ink = verdigris ? 'rgba(22,28,20,0.9)' : 'rgba(34,20,6,0.9)';

	const drawSpiral = (center, turns, cells, labelFn) => {
		const [cx, cy] = toPx(center[0], center[1]);
		const pitch = (SPIRAL.rOut - SPIRAL.rIn) / turns;
		const perTurn = cells / turns;
		const rc = (phi) => SPIRAL.rIn + pitch * (0.5 + phi / TAU);
		ctx.strokeStyle = ink;
		ctx.lineWidth = 2.4;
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
			const phi = (i / perTurn) * TAU;
			const r1 = (rc(phi) - pitch / 2) * MM, r2 = (rc(phi) + pitch / 2) * MM;
			ctx.beginPath();
			ctx.moveTo(cx + r1 * Math.sin(phi), cy - r1 * Math.cos(phi));
			ctx.lineTo(cx + r2 * Math.sin(phi), cy - r2 * Math.cos(phi));
			ctx.stroke();
			if (i < cells && labelFn) {
				const mid = ((i + 0.5) / perTurn) * TAU, r = rc(mid) * MM;
				labelFn(i, cx + r * Math.sin(mid), cy - r * Math.cos(mid), mid);
			}
		}
	};

	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.font = `700 ${1.28 * MM}px ${GREEK_SERIF}`;
	drawSpiral(P.N, 5, 235, (i, x, y, mid) => {
		const mAbbr = METONIC_MONTHS[Math.floor((i % (235 / 19)) * (12 / (235 / 19))) % 12].gr.slice(0, 3);
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(mid);
		ctx.fillStyle = ink;
		ctx.fillText(mAbbr, 0, 0);
		ctx.restore();
	});

	ctx.font = `700 ${2.35 * MM}px ${GREEK_SERIF}`;
	drawSpiral(P.G, 4, 223, (i, x, y, mid) => {
		const g = glyphs && glyphs[i];
		if (!g || (!g.solar && !g.lunar)) return;
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(mid);
		ctx.fillStyle = g.solar ? 'rgba(138, 28, 8, 0.96)' : 'rgba(24, 34, 88, 0.96)';
		const sym = g.solar && g.lunar ? 'ΣΗ' : g.solar ? 'Η' : 'Σ';
		ctx.fillText(`${sym}·ωρ`, 0, 0);
		ctx.restore();
	});

	const subDial = (center, r, labels, title) => {
		const [cx, cy] = toPx(center[0], center[1]);
		ctx.strokeStyle = ink;
		ctx.lineWidth = 2.1;
		ctx.beginPath(); ctx.arc(cx, cy, r * MM, 0, TAU); ctx.stroke();
		ctx.beginPath(); ctx.arc(cx, cy, r * 0.54 * MM, 0, TAU); ctx.stroke();
		ctx.font = `700 ${1.55 * MM}px ${GREEK_SERIF}`;
		ctx.fillStyle = ink;
		labels.forEach((lab, i) => {
			const a0 = (i / labels.length) * TAU;
			ctx.beginPath();
			ctx.moveTo(cx + r * 0.54 * MM * Math.sin(a0), cy - r * 0.54 * MM * Math.cos(a0));
			ctx.lineTo(cx + r * MM * Math.sin(a0), cy - r * MM * Math.cos(a0));
			ctx.stroke();
			drawArcText(ctx, lab, cx, cy, r * 0.78 * MM, a0 + Math.PI / labels.length, 0.9);
		});
		ctx.font = `700 ${1.55 * MM}px ${GREEK_SERIF}`;
		ctx.fillText(title, cx, cy + (r + 2.4) * MM);
	};

	subDial(P.O, 9.6, ['ΙΣΘΜΙΑ·ΟΛΥΜΠΙΑ', 'ΝΕΜΕΑ·ΝΑΑ', 'ΙΣΘΜΙΑ·ΠΥΘΙΑ', 'ΝΕΜΕΑ·ΑΛΙΕΙΑ'], 'ΟΛΥΜΠΙΑΣ');
	subDial(P.Q, 9.6, ['Α', 'Β', 'Γ', 'Δ'], 'ΚΑΛΛΙΠΠΟΣ');
	subDial(P.I, 9.6, ['0', 'Η', 'ΙϚ'], 'ΕΞΕΛΙΓΜΟΣ');

	ctx.font = `700 ${3.9 * MM}px ${GREEK_SERIF}`;
	ctx.fillStyle = ink;
	const [mx, my] = toPx(0, 150);
	ctx.fillText('ΜΕΤΩΝΟΣ ΕΛΙΞ · ΙΘ ΕΤΗ · ΜΗΝΕΣ ΣΛΕ', mx, my);
	const [sx, sy] = toPx(0, -151);
	ctx.fillText('ΣΑΡΟΣ · ΕΚΛΕΙΨΕΙΣ · ΜΗΝΕΣ ΣΚΓ', sx, sy);
	return c;
}

/* ------------------------------------------------------------------ */
/*  Geometría de ruedas dentadas triangulares helenísticas             */
/* ------------------------------------------------------------------ */
const gearGeoCache = new Map();
function gearGeometry(n, r, thick = 1.7, spoked = true) {
	const key = `${n}|${r.toFixed(3)}|${thick}|${spoked ? 1 : 0}`;
	if (gearGeoCache.has(key)) return gearGeoCache.get(key);
	const m = (2 * r) / n;
	const tip = r + 1.04 * m, root = Math.max(1.2, r - 1.14 * m);
	const shape = new THREE.Shape();
	for (let k = 0; k < n; k++) {
		const a = (k / n) * TAU, b = ((k + 0.5) / n) * TAU;
		const px = tip * Math.cos(a), py = tip * Math.sin(a);
		const rx = root * Math.cos(b), ry = root * Math.sin(b);
		if (k === 0) shape.moveTo(px, py);
		else shape.lineTo(px, py);
		shape.lineTo(rx, ry);
	}
	shape.closePath();

	if (spoked && r > 10.5) {
		const spokes = r > 38 ? 4 : r > 18 ? 4 : 3;
		const rimIn = root - Math.max(1.6, r * 0.085);
		const hub = Math.max(2.3, r * 0.17);
		const sw = Math.max(1.25, r * 0.052);
		for (let s = 0; s < spokes; s++) {
			const a0 = (s / spokes) * TAU, a1 = ((s + 1) / spokes) * TAU;
			const dOut = Math.asin(Math.min(0.88, sw / rimIn));
			const dIn = Math.asin(Math.min(0.88, sw / (hub + 1.5)));
			const hole = new THREE.Path();
			hole.absarc(0, 0, rimIn, a0 + dOut, a1 - dOut, false);
			hole.absarc(0, 0, hub + 1.5, a1 - dIn, a0 + dIn, true);
			hole.closePath();
			shape.holes.push(hole);
		}
	}
	// Árbol cuadrado / circular central como en los fragmentos conservados
	const axle = new THREE.Path();
	axle.absarc(0, 0, Math.min(1.0, root * 0.35), 0, TAU, true);
	shape.holes.push(axle);

	const geo = new THREE.ExtrudeGeometry(shape, {
		depth: thick,
		bevelEnabled: true,
		bevelThickness: 0.14,
		bevelSize: 0.1,
		bevelSegments: 1,
		curveSegments: 8
	});
	geo.translate(0, 0, -thick / 2);
	geo.computeBoundingSphere();
	gearGeoCache.set(key, geo);
	return geo;
}

/** Geometría de aguja ranurada (slotted follower) que abraza el pasador epicíclico. */
function slottedPointerGeometry(slotStart, slotEnd, totalLen, width = 2.6, slotW = 1.25, thick = 0.7) {
	const shape = new THREE.Shape();
	const hw = width / 2;
	shape.moveTo(-hw, -4);
	shape.lineTo(hw, -4);
	shape.lineTo(hw, slotEnd + 2);
	shape.lineTo(width * 0.18, totalLen);
	shape.lineTo(-width * 0.18, totalLen);
	shape.lineTo(-hw, slotEnd + 2);
	shape.closePath();

	if (slotEnd > slotStart + 1.5) {
		const hsw = slotW / 2;
		const hole = new THREE.Path();
		hole.moveTo(-hsw, slotStart);
		hole.lineTo(hsw, slotStart);
		hole.lineTo(hsw, slotEnd);
		hole.lineTo(-hsw, slotEnd);
		hole.closePath();
		shape.holes.push(hole);
	}
	const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
	geo.translate(0, 0, -thick / 2);
	return geo;
}

/* ------------------------------------------------------------------ */
/*  Clase principal del Mecanismo                                      */
/* ------------------------------------------------------------------ */
export class Mechanism {
	constructor() {
		this.root = new THREE.Group();
		this.root.name = 'antikythera-root';
		this.content = new THREE.Group();
		this.content.scale.setScalar(0.001); // mm → metros
		this.root.add(this.content);

		this.box = new THREE.Group();
		this.core = new THREE.Group();
		this.content.add(this.box, this.core);

		this.gearMeshes = [];
		this.arbors = {};
		this.layered = [];
		this.bridges = [];
		this.explode = 0;
		this.explodeTarget = 0;
		this.xray = false;
		this.ctScan = false;
		this.ctScanPhase = 0;
		this.evidenceMode = false;
		this.evidenceRegistry = [];
		this.fragmentMode = false;
		this.activeFragment = 'all';
		this.fragmentRegistry = [];
		this.fragmentOverlays = {};
		this.plateMeshes = [];
		this.finish = 'forged'; // 'forged' | 'shipwreck'
		this.activeTrain = 'all';
		this.caseState = 'closed'; // 'closed' | 'open' | 'extracted'
		this.doorOpen = 0;
		this.extract = 0;
		this.coreFree = false;
		this.sliding = false;
		this.highlighted = null;
		this.lastGlyphs = null;
		this._target = new THREE.Vector3();
		this._ident = new THREE.Quaternion();

		const bump = latheBumpTexture();
		this.mat = {
			solar: new THREE.MeshStandardMaterial({ color: 0xdfb256, metalness: 0.93, roughness: 0.26, bumpMap: bump, bumpScale: 0.08, transparent: true }),
			cosmos: new THREE.MeshStandardMaterial({ color: 0xc99c4e, metalness: 0.91, roughness: 0.30, bumpMap: bump, bumpScale: 0.08, transparent: true }),
			lunar: new THREE.MeshStandardMaterial({ color: 0xd4b475, metalness: 0.92, roughness: 0.28, bumpMap: bump, bumpScale: 0.08, transparent: true }),
			saros: new THREE.MeshStandardMaterial({ color: 0xc27d48, metalness: 0.89, roughness: 0.34, bumpMap: bump, bumpScale: 0.08, transparent: true }),
			metonic: new THREE.MeshStandardMaterial({ color: 0xc7a368, metalness: 0.90, roughness: 0.31, bumpMap: bump, bumpScale: 0.08, transparent: true }),
			olympiad: new THREE.MeshStandardMaterial({ color: 0xb8925a, metalness: 0.90, roughness: 0.32, bumpMap: bump, bumpScale: 0.08, transparent: true }),
			bronzeDark: new THREE.MeshStandardMaterial({ color: 0x7c5829, metalness: 0.86, roughness: 0.42, transparent: true }),
			brassRail: new THREE.MeshStandardMaterial({ color: 0xe2be6f, metalness: 0.95, roughness: 0.22, transparent: true }),
			steel: new THREE.MeshStandardMaterial({ color: 0x6b5a42, metalness: 0.82, roughness: 0.46, transparent: true }),
			wood: new THREE.MeshStandardMaterial({ map: cedarWoodTexture(), roughness: 0.72, metalness: 0.06, transparent: true }),
			gold: new THREE.MeshStandardMaterial({ color: 0xffcf54, metalness: 1.0, roughness: 0.16, emissive: 0x5c3a00, emissiveIntensity: 0.45 }),
			silver: new THREE.MeshStandardMaterial({ color: 0xeef2f8, metalness: 0.94, roughness: 0.18 }),
			obsidian: new THREE.MeshStandardMaterial({ color: 0x0b0c12, metalness: 0.35, roughness: 0.22 }),
			pointer: new THREE.MeshStandardMaterial({ color: 0x453015, metalness: 0.84, roughness: 0.32 })
		};

		// Materiales semánticos para el modo «Evidencia vs. Hipótesis (UCL 2021)»
		this.evidenceMats = {
			preserved: new THREE.MeshStandardMaterial({
				color: 0x2dd498,
				emissive: 0x0b573b,
				emissiveIntensity: 0.34,
				metalness: 0.72,
				roughness: 0.28,
				bumpMap: bump,
				bumpScale: 0.06,
				transparent: true
			}),
			deduced: new THREE.MeshStandardMaterial({
				color: 0xf5b841,
				emissive: 0x613e04,
				emissiveIntensity: 0.32,
				metalness: 0.74,
				roughness: 0.29,
				bumpMap: bump,
				bumpScale: 0.06,
				transparent: true
			}),
			hypothetical: new THREE.MeshStandardMaterial({
				color: 0x47d7ff,
				emissive: 0x0a4866,
				emissiveIntensity: 0.40,
				metalness: 0.44,
				roughness: 0.22,
				transparent: true,
				opacity: 0.88
			})
		};

		this.trainMats = {
			solar: this.mat.solar,
			cosmos: this.mat.cosmos,
			lunar: this.mat.lunar,
			saros: this.mat.saros,
			metonic: this.mat.metonic,
			olympiad: this.mat.olympiad
		};

		// Materiales semánticos para el Mapa Arqueológico 3D (NAM Atenas Inv. X 15087 · Frag. A–G)
		const mkFragMat = (hex, emissive) => new THREE.MeshStandardMaterial({
			color: hex,
			emissive,
			emissiveIntensity: 0.38,
			metalness: 0.72,
			roughness: 0.27,
			bumpMap: bump,
			bumpScale: 0.06,
			transparent: true
		});
		this.fragmentMats = {
			A: mkFragMat(FRAGMENTS.A.color, 0x5c3e06),
			B: mkFragMat(FRAGMENTS.B.color, 0x0a5238),
			C: mkFragMat(FRAGMENTS.C.color, 0x0d4566),
			D: mkFragMat(FRAGMENTS.D.color, 0x6e1a0e),
			EFG: mkFragMat(FRAGMENTS.EFG.color, 0x451975),
			reconstructed: new THREE.MeshStandardMaterial({
				color: 0x466988,
				emissive: 0x0a253d,
				emissiveIntensity: 0.22,
				metalness: 0.35,
				roughness: 0.25,
				transparent: true,
				opacity: 0.22,
				depthWrite: false
			}),
			ghostOther: new THREE.MeshStandardMaterial({
				color: 0x594e3f,
				emissive: 0x16120c,
				emissiveIntensity: 0.14,
				metalness: 0.40,
				roughness: 0.35,
				transparent: true,
				opacity: 0.15,
				depthWrite: false
			})
		};

		this.buildBox();
		this.buildPlates();
		this.buildGears();
		this.buildTrueCosmosEpicycles();
		this.buildFrontPointers();
		this.buildBackPointers();
		this.buildCrank();
		this.buildFragmentPlateOverlays();
		this.buildEpigraphyMarker();
		this.buildCtScannerSlice();
	}

	/* ---------- Caja relicario con raíles de latón y herrajes ---------- */
	buildBox() {
		const { w, h, zFront, zBack, wall } = BOX;
		const depth = zFront - zBack, zMid = (zFront + zBack) / 2;
		const mkWall = (sx, sy, sz, x, y, z) => {
			const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), this.mat.wood);
			m.position.set(x, y, z);
			this.box.add(m);
			return m;
		};
		mkWall(wall, h, depth, -w / 2 + wall / 2, 0, zMid);
		mkWall(wall, h, depth, w / 2 - wall / 2, 0, zMid);
		mkWall(w, wall, depth, 0, h / 2 - wall / 2, zMid);
		mkWall(w, wall, depth, 0, -h / 2 + wall / 2, zMid);

		// Escuadras de bronce en las 8 esquinas de la caja
		for (const sx of [-1, 1]) {
			for (const sy of [-1, 1]) {
				for (const sz of [zFront - 4, zBack + 4]) {
					const corner = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 9), this.mat.bronzeDark);
					corner.position.set(sx * (w / 2 - 6), sy * (h / 2 - 6), sz);
					this.box.add(corner);
				}
			}
		}

		// Raíles telescópicos de latón que se despliegan al extraer el chasis
		this.rails = [];
		for (const sy of [-1, 1]) {
			for (const sx of [-1, 1]) {
				const rail = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.2, EXTRACT_Z + 40), this.mat.brassRail);
				rail.position.set(sx * (PW / 2 + 1.5), sy * (PH / 2 - 14), 0);
				rail.visible = false;
				this.box.add(rail);
				this.rails.push(rail);
			}
		}

		// Puertas batientes con inscripciones griegas del manual del usuario antiguo
		this.doorMatFront = new THREE.MeshStandardMaterial({ map: this.coverTexture('front', false), metalness: 0.78, roughness: 0.46, transparent: true });
		this.doorMatBack = new THREE.MeshStandardMaterial({ map: this.coverTexture('back', false), metalness: 0.78, roughness: 0.46, transparent: true });

		const mkDoor = (z, side, faceMat, name) => {
			const hinge = new THREE.Group();
			hinge.position.set((side * w) / 2, 0, z);
			const door = new THREE.Mesh(
				new THREE.BoxGeometry(w - 2, h - 2, 3),
				[this.mat.bronzeDark, this.mat.bronzeDark, this.mat.bronzeDark, this.mat.bronzeDark, faceMat, faceMat]
			);
			door.position.set((-side * (w - 2)) / 2, 0, 0);
			door.name = name;
			door.userData.interact = 'door';
			// Tirador anular de bronce
			const ring = new THREE.Mesh(new THREE.TorusGeometry(8, 1.4, 8, 20), this.mat.gold);
			ring.position.set(-side * (w - 22), 0, z > 0 ? 3 : -3);
			hinge.add(door, ring);
			this.box.add(hinge);
			return { hinge, door };
		};
		const fd = mkDoor(zFront + 1.8, -1, this.doorMatFront, 'door-front');
		const bd = mkDoor(zBack - 1.8, 1, this.doorMatBack, 'door-back');
		this.frontDoor = fd.hinge;
		this.backDoor = bd.hinge;
		this.doorMeshes = [fd.door, bd.door];
	}

	coverTexture(which, verdigris) {
		const c = makeCanvas(640, 1060), ctx = c.getContext('2d');
		brushedBronzePlate(ctx, c.width, c.height, verdigris ? [88, 114, 96] : [126, 94, 52], true);
		ctx.fillStyle = verdigris ? 'rgba(210,235,215,0.78)' : 'rgba(248,222,168,0.82)';
		ctx.font = `600 28px ${GREEK_SERIF}`;
		ctx.textAlign = 'left';
		const text = which === 'front'
			? [
					'ΜΗΧΑΝΙΣΜΟΣ ΚΟΣΜΟΥ',
					'ΚΑΙ ΤΟ ΜΕΝ ΑΚΡΟΝ',
					'ΤΟΥ ΓΝΩΜΟΝΙΟΥ ΦΕΡΕΙ',
					'ΣΦΑΙΡΙΟΝ ΧΡΥΣΟΥΝ ΗΛΙΟΥ',
					'ΣΦΑΙΡΙΟΝ ΣΕΛΗΝΗΣ',
					'ΣΤΙΛΒΩΝ · ΕΡΜΟΥ',
					'ΦΩΣΦΟΡΟΣ · ΑΦΡΟΔΙΤΗΣ',
					'ΠΥΡΟΕΙΣ · ΑΡΕΩΣ',
					'ΦΑΕΘΩΝ · ΔΙΟΣ',
					'ΦΑΙΝΩΝ · ΚΡΟΝΟΥ',
					'ΠΑΡΑΠΗΓΜΑ ΑΣΤΡΩΝ'
			  ]
			: [
					'ΕΝ ΤΗΙ ΑΝΩ ΕΛΙΚΙ',
					'ΜΗΝΕΣ ΣΛΕ · ΕΤΗ ΙΘ',
					'ΟΛΥΜΠΙΑΣ · Δ ΕΤΗ',
					'ΚΑΛΛΙΠΠΟΣ · ΟϚ ΕΤΗ',
					'ΕΝ ΤΗΙ ΚΑΤΩ ΕΛΙΚΙ',
					'ΣΑΡΟΣ · ΜΗΝΕΣ ΣΚΓ',
					'ΕΚΛΕΙΨΕΙΣ ΗΛΙΟΥ (Η)',
					'ΕΚΛΕΙΨΕΙΣ ΣΕΛΗΝΗΣ (Σ)',
					'ΕΞΕΛΙΓΜΟΣ · ΝΔ ΕΤΗ',
					'ΑΡΧΙΜΗΔΟΥΣ ΤΕΧΝΗ'
			  ];
		text.forEach((t, i) => ctx.fillText(t, 48, 112 + i * 78));
		ctx.strokeStyle = verdigris ? 'rgba(180,215,190,0.5)' : 'rgba(242,210,140,0.55)';
		ctx.lineWidth = 6;
		ctx.strokeRect(24, 24, c.width - 48, c.height - 48);
		ctx.lineWidth = 2;
		ctx.strokeRect(34, 34, c.width - 68, c.height - 68);
		return toTexture(c);
	}

	/* ---------- Placas, pilares y puentes estructurales ---------- */
	buildPlates() {
		this.frontTex = toTexture(frontPlateCanvas(false));
		this.backCanvasTex = toTexture(backPlateCanvas(null, false));
		const plateMat = (map) => new THREE.MeshStandardMaterial({ map, metalness: 0.62, roughness: 0.44, transparent: true });
		this.mat.frontFace = plateMat(this.frontTex);
		this.mat.backFace = plateMat(this.backCanvasTex);
		this.mat.plateEdge = new THREE.MeshStandardMaterial({ color: 0x8a6634, metalness: 0.86, roughness: 0.42, transparent: true });
		this.mat.plateInner = new THREE.MeshStandardMaterial({ color: 0x9c7440, metalness: 0.85, roughness: 0.44, transparent: true });

		const e = this.mat.plateEdge;
		const front = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, 2.2), [e, e, e, e, this.mat.frontFace, e]);
		front.position.z = PLATE.front;
		front.userData.plateFace = 'front';
		this.addLayered(front, PLATE.front);

		const midPlate = new THREE.Mesh(new THREE.BoxGeometry(PW - 6, PH - 6, 2.0), this.mat.plateInner);
		midPlate.position.z = PLATE.back;
		this.addLayered(midPlate, PLATE.back);

		const backDial = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, 2.2), [e, e, e, e, e, this.mat.backFace]);
		backDial.position.z = PLATE.backDial;
		backDial.userData.plateFace = 'back';
		this.addLayered(backDial, PLATE.backDial);
		this.plates = [front, midPlate, backDial];

		// 4 columnas esquineras con chavetas
		this.pillars = [];
		for (const [x, y] of [[-88, -150], [88, -150], [-88, 150], [88, 150]]) {
			const pillar = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, PLATE.front - PLATE.backDial, 12), this.mat.bronzeDark);
			pillar.rotation.x = Math.PI / 2;
			pillar.position.set(x, y, (PLATE.front + PLATE.backDial) / 2);
			this.core.add(pillar);
			this.pillars.push(pillar);
			this.tagEvidence(pillar, 'deduced', 'reconstructed');
		}

		// Puentes internos de soporte (conservados en los fragmentos A y B)
		for (const [bx, by, bw, bz] of [[0, 78, 52, -31.5], [0, -78, 52, -31.5], [P.E[0], P.E[1], 44, -18.5]]) {
			const br = new THREE.Mesh(new THREE.BoxGeometry(bw, 7, 1.8), this.mat.bronzeDark);
			br.position.set(bx, by, bz);
			this.addLayered(br, bz);
			this.bridges.push(br);
			this.tagEvidence(br, 'preserved', by > 40 ? 'B' : 'A');
		}

		// Anillo móvil del Calendario Egipcio
		const ringGeo = new THREE.RingGeometry(58, 66.5, 180, 1);
		this.egyptMat = new THREE.MeshStandardMaterial({ map: toTexture(egyptianRingCanvas(false)), metalness: 0.65, roughness: 0.42, transparent: true });
		this.egyptRing = new THREE.Mesh(ringGeo, this.egyptMat);
		this.egyptRing.userData.plateFace = 'front';
		this.remapRingUV(ringGeo, 66.5);
		this.egyptRing.position.z = PLATE.front + 1.25;
		this.addLayered(this.egyptRing, PLATE.front + 1.25);

		this.plateMeshes = [front, this.egyptRing, backDial];
	}

	remapRingUV(geo, R) {
		const pos = geo.attributes.position, uv = geo.attributes.uv;
		for (let i = 0; i < pos.count; i++) {
			uv.setXY(i, pos.getX(i) / (2 * R) + 0.5, pos.getY(i) / (2 * R) + 0.5);
		}
		uv.needsUpdate = true;
	}

	setSarosGlyphs(glyphs) {
		this.lastGlyphs = glyphs;
		const old = this.backCanvasTex;
		this.backCanvasTex = toTexture(backPlateCanvas(glyphs, this.finish === 'shipwreck'));
		this.mat.backFace.map = this.backCanvasTex;
		this.mat.backFace.needsUpdate = true;
		old.dispose();
	}

	setFinish(mode) {
		this.finish = mode === 'shipwreck' ? 'shipwreck' : 'forged';
		const wreck = this.finish === 'shipwreck';
		const palette = wreck
			? { solar: 0x6f8d77, cosmos: 0x5f7d6b, lunar: 0x7a8572, saros: 0x6e6552, metonic: 0x687b68, olympiad: 0x737660 }
			: { solar: 0xdfb256, cosmos: 0xc99c4e, lunar: 0xd4b475, saros: 0xc27d48, metonic: 0xc7a368, olympiad: 0xb8925a };
		for (const [k, hex] of Object.entries(palette)) {
			this.mat[k].color.setHex(hex);
			this.mat[k].roughness = wreck ? 0.62 : 0.29;
			this.mat[k].metalness = wreck ? 0.58 : 0.91;
		}
		const fOld = this.frontTex, eOld = this.egyptMat.map, dF = this.doorMatFront.map, dB = this.doorMatBack.map;
		this.frontTex = toTexture(frontPlateCanvas(wreck));
		this.mat.frontFace.map = this.frontTex;
		this.mat.frontFace.needsUpdate = true;
		this.egyptMat.map = toTexture(egyptianRingCanvas(wreck));
		this.egyptMat.needsUpdate = true;
		this.doorMatFront.map = this.coverTexture('front', wreck);
		this.doorMatBack.map = this.coverTexture('back', wreck);
		this.doorMatFront.needsUpdate = this.doorMatBack.needsUpdate = true;
		fOld.dispose(); eOld.dispose(); dF.dispose(); dB.dispose();
		if (this.lastGlyphs) this.setSarosGlyphs(this.lastGlyphs);
	}

	tagEvidence(mesh, tier, fragId = null) {
		if (!mesh || !this.evidenceMats[tier]) return mesh;
		mesh.userData.evidenceTier = tier;
		mesh.userData.fragmentId = fragId || (tier === 'preserved' ? 'A' : 'reconstructed');
		mesh.userData.normalMat = mesh.material;
		this.evidenceRegistry.push(mesh);
		this.fragmentRegistry.push(mesh);
		return mesh;
	}

	applySemanticMaterials() {
		this.highlight(null);
		for (const mesh of this.evidenceRegistry) {
			if (this.fragmentMode) {
				const fid = mesh.userData.fragmentId || 'reconstructed';
				if (this.activeFragment === 'all') {
					mesh.material = this.fragmentMats[fid] || this.fragmentMats.reconstructed;
				} else if (fid === this.activeFragment) {
					mesh.material = this.fragmentMats[fid];
				} else {
					mesh.material = this.fragmentMats.ghostOther;
				}
			} else if (this.evidenceMode) {
				mesh.material = this.evidenceMats[mesh.userData.evidenceTier];
			} else {
				mesh.material = mesh.userData.normalMat;
			}
		}
		this.syncFragmentOverlays();
	}

	setEvidenceMode(on) {
		const next = !!on;
		if (next) {
			this.fragmentMode = false;
			if (this.activeTrain !== 'all') this.setActiveTrain('all');
		}
		this.evidenceMode = next;
		this.applySemanticMaterials();
	}

	setFragmentMode(on, fragId = 'all') {
		const next = !!on;
		if (next) {
			this.evidenceMode = false;
			if (this.activeTrain !== 'all') this.setActiveTrain('all');
		}
		this.fragmentMode = next;
		this.activeFragment = fragId || 'all';
		this.applySemanticMaterials();
	}

	syncFragmentOverlays() {
		for (const [fid, grp] of Object.entries(this.fragmentOverlays)) {
			if (!this.fragmentMode) {
				grp.visible = false;
				continue;
			}
			const focused = this.activeFragment === 'all' || this.activeFragment === fid;
			grp.visible = true;
			grp.traverse((ch) => {
				if (ch.material && ch.userData.baseOpacity !== undefined) {
					ch.material.opacity = ch.userData.baseOpacity * (focused ? 1.0 : 0.16);
				}
			});
		}
	}

	setActiveTrain(trainId) {
		this.activeTrain = TRAINS[trainId] ? trainId : 'all';
		const filterOn = this.activeTrain !== 'all';
		if (filterOn && (this.evidenceMode || this.fragmentMode)) {
			this.evidenceMode = false;
			this.fragmentMode = false;
			this.applySemanticMaterials();
		}
		for (const [tid, m] of Object.entries(this.trainMats)) {
			const match = !filterOn || tid === this.activeTrain;
			m.opacity = match ? 1.0 : 0.24;
			m.depthWrite = match;
			m.emissive.setHex(filterOn && match ? TRAINS[tid].color : 0x000000);
			m.emissiveIntensity = filterOn && match ? 0.28 : 0.0;
		}
	}

	addLayered(obj, z, parent = this.core) {
		obj.userData.baseZ = z;
		this.layered.push(obj);
		parent.add(obj);
	}

	/* ---------- Trenes clásicos (35 ruedas dentadas) ---------- */
	buildGears() {
		const mkArbor = (name, parent = this.core, pos = P[name]) => {
			const g = new THREE.Group();
			g.position.set(pos[0], pos[1], 0);
			parent.add(g);
			this.arbors[name] = g;
			return g;
		};
		for (const name of ['B', 'C', 'D', 'E', 'EP', 'E6', 'B3', 'F', 'G', 'H', 'I', 'L', 'M', 'N', 'O', 'P', 'Q']) {
			mkArbor(name);
		}
		mkArbor('K1', this.arbors.EP, K1_LOCAL);
		mkArbor('K2', this.arbors.EP, K2_LOCAL);

		const phase = {};
		const posOf = (id) => {
			const a = GEARS[id].arbor;
			if (a === 'K1') return K1_LOCAL;
			if (a === 'K2') return K2_LOCAL;
			return P[a];
		};
		for (const [g1, g2, frame] of MESHES) {
			const p1 = frame ? (GEARS[g1].arbor.startsWith('K') ? posOf(g1) : [0, 0]) : posOf(g1);
			const p2 = frame ? (GEARS[g2].arbor.startsWith('K') ? posOf(g2) : [0, 0]) : posOf(g2);
			const phi = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
			const n1 = GEARS[g1].n, n2 = GEARS[g2].n;
			phase[g1] = phase[g1] ?? 0;
			if (phase[g2] === undefined) {
				phase[g2] = phi + Math.PI + Math.PI / n2 + (n1 / n2) * (phi - phase[g1]);
			}
		}
		phase.b1 = 0;

		for (const [id, g] of Object.entries(GEARS)) {
			if (id === 'a1') continue;
			const r = RADIUS[id];
			const thick = id === 'b1' || id === 'e3' ? 2.2 : 1.65;
			const tier = g.evidence || 'preserved';
			const tierMeta = EVIDENCE_TIERS[tier];
			const fragId = getFragmentForGear(id);
			const fragObj = FRAGMENTS[fragId] || FRAGMENTS.reconstructed;
			const mesh = new THREE.Mesh(gearGeometry(g.n, r, thick), this.trainMats[g.train] || this.mat.solar);
			mesh.rotation.z = phase[id] || 0;
			mesh.userData = {
				gearId: id,
				train: g.train,
				teeth: g.n,
				baseZ: Z[id],
				rate: RATES[g.arbor],
				evidence: tier,
				evidenceHex: tierMeta.hex,
				fragmentId: fragId,
				fragmentHex: fragObj.hex,
				get fragmentBadge() {
					return fragId === 'reconstructed'
						? pick('Restituido', 'Restored')
						: `🏛️ ${fragObj.inv}`;
				},
				get info() { return g.info; },
				get role() { return g.role; },
				get evidenceBadge() { return tierMeta.badge; },
				get sourceNote() { return g.sourceNote; }
			};
			this.tagEvidence(mesh, tier, fragId);
			mesh.position.z = Z[id];
			this.arbors[g.arbor].add(mesh);
			this.layered.push(mesh);
			this.gearMeshes.push(mesh);
		}

		// Ejes y chavetas transversales de bronce
		for (const [arborName, g] of Object.entries(this.arbors)) {
			const zs = g.children.filter((c) => c.userData.gearId).map((c) => c.userData.baseZ);
			if (!zs.length) continue;
			const z0 = Math.min(...zs) - 1.8, z1 = Math.max(...zs) + 1.8;
			const rod = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 1, 10), this.mat.steel);
			rod.rotation.x = Math.PI / 2;
			rod.userData = { rodRange: [z0, z1] };
			const arborTier = ['P', 'Q'].includes(arborName) ? 'hypothetical' : arborName === 'O' ? 'deduced' : 'preserved';
			const arborFrag = ['P', 'Q'].includes(arborName) ? 'reconstructed' : arborName === 'O' ? 'B' : 'A';
			this.tagEvidence(rod, arborTier, arborFrag);
			g.add(rod);
			this.layered.push(rod);
		}

		// Pasador dorado de k1 y bloque ranurado de k2 (anomalía lunar de Hiparco, Frag. A)
		const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 4.4, 10), this.mat.gold);
		pin.rotation.x = Math.PI / 2;
		pin.position.set(9.6, 0, Z.k1 - 1.3);
		pin.userData.baseZ = Z.k1 - 1.3;
		this.tagEvidence(pin, 'preserved', 'A');
		this.arbors.K1.add(pin);
		this.layered.push(pin);

		const slot = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.0, 0.7), this.mat.obsidian);
		slot.position.set(8.5, 0, Z.k2 + 0.9);
		slot.userData.baseZ = Z.k2 + 0.9;
		this.tagEvidence(slot, 'preserved', 'A');
		this.arbors.K2.add(slot);
		this.layered.push(slot);
	}

	/* ---------- Trenes Epicíclicos Reales del Cosmos Frontal (UCL 2021) ---------- */
	buildTrueCosmosEpicycles() {
		this.cosmosGroup = new THREE.Group();
		this.core.add(this.cosmosGroup);

		// Rueda solar fija al bastidor (63 dientes, Frag. D · UCL 2021) en Z = +7.5 mm
		const fixedSun = new THREE.Mesh(gearGeometry(63, 18.5, 1.5, false), this.mat.cosmos);
		fixedSun.position.z = 7.5;
		fixedSun.userData = {
			gearId: 'cosmos_sun63',
			train: 'cosmos',
			teeth: 63,
			baseZ: 7.5,
			evidence: 'preserved',
			evidenceHex: EVIDENCE_TIERS.preserved.hex,
			fragmentId: 'D',
			fragmentHex: FRAGMENTS.D.hex,
			get fragmentBadge() { return `🏛️ ${FRAGMENTS.D.inv}`; },
			get info() {
				return isEn()
					? 'Fixed 63-Tooth Gear (Fragment D · UCL 2021)'
					: 'Rueda fija de 63 dientes (Fragmento D · UCL 2021)';
			},
			get role() {
				return isEn()
					? 'Mounted to the central frame; as b1 rotates, it drives the epicyclic ratios of Venus (289/462 yrs) and Saturn (427/442 yrs).'
					: 'Fija al bastidor central; al girar b1 arrastra los cocientes epicíclicos de Venus (289/462 años) y Saturno (427/442 años).';
			},
			get evidenceBadge() { return EVIDENCE_TIERS.preserved.badge; },
			get sourceNote() {
				return isEn()
					? 'Frag. D · Surviving physical ~63-tooth bronze wheel; matched to the 462-yr Venus inscription by UCL (2021) alongside alternative models (Wright; Freeth & Jones 2012).'
					: 'Frag. D · Rueda física real (~63 dientes) conservada; vinculada a la inscripción de 462 años de Venus por UCL (2021) frente a propuestas alternativas (Wright; Freeth & Jones 2012).';
			}
		};
		this.tagEvidence(fixedSun, 'preserved', 'D');
		this.addLayered(fixedSun, 7.5, this.cosmosGroup);
		this.gearMeshes.push(fixedSun);

		// Placa portadora solar (gira con -sunMean) para los planetas interiores Mercurio y Venus
		this.sunCarrier = new THREE.Group();
		this.cosmosGroup.add(this.sunCarrier);
		this.planetEpicycles = {};

		const R_INF = 25.0; // Radio portador para Mercurio y Venus (mm)
		const R_SUP = 31.0; // Radio portador para Marte, Júpiter y Saturno (mm)

		PLANETS.forEach((p, idx) => {
			const zLayer = 10.5 + idx * 3.6;
			const hypoMeta = EVIDENCE_TIERS.hypothetical;
			const getHypoNote = () => (isEn()
				? 'UCL deductive engineering hypothesis (Scientific Reports, 2021) from front-plate CT period inscriptions · No physical gear survives (cf. Wright 2005).'
				: 'Hipótesis deductiva UCL (Scientific Reports, 2021) a partir de las inscripciones CT frontales · Sin pieza física conservada (cf. Wright 2005).');
			if (p.inner) {
				// Centro del epiciclo en (0, R_INF) del portador solar
				const epiHub = new THREE.Group();
				epiHub.position.set(0, R_INF, 0);
				this.sunCarrier.add(epiHub);

				const pinR = R_INF * p.a;
				const wheelR = Math.max(6.5, pinR + 1.8);
				const wheel = new THREE.Mesh(gearGeometry(p.teeth[1], wheelR, 1.35, false), this.mat.cosmos);
				wheel.position.z = zLayer;
				wheel.userData = {
					gearId: `epi_${p.id}`,
					train: 'cosmos',
					teeth: p.teeth[1],
					baseZ: zLayer,
					evidence: 'hypothetical',
					evidenceHex: hypoMeta.hex,
					get info() {
						return isEn()
							? `${p.en} Epicycle Gear (${p.gr}) · ratio ${p.syn}/${p.yrs}`
							: `Epiciclo de ${p.es} (${p.gr}) · relación ${p.syn}/${p.yrs}`;
					},
					get role() {
						return isEn()
							? `Its golden pin at ${pinR.toFixed(1)} mm radius guides the slotted follower to generate ${p.en}’s stations and retrograde arcs.`
							: `Su pasador dorado a ${pinR.toFixed(1)} mm guía la aguja ranurada reproduciendo las estaciones retrógradas de ${p.es}.`;
					},
					get evidenceBadge() { return hypoMeta.badge; },
					get sourceNote() { return getHypoNote(); }
				};
				this.tagEvidence(wheel, 'hypothetical');
				epiHub.add(wheel);
				this.layered.push(wheel);
				this.gearMeshes.push(wheel);

				// Pasador dorado que entra físicamente en la ranura de la aguja
				const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.2, 10), this.mat.gold);
				pin.rotation.x = Math.PI / 2;
				pin.position.set(0, pinR, zLayer + 1.3);
				pin.userData.baseZ = zLayer + 1.3;
				this.tagEvidence(pin, 'hypothetical');
				const pinHolder = new THREE.Group();
				pinHolder.add(pin);
				epiHub.add(pinHolder);
				this.layered.push(pin);

				// Aguja seguidora ranurada interna pivotada en (0,0)
				const follower = new THREE.Group();
				const slotMin = Math.max(4, R_INF * (1 - p.a) - 2.5);
				const slotMax = R_INF * (1 + p.a) + 2.5;
				const arm = new THREE.Mesh(slottedPointerGeometry(slotMin, slotMax, slotMax + 4, 2.8, 1.65, 0.7), this.mat.bronzeDark);
				arm.position.z = zLayer + 1.8;
				arm.userData.baseZ = zLayer + 1.8;
				this.tagEvidence(arm, 'hypothetical');
				follower.add(arm);
				this.cosmosGroup.add(follower);
				this.layered.push(arm);

				this.planetEpicycles[p.id] = { inner: true, wheel, pinHolder, follower };
			} else {
				// Planeta exterior: anillo deferente gira con -helioDeg y porta epiciclo terrestre de radio R_SUP / a
				const deferent = new THREE.Group();
				this.cosmosGroup.add(deferent);

				const defWheel = new THREE.Mesh(gearGeometry(p.teeth[0], R_SUP, 1.3, true), this.mat.cosmos);
				defWheel.position.z = zLayer;
				defWheel.userData = {
					gearId: `def_${p.id}`,
					train: 'cosmos',
					teeth: p.teeth[0],
					baseZ: zLayer,
					evidence: 'hypothetical',
					evidenceHex: hypoMeta.hex,
					get info() {
						return isEn()
							? `${p.en} Deferent Carrier (${p.gr}) · ${p.syn}/${p.yrs}`
							: `Rueda deferente de ${p.es} (${p.gr}) · ${p.syn}/${p.yrs}`;
					},
					get role() {
						return isEn()
							? `Rotates at ${p.en}’s mean period while carrying the annual epicycle that produces its retrograde loop.`
							: `Gira al periodo medio de ${p.es} portando el epiciclo anual que genera su bucle retrógrado.`;
					},
					get evidenceBadge() { return hypoMeta.badge; },
					get sourceNote() { return getHypoNote(); }
				};
				this.tagEvidence(defWheel, 'hypothetical');
				deferent.add(defWheel);
				this.layered.push(defWheel);
				this.gearMeshes.push(defWheel);

				const epiHub = new THREE.Group();
				epiHub.position.set(0, R_SUP, 0);
				deferent.add(epiHub);

				const pinR = R_SUP / p.a;
				const epiWheel = new THREE.Mesh(gearGeometry(p.teeth[1], Math.max(4.5, pinR + 1.4), 1.2, false), this.mat.solar);
				epiWheel.position.z = zLayer + 1.2;
				epiWheel.userData = {
					gearId: `epi_${p.id}`,
					train: 'cosmos',
					teeth: p.teeth[1],
					baseZ: zLayer + 1.2,
					evidence: 'hypothetical',
					evidenceHex: hypoMeta.hex,
					get info() {
						return isEn()
							? `${p.en} Annual Parallax Epicycle (${p.teeth[1]} teeth)`
							: `Epiciclo paraláctico de ${p.es} (${p.teeth[1]} dientes)`;
					},
					get role() {
						return isEn()
							? `Imparts Earth’s annual parallax (${pinR.toFixed(1)} mm radius) onto ${p.en}’s slotted pointer.`
							: `Introduce la paralaje anual terrestre (radio ${pinR.toFixed(1)} mm) sobre la aguja ranurada de ${p.es}.`;
					},
					get evidenceBadge() { return hypoMeta.badge; },
					get sourceNote() { return getHypoNote(); }
				};
				this.tagEvidence(epiWheel, 'hypothetical');
				epiHub.add(epiWheel);
				this.layered.push(epiWheel);
				this.gearMeshes.push(epiWheel);

				const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.8, 10), this.mat.gold);
				pin.rotation.x = Math.PI / 2;
				pin.position.set(0, pinR, zLayer + 2.0);
				pin.userData.baseZ = zLayer + 2.0;
				this.tagEvidence(pin, 'hypothetical');
				const pinHolder = new THREE.Group();
				pinHolder.add(pin);
				epiHub.add(pinHolder);
				this.layered.push(pin);

				const follower = new THREE.Group();
				const slotMin = Math.max(5, R_SUP - pinR - 2.5);
				const slotMax = R_SUP + pinR + 2.5;
				const arm = new THREE.Mesh(slottedPointerGeometry(slotMin, slotMax, slotMax + 3.5, 2.6, 1.6, 0.65), this.mat.bronzeDark);
				arm.position.z = zLayer + 2.3;
				arm.userData.baseZ = zLayer + 2.3;
				this.tagEvidence(arm, 'hypothetical');
				follower.add(arm);
				this.cosmosGroup.add(follower);
				this.layered.push(arm);

				this.planetEpicycles[p.id] = { inner: false, deferent, epiWheel, pinHolder, follower };
			}
		});

		// Tubos coaxiales concéntricos que atraviesan la placa frontal hacia las agujas exteriores
		for (let i = 0; i < 7; i++) {
			const rTube = 1.9 + i * 0.78;
			const tube = new THREE.Mesh(new THREE.CylinderGeometry(rTube, rTube, 1, 18, 1, true), this.mat.bronzeDark);
			tube.rotation.x = Math.PI / 2;
			tube.userData = { rodRange: [Z.b1 + 1 + i * 2.5, PLATE.front + 2.5 + i * 0.65] };
			this.tagEvidence(tube, 'hypothetical');
			this.cosmosGroup.add(tube);
			this.layered.push(tube);
		}
	}

	/* ---------- Esfera Frontal: Agujas, Gemas y Fase Lunar ---------- */
	buildFrontPointers() {
		this.front = new THREE.Group();
		this.front.userData.baseZ = PLATE.front + 1.8;
		this.layered.push(this.front);
		this.core.add(this.front);
		this.pointerBeads = {};

		const mkPointer = (len, width, z, mat = this.mat.pointer, tier = 'deduced') => {
			const g = new THREE.Group();
			const shape = new THREE.Shape();
			shape.moveTo(-width / 2, -4.5);
			shape.lineTo(width / 2, -4.5);
			shape.lineTo(width * 0.18, len);
			shape.lineTo(-width * 0.18, len);
			shape.closePath();
			const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.65, bevelEnabled: false }), mat);
			m.position.z = z;
			this.tagEvidence(m, tier);
			g.add(m);
			this.front.add(g);
			return g;
		};

		this.ptr = {};
		this.ptr.date = mkPointer(65.5, 2.2, 0.0, this.mat.pointer, 'deduced');

		const planetRadii = [20.5, 25.5, 35.5, 40.5, 45.2];
		PLANETS.forEach((p, i) => {
			const radius = planetRadii[i];
			const g = mkPointer(radius + 2.5, 1.5, 0.8 + i * 0.75, this.mat.pointer, 'hypothetical');
			const bead = new THREE.Mesh(
				new THREE.SphereGeometry(2.15, 20, 14),
				new THREE.MeshStandardMaterial({
					color: p.gemColor,
					metalness: 0.35,
					roughness: 0.18,
					emissive: p.color,
					emissiveIntensity: 0.28
				})
			);
			// Engaste de oro alrededor de la gema planetaria
			const bezel = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.4, 8, 20), this.mat.gold);
			bead.position.set(0, radius, 1.85 + i * 0.75);
			bezel.position.copy(bead.position);
			this.tagEvidence(bead, 'hypothetical');
			this.tagEvidence(bezel, 'hypothetical');
			g.add(bead, bezel);
			this.ptr[p.id] = g;
			this.pointerBeads[p.id] = bead;
		});

		// Sol verdadero con esfera áurea radiante
		this.ptr.sun = mkPointer(30.5, 2.1, 4.9, this.mat.gold, 'deduced');
		const sunBall = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 18), this.mat.gold);
		sunBall.position.set(0, 30.5, 6.6);
		this.tagEvidence(sunBall, 'deduced');
		this.ptr.sun.add(sunBall);
		this.pointerBeads.sun = sunBall;

		// Aguja Draconítica (línea de los nodos lunares, cabeza y cola del dragón)
		this.ptr.node = new THREE.Group();
		const dragon = new THREE.Mesh(new THREE.BoxGeometry(1.25, 102, 0.55), this.mat.steel);
		dragon.position.z = 5.7;
		this.tagEvidence(dragon, 'hypothetical');
		this.ptr.node.add(dragon);
		for (const s of [1, -1]) {
			const head = new THREE.Mesh(new THREE.ConeGeometry(2.2, 5.5, 4), s > 0 ? this.mat.gold : this.mat.silver);
			head.position.set(0, s * 51, 5.7);
			head.rotation.z = s > 0 ? 0 : Math.PI;
			this.tagEvidence(head, 'hypothetical');
			this.ptr.node.add(head);
		}
		this.front.add(this.ptr.node);

		// Aguja de la Luna + esfera diferencial mitad plata / mitad obsidiana (conservada en Frag. C)
		const mkPointerC = (len, width, z, mat) => {
			const g = new THREE.Group();
			const shape = new THREE.Shape();
			shape.moveTo(-width / 2, -4.5);
			shape.lineTo(width / 2, -4.5);
			shape.lineTo(width * 0.18, len);
			shape.lineTo(-width * 0.18, len);
			shape.closePath();
			const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.65, bevelEnabled: false }), mat);
			m.position.z = z;
			this.tagEvidence(m, 'preserved', 'C');
			g.add(m);
			this.front.add(g);
			return g;
		};
		this.ptr.moon = mkPointerC(53, 2.4, 7.2, this.mat.silver);
		this.moonBall = new THREE.Group();
		this.moonBall.position.set(0, 13.5, 10.2);
		const silverHalf = new THREE.Mesh(new THREE.SphereGeometry(4.6, 28, 18, 0, Math.PI), this.mat.silver);
		const darkHalf = new THREE.Mesh(new THREE.SphereGeometry(4.6, 28, 18, Math.PI, Math.PI), this.mat.obsidian);
		this.tagEvidence(silverHalf, 'preserved', 'C');
		this.tagEvidence(darkHalf, 'preserved', 'C');
		this.moonBall.add(silverHalf, darkHalf);
		const moonTip = new THREE.Object3D();
		moonTip.position.set(0, 50, 8.0);
		this.ptr.moon.add(this.moonBall, moonTip);
		this.pointerBeads.moon = moonTip;

		const hub = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 12.5, 24), this.mat.bronzeDark);
		hub.rotation.x = Math.PI / 2;
		hub.position.z = 5.2;
		this.tagEvidence(hub, 'preserved', 'C');
		this.front.add(hub);
	}

	/* ---------- Esfera Trasera: Agujas con cursores deslizantes ---------- */
	buildBackPointers() {
		this.back = new THREE.Group();
		this.back.userData.baseZ = PLATE.backDial - 1.7;
		this.layered.push(this.back);
		this.core.add(this.back);

		const mkArm = (center, len, mat = this.mat.pointer, tier = 'deduced') => {
			const g = new THREE.Group();
			g.position.set(center[0], center[1], 0);
			const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, len, 0.7), mat);
			arm.position.y = len / 2 - 3;
			const hub = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 2.8, 16), this.mat.bronzeDark);
			hub.rotation.x = Math.PI / 2;
			this.tagEvidence(arm, tier);
			this.tagEvidence(hub, tier);
			g.add(arm, hub);
			this.back.add(g);
			return g;
		};
		this.metonicArm = mkArm(P.N, SPIRAL.rOut + 2.5);
		this.sarosArm = mkArm(P.G, SPIRAL.rOut + 2.5);

		const mkFollower = (arm) => {
			const f = new THREE.Mesh(new THREE.SphereGeometry(2.1, 16, 12), this.mat.gold);
			f.position.z = -1.3;
			this.tagEvidence(f, 'deduced');
			arm.add(f);
			return f;
		};
		this.metonicFollower = mkFollower(this.metonicArm);
		this.sarosFollower = mkFollower(this.sarosArm);
		this.olympiadArm = mkArm(P.O, 10, this.mat.gold, 'deduced');
		this.callippicArm = mkArm(P.Q, 10, this.mat.pointer, 'hypothetical');
		this.exeligmosArm = mkArm(P.I, 10, this.mat.pointer, 'preserved');
	}

	/* ---------- Manivela lateral de corona a1 ---------- */
	buildCrank() {
		this.crank = new THREE.Group();
		const ax = RADIUS.b1 + 2.2, az = Z.b1 + RADIUS.a1 + 1.0;
		this.crank.position.set(ax, 0, az);
		this.core.add(this.crank);
		this.crank.userData.baseZ = az;
		this.layered.push(this.crank);

		const crown = new THREE.Mesh(gearGeometry(48, RADIUS.a1, 1.8), this.mat.solar);
		crown.rotation.y = Math.PI / 2;
		crown.userData = {
			gearId: 'a1',
			train: 'solar',
			teeth: 48,
			rate: RATES.A,
			evidence: 'deduced',
			evidenceHex: EVIDENCE_TIERS.deduced.hex,
			get info() { return GEARS.a1.info; },
			get role() { return GEARS.a1.role; },
			get evidenceBadge() { return EVIDENCE_TIERS.deduced.badge; },
			get sourceNote() { return GEARS.a1.sourceNote; }
		};
		this.tagEvidence(crown, 'deduced');
		this.crankSpin = new THREE.Group();
		this.crank.add(this.crankSpin);
		this.crankSpin.add(crown);
		this.gearMeshes.push(crown);

		const shaftLen = BOX.w / 2 - ax + 16;
		const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, shaftLen, 12), this.mat.steel);
		shaft.rotation.z = Math.PI / 2;
		shaft.position.x = shaftLen / 2;
		this.tagEvidence(shaft, 'hypothetical');
		this.crankSpin.add(shaft);

		const arm = new THREE.Mesh(new THREE.BoxGeometry(3.5, 36, 5.5), this.mat.brassRail);
		arm.position.set(shaftLen, 16, 0);
		this.tagEvidence(arm, 'hypothetical');
		this.crankSpin.add(arm);

		this.knob = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 22, 18), this.mat.wood);
		this.knob.rotation.z = Math.PI / 2;
		this.knob.position.set(shaftLen + 11, 32, 0);
		this.knob.name = 'crank-knob';
		this.knob.userData.interact = 'crank';
		this.tagEvidence(this.knob, 'hypothetical');
		// Casquillo dorado del pomo para identificarlo visualmente como interactivo
		const cap = new THREE.Mesh(new THREE.SphereGeometry(4.9, 16, 12), this.mat.gold);
		cap.position.set(shaftLen + 22, 32, 0);
		cap.userData.interact = 'crank';
		this.tagEvidence(cap, 'hypothetical');
		this.crankSpin.add(this.knob, cap);
	}

	/* ---------- Contornos Arqueológicos 3D de Placas Supervivientes (Frag. B, C, E·F·G) ---------- */
	buildFragmentPlateOverlays() {
		const mkSectorOverlay = (rIn, rOut, thetaStart, thetaLen, hex, opacity = 0.34) => {
			const grp = new THREE.Group();
			const fillMat = new THREE.MeshBasicMaterial({
				color: hex,
				side: THREE.DoubleSide,
				transparent: true,
				opacity,
				depthWrite: false
			});
			const sector = new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 48, 1, thetaStart, thetaLen), fillMat);
			sector.userData.baseOpacity = opacity;
			const edgeGeo = new THREE.EdgesGeometry(sector.geometry);
			const edgeMat = new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.92 });
			const outline = new THREE.LineSegments(edgeGeo, edgeMat);
			outline.userData.baseOpacity = 0.92;
			grp.add(sector, outline);
			return grp;
		};

		// 1. Fragmento B (Placa superior trasera: sector derecho de la espiral Metónica + subdial Juegos Panhelénicos)
		const fragB = new THREE.Group();
		fragB.visible = false;
		const bSpiral = mkSectorOverlay(34, 70, 0.15, 2.35, FRAGMENTS.B.color, 0.30);
		bSpiral.position.set(P.N[0], P.N[1], 0);
		const bGames = mkSectorOverlay(0.5, 11.2, 0, TAU, FRAGMENTS.B.color, 0.38);
		bGames.position.set(P.O[0], P.O[1], -0.1);
		fragB.add(bSpiral, bGames);
		this.addLayered(fragB, PLATE.backDial - 1.45);
		this.fragmentOverlays.B = fragB;

		// 2. Fragmento C (Portada frontal: sector Virgo–Libra–Escorpio del Zodiaco + Anillo de Calendario con taladros Glasgow 2024)
		const fragC = new THREE.Group();
		fragC.visible = false;
		const cArc = mkSectorOverlay(47.2, 67.2, -1.55, 1.82, FRAGMENTS.C.color, 0.32);
		fragC.add(cArc);
		// 81 taladros de alineación conservados bajo el anillo del Fragmento C (Woan & Bayley, Glasgow 2024)
		const holePts = [];
		for (let k = 0; k < 42; k++) {
			const a = -1.50 + (k / 41) * 1.72;
			holePts.push(new THREE.Vector3(Math.cos(a) * 62.2, Math.sin(a) * 62.2, 0.25));
		}
		const holeDots = new THREE.Points(
			new THREE.BufferGeometry().setFromPoints(holePts),
			new THREE.PointsMaterial({ color: 0xbff0ff, size: 0.0045, transparent: true, opacity: 0.95 })
		);
		holeDots.userData.baseOpacity = 0.95;
		fragC.add(holeDots);
		this.addLayered(fragC, PLATE.front + 1.55);
		this.fragmentOverlays.C = fragC;

		// 3. Fragmentos E, F y G (Sectores de la espiral del Saros trasera + placa epigráfica frontal 462/442)
		const fragEFG = new THREE.Group();
		fragEFG.visible = false;
		const efSaros = mkSectorOverlay(37, 69, -1.35, 1.95, FRAGMENTS.EFG.color, 0.32);
		efSaros.position.set(P.G[0], P.G[1], PLATE.backDial - 1.45);
		efSaros.userData.baseZ = PLATE.backDial - 1.45;
		this.layered.push(efSaros);

		const gCoverMat = new THREE.MeshBasicMaterial({
			color: FRAGMENTS.EFG.color,
			side: THREE.DoubleSide,
			transparent: true,
			opacity: 0.28,
			depthWrite: false
		});
		const gCover = new THREE.Mesh(new THREE.PlaneGeometry(118, 34), gCoverMat);
		gCover.userData.baseOpacity = 0.28;
		gCover.position.set(-14, 114, PLATE.front + 1.55);
		gCover.userData.baseZ = PLATE.front + 1.55;
		const gCoverEdge = new THREE.LineSegments(
			new THREE.EdgesGeometry(gCover.geometry),
			new THREE.LineBasicMaterial({ color: FRAGMENTS.EFG.color, transparent: true, opacity: 0.9 })
		);
		gCoverEdge.userData.baseOpacity = 0.9;
		gCover.add(gCoverEdge);
		this.layered.push(gCover);

		fragEFG.add(efSaros, gCover);
		this.core.add(fragEFG);
		this.fragmentOverlays.EFG = fragEFG;
	}

	/* ---------- Retícula 3D del Lector Epigráfico sobre las placas ---------- */
	buildEpigraphyMarker() {
		this.epigraphyMarker = new THREE.Group();
		this.epigraphyMarker.visible = false;
		const outer = new THREE.Mesh(
			new THREE.RingGeometry(4.2, 5.6, 32),
			new THREE.MeshBasicMaterial({
				color: 0xffdf7a,
				side: THREE.DoubleSide,
				transparent: true,
				opacity: 0.95,
				depthTest: false,
				depthWrite: false
			})
		);
		const inner = new THREE.Mesh(
			new THREE.RingGeometry(1.5, 2.3, 24),
			new THREE.MeshBasicMaterial({
				color: 0x62eeff,
				side: THREE.DoubleSide,
				transparent: true,
				opacity: 0.92,
				depthTest: false,
				depthWrite: false
			})
		);
		outer.renderOrder = inner.renderOrder = 12;
		this.epigraphyMarker.add(outer, inner);
		this.epigraphyOuter = outer;
		this.epigraphyInner = inner;
		this.epigraphyMarker.userData.baseZ = PLATE.backDial - 1.5;
		this.layered.push(this.epigraphyMarker);
		this.core.add(this.epigraphyMarker);
	}

	setEpigraphyMarker(localPos) {
		if (!localPos) {
			this.epigraphyMarker.visible = false;
			return;
		}
		this.epigraphyMarker.visible = true;
		this.epigraphyMarker.position.x = localPos.x;
		this.epigraphyMarker.position.y = localPos.y;
		this.epigraphyMarker.userData.baseZ = localPos.z;
		const f = 1 + this.explode * 3.5;
		this.epigraphyMarker.position.z = localPos.z * f;
	}

	clearEpigraphyMarker() {
		if (this.epigraphyMarker) this.epigraphyMarker.visible = false;
	}

	/* ---------- Haz Volumétrico 3D de Microtomografía de Rayos X (AMRP 2005) ---------- */
	buildCtScannerSlice() {
		this.ctScannerGroup = new THREE.Group();
		this.ctScannerGroup.visible = false;
		const W = PW + 36, H = PH + 36;
		const sliceMat = new THREE.MeshBasicMaterial({
			color: 0x4ce8ff,
			side: THREE.DoubleSide,
			transparent: true,
			opacity: 0.17,
			blending: THREE.AdditiveBlending,
			depthWrite: false
		});
		const plane = new THREE.Mesh(new THREE.PlaneGeometry(W, H), sliceMat);
		const border = new THREE.LineSegments(
			new THREE.EdgesGeometry(plane.geometry),
			new THREE.LineBasicMaterial({
				color: 0x8cf4ff,
				transparent: true,
				opacity: 0.92,
				blending: THREE.AdditiveBlending
			})
		);
		const crossPts = [
			new THREE.Vector3(-W / 2, 0, 0.1), new THREE.Vector3(W / 2, 0, 0.1),
			new THREE.Vector3(0, -H / 2, 0.1), new THREE.Vector3(0, H / 2, 0.1)
		];
		const cross = new THREE.LineSegments(
			new THREE.BufferGeometry().setFromPoints(crossPts),
			new THREE.LineBasicMaterial({ color: 0xf6d884, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending })
		);
		const ring = new THREE.Mesh(
			new THREE.RingGeometry(74, 77.5, 64),
			new THREE.MeshBasicMaterial({
				color: 0x72f0ff,
				side: THREE.DoubleSide,
				transparent: true,
				opacity: 0.72,
				blending: THREE.AdditiveBlending,
				depthWrite: false
			})
		);
		plane.renderOrder = border.renderOrder = ring.renderOrder = 11;
		this.ctScannerRing = ring;
		this.ctScannerPlane = plane;
		this.ctScannerGroup.add(plane, border, cross, ring);
		this.core.add(this.ctScannerGroup);
	}

	setCtScan(on) {
		this.ctScan = !!on;
		if (this.ctScannerGroup) this.ctScannerGroup.visible = this.ctScan;
	}

	/** Posición mundial de la gema de un puntero frontal (para trazar rayos de luz hacia los astros). */
	getPointerTipWorld(id, out = new THREE.Vector3()) {
		const b = this.pointerBeads[id];
		if (!b) return null;
		return b.getWorldPosition(out);
	}

	/* ---------- Actualización cinemática fotograma a fotograma ---------- */
	update(s, dt) {
		const t = s.t;
		for (const [name, g] of Object.entries(this.arbors)) {
			if (name.startsWith('K') || name === 'E6' || name === 'B3') continue;
			if (RATES[name] !== undefined) g.rotation.z = RATES[name] * TAU * t;
		}

		// Pin-and-slot lunar sobre la plataforma giratoria EP (e3) con excentricidad viva (0,0–2,2 mm)
		const ep = this.arbors.EP.rotation.z, e = this.arbors.E.rotation.z;
		const rel1 = -(e - ep);
		const pinOff = s.pinOffsetMm ?? 1.1;
		this.arbors.K2.position.x = pinOff;
		const rel2 = pinSlot(rel1 - SLOT_DIR, pinOff / 9.6) + SLOT_DIR;
		this.arbors.K1.rotation.z = rel1;
		this.arbors.K2.rotation.z = rel2;
		this.arbors.E6.rotation.z = ep - rel2;
		this.arbors.B3.rotation.z = -this.arbors.E6.rotation.z;
		this.crankSpin.rotation.x = RATES.A * TAU * t;

		const rot = (deg) => -deg * DEG;

		// Actualizar los 5 trenes epicíclicos reales del Cosmos frontal (alineación geométrica exacta)
		this.sunCarrier.rotation.z = rot(s.sunMean);
		for (const p of PLANETS) {
			const epState = s.epicycles[p.id];
			const rig = this.planetEpicycles[p.id];
			if (rig.inner) {
				// En el marco de sunCarrier (que ya está girado -sunMean), el pasador debe apuntar a -(helioDeg - sunMean)
				const relAngle = rot(epState.helioDeg - s.sunMean);
				rig.wheel.rotation.z = relAngle;
				rig.pinHolder.rotation.z = relAngle;
				rig.follower.rotation.z = rot(s.planets[p.id]);
			} else {
				rig.deferent.rotation.z = rot(epState.helioDeg);
				const relAngle = rot(s.sunMean - epState.helioDeg);
				rig.epiWheel.rotation.z = relAngle;
				rig.pinHolder.rotation.z = relAngle;
				rig.follower.rotation.z = rot(s.planets[p.id]);
			}
		}

		// Punteros frontales y esfera de fases lunar
		this.ptr.date.rotation.z = rot(s.sunMean);
		this.ptr.sun.rotation.z = rot(s.sun);
		this.ptr.moon.rotation.z = rot(s.moon);
		this.ptr.node.rotation.z = rot(s.node);
		for (const p of PLANETS) this.ptr[p.id].rotation.z = rot(s.planets[p.id]);
		this.moonBall.rotation.y = Math.PI - s.elong * DEG;

		const eg = egyptianDate(s.jd);
		const frac = s.jd + 0.5 - Math.floor(s.jd + 0.5);
		this.egyptRing.rotation.z = rot(s.sunMean - ((eg.dayOfYear + frac) / 365) * 360);

		// Espirales y subdiales traseros
		const spiral = (arm, follower, months, perTurn, turns) => {
			arm.rotation.z = (months / perTurn) * TAU;
			const total = perTurn * turns;
			const within = ((months % total) + total) % total;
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

	/**
	 * Mantiene el mecanismo extraído centrado sobre el pedestal (para que gire sobre su propio eje
	 * sin desplazarse fuera de encuadre) mientras la caja relicario retrocede hacia atrás en el mundo,
	 * evitando que la caja o sus puertas tapen jamás las espirales traseras al girar 180°.
	 */
	applyExtractPositions(kk = 1) {
		const rotY = this.root.rotation.y;
		const sinY = Math.sin(rotY), cosY = Math.cos(rotY);
		const coreWz = 28 * this.extract;
		this._target.set(-coreWz * sinY, 0, coreWz * cosY);
		if (kk >= 0.999) this.core.position.copy(this._target);
		else this.core.position.lerp(this._target, kk);
		this.core.quaternion.slerp(this._ident, kk);

		const boxWz = -(165 + this.explode * 150) * this.extract;
		this.box.position.set(-boxWz * sinY, 0, boxWz * cosY);
		this.box.rotation.y = -rotY * this.extract;
	}

	animateCase(dt) {
		const k = 1 - Math.exp(-dt * 4.2);
		const doorTarget = this.caseState === 'closed' ? 0 : 1;
		this.doorOpen += (doorTarget - this.doorOpen) * k;
		// En 'open' las puertas abren 148° (fuera de la esfera); al extraer ('extracted') pliegan 262° contra los costados
		const doorAngle = this.doorOpen * (2.58 + 2.00 * this.extract);
		this.frontDoor.rotation.y = -doorAngle;
		this.backDoor.rotation.y = -doorAngle;

		if (!this.coreFree && !this.sliding) {
			const extTarget = this.caseState === 'extracted' && this.doorOpen > 0.55 ? 1 : 0;
			this.extract += (extTarget - this.extract) * k;
			this.applyExtractPositions(Math.min(1, k * 2.4));
		} else if (!this.coreFree && this.sliding) {
			this.applyExtractPositions(1);
		}

		// Mostrar los raíles telescópicos de latón cuando el chasis está alineado con la caja y retraerlos suavemente al rotar
		const turnAlign = Math.max(0, (Math.cos(this.root.rotation.y) - 0.55) / 0.45);
		const showRails = !this.coreFree && this.extract > 0.03 && turnAlign > 0.02;
		for (const r of this.rails) {
			r.visible = showRails;
			r.scale.z = Math.max(0.01, (0.35 + 0.65 * this.extract) * turnAlign);
			r.position.z = (this.extract * EXTRACT_Z) * 0.45 * turnAlign;
		}

		this.explode += (this.explodeTarget - this.explode) * k;
		const f = 1 + this.explode * 3.5;
		for (const o of this.layered) {
			if (o.userData.rodRange) {
				const [z0, z1] = o.userData.rodRange;
				o.scale.y = Math.max(0.01, (z1 - z0) * f);
				o.position.z = ((z0 + z1) / 2) * f;
			} else if (o.userData.baseZ !== undefined) {
				o.position.z = o.userData.baseZ * f;
			}
		}
		for (const p of this.pillars) {
			p.scale.y = f;
			p.position.z = ((PLATE.front + PLATE.backDial) / 2) * f;
		}

		let frontAlpha = 1.0, backAlpha = 1.0, innerAlpha = 1.0;
		if (this.xray) {
			frontAlpha = backAlpha = innerAlpha = 0.12;
		} else if (this.fragmentMode) {
			if (this.activeFragment === 'A' || this.activeFragment === 'D') {
				frontAlpha = backAlpha = innerAlpha = 0.14;
			} else if (this.activeFragment === 'C') {
				frontAlpha = 0.88; backAlpha = 0.24; innerAlpha = 0.16;
			} else if (this.activeFragment === 'B' || this.activeFragment === 'EFG') {
				frontAlpha = 0.22; backAlpha = 0.90; innerAlpha = 0.16;
			} else {
				frontAlpha = backAlpha = 0.34; innerAlpha = 0.16;
			}
		} else if (this.evidenceMode) {
			frontAlpha = backAlpha = 0.22;
			innerAlpha = 0.14;
		} else {
			// Transparencia inteligente de corte (cutaway): al despiezar o resaltar un tren interno, la tapa frontal no oculta las ruedas
			const internalFocus = ['solar', 'cosmos', 'lunar'].includes(this.activeTrain) && this.explode > 0.06 ? 0.76 : 0;
			const cutFront = Math.min(1, Math.max(this.explode * 2.25, internalFocus));
			const cutBack = Math.min(1, this.explode * 2.15);
			frontAlpha = Math.max(0.15, 1 - cutFront * 0.83);
			backAlpha = Math.max(0.16, 1 - cutBack * 0.82);
			innerAlpha = Math.max(0.10, 1 - Math.min(1, Math.max(this.explode * 3.0, internalFocus)) * 0.88);
		}
		for (const m of [this.mat.frontFace, this.egyptMat]) {
			m.opacity = frontAlpha;
			m.depthWrite = frontAlpha > 0.94;
		}
		this.mat.backFace.opacity = backAlpha;
		this.mat.backFace.depthWrite = backAlpha > 0.94;
		this.mat.plateEdge.opacity = Math.max(frontAlpha, backAlpha);
		this.mat.plateEdge.depthWrite = this.mat.plateEdge.opacity > 0.94;
		this.mat.plateInner.opacity = innerAlpha;
		this.mat.plateInner.depthWrite = innerAlpha > 0.94;

		const turnDim = 1 - 0.55 * this.extract * (0.5 * (1 - Math.cos(this.root.rotation.y)));
		const boxAlpha = ((this.evidenceMode || this.fragmentMode) ? 0.20 : 1.0) * turnDim;
		for (const m of [this.mat.wood, this.mat.brassRail, this.doorMatFront, this.doorMatBack]) {
			m.opacity = boxAlpha;
			m.depthWrite = boxAlpha > 0.95;
		}
		if (this.epigraphyMarker?.visible) {
			const pulse = 0.92 + 0.16 * Math.sin(performance.now() * 0.006);
			this.epigraphyMarker.scale.setScalar(pulse);
			this.epigraphyOuter.rotation.z += dt * 1.1;
			this.epigraphyInner.rotation.z -= dt * 1.8;
		}
		if (this.ctScan && this.ctScannerGroup) {
			this.ctScannerGroup.visible = true;
			this.ctScanPhase += dt * 1.35;
			const u = 0.5 + 0.5 * Math.sin(this.ctScanPhase);
			const zMin = (PLATE.backDial - 6) * f;
			const zMax = (PLATE.front + 14) * f;
			this.ctScannerGroup.position.z = zMin + (zMax - zMin) * u;
			this.ctScannerRing.rotation.z += dt * 0.9;
			this.ctScannerPlane.material.opacity = 0.13 + 0.07 * Math.sin(this.ctScanPhase * 3.0);
		}
	}

	cycleCase() {
		if (this.caseState === 'closed') this.caseState = 'open';
		else if (this.caseState === 'open') this.caseState = 'extracted';
		else {
			this.caseState = 'closed';
			this.coreFree = false;
			this.explodeTarget = 0;
		}
		return this.caseState;
	}

	caseLabel() {
		return {
			closed: t('caseClosed'),
			open: t('caseOpen'),
			extracted: t('caseExtracted')
		}[this.caseState];
	}

	slideTo(zMm) {
		this.sliding = true;
		const z = Math.max(0, Math.min(EXTRACT_Z, zMm));
		this.extract = z / EXTRACT_Z;
		this.applyExtractPositions(1);
		return this.extract;
	}

	endSlide() {
		this.sliding = false;
		this.caseState = this.extract > 0.45 ? 'extracted' : 'open';
	}

	highlight(mesh) {
		if (this.highlighted === mesh) return;
		if (this.highlighted) {
			this.highlighted.material.dispose();
			this.highlighted.material = this.highlighted.userData.origMat;
		}
		this.highlighted = mesh;
		if (mesh) {
			mesh.userData.origMat = mesh.material;
			const m = mesh.material.clone();
			m.opacity = 1.0;
			m.emissive = new THREE.Color(0xffc84a);
			m.emissiveIntensity = 0.65;
			mesh.material = m;
		}
	}
}
