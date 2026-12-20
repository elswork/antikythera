/**
 * cosmos.js — Motor cinemático, epicíclico y astronómico del Mecanismo de Anticitera (Edición Arquímedes).
 *
 * Referencias científicas implementadas:
 *   - Freeth, Bitsakis, Moussas, Seiradakis et al. (AMRP), Nature 444 (2006): tren lunar 254/19 y diferencial
 *     pin-and-slot de Hiparco (k1/k2 con excentricidad de 1,1 mm sobre plataforma apsidal e3 de 223 dientes).
 *   - Freeth, Jones, Steele & Bitsakis (AMRP), Nature 454 (2008) + Anastasiou, Seiradakis, Evans et al. (2016):
 *     espirales Metónica (235 meses), Saros (223 meses, glifos Σ/Η/ωρ y letras índice), Exeligmos y Juegos.
 *   - Iversen, Hesperia 86 (2017) & Jones (2017): lectura epigráfica de los 12 meses del calendario
 *     corintio-siracusano en la espiral metónica y los 6 Juegos Panhelénicos (descartando el subdial Calípico de 2008).
 *   - Freeth et al., Scientific Reports 11 (2021, UCL): Cosmos frontal (Venus 289/462 con Frag. D de 63 dientes,
 *     Saturno 427/442, Mercurio 1513/480, Marte 133/284, Júpiter 315/344) sobre 7 tubos coaxiales.
 *   - Voulgaris et al. (2022), Carman & Evans (2014) y Woan & Bayley (Univ. Glasgow, Horological Journal 2024).
 */

import { getLang, isEn, pick } from './i18n.js?v=20261220b';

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
function makeTrain(esLabel, enLabel, gr, color) {
	return {
		esLabel,
		enLabel,
		get label() { return isEn() ? enLabel : esLabel; },
		gr,
		color
	};
}

export const TRAINS = {
	all: makeTrain('Todos los trenes', 'All Gear Trains', 'ΠΑΝΤΑ ΤΑ ΤΥΜΠΑΝΑ', 0xf4d47c),
	solar: makeTrain('Tren Solar y Calendario', 'Solar & Calendar Train', 'ΗΛΙΑΚΟΣ ΚΥΚΛΟΣ', 0xffb830),
	cosmos: makeTrain('Cosmos Planetario (UCL 2021)', 'Planetary Cosmos (UCL 2021)', 'ΠΛΑΝΗΤΑΙ · ΚΟΣΜΟΣ', 0x5cd6ff),
	lunar: makeTrain('Anomalía Lunar de Hiparco', 'Hipparchus Lunar Anomaly', 'ΣΕΛΗΝΗΣ ΑΝΩΜΑΛΙΑ', 0xe6f0ff),
	metonic: makeTrain('Espiral Metónica (Corinto/Siracusa)', 'Metonic Spiral (Corinth/Syracuse)', 'ΜΕΤΩΝΟΣ ΕΛΙΞ', 0x7ef0b8),
	olympiad: makeTrain('Juegos Panhelénicos (4 años)', 'Panhellenic Games (4 yrs)', 'ΟΛΥΜΠΙΑΣ · ΑΓΩΝΕΣ', 0xc29bff),
	saros: makeTrain('Eclipses: Saros y Exeligmos', 'Eclipses: Saros & Exeligmos', 'ΣΑΡΟΣ · ΕΚΛΕΙΨΕΙΣ', 0xff6e54)
};

/* ------------------------------------------------------------------ */
/*  Niveles de evidencia arqueológica y científica (AMRP / UCL 2021)   */
/* ------------------------------------------------------------------ */
function makeTier(id, esShort, enShort, esBadge, enBadge, color, hex) {
	return {
		id,
		esShort,
		enShort,
		esBadge,
		enBadge,
		get short() { return isEn() ? enShort : esShort; },
		get badge() { return isEn() ? enBadge : esBadge; },
		color,
		hex
	};
}

export const EVIDENCE_TIERS = {
	preserved: makeTier(
		'preserved',
		'Conservado en fragmentos (A–D)',
		'Preserved in fragments (A–D)',
		'🟢 Evidencia física',
		'🟢 Physical evidence',
		0x2dd498,
		'#4be8a5'
	),
	deduced: makeTier(
		'deduced',
		'Deducción epigráfica / geométrica',
		'Epigraphic / geometric deduction',
		'🟡 Deducción documental',
		'🟡 Epigraphic deduction',
		0xf5b841,
		'#f8cb66'
	),
	hypothetical: makeTier(
		'hypothetical',
		'Hipótesis mecánica (UCL 2021 / 2008)',
		'Mechanical hypothesis (UCL 2021 / 2008)',
		'🔵 Hipótesis mecánica',
		'🔵 Mechanical hypothesis',
		0x47d7ff,
		'#6be4ff'
	)
};

/* ------------------------------------------------------------------ */
/*  Catálogo completo de engranajes (35 clásicos + metadatos bilingües)*/
/* ------------------------------------------------------------------ */
function makeGear(n, arbor, train, evidence, es, en) {
	return {
		n,
		arbor,
		train,
		evidence,
		es,
		en,
		get info() { return (isEn() ? en : es).info; },
		get role() { return (isEn() ? en : es).role; },
		get sourceNote() { return (isEn() ? en : es).sourceNote; }
	};
}

