/**
 * epigraphy.js — Catálogo Arqueológico de Fragmentos (Museo Arqueológico Nacional de Atenas,
 * Inv. X 15087, Frag. A–G) y Motor de Lectura Epigráfica Interactiva 3D/2D (ES / EN + Griego Antiguo).
 *
 * Referencias académicas:
 *   - Price, Gears from the Greeks (1974): catálogo de fragmentos y tren principal.
 *   - Freeth, Bitsakis, Moussas, Seiradakis, Tselikas et al. (AMRP), Nature 444 (2006) & 454 (2008):
 *     microtomografía CT y PTM (~3.500 letras), 27 ruedas en Frag. A + 1 en B + 1 en C + 1 en D.
 *   - Anastasiou, Seiradakis, Evans, Drougou & Efstathiou, JHA 47 (2016): glifos del Saros (Σ, Η, ωρ)
 *     y letras índice vinculadas a pronósticos de color, magnitud y vientos de eclipses.
 *   - Iversen, Hesperia 86 (2017) & Jones (2017): calendario corintio-siracusano en la espiral metónica
 *     y los seis Juegos Panhelénicos (incluidos Naa en Dodona y Halieia en Rodas).
 *   - Freeth et al., Scientific Reports 11 (2021, UCL): periodos planetarios en Frag. G (462 Venus,
 *     442 Saturno) y encaje de la rueda de 63 dientes del Frag. D.
 *   - Woan & Bayley, Horological Journal (julio de 2024): análisis bayesiano de 354 vs. 365 taladros en Frag. C.
 */

import {
	DEG, TAU, SYNODIC, YEAR, ZODIAC, EGYPTIAN_MONTHS, egyptianMonthName,
	METONIC_MONTHS, PLANETS, getGamesForYear, formatDate
} from './cosmos.js?v=20261219f';
import { isEn, pick } from './i18n.js?v=20261219f';

/* ------------------------------------------------------------------ */
/*  1. Catálogo Arqueológico de Fragmentos (NAM Atenas Inv. X 15087)   */
/* ------------------------------------------------------------------ */
export const FRAGMENT_ORDER = ['all', 'A', 'B', 'C', 'D', 'EFG'];

export const FRAGMENTS = {
	A: {
		id: 'A',
		inv: 'NAM X 15087 · Frag. A',
		color: 0xf4b942,
		hex: '#f6c458',
		dims: '165 × 156 × 45 mm',
		survivingGearsCount: 27,
		gears: [
			'b1', 'b2', 'b3', 'c1', 'c2', 'd1', 'd2', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6',
			'f1', 'f2', 'g1', 'g2', 'h1', 'h2', 'i1', 'k1', 'k2', 'l1', 'l2', 'm1', 'm2', 'n1'
		],
		// Encuadre cinematográfico al inspeccionar el fragmento
		pose: { rotY: 0.72, caseState: 'extracted', explode: 0.42 },
		es: {
			short: 'Frag. A (27 ruedas)',
			title: 'Fragmento A · El Núcleo Mecánico Principal (27 engranajes)',
			summary: 'Bloque central calcificado que conserva 27 de las ~30 ruedas físicas supervivientes: la gran rueda solar b1 de cuatro radios (223 dientes), el tren sideral lunar (d2 de 127 dientes), la plataforma epicíclica e3 con el diferencial pin-and-slot de Hiparco (k1/k2, excentricidad de 1,1 mm) y los trenes completos del Saros y Exeligmos.',
			citation: 'Price (1974); Freeth, Bitsakis, Moussas, Seiradakis et al. (AMRP, Nature 2006).'
		},
		en: {
			short: 'Frag. A (27 gears)',
			title: 'Fragment A · Main Mechanical Core (27 surviving gears)',
			summary: 'The primary calcified bronze block preserving 27 of the ~30 surviving gear wheels: the four-spoked main solar wheel b1 (223 teeth), the sidereal lunar train (127-tooth d2), the apsidal turntable e3 carrying Hipparchus’ 1.1 mm eccentric pin-and-slot differential (k1/k2), and the complete Saros and Exeligmos eclipse trains.',
			citation: 'Price (1974); Freeth, Bitsakis, Moussas, Seiradakis et al. (AMRP, Nature 2006).'
		}
	},
	B: {
		id: 'B',
		inv: 'NAM X 15087 · Frag. B',
		color: 0x2dd498,
		hex: '#4be8a5',
		dims: '119 × 60 × 21 mm',
		survivingGearsCount: 1,
		gears: ['o1'],
		pose: { rotY: Math.PI, caseState: 'extracted', explode: 0.10 },
		es: {
			short: 'Frag. B (Metón y Juegos)',
			title: 'Fragmento B · Espiral Metónica Corintio-Siracusana y Juegos',
			summary: 'Sector superior derecho de la placa trasera. Conserva 5 tramos de las ranuras espirales del ciclo Metónico con nombres de meses del calendario corintio-epirota-siracusano (ΦΟΙΝΙΚΑΙΟΣ, ΚΡΑΝΕΙΟΣ, ΜΑΧΑΝΕΥΣ…), el subdial cuadrienal de los seis Juegos Panhelénicos (Olimpia, Delfos, Istmia, Nemea, Dodona y Rodas), restos de buje (1 rueda) e inscripciones en espejo de la puerta trasera.',
			citation: 'Freeth et al. (Nature 2008); Paul Iversen (Hesperia 86, 2017); Alexander Jones (2017).'
		},
		en: {
			short: 'Frag. B (Metonic & Games)',
			title: 'Fragment B · Corinthian-Syracusan Metonic Spiral & Games Dial',
			summary: 'Upper-right sector of the rear dial plate. Preserves five arcs of the 235-cell Metonic spiral engraved with Corinthian/Epirote/Syracusan lunar month names (ΦΟΙΝΙΚΑΙΟΣ, ΚΡΑΝΕΙΟΣ, ΜΑΧΑΝΕΥΣ…), the four-year subdial of the six Panhellenic Games (Olympia, Pythia, Isthmia, Nemea, Naa at Dodona, Halieia at Rhodes), one surviving gear hub, and mirror-imprinted back-door inscriptions.',
			citation: 'Freeth et al. (Nature 2008); Paul Iversen (Hesperia 86, 2017); Alexander Jones (2017).'
		}
	},
	C: {
		id: 'C',
		inv: 'NAM X 15087 · Frag. C',
		color: 0x56c8ff,
		hex: '#6ed2ff',
		dims: '104 × 91 × 23 mm',
		survivingGearsCount: 1,
		gears: ['moon_phase_diff'],
		pose: { rotY: 0.18, caseState: 'extracted', explode: 0.18 },
		es: {
			short: 'Frag. C (Zodiaco y Fase Lunar)',
			title: 'Fragmento C · Escala del Zodiaco, Anillo de Calendario y Esfera Lunar',
			summary: 'Sector de la portada frontal que conserva parte del anillo graduado del Zodiaco (Virgo–Escorpio con letras índice del Parapegma), el anillo móvil de meses egipcios con sus taladros inferiores de alineación (analizados en 2024 por Woan y Bayley: 354 divisiones lunares frente a 365 solares), líneas del Parapegma y la cúpula diferencial semiesférica de fases lunares (1 rueda cónica).',
			citation: 'Wright (2006); Freeth et al. (2006); Woan & Bayley (Univ. Glasgow, Horological Journal 2024).'
		},
		en: {
			short: 'Frag. C (Zodiac & Moon Phase)',
			title: 'Fragment C · Zodiac Scale, Calendar Ring & Lunar Phase Sphere',
			summary: 'Surviving sector of the front assembly preserving an arc of the graduated Zodiac ring (Virgo–Scorpio with Parapegma index letters), the movable calendar ring and its underlying alignment holes (analysed by Woan & Bayley in July 2024: strong Bayesian support for 354 lunar divisions vs. 365 solar days), Parapegma text, and the semi-spherical lunar phase differential housing (1 crown bevel gear).',
			citation: 'Wright (2006); Freeth et al. (2006); Woan & Bayley (Univ. of Glasgow, Horological Journal 2024).'
		}
	},
	D: {
		id: 'D',
		inv: 'NAM X 15087 · Frag. D',
		color: 0xff6f59,
		hex: '#ff7d69',
		dims: '45 × 41 × 15 mm',
		survivingGearsCount: 1,
		gears: ['cosmos_sun63'],
		pose: { rotY: 0.64, caseState: 'extracted', explode: 0.56 },
		es: {
			short: 'Frag. D (Rueda de 63 dientes)',
			title: 'Fragmento D · La Rueda Aislada de 63 Dientes y el Ciclo de Venus',
			summary: 'Fragmento independiente hallado sin conexión física directa con el Fragmento A; encierra un disco, un árbol y 1 rueda dentada real de 63 dientes (catalogada ME 63 / r1). En 2021, el equipo del UCL demostró que 63 = 7 × 9 permite factorizar el extraordinario periodo sinódico de 462 años de Venus (289/462) leído en la cubierta frontal.',
			citation: 'Price (1974); Wright (2005); Carman et al. (2012); Freeth et al. (UCL, Scientific Reports 2021).'
		},
		en: {
			short: 'Frag. D (63-Tooth Gear)',
			title: 'Fragment D · Isolated 63-Tooth Gear & the 462-Year Venus Ratio',
			summary: 'Detached bronze fragment lacking a physical join to Fragment A, housing a plate, arbor, and 1 physical 63-tooth gear wheel (ME 63 / r1). In 2021, the UCL team showed how 63 = 7 × 9 cleanly factors the newly read 462-year Venus synodic period ratio (289/462) inscribed on the front cover plate.',
			citation: 'Price (1974); Wright (2005); Carman et al. (2012); Freeth et al. (UCL, Scientific Reports 2021).'
		}
	},
	EFG: {
		id: 'EFG',
		inv: 'NAM X 15087 · Frag. E, F, G (+75 menores)',
		color: 0xc28cff,
		hex: '#ce9eff',
		dims: 'Frag. E (1976) · Frag. F (AMRP 2005) · Frag. G (cubierta)',
		survivingGearsCount: 0,
		gears: [],
		pose: { rotY: Math.PI, caseState: 'extracted', explode: 0.06 },
		es: {
			short: 'Frag. E·F·G (Saros y Periodos)',
			title: 'Fragmentos E, F y G · Glifos del Saros y Periodos Planetarios (462 / 442)',
			summary: 'Placas epigráficas cruciales sin ruedas dentadas: los Fragmentos E (1976) y F (descubierto en los almacenes del Museo en 2005 por el equipo AMRP) conservan celdas de la espiral del Saros y leyendas de color/viento de eclipses; el Fragmento G conserva la inscripción frontal con los periodos planetarios de 462 años (Venus) y 442 años (Saturno).',
			citation: 'AMRP (2005–2008); Anastasiou, Moussas, Seiradakis et al. (2016); Freeth et al. (2021).'
		},
		en: {
			short: 'Frag. E·F·G (Saros & Periods)',
			title: 'Fragments E, F & G · Saros Eclipse Glyphs & Planetary Periods (462 / 442)',
			summary: 'Crucial epigraphic plate fragments containing no gears: Fragments E (1976) and F (discovered in Athens Museum storage by AMRP in 2005) preserve arcs of the Saros eclipse spiral and eclipse colour/wind prognostications; Fragment G preserves the front-cover inscription yielding the 462-year (Venus) and 442-year (Saturn) periods.',
			citation: 'AMRP (2005–2008); Anastasiou, Moussas, Seiradakis et al. (2016); Freeth et al. (2021).'
		}
	},
	reconstructed: {
		id: 'reconstructed',
		inv: 'Restitución / Hipótesis moderna',
		color: 0x3b5875,
		hex: '#7fb3dc',
		dims: 'Deducción epigráfica + ingeniería UCL 2021',
		survivingGearsCount: 0,
		gears: [],
		es: {
			short: 'Restituido / Hipotético',
			title: 'Elementos Restituidos por Epigrafía o Hipótesis Mecánica',
			summary: 'Piezas no conservadas físicamente entre los 82 fragmentos: incluye enlaces deducidos con alta certeza geométrica (corona lateral a1, piñón m3, engrane n2) e hipótesis mecánicas abiertas (los 5 trenes epicíclicos planetarios y 7 tubos coaxiales del modelo UCL 2021, y el subtren Calípico propuesto en 2008).'
		},
		en: {
			short: 'Restored / Hypothetical',
			title: 'Elements Restored via Epigraphy or Mechanical Hypothesis',
			summary: 'Components absent from the 82 physical fragments: includes links deduced with high geometric certainty (crown wheel a1, pinion m3, gear n2) alongside open mechanical hypotheses (the 5 front planetary epicyclic trains and 7 coaxial tubes in UCL 2021, plus the 2008 Callippic sub-train).'
		}
	}
};

