/**
 * tholos.js — Santuario helenístico abovedado (Θόλος) abierto al mar Egeo + Planetario vivo + Portal AR.
 *
 * Incluye:
 *   - Peristilo de 12 columnas dóricas estriadas, friso epigráfico griego, mosaico de los vientos y el zodiaco,
 *     braseros trípode de bronce con pavesas ascendentes y mar Egeo nocturno con reflejos lunares.
 *   - Cielo calculado íntegramente por los trenes del mecanismo (Hipparcos/Yale BSC + Vía Láctea + Eclíptica).
 *   - Eclipses físicos continuos en la cúpula: Corona Solar perlada + Anillo de Diamante cuando la Luna oculta
 *     al Sol, y Luna de Sangre cobriza cuando atraviesa la umbra terrestre.
 *   - Hilos de luz celeste (sightlines) que unen cada gema del mecanismo con su astro real en el firmamento.
 *   - Modo AR Passthrough para Meta Quest: oculta la arquitectura de mármol y despliega un óculo zodiacal
 *     flotante sobre el techo real de tu habitación.
 */

import * as THREE from 'three';
import { DEG, TAU, ZODIAC, PLANETS, obliquity, precession, gmst } from './cosmos.js?v=20261220b';
import { CONS_EN, isEn, t } from './i18n.js?v=20261220b';

export const SITE = { name: 'Rodas · Egeo', lat: 36.43, lon: 28.22 };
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
	const t = Math.max(-0.4, Math.min(2.0, bv));
	let r, g, b;
	if (t < 0) {
		r = 0.68 + 0.32 * ((t + 0.4) / 0.4);
		g = 0.78 + 0.22 * ((t + 0.4) / 0.4);
		b = 1.0;
	} else if (t < 0.6) {
		r = 1.0;
		g = 1.0 - t * 0.12;
		b = 1.0 - t * 0.58;
	} else {
		r = 1.0;
		g = 0.93 - (t - 0.6) * 0.28;
		b = 0.65 - (t - 0.6) * 0.38;
	}
	return [r, g, Math.max(0.24, b)];
}

export function glowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,215,140,0.38)') {
	const c = document.createElement('canvas');
	c.width = c.height = 256;
	const ctx = c.getContext('2d');
	const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
	g.addColorStop(0, inner);
	g.addColorStop(0.2, mid);
	g.addColorStop(1, 'rgba(0,0,0,0)');
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 256, 256);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
}

function paintLabelCanvas(c, text, sub = '', color = '#efe0b4') {
	const ctx = c.getContext('2d');
	ctx.clearRect(0, 0, c.width, c.height);
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.shadowColor = 'rgba(0,0,0,0.92)';
	ctx.shadowBlur = 10;
	ctx.fillStyle = color;
	ctx.font = '600 50px "Noto Serif", Georgia, serif';
	ctx.fillText(text, 256, sub ? 52 : 48, 492);
	if (sub) {
		ctx.font = '500 36px "Plus Jakarta Sans", system-ui, sans-serif';
		ctx.globalAlpha = 0.82;
		ctx.fillText(sub, 256, 118, 492);
		ctx.globalAlpha = 1;
	}
}

function labelSprite(text, sub = '', color = '#efe0b4', w = 1.45) {
	const c = document.createElement('canvas');
	c.width = 512;
	c.height = sub ? 164 : 96;
	paintLabelCanvas(c, text, sub, color);
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.9 }));
	s.scale.set(w, (w * c.height) / c.width, 1);
	s.userData.baseOpacity = 0.9;
	s.userData.canvas = c;
	s.userData.color = color;
	return s;
}

/** Columna dórica estriada auténtica (20 estrías cóncavas). */
function flutedColumnGeometry(rTop, rBot, height, flutes = 20, radialSegs = 80) {
	const geo = new THREE.CylinderGeometry(rTop, rBot, height, radialSegs, 1, false);
	const pos = geo.attributes.position;
	for (let i = 0; i < pos.count; i++) {
		const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
		const r = Math.hypot(x, z);
		if (r < 1e-4) continue;
		const a = Math.atan2(z, x);
		// Entasis suave en el tercio central + acanaladura dórica
		const hNorm = (y + height / 2) / height;
		const entasis = 1 + 0.022 * Math.sin(hNorm * Math.PI);
		const groove = 1 - 0.042 * Math.max(0, Math.cos(a * flutes));
		const scale = entasis * groove;
		pos.setXYZ(i, x * scale, y, z * scale);
	}
	geo.computeVertexNormals();
	return geo;
}

/* ------------------------------------------------------------------ */
/*  Shaders GLSL para estrellas, líneas, cúpula, corona solar y Egeo   */
/* ------------------------------------------------------------------ */
const STAR_VS = `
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
	float h = smoothstep(uHorizonY - 0.04, uHorizonY + 0.65, wp.y);
	vA = h * uFade;
	float tw = 0.84 + 0.16 * sin(uTime * 2.9 + position.x * 17.3 + position.z * 11.7);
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
	float core = smoothstep(0.5, 0.0, d);
	core = core * core * (1.0 + 2.4 * smoothstep(0.16, 0.0, d));
	gl_FragColor = vec4(vColor * core * vA, 1.0);
}`;

const LINE_VS = `
uniform float uHorizonY;
uniform float uFade;
varying float vA;
void main() {
	vec4 wp = modelMatrix * vec4(position, 1.0);
	vA = smoothstep(uHorizonY, uHorizonY + 0.75, wp.y) * uFade;
	gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const LINE_FS = `
