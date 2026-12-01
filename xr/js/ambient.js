/**
 * ambient.js — Música ambiente generativa (Web Audio, sin ficheros): pads cálidos en La dórico,
 * bajo suave, campanillas de bronce en pentatónica con eco y un viento tenue. Nunca se repite igual.
 */

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

/** Lam9 → Famaj9 → Domaj9 → Mim9 (La dórico): progresión lenta y luminosa. */
const CHORDS = [
	{ bass: 45, notes: [57, 60, 64, 67, 71] },
	{ bass: 41, notes: [53, 57, 60, 64, 67] },
	{ bass: 48, notes: [55, 59, 62, 64, 67] },
	{ bass: 40, notes: [55, 59, 62, 66, 71] }
];
const PENTA = [69, 72, 74, 76, 79, 81, 84, 86, 88];
const CHORD_SECONDS = 14;

export class AmbientMusic {
	constructor() {
		this.ctx = null;
		this.enabled = true;
		this.playing = false;
		this.volume = 0.32;
		this.chordIdx = 0;
		this.nextChordAt = 0;
		this.nextBellAt = 0;
		this.timer = null;
	}

	/** Crea el contexto y el grafo de audio (sólo tras un gesto del usuario). */
	ensure() {
		if (this.ctx) return this.ctx;
		const AC = window.AudioContext || window.webkitAudioContext;
		if (!AC) return null;
		const ctx = this.ctx = new AC();
		this.master = ctx.createGain(); this.master.gain.value = 0;
		const comp = ctx.createDynamicsCompressor();
		comp.threshold.value = -20; comp.ratio.value = 3;
		this.master.connect(comp).connect(ctx.destination);
		// Reverberación: respuesta al impulso sintética de ~5 s
		this.reverb = ctx.createConvolver();
		this.reverb.buffer = this.impulse(5.2, 2.6);
		this.wet = ctx.createGain(); this.wet.gain.value = 0.55;
		this.reverb.connect(this.wet).connect(this.master);
		this.dry = ctx.createGain(); this.dry.gain.value = 0.6;
		this.dry.connect(this.master);
		// Eco para las campanillas
		this.delay = ctx.createDelay(2); this.delay.delayTime.value = 0.43;
		const fb = ctx.createGain(); fb.gain.value = 0.38;
		const dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2600;
		this.delay.connect(dlp).connect(fb).connect(this.delay);
		dlp.connect(this.reverb);
		// Filtro común de los pads con un LFO muy lento ("respiración")
		this.padFilter = ctx.createBiquadFilter();
		this.padFilter.type = 'lowpass'; this.padFilter.frequency.value = 820; this.padFilter.Q.value = 0.7;
		const lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
		lfo.frequency.value = 0.045; lfoGain.gain.value = 380;
		lfo.connect(lfoGain).connect(this.padFilter.frequency); lfo.start();
		this.padBus = ctx.createGain(); this.padBus.gain.value = 0.5;
		this.padFilter.connect(this.padBus);
		this.padBus.connect(this.dry); this.padBus.connect(this.reverb);
		this.wind();
		document.addEventListener('visibilitychange', () => {
			if (!this.ctx) return;
			if (document.hidden) this.ctx.suspend(); else if (this.playing) this.ctx.resume();
		});
		return ctx;
	}

	impulse(seconds, decay) {
		const ctx = this.ctx, len = Math.floor(ctx.sampleRate * seconds);
		const buf = ctx.createBuffer(2, len, ctx.sampleRate);
		for (let ch = 0; ch < 2; ch++) {
			const d = buf.getChannelData(ch);
			for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
		}
		return buf;
	}

	wind() {
		const ctx = this.ctx, len = ctx.sampleRate * 4;
		const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
		let last = 0;
		for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
		const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
		const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.6;
		const lfo = ctx.createOscillator(), lg = ctx.createGain();
		lfo.frequency.value = 0.03; lg.gain.value = 220;
		lfo.connect(lg).connect(bp.frequency); lfo.start();
		const g = ctx.createGain(); g.gain.value = 0.05;
		src.connect(bp).connect(g); g.connect(this.reverb); g.connect(this.dry);
		src.start();
	}

