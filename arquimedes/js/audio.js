/**
 * audio.js — Paisaje sonoro generativo helenístico + acústica mecánica diente a diente (Web Audio API, 0 archivos).
 *
 * Capas acústicas:
 *   1. Escape mecánico de bronce y resonancia de caja de cedro: suena cada vez que los dientes avanzan
 *      (al girar la manivela con la mano/ratón o a velocidades lentas/medias).
 *   2. Efectos táctiles de bisagra/cerrojo de puertas y deslizamiento por raíles de latón.
 *   3. Cítara / Lira griega antigua en modo Dórico (La dórico) + brisa marina del Egeo + campanas de bronce
 *      para los eventos celestes según su prioridad astronómica.
 */

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

const DORIAN_CHORDS = [
	{ bass: 45, notes: [57, 60, 64, 67, 71] }, // Lam9
	{ bass: 38, notes: [54, 57, 62, 66, 69] }, // Re7 (característica dórica F#)
	{ bass: 43, notes: [55, 59, 62, 67, 71] }, // Solmaj7
	{ bass: 40, notes: [52, 55, 59, 64, 67] }  // Mim7
];
const LYRE_SCALE = [64, 66, 67, 69, 71, 72, 74, 76, 78, 79, 81];
const CHORD_DUR = 15;

export class SoundEngine {
	constructor() {
		this.ctx = null;
		this.musicEnabled = true;
		this.sfxEnabled = true;
		this.playing = false;
		this.musicVolume = 0.28;
		this.ducked = false;
		this.chordIdx = 0;
		this.nextChordAt = 0;
		this.nextLyreAt = 0;
		this.timer = null;
		this.tickAccum = 0;
		this.lastTickPerf = 0;
		this.voiceAnalyser = null;
		this.voicePanner = null;
		this.voiceData = null;
		this.pendingVoiceEl = null;
		this.unlockedByGesture = false;
	}

	ensure() {
		if (this.ctx) return this.ctx;
		if (!this.unlockedByGesture) return null;
		const AC = window.AudioContext || window.webkitAudioContext;
		if (!AC) return null;
		const ctx = (this.ctx = new AC());

		this.master = ctx.createGain();
		this.master.gain.value = 0.9;
		const comp = ctx.createDynamicsCompressor();
		comp.threshold.value = -18;
		comp.ratio.value = 3.2;
		this.master.connect(comp).connect(ctx.destination);

		this.musicGain = ctx.createGain();
		this.musicGain.gain.value = 0;
		this.musicGain.connect(this.master);

		this.sfxGain = ctx.createGain();
		this.sfxGain.gain.value = 0.85;
		this.sfxGain.connect(this.master);

		// Bus espacial dedicado para la Voz Soberana del Holograma de Arquímedes (HRTF + reflexión corta de mármol)
		this.voiceBus = ctx.createGain();
		this.voiceBus.gain.value = 1.15;
		this.voiceBus.connect(this.master);

		this.voiceAnalyser = ctx.createAnalyser();
		this.voiceAnalyser.fftSize = 256;
		this.voiceAnalyser.smoothingTimeConstant = 0.68;
		this.voiceData = new Uint8Array(this.voiceAnalyser.frequencyBinCount);

		if (ctx.createPanner) {
			const panner = ctx.createPanner();
			panner.panningModel = 'HRTF';
			panner.distanceModel = 'inverse';
			panner.refDistance = 1.25;
			panner.maxDistance = 14.0;
			panner.rolloffFactor = 0.55;
			panner.coneInnerAngle = 360;
			this.voicePanner = panner;
			this.voiceAnalyser.connect(panner);
			panner.connect(this.voiceBus);

			const voiceRoom = ctx.createConvolver();
			voiceRoom.buffer = this.createImpulse(1.25, 3.6);
			const voiceWet = ctx.createGain();
			voiceWet.gain.value = 0.16;
			panner.connect(voiceRoom);
			voiceRoom.connect(voiceWet).connect(this.voiceBus);
		} else {
			this.voiceAnalyser.connect(this.voiceBus);
		}

		// Reverberación de bóveda de mármol (~4.8 s)
		this.reverb = ctx.createConvolver();
		this.reverb.buffer = this.createImpulse(4.8, 2.5);
		this.wet = ctx.createGain();
		this.wet.gain.value = 0.52;
		this.reverb.connect(this.wet).connect(this.musicGain);

		this.sfxReverbSend = ctx.createGain();
		this.sfxReverbSend.gain.value = 0.22;
		this.sfxReverbSend.connect(this.reverb);

		this.dry = ctx.createGain();
		this.dry.gain.value = 0.58;
		this.dry.connect(this.musicGain);

		// Eco estéreo suave para las notas de lira
		this.delay = ctx.createDelay(2.0);
		this.delay.delayTime.value = 0.46;
		const fb = ctx.createGain();
		fb.gain.value = 0.34;
		const dlp = ctx.createBiquadFilter();
		dlp.type = 'lowpass';
		dlp.frequency.value = 2400;
		this.delay.connect(dlp).connect(fb).connect(this.delay);
		dlp.connect(this.reverb);

		// Filtro respirante para el colchón armónico
		this.padFilter = ctx.createBiquadFilter();
		this.padFilter.type = 'lowpass';
		this.padFilter.frequency.value = 780;
		this.padFilter.Q.value = 0.65;
		const lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
		lfo.frequency.value = 0.04;
		lfoGain.gain.value = 340;
		lfo.connect(lfoGain).connect(this.padFilter.frequency);
		lfo.start();
		const padBus = ctx.createGain();
		padBus.gain.value = 0.46;
		this.padFilter.connect(padBus);
		padBus.connect(this.dry);
		padBus.connect(this.reverb);

		this.startAegeanBreeze();

		document.addEventListener('visibilitychange', () => {
			if (!this.ctx) return;
			if (document.hidden) this.ctx.suspend();
			else if (this.playing || this.sfxEnabled) this.ctx.resume();
		});
		ctx.addEventListener('statechange', () => {
			if (ctx.state === 'running' && this.pendingVoiceEl) {
				this.connectVoiceElement(this.pendingVoiceEl);
			}
		});
		return ctx;
	}

