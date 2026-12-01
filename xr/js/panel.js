/**
 * panel.js — Tablilla de control flotante (rayo del mando, toque con el dedo o ratón).
 */
import * as THREE from 'three';
import { formatDate, ZODIAC, EGYPTIAN_MONTHS, GAMES, egyptianDate, jdToCal } from './astro.js';

const W = 1024, H = 1240;

export class ControlPanel {
	constructor(actions) {
		this.actions = actions;
		this.canvas = document.createElement('canvas'); this.canvas.width = W; this.canvas.height = H;
		this.ctx = this.canvas.getContext('2d');
		this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
		this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5 * H / W), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true }));
		this.mesh.name = 'control-panel';
		this.group = new THREE.Group();
		this.group.add(this.mesh);
		const back = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52 * H / W), new THREE.MeshStandardMaterial({ color: 0x3a2a14, metalness: 0.8, roughness: 0.4, side: THREE.BackSide }));
		back.position.z = -0.003; this.group.add(back);
		this.buttons = [];
		this.hover = null; this.pressed = null; this.pressedAt = 0;
		this.info = { gear: null };
		this.dirty = true; this.lastDraw = 0;
	}

	layoutButtons(sim) {
		const b = [];
		const row = (y, items) => {
			const gap = 18, w = (W - 80 - gap * (items.length - 1)) / items.length;
			items.forEach((it, i) => b.push({ ...it, x: 40 + i * (w + gap), y, w, h: 96 }));
		};
		row(720, [
			{ id: 'slower', label: '◀◀' },
			{ id: 'play', label: sim.playing ? '❚❚ Pausa' : '▶ Marcha' },
			{ id: 'faster', label: '▶▶' },
			{ id: 'reverse', label: sim.dir > 0 ? '⟲ Atrás' : '⟳ Adelante' }
		]);
		row(834, [
			{ id: 'case', label: sim.caseLabel },
			{ id: 'explode', label: sim.explode ? 'Montar' : 'Despiece' },
			{ id: 'xray', label: sim.xray ? 'Rayos X: sí' : 'Rayos X: no' }
		]);
		row(948, [
			{ id: 'scale', label: `Escala ×${sim.scale}` },
			{ id: 'start', label: '23 dic 178 a.C.' },
			{ id: 'today', label: 'Hoy' },
			{ id: 'calibrate', label: 'Recalibrar' }
		]);
		row(1062, [
			{ id: 'labels', label: sim.labels ? 'Nombres ✓' : 'Nombres ✗' },
			{ id: 'sound', label: sim.sound ? 'Avisos 🔔' : 'Avisos 🔕' },
			{ id: 'music', label: sim.music ? '♪ Música' : '♪ Silencio' },
			{ id: 'help', label: sim.help ? 'Ocultar ayuda' : 'Ayuda' },
			{ id: 'exit', label: '✕ Salir', danger: true }
		]);
		this.buttons = b;
	}

	draw(sim, s) {
		this.layoutButtons(sim);
		const ctx = this.ctx;
		ctx.clearRect(0, 0, W, H);
		ctx.beginPath(); ctx.roundRect(6, 6, W - 12, H - 12, 40);
		const g = ctx.createLinearGradient(0, 0, 0, H);
		g.addColorStop(0, 'rgba(18,24,44,0.94)'); g.addColorStop(1, 'rgba(8,10,22,0.94)');
		ctx.fillStyle = g; ctx.fill();
		ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(242,217,141,0.6)'; ctx.stroke();

		ctx.fillStyle = '#f2d98d'; ctx.font = '700 46px "Noto Serif", Georgia, serif'; ctx.textAlign = 'left';
		ctx.fillText('ΑΝΤΙΚΥΘΗΡΑ · Bóveda celeste', 40, 74);
		ctx.font = '600 64px "Plus Jakarta Sans", system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
		ctx.fillText(formatDate(s.jd), 40, 160);
		const c = jdToCal(s.jd);
		ctx.font = '30px "Plus Jakarta Sans", system-ui, sans-serif'; ctx.fillStyle = 'rgba(220,225,240,0.75)';
		ctx.fillText(`${c.julian ? 'Calendario juliano' : 'Calendario gregoriano'} · ${sim.speedLabel}${sim.playing ? '' : ' (en pausa)'} · cielo ${sim.skyTimeLabel}`, 40, 206);

		const eg = egyptianDate(s.jd);
		const sign = ZODIAC[Math.floor(s.sun / 30)];
		const moonSign = ZODIAC[Math.floor(s.moon / 30)];
		const games = GAMES[s.olympiadYear];
		const rows = [
			['Calendario egipcio', `${eg.day} ${EGYPTIAN_MONTHS[eg.month]}`],
			['Sol', `${sign.gr} · ${sign.es} ${(s.sun % 30).toFixed(0)}°`],
			['Luna', `${moonSign.gr} · ${(s.phase * 100).toFixed(0)}% iluminada${s.elong < 180 ? ' (creciente)' : ' (menguante)'}`],
			['Metónico', `mes ${s.metonicCell + 1}/235 · año ${s.metonicYear}/19`],
			['Calípico', `ciclo ${'ΑΒΓΔ'[s.callippicSector]} de 4`],
			['Olimpiada', `año ${s.olympiadYear + 1}: ${games[0].split(' · ')[0]} · ${games[1].split(' · ')[0]}`],
			['Saros', `celda ${s.sarosCell + 1}/223 · Exeligmos +${[0, 8, 16][s.exeligmosSector]} h`]
		];
		rows.forEach(([k, v], i) => {
			const y = 268 + i * 52;
			ctx.font = '600 29px "Plus Jakarta Sans", system-ui, sans-serif';
			ctx.fillStyle = 'rgba(242,217,141,0.85)'; ctx.fillText(k, 40, y, 290);
			ctx.fillStyle = '#eef1f8'; ctx.font = '32px "Noto Serif", Georgia, serif'; ctx.fillText(v, 345, y, W - 385);
		});
		// Información del engranaje señalado
		ctx.fillStyle = 'rgba(127,240,192,0.95)'; ctx.font = '600 30px "Plus Jakarta Sans", system-ui, sans-serif';
		const gi = this.info.gear;
		ctx.fillText(gi ? gi.info : 'Apunta a un engranaje para ver sus dientes y su función', 40, 650, W - 80);
		if (gi) { ctx.fillStyle = 'rgba(220,240,232,0.8)'; ctx.font = '26px "Plus Jakarta Sans", system-ui, sans-serif'; ctx.fillText(gi.role || '', 40, 690, W - 80); }

		for (const b of this.buttons) {
			const hot = this.hover === b.id, down = this.pressed === b.id && performance.now() - this.pressedAt < 250;
			ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 20);
			if (b.danger) ctx.fillStyle = down ? 'rgba(255,120,100,0.6)' : hot ? 'rgba(255,120,100,0.35)' : 'rgba(255,90,70,0.16)';
			else ctx.fillStyle = down ? 'rgba(242,217,141,0.55)' : hot ? 'rgba(242,217,141,0.25)' : 'rgba(255,255,255,0.06)';
			ctx.fill();
			ctx.lineWidth = 3;
			ctx.strokeStyle = b.danger ? (hot ? '#ffb4a0' : 'rgba(255,150,130,0.6)') : hot ? '#f2d98d' : 'rgba(242,217,141,0.35)';
			ctx.stroke();
			ctx.fillStyle = '#fff6df'; ctx.textAlign = 'center'; ctx.font = '600 34px "Plus Jakarta Sans", system-ui, sans-serif';
			ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 12, b.w - 16);
			ctx.textAlign = 'left';
		}
		ctx.font = '24px "Plus Jakarta Sans", system-ui, sans-serif'; ctx.fillStyle = 'rgba(200,205,220,0.6)';
		ctx.fillText('Cielo calculado por el propio mecanismo · Rodas 36°N · trenes de Freeth et al.', 40, 1200);
		this.tex.needsUpdate = true;
		this.dirty = false;
	}

	update(sim, s, now) {
		if (this.dirty || now - this.lastDraw > 250) { this.lastDraw = now; this.draw(sim, s); }
	}

	/** uv (0..1) → id del botón */
	hitTest(uv) {
		const x = uv.x * W, y = (1 - uv.y) * H;
		const b = this.buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
		return b ? b.id : null;
	}

	setHover(id) { if (id !== this.hover) { this.hover = id; this.dirty = true; } }

	press(id) {
		if (!id) return;
		const now = performance.now();
		if (this.pressed === id && now - this.pressedAt < 350) return;
		this.pressed = id; this.pressedAt = now; this.dirty = true;
		this.actions[id]?.();
	}
}
