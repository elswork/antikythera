/**
 * astro.js — Modelo cinemático del Mecanismo de Anticitera + calendario + astronomía de calibración.
 *
 * Fuentes de los trenes de engranajes (número de dientes y relaciones):
 *   - Freeth et al., "Decoding the ancient Greek astronomical calculator…", Nature 444 (2006)
 *   - Freeth et al., "Calendars with Olympiad display and eclipse prediction…", Nature 454 (2008)
 *   - Freeth et al., "A Model of the Cosmos in the ancient Greek Antikythera Mechanism", Sci. Rep. 11 (2021)
 *
 * El cielo de la bóveda NO se calcula con efemérides modernas: se calcula con lo que el mecanismo
 * "sabe". El mecanismo se *calibra* en una fecha (como lo haría su operador) con posiciones reales,
 * y a partir de ahí todo avanza exclusivamente por las relaciones de los engranajes.
 */

export const DEG = Math.PI / 180;
export const TAU = Math.PI * 2;
export const J2000 = 2451545.0;
/** Año del mecanismo: 365 días del calendario egipcio + ¼ (ciclo calípico de 76 años = 27 759 días). */
export const YEAR = 365.25;
export const SYNODIC = 29.530589;

export const wrap360 = (a) => ((a % 360) + 360) % 360;
export const wrap180 = (a) => { const w = wrap360(a); return w > 180 ? w - 360 : w; };
const sinD = (a) => Math.sin(a * DEG);

/* ------------------------------------------------------------------ */
/*  Tren de engranajes (Freeth 2006/2008/2021)                         */
/* ------------------------------------------------------------------ */

/** Ejes (árboles). Cada engranaje pertenece a un eje y gira solidario con él. */
export const GEARS = {
	a1: { n: 48, arbor: 'A', info: 'Corona de la manivela', role: 'Entrada de movimiento. 223/48 vueltas de manivela = 1 año.' },
	b1: { n: 223, arbor: 'B', info: 'Rueda principal', role: '1 vuelta = 1 año solar. Lleva el puntero del Sol medio.' },
	b2: { n: 64, arbor: 'B', info: 'Piñón solidario de b1', role: 'Arranca los trenes lunar y metónico.' },
	c1: { n: 38, arbor: 'C', info: 'Tren lunar', role: '64/38 · 48/24 · 127/32 = 254/19 meses siderales por año.' },
	c2: { n: 48, arbor: 'C', info: 'Tren lunar', role: 'Segunda etapa del tren lunar.' },
	d1: { n: 24, arbor: 'D', info: 'Tren lunar', role: 'Tercera etapa del tren lunar.' },
	d2: { n: 127, arbor: 'D', info: 'Rueda de 127 dientes', role: '127 = 254/2: clave de la relación sideral 254/19.' },
	e2: { n: 32, arbor: 'E', info: 'Eje lunar interior', role: 'Gira 254/19 veces por año (mes sideral medio).' },
	e5: { n: 50, arbor: 'E', info: 'Entrada al pin-y-ranura', role: 'Mueve k1 sobre la plataforma excéntrica.' },
	k1: { n: 50, arbor: 'K1', info: 'Rueda del PIN', role: 'Su pin entra en la ranura de k2 (ejes separados ~1,1 mm).' },
	k2: { n: 50, arbor: 'K2', info: 'Rueda de la RANURA', role: 'Velocidad variable: reproduce la anomalía lunar de Hiparco.' },
	e6: { n: 50, arbor: 'E6', info: 'Salida del pin-y-ranura', role: 'Devuelve el movimiento lunar ya con anomalía.' },
	e1: { n: 32, arbor: 'E6', info: 'Retorno al eje central', role: 'Transmite la Luna verdadera a b3.' },
	b3: { n: 32, arbor: 'B3', info: 'Salida lunar', role: 'Mueve la aguja de la Luna en la esfera frontal.' },
	e3: { n: 223, arbor: 'EP', info: 'Plataforma excéntrica (223)', role: '1 vuelta cada 8,88 años: giro de la línea de ápsides lunar.' },
	e4: { n: 188, arbor: 'EP', info: 'Rueda de 188', role: 'Toma el movimiento de la plataforma hacia el Saros.' },
	f1: { n: 53, arbor: 'F', info: 'Tren del Saros', role: '188/53 · 30/54 → 4 vueltas por Saros.' },
	f2: { n: 30, arbor: 'F', info: 'Tren del Saros', role: 'Segunda etapa hacia la espiral del Saros.' },
	g1: { n: 54, arbor: 'G', info: 'Eje del SAROS', role: 'Espiral de 4 vueltas = 223 meses sinódicos (18 a 11 d).' },
	g2: { n: 20, arbor: 'G', info: 'Tren del Exeligmos', role: 'Reduce hacia el dial del Exeligmos.' },
	h1: { n: 60, arbor: 'H', info: 'Tren del Exeligmos', role: '20/60 · 15/60.' },
	h2: { n: 15, arbor: 'H', info: 'Tren del Exeligmos', role: 'Segunda etapa.' },
	i1: { n: 60, arbor: 'I', info: 'Dial del EXELIGMOS', role: '1 vuelta = 3 Saros = 54 años 33 días.' },
	l1: { n: 38, arbor: 'L', info: 'Tren metónico', role: '64/38 · 53/96 · 15/53 = 5/19 vueltas por año.' },
	l2: { n: 53, arbor: 'L', info: 'Tren metónico', role: 'Segunda etapa.' },
	m1: { n: 96, arbor: 'M', info: 'Tren metónico', role: 'Tercera etapa.' },
	m2: { n: 15, arbor: 'M', info: 'Tren metónico', role: 'Engrana con n1.' },
	m3: { n: 27, arbor: 'M', info: 'Motor de la plataforma', role: 'Mueve e3: 0,9298 · 27/223 = 1/8,88 vueltas por año.' },
	n1: { n: 53, arbor: 'N', info: 'Eje METÓNICO', role: 'Espiral de 5 vueltas = 235 meses = 19 años.' },
	n2: { n: 57, arbor: 'N', info: 'Hacia la Olimpiada', role: '57/60 → ¼ de vuelta por año.' },
	n3: { n: 15, arbor: 'N', info: 'Hacia el ciclo calípico', role: '15/60 · 12/60 → 1 vuelta en 76 años.' },
	o1: { n: 60, arbor: 'O', info: 'Dial de la OLIMPIADA', role: '1 vuelta = 4 años (juegos panhelénicos).' },
	p1: { n: 60, arbor: 'P', info: 'Tren calípico', role: 'Primera reducción.' },
	p2: { n: 12, arbor: 'P', info: 'Tren calípico', role: 'Segunda reducción.' },
	q1: { n: 60, arbor: 'Q', info: 'Dial CALÍPICO', role: '1 vuelta = 76 años = 4 ciclos metónicos.' }
};

