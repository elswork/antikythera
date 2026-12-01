/**
 * cosmos.js — Motor cinemático, epicíclico y astronómico del Mecanismo de Anticitera (Edición Arquímedes).
 *
 * Referencias científicas implementadas:
 *   - Freeth et al., Nature 444 (2006): tren lunar de 254/19 y diferencial pin-and-slot (k1/k2 sobre e3).
 *   - Freeth et al., Nature 454 (2008): diales de Olimpiada (Juegos Panhelénicos), Calípico, Metónico, Saros y Exeligmos.
 *   - Freeth et al., Scientific Reports 11 (2021, UCL): Cosmos frontal con relaciones de periodo planetarias
 *     (Venus 289/462, Saturno 427/442, Mercurio 1513/480, Marte 133/284, Júpiter 315/344) y seguidores ranurados.
 *   - Voulgaris et al. (2022) & Carman/Evans (2014): épocas de calibración de los diales.
 */

export const DEG = Math.PI / 180;
export const TAU = Math.PI * 2;
export const J2000 = 2451545.0;
export const YEAR = 365.25;
export const SYNODIC = 29.530589;

export const wrap360 = (a) => ((a % 360) + 360) % 360;
export const wrap180 = (a) => {
	const w = wrap360(a);
	return w > 180 ? w - 360 : w;
};
const sinD = (a) => Math.sin(a * DEG);
const cosD = (a) => Math.cos(a * DEG);

/* ------------------------------------------------------------------ */
/*  Familias cinemáticas (para resaltado de trenes de potencia)        */
/* ------------------------------------------------------------------ */
export const TRAINS = {
	all: { label: 'Todos los trenes', gr: 'ΠΑΝΤΑ ΤΑ ΤΥΜΠΑΝΑ', color: 0xf4d47c },
	solar: { label: 'Tren Solar y Calendario', gr: 'ΗΛΙΑΚΟΣ ΚΥΚΛΟΣ', color: 0xffb830 },
	cosmos: { label: 'Cosmos Planetario (UCL 2021)', gr: 'ΠΛΑΝΗΤΑΙ · ΚΟΣΜΟΣ', color: 0x5cd6ff },
	lunar: { label: 'Anomalía Lunar de Hiparco', gr: 'ΣΕΛΗΝΗΣ ΑΝΩΜΑΛΙΑ', color: 0xe6f0ff },
	metonic: { label: 'Espiral Metónica (19 años)', gr: 'ΜΕΤΩΝΟΣ ΕΛΙΞ', color: 0x7ef0b8 },
	olympiad: { label: 'Olimpiada y Ciclo Calípico', gr: 'ΟΛΥΜΠΙΑΣ · ΚΑΛΛΙΠΠΟΣ', color: 0xc29bff },
	saros: { label: 'Eclipses: Saros y Exeligmos', gr: 'ΣΑΡΟΣ · ΕΚΛΕΙΨΕΙΣ', color: 0xff6e54 }
};

/* ------------------------------------------------------------------ */
/*  Niveles de evidencia arqueológica y científica (UCL 2021 / CT)     */
/* ------------------------------------------------------------------ */
export const EVIDENCE_TIERS = {
	preserved: {
		id: 'preserved',
		short: 'Conservado en fragmentos',
		badge: '🟢 Evidencia física',
		color: 0x2dd498,
		hex: '#4be8a5'
	},
	deduced: {
		id: 'deduced',
		short: 'Deducción epigráfica / geométrica',
		badge: '🟡 Deducción documental',
		color: 0xf5b841,
		hex: '#f8cb66'
	},
	hypothetical: {
		id: 'hypothetical',
		short: 'Hipótesis mecánica (UCL 2021)',
		badge: '🔵 Hipótesis deductiva',
		color: 0x47d7ff,
		hex: '#6be4ff'
	}
};

