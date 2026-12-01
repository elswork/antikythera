/**
 * vault.js — Sala abovedada (tholos) con planetario: el cielo nocturno de Rodas calculado por el mecanismo.
 *
 * Marcos de referencia (matemáticos: Z = polo) → three.js (Y arriba, −Z = Sur):
 *   estrellas J2000 eclípticas → Rz(precesión) → Rx(oblicuidad) → Rz(−TSL) → Ry(φ−90°) → mapa a three.
 */
import * as THREE from 'three';
import { DEG, TAU, ZODIAC, PLANETS, obliquity, precession, gmst } from './astro.js';

export const SITE = { name: 'Rodas', lat: 36.43, lon: 28.22 };
const EPS0 = 23.4392911 * DEG;

const MAP = new THREE.Matrix4().set(
	0, -1, 0, 0,
	0, 0, 1, 0,
	-1, 0, 0, 0,
	0, 0, 0, 1
);

function eqToEclJ2000(raDeg, decDeg, out) {
	const a = raDeg * DEG, d = decDeg * DEG;
	const x = Math.cos(d) * Math.cos(a), y = Math.cos(d) * Math.sin(a), z = Math.sin(d);
	return out.set(x, y * Math.cos(EPS0) + z * Math.sin(EPS0), -y * Math.sin(EPS0) + z * Math.cos(EPS0));
}
const eclVec = (lonDeg, latDeg, r, out = new THREE.Vector3()) => {
	const l = lonDeg * DEG, b = latDeg * DEG;
	return out.set(Math.cos(b) * Math.cos(l) * r, Math.cos(b) * Math.sin(l) * r, Math.sin(b) * r);
};

function bvToRgb(bv) {
	const t = Math.max(-0.4, Math.min(2, bv));
	let r, g, b;
	if (t < 0) { r = 0.7 + 0.3 * (t + 0.4) / 0.4; g = 0.8 + 0.2 * (t + 0.4) / 0.4; b = 1; }
	else if (t < 0.6) { r = 1; g = 1 - t * 0.12; b = 1 - t * 0.6; }
	else { r = 1; g = 0.93 - (t - 0.6) * 0.28; b = 0.64 - (t - 0.6) * 0.38; }
	return [r, g, Math.max(0.25, b)];
}

function labelSprite(text, sub = '', color = '#e8d9a8', w = 1.5) {
	const c = document.createElement('canvas'); c.width = 512; c.height = sub ? 160 : 96;
	const ctx = c.getContext('2d');
	ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
	ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 8;
	ctx.fillStyle = color; ctx.font = '600 52px "Noto Serif", Georgia, serif';
	ctx.fillText(text, 256, sub ? 52 : 48);
	if (sub) { ctx.font = '40px "Noto Serif", Georgia, serif'; ctx.globalAlpha = 0.8; ctx.fillText(sub, 256, 118); }
	const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
	const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.9 }));
	s.scale.set(w, w * c.height / c.width, 1);
	s.userData.baseOpacity = 0.9;
	return s;
}

export function glowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,220,150,0.35)') {
	const c = document.createElement('canvas'); c.width = c.height = 256;
	const ctx = c.getContext('2d');
	const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
	g.addColorStop(0, inner); g.addColorStop(0.18, mid); g.addColorStop(1, 'rgba(0,0,0,0)');
	ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
	return t;
}