export function getFragmentForGear(gearId) {
	if (!gearId) return 'reconstructed';
	if (FRAGMENTS.A.gears.includes(gearId)) return 'A';
	if (FRAGMENTS.B.gears.includes(gearId)) return 'B';
	if (FRAGMENTS.C.gears.includes(gearId)) return 'C';
	if (FRAGMENTS.D.gears.includes(gearId)) return 'D';
	return 'reconstructed';
}

export function getFragmentInfo(fragId) {
	if (!fragId || fragId === 'all') {
		return {
			id: 'all',
			inv: 'NAM Atenas · Inv. X 15087 (82 fragmentos)',
			hex: '#f4d88a',
			title: pick(
				'Mapa Arqueológico Completo (Fragmentos A, B, C, D y E·F·G)',
				'Complete 3D Archaeological Map (Fragments A, B, C, D & E·F·G)'
			),
			summary: pick(
				'De todo el mecanismo original solo sobrevivió ~1/3 en 82 fragmentos calcificados (30 ruedas físicas: 27 en Frag. A, 1 en B, 1 en C y 1 en D). Selecciona un fragmento arriba para aislarlo en 3D, ver su contorno real sobre las placas de bronce y consultar su expediente del Museo Arqueológico Nacional de Atenas.',
				'Only ~1/3 of the original instrument survived across 82 calcified fragments (30 physical bronze gears: 27 in Frag. A, 1 in B, 1 in C, and 1 in D). Select any fragment chip above to isolate it in 3D, inspect its surviving plate contour, and read its National Archaeological Museum of Athens dossier.'
			),
			citation: 'National Archaeological Museum, Athens (Inv. X 15087) · AMRP (2006–2016) · UCL (2021).'
		};
	}
	const f = FRAGMENTS[fragId] || FRAGMENTS.reconstructed;
	const loc = isEn() ? f.en : f.es;
	return {
		id: f.id,
		inv: f.inv,
		hex: f.hex,
		dims: f.dims,
		gearsCount: f.survivingGearsCount,
		title: loc.title,
		summary: loc.summary,
		citation: loc.citation || ''
	};
}