	resume(fromUserGesture = false) {
		if (fromUserGesture) this.unlockedByGesture = true;
		if (!this.unlockedByGesture) return;
		const ctx = this.ensure();
		if (ctx && ctx.state === 'suspended') {
			ctx.resume().then(() => {
				if (this.pendingVoiceEl) this.connectVoiceElement(this.pendingVoiceEl);
			}).catch(() => {});
		} else if (ctx && ctx.state === 'running' && this.pendingVoiceEl) {
			this.connectVoiceElement(this.pendingVoiceEl);
		}
		if (this.musicEnabled && !this.playing) this.startMusic();
	}

	createImpulse(seconds, decay) {
		const ctx = this.ctx, len = Math.floor(ctx.sampleRate * seconds);
		const buf = ctx.createBuffer(2, len, ctx.sampleRate);
		for (let ch = 0; ch < 2; ch++) {
			const d = buf.getChannelData(ch);
			for (let i = 0; i < len; i++) {
				d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
			}
		}
		return buf;
	}

	startAegeanBreeze() {
		const ctx = this.ctx, len = ctx.sampleRate * 4;
		const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
		let last = 0;
		for (let i = 0; i < len; i++) {
			last = (last + 0.018 * (Math.random() * 2 - 1)) / 1.018;
			d[i] = last * 3.2;
		}
		const src = ctx.createBufferSource();
		src.buffer = buf;
		src.loop = true;
		const bp = ctx.createBiquadFilter();
		bp.type = 'bandpass';
		bp.frequency.value = 360;
		bp.Q.value = 0.55;
		const g = ctx.createGain();
		g.gain.value = 0.045;
		src.connect(bp).connect(g);
		g.connect(this.dry);
		g.connect(this.reverb);
		src.start();
	}

	schedulePad(chord, t) {
		const ctx = this.ctx, dur = CHORD_DUR + 6;
		for (const n of chord.notes) {
			const env = ctx.createGain();
			env.gain.setValueAtTime(0, t);
			env.gain.linearRampToValueAtTime(0.05, t + 4.5);
			env.gain.setValueAtTime(0.05, t + dur - 6);
			env.gain.linearRampToValueAtTime(0, t + dur);
			env.connect(this.padFilter);
			for (const det of [-7, 6]) {
				const o = ctx.createOscillator();
				o.type = 'sawtooth';
				o.frequency.value = mtof(n);
				o.detune.value = det + (Math.random() - 0.5) * 3;
				o.connect(env);
				o.start(t);
				o.stop(t + dur + 0.1);
			}
		}
		const b = ctx.createOscillator(), bg = ctx.createGain();
		b.type = 'sine';
		b.frequency.value = mtof(chord.bass);
		bg.gain.setValueAtTime(0, t);
		bg.gain.linearRampToValueAtTime(0.13, t + 3);
		bg.gain.setValueAtTime(0.13, t + dur - 5);
		bg.gain.linearRampToValueAtTime(0, t + dur);
		b.connect(bg).connect(this.dry);
		b.start(t);
		b.stop(t + dur + 0.1);
	}

