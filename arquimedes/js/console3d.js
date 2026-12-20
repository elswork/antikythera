/**
 * console3d.js — Atril espacial 3D bilingüe (ES / EN + epigrafía griega) de bronce y obsidiana
 * para Meta Quest (VR / AR, manos y mandos) y escritorio.
 *
 * Incluye:
 *   - Conmutador directo de idioma 3D (ES ↔ EN) accionable con láser o dedo índice dentro de VR/AR.
 *   - Lectura en vivo de los 7 diales astronómicos (incluido el mes corintio-siracusano de la espiral metónica
 *     según Iversen 2017) + ficha arqueológica bilingüe del engranaje apuntado.
 *   - Barra deslizante 3D interactiva para Despiece Continuo (0%–100%).
 *   - Selector de Trenes Cinemáticos y controles completos de simulación y observatorio.
 */

import * as THREE from 'three';
import {
	formatDate, ZODIAC, EGYPTIAN_MONTHS, egyptianMonthName, getGamesForYear, TRAINS, egyptianDate, jdToCal
} from './cosmos.js?v=20261219f';
import { t, toggleLang } from './i18n.js?v=20261219f';

const W = 1120, H = 1480;

export class SpatialConsole {
	constructor(actions, onSliderExplode) {
		this.actions = actions;
		this.onSliderExplode = onSliderExplode;
		this.canvas = document.createElement('canvas');
		this.canvas.width = W;
		this.canvas.height = H;
		this.ctx = this.canvas.getContext('2d');
		this.tex = new THREE.CanvasTexture(this.canvas);
		this.tex.colorSpace = THREE.SRGBColorSpace;
		this.tex.anisotropy = 8;

		const physW = 0.56, physH = (0.56 * H) / W;
		this.physW = physW;
		this.physH = physH;

		this.mesh = new THREE.Mesh(
			new THREE.PlaneGeometry(physW, physH),
			new THREE.MeshBasicMaterial({ map: this.tex, transparent: true })
		);
		this.mesh.name = 'spatial-console';
		this.group = new THREE.Group();
		this.group.add(this.mesh);

		// Marco posterior biselado de bronce helenístico
		const frame = new THREE.Mesh(
			new THREE.BoxGeometry(physW + 0.022, physH + 0.022, 0.008),
			new THREE.MeshStandardMaterial({ color: 0x6e4e22, metalness: 0.88, roughness: 0.34 })
		);
		frame.position.z = -0.005;
		this.group.add(frame);

		this.buttons = [];
		this.sliderRect = { x: 260, y: 726, w: W - 310, h: 48 };
		this.hover = null;
		this.pressed = null;
		this.pressedAt = 0;
		this.info = { gear: null, epigraphy: null };
		this.dirty = true;
		this.lastDraw = 0;
	}