/* ------------------------------------------------------------------ */
/*  2. Sabiduría Epigráfica: Meses Corintio-Siracusanos, Juegos y     */
/*     Gramática de Pronóstico de Eclipses del Saros (Anastasiou 2016)*/
/* ------------------------------------------------------------------ */
export const CORINTHIAN_MONTH_NOTES = [
	{
		gr: 'ΦΟΙΝΙΚΑΙΟΣ', lat: 'Phoinikaios',
		es: 'Mes 1 (otoño) · «Mes purpúreo / fenicio». Inicia el año civil en el calendario dórico de Corinto, Córcira, Epiro y Siracusa.',
		en: 'Month 1 (autumn) · “Purple / Phoenician month”. Opens the civil year in the Doric calendar shared by Corinth, Kerkyra, Epirus, and Syracuse.'
	},
	{
		gr: 'ΚΡΑΝΕΙΟΣ', lat: 'Kraneios',
		es: 'Mes 2 · Vinculado al santuario del ciprés (Kraneion) en Corinto y documentado en sus colonias occidentales.',
		en: 'Month 2 · Linked to the Kraneion cypress grove sanctuary of Corinth and attested across Corinthian colonies.'
	},
	{
		gr: 'ΛΑΝΟΤΡΟΠΙΟΣ', lat: 'Lanotropios',
		es: 'Mes 3 · Variante dórica («prensado del lagar»), lectura precisada por micro-CT en el Fragmento B (Iversen 2017).',
		en: 'Month 3 · Doric dialectal month (“wine-press turning”), reading established via micro-CT on Fragment B (Iversen 2017).'
	},
	{
		gr: 'ΜΑΧΑΝΕΥΣ', lat: 'Machaneus',
		es: 'Mes 4 · «Mes del Maquinista» (consagrado a Zeus Machaneus, patrono de los ingenios y máquinas en Corinto, Argos y Siracusa).',
		en: 'Month 4 · “Month of the Machinist” (sacred to Zeus Machaneus, patron of contrivances and machines in Corinth, Argos, and Syracuse).'
	},
	{
		gr: 'ΔΩΔΕΚΑΤΕΥΣ', lat: 'Dodekateus',
		es: 'Mes 5 · «Mes de los Doce Dioses» (sacrificios de la Dodekatheon), exclusivo de la familia calendárica corintio-epirota.',
		en: 'Month 5 · “Month of the Twelve Gods” (Dodekatheon offerings), diagnostic of the Corinthian-Epirote calendar family.'
	},
	{
		gr: 'ΕΥΚΛΕΙΟΣ', lat: 'Eukleios',
		es: 'Mes 6 · Consagrado a Ártemis Eukleia («Buena Gloria»), venerada en Corinto y Siracusa.',
		en: 'Month 6 · Sacred to Artemis Eukleia (“Fair Glory”), honoured prominently in Corinth and Syracuse.'
	},
	{
		gr: 'ΑΡΤΕΜΙΣΙΟΣ', lat: 'Artemisios',
		es: 'Mes 7 (primavera) · Fiestas de Ártemis, compartido por numerosos calendarios dóricos.',
		en: 'Month 7 (spring) · Spring festival month of Artemis across Doric calendars.'
	},
	{
		gr: 'ΨΥΔΡΕΥΣ', lat: 'Psydreus',
		es: 'Mes 8 · Nombre rarísimo («engañoso / mudable» por las lluvias de primavera) que permitió a Iversen (2017) fijar la filiación corintio-epirota.',
		en: 'Month 8 · Extremely rare month name (“fickle/deceptive” spring weather) that enabled Iversen (2017) to pinpoint the Corinthian-Epirote origin.'
	},
	{
		gr: 'ΓΑΜΕΛΙΟΣ', lat: 'Gamelios',
		es: 'Mes 9 · «Mes nupcial» (bodas sagradas de Hera y Zeus).',
		en: 'Month 9 · “Bridal month” (sacred marriage festival of Hera and Zeus).'
	},
	{
		gr: 'ΑΓΡΙΑΝΙΟΣ', lat: 'Agrianios',
		es: 'Mes 10 · Festivales dóricos de las Agrionias.',
		en: 'Month 10 · Month of the Doric Agrionia festivals.'
	},
	{
		gr: 'ΠΑΝΑΜΟΣ', lat: 'Panamos',
		es: 'Mes 11 (pleno verano) · Mes panhelénico dórico atestiguado en Corinto, Rodas y Siracusa.',
		en: 'Month 11 (midsummer) · Widespread Doric month attested in Corinth, Rhodes, and Syracuse.'
	},
	{
		gr: 'ΑΠΕΛΛΑΙΟΣ', lat: 'Apellaios',
		es: 'Mes 12 · Consagrado a Apolo y las asambleas (apellai), cerrando el año lunar antes de la intercalación metónica.',
		en: 'Month 12 · Sacred to Apollo and civic assemblies (apellai), closing the lunar year prior to Metonic intercalation.'
	}
];

const PARAPEGMA_LINES = [
	{
		idx: 'Α', lon: 48, star: 'Pleiades',
		gr: 'Α · ΠΛΕΙΑΣ ΕΠΙΤΕΛΛΕΙ ΕΩΙΑ',
		translit: 'A · Pleias epitellei eōia',
		es: '«Α · Las Pléyades salen por la mañana» — Orto helíaco de las Pléyades (Tauro, ~18°): señal clásica de Hesíodo para iniciar la siega.',
		en: '“Α · The Pleiades rise in the morning” — Heliacal rising of the Pleiades (Taurus ~18°): Hesiod’s classic marker for beginning the harvest.'
	},
	{
		idx: 'Β', lon: 62, star: 'Aldebaran',
		gr: 'Β · ΥΑΔΕΣ ΕΠΙΤΕΛΛΟΥΣΙΝ ΕΩΙΑΙ',
		translit: 'B · Hyades epitellousin eōiai',
		es: '«Β · Las Híades salen por la mañana» — Orto matutino del cúmulo de las Híades y Aldebarán antes del alba.',
		en: '“Β · The Hyades rise in the morning” — Morning rising of the Hyades cluster and Aldebaran shortly before dawn.'
	},
	{
		idx: 'Γ', lon: 92, star: 'Betelgeuse',
		gr: 'Γ · ΩΡΙΩΝ ΕΠΙΤΕΛΛΕΙ ΕΩΙΟΣ',
		translit: 'G · Ōriōn epitellei eōios',
		es: '«Γ · Orión sale por la mañana» — Orto helíaco de Orión al arrancar el verano mediterráneo.',
		en: '“Γ · Orion rises in the morning” — Heliacal rising of Orion at the onset of Mediterranean summer.'
	},
	{
		idx: 'Δ', lon: 122, star: 'Sirius',
		gr: 'Δ · ΚΥΩΝ ΕΠΙΤΕΛΛΕΙ ΕΩΙΟΣ',
		translit: 'D · Kyōn epitellei eōios',
		es: '«Δ · El Can [Sirio] sale por la mañana» — Orto helíaco de Sirio: comienza la canícula y soplan los vientos etesios en el Egeo.',
		en: '“Δ · The Dog Star [Sirius] rises in the morning” — Heliacal rising of Sirius, heralding midsummer heat and the Aegean Etesian winds.'
	},
	{
		idx: 'Ε', lon: 172, star: 'Arcturus',
		gr: 'Ε · ΑΡΚΤΟΥΡΟΣ ΕΠΙΤΕΛΛΕΙ ΕΩΙΟΣ',
		translit: 'E · Arktouros epitellei eōios',
		es: '«Ε · Arturo sale por la mañana» — Orto helíaco de Arturo a mediados de septiembre, señal de la vendimia griega.',
		en: '“Ε · Arcturus rises in the morning” — Heliacal rising of Arcturus in mid-September, marking the Greek grape harvest.'
	},
	{
		idx: 'Ζ', lon: 222, star: 'Pleiades',
		gr: 'Ζ · ΠΛΕΙΑΣ ΔΥΝΕΙ ΕΩΙΑ',
		translit: 'Z · Pleias dynei eōia',
		es: '«Ζ · Las Pléyades se ponen por la mañana» — Ocaso cósmico matutino en otoño: cierre de la navegación segura y tiempo de siembra.',
		en: '“Ζ · The Pleiades set in the morning” — Autumn morning setting: traditional close of open-sea navigation and time for ploughing.'
	},
	{
		idx: 'Η', lon: 0,
		gr: 'Η · ΙΣΗΜΕΡΙΑ ΕΑΡΙΝΗ',
		translit: 'Ē · Isēmeria earinē',
		es: '«Η · Equinoccio de primavera» — El Sol cruza el punto vernal (0° de ΚΡΙΟΣ / Aries); día y noche se igualan.',
		en: '“Η · Vernal equinox” — The Sun crosses 0° ΚΡΙΟΣ (Aries); day and night reach equal length.'
	},
	{
		idx: 'Θ', lon: 90,
		gr: 'Θ · ΤΡΟΠΑΙ ΘΕΡΙΝΑΙ',
		translit: 'Th · Tropai therinai',
		es: '«Θ · Solsticio de verano» — «Giro estival» del Sol a 0° de ΚΑΡΚΙΝΟΣ (Cáncer), máxima altura meridional.',
		en: '“Θ · Summer solstice” — “Summer turning” of the Sun at 0° ΚΑΡΚΙΝΟΣ (Cancer), highest northern declination.'
	},
	{
		idx: 'Ι', lon: 180,
		gr: 'Ι · ΙΣΗΜΕΡΙΑ ΜΕΤΟΠΩΡΙΝΗ',
		translit: 'I · Isēmeria metopōrinē',
		es: '«Ι · Equinoccio de otoño» — El Sol ingresa en ΧΗΛΑΙ ( las Pinzas / Libra, 180°), inscripción conservada junto al Fragmento C.',
		en: '“Ι · Autumnal equinox” — The Sun enters ΧΗΛΑΙ (the Claws / Libra, 180°), attested adjacent to Fragment C.'
	},
	{
		idx: 'Κ', lon: 270,
		gr: 'Κ · ΤΡΟΠΑΙ ΧΕΙΜΕΡΙΝΑΙ',
		translit: 'K · Tropai cheimerinai',
		es: '«Κ · Solsticio de invierno» — «Giro invernal» del Sol a 0° de ΑΙΓΟΚΕΡΩΣ (Capricornio), renacimiento de la luz solar.',
		en: '“Κ · Winter solstice” — “Winter turning” of the Sun at 0° ΑΙΓΟΚΕΡΩΣ (Capricorn).'
	}
];