	/** Cuerda pulsada de lira/cítara griega mediante síntesis armónica amortiguada. */
	scheduleLyrePluck(t, midi, amp = 0.055) {
		const ctx = this.ctx, f = mtof(midi);
		const out = ctx.createGain();
		out.gain.setValueAtTime(0, t);
		out.gain.linearRampToValueAtTime(amp, t + 0.006);
		out.gain.exponentialRampToValueAtTime(0.0001, t + 2.9);

		const lp = ctx.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.setValueAtTime(f * 6.5, t);
		lp.frequency.exponentialRampToValueAtTime(f * 1.6, t + 1.4);

		const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
		out.connect(lp);
		if (pan) {
			pan.pan.value = (Math.random() - 0.5) * 1.1;
			lp.connect(pan);
			pan.connect(this.dry);
			pan.connect(this.delay);
			pan.connect(this.reverb);
		} else {
			lp.connect(this.dry);
			lp.connect(this.delay);
			lp.connect(this.reverb);
		}

		for (const [mult, weight, type] of [[1, 1.0, 'triangle'], [2, 0.38, 'sine'], [3, 0.16, 'sine'], [4.01, 0.07, 'sine']]) {
			const o = ctx.createOscillator(), og = ctx.createGain();
			o.type = type;
			o.frequency.value = f * mult;
			og.gain.value = weight;
			o.connect(og).connect(out);
			o.start(t);
			o.stop(t + 3.0);
		}
	}

	schedulerTick() {
		if (!this.ctx) return;
		const now = this.ctx.currentTime;
		while (this.nextChordAt < now + 3) {
			this.schedulePad(DORIAN_CHORDS[this.chordIdx % DORIAN_CHORDS.length], this.nextChordAt);
			this.chordIdx++;
			this.nextChordAt += CHORD_DUR;
		}
		while (this.nextLyreAt < now + 3) {
			const notes = 2 + Math.floor(Math.random() * 3);
			let t = this.nextLyreAt;
			let idx = Math.floor(Math.random() * LYRE_SCALE.length);
			for (let i = 0; i < notes; i++) {
				idx = Math.max(0, Math.min(LYRE_SCALE.length - 1, idx + Math.floor(Math.random() * 5) - 2));
				this.scheduleLyrePluck(t, LYRE_SCALE[idx], 0.036 + Math.random() * 0.024);
				t += 0.32 + Math.random() * 0.45;
			}
			this.nextLyreAt = t + 2.8 + Math.random() * 4.5;
		}
	}