	layoutButtons(sim) {
		const b = [];
		// Botón superior derecho de cambio de idioma en VR / AR (ES ↔ EN)
		b.push({
			id: 'lang',
			label: t('c3dLangBtn'),
			x: W - 260,
			y: 26,
			w: 220,
			h: 58,
			active: true,
			accent: '#68e8ff'
		});

		const row = (y, h, items) => {
			const gap = 14;
			const w = (W - 80 - gap * (items.length - 1)) / items.length;
			items.forEach((it, i) => b.push({ ...it, x: 40 + i * (w + gap), y, w, h }));
		};

		// Fila de filtro de trenes cinemáticos
		const trainKeys = ['all', 'solar', 'cosmos', 'lunar', 'metonic', 'olympiad', 'saros'];
		const shortNames = t('c3dTrainShort');
		row(798, 68, trainKeys.map((tk) => ({
			id: `train:${tk}`,
			label: shortNames[tk],
			active: sim.activeTrain === tk,
			accent: '#' + TRAINS[tk].color.toString(16).padStart(6, '0')
		})));

		// Fila de transporte temporal
		row(886, 86, [
			{ id: 'slower', label: t('c3dSlower') },
			{ id: 'play', label: sim.playing ? t('btnPlayPause') : t('btnPlayRun'), active: sim.playing },
			{ id: 'faster', label: t('c3dFaster') },
			{ id: 'reverse', label: sim.dir > 0 ? t('c3dReverse') : t('c3dForward') }
		]);

		// Fila de modo maestro (Holograma de Arquímedes), fragmentos NAM, evidencia científica y rayos X
		row(988, 86, [
			{
				id: 'masterclass',
				label: sim.tourActive ? t('c3dGuideOn') : t('c3dGuideOff'),
				active: sim.tourActive,
				accent: '#68e8ff'
			},
			{ id: 'case', label: sim.caseLabel },
			{
				id: 'cycleFragment',
				label: sim.fragmentMode ? t('c3dFragFmt')(sim.activeFragment) : t('c3dFragOff'),
				active: sim.fragmentMode,
				accent: '#f6c458'
			},
			{
				id: 'evidence',
				label: sim.evidence ? t('c3dEvidenceOn') : t('c3dEvidenceOff'),
				active: sim.evidence,
				accent: '#4be8a5'
			},
			{ id: 'xray', label: sim.xray ? t('c3dXrayOn') : t('c3dXrayOff'), active: sim.xray },
			{ id: 'finish', label: sim.finish === 'forged' ? t('btnFinishForged') : t('btnFinishWreck') }
		]);

		// Fila de saltos astronómicos (Eclipses e hitos)
		row(1090, 86, [
			{ id: 'nextSolar', label: t('c3dNextSolar') },
			{ id: 'nextLunar', label: t('c3dNextLunar') },
			{ id: 'start', label: t('c3dEpoch178') },
			{ id: 'today', label: t('c3dToday') }
		]);

		// Fila de opciones de observatorio y salida
		row(1192, 82, [
			{ id: 'notifications', label: sim.notifications ? t('btnNotifyOn') : t('btnNotifyOff'), active: sim.notifications },
			{ id: 'sightlines', label: sim.sightlines ? t('btnSightOn') : t('btnSightOff'), active: sim.sightlines },
			{ id: 'labels', label: sim.labels ? t('c3dLabelsOn') : t('c3dLabelsOff'), active: sim.labels },
			{ id: 'scale', label: t('c3dScaleFmt')(sim.scale) }
		]);

		row(1290, 80, [
			{ id: 'music', label: sim.music ? t('btnMusicOn') : t('btnMusicOff'), active: sim.music },
			{ id: 'sound', label: sim.sound ? t('c3dTicksOn') : t('c3dTicksOff'), active: sim.sound },
			{ id: 'help', label: sim.help ? t('c3dHelpOn') : t('c3dHelpOff'), active: sim.help },
			{ id: 'exit', label: sim.inXR ? t('c3dExitXR') : t('c3dExit2D'), danger: true }
		]);

		this.buttons = b;
	}