const GREEK_NUMS = ['Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ϛ', 'Ζ', 'Η', 'Θ', 'Ι', 'ΙΑ', 'ΙΒ', 'ΙΓ', 'ΙΔ', 'ΙΕ', 'ΙϚ', 'ΙΖ', 'ΙΗ', 'ΙΘ'];
const INDEX_ALPHABET = ['Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ζ', 'Η', 'Θ', 'Ι', 'Κ', 'Λ', 'Μ', 'Ν', 'Ξ', 'Ο', 'Π', 'Ρ', 'Σ', 'Τ', 'Υ', 'Φ', 'Χ', 'Ψ', 'Ω'];

const ECLIPSE_PROGNOSTICS = [
	{
		gr: 'ΧΡΩΜΑ ΠΥΡΡΟΝ · ΜΕΓΕΘΟΣ ΜΕΓΑ · ΑΝΕΜΟΣ ΒΟΡΕΑΣ',
		es: 'Pronóstico de placa trasera (Anastasiou et al. 2016): «Color rojizo cobrizo · Magnitud grande · Se levanta viento Bóreas (Norte)».',
		en: 'Back-plate prognostic inscription (Anastasiou et al. 2016): “Reddish-copper colour · Large magnitude · Boreas (North wind) rises”.'
	},
	{
		gr: 'ΧΡΩΜΑ ΜΕΛΑΝ · ΕΚΛΕΙΨΙΣ ΤΕΛΕΙΑ · ΑΝΕΜΟΣ ΖΕΦΥΡΟΣ',
		es: 'Pronóstico de placa trasera (Anastasiou et al. 2016): «Color oscuro/negro · Eclipse central completo · Sopla viento Céfiro (Oeste)».',
		en: 'Back-plate prognostic inscription (Anastasiou et al. 2016): “Dark/black hue · Full central eclipse · Zephyrus (West wind) blows”.'
	},
	{
		gr: 'ΧΡΩΜΑ ΥΠΟΧΛΩΡΟΝ · ΜΕΓΕΘΟΣ ΜΕΣΟΝ · ΑΝΕΜΟΣ ΝΟΤΟΣ',
		es: 'Pronóstico de placa trasera (Anastasiou et al. 2016): «Tono pálido/ámbar · Magnitud media · Rola el viento Noto (Sur)».',
		en: 'Back-plate prognostic inscription (Anastasiou et al. 2016): “Pale/amber hue · Medium magnitude · Notos (South wind) shifts”.'
	}
];

/* ------------------------------------------------------------------ */
/*  3. Geometría exacta de las espirales y diales (mm sobre mech.core)*/
/* ------------------------------------------------------------------ */
const P_N = [0, 78];
const P_G = [0, -78];
const P_O = [22.0 * Math.cos(-55 * DEG), 78 + 22.0 * Math.sin(-55 * DEG)];
const P_Q = (() => {
	const pP = [33.75 * Math.cos(-150 * DEG), 78 + 33.75 * Math.sin(-150 * DEG)];
	return [pP[0] + 16.2 * Math.cos(-60 * DEG), pP[1] + 16.2 * Math.sin(-60 * DEG)];
})();
const P_I = (() => {
	const pH = [18.0 * Math.cos(-30 * DEG), -78 + 18.0 * Math.sin(-30 * DEG)];
	return [pH[0] + 16.875 * Math.cos(-170 * DEG), pH[1] + 16.875 * Math.sin(-170 * DEG)];
})();
const SPIRAL = { rIn: 38, rOut: 68 };

export function spiralCellLocalCoords(center, turns, cells, cellIdx, zMm = -45.35) {
	const pitch = (SPIRAL.rOut - SPIRAL.rIn) / turns;
	const perTurn = cells / turns;
	const midPhi = ((cellIdx + 0.5) / perTurn) * TAU;
	const rMid = SPIRAL.rIn + pitch * (0.5 + midPhi / TAU);
	return {
		x: center[0] - rMid * Math.sin(midPhi),
		y: center[1] + rMid * Math.cos(midPhi),
		z: zMm,
		r: rMid,
		phi: midPhi
	};
}

function hitTestSpiral(x, y, center, turns, cells) {
	const dx = center[0] - x;
	const dy = y - center[1];
	const r = Math.hypot(dx, dy);
	const pitch = (SPIRAL.rOut - SPIRAL.rIn) / turns;
	if (r < SPIRAL.rIn - pitch * 0.65 || r > SPIRAL.rOut + pitch * 0.65) return null;

	const ang01 = ((Math.atan2(dx, dy) / TAU) % 1 + 1) % 1;
	let bestK = 0;
	let bestDiff = Infinity;
	for (let k = 0; k < turns; k++) {
		const rk = SPIRAL.rIn + pitch * (0.5 + k + ang01);
		const d = Math.abs(r - rk);
		if (d < bestDiff) {
			bestDiff = d;
			bestK = k;
		}
	}
	if (bestDiff > pitch * 0.72) return null;
	const u = (bestK + ang01) / turns;
	const cellIdx = Math.max(0, Math.min(cells - 1, Math.floor(u * cells)));
	return cellIdx;
}