	pad(chord, t) {
		const ctx = this.ctx, dur = CHORD_SECONDS + 6;
		for (const n of chord.notes) {
			const env = ctx.createGain();
			env.gain.setValueAtTime(0, t);
			env.gain.linearRampToValueAtTime(0.055, t + 4.5);
			env.gain.setValueAtTime(0.055, t + dur - 6);
			env.gain.linearRampToValueAtTime(0, t + dur);
			env.connect(this.padFilter);
			for (const det of [-8, 7]) {
				const o = ctx.createOscillator();
				o.type = 'sawtooth'; o.frequency.value = mtof(n); o.detune.value = det + (Math.random() - 0.5) * 4;
				o.connect(env); o.start(t); o.stop(t + dur + 0.1);
			}
		}
		// Bajo de seno muy suave
		const b = ctx.createOscillator(), bg = ctx.createGain();
		b.type = 'sine'; b.frequency.value = mtof(chord.bass);
		bg.gain.setValueAtTime(0, t); bg.gain.linearRampToValueAtTime(0.14, t + 3); bg.gain.setValueAtTime(0.14, t + dur - 5); bg.gain.linearRampToValueAtTime(0, t + dur);
		b.connect(bg).connect(this.dry); b.start(t); b.stop(t + dur + 0.1);
	}

	bell(t, midi, amp = 0.06) {
		const ctx = this.ctx, f = mtof(midi);
		const g = ctx.createGain();
		g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
		const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
		if (pan) { pan.pan.value = (Math.random() - 0.5) * 1.2; g.connect(pan); pan.connect(this.dry); pan.connect(this.delay); pan.connect(this.reverb); }
		else { g.connect(this.dry); g.connect(this.delay); g.connect(this.reverb); }
		for (const [mult, a, type] of [[1, 1, 'sine'], [2.0, 0.25, 'sine'], [3.01, 0.12, 'triangle']]) {
			const o = ctx.createOscillator(), og = ctx.createGain();
			o.type = type; o.frequency.value = f * mult; og.gain.value = a;
			o.connect(og).connect(g); o.start(t); o.stop(t + 3.4);
		}
	}

	/** Planificador: programa acordes y campanillas con unos segundos de antelación. */
	tick() {
		const ctx = this.ctx, now = ctx.currentTime;
		while (this.nextChordAt < now + 3) {
			this.pad(CHORDS[this.chordIdx % CHORDS.length], this.nextChordAt);
			this.chordIdx++;
			this.nextChordAt += CHORD_SECONDS;
		}
		while (this.nextBellAt < now + 3) {
			const phrase = 1 + Math.floor(Math.random() * 3);
			let t = this.nextBellAt, idx = Math.floor(Math.random() * PENTA.length);
			for (let i = 0; i < phrase; i++) {
				idx = Math.max(0, Math.min(PENTA.length - 1, idx + Math.floor(Math.random() * 5) - 2));
				this.bell(t, PENTA[idx], 0.035 + Math.random() * 0.03);
				t += 0.35 + Math.random() * 0.5;
			}
			this.nextBellAt = t + 2.5 + Math.random() * 5;
		}
	}

	start() {
		if (!this.enabled) return;
		const ctx = this.ensure();
		if (!ctx) return;
		ctx.resume();
		if (!this.timer) {
			this.nextChordAt = Math.max(this.nextChordAt, ctx.currentTime + 0.1);
			this.nextBellAt = Math.max(this.nextBellAt, ctx.currentTime + 3);
			this.timer = setInterval(() => this.tick(), 500);
			this.tick();
		}
		this.playing = true;
		this.master.gain.cancelScheduledValues(ctx.currentTime);
		this.master.gain.setValueAtTime(this.master.gain.value, ctx.currentTime);
		this.master.gain.linearRampToValueAtTime(this.volume, ctx.currentTime + 4);
	}

	stop() {
		this.playing = false;
		if (!this.ctx) return;
		const ctx = this.ctx;
		this.master.gain.cancelScheduledValues(ctx.currentTime);
		this.master.gain.setValueAtTime(this.master.gain.value, ctx.currentTime);
		this.master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5);
		clearInterval(this.timer); this.timer = null;
	}

	toggle() {
		this.enabled = !this.enabled;
		if (this.enabled) this.start(); else this.stop();
		return this.enabled;
	}
}
