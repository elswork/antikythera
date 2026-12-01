/**
 * notify.js — Notificaciones luminosas de eventos astronómicos: paneles que brotan frente a la mirada,
 * un anillo que late sobre el astro implicado en la cúpula y un tañido de bronce.
 */
import * as THREE from 'three';
import { formatDate } from './astro.js';
import { glowTexture } from './vault.js';

const LIFE = { in: 0.7, hold: [4.2, 5.0, 5.8, 7.5], out: 1.3 };

function ringTexture() {
	const c = document.createElement('canvas'); c.width = c.height = 256;
	const ctx = c.getContext('2d');
	const g = ctx.createRadialGradient(128, 128, 70, 128, 128, 126);
	g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
	ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function panelCanvas(ev) {
	const W = 1024, H = 300, c = document.createElement('canvas'); c.width = W; c.height = H;
	const ctx = c.getContext('2d');
	const r = 38;
	ctx.beginPath(); ctx.roundRect(10, 10, W - 20, H - 20, r);
	const g = ctx.createLinearGradient(0, 0, 0, H);
	g.addColorStop(0, 'rgba(14,20,38,0.92)'); g.addColorStop(1, 'rgba(6,9,20,0.92)');
	ctx.fillStyle = g; ctx.fill();
	ctx.lineWidth = 5; ctx.strokeStyle = ev.color || '#f2d98d'; ctx.shadowColor = ev.color || '#f2d98d'; ctx.shadowBlur = 24; ctx.stroke();
	ctx.shadowBlur = 0;
	// icono
	ctx.save(); ctx.translate(130, H / 2);
	ctx.strokeStyle = ev.color; ctx.fillStyle = ev.color; ctx.lineWidth = 6;
	drawIcon(ctx, ev.kind);
	ctx.restore();
	ctx.fillStyle = '#fff6df'; ctx.textBaseline = 'alphabetic';
	ctx.font = '700 58px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
	fitText(ctx, ev.title, 250, 100, W - 290);
	ctx.fillStyle = ev.color; ctx.font = '600 40px "Noto Serif", Georgia, serif';
	fitText(ctx, ev.gr, 250, 165, W - 290);
	ctx.fillStyle = 'rgba(230,225,210,0.8)'; ctx.font = '34px "Plus Jakarta Sans", system-ui, sans-serif';
	fitText(ctx, `${formatDate(ev.jd)} · ${ev.detail || ''}`, 250, 230, W - 290);
	return c;
}

function fitText(ctx, text, x, y, maxW) {
	// Primero reduce el cuerpo de letra (hasta un 65%); sólo después recorta
	const m = ctx.font.match(/(\d+)px/);
	if (m) {
		let px = +m[1];
		const min = Math.round(px * 0.65);
		while (ctx.measureText(text).width > maxW && px > min) { px -= 2; ctx.font = ctx.font.replace(/\d+px/, px + 'px'); }
	}
	let t = text;
	while (ctx.measureText(t).width > maxW && t.length > 4) t = t.slice(0, -2);
	if (t !== text) t = t.slice(0, -1) + '…';
	ctx.fillText(t, x, y);
}

function drawIcon(ctx, kind) {
	ctx.beginPath();
	if (kind === 'eclipse-solar') {
		ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.stroke();
		ctx.fillStyle = '#05070c'; ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
	} else if (kind === 'eclipse-lunar' || kind === 'full' || kind === 'new') {
		ctx.arc(0, 0, 55, 0, Math.PI * 2);
		if (kind === 'new') ctx.stroke(); else ctx.fill();
		if (kind === 'eclipse-lunar') { ctx.fillStyle = 'rgba(120,20,10,0.55)'; ctx.beginPath(); ctx.arc(-18, 0, 55, 0, Math.PI * 2); ctx.fill(); }
	} else if (kind === 'season') {
		ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
		for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.moveTo(Math.cos(a) * 44, Math.sin(a) * 44); ctx.lineTo(Math.cos(a) * 66, Math.sin(a) * 66); }
		ctx.stroke();
	} else if (kind === 'games') {
		for (const [x, y] of [[-48, -14], [0, -14], [48, -14], [-24, 16], [24, 16]]) { ctx.moveTo(x + 24, y); ctx.arc(x, y, 24, 0, Math.PI * 2); }
		ctx.stroke();
	} else if (kind === 'cycle') {
		ctx.arc(0, 0, 58, 0.3, Math.PI * 2 - 0.2); ctx.stroke();
		ctx.beginPath(); ctx.moveTo(58, -18); ctx.lineTo(70, 8); ctx.lineTo(42, 4); ctx.fill();
	} else {
		for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 64, Math.sin(a) * 64); }
		ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
	}
}

export class Notifier {
	constructor(scene, vault, domList) {
		this.scene = scene; this.vault = vault; this.dom = domList;
		this.active = []; this.queue = [];
		this.glowTex = glowTexture('rgba(255,255,255,0.9)', 'rgba(255,255,255,0.25)');
		this.ringTex = ringTexture();
		this.audio = null; this.sound = true;
		this.history = [];
		this._v = new THREE.Vector3(); this._q = new THREE.Quaternion();
	}