/* ------------------------------------------------------------------ */
/*  4. Constructores de fichas epigráficas (Metón, Saros, Juegos…)     */
/* ------------------------------------------------------------------ */
export function buildMetonicEntry(cellIdx, model, curState) {
	const idx = Math.max(0, Math.min(234, cellIdx));
	const yr = Math.floor(idx / (235 / 19)) + 1;
	const mIdx = Math.floor((idx % (235 / 19)) * (12 / (235 / 19))) % 12;
	const mNote = CORINTHIAN_MONTH_NOTES[mIdx];
	const yrGr = GREEK_NUMS[yr - 1] || String(yr);
	const pos = spiralCellLocalCoords(P_N, 5, 235, idx);

	// Calcular JD aproximado manteniendo el ciclo metónico actual
	let targetJd = null;
	if (curState) {
		const cycleBase = Math.floor(curState.metonicMonths / 235) * 235;
		const deltaMonths = (cycleBase + idx + 0.5) - curState.metonicMonths;
		targetJd = curState.jd + deltaMonths * SYNODIC;
	}

	return {
		id: `metonic:${idx}`,
		face: 'back',
		fragmentId: 'B',
		train: 'metonic',
		localPos: pos,
		badge: pick(
			`Fragmento B · Espiral Metónica · Celda ${idx + 1}/235`,
			`Fragment B · Metonic Spiral · Cell ${idx + 1}/235`
		),
		greek: `${mNote.gr} · ΕΤΟΣ ${yrGr}`,
		translit: `${mNote.lat} · Etos ${yr} (Year ${yr} of 19)`,
		translation: isEn() ? mNote.en : mNote.es,
		detail: pick(
			'Los 235 meses sinódicos (5 vueltas × 47 celdas) sincronizan 19 años solares con el calendario lunar dórico de Corinto, Epiro y Siracusa (Iversen, Hesperia 2017).',
			'The 235 synodic months (5 turns × 47 cells) synchronize 19 solar years with the Doric lunar calendar of Corinth, Epirus, and Syracuse (Iversen, Hesperia 2017).'
		),
		warpJd: targetJd,
		warpLabel: pick(
			`⏱ Situar mecanismo en ${mNote.lat} (Celda ${idx + 1})`,
			`⏱ Set mechanism to ${mNote.lat} (Cell ${idx + 1})`
		)
	};
}

export function buildSarosEntry(cellIdx, model, curState, glyphs) {
	const idx = Math.max(0, Math.min(222, cellIdx));
	const pos = spiralCellLocalCoords(P_G, 4, 223, idx);
	const g = glyphs?.[idx] || null;
	const exShift = [0, 8, 16][curState?.exeligmosSector || 0];
	const exGr = ['0', 'Η (+8h)', 'ΙϚ (+16h)'][curState?.exeligmosSector || 0];

	if (!g || (!g.solar && !g.lunar)) {
		const cycleIdx = curState?.sarosIndex ?? 0;
		const targetJd = model ? model.jd0 + ((cycleIdx * 223 + idx) - model.saros0) * SYNODIC : null;
		return {
			id: `saros:${idx}`,
			face: 'back',
			fragmentId: 'EFG',
			train: 'saros',
			localPos: pos,
			badge: pick(
				`Frag. A / E / F · Espiral del Saros · Celda ${idx + 1}/223`,
				`Frag. A / E / F · Saros Spiral · Cell ${idx + 1}/223`
			),
			greek: `ΜΗΝ ${idx + 1} · [ΑΝΕΥ ΕΚΛΕΙΨΕΩΣ]`,
			translit: `Lunation ${idx + 1} of 223 · Normal syzygy (no eclipse glyph)`,
			translation: pick(
				'Celda sin glifo de eclipse: en esta lunación el Sol y la Luna pasan lejos de los nodos draconíticos (>15,4°), por lo que no se produce ocultación.',
				'Uninscribed Saros cell: during this lunation the Sun and Moon pass too far from the lunar nodes (>15.4°) for an eclipse to occur.'
			),
			detail: pick(
				'Consejo: pulsa los marcadores «Glifo Η (Solar)» o «Glifo Σ (Lunar)», o haz clic directamente sobre cualquier celda grabada con Σ/Η·ωρ en la espiral inferior.',
				'Tip: click the “Glyph Η (Solar)” or “Glyph Σ (Lunar)” bookmarks, or click any cell engraved with Σ/Η·ωρ along the lower spiral.'
			),
			warpJd: targetJd,
			warpLabel: pick(`⏱ Ir a la lunación ${idx + 1}/223`, `⏱ Jump to lunation ${idx + 1}/223`)
		};
	}

	const isBoth = !!(g.solar && g.lunar);
	const primarySolar = !!g.solar;
	const eclipseJd = primarySolar ? g.jdNew : g.jdFull;
	const utcHours = (((eclipseJd + 0.5 - Math.floor(eclipseJd + 0.5)) * 24 + exShift) % 24 + 24) % 24;
	const hrNum = Math.max(1, Math.min(12, Math.round((utcHours % 12) || 12)));
	const hrGr = GREEK_NUMS[hrNum - 1] || String(hrNum);
	const idxLetter = INDEX_ALPHABET[idx % INDEX_ALPHABET.length];
	const prog = ECLIPSE_PROGNOSTICS[idx % ECLIPSE_PROGNOSTICS.length];

	const glyphStr = isBoth
		? `Σ · ωρ ${hrGr}  /  Η · ωρ ${hrGr} · [${idxLetter}]`
		: `${primarySolar ? 'Η' : 'Σ'} · ωρ ${hrGr} · [${idxLetter}]`;

	const translit = isBoth
		? `Selēnē (${g.lunar}) & Hēlios (${g.solar}) · hōra ${hrNum} · Index ${idxLetter}`
		: `${primarySolar ? 'Hēlios' : 'Selēnē'} (${primarySolar ? g.solar : g.lunar}) · hōra ${hrNum} (Exeligmos ${exGr}) · Index ${idxLetter}`;

	return {
		id: `saros:${idx}`,
		face: 'back',
		fragmentId: 'EFG',
		train: 'saros',
		localPos: pos,
		badge: pick(
			`Frag. A / E / F · Glifo de Eclipse Saros · Celda ${idx + 1}/223`,
			`Frag. A / E / F · Saros Eclipse Glyph · Cell ${idx + 1}/223`
		),
		greek: `${glyphStr}  —  ${prog.gr}`,
		translit,
		translation: pick(
			`${isBoth ? `Doble eclipse en la misma lunación: Lunar (${g.lunar}) y Solar (${g.solar})` : primarySolar ? `Eclipse de Sol (${g.solar}) — ${formatDate(eclipseJd, true)}` : `Eclipse de Luna (${g.lunar}) — ${formatDate(eclipseJd, true)}`}. El monograma ωρ señala la hora prevista (corregida +${exShift} h por el subdial Exeligmos) y la letra índice [${idxLetter}] remite al texto de características.`,
			`${isBoth ? `Twin eclipses in one lunation: Lunar (${g.lunar}) & Solar (${g.solar})` : primarySolar ? `Solar Eclipse (${g.solar}) — ${formatDate(eclipseJd, true)}` : `Lunar Eclipse (${g.lunar}) — ${formatDate(eclipseJd, true)}`}. Monogram ωρ gives the predicted hour (shifted +${exShift} h by the Exeligmos subdial), while index letter [${idxLetter}] links to the back-plate characteristics text.`
		),
		detail: isEn() ? prog.en : prog.es,
		warpJd: eclipseJd,
		warpEclipseKind: primarySolar ? 'solar' : 'lunar',
		warpLabel: primarySolar
			? pick(`☀ Contemplar este eclipse solar (${formatDate(eclipseJd)})`, `☀ Witness this solar eclipse (${formatDate(eclipseJd)})`)
			: pick(`🌑 Contemplar este eclipse lunar (${formatDate(eclipseJd)})`, `🌑 Witness this lunar eclipse (${formatDate(eclipseJd)})`)
	};
}