const FADE_VS = `
uniform float uHorizonY;
uniform float uFade;
uniform float uTime;
uniform float uPx;
attribute float aSize;
attribute vec3 aColor;
varying vec3 vColor;
varying float vA;
void main() {
	vec4 wp = modelMatrix * vec4(position, 1.0);
	float h = smoothstep(uHorizonY - 0.02, uHorizonY + 0.7, wp.y);
	vA = h * uFade;
	float tw = 0.86 + 0.14 * sin(uTime * 2.7 + position.x * 13.1 + position.y * 7.3);
	vColor = aColor * tw;
	gl_Position = projectionMatrix * viewMatrix * wp;
	gl_PointSize = h > 0.001 ? aSize * uPx : 0.0;
}`;
const STAR_FS = `
varying vec3 vColor;
varying float vA;
void main() {
	vec2 c = gl_PointCoord - 0.5;
	float d = length(c);
	float a = smoothstep(0.5, 0.0, d);
	a = a * a * (1.0 + 2.0 * smoothstep(0.18, 0.0, d));
	gl_FragColor = vec4(vColor * a * vA, 1.0);
}`;
const LINE_VS = `
uniform float uHorizonY;
uniform float uFade;
varying float vA;
void main() {
	vec4 wp = modelMatrix * vec4(position, 1.0);
	vA = smoothstep(uHorizonY, uHorizonY + 0.8, wp.y) * uFade;
	gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const LINE_FS = `