/** Engranes [motor, conducido, marco]. Marco 'EP' = engrane sobre la plataforma excéntrica giratoria. */
export const MESHES = [
	['b2', 'c1'], ['c2', 'd1'], ['d2', 'e2'],
	['e5', 'k1', 'EP'], ['k2', 'e6', 'EP'], ['e1', 'b3'],
	['b2', 'l1'], ['l2', 'm1'], ['m3', 'e3'], ['m2', 'n1'],
	['e4', 'f1'], ['f2', 'g1'], ['g2', 'h1'], ['h2', 'i1'],
	['n2', 'o1'], ['n3', 'p1'], ['p2', 'q1']
];

/** Velocidades medias de cada eje en vueltas/año (signo + = antihorario visto desde delante). */
export function computeArborRates() {
	const rates = { B: -1 };
	rates.A = (223 / 48); // la manivela (corona a1, eje perpendicular)
	// k1→k2 es el pin-y-ranura: en promedio K2 gira como K1.
	const linkK = () => { if (rates.K1 !== undefined && rates.K2 === undefined) rates.K2 = rates.K1; };
	let changed = true;
	while (changed) {
		changed = false;
		linkK();
		for (const [g1, g2, frame] of MESHES) {
			const a1 = GEARS[g1].arbor, a2 = GEARS[g2].arbor;
			if (rates[a1] === undefined || rates[a2] !== undefined) continue;
			if (frame && rates[frame] === undefined) continue;
			const f = frame ? rates[frame] : 0;
			rates[a2] = f - (rates[a1] - f) * GEARS[g1].n / GEARS[g2].n;
			changed = true;
		}
	}
	return rates;
}
export const RATES = computeArborRates();

/* ------------------------------------------------------------------ */
/*  Calendario (juliano antes de 1582, gregoriano después)             */
/* ------------------------------------------------------------------ */