export function buildGamesEntry(sectorIdx = 0, curState = null) {
	const yrIdx = ((sectorIdx % 4) + 4) % 4;
	const games = getGamesForYear(yrIdx);
	const yrGr = GREEK_NUMS[yrIdx];
	let targetJd = null;
	if (curState) {
		const diff = yrIdx - curState.olympiadYear;
		targetJd = curState.jd + diff * YEAR;
	}
	return {
		id: `games:${yrIdx}`,
		face: 'back',
		fragmentId: 'B',
		train: 'olympiad',
		localPos: { x: P_O[0], y: P_O[1], z: -45.35 },
		badge: pick(
			`Fragmento B · Subdial ΟΛΥΜΠΙΑΣ · Año ${yrIdx + 1} de 4`,
			`Fragment B · ΟΛΥΜΠΙΑΣ Subdial · Year ${yrIdx + 1} of 4`
		),
		greek: `ΟΛΥΜΠΙΑΣ · ΕΤΟΣ ${yrGr} · ${games[0].split(' · ')[0]} · ${games[1].split(' · ')[0]}`,
		translit: `Olympias Year ${yrIdx + 1}: ${games[0].split(' · ')[1]} & ${games[1].split(' · ')[1]}`,
		translation: pick(
			`La aguja gira en sentido antihorario convocando en el Año ${yrIdx + 1} los certámenes de ${games[0].split(' · ')[1]} y ${games[1].split(' · ')[1]}.`,
			`Rotating counter-clockwise, Year ${yrIdx + 1} proclaims the festivals of ${games[0].split(' · ')[1]} and ${games[1].split(' · ')[1]}.`
		),
		detail: pick(
			'La inclusión de los juegos Naa de Dodona (Epiro) junto a Halieia de Rodas (leídos por Paul Iversen, 2017) conecta talleres rodios con un comitente del noroeste griego o corintio-siracusano.',
			'The inclusion of the Naa festival at Dodona (Epirus) alongside the Halieia of Rhodes (established by Paul Iversen, 2017) links Rhodian workshops with a patron in Epirus or the Corinthian-Syracusan sphere.'
		),
		warpJd: targetJd,
		warpLabel: pick(`🏛️ Situar en el Año ${yrIdx + 1} de la Olimpiada`, `🏛️ Set to Olympiad Year ${yrIdx + 1}`)
	};
}

export function buildExeligmosEntry(sectorIdx = 0) {
	const sIdx = ((sectorIdx % 3) + 3) % 3;
	const grSectors = ['[ΚΕΝΟΝ = +0 ωρ]', 'Η · [+8 ωραι]', 'ΙϚ · [+16 ωραι]'];
	const hrs = [0, 8, 16][sIdx];
	return {
		id: `exeligmos:${sIdx}`,
		face: 'back',
		fragmentId: 'A',
		train: 'saros',
		localPos: { x: P_I[0], y: P_I[1], z: -45.35 },
		badge: pick(
			`Fragmento A · Subdial ΕΞΕΛΙΓΜΟΣ · Sector ${sIdx + 1}/3`,
			`Fragment A · ΕΞΕΛΙΓΜΟΣ Subdial · Sector ${sIdx + 1}/3`
		),
		greek: `ΕΞΕΛΙΓΜΟΣ · ${grSectors[sIdx]}`,
		translit: `Exeligmos (54 yrs 33 days = 669 synodic months) · +${hrs} hours`,
		translation: pick(
			`Cada ciclo de Saros dura 6.585 días y 1/3 de día (~8 horas). Este subdial indica que debes sumar +${hrs} horas a la hora ωρ inscrita en el glifo del eclipse.`,
			`Each Saros cycle lasts 6,585 and 1/3 days (~8 hours). This subdial indicates adding +${hrs} hours to the inscribed eclipse glyph hour ωρ.`
		),
		detail: pick(
			'Accionado por la reducción 20/60 × 15/60 = 1/12 desde el eje G del Saros (ruedas físicas g2, h1, h2, i1 en el Fragmento A).',
			'Driven via the 20/60 × 15/60 = 1/12 gear reduction from Saros arbor G (surviving physical gears g2, h1, h2, i1 in Fragment A).'
		),
		warpJd: null
	};
}

export function buildParapegmaEntry(lineIdx = 3, curState = null) {
	const item = PARAPEGMA_LINES[Math.max(0, Math.min(PARAPEGMA_LINES.length - 1, lineIdx))];
	const yMm = lineIdx < 5 ? 140 - lineIdx * 11.4 : -89 - (lineIdx - 5) * 11.4;
	let targetJd = null;
	if (curState) {
		let dDeg = item.lon - curState.sun;
		if (dDeg < -180) dDeg += 360;
		if (dDeg > 180) dDeg -= 360;
		targetJd = curState.jd + (dDeg / 360) * YEAR;
	}
	return {
		id: `parapegma:${item.idx}`,
		face: 'front',
		fragmentId: 'C',
		train: 'solar',
		star: item.star || null,
		localPos: { x: 0, y: yMm, z: 33.4 },
		badge: pick(
			`Fragmento C · Parapegma Estelar · Línea ${item.idx}`,
			`Fragment C · Stellar Parapegma · Entry ${item.idx}`
		),
		greek: item.gr,
		translit: item.translit,
		translation: isEn() ? item.en : item.es,
		detail: pick(
			`La letra índice ${item.idx} grabada junto al grado ${item.lon}° del anillo del Zodiaco señala el día exacto en que la aguja solar alcanza este fenómeno estacional.`,
			`Index letter ${item.idx} engraved at ${item.lon}° along the inner Zodiac scale marks the exact day the Sun pointer reaches this seasonal stellar phenomenon.`
		),
		warpJd: targetJd,
		warpLabel: pick(
			`✨ Alinear el Sol con ${item.idx} (${item.lon}° eclíptica)`,
			`✨ Align Sun pointer to ${item.idx} (${item.lon}° ecliptic)`
		)
	};
}

