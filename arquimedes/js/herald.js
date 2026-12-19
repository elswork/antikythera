/**
 * herald.js — Heraldo Celeste: Estelas astrolábicas luminosas 3D + Anillos y haces guía hacia la cúpula + Crónica DOM.
 *
 * Cada evento calculado por el mecanismo brota en el arco celeste superior como una cartela dorada translúcida
 * sin tapar jamás el mecanismo en tus manos, traza un filamento de luz hasta el astro protagonista en la bóveda
 * y hace latir una doble onda luminosa sobre él. En escritorio/móvil también permite pulsar una notificación
 * para viajar en el tiempo al instante exacto de ese fenómeno.
 */

import * as THREE from 'three';
import { formatDate } from './cosmos.js?v=20261219d';
import { glowTexture } from './tholos.js?v=20261219d';
import { t } from './i18n.js?v=20261219d';

const LIFE = { in: 0.65, hold: [4.0, 4.8, 5.8, 7.8], out: 1.35 };

function doubleRingTexture() {
	const c = document.createElement('canvas');
	c.width = c.height = 256;
	const ctx = c.getContext('2d');
	for (const [r0, r1, a] of [[84, 124, 1.0], [46, 68, 0.55]]) {
		const g = ctx.createRadialGradient(128, 128, r0, 128, 128, r1);
		g.addColorStop(0, 'rgba(255,255,255,0)');
		g.addColorStop(0.5, `rgba(255,255,255,${a})`);
		g.addColorStop(1, 'rgba(255,255,255,0)');
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, 256, 256);
	}
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
}