export const GEARS = {
	a1: makeGear(
		48, 'A', 'solar', 'deduced',
		{
			info: 'a1 · Corona lateral de entrada (48 dientes)',
			role: 'Engrana perpendicularmente con la gran rueda solar b1 (223/48 = 4,646 vueltas/año).',
			sourceNote: 'Sin rueda física · Deducida por el soporte lateral conservado en el Fragmento A (Price 1974; AMRP 2006).'
		},
		{
			info: 'a1 · Side Input Crown Wheel (48 teeth)',
			role: 'Meshes at right angles with the main solar wheel b1 (223/48 = 4.646 turns/year).',
			sourceNote: 'No surviving wheel · Deduced from the lateral bearing bracket preserved on Fragment A (Price 1974; AMRP 2006).'
		}
	),
	b1: makeGear(
		223, 'B', 'solar', 'preserved',
		{
			info: 'b1 · Gran Rueda Solar de cuatro radios (223 dientes)',
			role: '1 revolución = 1 año solar; porta la plataforma epicíclica del Cosmos frontal (y acciona el anillo de fecha, debatido entre 365 días egipcios y 354 lunares por Woan y Bayley 2024).',
			sourceNote: 'Frag. A (Museo Arqueológico Nacional de Atenas) · Aro, 4 radios y taladros de montaje físicamente conservados.'
		},
		{
			info: 'b1 · Four-Spoked Main Solar Gear (223 teeth)',
			role: '1 revolution = 1 solar year; carries the front Cosmos epicyclic plate (driving the calendar ring, debated between 365 solar and 354 lunar divisions in Woan & Bayley 2024).',
			sourceNote: 'Frag. A (National Archaeological Museum, Athens) · Rim, 4 spokes, and mounting pillars physically preserved.'
		}
	),
	b2: makeGear(
		64, 'B', 'lunar', 'preserved',
		{
			info: 'b2 · Piñón maestro central (64 dientes)',
			role: 'Solidario con b1; impulsa en paralelo el tren sideral lunar y el calendario metónico.',
			sourceNote: 'Frag. A · Rueda física escaneada por microtomografía CT (AMRP, Nature 2006).'
		},
		{
			info: 'b2 · Central Master Pinion (64 teeth)',
			role: 'Coaxial with b1; drives both the sidereal lunar train and the Metonic calendar train in parallel.',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus X-ray CT (AMRP, Nature 2006).'
		}
	),
	c1: makeGear(
		38, 'C', 'lunar', 'preserved',
		{
			info: 'c1 · Receptor lunar (38 dientes)',
			role: 'Primera multiplicación del cociente sideral 254/19 (64/38 · 48/24 · 127/32).',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'c1 · Lunar Input Gear (38 teeth)',
			role: 'First stage of the 254/19 sidereal lunar ratio (64/38 × 48/24 × 127/32).',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	c2: makeGear(
		48, 'C', 'lunar', 'preserved',
		{
			info: 'c2 · Multiplicador lunar (48 dientes)',
			role: 'Solidario con c1; duplica la velocidad angular hacia el árbol intermedio D.',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'c2 · Lunar Multiplier Gear (48 teeth)',
			role: 'Rigidly fixed to c1 on arbor C; doubles angular velocity onto intermediate arbor D.',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	d1: makeGear(
		24, 'D', 'lunar', 'preserved',
		{
			info: 'd1 · Piñón intermedio lunar (24 dientes)',
			role: 'Recibe el giro de c2 en el árbol D con relación exacta 2:1.',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'd1 · Intermediate Lunar Pinion (24 teeth)',
			role: 'Driven by c2 on arbor D with an exact 2:1 step-up ratio.',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	d2: makeGear(
		127, 'D', 'lunar', 'preserved',
		{
			info: 'd2 · Rueda prima sideral (127 dientes = 254/2)',
			role: 'Pieza maestra que codifica los 254 meses siderales contenidos en 19 años solares.',
			sourceNote: 'Frag. A · Rueda física intacta escaneada por micro-CT (Price 1974; AMRP, Nature 2006).'
		},
		{
			info: 'd2 · Sidereal Prime Gear (127 teeth = 254/2)',
			role: 'Master gear encoding the 254 sidereal revolutions of the Moon in 19 solar years.',
			sourceNote: 'Frag. A · Intact physical wheel imaged via micro-focus CT (Price 1974; AMRP, Nature 2006).'
		}
	),
	e2: makeGear(
		32, 'E', 'lunar', 'preserved',
		{
			info: 'e2 · Piñón lunar medio (32 dientes)',
			role: 'Gira exactamente a 254/19 revoluciones por año (longitud sideral media de la Luna).',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'e2 · Mean Lunar Pinion (32 teeth)',
			role: 'Rotates at exactly 254/19 revolutions per year (mean sidereal lunar rate).',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	e5: makeGear(
		50, 'E', 'lunar', 'preserved',
		{
			info: 'e5 · Entrada al mecanismo de Hiparco (50 dientes)',
			role: 'Transmite la longitud lunar media a la rueda excéntrica del pasador k1.',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'e5 · Hipparchus Anomaly Input Gear (50 teeth)',
			role: 'Feeds mean lunar motion onto the eccentric pin gear k1.',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	k1: makeGear(
		50, 'K1', 'lunar', 'preserved',
		{
			info: 'k1 · Rueda del pasador excéntrico (50 dientes)',
			role: 'Su pasador engages la ranura radial de k2 con un desplazamiento de ejes de 1,1 mm.',
			sourceNote: 'Frag. A · Rueda y pasador reales descubiertos en micro-CT por el equipo AMRP (Freeth, Moussas et al., Nature 2006).'
		},
		{
			info: 'k1 · Eccentric Pin Gear (50 teeth)',
			role: 'Its pin engages the radial slot of k2 across a 1.1 mm axis offset to generate variable velocity.',
			sourceNote: 'Frag. A · Physical wheel and pin revealed in micro-CT by AMRP (Freeth, Moussas et al., Nature 2006).'
		}
	),
	k2: makeGear(
		50, 'K2', 'lunar', 'preserved',
		{
			info: 'k2 · Rueda ranurada de anomalía lunar (50 dientes)',
			role: 'Acelera en el perigeo y frena en el apogeo materializando la primera anomalía lunar de Hiparco de Nicea.',
			sourceNote: 'Frag. A · Rueda con ranura radial física conservada en micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'k2 · Slotted Lunar Anomaly Gear (50 teeth)',
			role: 'Speeds up at perigee and slows at apogee, embodying Hipparchus of Nicaea’s first lunar anomaly in bronze.',
			sourceNote: 'Frag. A · Physical radially slotted wheel preserved in micro-CT (AMRP, Nature 2006).'
		}
	),
	e6: makeGear(
		50, 'E6', 'lunar', 'preserved',
		{
			info: 'e6 · Salida lunar verdadera (50 dientes)',
			role: 'Recoge de k2 la anomalía modulada ya sumada a la precesión de la línea de ápsides de e3.',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'e6 · True Lunar Output Gear (50 teeth)',
			role: 'Collects the modulated motion from k2 combined with the apsidal precession of carrier e3.',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	e1: makeGear(
		32, 'E6', 'lunar', 'preserved',
		{
			info: 'e1 · Retorno coaxial lunar (32 dientes)',
			role: 'Devuelve la longitud verdadera de la Luna hacia el husillo central frontal B3.',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'e1 · Lunar Return Gear (32 teeth)',
			role: 'Returns true geocentrically corrected lunar longitude back to the central front spindle B3.',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	b3: makeGear(
		32, 'B3', 'lunar', 'preserved',
		{
			info: 'b3 · Husillo de aguja y esfera de fases lunares (32 dientes)',
			role: 'Acciona la aguja zodiacal lunar y el diferencial cónico de la esfera mitad plata / mitad oscura.',
			sourceNote: 'Frag. A y Frag. C · Salida lunar y mecanismo esférico de fases físicamente conservados (Wright 2006; AMRP 2006).'
		},
		{
			info: 'b3 · Lunar Pointer & Phase-Sphere Spindle (32 teeth)',
			role: 'Drives the front lunar pointer and the bevel differential rotating the half-silvered lunar phase sphere.',
			sourceNote: 'Frag. A & Frag. C · Lunar spindle and spherical phase assembly physically preserved (Wright 2006; AMRP 2006).'
		}
	),
	e3: makeGear(
		223, 'EP', 'saros', 'preserved',
		{
			info: 'e3 · Plataforma epicíclica apsidal (223 dientes)',
			role: 'Porta el par k1/k2 girando cada 8,8826 años para reproducir la precesión del perigeo lunar.',
			sourceNote: 'Frag. A · Gran rueda portadora física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'e3 · Apsidal Epicyclic Turntable (223 teeth)',
			role: 'Carries the k1/k2 pin-and-slot pair at 1 revolution per 8.8826 years to model lunar perigee precession.',
			sourceNote: 'Frag. A · Large physical epicyclic carrier wheel imaged via micro-CT (AMRP, Nature 2006).'
		}
	),
	e4: makeGear(
		188, 'EP', 'saros', 'preserved',
		{
			info: 'e4 · Impulsor del Saros (188 dientes)',
			role: 'Solidario con e3; arranca la cadena cinemática hacia la espiral inferior de eclipses.',
			sourceNote: 'Frag. A · Rueda física de 188 dientes escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'e4 · Saros Drive Gear (188 teeth)',
			role: 'Rigidly coupled to e3; initiates the gear train driving the lower Saros eclipse spiral.',
			sourceNote: 'Frag. A · Physical 188-tooth wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	f1: makeGear(
		53, 'F', 'saros', 'preserved',
		{
			info: 'f1 · Receptor del Saros (53 dientes)',
			role: 'Cancela el factor primo 53 (188/53 · 30/54) para lograr exactamente 4 vueltas cada 223 meses sinódicos.',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'f1 · Saros Intermediate Gear (53 teeth)',
			role: 'Cancels prime factor 53 (188/53 × 30/54) to yield exactly 4 pointer turns per 223 synodic months.',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	f2: makeGear(
		30, 'F', 'saros', 'preserved',
		{
			info: 'f2 · Piñón del Saros (30 dientes)',
			role: 'Transmite el giro calibrado al árbol G del dial espiral inferior trasero.',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'f2 · Saros Pinion (30 teeth)',
			role: 'Transfers the calibrated eclipse rate onto arbor G of the lower back spiral.',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	g1: makeGear(
		54, 'G', 'saros', 'preserved',
		{
			info: 'g1 · Árbol de la espiral del Saros (54 dientes)',
			role: 'Recorre las 223 celdas sinódicas en 4 vueltas leyendo los glifos Σ (lunar), Η (solar), ωρ (hora) y letras índice de color/viento.',
			sourceNote: 'Frag. A · Rueda física y glifos decodificados por AMRP (Freeth, Bitsakis, Moussas, Seiradakis et al. 2006–2016; Anastasiou et al. 2016).'
		},
		{
			info: 'g1 · Saros Spiral Arbor Gear (54 teeth)',
			role: 'Sweeps the 223 synodic cells in 4 turns across glyphs Σ (lunar), Η (solar), ωρ (hour), and colour/wind index letters.',
			sourceNote: 'Frag. A · Physical gear and eclipse glyphs decoded by AMRP (Freeth, Bitsakis, Moussas, Seiradakis et al. 2006–2016; Anastasiou et al. 2016).'
		}
	),
	g2: makeGear(
		20, 'G', 'saros', 'preserved',
		{
			info: 'g2 · Salida hacia el Exeligmos (20 dientes)',
			role: 'Inicia la reducción 1:12 del giro del Saros para obtener el triple ciclo de 54 años.',
			sourceNote: 'Frag. A · Piñón físico del Exeligmos escaneado por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'g2 · Exeligmos Take-Off Pinion (20 teeth)',
			role: 'Begins the 1:12 reduction from the Saros arbor to compute the 54-year triple Saros.',
			sourceNote: 'Frag. A · Physical Exeligmos pinion imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	h1: makeGear(
		60, 'H', 'saros', 'preserved',
		{
			info: 'h1 · Reductor del Exeligmos I (60 dientes)',
			role: 'Primera reducción 1:3 del subdial de corrección horaria de eclipses (+0 h, +8 h, +16 h).',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'h1 · Exeligmos Reduction Gear I (60 teeth)',
			role: 'First 1:3 reduction stage for the eclipse hour-shift subdial (+0 h, +8 h, +16 h).',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	h2: makeGear(
		15, 'H', 'saros', 'preserved',
		{
			info: 'h2 · Piñón del Exeligmos II (15 dientes)',
			role: 'Segunda reducción 1:4 hacia el subdial final i1.',
			sourceNote: 'Frag. A · Piñón físico escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'h2 · Exeligmos Pinion II (15 teeth)',
			role: 'Second 1:4 reduction stage driving the Exeligmos pointer gear i1.',
			sourceNote: 'Frag. A · Physical bronze pinion imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	i1: makeGear(
		60, 'I', 'saros', 'preserved',
		{
			info: 'i1 · Subdial del Exeligmos (60 dientes)',
			role: '1 vuelta = 3 Saros (669 lunas ≈ 54 años y 33 días), sumando 0, Η (8) o ΙϚ (16) horas al instante del eclipse.',
			sourceNote: 'Frag. A · Restos físicos de rueda, eje y sectores grabados en micro-CT (AMRP, Nature 2006/2008).'
		},
		{
			info: 'i1 · Exeligmos Subdial Gear (60 teeth)',
			role: '1 turn = 3 Saros (669 moons ≈ 54 yrs 33 days), adding 0, Η (8), or ΙϚ (16) hours to predicted eclipse times.',
			sourceNote: 'Frag. A · Physical wheel hub, arbor, and inscribed sectors preserved in micro-CT (AMRP, Nature 2006/2008).'
		}
	),
	l1: makeGear(
		38, 'L', 'metonic', 'preserved',
		{
			info: 'l1 · Entrada metónica (38 dientes)',
			role: 'Recibe el giro de b2 hacia el calendario lunisolar de 19 años.',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'l1 · Metonic Input Gear (38 teeth)',
			role: 'Driven by b2 to feed the 19-year lunisolar calendar train.',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	l2: makeGear(
		53, 'L', 'metonic', 'preserved',
		{
			info: 'l2 · Etapa metónica de factor primo (53 dientes)',
			role: 'Introduce el factor 53 necesario para m3/e3 y lo cancela después con n1 para el dial metónico.',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'l2 · Prime-Factor Metonic Gear (53 teeth)',
			role: 'Introduces prime factor 53 required for m3/e3, later cancelled against n1 on the Metonic arbor.',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	m1: makeGear(
		96, 'M', 'metonic', 'preserved',
		{
			info: 'm1 · Rueda metónica intermedia (96 dientes)',
			role: 'Bifurca el flujo cinemático entre la espiral metónica (vía m2) y la precesión apsidal lunar (vía m3).',
			sourceNote: 'Frag. A · Rueda física escaneada por micro-CT (AMRP, Nature 2006).'
		},
		{
			info: 'm1 · Intermediate Metonic Gear (96 teeth)',
			role: 'Splits the kinematic drive between the Metonic spiral (via m2) and lunar apsidal precession (via m3).',
			sourceNote: 'Frag. A · Physical bronze wheel imaged via micro-focus CT (AMRP, Nature 2006).'
		}
	),
	m2: makeGear(
		15, 'M', 'metonic', 'preserved',
		{
			info: 'm2 · Piñón del dial metónico (15 dientes)',
			role: 'Engrana con n1 (53) logrando exactamente 5/19 revoluciones por año solar.',
			sourceNote: 'Frag. A · Piñón físico conservado en el eje M (AMRP, Nature 2006/2008).'
		},
		{
			info: 'm2 · Metonic Dial Pinion (15 teeth)',
			role: 'Meshes with n1 (53) to achieve an exact 5/19 revolutions per solar year.',
			sourceNote: 'Frag. A · Physical bronze pinion preserved on arbor M (AMRP, Nature 2006/2008).'
		}
	),
	m3: makeGear(
		27, 'M', 'saros', 'deduced',
		{
			info: 'm3 · Piñón de precesión apsidal (27 dientes)',
			role: 'Impulsa la plataforma e3 (223 dientes) a 1 revolución cada 8,8826 años.',
			sourceNote: 'Sin rueda física · Piñón deducido inequívocamente por el eje M y la geometría hacia e3 (AMRP, Nature 2006).'
		},
		{
			info: 'm3 · Apsidal Precession Pinion (27 teeth)',
			role: 'Drives turntable e3 (223 teeth) at 1 revolution every 8.8826 years.',
			sourceNote: 'No surviving wheel · Unambiguously deduced from arbor M geometry and mesh spacing to e3 (AMRP, Nature 2006).'
		}
	),
	n1: makeGear(
		53, 'N', 'metonic', 'preserved',
		{
			info: 'n1 · Árbol de la espiral Metónica (53 dientes)',
			role: '5 vueltas = 235 meses lunares = 19 años solares, grabados con los 12 meses del calendario corintio-siracusano (ΦΟΙΝΙΚΑΙΟΣ…ΜΑΧΑΝΕΥΣ).',
			sourceNote: 'Frag. A y B · Rueda física en micro-CT; calendario de Corinto/Epiro/Siracusa demostrado por Iversen (Hesperia, 2017).'
		},
		{
			info: 'n1 · Metonic Spiral Arbor Gear (53 teeth)',
			role: '5 turns = 235 lunar months = 19 solar years, inscribed with the 12 Corinthian-Syracusan months (ΦΟΙΝΙΚΑΙΟΣ…ΜΑΧΑΝΕΥΣ).',
			sourceNote: 'Frag. A & B · Physical wheel in micro-CT; Corinthian/Epirote/Syracusan calendar established by Iversen (Hesperia, 2017).'
		}
	),
	n2: makeGear(
		57, 'N', 'olympiad', 'deduced',
		{
			info: 'n2 · Impulsor de los Juegos Panhelénicos (57 dientes)',
			role: '5/19 · 57/60 = 1/4 de revolución exacta por año solar (ciclo cuadrienal de la Olimpiada).',
			sourceNote: 'Cuadrante e inscripciones conservados; par dentado restituido (Freeth et al., Nature 2008; Iversen 2017).'
		},
		{
			info: 'n2 · Panhellenic Games Drive Gear (57 teeth)',
			role: '5/19 × 57/60 = exact 1/4 revolution per solar year (four-year Olympiad cycle).',
			sourceNote: 'Subdial and game inscriptions preserved; gear pair restored geometrically (Freeth et al., Nature 2008; Iversen 2017).'
		}
	),
	o1: makeGear(
		60, 'O', 'olympiad', 'deduced',
		{
			info: 'o1 · Dial de los Seis Juegos Panhelénicos (60 dientes)',
			role: '1 vuelta = 4 años en sentido antihorario: señala Olimpia, Píticos (Delfos), Ístmicos, Nemeos, Naa (Dodona) y Halieia (Rodas).',
			sourceNote: 'Subdial físico e inscripciones leídas en micro-CT (AMRP 2008; lectura completa de Halieia en Rodas por Iversen 2017).'
		},
		{
			info: 'o1 · Six Panhellenic Games Dial Gear (60 teeth)',
			role: '1 counter-clockwise turn = 4 years: marks Olympia, Pythia (Delphi), Isthmia, Nemea, Naa (Dodona), and Halieia (Rhodes).',
			sourceNote: 'Physical subdial and inscriptions read via micro-CT (AMRP 2008; Halieia at Rhodes reading completed by Iversen 2017).'
		}
	),
	n3: makeGear(
		15, 'N', 'olympiad', 'hypothetical',
		{
			info: 'n3 · Impulsor Calípico histórico (15 dientes · hip. 2008)',
			role: 'Iniciaría una reducción 1:20 desde el árbol metónico hacia un ciclo de 76 años.',
			sourceNote: 'Hipótesis de Freeth et al. (2008) sin restos físicos; Iversen (2017) y Freeth (2021) descartaron el subdial Calípico tras releer la epigrafía.'
		},
		{
			info: 'n3 · Historical Callippic Pinion (15 teeth · 2008 hyp.)',
			role: 'Would initiate a 1:20 reduction from the Metonic arbor toward a 76-year cycle.',
			sourceNote: 'Freeth et al. (2008) hypothesis without physical remains; Iversen (2017) & Freeth (2021) discarded the Callippic subdial after epigraphic re-examination.'
		}
	),
	p1: makeGear(
		60, 'P', 'olympiad', 'hypothetical',
		{
			info: 'p1 · Reductor Calípico I (60 dientes · hip. 2008)',
			role: 'Primera reducción hipotética 1:4 desde el eje metónico.',
			sourceNote: 'Hipótesis de 2008 sin evidencia física; mantenida solo como referencia historiográfica frente a la revisión de Iversen (2017).'
		},
		{
			info: 'p1 · Callippic Reduction Gear I (60 teeth · 2008 hyp.)',
			role: 'First hypothetical 1:4 reduction stage from the Metonic arbor.',
			sourceNote: '2008 hypothesis with no physical evidence; retained purely as a historiographical reference alongside Iversen’s (2017) revision.'
		}
	),
	p2: makeGear(
		12, 'P', 'olympiad', 'hypothetical',
		{
			info: 'p2 · Piñón Calípico II (12 dientes · hip. 2008)',
			role: 'Segunda reducción hipotética 1:5 hacia q1.',
			sourceNote: 'Hipótesis de 2008 sin evidencia física; descartada en modelos posteriores (Iversen 2017; UCL 2021).'
		},
		{
			info: 'p2 · Callippic Pinion II (12 teeth · 2008 hyp.)',
			role: 'Second hypothetical 1:5 reduction stage driving q1.',
			sourceNote: '2008 hypothesis with no physical evidence; omitted in post-2017 models (Iversen 2017; UCL 2021).'
		}
	),
	q1: makeGear(
		60, 'Q', 'olympiad', 'hypothetical',
		{
			info: 'q1 · Subdial Calípico de 76 años (60 dientes · hip. 2008)',
			role: '1 vuelta = 76 años (4 ciclos metónicos = 27.759 días). Documentado en textos antiguos, pero sin subdial físico confirmado.',
			sourceNote: 'Propuesto en Nature (2008); Iversen (2017) y Jones (2017) demostraron que la epigrafía conservada no respalda este subdial.'
		},
		{
			info: 'q1 · 76-Year Callippic Subdial Gear (60 teeth · 2008 hyp.)',
			role: '1 turn = 76 years (4 Metonic cycles = 27,759 days). Attested in textual astronomy, though unconfirmed as a physical subdial.',
			sourceNote: 'Proposed in Nature (2008); Iversen (2017) & Jones (2017) showed surviving back-plate epigraphy does not support this subdial.'
		}
	)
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
/*  Calendario histórico (juliano / gregoriano + egipcio + corintio)   */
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
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const formatYear = (y, lang = getLang()) => {
	if (lang === 'en') return y <= 0 ? `${1 - y} BC` : `${y} AD`;
	return y <= 0 ? `${1 - y} a.C.` : `${y} d.C.`;
};

export function formatDate(jd, withTime = false, lang = getLang()) {
	const c = jdToCal(jd);
	const mNames = lang === 'en' ? MONTHS_EN : MONTHS_ES;
	let s = `${c.day} ${mNames[c.month - 1]} ${formatYear(c.year, lang)}`;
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
export const EGYPTIAN_EN = [
	'Thoth', 'Phaophi', 'Athyr', 'Choiak', 'Tybi', 'Mecheir',
	'Phamenoth', 'Pharmouthi', 'Pachon', 'Payni', 'Epiphi', 'Mesore', 'Epagomenal'
];
export const egyptianMonthName = (idx) => (isEn() ? EGYPTIAN_EN[idx] : EGYPTIAN_ES[idx]);

/**
 * Los 12 meses lunares del calendario corintio / epirota / siracusano inscritos en las 235 celdas
 * de la Espiral Metónica (Freeth et al. 2008; orden y filiación precisados por Paul Iversen, Hesperia 2017).
 */
export const METONIC_MONTHS = [
	{ gr: 'ΦΟΙΝΙΚΑΙΟΣ', lat: 'Phoinikaios' },
	{ gr: 'ΚΡΑΝΕΙΟΣ', lat: 'Kraneios' },
	{ gr: 'ΛΑΝΟΤΡΟΠΙΟΣ', lat: 'Lanotropios' },
	{ gr: 'ΜΑΧΑΝΕΥΣ', lat: 'Machaneus' },
	{ gr: 'ΔΩΔΕΚΑΤΕΥΣ', lat: 'Dodekateus' },
	{ gr: 'ΕΥΚΛΕΙΟΣ', lat: 'Eukleios' },
	{ gr: 'ΑΡΤΕΜΙΣΙΟΣ', lat: 'Artemisios' },
	{ gr: 'ΨΥΔΡΕΥΣ', lat: 'Psydreus' },
	{ gr: 'ΓΑΜΕΛΙΟΣ', lat: 'Gamelios' },
	{ gr: 'ΑΓΡΙΑΝΙΟΣ', lat: 'Agrianios' },
	{ gr: 'ΠΑΝΑΜΟΣ', lat: 'Panamos' },
	{ gr: 'ΑΠΕΛΛΑΙΟΣ', lat: 'Apellaios' }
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
	{ gr: 'ΚΡΙΟΣ', es: 'Aries', en: 'Aries', sym: '♈' },
	{ gr: 'ΤΑΥΡΟΣ', es: 'Tauro', en: 'Taurus', sym: '♉' },
	{ gr: 'ΔΙΔΥΜΟΙ', es: 'Géminis', en: 'Gemini', sym: '♊' },
	{ gr: 'ΚΑΡΚΙΝΟΣ', es: 'Cáncer', en: 'Cancer', sym: '♋' },
	{ gr: 'ΛΕΩΝ', es: 'Leo', en: 'Leo', sym: '♌' },
	{ gr: 'ΠΑΡΘΕΝΟΣ', es: 'Virgo', en: 'Virgo', sym: '♍' },
	{ gr: 'ΧΗΛΑΙ', es: 'Libra (Pinzas)', en: 'Libra (Claws)', sym: '♎' },
	{ gr: 'ΣΚΟΡΠΙΟΣ', es: 'Escorpio', en: 'Scorpio', sym: '♏' },
	{ gr: 'ΤΟΞΟΤΗΣ', es: 'Sagitario', en: 'Sagittarius', sym: '♐' },
	{ gr: 'ΑΙΓΟΚΕΡΩΣ', es: 'Capricornio', en: 'Capricorn', sym: '♑' },
	{ gr: 'ΥΔΡΟΧΟΟΣ', es: 'Acuario', en: 'Aquarius', sym: '♒' },
	{ gr: 'ΙΧΘΥΕΣ', es: 'Piscis', en: 'Pisces', sym: '♓' }
].map((z) => ({
	...z,
	get name() { return isEn() ? z.en : z.es; }
}));

/**
 * Cinco planetas conocidos en la antigüedad con las relaciones de periodo descubiertas
 * en las inscripciones de la placa frontal (Freeth et al., Scientific Reports 2021).
 */
export const PLANETS = [
	{
		id: 'mercury', es: 'Mercurio', en: 'Mercury', gr: 'ΣΤΙΛΒΩΝ',
		meaningEs: 'El Centelleante', meaningEn: 'The Twinkling One',
		a: 0.3871, syn: 1513, yrs: 480, inner: true,
		color: 0xcfd9ea, gemColor: 0x5eb6c4,
		teeth: [64, 22],
		L: [252.250906, 149474.0722491], peri: 77.456, e: 0.2056
	},
	{
		id: 'venus', es: 'Venus', en: 'Venus', gr: 'ΦΩΣΦΟΡΟΣ',
		meaningEs: 'El Portador de Luz', meaningEn: 'The Light-Bringer',
		a: 0.7233, syn: 289, yrs: 462, inner: true,
		color: 0xfff0be, gemColor: 0x2c6ce0,
		teeth: [63, 39],
		L: [181.979801, 58519.2130302], peri: 131.564, e: 0.0068
	},
	{
		id: 'mars', es: 'Marte', en: 'Mars', gr: 'ΠΥΡΟΕΙΣ',
		meaningEs: 'El Ígneo', meaningEn: 'The Fiery One',
		a: 1.5237, syn: 133, yrs: 284, inner: false,
		color: 0xff6b4a, gemColor: 0xd93829,
		teeth: [48, 38],
		L: [355.433, 19141.6964471], peri: 336.06, e: 0.0934
	},
	{
		id: 'jupiter', es: 'Júpiter', en: 'Jupiter', gr: 'ΦΑΕΘΩΝ',
		meaningEs: 'El Resplandeciente', meaningEn: 'The Blazing One',
		a: 5.2026, syn: 315, yrs: 344, inner: false,
		color: 0xffe8c2, gemColor: 0xe6efe8,
		teeth: [56, 51],
		L: [34.351519, 3036.3027748], peri: 14.331, e: 0.0484
	},
	{
		id: 'saturn', es: 'Saturno', en: 'Saturn', gr: 'ΦΑΙΝΩΝ',
		meaningEs: 'El Brillante Lejano', meaningEn: 'The Shining One',
		a: 9.5549, syn: 427, yrs: 442, inner: false,
		color: 0xe5cc91, gemColor: 0x1e222b,
		teeth: [60, 58],
		L: [50.077444, 1223.5110686], peri: 93.057, e: 0.0542
	}
].map((p) => ({
	...p,
	rate: p.inner ? 1 + p.syn / p.yrs : 1 - p.syn / p.yrs,
	get name() { return isEn() ? p.en : p.es; },
	get meaning() { return isEn() ? p.meaningEn : p.meaningEs; }
}));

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
const JD_SAROS = calToJD(-204, 4, 28);                   // 205 a.C. (Carman & Evans 2014; Freeth 2014)
export const JD_SAROS_EPOCH = JD_SAROS;
export const SAROS_DAYS = 223 * SYNODIC;

export const EPOCH_PRESETS = [
	{
		id: 'voulgaris',
		esLabel: '23 dic 178 a.C.', enLabel: '23 Dec 178 BC',
		esSub: 'Época inaugural · Eclipse anular', enSub: 'Inaugural epoch · Annular eclipse',
		jd: JD_START
	},
	{
		id: 'syracuse',
		esLabel: '212 a.C. · Siracusa', enLabel: '212 BC · Syracuse',
		esSub: 'Último cielo de Arquímedes', enSub: 'Last sky of Archimedes',
		jd: calToJD(-211, 5, 12) + 0.5
	},
	{
		id: 'iberian2026',
		esLabel: '12 ago 2026', enLabel: '12 Aug 2026',
		esSub: 'Gran Eclipse Solar Mediterráneo', enSub: 'Great Mediterranean Solar Eclipse',
		jd: calToJD(2026, 8, 12) + 0.77
	},
	{
		id: 'today',
		esLabel: 'Hoy', enLabel: 'Today',
		esSub: 'Fecha actual en tiempo real', enSub: 'Current date in real time',
		jd: null
	}
].map((ep) => ({
	...ep,
	get label() { return isEn() ? ep.enLabel : ep.esLabel; },
	get subtitle() { return isEn() ? ep.enSub : ep.esSub; }
}));

export const GAMES_ES = [
	['ΙΣΘΜΙΑ · Ístmicos', 'ΟΛΥΜΠΙΑ · Olímpicos'],
	['ΝΕΜΕΑ · Nemeos', 'ΝΑΑ · Naa (Dodona)'],
	['ΙΣΘΜΙΑ · Ístmicos', 'ΠΥΘΙΑ · Píticos (Delfos)'],
	['ΝΕΜΕΑ · Nemeos', 'ΑΛΙΕΙΑ · Halieia (Rodas)']
];
export const GAMES_EN = [
	['ΙΣΘΜΙΑ · Isthmian', 'ΟΛΥΜΠΙΑ · Olympic'],
	['ΝΕΜΕΑ · Nemean', 'ΝΑΑ · Naa (Dodona)'],
	['ΙΣΘΜΙΑ · Isthmian', 'ΠΥΘΙΑ · Pythian (Delphi)'],
	['ΝΕΜΕΑ · Nemean', 'ΑΛΙΕΙΑ · Halieia (Rhodes)']
];
export const GAMES = GAMES_ES;
export const getGamesForYear = (yrIdx) => (isEn() ? GAMES_EN[yrIdx] : GAMES_ES[yrIdx]);

export const PIN_SLOT_E = 1.1 / 9.6;
const SUN_EQ = 2.38;
const NODE_PERIOD = 18.61;

export function pinSlot(a, e = PIN_SLOT_E) {
	return Math.atan2(Math.sin(a), Math.cos(a) - e);
}

/** Clasificación de sicigia en eclipse según proximidad del Sol al nodo draconítico. */
export function eclipseKind(s, target) {
	const f = Math.abs(wrap180(s.sun - s.node));
	const dist = Math.min(f, 180 - f);
	const partialLbl = isEn() ? 'partial' : 'parcial';
	if (target === 0) return dist < 15.4 ? (dist < 10.5 ? 'total / central' : partialLbl) : null;
	return dist < 11.8 ? (dist < 6.0 ? 'total' : partialLbl) : null;
}

/* ------------------------------------------------------------------ */
/*  Modelo mecánico completo + estado continuo de eclipses             */
/* ------------------------------------------------------------------ */
export class AntikytheraModel {
	constructor(jd = JD_START) {
		this.pinOffsetMm = 1.1;
		this.calibrate(jd);
	}

	setPinOffsetMm(mm) {
		const v = Number(mm);
		this.pinOffsetMm = Number.isFinite(v) ? Math.max(0, Math.min(2.4, v)) : 1.1;
		return this.pinOffsetMm;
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

		// 2. Luna: tren 254/19 + giro apsidal e3 + pin-and-slot k1/k2 (excentricidad parametrizable en Laboratorio)
		s.moonMean = wrap360(this.moonMean0 + 360 * RATES.E * t);
		s.perigee = wrap360(this.moonPerigee0 + 360 * RATES.EP * t);
		const pinOff = this.pinOffsetMm ?? 1.1;
		const pinE = pinOff / 9.6;
		const M = wrap360(s.moonMean - s.perigee) * DEG;
		s.pinOffsetMm = pinOff;
		s.moonMeanAnomalyDeg = wrap360(M / DEG);
		s.moonAnomalyDeg = wrap180((pinSlot(M, pinE) - M) / DEG);
		const dMDay = (360 * (RATES.E - RATES.EP)) / YEAR;
		const dPsi = (1 - pinE * Math.cos(M)) / Math.max(1e-4, 1 - 2 * pinE * Math.cos(M) + pinE * pinE);
		s.moonSpeedDegDay = (360 * RATES.EP) / YEAR + dMDay * dPsi;
		s.moon = wrap360(s.moonMean + s.moonAnomalyDeg);
		s.node = wrap360(this.node0 - 360 * t / NODE_PERIOD);
		s.moonLat = 5.145 * sinD(s.moon - s.node);
		s.elong = wrap360(s.moon - s.sun);
		s.phase = (1 - cosD(s.elong)) / 2;

		// 3. Cosmos epicíclico frontal
		const earthRad = (this.earth0 + 360 * t) * DEG;
		s.planets = {};
		s.epicycles = {};
		for (const p of PLANETS) {
			const helioDeg = wrap360(this.planet0[p.id] + 360 * p.rate * t);
			const L = helioDeg * DEG;
			const x = p.a * Math.cos(L) - Math.cos(earthRad);
			const y = p.a * Math.sin(L) - Math.sin(earthRad);
			s.planets[p.id] = wrap360(Math.atan2(y, x) / DEG);
			s.epicycles[p.id] = {
				helioDeg,
				synodicDeg: wrap360((p.syn / p.yrs) * 360 * t + (helioDeg - s.sunMean))
			};
		}

		// 4. Diales posteriores (Metónico corintio-siracusano, Saros, Juegos Panhelénicos, Exeligmos)
		s.metonicMonths = this.metonic0 + t * RATES.N * 47;
		s.sarosMonths = this.saros0 + t * RATES.G * (223 / 4);
		s.callippicYears = this.callippic0 + t * RATES.Q * 76;
		s.olympiadYears = this.olympiad0 - t * RATES.O * 4;
		s.exeligmos = (this.saros0 / 669) + t * RATES.I;

		const m235 = ((s.metonicMonths % 235) + 235) % 235;
		s.metonicCell = Math.floor(m235);
		s.metonicYear = Math.floor(m235 / (235 / 19)) + 1;
		s.metonicMonth = METONIC_MONTHS[Math.floor((m235 % (235 / 19)) * (12 / (235 / 19))) % 12];
		const s223 = ((s.sarosMonths % 223) + 223) % 223;
		s.sarosCell = Math.floor(s223);
		s.sarosIndex = Math.floor(s.sarosMonths / 223);
		s.callippicSector = Math.floor((((s.callippicYears % 76) + 76) % 76) / 19);
		s.olympiadYear = Math.floor(((s.olympiadYears % 4) + 4) % 4);
		s.exeligmosSector = Math.floor((((s.exeligmos % 1) + 1) % 1) * 3);

		// 5. Fenómenos físicos continuos de eclipse
		const dLonSolar = wrap180(s.moon - s.sun);
		const sepSolar = Math.hypot(dLonSolar, s.moonLat);
		s.solarEclipse = sepSolar < 2.8 ? Math.max(0, Math.min(1, 1 - (sepSolar - 0.35) / 2.45)) : 0;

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

	/** Velocidad geocéntrica instantánea en longitud eclíptica (°/día; < 0 indica movimiento retrógrado). */
	planetSpeedDegDay(planetId, jd) {
		const a = this.state(jd - 0.5).planets[planetId];
		const b = this.state(jd + 0.5).planets[planetId];
		return (a !== undefined && b !== undefined) ? wrap180(b - a) : 0;
	}

	/** Localiza el próximo episodio de retrogradación planetaria (Estación I → Oposición/Pico → Estación II). */
	findNextRetrograde(planetId = 'mars', fromJd = this.jd0) {
		const step = planetId === 'mercury' ? 2 : 4;
		let hitJd = null;
		// Si ya estamos en plena retrogradación, retroceder un poco para capturar la Estación I completa
		let startProbe = fromJd;
		if (this.planetSpeedDegDay(planetId, startProbe) < -0.01) {
			startProbe -= 60;
		}
		for (let d = 0; d <= 960; d += step) {
			const j = startProbe + d;
			if (this.planetSpeedDegDay(planetId, j) < -0.02) {
				hitJd = j;
				break;
			}
		}
		if (hitJd === null) return null;

		let s1 = hitJd;
		while (s1 > hitJd - 110 && this.planetSpeedDegDay(planetId, s1) < 0) s1 -= 1;
		let s2 = hitJd;
		while (s2 < hitJd + 110 && this.planetSpeedDegDay(planetId, s2) < 0) s2 += 1;

		let peakJd = (s1 + s2) * 0.5;
		let minSpd = Infinity;
		for (let j = s1; j <= s2; j += 1) {
			const v = this.planetSpeedDegDay(planetId, j);
			if (v < minSpd) { minSpd = v; peakJd = j; }
		}
		const arcDeg = Math.abs(wrap180(this.state(s2).planets[planetId] - this.state(s1).planets[planetId]));
		return {
			planetId,
			station1Jd: s1,
			peakJd,
			station2Jd: s2,
			durationDays: Math.max(1, Math.round(s2 - s1)),
			arcDeg: Number(arcDeg.toFixed(1))
		};
	}

	/** Calcula los puntos 3D (lon, lat, velocidad) del lazo retrógrado sobre la esfera eclíptica del Tholos. */
	computeRetrogradeTrail(planetId = 'mars', centerJd = this.jd0, spanDays = 210) {
		const orbInc = {
			mercury: [7.0, 48.3],
			venus: [3.39, 76.7],
			mars: [1.85, 49.6],
			jupiter: [1.31, 100.5],
			saturn: [2.49, 113.7]
		}[planetId] || [1.85, 49.6];
		const pDef = PLANETS.find((p) => p.id === planetId) || PLANETS[2];
		const samples = 112;
		const points = [];
		for (let i = 0; i <= samples; i++) {
			const jd = centerJd - spanDays / 2 + (spanDays * i) / samples;
			const st = this.state(jd);
			const lon = st.planets[planetId];
			const helio = st.epicycles[planetId].helioDeg;
			const earthRad = (this.earth0 + 360 * st.t) * DEG;
			const L = helio * DEG;
			const distXY = Math.max(0.28, Math.hypot(pDef.a * Math.cos(L) - Math.cos(earthRad), pDef.a * Math.sin(L) - Math.sin(earthRad)));
			// Latitud geocéntrica real con realce ×2.2 para distinguir nítidamente la S del bucle en la cúpula
			const zAu = pDef.a * Math.sin(orbInc[0] * DEG) * Math.sin((helio - orbInc[1]) * DEG);
			const lat = Math.max(-11, Math.min(11, (Math.atan2(zAu, distXY) / DEG) * 2.2));
			const spd = this.planetSpeedDegDay(planetId, jd);
			points.push({ jd, lon, lat, spd });
		}
		return points;
	}
}

/* ------------------------------------------------------------------ */
/*  Motor de eventos astronómicos destacados (Parapegma + Ciclos)      */
/* ------------------------------------------------------------------ */
const PARAPEGMA = [
	{
		lon: 48, gr: 'Α · ΠΛΕΙΑΣ ΕΠΙΤΕΛΛΕΙ ΕΩΙΑ', star: 'Pleiades',
		es: 'Orto helíaco de las Pléyades', en: 'Heliacal Rising of the Pleiades',
		detailEs: 'Inscripción Α del Parapegma · Comienza la siega',
		detailEn: 'Parapegma inscription Α · Harvest season begins'
	},
	{
		lon: 62, gr: 'Β · ΥΑΔΕΣ ΕΠΙΤΕΛΛΟΥΣΙΝ ΕΩΙΑΙ', star: 'Aldebaran',
		es: 'Orto matutino de las Híades', en: 'Morning Rising of the Hyades',
		detailEs: 'Inscripción Β · Aldebarán emerge antes del alba',
		detailEn: 'Parapegma inscription Β · Aldebaran rises before dawn'
	},
	{
		lon: 92, gr: 'Γ · ΩΡΙΩΝ ΕΠΙΤΕΛΛΕΙ ΕΩΙΟΣ', star: 'Betelgeuse',
		es: 'Orto helíaco de Orión', en: 'Heliacal Rising of Orion',
		detailEs: 'Inscripción Γ · Tiempo de trillar en la Hélade',
		detailEn: 'Parapegma inscription Γ · Threshing time across Greece'
	},
	{
		lon: 122, gr: 'Δ · ΚΥΩΝ ΕΠΙΤΕΛΛΕΙ ΕΩΙΟΣ', star: 'Sirius',
		es: 'Orto helíaco de Sirio (Canícula)', en: 'Heliacal Rising of Sirius',
		detailEs: 'Inscripción Δ · Los vientos etesios soplan en el Egeo',
		detailEn: 'Parapegma inscription Δ · Etesian winds blow across the Aegean'
	},
	{
		lon: 172, gr: 'Ε · ΑΡΚΤΟΥΡΟΣ ΕΠΙΤΕΛΛΕΙ', star: 'Arcturus',
		es: 'Orto helíaco de Arturo', en: 'Heliacal Rising of Arcturus',
		detailEs: 'Inscripción Ε · Comienza la vendimia griega',
		detailEn: 'Parapegma inscription Ε · Grape harvest begins'
	},
	{
		lon: 222, gr: 'Ζ · ΠΛΕΙΑΣ ΔΥΝΕΙ ΕΩΙΑ', star: 'Pleiades',
		es: 'Ocaso matutino de las Pléyades', en: 'Morning Setting of the Pleiades',
		detailEs: 'Inscripción Ζ · Cierre de navegación y tiempo de siembra',
		detailEn: 'Parapegma inscription Ζ · Close of navigation and autumn sowing'
	}
];

const SEASONS = [
	{ lon: 0, gr: 'Η · ΙΣΗΜΕΡΙΑ ΕΑΡΙΝΗ', es: 'Equinoccio de Primavera', en: 'Vernal Equinox' },
	{ lon: 90, gr: 'Θ · ΤΡΟΠΑΙ ΘΕΡΙΝΑΙ', es: 'Solsticio de Verano', en: 'Summer Solstice' },
	{ lon: 180, gr: 'Ι · ΙΣΗΜΕΡΙΑ ΜΕΤΟΠΩΡΙΝΗ', es: 'Equinoccio de Otoño', en: 'Autumnal Equinox' },
	{ lon: 270, gr: 'Κ · ΤΡΟΠΑΙ ΧΕΙΜΕΡΙΝΑΙ', es: 'Solsticio de Invierno', en: 'Winter Solstice' }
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
		const en = isEn();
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
								title: en ? `Solar Eclipse (${kind})` : `Eclipse Solar (${kind})`,
								gr: pick('ΕΚΛΕΙΨΙΣ ΗΛΙΟΥ · Glifo Η', 'ΕΚΛΕΙΨΙΣ ΗΛΙΟΥ · Glyph Η'),
								detail: en
									? `Saros cell ${st.sarosCell + 1}/223 · Corona visible in the dome`
									: `Celda ${st.sarosCell + 1}/223 del Saros · Corona visible en la cúpula`,
								body: 'sun',
								train: 'saros',
								color: '#ffd269'
						  }
						: {
								pri: 3,
								kind: 'eclipse-lunar',
								jd,
								title: en ? `Lunar Eclipse (${kind})` : `Eclipse de Luna (${kind})`,
								gr: pick('ΕΚΛΕΙΨΙΣ ΣΕΛΗΝΗΣ · Glifo Σ', 'ΕΚΛΕΙΨΙΣ ΣΕΛΗΝΗΣ · Glyph Σ'),
								detail: en
									? `Saros cell ${st.sarosCell + 1}/223 · Copper-hued Moon in umbra`
									: `Celda ${st.sarosCell + 1}/223 del Saros · Luna teñida de cobre`,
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
								title: en ? 'New Moon (Noumenia)' : 'Novilunio (Luna Nueva)',
								gr: 'ΝΟΥΜΗΝΙΑ',
								detail: en
									? `Month ${st.metonicCell + 1}/235 (${st.metonicMonth.gr}) of Metonic spiral`
									: `Mes ${st.metonicCell + 1}/235 (${st.metonicMonth.gr}) del ciclo metónico`,
								body: 'moon',
								train: 'lunar',
								color: '#8fb4ff'
						  }
						: {
								pri: 0,
								kind: 'full',
								jd,
								title: en ? 'Full Moon (Panselenos)' : 'Plenilunio (Luna Llena)',
								gr: 'ΠΑΝΣΕΛΗΝΟΣ',
								detail: en
									? 'Lunar phase sphere displaying its silver hemisphere'
									: 'Esfera lunar mostrando su hemisferio de plata',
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
					title: en ? e.en : e.es,
					gr: e.gr,
					detail: en
						? `The Sun enters ${z.sym} ${z.en} (${z.gr})`
						: `El Sol ingresa en ${z.sym} ${z.es} (${z.gr})`,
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
					title: en ? e.en : e.es,
					gr: e.gr,
					detail: en ? e.detailEn : e.detailEs,
					star: e.star,
					train: 'solar',
					color: '#9ee4ff'
				});
			}
		}

		// 4. Juegos Panhelénicos (Dial de la Olimpiada)
		if (a.olympiadYear !== b.olympiadYear) {
			const g = getGamesForYear(b.olympiadYear);
			out.push({
				pri: 2,
				kind: 'games',
				jd: b.jd,
				title: en ? `Year ${b.olympiadYear + 1} of the Olympiad` : `Año ${b.olympiadYear + 1} de la Olimpiada`,
				gr: g.join(' · '),
				detail: en
					? 'Panhellenic festivals indicated on the ΟΛΥΜΠΙΑΣ subdial'
					: 'Certámenes panhelénicos señalados en el subdial ΟΛΥΜΠΙΑΣ',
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
				title: en ? 'Metonic Cycle Completed' : 'Ciclo Metónico Completado',
				gr: pick('ΜΕΤΩΝΟΣ ΚΥΚΛΟΣ · 19 ΕΤΗ (235 lunas)', 'ΜΕΤΩΝΟΣ ΚΥΚΛΟΣ · 19 ΕΤΗ (235 moons)'),
				detail: en
					? 'Solar year and lunar phases realign on the Corinthian-Syracusan calendar'
					: 'Sol y fases lunares vuelven a coincidir en el calendario corintio-siracusano',
				train: 'metonic',
				color: '#7ef0b8'
			});
		}
		if (Math.floor(a.sarosMonths / 223) !== Math.floor(b.sarosMonths / 223)) {
			out.push({
				pri: 3,
				kind: 'cycle',
				jd: b.jd,
				title: en ? 'Saros Eclipse Cycle Completed' : 'Ciclo de Saros Completado',
				gr: pick('ΣΑΡΟΣ · 223 ΜΗΝΕΣ (18 años 11 días)', 'ΣΑΡΟΣ · 223 ΜΗΝΕΣ (18 yrs 11 days)'),
				detail: en
					? 'The 223-lunation solar and lunar eclipse sequence repeats (+8 h Exeligmos shift)'
					: 'La secuencia completa de eclipses se repite (+8 h en el Exeligmos)',
				train: 'saros',
				color: '#ff9666'
			});
		}
		if (Math.floor(a.callippicYears / 76) !== Math.floor(b.callippicYears / 76)) {
			out.push({
				pri: 3,
				kind: 'cycle',
				jd: b.jd,
				title: en ? '76-Year Callippic Period Completed' : 'Periodo Calípico de 76 Años Completado',
				gr: 'ΚΑΛΛΙΠΠΟΣ · 76 ΕΤΗ',
				detail: en
					? 'Four 19-year Metonic cycles (27,759 days)'
					: 'Cuatro ciclos metónicos de 19 años (27.759 días)',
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
					const retroStart = r === (dt > 0);
					out.push({
						pri: 1,
						kind: 'retro',
						jd: b.jd,
						title: en
							? (retroStart ? `${p.en} Begins Retrograde Motion` : `${p.en} Resumes Direct Motion`)
							: (retroStart ? `${p.es} inicia su retrogradación` : `${p.es} retoma movimiento directo`),
						gr: `${p.gr} · ΣΤΗΡΙΓΜΟΣ`,
						detail: en
							? `Epicyclic pin reverses the slotted follower in ${z.sym} ${z.en}`
							: `El pasador epicíclico invierte la aguja ranurada en ${z.sym} ${z.es}`,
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
							title: en
								? `${major ? 'Great Conjunction' : 'Conjunction'}: ${pi.en} – ${pj.en}`
								: `${major ? 'Gran Conjunción' : 'Conjunción'} ${pi.es} – ${pj.es}`,
							gr: `${pi.gr} · ${pj.gr}`,
							detail: en
								? `${sep.toFixed(1)}° apart in ${z.sym} ${z.en}`
								: `A ${sep.toFixed(1)}° en ${z.sym} ${z.es}`,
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
						title: en
							? (ve > 0 ? 'Venus · Greatest Evening Elongation' : 'Venus · Greatest Morning Elongation')
							: (ve > 0 ? 'Venus · Lucero Vespertino Máximo' : 'Venus · Lucero del Alba Máximo'),
						gr: ve > 0 ? 'ΕΣΠΕΡΟΣ' : 'ΦΩΣΦΟΡΟΣ',
						detail: en
							? `Maximum apparent separation from the Sun (${prevAbs.toFixed(0)}°)`
							: `Máxima separación aparente del Sol (${prevAbs.toFixed(0)}°)`,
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