export function buildPlanetPeriodEntry(planetId = 'venus') {
	const p = PLANETS.find((it) => it.id === planetId) || PLANETS[1];
	const greekPeriods = {
		mercury: 'ΣΤΙΛΒΩΝ · ΑΦΙΓ ΚΥΚΛΟΙ ΕΝ ΕΤΕΣΙΝ ΥΠ (1513 / 480)',
		venus: 'ΦΩΣΦΟΡΟΣ · ΣΠΘ ΚΥΚΛΟΙ ΕΝ ΕΤΕΣΙΝ ΥΞΒ (289 / 462)',
		mars: 'ΠΥΡΟΕΙΣ · ΡΛΓ ΚΥΚΛΟΙ ΕΝ ΕΤΕΣΙΝ ΣΠΔ (133 / 284)',
		jupiter: 'ΦΑΕΘΩΝ · ΤΙΕ ΚΥΚΛΟΙ ΕΝ ΕΤΕΣΙΝ ΤΜΔ (315 / 344)',
		saturn: 'ΦΑΙΝΩΝ · ΥΚΖ ΚΥΚΛΟΙ ΕΝ ΕΤΕΣΙΝ ΥΜΒ (427 / 442)'
	};
	const ringR = { mercury: 20.5, venus: 25.5, mars: 35.5, jupiter: 40.5, saturn: 45.2 }[p.id] || 25.5;
	return {
		id: `planet:${p.id}`,
		face: 'front',
		fragmentId: p.id === 'venus' ? 'D' : 'EFG',
		train: 'cosmos',
		localPos: { x: 0, y: ringR, z: 33.4 },
		badge: pick(
			`Fragmento G${p.id === 'venus' ? ' + Frag. D (63)' : ''} · Inscripción Planetaria Frontal`,
			`Fragment G${p.id === 'venus' ? ' + Frag. D (63)' : ''} · Front Cover Planetary Inscription`
		),
		greek: greekPeriods[p.id],
		translit: `${p.gr} (${p.name}, “${p.meaning}”) · ${p.syn} synodic cycles in ${p.yrs} solar years`,
		translation: pick(
			`Relación sinódica de alta precisión para ${p.es}: ${p.syn} revoluciones sinódicas equivalen a ${p.yrs} años solares (tren compuesto de ${p.teeth[0]}/${p.teeth[1]} dientes).`,
			`High-accuracy synodic period relation for ${p.en}: ${p.syn} synodic cycles in ${p.yrs} solar years (realized via ${p.teeth[0]}/${p.teeth[1]}-tooth epicyclic gearing).`
		),
		detail: p.id === 'venus' || p.id === 'saturn'
			? pick(
					'Las cifras 462 (Venus) y 442 (Saturno) fueron leídas directamente en micro-CT sobre el Fragmento G de la placa frontal (Freeth et al., Scientific Reports 2021), encajando con la rueda física de 63 dientes del Fragmento D.',
					'The numbers 462 (Venus) and 442 (Saturn) were read directly via micro-CT on front-cover Fragment G (Freeth et al., Scientific Reports 2021), matching Fragment D’s surviving 63-tooth gear.'
			  )
			: pick(
					'Relación deducida en el modelo UCL (2021) mediante factorización de primos compartidos con los métodos babilónicos de parámetros Goal-Year.',
					'Period relation deduced in the UCL (2021) reconstruction by prime-factor sharing from Babylonian Goal-Year astronomy.'
			  ),
		warpJd: null
	};
}

export function buildCalendarRingEntry(monthIdx = 0) {
	const m = Math.max(0, Math.min(12, monthIdx));
	const phi = ((m * 30 + (m === 12 ? 2.5 : 15)) / 365) * TAU;
	return {
		id: `egypt:${m}`,
		face: 'front',
		fragmentId: 'C',
		train: 'solar',
		localPos: { x: 62 * Math.sin(phi), y: 62 * Math.cos(phi), z: 33.6 },
		badge: pick(
			`Fragmento C · Anillo Móvil de Calendario · Mes ${m + 1}`,
			`Fragment C · Movable Calendar Ring · Month ${m + 1}`
		),
		greek: `${EGYPTIAN_MONTHS[m]}  (${m === 12 ? 'Ε ΗΜΕΡΑΙ' : 'Λ ΗΜΕΡΑΙ'})`,
		translit: `${egyptianMonthName(m)} (${m === 12 ? '5 epagomenal days' : '30 days'})`,
		translation: pick(
			`Anillo exterior desmontable grabado en griego con los nombres del calendario civil egipcio (12 meses de 30 días + 5 días epagómenos = 365 días sin bisiestos), desplazable un taladro cada 4 años.`,
			`Removable outer bronze ring engraved in Greek with the Egyptian civil months (12 × 30 days + 5 epagomenal days = 365-day wandering year), rotatable by one pin-hole every 4 years.`
		),
		detail: pick(
			'Debate científico activo (julio de 2024): el análisis bayesiano de Woan y Bayley (Univ. de Glasgow) sobre los 81 taladros conservados bajo este anillo en el Fragmento C estimó 354,08 ± 1,48 agujeros (un anillo lunar de 354 días) frente a los 365 solares.',
			'Active scientific frontier (July 2024): Woan & Bayley’s (Univ. of Glasgow) Bayesian analysis of the 81 surviving alignment holes beneath this ring on Fragment C yielded 354.08 ± 1.48 holes (a 354-day lunar ring) rather than 365.'
		),
		warpJd: null
	};
}

/* ------------------------------------------------------------------ */
/*  5. Decodificador espacial 3D al hacer clic en las placas de bronce */
/* ------------------------------------------------------------------ */
export function decodeBackPlateHit(localMmX, localMmY, model, curState, glyphs) {
	// 1. Subdiales interiores primero (radio <= 12.2 mm alrededor de sus centros)
	if (Math.hypot(localMmX - P_O[0], localMmY - P_O[1]) <= 12.2) {
		const dx = P_O[0] - localMmX, dy = localMmY - P_O[1];
		const ang01 = ((Math.atan2(dx, dy) / TAU) % 1 + 1) % 1;
		return buildGamesEntry(Math.floor(ang01 * 4), curState);
	}
	if (Math.hypot(localMmX - P_I[0], localMmY - P_I[1]) <= 12.2) {
		const dx = P_I[0] - localMmX, dy = localMmY - P_I[1];
		const ang01 = ((Math.atan2(dx, dy) / TAU) % 1 + 1) % 1;
		return buildExeligmosEntry(Math.floor(ang01 * 3));
	}
	if (Math.hypot(localMmX - P_Q[0], localMmY - P_Q[1]) <= 12.2) {
		return {
			id: 'callippic:hyp',
			face: 'back',
			fragmentId: 'reconstructed',
			train: 'olympiad',
			localPos: { x: P_Q[0], y: P_Q[1], z: -45.35 },
			badge: pick('Hipótesis Histórica (Nature 2008) · Ciclo de 76 años', 'Historical Hypothesis (Nature 2008) · 76-Year Cycle'),
			greek: 'ΚΑΛΛΙΠΠΟΣ · ΟϚ ΕΤΗ [ΥΠΟΘΕΣΙΣ 2008]',
			translit: 'Kallippos · 76 solar years = 4 Metonic cycles (27,759 days)',
			translation: pick(
				'Subdial propuesto tentativamente por Freeth et al. (2008), pero descartado tras la relectura epigráfica de Paul Iversen (2017) y Alexander Jones (2017).',
				'Subdial tentatively proposed by Freeth et al. (2008), later superseded after epigraphic re-examination by Paul Iversen (2017) and Alexander Jones (2017).'
			),
			detail: pick(
				'En nuestro Mapa de Evidencia y Fragmentos este subtren (n3, p1, p2, q1) figura honestamente como hipótesis mecánica sin restos físicos.',
				'In our 3D Evidence and Fragment maps, this sub-train (n3, p1, p2, q1) is transparently classified as a mechanical hypothesis without physical remains.'
			),
			warpJd: null
		};
	}

	// 2. Espiral Metónica superior (235 celdas)
	const metCell = hitTestSpiral(localMmX, localMmY, P_N, 5, 235);
	if (metCell !== null) {
		return buildMetonicEntry(metCell, model, curState);
	}

	// 3. Espiral del Saros inferior (223 celdas)
	const sarCell = hitTestSpiral(localMmX, localMmY, P_G, 4, 223);
	if (sarCell !== null) {
		return buildSarosEntry(sarCell, model, curState, glyphs);
	}
	return null;
}