export function calToJD(y, m, d) {
	const gregorian = y > 1582 || (y === 1582 && (m > 10 || (m === 10 && d >= 15)));
	let Y = y, M = m;
	if (M <= 2) { Y -= 1; M += 12; }
	const A = Math.floor(Y / 100);
	const B = gregorian ? 2 - A + Math.floor(A / 4) : 0;
	return Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + d + B - 1524.5;
}

export function jdToCal(jd) {
	const z = Math.floor(jd + 0.5), f = jd + 0.5 - z;
	let A = z;
	if (z >= 2299161) {
		const al = Math.floor((z - 1867216.25) / 36524.25);
		A = z + 1 + al - Math.floor(al / 4);
	}
	const B = A + 1524, C = Math.floor((B - 122.1) / 365.25);
	const D = Math.floor(365.25 * C), E = Math.floor((B - D) / 30.6001);
	const dayF = B - D - Math.floor(30.6001 * E) + f;
	const month = E < 14 ? E - 1 : E - 13;
	const year = month > 2 ? C - 4716 : C - 4715;
	const day = Math.floor(dayF);
	return { year, month, day, hours: (dayF - day) * 24, julian: z < 2299161 };
}

const MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function formatYear(y) { return y <= 0 ? `${1 - y} a.C.` : `${y} d.C.`; }