	draw(sim, s) {
		this.layoutButtons(sim);
		const ctx = this.ctx;
		ctx.clearRect(0, 0, W, H);

		// Fondo de tablilla de obsidiana y bronce
		ctx.beginPath();
		ctx.roundRect(8, 8, W - 16, H - 16, 42);
		const bg = ctx.createLinearGradient(0, 0, 0, H);
		bg.addColorStop(0, 'rgba(14, 20, 38, 0.95)');
		bg.addColorStop(1, 'rgba(6, 9, 20, 0.96)');
		ctx.fillStyle = bg;
		ctx.fill();
		ctx.lineWidth = 4.5;
		ctx.strokeStyle = 'rgba(242, 217, 141, 0.65)';
		ctx.stroke();

		// Cabecera
		ctx.fillStyle = '#f2d98d';
		ctx.font = '700 39px "Noto Serif", Georgia, serif';
		ctx.textAlign = 'left';
		ctx.fillText('ΑΡΧΙΜΗΔΗΣ · ΘΟΛΟΣ ΤΩΝ ΑΝΤΙΚΥΘΗΡΩΝ', 40, 66, W - 315);

		ctx.fillStyle = '#ffffff';
		ctx.font = '700 60px "Plus Jakarta Sans", system-ui, sans-serif';
		ctx.fillText(formatDate(s.jd), 40, 144);

		const c = jdToCal(s.jd);
		ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
		ctx.fillStyle = 'rgba(218, 224, 240, 0.78)';
		ctx.fillText(
			`${c.julian ? t('c3dCalJulian') : t('c3dCalGregorian')} · ${sim.speedLabel}${sim.playing ? '' : t('c3dPaused')} · ${t('c3dSkyPrefix')}${sim.skyTimeLabel}`,
			40,
			186
		);

		// Lecturas astronómicas de los 7 diales
		const eg = egyptianDate(s.jd);
		const sign = ZODIAC[Math.floor(s.sun / 30)];
		const moonSign = ZODIAC[Math.floor(s.moon / 30)];
		const games = getGamesForYear(s.olympiadYear);
		const rows = [
			[t('c3dRowEgypt'), `${eg.day} ${EGYPTIAN_MONTHS[eg.month]} (${egyptianMonthName(eg.month)})`],
			[t('c3dRowSun'), `${sign.sym} ${sign.gr} · ${sign.name} ${(s.sun % 30).toFixed(1)}°`],
			[t('c3dRowMoon'), `${moonSign.sym} ${moonSign.gr} · ${(s.phase * 100).toFixed(0)}% ${t('c3dMoonIllum')} (${t('c3dMoonAnom')} ${s.moonAnomalyDeg >= 0 ? '+' : ''}${s.moonAnomalyDeg.toFixed(1)}°)`],
			[t('c3dRowMetonic'), t('c3dMetonicFmt')(s.metonicCell + 1, s.metonicYear, `${s.metonicMonth.gr} (${s.metonicMonth.lat})`)],
			[t('c3dRowGames'), t('c3dGamesFmt')(s.olympiadYear + 1, games[0].split(' · ')[1], games[1].split(' · ')[1])],
			[t('c3dRowCallippic'), t('c3dCallippicFmt')('ΑΒΓΔ'[s.callippicSector])],
			[t('c3dRowSaros'), t('c3dSarosFmt')(s.sarosCell + 1, [0, 8, 16][s.exeligmosSector])]
		];
		rows.forEach(([k, v], i) => {
			const y = 242 + i * 48;
			ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
			ctx.fillStyle = 'rgba(242, 217, 141, 0.88)';
			ctx.fillText(k, 40, y, 275);
			ctx.font = '500 29px "Noto Serif", Georgia, serif';
			ctx.fillStyle = '#eef2fa';
			ctx.fillText(v, 325, y, W - 365);
		});

		// Ficha de inspección del engranaje apuntado o de la inscripción epigráfica leída en 3D
		ctx.fillStyle = 'rgba(255,255,255,0.05)';
		ctx.beginPath();
		ctx.roundRect(40, 576, W - 80, 134, 18);
		ctx.fill();
		const ep = this.info.epigraphy;
		const gi = this.info.gear;
		if (ep) {
			ctx.fillStyle = '#f6d884';
			ctx.font = '700 26px "Noto Serif", Georgia, serif';
			ctx.fillText(`📜 ${ep.greek}`, 60, 613, W - 120);
			ctx.fillStyle = '#eef4ff';
			ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
			ctx.fillText(ep.translation, 60, 651, W - 120);
			ctx.fillStyle = '#7ef0b8';
			ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
			ctx.fillText(`${ep.badge} · ${ep.translit}`, 60, 690, W - 120);
		} else {
			ctx.fillStyle = '#7ef0b8';
			ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
			ctx.fillText(gi ? `⚙ ${gi.info}` : t('c3dInspectPrompt'), 60, 613, W - 120);
			ctx.fillStyle = 'rgba(225, 236, 232, 0.88)';
			ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
			ctx.fillText(
				gi ? gi.role : t('c3dInspectHint'),
				60,
				651,
				W - 120
			);
			ctx.fillStyle = gi?.fragmentHex || gi?.evidenceHex || (sim.evidence ? '#4be8a5' : 'rgba(242, 217, 141, 0.82)');
			ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
			const fragPrefix = gi?.fragmentBadge ? `${gi.fragmentBadge} · ` : '';
			ctx.fillText(
				gi && gi.evidenceBadge
					? `${fragPrefix}${gi.evidenceBadge} — ${gi.sourceNote || ''}`
					: t('c3dInspectLegend'),
				60,
				690,
				W - 120
			);
		}

		// Barra deslizante 3D de Despiece (Exploded View)
		const sr = this.sliderRect;
		ctx.fillStyle = '#f2d98d';
		ctx.font = '700 27px "Plus Jakarta Sans", system-ui, sans-serif';
		ctx.fillText(t('c3dExplodeFmt')(Math.round(sim.explodeVal * 100)), 40, sr.y + 34);
		ctx.fillStyle = 'rgba(255,255,255,0.12)';
		ctx.beginPath();
		ctx.roundRect(sr.x, sr.y + 14, sr.w, 20, 10);
		ctx.fill();
		const fillW = Math.max(16, sr.w * sim.explodeVal);
		ctx.fillStyle = '#e6bd64';
		ctx.beginPath();
		ctx.roundRect(sr.x, sr.y + 14, fillW, 20, 10);
		ctx.fill();
		ctx.beginPath();
		ctx.arc(sr.x + sr.w * sim.explodeVal, sr.y + 24, 18, 0, Math.PI * 2);
		ctx.fillStyle = '#fff5d6';
		ctx.fill();
		ctx.lineWidth = 4;
		ctx.strokeStyle = '#b88628';
		ctx.stroke();

		// Botones
		for (const b of this.buttons) {
			const hot = this.hover === b.id;
			const down = this.pressed === b.id && performance.now() - this.pressedAt < 240;
			ctx.beginPath();
			ctx.roundRect(b.x, b.y, b.w, b.h, 18);
			if (b.danger) {
				ctx.fillStyle = down ? 'rgba(255,110,90,0.62)' : hot ? 'rgba(255,110,90,0.36)' : 'rgba(255,85,65,0.16)';
			} else if (b.active) {
				ctx.fillStyle = down ? 'rgba(242,217,141,0.62)' : b.accent === '#68e8ff' ? 'rgba(72,224,255,0.22)' : 'rgba(242,217,141,0.28)';
			} else {
				ctx.fillStyle = down ? 'rgba(242,217,141,0.48)' : hot ? 'rgba(242,217,141,0.20)' : 'rgba(255,255,255,0.06)';
			}
			ctx.fill();
			ctx.lineWidth = b.active ? 3.5 : 2.5;
			ctx.strokeStyle = b.danger
				? hot ? '#ffb4a0' : 'rgba(255,150,130,0.6)'
				: b.accent && b.active
				? b.accent
				: hot || b.active
				? '#f2d98d'
				: 'rgba(242,217,141,0.32)';
			ctx.stroke();

			ctx.fillStyle = '#fff8e6';
			ctx.textAlign = 'center';
			ctx.font = `600 ${b.h < 72 ? 25 : 29}px "Plus Jakarta Sans", system-ui, sans-serif`;
			ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 10, b.w - 14);
			ctx.textAlign = 'left';
		}

		ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
		ctx.fillStyle = 'rgba(195, 204, 224, 0.62)';
		ctx.fillText(t('c3dFooter'), 40, 1432, W - 80);