	startMusic() {
		if (!this.musicEnabled) return;
		const ctx = this.ensure();
		if (!ctx) return;
		ctx.resume().catch(() => {});
		if (!this.timer) {
			this.nextChordAt = Math.max(this.nextChordAt, ctx.currentTime + 0.1);
			this.nextLyreAt = Math.max(this.nextLyreAt, ctx.currentTime + 2.2);
			this.timer = setInterval(() => this.schedulerTick(), 500);
			this.schedulerTick();
		}
		this.playing = true;
		const targetVol = this.ducked ? this.musicVolume * 0.3 : this.musicVolume;
		this.musicGain.gain.cancelScheduledValues(ctx.currentTime);
		this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, ctx.currentTime);
		this.musicGain.gain.linearRampToValueAtTime(targetVol, ctx.currentTime + 3.2);
	}

	/** Atenúa suavemente la lira dórica mientras Arquímedes habla para máxima inteligibilidad vocal. */
	setSpeechDucking(active) {
		this.ducked = !!active;
		if (!this.ctx || !this.playing || !this.musicEnabled) return;
		const now = this.ctx.currentTime;
		const target = this.ducked ? this.musicVolume * 0.28 : this.musicVolume;
		this.musicGain.gain.cancelScheduledValues(now);
		this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
		this.musicGain.gain.linearRampToValueAtTime(target, now + (this.ducked ? 0.38 : 1.1));
	}

	/** Conecta un elemento HTMLAudioElement al bus espacial HRTF + analizador espectral del holograma. */
	connectVoiceElement(audioEl) {
		if (!audioEl || audioEl.__archConnected) return;
		if (!this.unlockedByGesture) {
			this.pendingVoiceEl = audioEl;
			return;
		}
		const ctx = this.ensure();
		if (!ctx) return;
		if (ctx.state !== 'running') {
			// Si el AudioContext sigue suspendido antes del primer gesto, no secuestrar aún la salida del <audio>
			this.pendingVoiceEl = audioEl;
			return;
		}
		try {
			const src = ctx.createMediaElementSource(audioEl);
			src.connect(this.voiceAnalyser);
			audioEl.__archConnected = true;
			if (this.pendingVoiceEl === audioEl) this.pendingVoiceEl = null;
		} catch {
			// Si el navegador ya vinculó el elemento o restringe MediaElementSource, suena directo
		}
	}

	/** Actualiza posición 3D del emisor vocal y orientación del oyente (WebXR / cámara). */
	updateSpatialVoice(worldPos, camera) {
		if (!this.ctx || this.ctx.state !== 'running') return;
		const t = this.ctx.currentTime;
		if (this.voicePanner && worldPos) {
			if (this.voicePanner.positionX) {
				this.voicePanner.positionX.setTargetAtTime(worldPos.x, t, 0.04);
				this.voicePanner.positionY.setTargetAtTime(worldPos.y, t, 0.04);
				this.voicePanner.positionZ.setTargetAtTime(worldPos.z, t, 0.04);
			} else {
				this.voicePanner.setPosition(worldPos.x, worldPos.y, worldPos.z);
			}
		}
		if (camera && this.ctx.listener) {
			const L = this.ctx.listener;
			const e = camera.matrixWorld.elements;
			const px = e[12], py = e[13], pz = e[14];
			const fx = -e[8], fy = -e[9], fz = -e[10];
			const ux = e[4], uy = e[5], uz = e[6];
			if (L.positionX) {
				L.positionX.setTargetAtTime(px, t, 0.03);
				L.positionY.setTargetAtTime(py, t, 0.03);
				L.positionZ.setTargetAtTime(pz, t, 0.03);
				L.forwardX.setTargetAtTime(fx, t, 0.03);
				L.forwardY.setTargetAtTime(fy, t, 0.03);
				L.forwardZ.setTargetAtTime(fz, t, 0.03);
				L.upX.setTargetAtTime(ux, t, 0.03);
				L.upY.setTargetAtTime(uy, t, 0.03);
				L.upZ.setTargetAtTime(uz, t, 0.03);
			} else if (L.setPosition) {
				L.setPosition(px, py, pz);
				L.setOrientation(fx, fy, fz, ux, uy, uz);
			}
		}
	}

	/** Energía vocal normalizada (0..1) en las bandas formantes de barítono (100 Hz – 2.8 kHz). */
	sampleVoiceEnergy() {
		if (!this.voiceAnalyser || !this.voiceData || !this.ctx || this.ctx.state !== 'running') return 0;
		this.voiceAnalyser.getByteFrequencyData(this.voiceData);
		let sum = 0, count = 0;
		for (let i = 1; i <= 24 && i < this.voiceData.length; i++) {
			sum += this.voiceData[i];
			count++;
		}
		if (!count) return 0;
		const avg = sum / (count * 255);
		return Math.min(1, Math.max(0, (avg - 0.03) * 2.5));
	}

	/** Acorde etéreo de materialización, transición o cierre del holograma de Arquímedes. */
	playHoloSound(kind = 'materialize') {
		if (!this.sfxEnabled) return;
		const ctx = this.ensure();
		if (!ctx) return;
		if (ctx.state === 'suspended') ctx.resume().catch(() => {});
		const t0 = ctx.currentTime;
		const freqs = kind === 'materialize'
			? [220, 329.63, 440, 659.25, 880]
			: kind === 'dematerialize'
			? [659.25, 440, 329.63, 220]
			: [440, 659.25, 880];
		const dur = kind === 'step' ? 0.42 : 0.95;
		freqs.forEach((f, idx) => {
			const o = ctx.createOscillator(), g = ctx.createGain();
			o.type = idx % 2 === 0 ? 'sine' : 'triangle';
			const delay = idx * (kind === 'step' ? 0.035 : 0.065);
			o.frequency.setValueAtTime(f * 0.98, t0 + delay);
			o.frequency.exponentialRampToValueAtTime(f, t0 + delay + dur * 0.6);
			g.gain.setValueAtTime(0.0001, t0 + delay);
			g.gain.linearRampToValueAtTime(0.045 / (1 + idx * 0.35), t0 + delay + 0.04);
			g.gain.exponentialRampToValueAtTime(0.0001, t0 + delay + dur);
			o.connect(g);
			g.connect(this.sfxGain);
			g.connect(this.sfxReverbSend);
			o.start(t0 + delay);
			o.stop(t0 + delay + dur + 0.05);
		});
	}

	stopMusic() {
		this.playing = false;
		if (!this.ctx) return;
		const now = this.ctx.currentTime;
		this.musicGain.gain.cancelScheduledValues(now);
		this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
		this.musicGain.gain.linearRampToValueAtTime(0, now + 1.2);
		clearInterval(this.timer);
		this.timer = null;
	}

	toggleMusic() {
		this.musicEnabled = !this.musicEnabled;
		if (this.musicEnabled) this.startMusic();
		else this.stopMusic();
		return this.musicEnabled;
	}

	/* ---------------- Acústica Mecánica de Engranajes ---------------- */
	/** Llamar cada fotograma con deltaDays; emite tics metálicos realistas sin saturar a altas velocidades. */
	updateMechanicalTicks(deltaDays, manualCrank = false) {
		if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
		const absD = Math.abs(deltaDays);
		if (absD < 1e-6) return;
		// Cada ~1.63 días pasa un diente de b1 (365.25 / 223 = 1.638 días)
		const step = manualCrank ? 0.85 : 1.638;
		this.tickAccum += absD;
		if (this.tickAccum < step) return;
		this.tickAccum %= step;
		const nowMs = performance.now();
		const minGap = manualCrank ? 24 : 58;
		if (nowMs - this.lastTickPerf < minGap) return;
		this.lastTickPerf = nowMs;
		this.playGearTick(manualCrank ? 1.0 : 0.45);
	}

	playGearTick(intensity = 0.7) {
		if (!this.sfxEnabled || !this.ctx) return;
		const ctx = this.ctx, t = ctx.currentTime;
		// 1. Toque agudo de dientes triangulares de bronce
		const osc = ctx.createOscillator();
		const bp = ctx.createBiquadFilter();
		const g = ctx.createGain();
		osc.type = 'triangle';
		osc.frequency.setValueAtTime(1450 + Math.random() * 480, t);
		bp.type = 'bandpass';
		bp.frequency.value = 2100;
		bp.Q.value = 5.5;
		g.gain.setValueAtTime(0.055 * intensity, t);
		g.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
		osc.connect(bp).connect(g).connect(this.sfxGain);
		osc.start(t);
		osc.stop(t + 0.035);

		// 2. Resonancia cálida de la caja de madera de cedro
		const wood = ctx.createOscillator(), wg = ctx.createGain();
		wood.type = 'sine';
		wood.frequency.setValueAtTime(165 + Math.random() * 25, t);
		wg.gain.setValueAtTime(0.032 * intensity, t);
		wg.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
		wood.connect(wg).connect(this.sfxGain);
		wood.start(t);
		wood.stop(t + 0.028);
	}

	playCaseSound(kind = 'door') {
		if (!this.sfxEnabled) return;
		const ctx = this.ensure();
		if (!ctx || ctx.state !== 'running') return;
		const t = ctx.currentTime;
		const o = ctx.createOscillator(), g = ctx.createGain();
		o.type = kind === 'door' ? 'triangle' : 'sine';
		o.frequency.setValueAtTime(kind === 'door' ? 240 : 520, t);
		o.frequency.exponentialRampToValueAtTime(kind === 'door' ? 110 : 880, t + 0.16);
		g.gain.setValueAtTime(0.07, t);
		g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
		o.connect(g);
		g.connect(this.sfxGain);
		g.connect(this.sfxReverbSend);
		o.start(t);
		o.stop(t + 0.2);
	}

	/** Tañido de campana/disco de bronce helenístico para eventos astronómicos. */
	chime(pri = 1) {
		if (!this.sfxEnabled) return;
		const ctx = this.ensure();
		if (!ctx || ctx.state !== 'running') return;
		const t0 = ctx.currentTime;
		const base = [440, 523.25, 659.25, 783.99][pri] || 523.25;
		for (const [mult, amp] of [[1, 0.13], [2.756, 0.05], [5.404, 0.024]]) {
			const o = ctx.createOscillator(), g = ctx.createGain();
			o.type = 'sine';
			o.frequency.value = base * mult;
			g.gain.setValueAtTime(0, t0);
			g.gain.linearRampToValueAtTime(amp, t0 + 0.01);
			g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.5 / mult + 0.45);
			o.connect(g);
			g.connect(this.sfxGain);
			g.connect(this.sfxReverbSend);
			o.start(t0);
			o.stop(t0 + 3.1);
		}
	}
}