	push(ev) {
		this.history.unshift(ev); if (this.history.length > 40) this.history.pop();
		this.queue.push(ev);
		this.queue.sort((a, b) => b.pri - a.pri);
		if (this.queue.length > 6) this.queue.length = 6;
		if (ev.kind === 'eclipse-lunar') { this.vault.lunarEclipse = true; clearTimeout(this._lt); this._lt = setTimeout(() => { this.vault.lunarEclipse = false; }, 6000); }
		this.domToast(ev);
	}

	domToast(ev) {
		if (!this.dom) return;
		const el = document.createElement('div');
		el.className = 'toast';
		el.style.setProperty('--c', ev.color || '#f2d98d');
		el.innerHTML = `<strong></strong><span class="gr"></span><small></small>`;
		el.querySelector('strong').textContent = ev.title;
		el.querySelector('.gr').textContent = ev.gr || '';
		el.querySelector('small').textContent = `${formatDate(ev.jd)} · ${ev.detail || ''}`;
		this.dom.prepend(el);
		setTimeout(() => el.classList.add('out'), 4200 + ev.pri * 800);
		setTimeout(() => el.remove(), 5600 + ev.pri * 800);
		while (this.dom.children.length > 4) this.dom.lastChild.remove();
	}

	chime(pri) {
		if (!this.sound) return;
		try {
			this.audio = this.audio || new (window.AudioContext || window.webkitAudioContext)();
			const ac = this.audio, t0 = ac.currentTime;
			const base = [392, 523.25, 659.25, 783.99][pri] || 523.25;
			for (const [mult, amp] of [[1, 0.16], [2.76, 0.06], [5.4, 0.03]]) {
				const o = ac.createOscillator(), g = ac.createGain();
				o.type = 'sine'; o.frequency.value = base * mult;
				g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(amp, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6 / mult + 0.4);
				o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + 3);
			}
		} catch { /* sin audio */ }
	}

	spawn(ev, camera) {
		const tex = new THREE.CanvasTexture(panelCanvas(ev)); tex.colorSpace = THREE.SRGBColorSpace;
		const group = new THREE.Group();
		const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.4), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, opacity: 0 }));
		panel.renderOrder = 1001;
		const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.95), new THREE.MeshBasicMaterial({ map: this.glowTex, color: new THREE.Color(ev.color || '#f2d98d'), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, opacity: 0 }));
		glow.position.z = -0.01; glow.renderOrder = 1000;
		group.add(glow, panel);
		// Delante de la mirada (sólo el giro horizontal), escalonado según los paneles visibles
		const head = camera.getWorldPosition(new THREE.Vector3());
		const dir = camera.getWorldDirection(new THREE.Vector3()); dir.y = 0;
		if (dir.lengthSq() < 1e-4) dir.set(0, 0, -1);
		dir.normalize();
		const slot = this.freeSlot();
		const side = new THREE.Vector3(-dir.z, 0, dir.x);
		group.position.copy(head).addScaledVector(dir, 2.4).addScaledVector(side, (slot % 2 ? 0.25 : -0.25) * (slot > 0 ? 1 : 0));
		group.position.y = head.y + 0.42 + slot * 0.46;
		group.lookAt(head.x, group.position.y - 0.2, head.z);
		this.scene.add(group);
		// Anillo pulsante sobre el astro implicado
		let ring = null;
		const target = ev.body || ev.star;
		if (target && this.vault.worldPositionOf(target, this._v)) {
			ring = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.ringTex, color: new THREE.Color(ev.color || '#ffffff'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
			ring.renderOrder = 999;
			this.scene.add(ring);
		}
		this.active.push({ ev, group, panel, glow, ring, slot, age: 0, hold: LIFE.hold[ev.pri] || 5, target });
		this.chime(ev.pri);
	}

	freeSlot() {
		const used = new Set(this.active.map((a) => a.slot));
		for (let i = 0; i < 4; i++) if (!used.has(i)) return i;
		return 0;
	}

	update(dt, camera) {
		while (this.queue.length && this.active.length < 3) this.spawn(this.queue.shift(), camera);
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
			const pulse = 0.55 + 0.45 * Math.sin(a.age * 4.2);
			a.glow.material.opacity = ease * (0.35 + 0.35 * pulse);
			const s = 0.86 + 0.14 * ease;
			a.group.scale.setScalar(s);
			a.group.position.y += dt * 0.03;
			if (a.ring) {
				if (this.vault.worldPositionOf(a.target, a.ring.position)) {
					const k = (a.age * 0.9) % 1;
					a.ring.scale.setScalar(0.6 + k * 1.6);
					a.ring.material.opacity = ease * (1 - k) * 0.95;
				}
			}
			if (a.age > total) {
				this.scene.remove(a.group); if (a.ring) this.scene.remove(a.ring);
				a.panel.material.map.dispose(); a.panel.material.dispose(); a.glow.material.dispose(); a.panel.geometry.dispose(); a.glow.geometry.dispose();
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