		this.tex.needsUpdate = true;
		this.dirty = false;
	}

	update(sim, s, now) {
		if (this.dirty || now - this.lastDraw > 220) {
			this.lastDraw = now;
			this.draw(sim, s);
		}
	}

	hitTest(uv) {
		if (!uv) return null;
		const x = uv.x * W, y = (1 - uv.y) * H;
		const sr = this.sliderRect;
		if (x >= sr.x - 18 && x <= sr.x + sr.w + 18 && y >= sr.y && y <= sr.y + sr.h) {
			const val = Math.max(0, Math.min(1, (x - sr.x) / sr.w));
			return { type: 'slider', value: val };
		}
		const b = this.buttons.find((it) => x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h);
		return b ? { type: 'button', id: b.id } : null;
	}

	setHover(hit) {
		const id = hit?.type === 'button' ? hit.id : hit?.type === 'slider' ? '__slider' : null;
		if (id !== this.hover) {
			this.hover = id;
			this.dirty = true;
		}
	}

	interact(hit, isDrag = false) {
		if (!hit) return false;
		if (hit.type === 'slider') {
			this.onSliderExplode?.(hit.value);
			this.dirty = true;
			return true;
		}
		if (hit.type === 'button' && !isDrag) {
			const now = performance.now();
			if (this.pressed === hit.id && now - this.pressedAt < 280) return true;
			this.pressed = hit.id;
			this.pressedAt = now;
			this.dirty = true;
			if (hit.id === 'lang') {
				if (this.actions.lang) this.actions.lang();
				else toggleLang();
			} else if (hit.id.startsWith('train:')) {
				this.actions.setTrain?.(hit.id.slice(6));
			} else {
				this.actions[hit.id]?.();
			}
			return true;
		}
		return false;
	}
}