/* ------------------------------------------------------------------ */
/*  Catálogo completo de engranajes (35 clásicos + trenes frontales)   */
/* ------------------------------------------------------------------ */
export const GEARS = {
	a1: { n: 48, arbor: 'A', train: 'solar', evidence: 'deduced', sourceNote: 'Sin rueda conservada · Deducida por el soporte lateral del Frag. A.', info: 'a1 · Corona de entrada (48 dientes)', role: 'Engrana perpendicularmente con la rueda solar b1 (223/48 = 4,646 vueltas/año).' },
	b1: { n: 223, arbor: 'B', train: 'solar', evidence: 'preserved', sourceNote: 'Frag. A · Cubo central y 4 radios con taladros de montaje conservados.', info: 'b1 · Gran Rueda Solar (223 dientes)', role: '1 revolución = 1 año trópico/egipcio. Porta la placa epicíclica del Cosmos frontal.' },
	b2: { n: 64, arbor: 'B', train: 'lunar', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por microtomografía CT (Nature, 2006).', info: 'b2 · Piñón maestro central (64 dientes)', role: 'Solidario con b1; alimenta en paralelo el tren sideral lunar y el calendario metónico.' },
	c1: { n: 38, arbor: 'C', train: 'lunar', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'c1 · Receptor lunar (38 dientes)', role: 'Primera multiplicación del tren sideral 254/19 (64/38 · 48/24 · 127/32).' },
	c2: { n: 48, arbor: 'C', train: 'lunar', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'c2 · Multiplicador lunar (48 dientes)', role: 'Solidario con c1; duplica la velocidad angular hacia el árbol D.' },
	d1: { n: 24, arbor: 'D', train: 'lunar', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'd1 · Piñón intermedio lunar (24 dientes)', role: 'Recibe el giro de c2 en sentido inverso.' },
	d2: { n: 127, arbor: 'D', train: 'lunar', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física intacta escaneada por micro-CT (Nature, 2006).', info: 'd2 · Rueda de 127 dientes (mitad de 254)', role: 'Pieza maestra que codifica los 254 meses siderales de 19 años solares.' },
	e2: { n: 32, arbor: 'E', train: 'lunar', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'e2 · Piñón lunar medio (32 dientes)', role: 'Gira exactamente a 254/19 revoluciones por año (mes sideral medio).' },
	e5: { n: 50, arbor: 'E', train: 'lunar', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'e5 · Entrada al diferencial de Hiparco (50)', role: 'Transmite la longitud lunar media a la rueda del pasador k1.' },
	k1: { n: 50, arbor: 'K1', train: 'lunar', evidence: 'preserved', sourceNote: 'Frag. A · Rueda y pasador excéntrico reales visibles en micro-CT.', info: 'k1 · Rueda del pasador excéntrico (50)', role: 'Su pasador (pin) empuja la ranura radial de k2 con 1,1 mm de excentricidad.' },
	k2: { n: 50, arbor: 'K2', train: 'lunar', evidence: 'preserved', sourceNote: 'Frag. A · Rueda con ranura radial real visible en micro-CT.', info: 'k2 · Rueda ranurada de anomalía (50)', role: 'Acelera en el perigeo y frena en el apogeo según la teoría lunar de Hiparco.' },
	e6: { n: 50, arbor: 'E6', train: 'lunar', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'e6 · Salida lunar verdadera (50)', role: 'Recoge de k2 el movimiento anómalo ya sumado al giro de ápsides de e3.' },
	e1: { n: 32, arbor: 'E6', train: 'lunar', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'e1 · Retorno coaxial lunar (32)', role: 'Devuelve la longitud verdadera de la Luna hacia el eje frontal B3.' },
	b3: { n: 32, arbor: 'B3', train: 'lunar', evidence: 'preserved', sourceNote: 'Frag. A y C · Salida lunar y diferencial esférico de fases conservados.', info: 'b3 · Salida a la aguja y fase lunar (32)', role: 'Acciona la aguja lunar y el diferencial esférico plata/obsidiana de fases.' },
	e3: { n: 223, arbor: 'EP', train: 'saros', evidence: 'preserved', sourceNote: 'Frag. A · Gran rueda portadora física escaneada por micro-CT (Nature, 2006).', info: 'e3 · Plataforma epicíclica de ápsides (223)', role: 'Porta k1 y k2 girando cada 8,88 años (precesión del perigeo lunar).' },
	e4: { n: 188, arbor: 'EP', train: 'saros', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física de 188 dientes escaneada por micro-CT.', info: 'e4 · Impulsor del Saros (188 dientes)', role: 'Solidario con e3; arranca la cadena hacia la espiral de eclipses.' },
	f1: { n: 53, arbor: 'F', train: 'saros', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'f1 · Receptor del Saros (53 dientes)', role: 'Etapa intermedia (188/53 · 30/54) para lograr 4 vueltas cada 223 lunas.' },
	f2: { n: 30, arbor: 'F', train: 'saros', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'f2 · Piñón del Saros (30 dientes)', role: 'Transmite el giro calibrado al árbol G del dial inferior trasero.' },
	g1: { n: 54, arbor: 'G', train: 'saros', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física sobre el eje del Saros (Nature, 2006).', info: 'g1 · Árbol de la espiral del Saros (54)', role: 'Recorre las 223 celdas sinódicas en 4 vueltas para predecir eclipses Η y Σ.' },
	g2: { n: 20, arbor: 'G', train: 'saros', evidence: 'preserved', sourceNote: 'Frag. A · Piñón físico del Exeligmos escaneado por micro-CT.', info: 'g2 · Salida hacia el Exeligmos (20)', role: 'Divide entre 12 el giro del Saros para obtener el triple ciclo.' },
	h1: { n: 60, arbor: 'H', train: 'saros', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'h1 · Reductor del Exeligmos I (60)', role: 'Primera reducción 1:3 del subdial de corrección horaria (+0h, +8h, +16h).' },
	h2: { n: 15, arbor: 'H', train: 'saros', evidence: 'preserved', sourceNote: 'Frag. A · Piñón físico escaneado por micro-CT (Nature, 2006).', info: 'h2 · Piñón del Exeligmos II (15)', role: 'Segunda reducción 1:4 hacia i1.' },
	i1: { n: 60, arbor: 'I', train: 'saros', evidence: 'preserved', sourceNote: 'Frag. A · Restos de rueda y eje del subdial Exeligmos en micro-CT.', info: 'i1 · Dial del Exeligmos (60 dientes)', role: '1 vuelta = 3 Saros (54 años y 33 días), corrigiendo el tercio de día de cada eclipse.' },
	l1: { n: 38, arbor: 'L', train: 'metonic', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'l1 · Entrada metónica (38 dientes)', role: 'Recibe el giro de b2 para el calendario lunisolar de 19 años.' },
	l2: { n: 53, arbor: 'L', train: 'metonic', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'l2 · Etapa metónica de 53 dientes', role: 'Su factor primo 53 se cancela luego con n1, sirviendo a la vez para alimentar m3.' },
	m1: { n: 96, arbor: 'M', train: 'metonic', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (Nature, 2006).', info: 'm1 · Rueda metónica intermedia (96)', role: 'Reduce la velocidad antes de dividir hacia el dial metónico y la plataforma e3.' },
	m2: { n: 15, arbor: 'M', train: 'metonic', evidence: 'preserved', sourceNote: 'Frag. A · Piñón físico conservado en el eje M (micro-CT).', info: 'm2 · Piñón del dial metónico (15)', role: 'Engrana con n1 logrando exactamente 5/19 vueltas por año.' },
	m3: { n: 27, arbor: 'M', train: 'saros', evidence: 'deduced', sourceNote: 'Sin rueda conservada · Piñón deducido por geometría para accionar e3 (Nature, 2006).', info: 'm3 · Piñón de precesión apsidal (27)', role: 'Mueve la gran plataforma e3 (223 dientes) a 1 revolución cada 8,8826 años.' },
	n1: { n: 53, arbor: 'N', train: 'metonic', evidence: 'preserved', sourceNote: 'Frag. A · Rueda física conservada en el árbol metónico N (micro-CT).', info: 'n1 · Árbol de la espiral Metónica (53)', role: '5 vueltas = 235 meses lunares = 19 años solares (ciclo de Metón de Atenas).' },
	n2: { n: 57, arbor: 'N', train: 'olympiad', evidence: 'deduced', sourceNote: 'Dial Olímpico e inscripciones conservados; engrane restituido (Nature, 2008).', info: 'n2 · Impulsor de la Olimpiada (57)', role: '5/19 · 57/60 = 1/4 de vuelta exacta por año solar.' },
	n3: { n: 15, arbor: 'N', train: 'olympiad', evidence: 'deduced', sourceNote: 'Sin rueda física · Subtren Calípico deducido por fuentes epigráficas (76 años).', info: 'n3 · Impulsor Calípico (15 dientes)', role: 'Inicia la reducción hacia el ciclo de 76 años de Calipo.' },
	o1: { n: 60, arbor: 'O', train: 'olympiad', evidence: 'deduced', sourceNote: 'Cuadrante de los Juegos conservado en micro-CT (Nature, 2008); rueda restituida.', info: 'o1 · Dial de los Juegos Panhelénicos (60)', role: '1 vuelta = 4 años: señala Olimpia, Delfos (Píticos), Istmia, Nemea, Dodona y Rodas.' },
	p1: { n: 60, arbor: 'P', train: 'olympiad', evidence: 'deduced', sourceNote: 'Sin evidencia física · Reconstrucción deductiva del ciclo Calípico.', info: 'p1 · Reductor Calípico I (60 dientes)', role: 'Primera reducción 1:4 desde el eje metónico.' },
	p2: { n: 12, arbor: 'P', train: 'olympiad', evidence: 'deduced', sourceNote: 'Sin evidencia física · Reconstrucción deductiva del ciclo Calípico.', info: 'p2 · Piñón Calípico II (12 dientes)', role: 'Segunda reducción 1:5 hacia q1.' },
	q1: { n: 60, arbor: 'Q', train: 'olympiad', evidence: 'deduced', sourceNote: 'Sin rueda física · Ciclo de 76 años documentado en textos griegos.', info: 'q1 · Dial Calípico (60 dientes)', role: '1 vuelta = 76 años (4 ciclos metónicos = 27.759 días).' }
};

export const MESHES = [
	['b2', 'c1'], ['c2', 'd1'], ['d2', 'e2'],
	['e5', 'k1', 'EP'], ['k2', 'e6', 'EP'], ['e1', 'b3'],
	['b2', 'l1'], ['l2', 'm1'], ['m3', 'e3'], ['m2', 'n1'],
	['e4', 'f1'], ['f2', 'g1'], ['g2', 'h1'], ['h2', 'i1'],
	['n2', 'o1'], ['n3', 'p1'], ['p2', 'q1']
];

export function computeArborRates() {
	const rates = { B: -1, A: 223 / 48 };
	const linkK = () => {
		if (rates.K1 !== undefined && rates.K2 === undefined) rates.K2 = rates.K1;
	};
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
/*  Calendario histórico (juliano / gregoriano + civil egipcio)        */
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
export const formatYear = (y) => (y <= 0 ? `${1 - y} a.C.` : `${y} d.C.`);

export function formatDate(jd, withTime = false) {
	const c = jdToCal(jd);
	let s = `${c.day} ${MONTHS_ES[c.month - 1]} ${formatYear(c.year)}`;
	if (withTime) {
		const h = Math.floor(c.hours), mi = Math.floor((c.hours - h) * 60);
		s += ` · ${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
	}
	return s;
}

export const EGYPTIAN_MONTHS = [
	'ΘΩΥΘ', 'ΦΑΩΦΙ', 'ΑΘΥΡ', 'ΧΟΙΑΚ', 'ΤΥΒΙ', 'ΜΕΧΕΙΡ',
	'ΦΑΜΕΝΩΘ', 'ΦΑΡΜΟΥΘΙ', 'ΠΑΧΩΝ', 'ΠΑΥΝΙ', 'ΕΠΙΦΙ', 'ΜΕΣΟΡΗ', 'ΕΠΑΓΟΜΕΝΑΙ'
];
export const EGYPTIAN_ES = [
	'Thoth', 'Phaophi', 'Athyr', 'Choiak', 'Tybi', 'Mecheir',
	'Phamenoth', 'Pharmouthi', 'Pachon', 'Payni', 'Epiphi', 'Mesore', 'Epagómenos'
];
const NABONASSAR = 1448637.5;
export function egyptianDate(jd) {
	const days = Math.floor(jd - NABONASSAR);
	const idx = ((days % 365) + 365) % 365;
	const month = Math.min(12, Math.floor(idx / 30));
	const day = (idx - month * 30) + 1;
	return { month, day, dayOfYear: idx };
}

export const ZODIAC = [
	{ gr: 'ΚΡΙΟΣ', es: 'Aries', sym: '♈' },
	{ gr: 'ΤΑΥΡΟΣ', es: 'Tauro', sym: '♉' },
	{ gr: 'ΔΙΔΥΜΟΙ', es: 'Géminis', sym: '♊' },
	{ gr: 'ΚΑΡΚΙΝΟΣ', es: 'Cáncer', sym: '♋' },
	{ gr: 'ΛΕΩΝ', es: 'Leo', sym: '♌' },
	{ gr: 'ΠΑΡΘΕΝΟΣ', es: 'Virgo', sym: '♍' },
	{ gr: 'ΧΗΛΑΙ', es: 'Libra (Pinzas)', sym: '♎' },
	{ gr: 'ΣΚΟΡΠΙΟΣ', es: 'Escorpio', sym: '♏' },
	{ gr: 'ΤΟΞΟΤΗΣ', es: 'Sagitario', sym: '♐' },
	{ gr: 'ΑΙΓΟΚΕΡΩΣ', es: 'Capricornio', sym: '♑' },
	{ gr: 'ΥΔΡΟΧΟΟΣ', es: 'Acuario', sym: '♒' },
	{ gr: 'ΙΧΘΥΕΣ', es: 'Piscis', sym: '♓' }
];

/**
 * Cinco planetas conocidos en la antigüedad con las relaciones de periodo descubiertas
 * en las inscripciones de la placa frontal (Freeth et al., Scientific Reports 2021).
 */
export const PLANETS = [
	{
		id: 'mercury', es: 'Mercurio', gr: 'ΣΤΙΛΒΩΝ', meaning: 'El Centelleante',
		a: 0.3871, syn: 1513, yrs: 480, inner: true,
		color: 0xcfd9ea, gemColor: 0x5eb6c4, // turquesa / plata
		teeth: [64, 22],
		L: [252.250906, 149474.0722491], peri: 77.456, e: 0.2056
	},
	{
		id: 'venus', es: 'Venus', gr: 'ΦΩΣΦΟΡΟΣ', meaning: 'El Portador de Luz',
		a: 0.7233, syn: 289, yrs: 462, inner: true,
		color: 0xfff0be, gemColor: 0x2c6ce0, // lapislázuli y oro
		teeth: [63, 39],
		L: [181.979801, 58519.2130302], peri: 131.564, e: 0.0068
	},
	{
		id: 'mars', es: 'Marte', gr: 'ΠΥΡΟΕΙΣ', meaning: 'El Ígneo',
		a: 1.5237, syn: 133, yrs: 284, inner: false,
		color: 0xff6b4a, gemColor: 0xd93829, // cornalina roja
		teeth: [48, 38],
		L: [355.433, 19141.6964471], peri: 336.06, e: 0.0934
	},
	{
		id: 'jupiter', es: 'Júpiter', gr: 'ΦΑΕΘΩΝ', meaning: 'El Resplandeciente',
		a: 5.2026, syn: 315, yrs: 344, inner: false,
		color: 0xffe8c2, gemColor: 0xe6efe8, // jade blanco / electro
		teeth: [56, 51],
		L: [34.351519, 3036.3027748], peri: 14.331, e: 0.0484
	},
	{
		id: 'saturn', es: 'Saturno', gr: 'ΦΑΙΝΩΝ', meaning: 'El Brillante Lejano',
		a: 9.5549, syn: 427, yrs: 442, inner: false,
		color: 0xe5cc91, gemColor: 0x1e222b, // ónice y ámbar
		teeth: [60, 58],
		L: [50.077444, 1223.5110686], peri: 93.057, e: 0.0542
	}
];
for (const p of PLANETS) p.rate = p.inner ? 1 + p.syn / p.yrs : 1 - p.syn / p.yrs;

/* ------------------------------------------------------------------ */
/*  Efeméride de calibración inicial (Meeus)                           */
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

export const obliquity = (jd) => 23.439291 - 0.0130042 * (jd - J2000) / 36525;
export const precession = (jd) => {
	const T = (jd - J2000) / 36525;
	return (5029.0966 * T + 1.11113 * T * T) / 3600;
};
export const gmst = (jd) => {
	const d = jd - J2000, T = d / 36525;
	return wrap360(280.46061837 + 360.98564736629 * d + 0.000387933 * T * T);
};

/* ------------------------------------------------------------------ */
/*  Épocas históricas y presets                                        */
/* ------------------------------------------------------------------ */
export const JD_START = calToJD(-177, 12, 23) + 0.5;     // 23 dic 178 a.C. (Voulgaris et al. 2022)
const JD_OLYMPIAD = calToJD(-775, 7, 1);                 // 776 a.C.
const JD_CALLIPPUS = calToJD(-329, 6, 28);               // 330 a.C.
const JD_SAROS = calToJD(-204, 4, 28);                   // 205 a.C. (Carman & Evans 2014)

export const EPOCH_PRESETS = [
	{ id: 'voulgaris', label: '23 dic 178 a.C.', subtitle: 'Época inaugural · Eclipse anular', jd: JD_START },
	{ id: 'syracuse', label: '212 a.C. · Siracusa', subtitle: 'Último cielo de Arquímedes', jd: calToJD(-211, 5, 12) + 0.5 },
	{ id: 'iberian2026', label: '12 ago 2026', subtitle: 'Gran Eclipse Solar Mediterráneo', jd: calToJD(2026, 8, 12) + 0.77 },
	{ id: 'today', label: 'Hoy', subtitle: 'Fecha actual en tiempo real', jd: null }
];

export const GAMES = [
	['ΙΣΘΜΙΑ · Ístmicos', 'ΟΛΥΜΠΙΑ · Olímpicos'],
	['ΝΕΜΕΑ · Nemeos', 'ΝΑΑ · Naa (Dodona)'],
	['ΙΣΘΜΙΑ · Ístmicos', 'ΠΥΘΙΑ · Píticos (Delfos)'],
	['ΝΕΜΕΑ · Nemeos', 'ΑΛΙΕΙΑ · Halieia (Rodas)']
];

export const PIN_SLOT_E = 1.1 / 9.6;
const SUN_EQ = 2.38;
const NODE_PERIOD = 18.61;

export function pinSlot(a) {
	return Math.atan2(Math.sin(a), Math.cos(a) - PIN_SLOT_E);
}

/** Clasificación de sicigia en eclipse según proximidad del Sol al nodo draconítico. */
export function eclipseKind(s, target) {
	const f = Math.abs(wrap180(s.sun - s.node));
	const dist = Math.min(f, 180 - f);
	if (target === 0) return dist < 15.4 ? (dist < 10.5 ? 'total / central' : 'parcial') : null;
	return dist < 11.8 ? (dist < 6.0 ? 'total' : 'parcial') : null;
}

/* ------------------------------------------------------------------ */
/*  Modelo mecánico completo + estado continuo de eclipses             */
/* ------------------------------------------------------------------ */
export class AntikytheraModel {
	constructor(jd = JD_START) {
		this.calibrate(jd);
	}

	calibrate(jd) {
		this.jd0 = jd;
		const r = realElements(jd);
		this.sunMean0 = r.sunMean;
		this.sunApogee = r.sunApogee;
		this.moonMean0 = r.moonMean;
		this.moonPerigee0 = wrap360(r.moonMean - r.moonAnomaly);
		this.node0 = r.node;
		this.planet0 = r.planets;
		this.earth0 = wrap360(r.sunMean + 180);
		this.metonic0 = (jd - JD_CALLIPPUS) / SYNODIC;
		this.callippic0 = (jd - JD_CALLIPPUS) / YEAR;
		this.olympiad0 = (jd - JD_OLYMPIAD) / YEAR;
		this.saros0 = (jd - JD_SAROS) / SYNODIC;
	}

	years(jd) {
		return (jd - this.jd0) / YEAR;
	}

	state(jd) {
		const t = this.years(jd);
		const s = { jd, t };

		// 1. Sol y anomalía solar
		s.sunMean = wrap360(this.sunMean0 + 360 * t);
		s.sun = wrap360(s.sunMean - SUN_EQ * sinD(s.sunMean - this.sunApogee));

		// 2. Luna: tren 254/19 + giro apsidal e3 + pin-and-slot k1/k2
		s.moonMean = wrap360(this.moonMean0 + 360 * RATES.E * t);
		s.perigee = wrap360(this.moonPerigee0 + 360 * RATES.EP * t);
		const M = wrap360(s.moonMean - s.perigee) * DEG;
		s.moonAnomalyDeg = wrap180((pinSlot(M) - M) / DEG);
		s.moon = wrap360(s.moonMean + s.moonAnomalyDeg);
		s.node = wrap360(this.node0 - 360 * t / NODE_PERIOD);
		s.moonLat = 5.145 * sinD(s.moon - s.node);
		s.elong = wrap360(s.moon - s.sun);
		s.phase = (1 - cosD(s.elong)) / 2;

		// 3. Cosmos epicíclico frontal: guarda tanto el ángulo heliocéntrico/epicíclico como la longitud geocéntrica
		const earthRad = (this.earth0 + 360 * t) * DEG;
		s.planets = {};
		s.epicycles = {};
		for (const p of PLANETS) {
			const helioDeg = wrap360(this.planet0[p.id] + 360 * p.rate * t);
			const L = helioDeg * DEG;
			const x = p.a * Math.cos(L) - Math.cos(earthRad);
			const y = p.a * Math.sin(L) - Math.sin(earthRad);
			s.planets[p.id] = wrap360(Math.atan2(y, x) / DEG);
			// Ángulo local del pasador en su epiciclo sobre la rueda portadora b1
			s.epicycles[p.id] = {
				helioDeg,
				synodicDeg: wrap360((p.syn / p.yrs) * 360 * t + (helioDeg - s.sunMean))
			};
		}

		// 4. Diales posteriores (Metónico, Saros, Calípico, Olimpiada, Exeligmos)
		s.metonicMonths = this.metonic0 + t * RATES.N * 47;
		s.sarosMonths = this.saros0 + t * RATES.G * (223 / 4);
		s.callippicYears = this.callippic0 + t * RATES.Q * 76;
		s.olympiadYears = this.olympiad0 - t * RATES.O * 4;
		s.exeligmos = (this.saros0 / 669) + t * RATES.I;

		const m235 = ((s.metonicMonths % 235) + 235) % 235;
		s.metonicCell = Math.floor(m235);
		s.metonicYear = Math.floor(m235 / (235 / 19)) + 1;
		const s223 = ((s.sarosMonths % 223) + 223) % 223;
		s.sarosCell = Math.floor(s223);
		s.sarosIndex = Math.floor(s.sarosMonths / 223);
		s.callippicSector = Math.floor((((s.callippicYears % 76) + 76) % 76) / 19);
		s.olympiadYear = Math.floor(((s.olympiadYears % 4) + 4) % 4);
		s.exeligmosSector = Math.floor((((s.exeligmos % 1) + 1) % 1) * 3);

		// 5. Fenómenos físicos continuos de eclipse (deterministas para la cúpula celeste)
		// Separación angular real Sol-Luna en coordenadas eclípticas (grados)
		const dLonSolar = wrap180(s.moon - s.sun);
		const sepSolar = Math.hypot(dLonSolar, s.moonLat);
		// En el planetario ampliamos suavemente la ventana visual (~2.6° de radio aparente) para que sea glorioso a distintas velocidades
		s.solarEclipse = sepSolar < 2.8 ? Math.max(0, Math.min(1, 1 - (sepSolar - 0.35) / 2.45)) : 0;

		// Separación de la Luna al punto antisolar (sombra terrestre)
		const dLonUmbra = wrap180(s.moon - (s.sun + 180));
		const sepLunar = Math.hypot(dLonUmbra, s.moonLat);
		s.lunarEclipse = sepLunar < 3.2 ? Math.max(0, Math.min(1, 1 - (sepLunar - 0.55) / 2.65)) : 0;

		return s;
	}

	sarosGlyphs(sarosIndex) {
		const glyphs = [];
		const base = this.jd0 + (sarosIndex * 223 - this.saros0) * SYNODIC;
		for (let i = 0; i < 223; i++) {
			const nm = this.findSyzygy(base + i * SYNODIC, 0);
			const fm = this.findSyzygy(base + (i + 0.5) * SYNODIC, 180);
			glyphs.push({
				solar: eclipseKind(this.state(nm), 0),
				lunar: eclipseKind(this.state(fm), 180),
				jdNew: nm,
				jdFull: fm
			});
		}
		return glyphs;
	}

	findSyzygy(jdGuess, target) {
		let jd = jdGuess;
		for (let i = 0; i < 7; i++) {
			const d = wrap180(this.state(jd).elong - target);
			jd -= d / 12.19075;
			if (Math.abs(d) < 0.005) break;
		}
		return jd;
	}

	/** Busca el próximo eclipse solar ('solar'), lunar ('lunar') o cualquiera ('any') desde fromJd. */
	findNextEclipse(fromJd, type = 'any', dir = 1) {
		const step = SYNODIC * 0.5 * (dir >= 0 ? 1 : -1);
		let probe = fromJd + (dir >= 0 ? 1.2 : -1.2);
		for (let k = 0; k < 90; k++) {
			if (type === 'solar' || type === 'any') {
				const nm = this.findSyzygy(probe, 0);
				if ((dir >= 0 ? nm > fromJd + 0.4 : nm < fromJd - 0.4)) {
					const kind = eclipseKind(this.state(nm), 0);
					if (kind) return { jd: nm, kind: 'solar', subtype: kind };
				}
			}
			if (type === 'lunar' || type === 'any') {
				const fm = this.findSyzygy(probe, 180);
				if ((dir >= 0 ? fm > fromJd + 0.4 : fm < fromJd - 0.4)) {
					const kind = eclipseKind(this.state(fm), 180);
					if (kind) return { jd: fm, kind: 'lunar', subtype: kind };
				}
			}
			probe += step;
		}
		return null;
	}
}

/* ------------------------------------------------------------------ */
/*  Motor de eventos astronómicos destacados (Parapegma + Ciclos)      */
/* ------------------------------------------------------------------ */
const PARAPEGMA = [
	{ lon: 48, gr: 'Α · ΠΛΕΙΑΣ ΕΠΙΤΕΛΛΕΙ ΕΩΙΑ', es: 'Orto helíaco de las Pléyades', detail: 'Inscripción Α del Parapegma · Comienza la siega', star: 'Pleiades' },
	{ lon: 62, gr: 'Β · ΥΑΔΕΣ ΕΠΙΤΕΛΛΟΥΣΙΝ ΕΩΙΑΙ', es: 'Orto matutino de las Híades', detail: 'Inscripción Β · Aldebarán emerge antes del alba', star: 'Aldebaran' },
	{ lon: 92, gr: 'Γ · ΩΡΙΩΝ ΕΠΙΤΕΛΛΕΙ ΕΩΙΟΣ', es: 'Orto helíaco de Orión', detail: 'Inscripción Γ · Tiempo de trillar en la Hélade', star: 'Betelgeuse' },
	{ lon: 122, gr: 'Δ · ΚΥΩΝ ΕΠΙΤΕΛΛΕΙ ΕΩΙΟΣ', es: 'Orto helíaco de Sirio (Canícula)', detail: 'Inscripción Δ · Los vientos etesios soplan en el Egeo', star: 'Sirius' },
	{ lon: 172, gr: 'Ε · ΑΡΚΤΟΥΡΟΣ ΕΠΙΤΕΛΛΕΙ', es: 'Orto helíaco de Arturo', detail: 'Inscripción Ε · Comienza la vendimia griega', star: 'Arcturus' },
	{ lon: 222, gr: 'Ζ · ΠΛΕΙΑΣ ΔΥΝΕΙ ΕΩΙΑ', es: 'Ocaso matutino de las Pléyades', detail: 'Inscripción Ζ · Cierre de navegación y tiempo de siembra', star: 'Pleiades' }
];

const SEASONS = [
	{ lon: 0, gr: 'Η · ΙΣΗΜΕΡΙΑ ΕΑΡΙΝΗ', es: 'Equinoccio de Primavera' },
	{ lon: 90, gr: 'Θ · ΤΡΟΠΑΙ ΘΕΡΙΝΑΙ', es: 'Solsticio de Verano' },
	{ lon: 180, gr: 'Ι · ΙΣΗΜΕΡΙΑ ΜΕΤΟΠΩΡΙΝΗ', es: 'Equinoccio de Otoño' },
	{ lon: 270, gr: 'Κ · ΤΡΟΠΑΙ ΧΕΙΜΕΡΙΝΑΙ', es: 'Solsticio de Invierno' }
];

function crossed(a, b, target) {
	const da = wrap180(a - target), db = wrap180(b - target);
	return ((da < 0 && db >= 0) || (da >= 0 && db < 0)) && Math.abs(da) < 90 && Math.abs(db) < 90;
}

export class EventEngine {
	constructor(model) {
		this.model = model;
		this.reset();
	}

	reset() {
		this.prev = null;
		this.retro = {};
		this.conj = {};
		this.venusElong = null;
	}

	advance(jdB) {
		const out = [];
		if (!this.prev) {
			this.prev = this.model.state(jdB);
			return out;
		}
		const jdA = this.prev.jd;
		const span = jdB - jdA;
		if (span === 0) return out;
		const steps = Math.min(360, Math.max(1, Math.ceil(Math.abs(span) / 3.5)));
		for (let i = 1; i <= steps; i++) {
			const cur = this.model.state(jdA + (span * i) / steps);
			this.detect(this.prev, cur, out);
			this.prev = cur;
		}
		return out;
	}

	detect(a, b, out) {
		// 1. Lunaciones y Eclipses
		for (const target of [0, 180]) {
			if (!crossed(a.elong, b.elong, target)) continue;
			const jd = this.model.findSyzygy(b.jd, target);
			const st = this.model.state(jd);
			const kind = eclipseKind(st, target);
			if (kind) {
				out.push(
					target === 0
						? {
								pri: 3,
								kind: 'eclipse-solar',
								jd,
								title: `Eclipse Solar (${kind})`,
								gr: 'ΕΚΛΕΙΨΙΣ ΗΛΙΟΥ · Glifo Η',
								detail: `Celda ${st.sarosCell + 1}/223 del Saros · Corona visible en la cúpula`,
								body: 'sun',
								train: 'saros',
								color: '#ffd269'
						  }
						: {
								pri: 3,
								kind: 'eclipse-lunar',
								jd,
								title: `Eclipse de Luna (${kind})`,
								gr: 'ΕΚΛΕΙΨΙΣ ΣΕΛΗΝΗΣ · Glifo Σ',
								detail: `Celda ${st.sarosCell + 1}/223 del Saros · Luna teñida de cobre`,
								body: 'moon',
								train: 'saros',
								color: '#ff6e54'
						  }
				);
			} else {
				out.push(
					target === 0
						? {
								pri: 0,
								kind: 'new',
								jd,
								title: 'Novilunio (Luna Nueva)',
								gr: 'ΝΟΥΜΗΝΙΑ',
								detail: `Mes ${st.metonicCell + 1}/235 del ciclo metónico`,
								body: 'moon',
								train: 'lunar',
								color: '#8fb4ff'
						  }
						: {
								pri: 0,
								kind: 'full',
								jd,
								title: 'Plenilunio (Luna Llena)',
								gr: 'ΠΑΝΣΕΛΗΝΟΣ',
								detail: 'Esfera lunar mostrando su hemisferio de plata',
								body: 'moon',
								train: 'lunar',
								color: '#e8efff'
						  }
				);
			}
		}

		// 2. Equinoccios y Solsticios
		for (const e of SEASONS) {
			if (crossed(a.sun, b.sun, e.lon)) {
				const z = ZODIAC[Math.round(e.lon / 30) % 12];
				out.push({
					pri: 2,
					kind: 'season',
					jd: b.jd,
					title: e.es,
					gr: e.gr,
					detail: `El Sol ingresa en ${z.sym} ${z.es} (${z.gr})`,
					body: 'sun',
					train: 'solar',
					color: '#ffd982'
				});
			}
		}

		// 3. Parapegma Estelar
		for (const e of PARAPEGMA) {
			if (crossed(a.sun, b.sun, e.lon)) {
				out.push({
					pri: 1,
					kind: 'parapegma',
					jd: b.jd,
					title: e.es,
					gr: e.gr,
					detail: e.detail,
					star: e.star,
					train: 'solar',
					color: '#9ee4ff'
				});
			}
		}

		// 4. Juegos Panhelénicos (Dial de la Olimpiada)
		if (a.olympiadYear !== b.olympiadYear) {
			const g = GAMES[b.olympiadYear];
			out.push({
				pri: 2,
				kind: 'games',
				jd: b.jd,
				title: `Año ${b.olympiadYear + 1} de la Olimpiada`,
				gr: g.join(' · '),
				detail: 'Certámenes sagrados señalados en el subdial ΟΛΥΜΠΙΑΣ',
				train: 'olympiad',
				color: '#7ef0b8'
			});
		}

		// 5. Cierre de Grandes Ciclos
		if (Math.floor(a.metonicMonths / 235) !== Math.floor(b.metonicMonths / 235)) {
			out.push({
				pri: 3,
				kind: 'cycle',
				jd: b.jd,
				title: 'Ciclo Metónico Completado',
				gr: 'ΜΕΤΩΝΟΣ ΚΥΚΛΟΣ · 19 ΕΤΗ (235 lunas)',
				detail: 'Sol y fases lunares vuelven a coincidir en el mismo día del año',
				train: 'metonic',
				color: '#7ef0b8'
			});
		}
		if (Math.floor(a.sarosMonths / 223) !== Math.floor(b.sarosMonths / 223)) {
			out.push({
				pri: 3,
				kind: 'cycle',
				jd: b.jd,
				title: 'Ciclo de Saros Completado',
				gr: 'ΣΑΡΟΣ · 223 ΜΗΝΕΣ (18 años 11 días)',
				detail: 'La secuencia completa de eclipses solares y lunares se reinicia',
				train: 'saros',
				color: '#ff9666'
			});
		}
		if (Math.floor(a.callippicYears / 76) !== Math.floor(b.callippicYears / 76)) {
			out.push({
				pri: 3,
				kind: 'cycle',
				jd: b.jd,
				title: 'Ciclo Calípico Completado',
				gr: 'ΚΑΛΛΙΠΠΟΣ · 76 ΕΤΗ',
				detail: 'Cuatro ciclos metónicos con corrección del cuarto de día',
				train: 'olympiad',
				color: '#c29bff'
			});
		}

		// 6. Estaciones retrógradas, conjunciones y máxima elongación de Venus
		const dt = b.jd - a.jd;
		if (Math.abs(dt) > 1e-6) {
			for (const p of PLANETS) {
				const v = wrap180(b.planets[p.id] - a.planets[p.id]) / dt;
				const r = v < 0;
				if (this.retro[p.id] !== undefined && this.retro[p.id] !== r && Math.abs(dt) < 22) {
					const z = ZODIAC[Math.floor(b.planets[p.id] / 30)];
					out.push({
						pri: 1,
						kind: 'retro',
						jd: b.jd,
						title: r === (dt > 0) ? `${p.es} inicia su retrogradación` : `${p.es} retoma movimiento directo`,
						gr: `${p.gr} · ΣΤΗΡΙΓΜΟΣ`,
						detail: `El pasador epicíclico invierte la aguja en ${z.sym} ${z.es}`,
						body: p.id,
						train: 'cosmos',
						color: '#' + p.color.toString(16).padStart(6, '0')
					});
				}
				this.retro[p.id] = r;
			}

			const ids = PLANETS.map((p) => p.id);
			for (let i = 0; i < ids.length; i++) {
				for (let j = i + 1; j < ids.length; j++) {
					const key = ids[i] + ids[j];
					const sep = Math.abs(wrap180(b.planets[ids[i]] - b.planets[ids[j]]));
					const close = sep < 1.25;
					const visible = Math.abs(wrap180(b.planets[ids[i]] - b.sun)) > 14 && Math.abs(wrap180(b.planets[ids[j]] - b.sun)) > 14;
					if (close && !this.conj[key] && visible) {
						const pi = PLANETS[i], pj = PLANETS[j];
						const z = ZODIAC[Math.floor(b.planets[ids[i]] / 30)];
						const major = !pi.inner && !pj.inner;
						out.push({
							pri: major ? 3 : 2,
							kind: 'conj',
							jd: b.jd,
							title: `${major ? 'Gran Conjunción' : 'Conjunción'} ${pi.es} – ${pj.es}`,
							gr: `${pi.gr} · ${pj.gr}`,
							detail: `A ${sep.toFixed(1)}° en ${z.sym} ${z.es}`,
							body: ids[i],
							train: 'cosmos',
							color: '#ffe59e'
						});
					}
					this.conj[key] = close ? true : sep > 3.2 ? false : this.conj[key];
				}
			}

			const ve = wrap180(b.planets.venus - b.sun);
			if (this.venusElong !== null) {
				const prevAbs = Math.abs(this.venusElong.prev), curAbs = Math.abs(ve);
				if (this.venusElong.growing && curAbs < prevAbs && prevAbs > 40 && Math.abs(dt) < 22) {
					out.push({
						pri: 1,
						kind: 'elong',
						jd: b.jd,
						title: ve > 0 ? 'Venus · Lucero Vespertino Máximo' : 'Venus · Lucero del Alba Máximo',
						gr: ve > 0 ? 'ΕΣΠΕΡΟΣ' : 'ΦΩΣΦΟΡΟΣ',
						detail: `Máxima separación aparente del Sol (${prevAbs.toFixed(0)}°)`,
						body: 'venus',
						train: 'cosmos',
						color: '#fff1c4'
					});
				}
				this.venusElong.growing = curAbs > prevAbs;
				this.venusElong.prev = ve;
			} else {
				this.venusElong = { prev: ve, growing: false };
			}
		}
	}
}