export function formatDate(jd, withTime = false) {
	const c = jdToCal(jd);
	let s = `${c.day} ${MONTHS_ES[c.month - 1]} ${formatYear(c.year)}`;
	if (withTime) {
		const h = Math.floor(c.hours), mi = Math.floor((c.hours - h) * 60);
		s += ` · ${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
	}
	return s;
}

/** Calendario civil egipcio (era de Nabonasar, 1 Thoth = 26 feb 747 a.C.). */
export const EGYPTIAN_MONTHS = ['ΘΩΥΘ', 'ΦΑΩΦΙ', 'ΑΘΥΡ', 'ΧΟΙΑΚ', 'ΤΥΒΙ', 'ΜΕΧΕΙΡ', 'ΦΑΜΕΝΩΘ', 'ΦΑΡΜΟΥΘΙ', 'ΠΑΧΩΝ', 'ΠΑΥΝΙ', 'ΕΠΙΦΙ', 'ΜΕΣΟΡΗ', 'ΕΠΑΓΟΜΕΝΑΙ'];
const NABONASSAR = 1448637.5;
export function egyptianDate(jd) {
	const days = Math.floor(jd - NABONASSAR);
	const idx = ((days % 365) + 365) % 365;
	return { month: Math.floor(idx / 30), day: (idx % 30) + 1, dayOfYear: idx };
}

/** Zodiaco tal como aparece inscrito en la esfera frontal. */
export const ZODIAC = [
	{ gr: 'ΚΡΙΟΣ', es: 'Aries' }, { gr: 'ΤΑΥΡΟΣ', es: 'Tauro' }, { gr: 'ΔΙΔΥΜΟΙ', es: 'Géminis' },
	{ gr: 'ΚΑΡΚΙΝΟΣ', es: 'Cáncer' }, { gr: 'ΛΕΩΝ', es: 'Leo' }, { gr: 'ΠΑΡΘΕΝΟΣ', es: 'Virgo' },
	{ gr: 'ΧΗΛΑΙ', es: 'Libra (Pinzas)' }, { gr: 'ΣΚΟΡΠΙΟΣ', es: 'Escorpio' }, { gr: 'ΤΟΞΟΤΗΣ', es: 'Sagitario' },
	{ gr: 'ΑΙΓΟΚΕΡΩΣ', es: 'Capricornio' }, { gr: 'ΥΔΡΟΧΟΟΣ', es: 'Acuario' }, { gr: 'ΙΧΘΥΕΣ', es: 'Piscis' }
];

export const PLANETS = [
	{ id: 'mercury', es: 'Mercurio', gr: 'ΣΤΙΛΒΩΝ', a: 0.3871, syn: 1513, yrs: 480, inner: true, color: 0xd8d8e0, L: [252.250906, 149474.0722491], peri: 77.456, e: 0.2056 },
	{ id: 'venus', es: 'Venus', gr: 'ΦΩΣΦΟΡΟΣ', a: 0.7233, syn: 289, yrs: 462, inner: true, color: 0xfff1c4, L: [181.979801, 58519.2130302], peri: 131.564, e: 0.0068 },
	{ id: 'mars', es: 'Marte', gr: 'ΠΥΡΟΕΙΣ', a: 1.5237, syn: 133, yrs: 284, inner: false, color: 0xff6a4a, L: [355.433, 19141.6964471], peri: 336.06, e: 0.0934 },
	{ id: 'jupiter', es: 'Júpiter', gr: 'ΦΑΕΘΩΝ', a: 5.2026, syn: 315, yrs: 344, inner: false, color: 0xfff4e0, L: [34.351519, 3036.3027748], peri: 14.331, e: 0.0484 },
	{ id: 'saturn', es: 'Saturno', gr: 'ΦΑΙΝΩΝ', a: 9.5549, syn: 427, yrs: 442, inner: false, color: 0xe8d29a, L: [50.077444, 1223.5110686], peri: 93.057, e: 0.0542 }
];
// Vueltas heliocéntricas por año según las relaciones de periodo de Freeth 2021
for (const p of PLANETS) p.rate = p.inner ? 1 + p.syn / p.yrs : 1 - p.syn / p.yrs;

/* ------------------------------------------------------------------ */
/*  Astronomía "real" (Meeus, baja precisión) — SOLO para calibrar     */
/* ------------------------------------------------------------------ */

function trueHelioLongitude(p, T) {
	const L = p.L[0] + p.L[1] * T;
	const M = (L - p.peri) * DEG;
	const C = (2 * p.e - p.e ** 3 / 4) * Math.sin(M) + 1.25 * p.e * p.e * Math.sin(2 * M);
	return wrap360(L + C / DEG);
}

export function realElements(jd) {
	const T = (jd - J2000) / 36525;
	const earthL = 100.466457 + 36000.7698278 * T;
	return {
		T,
		sunMean: wrap360(280.46646 + 36000.76983 * T),
		sunApogee: wrap360(102.93735 + 1.71946 * T),
		moonMean: wrap360(218.3164477 + 481267.88123421 * T),
		moonAnomaly: wrap360(134.9633964 + 477198.8675055 * T),
		node: wrap360(125.0445479 - 1934.1362891 * T),
		planets: Object.fromEntries(PLANETS.map((p) => [p.id, trueHelioLongitude(p, T)])),
		earthMean: wrap360(earthL)
	};
}

export function obliquity(jd) { return 23.439291 - 0.0130042 * (jd - J2000) / 36525; }
/** Precesión general en longitud (grados) respecto a J2000. */
export function precession(jd) { const T = (jd - J2000) / 36525; return (5029.0966 * T + 1.11113 * T * T) / 3600; }
/** Tiempo sidéreo medio de Greenwich (grados). */
export function gmst(jd) {
	const d = jd - J2000, T = d / 36525;
	return wrap360(280.46061837 + 360.98564736629 * d + 0.000387933 * T * T);
}

/* ------------------------------------------------------------------ */
/*  Fechas históricas                                                  */
/* ------------------------------------------------------------------ */

/** 23 dic 178 a.C. (juliano): fecha de puesta en marcha propuesta por Voulgaris et al. (2022). */
export const JD_START = calToJD(-177, 12, 23) + 0.5;
/** Inicio de la 1.ª Olimpiada (verano del 776 a.C.). */
const JD_OLYMPIAD = calToJD(-775, 7, 1);
/** Inicio del primer ciclo calípico (solsticio de verano del 330 a.C.). */
const JD_CALLIPPUS = calToJD(-329, 6, 28);
/** Inicio del dial del Saros propuesto por Carman & Evans (2014): 28 abr 205 a.C. */
const JD_SAROS = calToJD(-204, 4, 28);

/** Juegos por año del dial de la Olimpiada (Freeth et al. 2008). */
export const GAMES = [
	['ΙΣΘΜΙΑ · Ístmicos', 'ΟΛΥΜΠΙΑ · Olímpicos'],
	['ΝΕΜΕΑ · Nemeos', 'ΝΑΑ · Naa (Dodona)'],
	['ΙΣΘΜΙΑ · Ístmicos', 'ΠΥΘΙΑ · Píticos (Delfos)'],
	['ΝΕΜΕΑ · Nemeos', 'ΑΛΙΕΙΑ · Halieia (Rodas)']
];

/* ------------------------------------------------------------------ */
/*  Modelo del mecanismo                                               */
/* ------------------------------------------------------------------ */

/** Pin-y-ranura: desplazamiento ~1,1 mm entre ejes de k1/k2 con pin a ~9,6 mm (Freeth 2006). */
export const PIN_SLOT_E = 1.1 / 9.6;
/** Ecuación de centro solar de Hiparco (2;23°), hipotética en Freeth 2021. */
const SUN_EQ = 2.38;
const NODE_PERIOD = 18.61; // aguja "dragón" de los nodos (propuesta; ver Freeth 2021 / Voulgaris 2023)

/** Ángulo de salida de la rueda ranurada (k2) dado el ángulo del pin (k1), relativo a la plataforma. */
export function pinSlot(a) { return Math.atan2(Math.sin(a), Math.cos(a) - PIN_SLOT_E); }

export class AntikytheraModel {
	constructor(jd = JD_START) { this.calibrate(jd); }

	/** "Poner en hora" el mecanismo en una fecha: igual que haría su operador con las tablas de su época. */
	calibrate(jd) {
		this.jd0 = jd;
		const r = realElements(jd);
		this.sunMean0 = r.sunMean;
		this.sunApogee = r.sunApogee; // fija: el mecanismo no conoce su movimiento
		this.moonMean0 = r.moonMean;
		this.moonPerigee0 = wrap360(r.moonMean - r.moonAnomaly);
		this.node0 = r.node;
		this.planet0 = r.planets;
		this.earth0 = wrap360(r.sunMean + 180);
		this.metonic0 = (jd - JD_CALLIPPUS) / SYNODIC;        // meses desde el inicio calípico
		this.callippic0 = (jd - JD_CALLIPPUS) / YEAR;          // años
		this.olympiad0 = (jd - JD_OLYMPIAD) / YEAR;            // años
		this.saros0 = (jd - JD_SAROS) / SYNODIC;               // meses desde el inicio del dial
	}

	years(jd) { return (jd - this.jd0) / YEAR; }

	/** Estado completo del mecanismo para una fecha (todo deriva de los engranajes). */
	state(jd) {
		const t = this.years(jd);
		const s = { jd, t };
		// Sol: b1 (1 vuelta/año) + anomalía solar de Hiparco
		s.sunMean = wrap360(this.sunMean0 + 360 * t);
		s.sun = wrap360(s.sunMean - SUN_EQ * sinD(s.sunMean - this.sunApogee));
		// Luna: tren 254/19 + plataforma e3 (ápsides) + pin-y-ranura
		const moonRate = RATES.E;           // +254/19
		const apseRate = RATES.EP;          // +1/8,88
		s.moonMean = wrap360(this.moonMean0 + 360 * moonRate * t);
		s.perigee = wrap360(this.moonPerigee0 + 360 * apseRate * t);
		const M = wrap360(s.moonMean - s.perigee) * DEG;
		s.moonAnomalyDeg = (pinSlot(M) - M) / DEG;
		s.moon = wrap360(s.moonMean + s.moonAnomalyDeg);
		s.node = wrap360(this.node0 - 360 * t / NODE_PERIOD);
		s.moonLat = 5.145 * sinD(s.moon - s.node);
		s.elong = wrap360(s.moon - s.sun);                      // 0 = nueva, 180 = llena
		s.phase = (1 - Math.cos(s.elong * DEG)) / 2;            // fracción iluminada
		// Planetas (Freeth 2021): relaciones de periodo sobre órbitas circulares (≡ epiciclos)
		const earth = (this.earth0 + 360 * t) * DEG;
		s.planets = {};
		for (const p of PLANETS) {
			const L = (this.planet0[p.id] + 360 * p.rate * t) * DEG;
			const x = p.a * Math.cos(L) - Math.cos(earth), y = p.a * Math.sin(L) - Math.sin(earth);
			s.planets[p.id] = wrap360(Math.atan2(y, x) / DEG);
		}
		// Diales traseros: todos con las velocidades de sus ejes
		s.metonicMonths = this.metonic0 + t * RATES.N * 47;          // 47 meses por vuelta (5 vueltas = 235)
		s.sarosMonths = this.saros0 + t * RATES.G * (223 / 4);       // 55¾ meses por vuelta
		s.callippicYears = this.callippic0 + t * RATES.Q * 76;
		s.olympiadYears = this.olympiad0 - t * RATES.O * 4;
		s.exeligmos = (this.saros0 / 669) + t * RATES.I;             // vueltas
		const m235 = ((s.metonicMonths % 235) + 235) % 235;
		s.metonicCell = Math.floor(m235);
		s.metonicYear = Math.floor(m235 / (235 / 19)) + 1;
		const s223 = ((s.sarosMonths % 223) + 223) % 223;
		s.sarosCell = Math.floor(s223);
		s.sarosIndex = Math.floor(s.sarosMonths / 223);
		s.callippicSector = Math.floor((((s.callippicYears % 76) + 76) % 76) / 19);
		s.olympiadYear = Math.floor(((s.olympiadYears % 4) + 4) % 4);
		s.exeligmosSector = Math.floor((((s.exeligmos % 1) + 1) % 1) * 3);
		return s;
	}

	/** Glifos del dial del Saros: eclipses previstos por el propio mecanismo para el ciclo indicado. */
	sarosGlyphs(sarosIndex) {
		const glyphs = [];
		const base = this.jd0 + (sarosIndex * 223 - this.saros0) * SYNODIC; // inicio del ciclo (mes 0)
		for (let i = 0; i < 223; i++) {
			// Mes i: la luna nueva media cae ~ al inicio del mes; la llena ~ a mitad
			const nm = this.findSyzygy(base + i * SYNODIC, 0);
			const fm = this.findSyzygy(base + (i + 0.5) * SYNODIC, 180);
			const se = eclipseKind(this.state(nm), 0);
			const le = eclipseKind(this.state(fm), 180);
			glyphs.push({ solar: se, lunar: le, jdNew: nm, jdFull: fm });
		}
		return glyphs;
	}

	/** Busca la sicigia (elongación = target) más cercana a jdGuess con Newton. */
	findSyzygy(jdGuess, target) {
		let jd = jdGuess;
		for (let i = 0; i < 6; i++) {
			const d = wrap180(this.state(jd).elong - target);
			jd -= d / 12.19;
			if (Math.abs(d) < 0.01) break;
		}
		return jd;
	}
}

/** Límites eclípticos (distancia del Sol al nodo en la sicigia). */
export function eclipseKind(s, target) {
	const f = Math.abs(wrap180(s.sun - s.node));
	const dist = Math.min(f, 180 - f);
	if (target === 0) return dist < 15.4 ? (dist < 10.5 ? 'central' : 'parcial') : null;
	return dist < 11.8 ? (dist < 6 ? 'total' : 'parcial') : null;
}

/* ------------------------------------------------------------------ */
/*  Motor de eventos destacados                                        */
/* ------------------------------------------------------------------ */

/** Parapegma: fases estelares inscritas en la esfera frontal, ligadas a la longitud del Sol (aprox., Rodas s. II a.C.). */
const PARAPEGMA = [
	{ lon: 48, gr: 'ΠΛΕΙΑΣ ΕΠΙΤΕΛΛΕΙ ΕΩΙΑ', es: 'Orto helíaco de las Pléyades', detail: 'Comienza la siega (Hesíodo)', star: 'Pleiades' },
	{ lon: 62, gr: 'ΥΑΔΕΣ ΕΠΙΤΕΛΛΟΥΣΙΝ', es: 'Orto helíaco de las Híades', detail: 'Visibles al alba antes del Sol', star: 'Aldebaran' },
	{ lon: 92, gr: 'ΩΡΙΩΝ ΕΠΙΤΕΛΛΕΙ', es: 'Orto helíaco de Orión', detail: 'Tiempo de trillar el grano', star: 'Betelgeuse' },
	{ lon: 122, gr: 'ΚΥΩΝ ΕΠΙΤΕΛΛΕΙ', es: 'Orto helíaco de Sirio', detail: 'Empiezan los días de canícula', star: 'Sirius' },
	{ lon: 172, gr: 'ΑΡΚΤΟΥΡΟΣ ΕΠΙΤΕΛΛΕΙ ΕΩΙΟΣ', es: 'Orto helíaco de Arturo', detail: 'Vendimia', star: 'Arcturus' },
	{ lon: 222, gr: 'ΠΛΕΙΑΣ ΔΥΝΕΙ ΕΩΙΑ', es: 'Ocaso matutino de las Pléyades', detail: 'Tiempo de arar y sembrar', star: 'Pleiades' }
];
const SEASONS = [
	{ lon: 0, gr: 'ΙΣΗΜΕΡΙΑ ΕΑΡΙΝΗ', es: 'Equinoccio de primavera' },
	{ lon: 90, gr: 'ΤΡΟΠΑΙ ΘΕΡΙΝΑΙ', es: 'Solsticio de verano' },
	{ lon: 180, gr: 'ΙΣΗΜΕΡΙΑ ΜΕΤΟΠΩΡΙΝΗ', es: 'Equinoccio de otoño' },
	{ lon: 270, gr: 'ΤΡΟΠΑΙ ΧΕΙΜΕΡΙΝΑΙ', es: 'Solsticio de invierno' }
];

/** Cruce de una longitud objetivo entre a y b (grados, moviéndose poco). */
function crossed(a, b, target) {
	const da = wrap180(a - target), db = wrap180(b - target);
	return (da < 0 && db >= 0) || (da >= 0 && db < 0) ? (Math.abs(da) < 90 && Math.abs(db) < 90) : false;
}

export class EventEngine {
	constructor(model) { this.model = model; this.prev = null; this.retro = {}; this.conj = {}; this.venusElong = null; }
	reset() { this.prev = null; this.retro = {}; this.conj = {}; this.venusElong = null; }

	/** Avanza de jdA a jdB en subpasos ≤ 4 días y devuelve los eventos detectados. */
	advance(jdB) {
		const out = [];
		if (!this.prev) { this.prev = this.model.state(jdB); return out; }
		const jdA = this.prev.jd;
		const span = jdB - jdA;
		if (span === 0) return out;
		const steps = Math.min(400, Math.max(1, Math.ceil(Math.abs(span) / 4)));
		for (let i = 1; i <= steps; i++) {
			const cur = this.model.state(jdA + span * i / steps);
			this.detect(this.prev, cur, out);
			this.prev = cur;
		}
		return out;
	}

	detect(a, b, out) {
		// Lunaciones y eclipses
		for (const target of [0, 180]) {
			if (!crossed(a.elong, b.elong, target)) continue;
			const jd = this.model.findSyzygy(b.jd, target);
			const st = this.model.state(jd);
			const kind = eclipseKind(st, target);
			if (kind) {
				out.push(target === 0
					? { pri: 3, kind: 'eclipse-solar', jd, title: `Eclipse de Sol (${kind})`, gr: 'ΗΛΙΟΣ · glifo Η del Saros', detail: `Previsto en la celda ${b.sarosCell + 1} de la espiral del Saros`, body: 'sun', color: '#ffcf6b' }
					: { pri: 3, kind: 'eclipse-lunar', jd, title: `Eclipse de Luna (${kind})`, gr: 'ΣΕΛΗΝΗ · glifo Σ del Saros', detail: `Previsto en la celda ${b.sarosCell + 1} de la espiral del Saros`, body: 'moon', color: '#ff7a5c' });
			} else {
				out.push(target === 0
					? { pri: 0, kind: 'new', jd, title: 'Luna nueva', gr: 'ΝΟΥΜΗΝΙΑ', detail: `Comienza el mes ${b.metonicCell + 1}/235 del ciclo metónico`, body: 'moon', color: '#9fb4ff' }
					: { pri: 0, kind: 'full', jd, title: 'Luna llena', gr: 'ΠΑΝΣΕΛΗΝΟΣ', detail: 'La esfera lunar muestra su cara de plata', body: 'moon', color: '#e8eeff' });
			}
		}
		// Estaciones
		for (const e of SEASONS) if (crossed(a.sun, b.sun, e.lon)) out.push({ pri: 2, kind: 'season', jd: b.jd, title: e.es, gr: e.gr, detail: `El Sol entra en ${ZODIAC[Math.round(e.lon / 30) % 12].gr}`, body: 'sun', color: '#ffd98a' });
		// Parapegma
		for (const e of PARAPEGMA) if (crossed(a.sun, b.sun, e.lon)) out.push({ pri: 1, kind: 'parapegma', jd: b.jd, title: e.es, gr: e.gr, detail: `Parapegma · ${e.detail}`, star: e.star, color: '#bfe6ff' });
		// Juegos panhelénicos (dial de la Olimpiada)
		if (a.olympiadYear !== b.olympiadYear) {
			const g = GAMES[b.olympiadYear];
			out.push({ pri: 2, kind: 'games', jd: b.jd, title: `Año ${b.olympiadYear + 1} de la Olimpiada`, gr: g.join('  ·  '), detail: 'Dial de la Olimpiada (esfera trasera)', color: '#7ff0c0' });
		}
		// Ciclos completos
		if (Math.floor(a.metonicMonths / 235) !== Math.floor(b.metonicMonths / 235)) out.push({ pri: 3, kind: 'cycle', jd: b.jd, title: 'Ciclo metónico completado', gr: 'ΜΕΤΩΝΟΣ ΚΥΚΛΟΣ · 19 años = 235 meses', detail: 'La aguja vuelve al inicio de la espiral de 5 vueltas', color: '#f2d98d' });
		if (Math.floor(a.sarosMonths / 223) !== Math.floor(b.sarosMonths / 223)) out.push({ pri: 3, kind: 'cycle', jd: b.jd, title: 'Ciclo de Saros completado', gr: 'ΣΑΡΟΣ · 223 meses sinódicos', detail: 'Los eclipses vuelven a repetirse en el mismo orden', color: '#f2d98d' });
		if (Math.floor(a.callippicYears / 76) !== Math.floor(b.callippicYears / 76)) out.push({ pri: 3, kind: 'cycle', jd: b.jd, title: 'Ciclo calípico completado', gr: 'ΚΑΛΛΙΠΠΟΣ · 76 años', detail: '4 ciclos metónicos menos un día', color: '#f2d98d' });
		// Planetas: retrogradaciones y conjunciones
		const dt = b.jd - a.jd;
		if (Math.abs(dt) > 1e-6) {
			for (const p of PLANETS) {
				const v = wrap180(b.planets[p.id] - a.planets[p.id]) / dt;
				const r = v < 0;
				if (this.retro[p.id] !== undefined && this.retro[p.id] !== r && Math.abs(dt) < 20) {
					out.push({ pri: 1, kind: 'retro', jd: b.jd, title: r === (dt > 0) ? `${p.es} inicia su retrogradación` : `${p.es} vuelve al movimiento directo`, gr: `${p.gr} · ΣΤΗΡΙΓΜΟΣ (estación)`, detail: `En ${ZODIAC[Math.floor(b.planets[p.id] / 30)].gr}`, body: p.id, color: '#' + p.color.toString(16).padStart(6, '0') });
				}
				this.retro[p.id] = r;
			}
			const ids = PLANETS.map((p) => p.id);
			for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
				const key = ids[i] + ids[j];
				const sep = Math.abs(wrap180(b.planets[ids[i]] - b.planets[ids[j]]));
				const close = sep < 1.2;
				const visible = Math.abs(wrap180(b.planets[ids[i]] - b.sun)) > 14 && Math.abs(wrap180(b.planets[ids[j]] - b.sun)) > 14;
				if (close && !this.conj[key] && visible) {
					const pi = PLANETS[i], pj = PLANETS[j];
					const major = !pi.inner || (pi.id === 'venus' && !pj.inner);
					out.push({ pri: major ? 2 : 1, kind: 'conj', jd: b.jd, title: `Conjunción ${pi.es} – ${pj.es}`, gr: `${pi.gr} · ${pj.gr}`, detail: `Separación ${sep.toFixed(1)}° en ${ZODIAC[Math.floor(b.planets[ids[i]] / 30)].gr}`, body: ids[i], color: '#ffe7a8' });
				}
				this.conj[key] = close ? true : sep > 3 ? false : this.conj[key];
			}
			// Venus: máxima elongación (lucero del alba / de la tarde)
			const ve = wrap180(b.planets.venus - b.sun);
			if (this.venusElong !== null) {
				const prevAbs = Math.abs(this.venusElong.prev), curAbs = Math.abs(ve);
				if (this.venusElong.growing && curAbs < prevAbs && prevAbs > 40 && Math.abs(dt) < 20) {
					out.push({ pri: 1, kind: 'elong', jd: b.jd, title: ve > 0 ? 'Venus, lucero vespertino máximo' : 'Venus, lucero del alba máximo', gr: ve > 0 ? 'ΕΣΠΕΡΟΣ' : 'ΦΩΣΦΟΡΟΣ', detail: `Elongación máxima ≈ ${prevAbs.toFixed(0)}°`, body: 'venus', color: '#fff1c4' });
				}
				this.venusElong.growing = curAbs > prevAbs;
				this.venusElong.prev = ve;
			} else this.venusElong = { prev: ve, growing: false };
		}
	}
}