function drawEmblem(ctx, kind, color) {
	ctx.strokeStyle = color;
	ctx.fillStyle = color;
	ctx.lineWidth = 5.5;
	ctx.beginPath();
	if (kind === 'eclipse-solar') {
		// Corona radiante + disco negro ocultador
		for (let i = 0; i < 16; i++) {
			const a = (i / 16) * Math.PI * 2;
			const rOut = i % 2 === 0 ? 74 : 58;
			ctx.moveTo(Math.cos(a) * 44, Math.sin(a) * 44);
			ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
		}
		ctx.stroke();
		ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
		ctx.fillStyle = '#060913';
		ctx.beginPath(); ctx.arc(0, 0, 39, 0, Math.PI * 2); ctx.fill();
	} else if (kind === 'eclipse-lunar' || kind === 'full' || kind === 'new') {
		ctx.arc(0, 0, 50, 0, Math.PI * 2);
		if (kind === 'new') ctx.stroke();
		else ctx.fill();
		if (kind === 'eclipse-lunar') {
			ctx.fillStyle = 'rgba(155, 28, 12, 0.68)';
			ctx.beginPath(); ctx.arc(-14, 0, 50, 0, Math.PI * 2); ctx.fill();
		}
	} else if (kind === 'season') {
		ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
		for (let i = 0; i < 12; i++) {
			const a = (i / 12) * Math.PI * 2;
			ctx.moveTo(Math.cos(a) * 40, Math.sin(a) * 40);
			ctx.lineTo(Math.cos(a) * 64, Math.sin(a) * 64);
		}
		ctx.stroke();
	} else if (kind === 'games') {
		// Corona de laurel panhelénica estilizada
		ctx.arc(0, 4, 52, Math.PI * 0.2, Math.PI * 0.8, true);
		ctx.stroke();
		for (let i = -3; i <= 3; i++) {
			if (i === 0) continue;
			const a = -Math.PI / 2 + i * 0.36;
			ctx.beginPath();
			ctx.ellipse(Math.cos(a) * 52, 4 + Math.sin(a) * 52, 11, 5, a, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (kind === 'cycle') {
		// Espiral áurea del mecanismo
		ctx.beginPath();
		for (let t = 0; t <= Math.PI * 5; t += 0.12) {
			const r = 12 + t * 3.4;
			const x = Math.cos(t) * r, y = Math.sin(t) * r;
			if (t === 0) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		}
		ctx.stroke();
	} else {
		// Estrella / epiciclo planetario de 8 puntas
		for (let i = 0; i < 8; i++) {
			const a = (i / 8) * Math.PI * 2;
			const len = i % 2 === 0 ? 64 : 34;
			ctx.moveTo(0, 0);
			ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
		}
		ctx.stroke();
		ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
	}
}

function fitText(ctx, text, x, y, maxW) {
	const m = ctx.font.match(/(\d+)px/);
	if (m) {
		let px = +m[1];
		const min = Math.round(px * 0.64);
		while (ctx.measureText(text).width > maxW && px > min) {
			px -= 2;
			ctx.font = ctx.font.replace(/\d+px/, px + 'px');
		}
	}
	let t = text;
	while (ctx.measureText(t).width > maxW && t.length > 4) t = t.slice(0, -2);
	if (t !== text) t = t.slice(0, -1) + '…';
	ctx.fillText(t, x, y);
}

function steleCanvas(ev) {
	const W = 1100, H = 310, c = document.createElement('canvas');
	c.width = W; c.height = H;
	const ctx = c.getContext('2d');
	const accent = ev.color || '#f2d98d';

	// Cartela astrolábica con doble filete luminoso
	ctx.beginPath();
	ctx.roundRect(12, 12, W - 24, H - 24, 42);
	const g = ctx.createLinearGradient(0, 0, W, H);
	g.addColorStop(0, 'rgba(12, 18, 36, 0.93)');
	g.addColorStop(0.5, 'rgba(18, 25, 48, 0.90)');
	g.addColorStop(1, 'rgba(8, 12, 26, 0.94)');
	ctx.fillStyle = g;
	ctx.fill();

	ctx.lineWidth = 5;
	ctx.strokeStyle = accent;
	ctx.shadowColor = accent;
	ctx.shadowBlur = 26;
	ctx.stroke();
	ctx.shadowBlur = 0;

	ctx.beginPath();
	ctx.roundRect(24, 24, W - 48, H - 48, 32);
	ctx.lineWidth = 1.6;
	ctx.strokeStyle = 'rgba(242, 217, 141, 0.36)';
	ctx.stroke();

	ctx.save();
	ctx.translate(142, H / 2);
	drawEmblem(ctx, ev.kind, accent);
	ctx.restore();

	ctx.textBaseline = 'alphabetic';
	ctx.fillStyle = '#fff8e6';
	ctx.font = '700 56px "Plus Jakarta Sans", system-ui, sans-serif';
	fitText(ctx, ev.title, 262, 102, W - 305);

	ctx.fillStyle = accent;
	ctx.font = '600 39px "Noto Serif", Georgia, serif';
	fitText(ctx, ev.gr || '', 262, 168, W - 305);

	ctx.fillStyle = 'rgba(230, 226, 214, 0.86)';
	ctx.font = '500 32px "Plus Jakarta Sans", system-ui, sans-serif';
	fitText(ctx, `${formatDate(ev.jd)}  ·  ${ev.detail || ''}`, 262, 236, W - 305);
	return c;
}

export class CelestialHerald {
	constructor(scene, tholos, sound, domContainer, onJumpToJD) {
		this.scene = scene;
		this.tholos = tholos;
		this.sound = sound;
		this.dom = domContainer;
		this.onJumpToJD = onJumpToJD;
		this.enabled = true;
		this.active = [];
		this.queue = [];
		this.glowTex = glowTexture('rgba(255,255,255,0.88)', 'rgba(255,220,140,0.22)');
		this.ringTex = doubleRingTexture();
		this._v = new THREE.Vector3();
	}

	setEnabled(on) {
		this.enabled = !!on;
		if (!this.enabled) {
			this.purgeNow();
		}
		if (this.dom) this.dom.hidden = !this.enabled;
	}

	purgeNow() {
		this.queue.length = 0;
		for (const a of this.active) {
			this.scene.remove(a.group);
			if (a.ring) this.scene.remove(a.ring);
			if (a.tether) {
				this.scene.remove(a.tether);
				a.tether.geometry.dispose();
				a.tether.material.dispose();
			}
			a.panel.material.map.dispose();
			a.panel.material.dispose();
			a.glow.material.dispose();
			a.panel.geometry.dispose();
			a.glow.geometry.dispose();
			if (a.ring) a.ring.material.dispose();
		}
		this.active.length = 0;
		if (this.dom) this.dom.replaceChildren();
	}

	push(ev) {
		if (!this.enabled) return;
		this.queue.push(ev);
		this.queue.sort((a, b) => b.pri - a.pri);
		if (this.queue.length > 5) this.queue.length = 5;
		this.spawnDomToast(ev);
	}

	spawnDomToast(ev) {
		if (!this.dom) return;
		const el = document.createElement('button');
		el.type = 'button';
		el.className = 'toast';
		el.style.setProperty('--c', ev.color || '#f2d98d');
		el.title = t('toastJumpTitle');

		const strong = document.createElement('strong');
		strong.textContent = ev.title;
		const gr = document.createElement('span');
		gr.className = 'gr';
		gr.textContent = ev.gr || '';
		const small = document.createElement('small');
		small.textContent = `${formatDate(ev.jd)} · ${ev.detail || ''}`;
		el.append(strong, gr, small);

		el.addEventListener('click', () => {
			if (this.onJumpToJD) this.onJumpToJD(ev.jd, ev.train);
		});

		this.dom.prepend(el);
		const holdMs = 4500 + ev.pri * 900;
		setTimeout(() => el.classList.add('out'), holdMs);
		setTimeout(() => el.remove(), holdMs + 1300);
		while (this.dom.children.length > 4) this.dom.lastChild.remove();
	}

	freeSlot() {
		const used = new Set(this.active.map((a) => a.slot));
		for (let i = 0; i < 3; i++) if (!used.has(i)) return i;
		return 0;
	}

	spawn3D(ev, camera) {
		if (!this.enabled) return;
		const tex = new THREE.CanvasTexture(steleCanvas(ev));
		tex.colorSpace = THREE.SRGBColorSpace;
		const group = new THREE.Group();

		const isAR = this.tholos.mode === 'ar';
		const wPlane = isAR ? 1.15 : 2.35;
		const hPlane = wPlane * (310 / 1100);

		// depthTest: true garantiza que el mecanismo, el pedestal y el menú 3D SIEMPRE queden por delante sin ser tapados
		const panel = new THREE.Mesh(
			new THREE.PlaneGeometry(wPlane, hPlane),
			new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false, opacity: 0 })
		);

		const glow = new THREE.Mesh(
			new THREE.PlaneGeometry(wPlane * 1.5, hPlane * 2.1),
			new THREE.MeshBasicMaterial({
				map: this.glowTex,
				color: new THREE.Color(ev.color || '#f2d98d'),
				transparent: true,
				blending: THREE.AdditiveBlending,
				depthTest: true,
				depthWrite: false,
				opacity: 0
			})
		);
		glow.position.z = -0.02;
		group.add(glow, panel);

		// Colocar en segundo plano sobre el horizonte alto de la cúpula (~6.0 m en VR, ~2.8 m en AR), elevado sobre el mecanismo
		const head = camera.getWorldPosition(new THREE.Vector3());
		const dir = camera.getWorldDirection(new THREE.Vector3());
		dir.y = 0;
		if (dir.lengthSq() < 1e-4) dir.set(0, 0, -1);
		dir.normalize();
		const slot = this.freeSlot();
		const side = new THREE.Vector3(-dir.z, 0, dir.x);
		const distBg = isAR ? 2.85 : 6.2;
		const lateral = (slot === 0 ? 0 : slot === 1 ? -2.05 : 2.05) * (isAR ? 0.55 : 1.0);

		group.position.copy(head).addScaledVector(dir, distBg).addScaledVector(side, lateral);
		group.position.y = head.y + (isAR ? 0.68 : 1.12) + (slot === 0 ? 0.0 : 0.44);
		group.lookAt(head.x, head.y + 0.15, head.z);
		this.scene.add(group);

		// Anillo doble pulsante + filamento guía en segundo plano (con depthTest: true)
		let ring = null, tether = null;
		const target = ev.body || ev.star;
		if (target && this.tholos.worldPositionOf(target, this._v)) {
			ring = new THREE.Sprite(
				new THREE.SpriteMaterial({
					map: this.ringTex,
					color: new THREE.Color(ev.color || '#ffffff'),
					blending: THREE.AdditiveBlending,
					transparent: true,
					depthWrite: false,
					depthTest: true,
					opacity: 0
				})
			);
			this.scene.add(ring);

			const tGeo = new THREE.BufferGeometry().setFromPoints([group.position.clone(), this._v.clone()]);
			tether = new THREE.Line(
				tGeo,
				new THREE.LineBasicMaterial({
					color: new THREE.Color(ev.color || '#f2d98d'),
					transparent: true,
					opacity: 0,
					blending: THREE.AdditiveBlending,
					depthTest: true,
					depthWrite: false
				})
			);
			tether.frustumCulled = false;
			this.scene.add(tether);
		}

		this.active.push({ ev, group, panel, glow, ring, tether, slot, age: 0, hold: LIFE.hold[ev.pri] || 5, target });
		this.sound?.chime(ev.pri);
	}

	update(dt, camera) {
		while (this.queue.length && this.active.length < 3) {
			this.spawn3D(this.queue.shift(), camera);
		}
		const cW = this.tholos.center.clone().add(this.tholos.root.position);
		for (let i = this.active.length - 1; i >= 0; i--) {
			const a = this.active[i];
			a.age += dt;
			const total = LIFE.in + a.hold + LIFE.out;
			let alpha;
			if (a.age < LIFE.in) alpha = a.age / LIFE.in;
			else if (a.age < LIFE.in + a.hold) alpha = 1;
			else alpha = Math.max(0, 1 - (a.age - LIFE.in - a.hold) / LIFE.out);

			const ease = alpha * alpha * (3 - 2 * alpha);
			a.panel.material.opacity = ease;
			const pulse = 0.5 + 0.5 * Math.sin(a.age * 4.5);
			a.glow.material.opacity = ease * (0.32 + 0.36 * pulse);
			a.group.scale.setScalar(0.88 + 0.12 * ease);
			a.group.position.y += dt * 0.022;

			if (a.ring && this.tholos.worldPositionOf(a.target, this._v)) {
				const above = this._v.y > cW.y - 0.05;
				a.ring.visible = above;
				if (a.tether) a.tether.visible = above;
				if (above) {
					a.ring.position.copy(this._v);
					const k = (a.age * 0.82) % 1;
					a.ring.scale.setScalar(0.65 + k * 1.9);
					a.ring.material.opacity = ease * (1 - k) * 0.95;
					if (a.tether) {
						const pos = a.tether.geometry.attributes.position;
						pos.setXYZ(0, a.group.position.x, a.group.position.y, a.group.position.z);
						pos.setXYZ(1, this._v.x, this._v.y, this._v.z);
						pos.needsUpdate = true;
						a.tether.material.opacity = ease * 0.34;
					}
				}
			}

			if (a.age > total) {
				this.scene.remove(a.group);
				if (a.ring) this.scene.remove(a.ring);
				if (a.tether) {
					this.scene.remove(a.tether);
					a.tether.geometry.dispose();
					a.tether.material.dispose();
				}
				a.panel.material.map.dispose();
				a.panel.material.dispose();
				a.glow.material.dispose();
				a.panel.geometry.dispose();
				a.glow.geometry.dispose();
				if (a.ring) a.ring.material.dispose();
				this.active.splice(i, 1);
			}
		}
	}

	clear() {
		this.queue.length = 0;
		for (const a of this.active) a.age = Math.max(a.age, LIFE.in + a.hold);
	}
}