uniform vec3 uColor;
varying float vA;
void main() {
	gl_FragColor = vec4(uColor * vA, 1.0);
}`;

const CORONA_FS = `
uniform float uEclipse;
uniform float uTime;
varying vec2 vUv;
void main() {
	vec2 p = (vUv - 0.5) * 2.0;
	float r = length(p);
	float a = atan(p.y, p.x);
	// Disco lunar negro central (r = 0.22)
	float occ = smoothstep(0.205, 0.23, r);
	// Corona perlada con penachos magnéticos ecuatoriales
	float streamers = 0.68 + 0.32 * cos(a * 2.0) + 0.16 * sin(a * 7.0 + uTime * 0.5) + 0.1 * cos(a * 13.0 - uTime * 0.3);
	float glow = exp(-max(0.0, r - 0.21) * (4.2 / streamers));
	// Anillo de diamante (destello intenso en el borde cuando el eclipse roza la totalidad)
	float ring = exp(-pow((r - 0.22) * 28.0, 2.0)) * (0.55 + 0.45 * pow(max(0.0, cos(a - uTime * 0.25)), 6.0));
	vec3 col = mix(vec3(1.0, 0.88, 0.65), vec3(0.78, 0.88, 1.0), clamp((r - 0.22) * 1.8, 0.0, 1.0));
	float alpha = (glow * 0.95 + ring * 1.35) * occ * smoothstep(1.0, 0.65, r) * uEclipse;
	gl_FragColor = vec4(col * alpha, alpha);
}`;

export class Tholos {
	constructor(skyData) {
		this.root = new THREE.Group();
		this.room = new THREE.Group();
		this.root.add(this.room);

		this.uniforms = {
			uHorizonY: { value: 2.8 },
			uFade: { value: 1 },
			uTime: { value: 0 },
			uPx: { value: 1.6 }
		};
		this.mode = 'vr';
		this.cfg = {
			vr: { center: new THREE.Vector3(0, 2.8, 0), R: 8.15 },
			ar: { center: new THREE.Vector3(0, 1.68, 0), R: 3.45 }
		};
		this.labelsVisible = true;
		this.sightlinesVisible = true;

		this.buildSanctuary();
		this.buildARPortal();
		this.buildSky(skyData);
		this.buildSightlines();
		this.setMode('vr');
	}

	/* ---------------- Santuario Helenístico y Mar Egeo ---------------- */
	buildSanctuary() {
		const R = 8.5, H = 2.8;

		// 1. Suelo de mármol pentélico con rosa de los vientos y zodiaco en teselas
		const floor = new THREE.Mesh(
			new THREE.CircleGeometry(R, 96),
			new THREE.MeshStandardMaterial({ map: this.mosaicTexture(), roughness: 0.58, metalness: 0.08 })
		);
		floor.rotation.x = -Math.PI / 2;
		this.room.add(floor);

		// Escalón perimetral (estilóbato) y parapeto bajo abierto al mar Egeo
		const marble = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.45, metalness: 0.04 });
		const darkBronze = new THREE.MeshStandardMaterial({ color: 0x8e6b38, metalness: 0.78, roughness: 0.38 });

		const parapet = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.62, 96, 1, true), marble);
		parapet.material = marble.clone();
		parapet.material.side = THREE.DoubleSide;
		parapet.position.y = 0.31;
		const parapetCap = new THREE.Mesh(new THREE.TorusGeometry(R - 0.04, 0.07, 10, 96), marble);
		parapetCap.rotation.x = Math.PI / 2;
		parapetCap.position.y = 0.62;
		this.room.add(parapet, parapetCap);

		// 2. Mar Egeo nocturno alrededor del tholos + siluetas de islas griegas
		this.seaUniforms = { uTime: this.uniforms.uTime, uEclipse: { value: 0 } };
		const sea = new THREE.Mesh(
			new THREE.RingGeometry(R + 0.1, 46, 96, 12),
			new THREE.ShaderMaterial({
				uniforms: this.seaUniforms,
				vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW,1.0); }',
				fragmentShader: `
					uniform float uTime; uniform float uEclipse; varying vec3 vW;
					void main() {
						float d = length(vW.xz);
						float wave = sin(d * 2.2 - uTime * 1.4) * 0.5 + sin(atan(vW.z, vW.x) * 24.0 + uTime * 0.8) * 0.5;
						vec3 deep = vec3(0.012, 0.028, 0.058);
						vec3 shimmer = vec3(0.18, 0.24, 0.36) * smoothstep(0.35, 0.98, wave) * exp(-d * 0.045);
						vec3 col = (deep + shimmer) * (1.0 - 0.65 * uEclipse);
						float fog = smoothstep(45.0, 12.0, d);
						gl_FragColor = vec4(col * fog, 1.0);
					}`
			})
		);
		sea.rotation.x = -Math.PI / 2;
		sea.position.y = -0.55;
		this.room.add(sea);

		// Cielo exterior del horizonte marino (entre columnas, H = -0.6 a H = 2.85)
		const horizonWall = new THREE.Mesh(
			new THREE.CylinderGeometry(42, 42, 9, 64, 1, true),
			new THREE.MeshBasicMaterial({ map: this.horizonPanoramaTexture(), side: THREE.BackSide, depthWrite: false })
		);
		horizonWall.position.y = 2.6;
		this.room.add(horizonWall);

		// 3. Peristilo de 12 columnas dóricas estriadas con capitel y basa ática
		const colGeo = flutedColumnGeometry(0.18, 0.22, H - 0.88, 20, 80);
		for (let i = 0; i < 12; i++) {
			const a = ((i + 0.5) / 12) * TAU;
			const rc = R - 0.36;
			const cx = Math.cos(a) * rc, cz = Math.sin(a) * rc;
			const shaft = new THREE.Mesh(colGeo, marble);
			shaft.position.set(cx, 0.62 + (H - 0.88) / 2, cz);

			const base = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.12, 24), marble);
			base.position.set(cx, 0.68, cz);
			const echinus = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.19, 0.11, 24), marble);
			echinus.position.set(cx, H - 0.2, cz);
			const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.58), marble);
			abacus.position.set(cx, H - 0.1, cz);
			abacus.rotation.y = -a;
			this.room.add(shaft, base, echinus, abacus);
		}

		// 4. Arquitrabe y friso epigráfico circular (UV horizontal invertida por verse desde el interior BackSide)
		const friezeTex = this.friezeTexture();
		friezeTex.wrapS = THREE.RepeatWrapping;
		friezeTex.repeat.set(-4, 1);
		friezeTex.offset.set(1, 0);
		const frieze = new THREE.Mesh(
			new THREE.CylinderGeometry(R - 0.12, R - 0.12, 0.36, 96, 1, true),
			new THREE.MeshStandardMaterial({ map: friezeTex, side: THREE.BackSide, roughness: 0.65, metalness: 0.2 })
		);
		frieze.position.y = H + 0.12;
		this.room.add(frieze);

		// 5. Cúpula planetaria con nervios de bronce dorado y óculo cenital
		this.domeUniforms = { uDay: { value: 0 }, uSolarEclipse: { value: 0 }, uHorizonY: this.uniforms.uHorizonY };
		const dome = new THREE.Mesh(
			new THREE.SphereGeometry(R, 64, 32, 0, TAU, 0, Math.PI / 2),
			new THREE.ShaderMaterial({
				side: THREE.BackSide,
				uniforms: this.domeUniforms,
				depthWrite: true,
				vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix*vec4(position,1.0)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.0); }',
				fragmentShader: `
					uniform float uDay; uniform float uSolarEclipse; uniform float uHorizonY; varying vec3 vP;
					void main() {
						float h = clamp((vP.y - uHorizonY) / 8.2, 0.0, 1.0);
						vec3 night = mix(vec3(0.028, 0.042, 0.085), vec3(0.004, 0.007, 0.022), pow(h, 0.62));
						vec3 day = mix(vec3(0.52, 0.66, 0.86), vec3(0.15, 0.32, 0.68), h);
						// Durante un eclipse solar el cielo cae en un crepúsculo índigo profundo con horizonte cobrizo
						vec3 totality = mix(vec3(0.22, 0.11, 0.06), vec3(0.012, 0.018, 0.048), pow(h, 0.45));
						vec3 base = mix(night, day, uDay * (1.0 - 0.92 * uSolarEclipse));
						base = mix(base, totality, uSolarEclipse * 0.85);
						gl_FragColor = vec4(base, 1.0);
					}`
			})
		);
		dome.position.y = H;
		this.room.add(dome);

		for (let i = 0; i < 16; i++) {
			const rib = new THREE.Mesh(new THREE.TorusGeometry(R - 0.03, 0.022, 6, 48, Math.PI / 2), darkBronze);
			rib.position.y = H;
			rib.rotation.order = 'YXZ';
			rib.rotation.y = (i / 16) * TAU;
			this.room.add(rib);
		}
		const cornice = new THREE.Mesh(new THREE.TorusGeometry(R - 0.06, 0.08, 10, 96), darkBronze);
		cornice.rotation.x = Math.PI / 2;
		cornice.position.y = H + 0.3;
		const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.06, 10, 64), darkBronze);
		oculusRing.rotation.x = Math.PI / 2;
		oculusRing.position.y = H + Math.sqrt(R * R - 1.15 * 1.15) - 0.04;
		this.room.add(cornice, oculusRing);

		// 6. Cuatro braseros trípode helenísticos con fuego y pavesas ascendentes
		this.flames = [];
		const flameTex = glowTexture('rgba(255,245,210,1)', 'rgba(255,130,30,0.48)');
		for (let i = 0; i < 4; i++) {
			const a = (i / 4) * TAU + Math.PI / 4;
			const bx = Math.cos(a) * (R - 1.05), bz = Math.sin(a) * (R - 1.05);
			const tripod = new THREE.Group();
			tripod.position.set(bx, 0, bz);
			const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.14, 0.18, 20), darkBronze);
			bowl.position.y = 1.18;
			tripod.add(bowl);
			for (let leg = 0; leg < 3; leg++) {
				const la = (leg / 3) * TAU;
				const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 1.22, 8), darkBronze);
				rod.position.set(Math.cos(la) * 0.16, 0.6, Math.sin(la) * 0.16);
				rod.rotation.z = Math.cos(la) * 0.12;
				rod.rotation.x = -Math.sin(la) * 0.12;
				tripod.add(rod);
			}
			this.room.add(tripod);

			const flame = new THREE.Sprite(
				new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })
			);
			flame.position.set(bx, 1.42, bz);
			flame.scale.setScalar(0.62);
			this.room.add(flame);
			this.flames.push(flame);

			if (i % 2 === 0) {
				const light = new THREE.PointLight(0xff9d42, 6.5, 9.5, 1.6);
				light.position.set(bx * 0.92, 1.65, bz * 0.92);
				this.room.add(light);
				flame.userData.light = light;
			}
		}

		// Pavesas doradas flotando desde los braseros
		const emberCount = 100;
		const ePos = new Float32Array(emberCount * 3);
		this.emberSeeds = [];
		for (let i = 0; i < emberCount; i++) {
			const bIdx = i % 4;
			const a = (bIdx / 4) * TAU + Math.PI / 4;
			const bx = Math.cos(a) * (R - 1.05), bz = Math.sin(a) * (R - 1.05);
			this.emberSeeds.push({ bx, bz, phase: Math.random() * 10, speed: 0.25 + Math.random() * 0.35, drift: (Math.random() - 0.5) * 0.35 });
			ePos[i * 3] = bx; ePos[i * 3 + 1] = 1.35; ePos[i * 3 + 2] = bz;
		}
		this.emberGeo = new THREE.BufferGeometry();
		this.emberGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
		const embers = new THREE.Points(
			this.emberGeo,
			new THREE.PointsMaterial({ color: 0xffb85c, size: 0.035, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false })
		);
		this.room.add(embers);

		// 7. Pedestal central de mármol y cuna de bronce con atril
		this.pedestal = new THREE.Group();
		const pShaft = new THREE.Mesh(flutedColumnGeometry(0.27, 0.32, 0.72, 16, 64), marble);
		pShaft.position.y = 0.39;
		const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.07, 32), marble);
		pBase.position.y = 0.035;
		const pCap = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.34, 0.08, 32), marble);
		pCap.position.y = 0.78;
		const pRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.018, 8, 48), darkBronze);
		pRing.rotation.x = Math.PI / 2;
		pRing.position.y = 0.82;
		this.pedestal.add(pShaft, pBase, pCap, pRing);
		this.pedestalTop = 0.83;
		this.room.add(this.pedestal);

		this.room.add(new THREE.HemisphereLight(0x52689c, 0x3d2814, 0.95));
		const spot = new THREE.SpotLight(0xfff2dc, 34, 8, 0.48, 0.62, 1.2);
		spot.position.set(0.65, 3.55, 1.25);
		spot.target = this.pedestal;
		this.room.add(spot);
	}

	/* ---------------- Óculo Zodiacal para AR Passthrough ---------------- */
	buildARPortal() {
		this.arGroup = new THREE.Group();
		this.arGroup.visible = false;
		const portalMat = new THREE.MeshStandardMaterial({
			color: 0xd9ae59,
			metalness: 0.88,
			roughness: 0.25,
			emissive: 0x4a3208,
			emissiveIntensity: 0.45
		});
		const ring = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.035, 12, 96), portalMat);
		ring.rotation.x = Math.PI / 2;
		ring.position.y = 1.68;
		this.arGroup.add(ring);

		// Peana anular ligera bajo el mecanismo en AR para ubicarlo en la habitación
		this.arCradle = new THREE.Mesh(
			new THREE.RingGeometry(0.14, 0.21, 48),
			new THREE.MeshBasicMaterial({ color: 0xf2d98d, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
		);
		this.arCradle.rotation.x = -Math.PI / 2;
		this.arGroup.add(this.arCradle);
		this.root.add(this.arGroup);
	}

	mosaicTexture() {
		const S = 2048, c = document.createElement('canvas');
		c.width = c.height = S;
		const ctx = c.getContext('2d'), cx = S / 2;
		ctx.fillStyle = '#241f1c';
		ctx.fillRect(0, 0, S, S);
		let seed = 42;
		const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
		for (let i = 0; i < 28000; i++) {
			const r = Math.sqrt(rnd()) * cx, a = rnd() * TAU;
			const x = cx + r * Math.cos(a), y = cx + r * Math.sin(a);
			const band = Math.floor((r / cx) * 12);
			const pal = [
				['#352c24', '#42362b'],
				['#182638', '#203248'],
				['#6b5332', '#7d623d'],
				['#382f27', '#463b31']
			][band % 4];
			ctx.fillStyle = pal[i % 2];
			ctx.fillRect(x, y, 9, 9);
		}
		ctx.strokeStyle = '#d4af62';
		ctx.fillStyle = '#d4af62';
		ctx.lineWidth = 10;
		for (const r of [0.97, 0.83, 0.63, 0.32, 0.14]) {
			ctx.beginPath(); ctx.arc(cx, cx, r * cx, 0, TAU); ctx.stroke();
		}
		ctx.font = '700 62px "Noto Serif", Georgia, serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		for (let i = 0; i < 12; i++) {
			const a0 = (i / 12) * TAU;
			ctx.lineWidth = 6;
			ctx.beginPath();
			ctx.moveTo(cx + 0.63 * cx * Math.cos(a0), cx + 0.63 * cx * Math.sin(a0));
			ctx.lineTo(cx + 0.83 * cx * Math.cos(a0), cx + 0.83 * cx * Math.sin(a0));
			ctx.stroke();
			const am = a0 + Math.PI / 12;
			ctx.save();
			ctx.translate(cx + 0.73 * cx * Math.cos(am), cx + 0.73 * cx * Math.sin(am));
			ctx.rotate(am + Math.PI / 2);
			ctx.fillText(ZODIAC[i].gr, 0, 0);
			ctx.restore();
		}
		// Cuatro vientos cardinales helenísticos
		const winds = [['ΒΟΡΕΑΣ · N', -Math.PI / 2], ['ΑΠΗΛΙΩΤΗΣ · E', 0], ['ΝΟΤΟΣ · S', Math.PI / 2], ['ΖΕΦΥΡΟΣ · O', Math.PI]];
		ctx.font = '700 44px "Noto Serif", Georgia, serif';
		for (const [w, a] of winds) {
			ctx.save();
			ctx.translate(cx + 0.47 * cx * Math.cos(a), cx + 0.47 * cx * Math.sin(a));
			ctx.rotate(a + Math.PI / 2);
			ctx.fillText(w, 0, 0);
			ctx.restore();
		}
		// Meandro griego exterior
		ctx.lineWidth = 8;
		const n = 96, r1 = 0.89 * cx, r2 = 0.94 * cx;
		for (let i = 0; i < n; i++) {
			const a = (i / n) * TAU, b = ((i + 0.7) / n) * TAU, m = ((i + 0.35) / n) * TAU;
			const P = (r, t) => [cx + r * Math.cos(t), cx + r * Math.sin(t)];
			ctx.beginPath();
			ctx.moveTo(...P(r1, a)); ctx.lineTo(...P(r2, a)); ctx.lineTo(...P(r2, b));
			ctx.lineTo(...P((r1 + r2) / 2, b)); ctx.lineTo(...P((r1 + r2) / 2, m));
			ctx.stroke();
		}
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		return t;
	}

	friezeTexture() {
		const W = 2048, H = 256, c = document.createElement('canvas');
		c.width = W; c.height = H;
		const ctx = c.getContext('2d');
		ctx.fillStyle = '#251d15';
		ctx.fillRect(0, 0, W, H);
		ctx.fillStyle = '#d4af62';
		ctx.fillRect(0, 12, W, 8);
		ctx.fillRect(0, H - 20, W, 8);
		ctx.font = '700 76px "Noto Serif", Georgia, serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText('ΜΗΧΑΝΙΣΜΟΣ ΤΩΝ ΑΝΤΙΚΥΘΗΡΩΝ  ·  ΑΡΧΙΜΗΔΟΥΣ ΣΦΑΙΡΑ  ·  ΚΟΣΜΟΣ ΚΑΙ ΧΡΟΝΟΣ', W / 2, H / 2);
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		return t;
	}

	horizonPanoramaTexture() {
		const W = 2048, H = 512, c = document.createElement('canvas');
		c.width = W; c.height = H;
		const ctx = c.getContext('2d');
		const g = ctx.createLinearGradient(0, 0, 0, H);
		g.addColorStop(0, '#040814');
		g.addColorStop(0.56, '#0c1a33');
		g.addColorStop(0.72, '#162847');
		g.addColorStop(1, '#070f1f');
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, W, H);
		// Siluetas de cabos e islas del Egeo (Anticitera / Creta / Rodas)
		ctx.fillStyle = '#070d1a';
		ctx.beginPath();
		ctx.moveTo(0, H);
		for (let x = 0; x <= W; x += 16) {
			const h = 355 - Math.max(0, Math.sin(x * 0.006) * 38 + Math.sin(x * 0.019 + 1.2) * 22 + Math.cos(x * 0.043) * 8);
			ctx.lineTo(x, h);
		}
		ctx.lineTo(W, H);
		ctx.closePath();
		ctx.fill();
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		return t;
	}

	/* ---------------- Bóveda Estelar + Eclipses Físicos ---------------- */
	buildSky(data) {
		this.sky = new THREE.Group();
		this.root.add(this.sky);
		this.starFrame = new THREE.Group();
		this.eclFrame = new THREE.Group();
		for (const g of [this.starFrame, this.eclFrame]) {
			g.matrixAutoUpdate = false;
			this.sky.add(g);
		}

		const v = new THREE.Vector3();
		const n = data.stars.length / 4;
		const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
		for (let i = 0; i < n; i++) {
			const [ra, dec, mag, bv] = data.stars.slice(i * 4, i * 4 + 4);
			eqToEclJ2000(ra, dec, v).toArray(pos, i * 3);
			const [r, g, b] = bvToRgb(bv);
			const lum = Math.min(1.7, Math.pow(10, -0.4 * (mag - 1.5)) * 0.92 + 0.36);
			col[i * 3] = r * lum; col[i * 3 + 1] = g * lum; col[i * 3 + 2] = b * lum;
			size[i] = Math.max(1.6, 7.5 - mag * 1.06);
		}
		const sg = new THREE.BufferGeometry();
		sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
		sg.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
		sg.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
		const starMat = new THREE.ShaderMaterial({
			uniforms: this.uniforms,
			vertexShader: STAR_VS,
			fragmentShader: STAR_FS,
			blending: THREE.AdditiveBlending,
			depthWrite: false,
			transparent: true
		});
		this.stars = new THREE.Points(sg, starMat);
		this.stars.frustumCulled = false;
		this.starFrame.add(this.stars);

		// Vía Láctea rica sobre el plano galáctico J2000
		const ngp = eqToEclJ2000(192.85948, 27.12825, new THREE.Vector3());
		const gcDir = eqToEclJ2000(266.405, -28.936, new THREE.Vector3());
		const gx = gcDir.clone().addScaledVector(ngp, -gcDir.dot(ngp)).normalize();
		const gy = new THREE.Vector3().crossVectors(ngp, gx);
		const mwN = 10000;
		const mpos = new Float32Array(mwN * 3), mcol = new Float32Array(mwN * 3), msize = new Float32Array(mwN);
		let seed = 11;
		const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
		const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(TAU * rnd());
		for (let i = 0; i < mwN; i++) {
			let l = rnd() * TAU;
			if (rnd() < 0.46) l = gauss() * 0.68;
			const nearCenter = Math.exp(-Math.pow(Math.atan2(Math.sin(l), Math.cos(l)) / 0.8, 2));
			const b = gauss() * (3.4 + 7.2 * nearCenter) * DEG;
			v.copy(gx)
				.multiplyScalar(Math.cos(b) * Math.cos(l))
				.addScaledVector(gy, Math.cos(b) * Math.sin(l))
				.addScaledVector(ngp, Math.sin(b))
				.toArray(mpos, i * 3);
			const k = (0.01 + 0.015 * nearCenter) * (0.6 + 0.8 * rnd());
			mcol[i * 3] = k * 0.86; mcol[i * 3 + 1] = k * 0.91; mcol[i * 3 + 2] = k * 1.04;
			msize[i] = 34 + rnd() * 46;
		}
		const mg = new THREE.BufferGeometry();
		mg.setAttribute('position', new THREE.BufferAttribute(mpos, 3));
		mg.setAttribute('aColor', new THREE.BufferAttribute(mcol, 3));
		mg.setAttribute('aSize', new THREE.BufferAttribute(msize, 1));
		this.milky = new THREE.Points(mg, starMat);
		this.milky.frustumCulled = false;
		this.starFrame.add(this.milky);

		// Líneas de constelaciones
		const segs = [];
		for (const line of data.lines) {
			for (let i = 0; i + 3 < line.length; i += 2) {
				eqToEclJ2000(line[i], line[i + 1], v); segs.push(v.x, v.y, v.z);
				eqToEclJ2000(line[i + 2], line[i + 3], v); segs.push(v.x, v.y, v.z);
			}
		}
		const lg = new THREE.BufferGeometry();
		lg.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
		this.lineUniforms = { ...this.uniforms, uColor: { value: new THREE.Color(0.18, 0.28, 0.5) } };
		this.cLines = new THREE.LineSegments(
			lg,
			new THREE.ShaderMaterial({
				uniforms: this.lineUniforms,
				vertexShader: LINE_VS,
				fragmentShader: LINE_FS,
				blending: THREE.AdditiveBlending,
				depthWrite: false,
				transparent: true
			})
		);
		this.cLines.frustumCulled = false;
		this.starFrame.add(this.cLines);

		// Etiquetas de constelaciones y estrellas de 1.ª magnitud
		this.labels = [];
		this.consLabels = [];
		for (const [es, , ra, dec] of data.cons) {
			const enName = CONS_EN[es] || es;
			const s = labelSprite(isEn() ? enName : es, '', '#92addf', 1.2);
			s.userData.dir = eqToEclJ2000(ra, dec, new THREE.Vector3());
			s.userData.esText = es;
			s.userData.enText = enName;
			this.starFrame.add(s);
			this.labels.push(s);
			this.consLabels.push(s);
		}
		this.starDirs = {};
		for (const [name, ra, dec, mag] of data.named) {
			this.starDirs[name] = eqToEclJ2000(ra, dec, new THREE.Vector3());
			if (mag > 1.55) continue;
			const s = labelSprite(name, '', '#dde4f8', 0.88);
			s.userData.dir = this.starDirs[name].clone().multiplyScalar(0.994);
			s.userData.offsetDown = true;
			this.starFrame.add(s);
			this.labels.push(s);
		}
		this.starDirs.Pleiades = eqToEclJ2000(56.75, 24.12, new THREE.Vector3());

		// Banda dorada de la Eclíptica graduada cada 30°
		const ep = [];
		for (let i = 0; i <= 360; i += 2) { eclVec(i, 0, 1, v); ep.push(v.x, v.y, v.z); }
		for (let i = 0; i < 360; i += 30) {
			eclVec(i, -1.8, 1, v); ep.push(v.x, v.y, v.z);
			eclVec(i, 1.8, 1, v); ep.push(v.x, v.y, v.z);
		}
		const eclPts = [];
		for (let i = 0; i < 180; i++) {
			eclPts.push(ep[i * 3], ep[i * 3 + 1], ep[i * 3 + 2], ep[(i + 1) * 3], ep[(i + 1) * 3 + 1], ep[(i + 1) * 3 + 2]);
		}
		for (let k = 181 * 3; k < ep.length; k++) eclPts.push(ep[k]);
		const eg = new THREE.BufferGeometry();
		eg.setAttribute('position', new THREE.Float32BufferAttribute(eclPts, 3));
		this.eclUniforms = { ...this.uniforms, uColor: { value: new THREE.Color(0.62, 0.48, 0.18) } };
		this.ecliptic = new THREE.LineSegments(
			eg,
			new THREE.ShaderMaterial({
				uniforms: this.eclUniforms,
				vertexShader: LINE_VS,
				fragmentShader: LINE_FS,
				blending: THREE.AdditiveBlending,
				depthWrite: false,
				transparent: true
			})
		);
		this.ecliptic.frustumCulled = false;
		this.eclFrame.add(this.ecliptic);

		this.zodiacLabels = [];
		ZODIAC.forEach((z, i) => {
			const s = labelSprite(`${z.sym} ${z.gr}`, z.name, '#eccb7c', 1.32);
			s.userData.dir = eclVec(i * 30 + 15, -3.4, 1);
			s.userData.zodiacIdx = i;
			this.eclFrame.add(s);
			this.labels.push(s);
			this.zodiacLabels.push(s);
		});

		// Sol + Corona de Eclipse Solar (GLSL billboard) + Luna 3D + 5 Planetas
		this.bodies = {};
		const sunGlow = new THREE.Sprite(
			new THREE.SpriteMaterial({
				map: glowTexture('rgba(255,255,242,1)', 'rgba(255,200,85,0.58)'),
				blending: THREE.AdditiveBlending,
				depthWrite: false,
				transparent: true
			})
		);
		sunGlow.userData.size = 1.55;
		this.bodies.sun = sunGlow;

		// Corona Solar Perlada + Anillo de Diamante durante eclipses solares
		this.coronaUniforms = { uEclipse: { value: 0 }, uTime: this.uniforms.uTime };
		this.coronaMesh = new THREE.Mesh(
			new THREE.PlaneGeometry(2.6, 2.6),
			new THREE.ShaderMaterial({
				uniforms: this.coronaUniforms,
				vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
				fragmentShader: CORONA_FS,
				transparent: true,
				depthWrite: false,
				blending: THREE.AdditiveBlending
			})
		);
		this.coronaMesh.visible = false;
		this.sceneCorona = this.coronaMesh;
		this.root.add(this.coronaMesh);

		this.moonUniforms = {
			uSunDir: { value: new THREE.Vector3(1, 0, 0) },
			uRed: { value: 0 },
			uSolarOcc: { value: 0 },
			uHorizonY: this.uniforms.uHorizonY
		};
		const moon = new THREE.Mesh(
			new THREE.SphereGeometry(0.18, 32, 24),
			new THREE.ShaderMaterial({
				uniforms: this.moonUniforms,
				transparent: true,
				vertexShader: 'varying vec3 vN; varying vec3 vL; varying vec3 vW; void main(){ vN = normalize(mat3(modelMatrix)*normal); vL = position; vW=(modelMatrix*vec4(position,1.0)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.0);}',
				fragmentShader: `
					uniform vec3 uSunDir; uniform float uRed; uniform float uSolarOcc; uniform float uHorizonY;
					varying vec3 vN; varying vec3 vL; varying vec3 vW;
					float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
					void main() {
						float lit = smoothstep(-0.04, 0.14, dot(normalize(vN), normalize(uSunDir)));
						float maria = 0.80 + 0.20 * h(floor(vL * 38.0));
						vec3 day = vec3(0.94, 0.93, 0.89) * maria;
						// Luna de Sangre determinista cuando entra en la umbra terrestre
						vec3 blood = vec3(0.82, 0.20, 0.08) * maria;
						day = mix(day, blood, uRed);
						vec3 darkSide = mix(vec3(0.038, 0.042, 0.062), vec3(0.28, 0.06, 0.03), uRed * 0.7);
						vec3 c = mix(darkSide, day, lit);
						c = mix(c, vec3(0.01, 0.012, 0.02), uSolarOcc * 0.92);
						float a = smoothstep(uHorizonY - 0.05, uHorizonY + 0.38, vW.y);
						gl_FragColor = vec4(c, a);
					}`
			})
		);
		this.bodies.moon = moon;

		const moonHalo = new THREE.Sprite(
			new THREE.SpriteMaterial({
				map: glowTexture('rgba(225,235,255,0.52)', 'rgba(160,185,255,0.14)'),
				blending: THREE.AdditiveBlending,
				depthWrite: false,
				transparent: true
			})
		);
		moonHalo.userData.size = 0.95;
		this.bodies.moonHalo = moonHalo;

		for (const p of PLANETS) {
			const col = new THREE.Color(p.color);
			const s = new THREE.Sprite(
				new THREE.SpriteMaterial({
					map: glowTexture('rgba(255,255,255,1)', `rgba(${(col.r * 255) | 0},${(col.g * 255) | 0},${(col.b * 255) | 0},0.55)`),
					blending: THREE.AdditiveBlending,
					depthWrite: false,
					transparent: true
				})
			);
			s.userData.size = { mercury: 0.34, venus: 0.58, mars: 0.44, jupiter: 0.54, saturn: 0.42 }[p.id];
			this.bodies[p.id] = s;
		}
		for (const b of Object.values(this.bodies)) {
			if (b.isSprite) b.scale.setScalar(b.userData.size);
			this.eclFrame.add(b);
		}

		this.bodyLabels = {};
		const names = {
			sun: [t('sunLabel'), 'ΗΛΙΟΣ'],
			moon: [t('moonLabel'), 'ΣΕΛΗΝΗ'],
			...Object.fromEntries(PLANETS.map((p) => [p.id, [p.name, p.gr]]))
		};
		for (const [id, [locName, gr]] of Object.entries(names)) {
			const s = labelSprite(locName, gr, id === 'sun' ? '#ffd98a' : '#f5edd8', 1.12);
			s.userData.gr = gr;
			this.eclFrame.add(s);
			this.bodyLabels[id] = s;
		}

		this.buildRetroTrail();

		this._h = new THREE.Matrix4();
		this._t = new THREE.Matrix4();
		this._v = new THREE.Vector3();
		this._w = new THREE.Vector3();
	}

	/* ---------------- Hilos de Luz Aguja → Astro ---------------- */
	buildSightlines() {
		this.sightGroup = new THREE.Group();
		this.sightLines = {};
		const targets = [
			['sun', 0xffcf54, 'solar'],
			['moon', 0xdde8ff, 'lunar'],
			...PLANETS.map((p) => [p.id, p.color, 'cosmos'])
		];
		for (const [id, hex, train] of targets) {
			const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
			const mat = new THREE.LineBasicMaterial({
				color: hex,
				transparent: true,
				opacity: 0.22,
				blending: THREE.AdditiveBlending,
				depthWrite: false
			});
			const line = new THREE.Line(geo, mat);
			line.frustumCulled = false;
			line.userData = { id, train };
			this.sightGroup.add(line);
			this.sightLines[id] = line;
		}
	}

	attachSightlinesToScene(scene) {
		scene.add(this.sightGroup);
	}

	setMode(mode) {
		this.mode = mode;
		this.room.visible = mode === 'vr';
		this.arGroup.visible = mode === 'ar';
		const c = this.cfg[mode];
		this.R = c.R;
		this.center = c.center;
		this.uniforms.uHorizonY.value = c.center.y + this.root.position.y;
		this.lineUniforms.uColor.value.setRGB(...(mode === 'ar' ? [0.28, 0.42, 0.68] : [0.18, 0.28, 0.5]));
		for (const s of this.labels) s.userData.scaleK = mode === 'ar' ? 0.52 : 1;
	}

	setLabelsVisible(v) {
		this.labelsVisible = v;
	}

	refreshLanguage() {
		const en = isEn();
		for (const s of this.consLabels || []) {
			paintLabelCanvas(s.userData.canvas, en ? s.userData.enText : s.userData.esText, '', s.userData.color);
			s.material.map.needsUpdate = true;
		}
		for (const s of this.zodiacLabels || []) {
			const z = ZODIAC[s.userData.zodiacIdx];
			paintLabelCanvas(s.userData.canvas, `${z.sym} ${z.gr}`, z.name, s.userData.color);
			s.material.map.needsUpdate = true;
		}
		for (const [id, s] of Object.entries(this.bodyLabels || {})) {
			const locName = id === 'sun' ? t('sunLabel') : id === 'moon' ? t('moonLabel') : PLANETS.find((p) => p.id === id)?.name || id;
			paintLabelCanvas(s.userData.canvas, locName, s.userData.gr, s.userData.color);
			s.material.map.needsUpdate = true;
		}
	}

	update(s, jdSky, dt, xrPixelScale, camera, mech) {
		this.uniforms.uTime.value += dt;
		this.uniforms.uPx.value = xrPixelScale;
		const cW = this._w.copy(this.center).add(this.root.position);
		this.uniforms.uHorizonY.value = cW.y;

		const lst = (gmst(jdSky) + SITE.lon) * DEG;
		const eps = obliquity(s.jd) * DEG, pA = precession(s.jd) * DEG;
		const R = this.R;

		this._h.copy(MAP)
			.multiply(this._t.makeRotationY((SITE.lat - 90) * DEG))
			.multiply(this._t.makeRotationZ(-lst));
		const base = new THREE.Matrix4()
			.makeTranslation(this.center.x, this.center.y, this.center.z)
			.multiply(new THREE.Matrix4().makeScale(R, R, R))
			.multiply(this._h)
			.multiply(this._t.makeRotationX(eps));
		this.eclFrame.matrix.copy(base);
		this.starFrame.matrix.copy(base).multiply(this._t.makeRotationZ(pA));
		this.eclFrame.matrixWorldNeedsUpdate = this.starFrame.matrixWorldNeedsUpdate = true;

		const place = (obj, lon, lat, r = 0.97) => eclVec(lon, lat, r, obj.position);
		const inv = 1 / R;
		place(this.bodies.sun, s.sun, 0, 0.972);
		place(this.bodies.moon, s.moon, s.moonLat, 0.955);
		place(this.bodies.moonHalo, s.moon, s.moonLat, 0.96);
		for (const p of PLANETS) place(this.bodies[p.id], s.planets[p.id], 0, 0.966);

		for (const b of Object.values(this.bodies)) {
			if (b.isSprite) b.scale.setScalar(b.userData.size * inv * (this.mode === 'ar' ? 0.62 : 1));
			else b.scale.setScalar(inv * (this.mode === 'ar' ? 0.72 : 1));
		}
		for (const [id, l] of Object.entries(this.bodyLabels)) {
			const lon = id === 'sun' ? s.sun : id === 'moon' ? s.moon : s.planets[id];
			const lat = id === 'moon' ? s.moonLat : 0;
			place(l, lon, lat - 2.6, 0.948);
		}

		this.root.updateMatrixWorld(true);
		const sunW = this.bodies.sun.getWorldPosition(new THREE.Vector3());
		const moonW = this.bodies.moon.getWorldPosition(new THREE.Vector3());
		this.moonUniforms.uSunDir.value.copy(sunW).sub(moonW).normalize();

		// Fenómenos continuos de Eclipse Solar y Lunar
		const solarEc = s.solarEclipse || 0;
		const lunarEc = s.lunarEclipse || 0;
		this.domeUniforms.uSolarEclipse.value = solarEc;
		this.seaUniforms.uEclipse.value = solarEc;
		this.moonUniforms.uRed.value = lunarEc;
		this.moonUniforms.uSolarOcc.value = solarEc;
		this.bodies.moonHalo.material.color.setRGB(1, 1 - 0.55 * lunarEc, 1 - 0.7 * lunarEc);

		const sinAlt = (sunW.y - cW.y) / R;
		const day = THREE.MathUtils.smoothstep(sinAlt, -0.12, 0.1);
		this.domeUniforms.uDay.value = day;
		// Durante un eclipse solar las estrellas brillan incluso en pleno día
		this.uniforms.uFade.value = 1 - 0.92 * day * (1 - 0.95 * solarEc);

		// Corona solar perlada mirando a cámara cuando el Sol está sobre el horizonte y hay eclipse
		if (solarEc > 0.04 && sunW.y > cW.y - 0.1 && camera) {
			this.coronaMesh.visible = true;
			this.root.worldToLocal(this.coronaMesh.position.copy(sunW));
			this.coronaMesh.lookAt(camera.getWorldPosition(this._v));
			const sc = this.mode === 'ar' ? 1.1 : 2.35;
			this.coronaMesh.scale.setScalar(sc);
			this.coronaUniforms.uEclipse.value = solarEc;
			this.bodies.sun.material.opacity = Math.max(0.08, 1 - solarEc * 0.92);
		} else {
			this.coronaMesh.visible = false;
			this.bodies.sun.material.opacity = THREE.MathUtils.clamp((sunW.y - cW.y + 0.05) / 0.4, 0, 1);
		}

		for (const l of this.labels) {
			l.position.copy(l.userData.dir);
			if (l.userData.offsetDown) l.position.multiplyScalar(0.99);
		}
		const allLabels = this.labels.concat(Object.values(this.bodyLabels));
		for (const l of allLabels) {
			const k = (l.userData.scaleK || 1) * inv;
			if (!l.userData.w) {
				l.userData.w = l.scale.x;
				l.userData.h = l.scale.y;
			}
			l.scale.set(l.userData.w * k, l.userData.h * k, 1);
			const wy = l.getWorldPosition(this._v).y;
			const a = THREE.MathUtils.clamp((wy - cW.y - 0.04) / 0.48, 0, 1);
			const isBody = Object.values(this.bodyLabels).includes(l);
			l.material.opacity = (isBody || this.labelsVisible ? 1 : 0) * a * l.userData.baseOpacity * (isBody ? 1 : 1 - 0.8 * day * (1 - solarEc));
			l.visible = l.material.opacity > 0.01;
		}
		for (const [id, b] of Object.entries(this.bodies)) {
			if (!b.isSprite || id === 'sun') continue;
			const wy = b.getWorldPosition(this._v).y;
			b.material.opacity = THREE.MathUtils.clamp((wy - cW.y + 0.05) / 0.4, 0, 1);
		}

		// Animar braseros y pavesas en modo VR
		if (this.room.visible) {
			const t = this.uniforms.uTime.value;
			this.flames.forEach((f, i) => {
				const k = 0.86 + 0.14 * Math.sin(t * 8.7 + i * 2.1) * Math.sin(t * 5.1 + i);
				f.scale.setScalar(0.62 * k);
				if (f.userData.light) f.userData.light.intensity = 6.5 * k;
			});
			const arr = this.emberGeo.attributes.position.array;
			for (let i = 0; i < this.emberSeeds.length; i++) {
				const es = this.emberSeeds[i];
				const age = ((t * es.speed + es.phase) % 1.0);
				arr[i * 3] = es.bx + Math.sin(t * 2.1 + es.phase) * 0.14 + es.drift * age;
				arr[i * 3 + 1] = 1.32 + age * 1.45;
				arr[i * 3 + 2] = es.bz + Math.cos(t * 1.8 + es.phase) * 0.14;
			}
			this.emberGeo.attributes.position.needsUpdate = true;
		}

		// Actualizar hilos de luz celeste (puntero del mecanismo → astro en la cúpula)
		if (mech) this.updateSightlines(mech, cW.y);
	}

	updateSightlines(mech, horizonY) {
		this.sightGroup.visible = this.sightlinesVisible && (mech.doorOpen > 0.35 || mech.coreFree);
		if (!this.sightGroup.visible) return;
		const pA = new THREE.Vector3(), pB = new THREE.Vector3();
		for (const [id, line] of Object.entries(this.sightLines)) {
			const body = this.bodies[id];
			if (!body || !mech.getPointerTipWorld(id, pA)) {
				line.visible = false;
				continue;
			}
			body.getWorldPosition(pB);
			const above = pB.y > horizonY + 0.02;
			line.visible = above;
			if (!above) continue;
			const pos = line.geometry.attributes.position;
			pos.setXYZ(0, pA.x, pA.y, pA.z);
			pos.setXYZ(1, pB.x, pB.y, pB.z);
			pos.needsUpdate = true;
			const focusMatch = mech.activeTrain === 'all' || mech.activeTrain === line.userData.train;
			line.material.opacity = focusMatch ? (id === 'sun' || id === 'moon' ? 0.38 : 0.25) : 0.05;
		}
	}

	worldPositionOf(id, out = new THREE.Vector3()) {
		if (this.bodies[id]) return this.bodies[id].getWorldPosition(out);
		const dir = this.starDirs[id];
		if (dir) return out.copy(dir).applyMatrix4(this.starFrame.matrixWorld);
		return null;
	}

	/* ---------------- Traza 3D del Lazo Retrógrado Planetario (Logro 4) ---------------- */
	buildRetroTrail() {
		this.retroTrailGroup = new THREE.Group();
		this.retroTrailGroup.visible = false;
		this.eclFrame.add(this.retroTrailGroup);

		this.retroFullLine = new THREE.Line(
			new THREE.BufferGeometry(),
			new THREE.LineBasicMaterial({
				color: 0xffb469,
				transparent: true,
				opacity: 0.44,
				blending: THREE.AdditiveBlending,
				depthWrite: false
			})
		);
		this.retroLoopLine = new THREE.Line(
			new THREE.BufferGeometry(),
			new THREE.LineBasicMaterial({
				color: 0xff5e42,
				transparent: true,
				opacity: 0.96,
				blending: THREE.AdditiveBlending,
				depthWrite: false
			})
		);
		const stTex = glowTexture('rgba(255,250,220,1)', 'rgba(255,110,60,0.65)');
		const mkStation = () => {
			const sp = new THREE.Sprite(
				new THREE.SpriteMaterial({
					map: stTex,
					blending: THREE.AdditiveBlending,
					depthWrite: false,
					transparent: true
				})
			);
			sp.scale.setScalar(0.055);
			sp.visible = false;
			return sp;
		};
		this.retroStation1 = mkStation();
		this.retroStation2 = mkStation();
		this.retroTrailGroup.add(this.retroFullLine, this.retroLoopLine, this.retroStation1, this.retroStation2);
	}

	setRetroTrail(points, hexColor = 0xff6e4a) {
		if (!this.retroTrailGroup) return;
		if (!Array.isArray(points) || points.length < 4) {
			this.retroTrailGroup.visible = false;
			return;
		}
		const fullPts = [];
		const retroPts = [];
		let st1 = null, st2 = null;
		for (let i = 0; i < points.length; i++) {
			const pt = points[i];
			const v = eclVec(pt.lon, pt.lat, 0.962, new THREE.Vector3());
			fullPts.push(v);
			if (pt.spd < 0) {
				retroPts.push(v.clone());
				if (!st1) st1 = v.clone();
				st2 = v.clone();
			}
		}
		this.retroFullLine.geometry.dispose();
		this.retroFullLine.geometry = new THREE.BufferGeometry().setFromPoints(fullPts);
		this.retroFullLine.material.color.setHex(hexColor);

		this.retroLoopLine.geometry.dispose();
		this.retroLoopLine.geometry = new THREE.BufferGeometry().setFromPoints(retroPts.length >= 2 ? retroPts : fullPts.slice(0, 2));
		this.retroLoopLine.material.color.setHex(hexColor);
		this.retroLoopLine.visible = retroPts.length >= 2;

		if (st1 && st2) {
			this.retroStation1.position.copy(st1);
			this.retroStation2.position.copy(st2);
			this.retroStation1.visible = this.retroStation2.visible = true;
		} else {
			this.retroStation1.visible = this.retroStation2.visible = false;
		}
		this.retroTrailGroup.visible = true;
	}
}