export function decodeFrontPlateHit(localMmX, localMmY, egyptRingRotZ, curState) {
	const r = Math.hypot(localMmX, localMmY);
	const phiDeg = ((Math.atan2(localMmX, localMmY) / DEG) % 360 + 360) % 360;

	// 1. Anillo móvil de Calendario Egipcio / Lunar (57.5 <= r <= 68 mm)
	if (r >= 57.5 && r <= 68.5) {
		const ringDeg = ((phiDeg + (egyptRingRotZ / DEG)) % 360 + 360) % 360;
		const dayOfYear = Math.floor((ringDeg / 360) * 365);
		const mIdx = Math.min(12, Math.floor(dayOfYear / 30));
		return buildCalendarRingEntry(mIdx);
	}

	// 2. Anillo graduado del Zodiaco e índices del Parapegma (47.2 <= r < 57.5 mm)
	if (r >= 47.2 && r < 57.5) {
		// ¿Está muy cerca de una letra índice Α..Κ del Parapegma?
		let nearPara = null, bestD = 5.5;
		PARAPEGMA_LINES.forEach((pl, idx) => {
			let d = Math.abs(phiDeg - pl.lon);
			if (d > 180) d = 360 - d;
			if (d < bestD) { bestD = d; nearPara = idx; }
		});
		if (nearPara !== null && r >= 53.0) {
			return buildParapegmaEntry(nearPara, curState);
		}
		const zIdx = Math.floor(phiDeg / 30) % 12;
		const z = ZODIAC[zIdx];
		const degInSign = (phiDeg % 30).toFixed(1);
		let targetJd = null;
		if (curState) {
			let dDeg = phiDeg - curState.sun;
			if (dDeg < -180) dDeg += 360;
			if (dDeg > 180) dDeg -= 360;
			targetJd = curState.jd + (dDeg / 360) * YEAR;
		}
		return {
			id: `zodiac:${zIdx}`,
			face: 'front',
			fragmentId: zIdx >= 5 && zIdx <= 7 ? 'C' : 'reconstructed',
			train: 'solar',
			localPos: { x: 52 * Math.sin(phiDeg * DEG), y: 52 * Math.cos(phiDeg * DEG), z: 33.4 },
			badge: pick(
				`${zIdx >= 5 && zIdx <= 7 ? 'Fragmento C (conservado)' : 'Anillo Zodiacal'} · ${z.sym} ${z.es}`,
				`${zIdx >= 5 && zIdx <= 7 ? 'Fragment C (preserved sector)' : 'Zodiac Ring'} · ${z.sym} ${z.en}`
			),
			greek: `${z.sym}  ${z.gr} · ΜΟΙΡΑ ${degInSign}°`,
			translit: `${z.en} (${z.gr}) · ${degInSign}° ecliptic longitude`,
			translation: pick(
				`División de 30° de la eclíptica graduada grado a grado. El sector entre ΠΑΡΘΕΝΟΣ (Virgo), ΧΗΛΑΙ ( las Pinzas / Libra) y ΣΚΟΡΠΙΟΣ (Escorpio) se conserva físicamente en el Fragmento C.`,
				`30° division of the ecliptic graduated to single degrees. The arc spanning ΠΑΡΘΕΝΟΣ (Virgo), ΧΗΛΑΙ (the Claws / Libra), and ΣΚΟΡΠΙΟΣ (Scorpio) physically survives on Fragment C.`
			),
			detail: pick(
				'Las letras griegas grabadas junto al borde interior vinculan grados concretos del Zodiaco con las salidas y puestas estelares del Parapegma.',
				'Greek index letters engraved along the inner rim link specific Zodiac degrees to the stellar risings and settings on the Parapegma plates.'
			),
			warpJd: targetJd,
			warpLabel: pick(`☀ Llevar el Sol a ${degInSign}° de ${z.es}`, `☀ Move Sun to ${degInSign}° ${z.en}`)
		};
	}

	// 3. Anillos concéntricos planetarios del Cosmos (17 <= r < 47.2 mm)
	if (r >= 17.0 && r < 47.2) {
		const bands = [
			['mercury', 20.5],
			['venus', 25.5],
			['mars', 35.5],
			['jupiter', 40.5],
			['saturn', 45.2]
		];
		let bestId = 'venus', minD = Infinity;
		for (const [pid, br] of bands) {
			const d = Math.abs(r - br);
			if (d < minD) { minD = d; bestId = pid; }
		}
		return buildPlanetPeriodEntry(bestId);
	}

	// 4. Tablas superior e inferior del Parapegma (|x| <= 86 mm)
	if (Math.abs(localMmX) <= 86) {
		if (localMmY >= 83 && localMmY <= 152) {
			const lineIdx = Math.max(0, Math.min(4, Math.floor((148 - localMmY) / 11.8)));
			return buildParapegmaEntry(lineIdx, curState);
		}
		if (localMmY <= -82 && localMmY >= -152) {
			const lineIdx = 5 + Math.max(0, Math.min(4, Math.floor((-83 - localMmY) / 11.8)));
			return buildParapegmaEntry(lineIdx, curState);
		}
	}
	return null;
}

/* ------------------------------------------------------------------ */
/*  6. Marcadores destacados (1 clic) para el Lector Epigráfico        */
/* ------------------------------------------------------------------ */
export function getFeaturedEpigraphy(model, curState, glyphs) {
	// Buscar la primera celda del Saros con eclipse solar y con eclipse lunar en el ciclo actual
	let solarCell = 12, lunarCell = 6;
	if (glyphs?.length) {
		const sIdx = glyphs.findIndex((g) => g?.solar && g.solar.includes('total'));
		const sAny = glyphs.findIndex((g) => g?.solar);
		if (sIdx >= 0) solarCell = sIdx;
		else if (sAny >= 0) solarCell = sAny;

		const lIdx = glyphs.findIndex((g) => g?.lunar && g.lunar === 'total');
		const lAny = glyphs.findIndex((g) => g?.lunar);
		if (lIdx >= 0) lunarCell = lIdx;
		else if (lAny >= 0) lunarCell = lAny;
	}

	return [
		{
			key: 'machaneus',
			chip: pick('⚙ ΜΑΧΑΝΕΥΣ (Siracusa)', '⚙ ΜΑΧΑΝΕΥΣ (Syracuse)'),
			build: () => buildMetonicEntry(3, model, curState) // Mes 4 = ΜΑΧΑΝΕΥΣ
		},
		{
			key: 'sarosSolar',
			chip: pick('☀ Glifo Saros Η·ωρ', '☀ Saros Glyph Η·ωρ'),
			build: () => buildSarosEntry(solarCell, model, curState, glyphs)
		},
		{
			key: 'sarosLunar',
			chip: pick('🌑 Glifo Saros Σ·ωρ', '🌑 Saros Glyph Σ·ωρ'),
			build: () => buildSarosEntry(lunarCell, model, curState, glyphs)
		},
		{
			key: 'gamesHalieia',
			chip: pick('🏛️ ΝΑΑ y ΑΛΙΕΙΑ', '🏛️ ΝΑΑ & ΑΛΙΕΙΑ'),
			build: () => buildGamesEntry(3, curState) // Año 4 = Nemea & Halieia (Rodas)
		},
		{
			key: 'venus462',
			chip: pick('🪐 Venus 462a (Frag. G/D)', '🪐 Venus 462y (Frag. G/D)'),
			build: () => buildPlanetPeriodEntry('venus')
		},
		{
			key: 'siriusPara',
			chip: pick('✨ Parapegma Δ · Sirio', '✨ Parapegma Δ · Sirius'),
			build: () => buildParapegmaEntry(3, curState) // Δ · Sirio
		},
		{
			key: 'glasgowRing',
			chip: pick('📅 Anillo 354/365 (Frag. C)', '📅 354/365 Ring (Frag. C)'),
			build: () => buildCalendarRingEntry(0)
		}
	];
}