uniform vec3 uColor;
varying float vA;
void main() { gl_FragColor = vec4(uColor * vA, 1.0); }`;

export class Vault {
	constructor(skyData) {
		this.root = new THREE.Group();
		this.room = new THREE.Group();
		this.root.add(this.room);
		this.uniforms = { uHorizonY: { value: 2.6 }, uFade: { value: 1 }, uTime: { value: 0 }, uPx: { value: 1.6 } };
		this.mode = 'vr';
		this.cfg = { vr: { center: new THREE.Vector3(0, 2.6, 0), R: 8.1 }, ar: { center: new THREE.Vector3(0, 1.55, 0), R: 3.6 } };
		this.labelsVisible = true;
		this.buildRoom();
		this.buildSky(skyData);
		this.setMode('vr');
	}

	/* ---------------- Sala ---------------- */
	buildRoom() {
		const R = 8.5, H = 2.6;
		// Suelo de mosaico con el zodiaco
		const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 96), new THREE.MeshStandardMaterial({ map: this.mosaicTexture(), roughness: 0.82, metalness: 0.05 }));
		floor.rotation.x = -Math.PI / 2;
		this.room.add(floor);
		// Muro (tambor) con friso de meandros
		const wallTex = this.wallTexture();
		wallTex.wrapS = THREE.RepeatWrapping; wallTex.repeat.set(6, 1);
		const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 96, 1, true), new THREE.MeshStandardMaterial({ map: wallTex, side: THREE.BackSide, roughness: 0.9 }));
		wall.position.y = H / 2;
		this.room.add(wall);
		// Cúpula: pantalla del planetario
		this.domeUniforms = { uDay: { value: 0 }, uHorizonY: this.uniforms.uHorizonY };
		const dome = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 32, 0, TAU, 0, Math.PI / 2), new THREE.ShaderMaterial({
			side: THREE.BackSide, uniforms: this.domeUniforms, depthWrite: true,
			vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix*vec4(position,1.0)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.0); }',
			fragmentShader: `uniform float uDay; uniform float uHorizonY; varying vec3 vP;
				void main(){ float h = clamp((vP.y-uHorizonY)/8.0,0.0,1.0);
				vec3 night = mix(vec3(0.035,0.05,0.09), vec3(0.006,0.01,0.03), pow(h,0.6));
				vec3 day = mix(vec3(0.55,0.68,0.85), vec3(0.18,0.36,0.72), h);
				gl_FragColor = vec4(mix(night, day, uDay), 1.0); }`
		}));
		dome.position.y = H;
		this.room.add(dome);
		// Nervios de la cúpula
		const ribMat = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, metalness: 0.6, roughness: 0.5, emissive: 0x1a1206 });
		for (let i = 0; i < 12; i++) {
			const rib = new THREE.Mesh(new THREE.TorusGeometry(R - 0.02, 0.025, 6, 48, Math.PI / 2), ribMat);
			rib.position.y = H; rib.rotation.y = i / 12 * TAU; rib.rotation.z = 0;
			rib.rotation.order = 'YXZ';
			this.room.add(rib);
		}
		const cornice = new THREE.Mesh(new THREE.TorusGeometry(R - 0.05, 0.09, 8, 96), ribMat);
		cornice.rotation.x = Math.PI / 2; cornice.position.y = H;
		this.room.add(cornice);
		// Columnas
		const colMat = new THREE.MeshStandardMaterial({ color: 0xd9d0bf, roughness: 0.7 });
		for (let i = 0; i < 12; i++) {
			const a = (i + 0.5) / 12 * TAU;
			const col = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, H - 0.3, 16), colMat);
			col.position.set(Math.cos(a) * (R - 0.35), (H - 0.3) / 2, Math.sin(a) * (R - 0.35));
			const cap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.15, 0.5), colMat);
			cap.position.set(col.position.x, H - 0.22, col.position.z);
			const base = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.45), colMat);
			base.position.set(col.position.x, 0.06, col.position.z);
			this.room.add(col, cap, base);
		}
		// Antorchas (luz cálida + llama)
		this.flames = [];
		const flameTex = glowTexture('rgba(255,240,200,1)', 'rgba(255,140,40,0.45)');
		for (let i = 0; i < 4; i++) {
			const a = i / 4 * TAU + Math.PI / 4;
			const pos = new THREE.Vector3(Math.cos(a) * (R - 0.4), 1.9, Math.sin(a) * (R - 0.4));
			const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
			flame.position.copy(pos); flame.scale.setScalar(0.55);
			this.room.add(flame); this.flames.push(flame);
			if (i % 2 === 0) {
				const light = new THREE.PointLight(0xffa24a, 6, 9, 1.6);
				light.position.copy(pos).multiplyScalar(0.92);
				this.room.add(light);
				flame.userData.light = light;
			}
		}
		// Pedestal de mármol
		const marble = new THREE.MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.35, metalness: 0.05 });
		this.pedestal = new THREE.Group();
		const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.72, 32), marble);
		shaft.position.y = 0.36;
		const top = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.36, 0.08, 32), marble);
		top.position.y = 0.76;
		const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.06, 32), marble);
		foot.position.y = 0.03;
		this.pedestal.add(shaft, top, foot);
		this.pedestalTop = 0.8;
		this.room.add(this.pedestal);
		this.room.add(new THREE.HemisphereLight(0x4a5a88, 0x3a2614, 0.9));
		const spot = new THREE.SpotLight(0xfff0d8, 30, 7, 0.45, 0.6, 1.2);
		spot.position.set(0.6, 3.4, 1.2);
		spot.target = this.pedestal;
		this.room.add(spot);
	}

	mosaicTexture() {
		const S = 2048, c = document.createElement('canvas'); c.width = c.height = S;
		const ctx = c.getContext('2d'), cx = S / 2;
		ctx.fillStyle = '#2a2420'; ctx.fillRect(0, 0, S, S);
		// teselas
		for (let i = 0; i < 26000; i++) {
			const r = Math.sqrt(Math.random()) * cx, a = Math.random() * TAU;
			const x = cx + r * Math.cos(a), y = cx + r * Math.sin(a);
			const band = Math.floor(r / cx * 12);
			const pal = [['#3b3128', '#463a2e'], ['#1c2a3a', '#22344a'], ['#6b5536', '#7a6240'], ['#3b3128', '#4a3d30']][band % 4];
			ctx.fillStyle = pal[i % 2]; ctx.fillRect(x, y, 9, 9);
		}
		ctx.strokeStyle = '#c9a75c'; ctx.fillStyle = '#c9a75c';
		ctx.lineWidth = 10;
		for (const r of [0.97, 0.82, 0.62, 0.3]) { ctx.beginPath(); ctx.arc(cx, cx, r * cx, 0, TAU); ctx.stroke(); }
		ctx.font = 'bold 64px "Noto Serif", Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
		for (let i = 0; i < 12; i++) {
			const a0 = i / 12 * TAU;
			ctx.lineWidth = 6;
			ctx.beginPath(); ctx.moveTo(cx + 0.62 * cx * Math.cos(a0), cx + 0.62 * cx * Math.sin(a0)); ctx.lineTo(cx + 0.82 * cx * Math.cos(a0), cx + 0.82 * cx * Math.sin(a0)); ctx.stroke();
			const am = a0 + Math.PI / 12;
			ctx.save(); ctx.translate(cx + 0.72 * cx * Math.cos(am), cx + 0.72 * cx * Math.sin(am)); ctx.rotate(am + Math.PI / 2);
			ctx.fillText(ZODIAC[i].gr, 0, 0); ctx.restore();
		}
		// meandro griego en el borde
		ctx.lineWidth = 8;
		const n = 96, r1 = 0.885 * cx, r2 = 0.935 * cx;
		for (let i = 0; i < n; i++) {
			const a = i / n * TAU, b = (i + 0.7) / n * TAU, m = (i + 0.35) / n * TAU;
			const P = (r, t) => [cx + r * Math.cos(t), cx + r * Math.sin(t)];
			ctx.beginPath();
			ctx.moveTo(...P(r1, a)); ctx.lineTo(...P(r2, a)); ctx.lineTo(...P(r2, b)); ctx.lineTo(...P((r1 + r2) / 2, b)); ctx.lineTo(...P((r1 + r2) / 2, m)); ctx.stroke();
		}
		// rosa central
		ctx.lineWidth = 5;
		for (let i = 0; i < 16; i++) {
			const a = i / 16 * TAU, r = i % 2 ? 0.18 : 0.28;
			ctx.beginPath(); ctx.moveTo(cx, cx); ctx.lineTo(cx + r * cx * Math.cos(a), cx + r * cx * Math.sin(a)); ctx.stroke();
		}
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
		return t;
	}

	wallTexture() {
		const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H;
		const ctx = c.getContext('2d');
		ctx.fillStyle = '#6e6152'; ctx.fillRect(0, 0, W, H);
		for (let row = 0; row < 8; row++) for (let col = 0; col < 6; col++) {
			const x = col * 180 + (row % 2) * 90 - 90, y = 90 + row * 52;
			const v = 95 + Math.random() * 30;
			ctx.fillStyle = `rgb(${v + 10},${v},${v - 14})`; ctx.fillRect(x + 2, y + 2, 176, 48);
		}
		ctx.fillStyle = '#2b2116'; ctx.fillRect(0, 0, W, 88);
		ctx.strokeStyle = '#c9a75c'; ctx.lineWidth = 6;
		for (let x = 0; x < W; x += 64) {
			ctx.beginPath(); ctx.moveTo(x, 70); ctx.lineTo(x, 18); ctx.lineTo(x + 48, 18); ctx.lineTo(x + 48, 54); ctx.lineTo(x + 22, 54); ctx.lineTo(x + 22, 36); ctx.stroke();
		}
		ctx.fillStyle = '#c9a75c'; ctx.fillRect(0, 84, W, 4);
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
		return t;
	}

	/* ---------------- Cielo ---------------- */
	buildSky(data) {
		this.sky = new THREE.Group();
		this.root.add(this.sky);
		this.starFrame = new THREE.Group(); this.eclFrame = new THREE.Group();
		for (const g of [this.starFrame, this.eclFrame]) { g.matrixAutoUpdate = false; this.sky.add(g); }
		const R = 1; // vectores unitarios; el radio se aplica con una escala en el marco
		const v = new THREE.Vector3();
		// Estrellas
		const n = data.stars.length / 4;
		const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
		for (let i = 0; i < n; i++) {
			const [ra, dec, mag, bv] = data.stars.slice(i * 4, i * 4 + 4);
			eqToEclJ2000(ra, dec, v).multiplyScalar(R).toArray(pos, i * 3);
			const [r, g, b] = bvToRgb(bv);
			const lum = Math.min(1.6, Math.pow(10, -0.4 * (mag - 1.5)) * 0.9 + 0.35);
			col[i * 3] = r * lum; col[i * 3 + 1] = g * lum; col[i * 3 + 2] = b * lum;
			size[i] = Math.max(1.6, 7.2 - mag * 1.05);
		}
		const sg = new THREE.BufferGeometry();
		sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
		sg.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
		sg.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
		const starMat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: FADE_VS, fragmentShader: STAR_FS, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
		this.stars = new THREE.Points(sg, starMat);
		this.stars.frustumCulled = false;
		this.starFrame.add(this.stars);
		// Vía Láctea: nube difusa sobre el plano galáctico (polo norte galáctico y centro en J2000)
		const ngp = eqToEclJ2000(192.85948, 27.12825, new THREE.Vector3());
		const gcDir = eqToEclJ2000(266.405, -28.936, new THREE.Vector3());
		const gx = gcDir.clone().addScaledVector(ngp, -gcDir.dot(ngp)).normalize();
		const gy = new THREE.Vector3().crossVectors(ngp, gx);
		const mwN = 9000;
		const mpos = new Float32Array(mwN * 3), mcol = new Float32Array(mwN * 3), msize = new Float32Array(mwN);
		let seed = 7;
		const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
		const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(TAU * rnd());
		for (let i = 0; i < mwN; i++) {
			// más densa y ancha hacia el centro galáctico (Sagitario)
			let l = rnd() * TAU;
			if (rnd() < 0.45) l = gauss() * 0.7;
			const nearCenter = Math.exp(-Math.pow(Math.atan2(Math.sin(l), Math.cos(l)) / 0.8, 2));
			const b = gauss() * (3.5 + 7 * nearCenter) * DEG;
			v.copy(gx).multiplyScalar(Math.cos(b) * Math.cos(l)).addScaledVector(gy, Math.cos(b) * Math.sin(l)).addScaledVector(ngp, Math.sin(b)).toArray(mpos, i * 3);
			const k = (0.009 + 0.014 * nearCenter) * (0.6 + 0.8 * rnd());
			mcol[i * 3] = k * 0.85; mcol[i * 3 + 1] = k * 0.9; mcol[i * 3 + 2] = k;
			msize[i] = 34 + rnd() * 44;
		}
		const mg = new THREE.BufferGeometry();
		mg.setAttribute('position', new THREE.BufferAttribute(mpos, 3));
		mg.setAttribute('aColor', new THREE.BufferAttribute(mcol, 3));
		mg.setAttribute('aSize', new THREE.BufferAttribute(msize, 1));
		this.milky = new THREE.Points(mg, starMat);
		this.milky.frustumCulled = false;
		this.starFrame.add(this.milky);
		// Figuras de constelaciones
		const segs = [];
		for (const line of data.lines) for (let i = 0; i + 3 < line.length; i += 2) {
			eqToEclJ2000(line[i], line[i + 1], v); segs.push(v.x, v.y, v.z);
			eqToEclJ2000(line[i + 2], line[i + 3], v); segs.push(v.x, v.y, v.z);
		}
		const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
		this.lineUniforms = { ...this.uniforms, uColor: { value: new THREE.Color(0.16, 0.24, 0.42) } };
		this.cLines = new THREE.LineSegments(lg, new THREE.ShaderMaterial({ uniforms: this.lineUniforms, vertexShader: LINE_VS, fragmentShader: LINE_FS, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
		this.cLines.frustumCulled = false;
		this.starFrame.add(this.cLines);
		// Nombres
		this.labels = [];
		for (const [es, , ra, dec] of data.cons) {
			const s = labelSprite(es, '', '#8fa6d8', 1.2);
			s.userData.dir = eqToEclJ2000(ra, dec, new THREE.Vector3());
			this.starFrame.add(s); this.labels.push(s);
		}
		this.starDirs = {};
		for (const [name, ra, dec, mag] of data.named) {
			this.starDirs[name] = eqToEclJ2000(ra, dec, new THREE.Vector3());
			if (mag > 1.6) continue;
			const s = labelSprite(name, '', '#d6dcf0', 0.9);
			s.userData.dir = this.starDirs[name].clone().multiplyScalar(0.995);
			s.userData.offsetDown = true;
			this.starFrame.add(s); this.labels.push(s);
		}
		this.starDirs.Pleiades = eqToEclJ2000(56.75, 24.12, new THREE.Vector3());

		// Eclíptica con los signos del zodiaco (marco de la fecha)
		const ep = [];
		for (let i = 0; i <= 360; i += 2) { eclVec(i, 0, 1, v); ep.push(v.x, v.y, v.z); }
		for (let i = 0; i < 360; i += 30) { eclVec(i, -1.6, 1, v); ep.push(v.x, v.y, v.z); eclVec(i, 1.6, 1, v); ep.push(v.x, v.y, v.z); }
		const eg = new THREE.BufferGeometry();
		const eclPts = [];
		for (let i = 0; i < 180; i++) { eclPts.push(ep[i * 3], ep[i * 3 + 1], ep[i * 3 + 2], ep[(i + 1) * 3], ep[(i + 1) * 3 + 1], ep[(i + 1) * 3 + 2]); }
		for (let k = 181 * 3; k < ep.length; k++) eclPts.push(ep[k]);
		eg.setAttribute('position', new THREE.Float32BufferAttribute(eclPts, 3));
		this.eclUniforms = { ...this.uniforms, uColor: { value: new THREE.Color(0.55, 0.42, 0.16) } };
		this.ecliptic = new THREE.LineSegments(eg, new THREE.ShaderMaterial({ uniforms: this.eclUniforms, vertexShader: LINE_VS, fragmentShader: LINE_FS, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
		this.ecliptic.frustumCulled = false;
		this.eclFrame.add(this.ecliptic);
		ZODIAC.forEach((z, i) => {
			const s = labelSprite(z.gr, z.es, '#e7c574', 1.3);
			s.userData.dir = eclVec(i * 30 + 15, -3.2, 1);
			this.eclFrame.add(s); this.labels.push(s);
		});

		// Sol, Luna y planetas
		this.bodies = {};
		const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,255,240,1)', 'rgba(255,200,90,0.55)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
		sunGlow.userData.size = 1.5;
		this.bodies.sun = sunGlow;
		this.moonUniforms = { uSunDir: { value: new THREE.Vector3(1, 0, 0) }, uRed: { value: 0 }, uHorizonY: this.uniforms.uHorizonY };
		const moon = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 24), new THREE.ShaderMaterial({
			uniforms: this.moonUniforms, transparent: true,
			vertexShader: 'varying vec3 vN; varying vec3 vL; varying vec3 vW; void main(){ vN = normalize(mat3(modelMatrix)*normal); vL = position; vW=(modelMatrix*vec4(position,1.0)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.0);}',
			fragmentShader: `uniform vec3 uSunDir; uniform float uRed; uniform float uHorizonY; varying vec3 vN; varying vec3 vL; varying vec3 vW;
				float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
				void main(){ float lit = smoothstep(-0.04, 0.12, dot(normalize(vN), normalize(uSunDir)));
				float maria = 0.82 + 0.18*h(floor(vL*40.0));
				vec3 day = vec3(0.93,0.92,0.88)*maria;
				day = mix(day, vec3(0.75,0.22,0.12)*maria, uRed);
				vec3 c = mix(vec3(0.045,0.05,0.07), day, lit);
				float a = smoothstep(uHorizonY-0.05, uHorizonY+0.4, vW.y);
				gl_FragColor = vec4(c, a); }`
		}));
		this.bodies.moon = moon;
		const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(220,230,255,0.5)', 'rgba(160,180,255,0.12)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
		moonHalo.userData.size = 0.9; this.bodies.moonHalo = moonHalo;
		for (const p of PLANETS) {
			const col = new THREE.Color(p.color);
			const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(`rgba(255,255,255,1)`, `rgba(${col.r * 255 | 0},${col.g * 255 | 0},${col.b * 255 | 0},0.5)`), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
			s.userData.size = { mercury: 0.32, venus: 0.55, mars: 0.4, jupiter: 0.5, saturn: 0.4 }[p.id];
			this.bodies[p.id] = s;
		}
		for (const [id, b] of Object.entries(this.bodies)) {
			if (b.isSprite) b.scale.setScalar(b.userData.size);
			this.eclFrame.add(b);
		}
		this.bodyLabels = {};
		const names = { sun: ['Sol', 'ΗΛΙΟΣ'], moon: ['Luna', 'ΣΕΛΗΝΗ'], ...Object.fromEntries(PLANETS.map((p) => [p.id, [p.es, p.gr]])) };
		for (const [id, [es, gr]] of Object.entries(names)) {
			const s = labelSprite(es, gr, id === 'sun' ? '#ffd98a' : '#f4ecd6', 1.1);
			this.eclFrame.add(s); this.bodyLabels[id] = s;
		}
		this._m = new THREE.Matrix4(); this._h = new THREE.Matrix4(); this._t = new THREE.Matrix4();
		this._v = new THREE.Vector3(); this._w = new THREE.Vector3();
	}

	setMode(mode) {
		this.mode = mode;
		this.room.visible = mode === 'vr';
		const c = this.cfg[mode];
		this.R = c.R; this.center = c.center;
		this.uniforms.uHorizonY.value = c.center.y + this.root.position.y;
		this.lineUniforms.uColor.value.setRGB(...(mode === 'ar' ? [0.25, 0.36, 0.6] : [0.16, 0.24, 0.42]));
		for (const s of this.labels) s.userData.scaleK = mode === 'ar' ? 0.5 : 1;
	}

	setLabelsVisible(v) { this.labelsVisible = v; }

	/** Coloca el cielo para el estado del mecanismo y la hora local (jdSky). */
	update(s, jdSky, dt, xrPixelScale) {
		this.uniforms.uTime.value += dt;
		this.uniforms.uPx.value = xrPixelScale;
		this.uniforms.uHorizonY.value = this.center.y + this.root.position.y;
		const lst = (gmst(jdSky) + SITE.lon) * DEG;
		const eps = obliquity(s.jd) * DEG, pA = precession(s.jd) * DEG;
		const R = this.R;
		// H = MAP · Ry(φ−90°) · Rz(−LST)
		this._h.copy(MAP).multiply(this._t.makeRotationY((SITE.lat - 90) * DEG)).multiply(this._t.makeRotationZ(-lst));
		const base = new THREE.Matrix4().makeTranslation(this.center.x, this.center.y, this.center.z).multiply(new THREE.Matrix4().makeScale(R, R, R)).multiply(this._h).multiply(this._t.makeRotationX(eps));
		this.eclFrame.matrix.copy(base);
		this.starFrame.matrix.copy(base).multiply(this._t.makeRotationZ(pA));
		this.eclFrame.matrixWorldNeedsUpdate = this.starFrame.matrixWorldNeedsUpdate = true;
		// Cuerpos (posiciones en unidades de radio; tamaños compensados por la escala R del marco)
		const place = (obj, lon, lat, r = 0.97) => { eclVec(lon, lat, r, obj.position); };
		const inv = 1 / R;
		place(this.bodies.sun, s.sun, 0);
		place(this.bodies.moon, s.moon, s.moonLat, 0.955);
		place(this.bodies.moonHalo, s.moon, s.moonLat, 0.96);
		for (const p of PLANETS) place(this.bodies[p.id], s.planets[p.id], 0, 0.965);
		for (const b of Object.values(this.bodies)) {
			if (b.isSprite) b.scale.setScalar(b.userData.size * inv * (this.mode === 'ar' ? 0.6 : 1));
			else b.scale.setScalar(inv * (this.mode === 'ar' ? 0.7 : 1));
		}
		for (const [id, l] of Object.entries(this.bodyLabels)) {
			const lon = id === 'sun' ? s.sun : id === 'moon' ? s.moon : s.planets[id];
			const lat = id === 'moon' ? s.moonLat : 0;
			place(l, lon, lat - 2.6, 0.95);
		}
		// Iluminación de la Luna (dirección al Sol en el mundo)
		this.root.updateMatrixWorld(true);
		const sunW = this.bodies.sun.getWorldPosition(this._v);
		const moonW = this.bodies.moon.getWorldPosition(this._w);
		this.moonUniforms.uSunDir.value.copy(sunW).sub(moonW).normalize();
		// Día / noche según la altura del Sol
		const cW = this._w.copy(this.center).add(this.root.position);
		const sinAlt = (sunW.y - cW.y) / R;
		const day = THREE.MathUtils.smoothstep(sinAlt, -0.12, 0.1);
		this.domeUniforms.uDay.value = day;
		this.uniforms.uFade.value = 1 - 0.92 * day;
		this.sunAltitude = Math.asin(Math.max(-1, Math.min(1, sinAlt))) / DEG;
		// Etiquetas: tamaño constante en metros y desvanecido bajo el horizonte
		for (const l of this.labels) {
			l.position.copy(l.userData.dir);
			if (l.userData.offsetDown) l.position.multiplyScalar(0.99);
		}
		const allLabels = this.labels.concat(Object.values(this.bodyLabels));
		for (const l of allLabels) {
			const k = (l.userData.scaleK || 1) * inv;
			if (!l.userData.w) l.userData.w = l.scale.x, l.userData.h = l.scale.y;
			l.scale.set(l.userData.w * k, l.userData.h * k, 1);
			const wy = l.getWorldPosition(this._v).y;
			const a = THREE.MathUtils.clamp((wy - cW.y - 0.05) / 0.5, 0, 1);
			const isBody = Object.values(this.bodyLabels).includes(l);
			l.material.opacity = (isBody || this.labelsVisible ? 1 : 0) * a * l.userData.baseOpacity * (isBody ? 1 : 1 - 0.8 * day);
			l.visible = l.material.opacity > 0.01;
		}
		for (const b of Object.values(this.bodies)) {
			if (!b.isSprite) continue;
			const wy = b.getWorldPosition(this._v).y;
			b.material.opacity = THREE.MathUtils.clamp((wy - cW.y + 0.05) / 0.4, 0, 1);
		}
		this.moonUniforms.uRed.value += ((this.lunarEclipse ? 1 : 0) - this.moonUniforms.uRed.value) * Math.min(1, dt * 2);
		// Antorchas parpadeantes
		const t = this.uniforms.uTime.value;
		this.flames.forEach((f, i) => {
			const k = 0.85 + 0.15 * Math.sin(t * 9 + i * 2) * Math.sin(t * 5.3 + i);
			f.scale.setScalar(0.55 * k);
			if (f.userData.light) f.userData.light.intensity = 6 * k;
		});
	}

	/** Posición en el mundo de un cuerpo celeste o estrella con nombre (para los marcadores de eventos). */
	worldPositionOf(id, out = new THREE.Vector3()) {
		if (this.bodies[id]) return this.bodies[id].getWorldPosition(out);
		const dir = this.starDirs[id];
		if (dir) return out.copy(dir).applyMatrix4(this.starFrame.matrixWorld);
		return null;
	}
}
