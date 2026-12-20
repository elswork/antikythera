/**
 * hologram.js — Modo Maestro: Holograma 2D Volumétrico de nuestro Arquímedes,
 * Director de Cámara Cinematográfico y Coreografía de Escala (1:1 original → ampliación 2.4×).
 *
 * Componentes:
 *   1. Proyección Holográfica 2D de alta nitidez de nuestro Arquímedes (`./assets/arquimedes-holo.webp`)
 *      sobre un plano holográfico con shader GLSL: silueta elíptica difuminada sin bordes duros,
 *      líneas de barrido óptico, brillo reactivo a la voz, materialización láser ascendente y seguimiento
 *      suave hacia el visitante.
 *   2. Pedestal Holoproyector de bronce y obsidiana (con modo disco flotante automático en AR Passthrough),
 *      cono de luz volumétrica, partículas helicoidales y Geometría Sagrada de Siracusa.
 *   3. Director de Cámara Cinematográfico (en escritorio/móvil, respetando siempre el control manual del usuario
 *      y sin tocar jamás la pose de cabeza en WebXR VR/AR) que acerca, aleja, orbita a ángulos 3/4 y eleva
 *      la mirada hacia la cúpula durante el eclipse solar para ofrecer siempre el mejor encuadre.
 *   4. Escala pedagógica viva: comienza en tamaño real original 1:1 (~33 cm) y amplía suavemente a ×2.4
 *      al extraer el mecanismo para revelar con claridad cada engranaje, epiciclo y espiral.
 */

import * as THREE from 'three';
import { getLang, isEn, pick, t } from './i18n.js?v=20261220b';

const TAU = Math.PI * 2;
const SERIF = '"Noto Serif", "Playfair Display", Georgia, serif';
const SANS = '"Plus Jakarta Sans", system-ui, sans-serif';

function biTarget(kind, labelEs, labelEn, id) {
	return {
		kind,
		...(id ? { id } : {}),
		labelEs,
		labelEn,
		get label() { return isEn() ? labelEn : labelEs; }
	};
}

function biStep(def) {
	return {
		...def,
		get title() { return (isEn() ? def.en : def.es).title; },
		get shortTitle() { return (isEn() ? def.en : def.es).shortTitle; },
		get audio() { return (isEn() ? def.en : def.es).audio; },
		get fallbackDuration() { return (isEn() ? def.en : def.es).fallbackDuration; },
		get segments() { return (isEn() ? def.en : def.es).segments; }
	};
}

export const MASTERCLASS_STEPS = [
	biStep({
		id: 'step-01',
		roman: 'I',
		gr: 'ΑΡΧΙΜΗΔΗΣ · ΜΗΧΑΝΙΣΜΟΣ ΚΟΣΜΟΥ',
		es: {
			title: 'De Siracusa a Anticitera (Escala Real 1:1)',
			shortTitle: 'Capítulo I: De Siracusa a Anticitera',
			audio: './audio/step-01.mp3',
			fallbackDuration: 44.30,
			segments: [
				{ at: 0.0, text: 'Bienvenido al Tholos del Egeo. Soy Arquímedes de Siracusa. Antes de caer mi ciudad en el doscientos doce antes de nuestra era, tracé las primeras esferas celestes mecánicas; hoy contemplas la obra cumbre de mis herederos helenísticos, rescatada entre cuarenta y cinco y cincuenta y cinco metros bajo las aguas de Anticitera.' },
				{ at: 0.67, text: 'Tras estas puertas e inscripciones griegas no duerme un simple reloj, sino el cosmos entero tallado en bronce. Abramos su relicario y despertemos sus engranajes.' }
			]
		},
		en: {
			title: 'From Syracuse to Antikythera (True 1:1 Scale)',
			shortTitle: 'Chapter I: Syracuse to Antikythera',
			audio: './audio/en/step-01.mp3',
			fallbackDuration: 39.07,
			segments: [
				{ at: 0.0, text: 'Welcome to the Aegean Tholos. I am Archimedes of Syracuse. Before my city fell in two hundred and twelve BC, I crafted the first mechanical celestial spheres; before you rests the crowning masterpiece of my Hellenistic heirs, recovered between forty-five and fifty-five metres beneath the waters off Antikythera.' },
				{ at: 0.66, text: 'Behind these bronze-clad doors and Greek inscriptions sleeps no mere clock, but the entire cosmos cast in bronze. Let us open its reliquary and awaken its gears.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 1.0,
				rotY: 0,
				finish: 'shipwreck',
				ctScan: false,
				fragment: 'off',
				pinOffsetMm: 1.1,
				retroPlanet: 'off',
				train: 'all',
				xray: false,
				explode: 0,
				caseState: 'closed',
				speedIdx: 4,
				playing: true,
				cam: { pos: [0.28, 1.66, 1.66], target: [0.14, 0.90, 0.02] },
				target: biTarget('door', '📦 Tamaño real original (33 × 20 cm)', '📦 Original 1:1 true scale (33 × 20 cm)')
			},
			{
				at: 0.67,
				atEs: 0.68,
				atEn: 0.67,
				scale: 1.0,
				rotY: 0.12,
				caseState: 'open',
				cam: { pos: [0.16, 1.62, 1.44], target: [0.06, 0.91, 0.02] },
				target: biTarget('egypt', '🏛️ Apertura del relicario original 1:1', '🏛️ Opening the 1:1 bronze reliquary')
			}
		]
	}),
	biStep({
		id: 'step-02',
		roman: 'II',
		gr: 'ΤΡΙΑΚΟΝΤΑ ΠΕΝΤΕ ΤΥΜΠΑΝΑ',
		es: {
			title: 'Ampliación y Arquitectura de 35 Ruedas',
			shortTitle: 'Capítulo II: Arquitectura de 35 Ruedas',
			audio: './audio/step-02.mp3',
			fallbackDuration: 26.97,
			segments: [
				{ at: 0.0, text: 'Observa cómo el chasis emerge sobre sus raíles de latón. En un espacio menor que un códice conviven treinta y cinco ruedas de dientes triangulares, cuatro pilares esquineros y siete tubos coaxiales concéntricos.' },
				{ at: 0.62, text: 'Cada diente mide apenas milímetro y medio: pura geometría aplicada para encerrar el firmamento en la palma de la mano.' }
			]
		},
		en: {
			title: 'Magnification & 35-Gear Architecture',
			shortTitle: 'Chapter II: 35-Gear Architecture',
			audio: './audio/en/step-02.mp3',
			fallbackDuration: 24.72,
			segments: [
				{ at: 0.0, text: 'Watch the chassis emerge along its brass rails. Within a frame smaller than a codex live thirty-five wheels with triangular teeth, four corner pillars, and seven concentric coaxial tubes.' },
				{ at: 0.63, text: 'Each tooth measures scarcely a millimetre and a half: pure applied geometry, enclosing the heavens in the palm of a hand.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: 0.36,
				caseState: 'extracted',
				train: 'all',
				xray: false,
				explode: 0.30,
				speedIdx: 5,
				playing: true,
				cam: { pos: [-0.22, 1.84, 2.06], target: [0.06, 1.04, 0.06] },
				target: biTarget('gear', '⚙ Vista 3/4 · Portada y Árbol Coaxial (b2)', '⚙ 3/4 View · Front Dial & Coaxial Arbor (b2)', 'b2')
			},
			{
				at: 0.54,
				scale: 2.05,
				rotY: 0.44,
				explode: 0.44,
				cam: { pos: [-0.26, 1.80, 1.94], target: [0.04, 1.03, 0.06] },
				target: biTarget('gear', '⚙ Portada y 35 Engranajes Triangulares', '⚙ Front Plate & 35 Triangular-Tooth Gears', 'c2')
			}
		]
	}),
	biStep({
		id: 'step-03',
		roman: 'III',
		gr: 'ΗΛΙΑΚΟΣ ΚΥΚΛΟΣ · ΣΚΓ ΟΔΟΝΤΕΣ',
		es: {
			title: 'El Motor Solar (a1 y b1)',
			shortTitle: 'Capítulo III: El Motor Solar',
			audio: './audio/step-03.mp3',
			fallbackDuration: 26.77,
			segments: [
				{ at: 0.0, text: 'Todo nace en esta manivela lateral. Al girarla, la corona de cuarenta y ocho dientes engrana en ángulo recto con la gran rueda solar b1, de cuatro radios.' },
				{ at: 0.50, text: 'Cada vuelta completa equivale a un año trópico: arrastra la aguja del Sol por los doce signos del Zodiaco, el anillo egipcio de trescientos sesenta y cinco días y el Parapegma estelar.' }
			]
		},
		en: {
			title: 'The Solar Drive (a1 and b1)',
			shortTitle: 'Chapter III: The Solar Drive',
			audio: './audio/en/step-03.mp3',
			fallbackDuration: 27.14,
			segments: [
				{ at: 0.0, text: 'Everything begins at this side crank. Turning it drives a forty-eight-tooth crown wheel at right angles against the great four-spoked solar gear, b1.' },
				{ at: 0.49, text: 'Each full revolution equals one solar year, carrying the Sun pointer across the twelve signs of the Zodiac, the three-hundred-and-sixty-five-day calendar ring, and the stellar Parapegma.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: -0.44,
				caseState: 'extracted',
				train: 'solar',
				xray: false,
				explode: 0.20,
				speedIdx: 6,
				playing: true,
				cam: { pos: [0.34, 1.80, 2.04], target: [0.10, 1.05, 0.06] },
				target: biTarget('crank', '⚙ Manivela y Corona a1 (48 dientes)', '⚙ Side Crank & Crown Wheel a1 (48 teeth)')
			},
			{
				at: 0.34,
				rotY: 0.36,
				explode: 0.28,
				cam: { pos: [-0.20, 1.80, 1.98], target: [0.04, 1.05, 0.06] },
				target: biTarget('gear', '☀ Gran Rueda Solar b1 (223 dientes)', '☀ Four-Spoked Main Solar Gear b1 (223 teeth)', 'b1')
			},
			{
				at: 0.68,
				rotY: 0.12,
				explode: 0.0,
				cam: { pos: [0.12, 1.76, 1.92], target: [0.04, 1.05, 0.08] },
				target: biTarget('pointer', '📅 Anillo de Calendario y Zodiaco', '📅 Calendar Ring, Zodiac & Parapegma', 'sun')
			}
		]
	}),
	biStep({
		id: 'step-04',
		roman: 'IV',
		gr: 'ΠΕΝΤΕ ΠΛΑΝΗΤΑΙ · ΕΠΙΚΥΚΛΟΙ',
		es: {
			title: 'Los Cinco Planetas y sus Epiciclos (UCL 2021)',
			shortTitle: 'Capítulo IV: Epiciclos Planetarios',
			audio: './audio/step-04.mp3',
			fallbackDuration: 29.89,
			segments: [
				{ at: 0.0, text: 'Sobre la rueda solar cabalga el planetario frontal reconstruido por los investigadores de Londres: Mercurio, Venus, Marte, Júpiter y Saturno.' },
				{ at: 0.48, text: 'Sus trenes epicíclicos emplean pasadores dorados y agujas ranuradas. Cuando la Tierra los adelanta en su órbita, el pasador invierte el giro y traza en bronce sus bucles retrógrados bajo la cúpula celeste.' }
			]
		},
		en: {
			title: 'The Five Planets & Their Epicycles (UCL 2021)',
			shortTitle: 'Chapter IV: Planetary Epicycles',
			audio: './audio/en/step-04.mp3',
			fallbackDuration: 31.56,
			segments: [
				{ at: 0.0, text: 'Riding upon the solar wheel is the front planetarium reconstructed by researchers in London from the cover inscriptions: Mercury, Venus, Mars, Jupiter, and Saturn.' },
				{ at: 0.49, text: 'Their epicyclic trains use golden pins and slotted followers. Whenever Earth overtakes a planet in its orbit, the pin reverses the pointer and traces its retrograde loop in bronze beneath the celestial dome.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: 0.38,
				caseState: 'extracted',
				train: 'cosmos',
				xray: false,
				explode: 0.34,
				speedIdx: 7,
				playing: true,
				sightlines: true,
				cam: { pos: [-0.22, 1.80, 1.96], target: [0.04, 1.05, 0.06] },
				target: biTarget('gear', '🪐 Vista 3/4 · Epiciclos Planetarios (UCL 2021)', '🪐 3/4 View · Planetary Epicycles (UCL 2021)', 'epi_venus')
			},
			{
				at: 0.50,
				rotY: 0.16,
				explode: 0.16,
				cam: { pos: [0.22, 1.84, 2.14], target: [0.06, 1.10, 0.06] },
				target: biTarget('pointer', '♂ Aguja Ranurada y Retrogradación de Marte', '♂ Slotted Follower & Mars Retrograde Loop', 'mars')
			}
		]
	}),
	biStep({
		id: 'step-05',
		roman: 'V',
		gr: 'ΣΕΛΗΝΗΣ ΑΝΩΜΑΛΙΑ · ΙΠΠΑΡΧΟΣ',
		es: {
			title: 'La Anomalía Lunar de Hiparco (k1 / k2)',
			shortTitle: 'Capítulo V: Anomalía Lunar de Hiparco',
			audio: './audio/step-05.mp3',
			fallbackDuration: 31.85,
			segments: [
				{ at: 0.0, text: 'Dirige ahora la mirada al corazón profundo del bastidor. La Luna no recorre su órbita a velocidad uniforme: acelera en el perigeo y frena en el apogeo.' },
				{ at: 0.44, text: 'Para encarnar la teoría de Hiparco, la rueda de ciento veintisiete dientes impulsa las gemelas k1 y k2: un pasador excéntrico dentro de una ranura radial que modula el giro hasta la esfera de plata y obsidiana.' }
			]
		},
		en: {
			title: 'Hipparchus’ Lunar Anomaly Mechanism (k1 / k2)',
			shortTitle: 'Chapter V: Hipparchus’ Lunar Anomaly',
			audio: './audio/en/step-05.mp3',
			fallbackDuration: 35.95,
			segments: [
				{ at: 0.0, text: 'Now look deep into the heart of the frame. The Moon does not sweep its orbit at a uniform pace: it accelerates near perigee and slows toward apogee.' },
				{ at: 0.40, text: 'To embody the lunar theory of Hipparchus of Nicaea, the one-hundred-and-twenty-seven-tooth gear drives the twin wheels k1 and k2: an eccentric pin sliding inside a radial slot, modulating the motion all the way to the silver-and-obsidian phase sphere.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: 0.42,
				caseState: 'extracted',
				train: 'lunar',
				xray: false,
				explode: 0.46,
				speedIdx: 5,
				playing: true,
				cam: { pos: [-0.24, 1.74, 1.88], target: [0.02, 0.98, 0.05] },
				target: biTarget('gear', '🌙 Rueda Sideral d2 (127 dientes · 254/19)', '🌙 Sidereal Prime Gear d2 (127 teeth · 254/19)', 'd2')
			},
			{
				at: 0.45,
				rotY: 0.46,
				explode: 0.54,
				cam: { pos: [-0.22, 1.68, 1.74], target: [0.02, 0.95, 0.04] },
				target: biTarget('gear', '⚙ Pasador y Ranura k1 / k2 (Hiparco · 1,1 mm)', '⚙ Pin-and-Slot Pair k1 / k2 (Hipparchus · 1.1 mm)', 'k1')
			},
			{
				at: 0.80,
				rotY: 0.14,
				explode: 0.04,
				cam: { pos: [0.10, 1.74, 1.84], target: [0.04, 1.05, 0.08] },
				target: biTarget('moonBall', '🌗 Esfera Diferencial Plata / Obsidiana (Frag. C)', '🌗 Silver / Obsidian Lunar Phase Sphere (Frag. C)')
			}
		]
	}),
	biStep({
		id: 'step-06',
		roman: 'VI',
		gr: 'ΜΕΤΩΝΟΣ ΕΛΙΞ · ΟΛΥΜΠΙΑΣ',
		es: {
			title: 'Meses de Corinto-Siracusa y Juegos Panhelénicos',
			shortTitle: 'Capítulo VI: Espiral Metónica y Juegos',
			audio: './audio/step-06.mp3',
			fallbackDuration: 38.28,
			segments: [
				{ at: 0.0, text: 'Giremos el instrumento hacia su faz posterior. En la espiral superior de cinco vueltas late el ciclo de Metón: diecinueve años solares igualan doscientas treinta y cinco lunaciones, grabadas con los doce meses del calendario de Corinto y de mi natal Siracusa.' },
				{ at: 0.67, text: 'En su interior gira el cuadrante de cuatro años que convoca los seis grandes Juegos Panhelénicos: desde Olimpia y Delfos hasta Dodona y Rodas.' }
			]
		},
		en: {
			title: 'Corinthian-Syracusan Calendar & Panhellenic Games',
			shortTitle: 'Chapter VI: Metonic Spiral & Games',
			audio: './audio/en/step-06.mp3',
			fallbackDuration: 33.00,
			segments: [
				{ at: 0.0, text: 'Let us turn the instrument to its rear face. Across the upper five-turn spiral beats the Metonic cycle: nineteen solar years equal two hundred and thirty-five lunations, inscribed with the twelve months of the calendar of Corinth and my native Syracuse.' },
				{ at: 0.69, text: 'Within it turns the four-year dial proclaiming the six great Panhellenic Games, from Olympia and Delphi to Dodona and Rhodes.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: Math.PI,
				caseState: 'extracted',
				train: 'metonic',
				xray: false,
				explode: 0.0,
				speedIdx: 7,
				playing: true,
				cam: { pos: [-0.10, 1.84, 1.82], target: [0.04, 1.14, 0.06] },
				target: biTarget('metonic', '📅 Espiral Metónica · Calendario Corintio-Siracusano', '📅 Metonic Spiral · Corinthian-Syracusan Months')
			},
			{
				at: 0.67,
				atEs: 0.67,
				atEn: 0.69,
				train: 'olympiad',
				cam: { pos: [0.14, 1.80, 1.68], target: [0.05, 1.13, 0.06] },
				target: biTarget('olympiad', '🏛️ Dial de los 6 Juegos Panhelénicos (Iversen 2017)', '🏛️ Six Panhellenic Games Dial (Iversen 2017)')
			}
		]
	}),
	biStep({
		id: 'step-07',
		roman: 'VII',
		gr: 'ΣΑΡΟΣ · ΕΚΛΕΙΨΙΣ ΗΛΙΟΥ',
		es: {
			title: 'La Máquina de Profetizar Eclipses (Saros)',
			shortTitle: 'Capítulo VII: Eclipses y Saros',
			audio: './audio/step-07.mp3',
			fallbackDuration: 31.89,
			segments: [
				{ at: 0.0, text: 'En la espiral inferior de cuatro vueltas habita el ciclo babilónico del Saros: doscientas veintitrés lunas donde los glifos griegos Eta y Sigma profetizan eclipses de Sol y de Luna, desplazados ocho horas cada ciclo por el Exeligmos.' },
				{ at: 0.62, text: 'Viajemos ahora mismo al próximo eclipse solar: alza la vista a la cúpula y contempla la corona encenderse en pleno día.' }
			]
		},
		en: {
			title: 'The Eclipse Prediction Engine (Saros & Exeligmos)',
			shortTitle: 'Chapter VII: Eclipses & Saros',
			audio: './audio/en/step-07.mp3',
			fallbackDuration: 36.72,
			segments: [
				{ at: 0.0, text: 'In the lower four-turn spiral resides the Babylonian Saros cycle: two hundred and twenty-three lunations where the Greek glyphs Eta and Sigma foretell eclipses of the Sun and Moon, shifted eight hours each cycle by the Exeligmos subdial.' },
				{ at: 0.68, text: 'Let us travel right now to the next solar eclipse: lift your gaze to the dome and watch the solar corona ignite in broad daylight.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: Math.PI,
				caseState: 'extracted',
				train: 'saros',
				xray: false,
				explode: 0.0,
				speedIdx: 6,
				playing: true,
				cam: { pos: [-0.10, 1.66, 1.80], target: [0.02, 0.94, 0.06] },
				target: biTarget('saros', '🌑 Espiral del Saros (223 lunas · glifos Η, Σ, ωρ)', '🌑 Saros Spiral (223 moons · glyphs Η, Σ, ωρ)')
			},
			{
				at: 0.42,
				cam: { pos: [-0.12, 1.62, 1.64], target: [0.0, 0.92, 0.06] },
				target: biTarget('exeligmos', '⏳ Subdial Exeligmos (+0h / +8h / +16h)', '⏳ Exeligmos Subdial (+0h / +8h / +16h)')
			},
			{
				at: 0.63,
				atEs: 0.63,
				atEn: 0.68,
				rotY: 0,
				warpSolar: true,
				cam: { pos: [0.42, 2.15, 2.45], lookAtSkySun: true },
				target: biTarget('skySun', '☀ Corona del Eclipse Solar en la Cúpula', '☀ Total Solar Eclipse Corona in the Dome')
			}
		]
	}),
	biStep({
		id: 'step-08',
		roman: 'VIII',
		gr: 'ΔΟΣ ΜΟΙ ΠΑ ΣΤΩ ΚΑΙ ΤΟΝ ΚΟΣΜΟΝ ΚΙΝΗΣΩ',
		es: {
			title: 'Tomografía de Rayos X, Oro Forjado y Tu Turno',
			shortTitle: 'Capítulo VIII: Rayos X y Legado',
			audio: './audio/step-08.mp3',
			fallbackDuration: 26.41,
			segments: [
				{ at: 0.0, text: 'Despleguemos por último todas sus capas en visión de rayos X, tal como la tomografía reveló sus entrañas milenarias, devolviéndole el fulgor del oro y el bronce recién forjados en nuestros talleres helenísticos.' },
				{ at: 0.62, text: 'Dadme un punto de apoyo y moveré el cosmos: ahora el mecanismo es tuyo. Toma la manivela con tus propias manos y gobierna los siglos.' }
			]
		},
		en: {
			title: 'X-Ray Tomography, Newly Forged Bronze & Your Turn',
			shortTitle: 'Chapter VIII: X-Ray & Legacy',
			audio: './audio/en/step-08.mp3',
			fallbackDuration: 32.90,
			segments: [
				{ at: 0.0, text: 'Finally, let us unfold every layer in X-ray view, just as micro-focus tomography revealed its two-thousand-year-old interior, restoring the gleam of newly forged Hellenistic bronze and gold.' },
				{ at: 0.59, text: 'Give me a place to stand, and I shall move the cosmos. Now the mechanism is yours: take the crank in your own hands and command the centuries.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 1.95,
				rotY: 0.46,
				caseState: 'extracted',
				train: 'all',
				xray: true,
				explode: 0.80,
				finish: 'forged',
				speedIdx: 5,
				playing: true,
				cam: { pos: [-0.30, 1.88, 2.28], target: [0.06, 1.05, 0.04] },
				target: biTarget('gear', '🔬 Vista 3/4 · Micro-CT de Rayos X (AMRP)', '🔬 3/4 View · Micro-Focus X-Ray CT (AMRP)', 'e3')
			},
			{
				at: 0.64,
				scale: 2.05,
				rotY: -0.40,
				xray: false,
				explode: 0.16,
				cam: { pos: [0.36, 1.84, 2.14], target: [0.12, 1.06, 0.06] },
				target: biTarget('crank', '✋ Tu turno: Toma la manivela lateral', '✋ Your turn: Grab and turn the side crank')
			}
		]
	})
];

/* ------------------------------------------------------------------ */
/*  Acto II: Del Naufragio de 1900 a la Microtomografía CT (2005–2024) */
/* ------------------------------------------------------------------ */
export const ACT2_STEPS = [
	biStep({
		id: 'act2-01',
		roman: 'I',
		gr: 'ΑΝΤΙΚΥΘΗΡΑ · ΑϠ (1900)',
		es: {
			title: 'Primavera de 1900: El Pecio a 50 Metros',
			shortTitle: 'Acto II · I: El Pecio de 1900 (45–55 m)',
			audio: './audio/act2-01.mp3',
			fallbackDuration: 37.27,
			segments: [
				{ at: 0.0, text: 'Primavera de mil novecientos. Tras una tempestad frente al cabo Glifadia, en Anticitera, los buzos de esponjas de Simi guiados por el capitán Dimitrios Kontos y Elias Stadiatis descienden entre cuarenta y cinco y cincuenta y cinco metros en el Egeo.' },
				{ at: 0.58, text: 'Entre estatuas de mármol y bronce de una nave hundida hacia el año sesenta antes de nuestra era, rescatan un bloque calcificado y verdoso que había dormido dos milenios en la oscuridad del mar.' }
			]
		},
		en: {
			title: 'Spring 1900: The Shipwreck at 50 Metres',
			shortTitle: 'Act II · I: The 1900 Shipwreck (45–55 m)',
			audio: './audio/en/act2-01.mp3',
			fallbackDuration: 33.26,
			segments: [
				{ at: 0.0, text: 'Spring, nineteen hundred. Driven by an Aegean gale off Cape Glyphadia on Antikythera, Symi sponge divers led by Captain Dimitrios Kontos and Elias Stadiatis descend between 45 and 55 metres beneath the waves.' },
				{ at: 0.59, text: 'Amid marble and bronze sculptures from a ship wrecked around 60 BC, they raise a calcified, sea-green mass that had slumbered for two millennia on the ocean floor.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 1.15,
				rotY: -0.18,
				caseState: 'closed',
				finish: 'shipwreck',
				train: 'all',
				xray: false,
				ctScan: false,
				fragment: 'off',
				pinOffsetMm: 1.1,
				retroPlanet: 'off',
				explode: 0,
				speedIdx: 3,
				playing: true,
				cam: { pos: [0.28, 1.68, 1.68], target: [0.12, 0.92, 0.02] },
				target: biTarget('door', '🏺 Pátina del Pecio de Anticitera (1900 · 45–55 m)', '🏺 Antikythera Wreck Patina (1900 · 45–55 m)')
			},
			{
				at: 0.58,
				atEs: 0.58,
				atEn: 0.59,
				scale: 1.35,
				rotY: 0.12,
				caseState: 'open',
				cam: { pos: [0.16, 1.66, 1.54], target: [0.05, 0.94, 0.02] },
				target: biTarget('egypt', '🌊 Bronce calcificado tras 2.000 años bajo el Egeo', '🌊 Calcified bronze after 2,000 years under the Aegean')
			}
		]
	}),
	biStep({
		id: 'act2-02',
		roman: 'II',
		gr: 'ΣΤΑΗΣ (1902) · ΠΡΑΙΣ (1974)',
		es: {
			title: '1902–1974: Valerios Stais y las Radiografías de Price',
			shortTitle: 'Acto II · II: Stais (1902) y Price (1974)',
			audio: './audio/act2-02.mp3',
			fallbackDuration: 39.79,
			segments: [
				{ at: 0.0, text: 'En mayo de mil novecientos dos, en el Museo Arqueológico Nacional de Atenas, la madera seca se agrieta y el arqueólogo Valerios Stais descubre atónito un diente de bronce e inscripciones astronómicas griegas entre ochenta y dos fragmentos.' },
				{ at: 0.55, text: 'Setenta años después, las radiografías pioneras de Derek de Solla Price y Jarálampos Karákalos revelan veintisiete ruedas ocultas en el Fragmento A y la rueda lunar de ciento veintisiete dientes.' }
			]
		},
		en: {
			title: '1902–1974: Valerios Stais & Price’s Radiographs',
			shortTitle: 'Act II · II: Stais (1902) & Price (1974)',
			audio: './audio/en/act2-02.mp3',
			fallbackDuration: 40.08,
			segments: [
				{ at: 0.0, text: 'In May 1902, at the National Archaeological Museum of Athens, the drying casing splits open, and archaeologist Valerios Stais spots a precision bronze gear tooth and Greek astronomical inscriptions among 82 corroded fragments.' },
				{ at: 0.54, text: 'Seventy years later, pioneering radiographs by Derek de Solla Price and Charalampos Karakalos pierce Fragment A, unveiling 27 internal gears and the 127-tooth lunar wheel.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: 0.36,
				caseState: 'extracted',
				finish: 'shipwreck',
				fragment: 'A',
				xray: false,
				ctScan: false,
				explode: 0.32,
				speedIdx: 4,
				playing: true,
				cam: { pos: [-0.22, 1.82, 2.02], target: [0.05, 1.04, 0.06] },
				target: biTarget('gear', '🏛️ NAM X 15087 · Fragmento A (Valerios Stais, 1902)', '🏛️ NAM X 15087 · Fragment A (Valerios Stais, 1902)', 'b1')
			},
			{
				at: 0.55,
				atEs: 0.55,
				atEn: 0.54,
				rotY: 0.44,
				explode: 0.44,
				cam: { pos: [-0.24, 1.76, 1.88], target: [0.03, 0.99, 0.05] },
				target: biTarget('gear', '☢ Radiografías de Price y Karakalos (27 ruedas · d2=127)', '☢ Price & Karakalos X-Rays (27 gears · d2=127)', 'd2')
			}
		]
	}),
	biStep({
		id: 'act2-03',
		roman: 'III',
		gr: 'ΑΘΗΝΑΙ (2005) · ΑΚΤΙΝΕΣ Χ',
		es: {
			title: 'Atenas, 2005: El Tomógrafo Micro-CT de 8 Toneladas',
			shortTitle: 'Acto II · III: Microtomografía CT (AMRP 2005)',
			audio: './audio/act2-03.mp3',
			fallbackDuration: 33.55,
			segments: [
				{ at: 0.0, text: 'El gran salto llega en otoño de dos mil cinco. El Proyecto de Investigación del Mecanismo de Anticitera introduce en el Museo de Atenas un tomógrafo de rayos X de microfoco de ocho toneladas y una cúpula de fotografía por reflectancia.' },
				{ at: 0.53, text: 'Corte a corte, el haz atraviesa la piedra marina: emergen tres mil quinientas letras ocultas y el asombroso pasador excéntrico de apenas un milímetro con uno que encarna la anomalía lunar de Hiparco.' }
			]
		},
		en: {
			title: 'Athens, 2005: The Eight-Tonne Micro-Focus CT Scanner',
			shortTitle: 'Act II · III: Micro-Focus CT (AMRP 2005)',
			audio: './audio/en/act2-03.mp3',
			fallbackDuration: 36.07,
			segments: [
				{ at: 0.0, text: 'The decisive breakthrough arrives in autumn 2005. The Antikythera Mechanism Research Project brings an eight-tonne micro-focus X-ray CT scanner and reflectance imaging dome directly into the Athens Museum.' },
				{ at: 0.51, text: 'Slice by slice, the X-ray beam cuts through marine concretion: 3,500 hidden letters emerge, alongside the astonishing 1.1 millimetre pin-and-slot differential of Hipparchus’ lunar theory.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.08,
				rotY: 0.42,
				caseState: 'extracted',
				fragment: 'off',
				train: 'all',
				xray: true,
				ctScan: true,
				explode: 0.46,
				speedIdx: 4,
				playing: true,
				cam: { pos: [-0.26, 1.84, 2.10], target: [0.04, 1.04, 0.05] },
				target: biTarget('gear', '🔬 Barrido Micro-CT 450 kV (AMRP · Atenas 2005)', '🔬 450 kV Micro-Focus CT Sweep (AMRP · Athens 2005)', 'e3')
			},
			{
				at: 0.53,
				atEs: 0.53,
				atEn: 0.51,
				rotY: 0.46,
				train: 'lunar',
				explode: 0.56,
				cam: { pos: [-0.22, 1.68, 1.76], target: [0.02, 0.95, 0.04] },
				target: biTarget('gear', '⚙ Descubrimiento CT: Pasador y Ranura k1/k2 (1,1 mm)', '⚙ CT Discovery: 1.1 mm Pin-and-Slot Pair k1/k2', 'k1')
			}
		]
	}),
	biStep({
		id: 'act2-04',
		roman: 'IV',
		gr: 'ΕΠΙΓΡΑΦΙΚΗ · ΚΟΡΙΝΘΟΣ ΚΑΙ ΣΥΡΑΚΟΥΣΑΙ',
		es: {
			title: 'Fragmentos B y F: Glifos de Eclipses y Meses de Siracusa',
			shortTitle: 'Acto II · IV: Fragmentos B/F y Epigrafía',
			audio: './audio/act2-04.mp3',
			fallbackDuration: 36.48,
			segments: [
				{ at: 0.0, text: 'En los almacenes del museo aparece además el Fragmento F, completando la espiral del Saros donde los glifos Sigma, Eta y hora anuncian el color, la magnitud y los vientos de cada eclipse.' },
				{ at: 0.48, text: 'Y en el Fragmento B, las lecturas epigráficas de Paul Iversen y Alexander Jones en dos mil diecisiete desvelan seis Juegos Panhelénicos y los doce meses de Corinto y de mi natal Siracusa, incluido Majaneus.' }
			]
		},
		en: {
			title: 'Fragments B & F: Eclipse Glyphs & Months of Syracuse',
			shortTitle: 'Act II · IV: Fragments B/F & Epigraphy',
			audio: './audio/en/act2-04.mp3',
			fallbackDuration: 37.34,
			segments: [
				{ at: 0.0, text: 'In museum storage, researchers also uncover Fragment F, completing the lower Saros spiral where glyphs Sigma, Eta, and hora foretell eclipse colour, magnitude, and prevailing winds.' },
				{ at: 0.53, text: 'Meanwhile on Fragment B, epigraphic readings by Paul Iversen and Alexander Jones in 2017 reveal six Panhellenic Games and the twelve months of Corinth and my native Syracuse, including Machaneus.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: Math.PI,
				caseState: 'extracted',
				ctScan: false,
				xray: false,
				fragment: 'EFG',
				explode: 0.04,
				speedIdx: 5,
				playing: true,
				cam: { pos: [-0.10, 1.66, 1.80], target: [0.02, 0.94, 0.06] },
				target: biTarget('saros', '🟣 Frag. E y F · Glifos Σ, Η, ωρ (Anastasiou et al. 2016)', '🟣 Frag. E & F · Glyphs Σ, Η, ωρ (Anastasiou et al. 2016)')
			},
			{
				at: 0.48,
				atEs: 0.48,
				atEn: 0.53,
				fragment: 'B',
				cam: { pos: [0.12, 1.84, 1.76], target: [0.04, 1.14, 0.06] },
				target: biTarget('metonic', '🟢 Frag. B · ΜΑΧΑΝΕΥΣ y 6 Juegos (Iversen 2017)', '🟢 Frag. B · ΜΑΧΑΝΕΥΣ & 6 Games (Iversen 2017)')
			}
		]
	}),
	biStep({
		id: 'act2-05',
		roman: 'V',
		gr: 'ΘΡΑΥΣΜΑ Δ · ΞΓ ΟΔΟΝΤΕΣ (462 / 442)',
		es: {
			title: 'El Enigma del Fragmento D (63 Dientes) y el Cosmos UCL 2021',
			shortTitle: 'Acto II · V: Fragmento D (63) y UCL 2021',
			audio: './audio/act2-05.mp3',
			fallbackDuration: 37.15,
			segments: [
				{ at: 0.0, text: 'Quedaba un enigma solitario: el Fragmento D, una rueda huérfana de sesenta y tres dientes sin unión física con el bloque principal, estudiada desde Price hasta las reconstrucciones de Michael Wright.' },
				{ at: 0.47, text: 'Al leer por tomografía en el Fragmento G los ciclos de cuatrocientos sesenta y dos años para Venus y cuatrocientos cuarenta y dos para Saturno, el equipo de Londres encajó esa rueda en dos mil veintiuno para devolver la vida a los cinco planetas.' }
			]
		},
		en: {
			title: 'The Riddle of Fragment D (63 Teeth) & UCL 2021 Cosmos',
			shortTitle: 'Act II · V: Fragment D (63) & UCL 2021',
			audio: './audio/en/act2-05.mp3',
			fallbackDuration: 33.67,
			segments: [
				{ at: 0.0, text: 'One solitary riddle remained: Fragment D, an orphaned 63-tooth bronze gear with no physical join to the main block, debated from Price to the reconstructions of Michael Wright.' },
				{ at: 0.44, text: 'When CT scans of front-cover Fragment G yielded periods of 462 years for Venus and 442 for Saturn, the London team matched that 63-tooth wheel in 2021 to restore all five planets.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.08,
				rotY: 0.38,
				caseState: 'extracted',
				fragment: 'D',
				xray: false,
				ctScan: false,
				explode: 0.52,
				speedIdx: 6,
				playing: true,
				cam: { pos: [-0.24, 1.80, 1.94], target: [0.03, 1.04, 0.06] },
				target: biTarget('gear', '🔴 Fragmento D · Rueda física de 63 dientes', '🔴 Fragment D · Surviving 63-Tooth Bronze Gear', 'cosmos_sun63')
			},
			{
				at: 0.47,
				atEs: 0.47,
				atEn: 0.45,
				fragment: 'off',
				finish: 'forged',
				train: 'cosmos',
				explode: 0.34,
				rotY: 0.34,
				cam: { pos: [-0.20, 1.80, 1.98], target: [0.04, 1.05, 0.06] },
				target: biTarget('gear', '🪐 Venus 289/462 y Saturno 427/442 (UCL 2021)', '🪐 Venus 289/462 & Saturn 427/442 (UCL 2021)', 'epi_venus')
			}
		]
	}),
	biStep({
		id: 'act2-06',
		roman: 'VI',
		gr: 'ΕΠΙΣΤΗΜΗ ΖΩΣΑ · ΓΛΑΣΚΩΒΗ (2024)',
		es: {
			title: '2024 y Más Allá: Ciencia Viva sobre el Fragmento C',
			shortTitle: 'Acto II · VI: Frontera de Glasgow 2024',
			audio: './audio/act2-06.mp3',
			fallbackDuration: 32.71,
			segments: [
				{ at: 0.0, text: 'Pero dos tercios del bronce original siguen perdidos en el mar y la ciencia permanece abierta: en dos mil veinticuatro, el análisis bayesiano de Woan y Bayley en Glasgow sobre los taladros del Fragmento C apuntó a un anillo lunar de trescientos cincuenta y cuatro días.' },
				{ at: 0.58, text: 'Distinguir la prueba física de la conjetura es el alma de la ciencia. Explora ahora con tus manos cada fragmento y cada inscripción grabada en este bronce inmortal.' }
			]
		},
		en: {
			title: '2024 & Beyond: Living Science on Fragment C',
			shortTitle: 'Act II · VI: Glasgow 2024 Frontier',
			audio: './audio/en/act2-06.mp3',
			fallbackDuration: 34.15,
			segments: [
				{ at: 0.0, text: 'Yet two thirds of the original bronze still lies lost to the sea, and inquiry never stops: in 2024, Woan and Bayley’s Bayesian analysis in Glasgow of Fragment C’s alignment holes pointed toward a 354-day lunar ring.' },
				{ at: 0.62, text: 'Separating physical evidence from bold hypothesis is the lifeblood of science. Now inspect every surviving fragment and every Greek inscription with your own hands.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: 0.14,
				caseState: 'extracted',
				fragment: 'C',
				explode: 0.14,
				speedIdx: 5,
				playing: true,
				cam: { pos: [0.14, 1.76, 1.88], target: [0.04, 1.04, 0.08] },
				target: biTarget('egypt', '🔵 Frag. C · Taladros de alineación (354 vs 365 · Glasgow 2024)', '🔵 Frag. C · Alignment Holes (354 vs 365 · Glasgow 2024)')
			},
			{
				at: 0.59,
				atEs: 0.59,
				atEn: 0.62,
				fragment: 'all',
				rotY: 0.36,
				explode: 0.36,
				cam: { pos: [0.24, 1.86, 2.14], target: [0.08, 1.06, 0.06] },
				target: biTarget('moonBall', '🏛️ Mapa Completo A–G · Explora fragmentos e inscripciones', '🏛️ Full Map A–G · Inspect fragments & Greek epigraphy')
			}
		]
	})
];

/* ------------------------------------------------------------------ */
/*  Acto III: Laboratorio Interactivo de Mecánica Celeste              */
/* ------------------------------------------------------------------ */
export const ACT3_STEPS = [
	biStep({
		id: 'act3-01',
		roman: 'I',
		gr: 'ΣΩΖΕΙΝ ΤΑ ΦΑΙΝΟΜΕΝΑ · ΠΛΑΤΩΝ',
		es: {
			title: 'El Desafío de Platón: Salvar las Apariencias con Bronce',
			shortTitle: 'Acto III · I: El Desafío de Platón',
			audio: './audio/act3-01.mp3',
			fallbackDuration: 42.36,
			segments: [
				{ at: 0.0, text: 'Bienvenido al Laboratorio de Mecánica Celeste. Platón lanzó a los geómetras griegos un desafío formidable: explicar el errático vagabundeo de la Luna y los planetas combinando únicamente movimientos circulares uniformes.' },
				{ at: 0.53, text: 'Aquí comprobarás con tus propias manos cómo nuestros talleres transformaron esa geometría pura en dientes de bronce: variando excentricidades, trazando lazos retrógrados y verificando eclipses a través de veintiún siglos.' }
			]
		},
		en: {
			title: 'Plato’s Challenge: Saving the Appearances in Bronze',
			shortTitle: 'Act III · I: Plato’s Challenge',
			audio: './audio/en/act3-01.mp3',
			fallbackDuration: 36.60,
			segments: [
				{ at: 0.0, text: 'Welcome to the Celestial Mechanics Laboratory. Plato set Greek geometers a formidable challenge: to account for the wandering speed of the Moon and planets by combining uniform circular motions alone.' },
				{ at: 0.47, text: 'Here you will test with your own hands how Hellenistic workshops turned pure geometry into bronze teeth: varying lunar eccentricity, tracing planetary retrograde loops, and testing eclipse predictions across twenty-one centuries.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: 0.34,
				caseState: 'extracted',
				finish: 'forged',
				ctScan: false,
				fragment: 'off',
				pinOffsetMm: 1.1,
				retroPlanet: 'off',
				train: 'all',
				xray: false,
				explode: 0.32,
				speedIdx: 5,
				playing: true,
				cam: { pos: [-0.20, 1.82, 2.04], target: [0.05, 1.05, 0.06] },
				target: biTarget('gear', '⚗️ Geometría Circular Uniforme en Bronce (b1)', '⚗️ Uniform Circular Geometry in Bronze (b1)', 'b1')
			},
			{
				at: 0.50,
				atEs: 0.53,
				atEn: 0.47,
				rotY: 0.42,
				explode: 0.42,
				train: 'cosmos',
				cam: { pos: [-0.24, 1.80, 1.96], target: [0.04, 1.04, 0.06] },
				target: biTarget('gear', '🪐 Epiciclos y Excéntricas Helenísticas', '🪐 Hellenistic Epicycles & Eccentrics', 'cosmos_sun63')
			}
		]
	}),
	biStep({
		id: 'act3-02',
		roman: 'II',
		gr: 'ΙΠΠΑΡΧΟΣ · ΕΚΚΕΝΤΡΟΝ 1,1 MM',
		es: {
			title: 'Experimento I: El Pasador de 1,1 mm de Hiparco (k1 / k2)',
			shortTitle: 'Acto III · II: Anomalía de Hiparco (1,1 mm)',
			audio: './audio/act3-02.mp3',
			fallbackDuration: 46.70,
			segments: [
				{ at: 0.0, text: 'Primer experimento: la anomalía lunar de Hiparco. En el eje inferior del bastidor, la rueda k1 empuja a su gemela k2 mediante un diminuto pasador desplazado apenas un milímetro con uno respecto al centro.' },
				{ at: 0.46, text: 'Observa qué ocurre al duplicar o anular esa excentricidad en el laboratorio: con un milímetro con uno, la aguja lunar se adelanta y atrasa casi seis grados frente a una Luna uniforme, reproduciendo con asombrosa exactitud su carrera entre el perigeo y el apogeo.' }
			]
		},
		en: {
			title: 'Experiment I: Hipparchus’ 1.1 mm Pin-and-Slot (k1 / k2)',
			shortTitle: 'Act III · II: Hipparchus’ 1.1 mm Offset',
			audio: './audio/en/act3-02.mp3',
			fallbackDuration: 35.11,
			segments: [
				{ at: 0.0, text: 'First experiment: Hipparchus’ lunar anomaly. Deep on the lower arbor, gear k1 drives its twin k2 through a miniature pin offset by just 1.1 millimetres from the axis.' },
				{ at: 0.47, text: 'Watch what happens as we vary that eccentricity: at 1.1 millimetres, the lunar pointer surges ahead and falls behind a uniform Moon by nearly six degrees, faithfully reproducing its true acceleration from perigee to apogee.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.08,
				rotY: 0.44,
				caseState: 'extracted',
				train: 'lunar',
				xray: false,
				explode: 0.50,
				pinOffsetMm: 1.1,
				retroPlanet: 'off',
				speedIdx: 5,
				playing: true,
				cam: { pos: [-0.22, 1.70, 1.80], target: [0.02, 0.96, 0.04] },
				target: biTarget('gear', '⚙ Pasador Excéntrico k1/k2 · 1,1 mm original', '⚙ Eccentric Pin-and-Slot k1/k2 · 1.1 mm original', 'k1')
			},
			{
				at: 0.46,
				atEs: 0.46,
				atEn: 0.47,
				pinOffsetMm: 2.2,
				rotY: 0.46,
				explode: 0.56,
				cam: { pos: [-0.20, 1.68, 1.74], target: [0.02, 0.95, 0.04] },
				target: biTarget('gear', '⚡ Demostración: Excentricidad ×2 (2,2 mm → ±11,6°)', '⚡ Live Demo: 2× Eccentricity (2.2 mm → ±11.6°)', 'k2')
			},
			{
				at: 0.78,
				pinOffsetMm: 1.1,
				rotY: 0.14,
				explode: 0.06,
				cam: { pos: [0.10, 1.74, 1.86], target: [0.04, 1.05, 0.08] },
				target: biTarget('moonBall', '🌗 Restaurado 1,1 mm · ±5,7° anomalía de Hiparco', '🌗 Restored 1.1 mm · ±5.7° Hipparchus anomaly')
			}
		]
	}),
	biStep({
		id: 'act3-03',
		roman: 'III',
		gr: 'ΑΡΗΣ · ΣΤΗΡΙΓΜΟΣ ΚΑΙ ΠΡΟΠΟΔΙΣΜΟΣ',
		es: {
			title: 'Experimento II: El Lazo Retrógrado de Marte (133 / 284)',
			shortTitle: 'Acto III · III: Lazo Retrógrado de Marte',
			audio: './audio/act3-03.mp3',
			fallbackDuration: 44.42,
			segments: [
				{ at: 0.0, text: 'Segundo experimento: las estaciones y retrogradaciones planetarias. Durante meses Marte avanza hacia oriente entre las constelaciones, pero al acercarse a la oposición parece detenerse, retroceder y trazar un lazo luminoso en el cielo.' },
				{ at: 0.51, text: 'Mira el tren frontal reconstruido con ciento treinta y tres ciclos sinódicos en doscientos ochenta y cuatro años: cuando el epiciclo resta velocidad al deferente, la aguja de bronce invierte su giro exactamente igual que el planeta rojo bajo la cúpula.' }
			]
		},
		en: {
			title: 'Experiment II: Mars’ Epicyclic Retrograde Loop (133 / 284)',
			shortTitle: 'Act III · III: Mars’ Retrograde Loop',
			audio: './audio/en/act3-03.mp3',
			fallbackDuration: 35.95,
			segments: [
				{ at: 0.0, text: 'Second experiment: planetary stations and retrograde motion. For months Mars marches eastward through the constellations, yet near opposition it appears to halt, reverse course, and trace a fiery loop across the sky.' },
				{ at: 0.49, text: 'Observe the front planetary train geared for 133 synodic cycles in 284 years: when the epicycle’s backward sweep overtakes the deferent, the bronze pointer reverses direction in unison with the Red Planet overhead.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: 0.18,
				caseState: 'extracted',
				train: 'cosmos',
				xray: false,
				explode: 0.18,
				pinOffsetMm: 1.1,
				retroPlanet: 'mars',
				cam: { pos: [0.22, 1.84, 2.18], target: [0.04, 1.14, 0.0] },
				target: biTarget('pointer', '🔴 Lazo Retrógrado de Marte (Estación I → II)', '🔴 Mars Retrograde S-Loop (Station I → II)', 'mars')
			},
			{
				at: 0.50,
				atEs: 0.51,
				atEn: 0.49,
				rotY: 0.38,
				explode: 0.38,
				cam: { pos: [-0.22, 1.80, 1.96], target: [0.04, 1.05, 0.06] },
				target: biTarget('gear', '⚙ Epiciclo de Marte (133/284) invirtiendo el giro', '⚙ Mars Epicycle (133/284) reversing the pointer', 'epi_mars')
			}
		]
	}),
	biStep({
		id: 'act3-04',
		roman: 'IV',
		gr: 'ΣΑΡΟΣ · ΙΒ ΑΥΓΟΥΣΤΟΥ 2026',
		es: {
			title: 'Experimento III: Del 205 a.C. al Eclipse del 12 de Agosto de 2026',
			shortTitle: 'Acto III · IV: Eclipse del 12 Ago 2026',
			audio: './audio/act3-04.mp3',
			fallbackDuration: 42.19,
			segments: [
				{ at: 0.0, text: 'Tercer experimento: la prueba de los siglos. Desde la época helenística del mecanismo, en el año doscientos cinco antes de nuestra era, hasta el doce de agosto de dos mil veintiséis transcurren exactamente ciento veintitrés ciclos babilónicos del Saros.' },
				{ at: 0.53, text: 'Alza la mirada: el mismo engranaje de doscientas veintitrés lunas enciende hoy la corona del gran eclipse total sobre España y el Mediterráneo. Abre ahora el Laboratorio Celeste y experimenta libremente con las leyes del cosmos.' }
			]
		},
		en: {
			title: 'Experiment III: From 205 BC to the 12 August 2026 Eclipse',
			shortTitle: 'Act III · IV: 12 Aug 2026 Solar Eclipse',
			audio: './audio/en/act3-04.mp3',
			fallbackDuration: 39.07,
			segments: [
				{ at: 0.0, text: 'Third experiment: the test of twenty-one centuries. From the mechanism’s Hellenistic epoch in 205 BC to the 12th of August 2026, almost 123 Babylonian Saros cycles unfold.' },
				{ at: 0.50, text: 'Lift your gaze: the very same 223-lunation gear train ignites the corona of the great total solar eclipse across Spain and the Mediterranean. The Celestial Laboratory is now open before you: test the laws of the cosmos yourself.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: Math.PI,
				caseState: 'extracted',
				train: 'saros',
				xray: false,
				explode: 0.0,
				retroPlanet: 'off',
				speedIdx: 4,
				playing: true,
				cam: { pos: [-0.10, 1.66, 1.80], target: [0.02, 0.94, 0.06] },
				target: biTarget('saros', '🌑 123 Ciclos del Saros (205 a.C. → 2026 d.C.)', '🌑 123 Saros Cycles (205 BC → AD 2026)')
			},
			{
				at: 0.53,
				atEs: 0.53,
				atEn: 0.50,
				rotY: 0,
				eclipse2026: true,
				labOpen: true,
				cam: { pos: [0.42, 2.15, 2.45], lookAtSkySun: true },
				target: biTarget('skySun', '☀ Eclipse Total 12 Ago 2026 · España y Mediterráneo', '☀ Total Solar Eclipse 12 Aug 2026 · Spain & Mediterranean')
			}
		]
	})
];

/* ------------------------------------------------------------------ */
/*  Acto IV: 2.100 Años de Computación Transparente y Legado Abierto   */
/* ------------------------------------------------------------------ */
export const ACT4_STEPS = [
	biStep({
		id: 'act4-01',
		roman: 'I',
		gr: 'ΣΦΑΙΡΑ ΑΡΧΙΜΗΔΟΥΣ · ΚΙΚΕΡΩΝ (212 A.C.)',
		es: {
			title: '212 a.C.: Las Esferas de Siracusa y el Testimonio de Cicerón',
			shortTitle: 'Acto IV · I: Las Esferas de Cicerón (212 a.C.)',
			audio: './audio/act4-01.mp3',
			fallbackDuration: 43.94,
			segments: [
				{ at: 0.0, text: 'Cuando Siracusa cayó en el año doscientos doce antes de nuestra era, el general romano Marcelo se llevó a Roma como único botín personal dos esferas celestes mecánicas salidas de mis manos.' },
				{ at: 0.44, text: 'Un siglo más tarde, Marco Tulio Cicerón relató maravillado cómo aquel bronce reproducía con un solo giro los caminos desiguales del Sol, la Luna y los cinco planetas: por primera vez, una ley matemática se volvía tangible.' }
			]
		},
		en: {
			title: '212 BC: The Spheres of Syracuse & Cicero’s Witness',
			shortTitle: 'Act IV · I: Cicero’s Spheres (212 BC)',
			audio: './audio/en/act4-01.mp3',
			fallbackDuration: 34.63,
			segments: [
				{ at: 0.0, text: 'When Syracuse fell in 212 BC, the Roman general Marcellus claimed as his sole personal spoils two mechanical celestial spheres crafted by my own hands.' },
				{ at: 0.44, text: 'Over a century later, Marcus Tullius Cicero marvelled at how a single revolution in bronze reproduced the unequal motions of the Sun, the Moon, and the five planets: for the first time in history, mathematical law had become tangible.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 1.95,
				rotY: -0.40,
				caseState: 'extracted',
				finish: 'forged',
				ctScan: false,
				fragment: 'off',
				pinOffsetMm: 1.1,
				retroPlanet: 'off',
				labOpen: false,
				train: 'solar',
				xray: false,
				explode: 0.18,
				speedIdx: 5,
				playing: true,
				cam: { pos: [0.34, 1.80, 2.04], target: [0.10, 1.05, 0.06] },
				target: biTarget('crank', '🏛️ Un solo giro mueve el Sol, la Luna y 5 planetas (Cicerón)', '🏛️ One revolution drives Sun, Moon & 5 planets (Cicero)')
			},
			{
				at: 0.44,
				atEs: 0.44,
				atEn: 0.44,
				rotY: 0.36,
				train: 'cosmos',
				explode: 0.38,
				cam: { pos: [-0.22, 1.80, 1.98], target: [0.04, 1.05, 0.06] },
				target: biTarget('gear', '🪐 De Re Publica I.14 · Ley matemática hecha bronce', '🪐 De Re Publica I.14 · Mathematical law cast in bronze', 'cosmos_sun63')
			}
		]
	}),
	biStep({
		id: 'act4-02',
		roman: 'II',
		gr: 'ΒΥΖΑΝΤΙΟΝ · ΑΛ-ΜΠΙΡΟΥΝΙ · ΑΣΤΡΑΡΙΟΝ',
		es: {
			title: 'El Hilo Dorado: De Bizancio y Al-Biruni al Astrarium de Dondi',
			shortTitle: 'Acto IV · II: Bizancio, Al-Biruni y Dondi',
			audio: './audio/act4-02.mp3',
			fallbackDuration: 43.58,
			segments: [
				{ at: 0.0, text: 'Al hundirse la nave de Anticitera hacia el año sesenta antes de nuestra era, pareció perderse para siempre la cumbre de aquella mecánica diferencial. Sin embargo, un hilo subterráneo mantuvo viva la llama.' },
				{ at: 0.48, text: 'Desde el calendario bizantino de engranajes del siglo sexto y el astrolabio mecánico descrito por Al-Biruni hacia el año mil, hasta el Astrarium europeo de Giovanni Dondi en el siglo catorce, el sueño de computar el cielo renació en cada civilización.' }
			]
		},
		en: {
			title: 'The Golden Thread: Byzantium, Al-Biruni & Dondi’s Astrarium',
			shortTitle: 'Act IV · II: Byzantium, Al-Biruni & Dondi',
			audio: './audio/en/act4-02.mp3',
			fallbackDuration: 33.84,
			segments: [
				{ at: 0.0, text: 'When the Antikythera vessel sank around 60 BC, the pinnacle of Hellenistic differential gearing seemed lost to the abyss. Yet a hidden thread kept the tradition alive.' },
				{ at: 0.42, text: 'From the sixth-century Byzantine geared sundial-calendar and Abu Rayhan al-Biruni’s geared astrolabe around the year one thousand, to Giovanni Dondi’s fourteenth-century Astrarium, the quest to compute the heavens endured across civilizations.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: 0.42,
				caseState: 'extracted',
				finish: 'shipwreck',
				train: 'lunar',
				xray: false,
				explode: 0.42,
				speedIdx: 5,
				playing: true,
				cam: { pos: [-0.22, 1.76, 1.90], target: [0.03, 1.00, 0.05] },
				target: biTarget('gear', '🌊 60 a.C. → s. VI d.C. · Tradición de ruedas dentadas', '🌊 60 BC → 6th c. AD · Surviving geared-calendar lineage', 'd2')
			},
			{
				at: 0.46,
				atEs: 0.48,
				atEn: 0.42,
				finish: 'forged',
				rotY: 0.16,
				train: 'metonic',
				explode: 0.14,
				cam: { pos: [0.16, 1.76, 1.90], target: [0.04, 1.05, 0.08] },
				target: biTarget('moonBall', '✨ Al-Biruni (~1000 d.C.) y Giovanni Dondi (1364)', '✨ Al-Biruni (~AD 1000) & Giovanni Dondi (1364)')
			}
		]
	}),
	biStep({
		id: 'act4-03',
		roman: 'III',
		gr: 'ΑΛΓΟΡΙΘΜΟΣ ΔΙΑΦΑΝΗΣ · ΕΠΙΣΤΗΜΗ ΑΝΟΙΚΤΗ',
		es: {
			title: 'Computación Transparente: Cuando Cada Diente es Auditable',
			shortTitle: 'Acto IV · III: Computación Transparente',
			audio: './audio/act4-03.mp3',
			fallbackDuration: 45.98,
			segments: [
				{ at: 0.0, text: 'Contempla ahora el mecanismo abierto de par en par. A diferencia de los oráculos opacos, aquí no existe caja negra: cada proporción, desde doscientos cincuenta y cuatro entre diecinueve hasta doscientos veintitrés, está tallada a la vista en dientes que cualquiera puede contar y auditar.' },
				{ at: 0.69, text: 'Esa transparencia radical, que distingue con honestidad qué bronce sobrevivió al mar y qué parte es hipótesis científica, constituye la lección más actual de Grecia para la era de los algoritmos.' }
			]
		},
		en: {
			title: 'Transparent Computation: Every Tooth Open to Audit',
			shortTitle: 'Act IV · III: Transparent Computation',
			audio: './audio/en/act4-03.mp3',
			fallbackDuration: 39.24,
			segments: [
				{ at: 0.0, text: 'Behold the mechanism unfolded in full transparency. Unlike an opaque oracle, there is no black box here: every ratio, from 254 over 19 to 223, is cut openly into bronze teeth that any observer may count, test, and verify.' },
				{ at: 0.63, text: 'This radical auditability—honestly distinguishing surviving archaeological bronze from testable scientific hypothesis—is antiquity’s most vital lesson for our own age of algorithms.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.02,
				rotY: 0.46,
				caseState: 'extracted',
				train: 'all',
				xray: true,
				explode: 0.80,
				speedIdx: 5,
				playing: true,
				cam: { pos: [-0.28, 1.88, 2.26], target: [0.05, 1.05, 0.04] },
				target: biTarget('gear', '🔬 Sin caja negra · Proporciones 254/19 y 223 a la vista', '🔬 Zero black box · Ratios 254/19 & 223 open to inspection', 'e3')
			},
			{
				at: 0.66,
				atEs: 0.69,
				atEn: 0.63,
				xray: false,
				evidence: true,
				rotY: 0.38,
				explode: 0.48,
				cam: { pos: [-0.24, 1.82, 2.04], target: [0.04, 1.04, 0.05] },
				target: biTarget('gear', '🟢 Evidencia física vs. 🔵 Hipótesis científica auditable', '🟢 Physical evidence vs. 🔵 Testable scientific hypothesis', 'b1')
			}
		]
	}),
	biStep({
		id: 'act4-04',
		roman: 'IV',
		gr: 'ΛΑΜΠΑΣ ΣΥΡΑΚΟΥΣΩΝ ΚΑΙ ΑΝΤΙΚΥΘΗΡΩΝ',
		es: {
			title: 'La Antorcha Abierta: Cita y Comparte tu Instante del Cosmos',
			shortTitle: 'Acto IV · IV: La Antorcha Abierta',
			audio: './audio/act4-04.mp3',
			fallbackDuration: 41.40,
			segments: [
				{ at: 0.0, text: 'Veintiún siglos nos contemplan bajo esta cúpula del Egeo, donde pasado y futuro dialogan de igual a igual. Cada época que interroga al firmamento con rigor y apertura engrandece la libertad humana.' },
				{ at: 0.56, text: 'Ahora puedes capturar y compartir mediante un enlace permanente cualquier fecha, eclipse, fragmento o experimento que hayas descubierto aquí. La antorcha de Siracusa y Anticitera queda en tus manos.' }
			]
		},
		en: {
			title: 'The Open Torch: Cite & Share Your Moment of the Cosmos',
			shortTitle: 'Act IV · IV: The Open Torch',
			audio: './audio/en/act4-04.mp3',
			fallbackDuration: 35.42,
			segments: [
				{ at: 0.0, text: 'Twenty-one centuries meet beneath this Aegean dome, uniting ancient geometry with open digital inquiry. Every generation that questions the cosmos with rigour and candour enlarges human understanding.' },
				{ at: 0.53, text: 'You may now capture and share a permanent citation link to any celestial date, eclipse, fragment, or experiment you explore here. The torch of Syracuse and Antikythera is yours to carry forward.' }
			]
		},
		cues: [
			{
				at: 0.0,
				scale: 2.05,
				rotY: 0.24,
				caseState: 'extracted',
				evidence: false,
				finish: 'forged',
				train: 'all',
				xray: false,
				explode: 0.24,
				speedIdx: 5,
				playing: true,
				cam: { pos: [0.24, 1.84, 2.14], target: [0.08, 1.08, 0.06] },
				target: biTarget('egypt', '🏛️ 2.100 años de ciencia abierta · Siracusa y Anticitera', '🏛️ 2,100 years of open inquiry · Syracuse & Antikythera')
			},
			{
				at: 0.54,
				atEs: 0.56,
				atEn: 0.53,
				rotY: -0.36,
				explode: 0.14,
				cam: { pos: [0.36, 1.84, 2.12], target: [0.12, 1.06, 0.06] },
				target: biTarget('crank', '🔗 Pulsa «Citar / Compartir» (U) o toma la manivela', '🔗 Click “Cite / Share” (U) or take the crank in hand')
			}
		]
	})
];

export const MASTERCLASS_ACTS = {
	act1: { id: 'act1', roman: 'I', totalRoman: 'VIII', steps: MASTERCLASS_STEPS },
	act2: { id: 'act2', roman: 'II', totalRoman: 'VI', steps: ACT2_STEPS },
	act3: { id: 'act3', roman: 'III', totalRoman: 'IV', steps: ACT3_STEPS },
	act4: { id: 'act4', roman: 'IV', totalRoman: 'IV', steps: ACT4_STEPS }
};

/* ------------------------------------------------------------------ */
/*  Shaders GLSL: Proyección Holográfica 2D + Cono Volumétrico         */
/* ------------------------------------------------------------------ */
const PORTRAIT_VERT = /* glsl */ `
	uniform float uTime;
	varying vec2 vUv;
	varying vec3 vWorldPos;

	void main() {
		vUv = uv;
		vec3 pos = position;
		// Micro-oscilación óptica holográfica sutil
		float glitch = step(0.988, sin(uTime * 19.0 + uv.y * 14.0)) * 0.0028;
		pos.x += glitch * sin(uTime * 88.0);
		vec4 wp = modelMatrix * vec4(pos, 1.0);
		vWorldPos = wp.xyz;
		gl_Position = projectionMatrix * viewMatrix * wp;
	}
`;

const PORTRAIT_FRAG = /* glsl */ `
	uniform sampler2D uMap;
	uniform float uTime;
	uniform float uVoice;
	uniform float uReveal;
	uniform float uHasMap;

	varying vec2 vUv;
	varying vec3 vWorldPos;

	void main() {
		// Barrido láser ascendente de materialización
		if (vUv.y > uReveal) discard;

		// Máscara elíptica suave para que la imagen 2D flote como holograma puro sin esquinas cuadradas
		vec2 d = (vUv - vec2(0.5, 0.52)) * vec2(2.08, 2.02);
		float r = length(d);
		float edgeMask = 1.0 - smoothstep(0.74, 0.99, r);
		float bottomFade = smoothstep(0.0, 0.16, vUv.y);
		float shapeAlpha = edgeMask * bottomFade;
		if (shapeAlpha < 0.01) discard;

		// Muestreo con sutil aberración cromática holográfica en los bordes
		float ca = (0.0022 + 0.0025 * uVoice) * smoothstep(0.35, 0.95, r);
		vec3 texCol = vec3(0.18, 0.72, 0.95);
		if (uHasMap > 0.5) {
			float cr = texture2D(uMap, vUv + vec2(ca, 0.0)).r;
			float cg = texture2D(uMap, vUv).g;
			float cb = texture2D(uMap, vUv - vec2(ca, 0.0)).b;
			texCol = vec3(cr, cg, cb);
		}

		// Mantiene el rostro de nuestro Arquímedes nítido y reconocible, bañado en aura holográfica cian/oro
		float luma = dot(texCol, vec3(0.299, 0.587, 0.114));
		vec3 holoTint = mix(vec3(0.22, 0.84, 1.0), vec3(0.98, 0.85, 0.52), smoothstep(0.45, 0.9, luma));
		vec3 col = mix(texCol * 1.08, holoTint * (0.45 + 0.85 * luma), 0.24);

		// Líneas de barrido horizontales muy finas + onda armónica ascendente
		float scan = 0.90 + 0.10 * sin(vUv.y * 230.0 - uTime * 6.5);
		float wave = smoothstep(0.84, 1.0, sin(vUv.y * 9.0 - uTime * 2.2));
		col *= scan;
		col += vec3(0.34, 0.88, 1.0) * wave * 0.14;

		// Aura perimetral reactiva a la voz de Arquímedes
		float rimRing = smoothstep(0.64, 0.84, r) * (1.0 - smoothstep(0.84, 0.98, r));
		vec3 auraCol = mix(vec3(0.32, 0.90, 1.0), vec3(0.98, 0.86, 0.48), 0.35 + 0.55 * uVoice);
		col += auraCol * rimRing * (0.65 + 1.15 * uVoice);
		col += vec3(0.22, 0.76, 0.96) * uVoice * 0.12 * luma;

		// Frontera incandescente de materialización láser
		float edgeLaser = 1.0 - smoothstep(0.0, 0.06, uReveal - vUv.y);
		col += vec3(0.85, 0.98, 1.0) * edgeLaser * 1.85;

		float alpha = clamp((shapeAlpha * (0.86 + 0.12 * uVoice) + rimRing * 0.35 + edgeLaser * 0.55) * smoothstep(0.0, 0.1, uReveal), 0.0, 0.97);
		gl_FragColor = vec4(col, alpha);
	}
`;

const CONE_VERT = /* glsl */ `
	varying vec2 vUv;
	varying vec3 vNormalW;
	varying vec3 vWorldPos;
	void main() {
		vUv = uv;
		vec4 wp = modelMatrix * vec4(position, 1.0);
		vWorldPos = wp.xyz;
		vNormalW = normalize(mat3(modelMatrix) * normal);
		gl_Position = projectionMatrix * viewMatrix * wp;
	}
`;

const CONE_FRAG = /* glsl */ `
	uniform float uTime;
	uniform float uReveal;
	uniform float uVoice;
	varying vec2 vUv;
	varying vec3 vNormalW;
	varying vec3 vWorldPos;
	void main() {
		vec3 V = normalize(cameraPosition - vWorldPos);
		float edge = pow(abs(dot(normalize(vNormalW), V)), 1.35);
		float vFade = (1.0 - vUv.y) * smoothstep(0.0, 0.12, vUv.y);
		float streaks = 0.75 + 0.25 * sin(vUv.x * 44.0 + uTime * 2.2) * sin(vUv.y * 28.0 - uTime * 4.5);
		vec3 col = mix(vec3(0.22, 0.82, 1.0), vec3(0.96, 0.82, 0.45), vUv.y * 0.55 + uVoice * 0.3);
		float a = edge * vFade * streaks * (0.20 + 0.16 * uVoice) * uReveal;
		gl_FragColor = vec4(col, a);
	}
`;

/* ------------------------------------------------------------------ */
/*  Utilidades de Canvas 2D seguras                                    */
/* ------------------------------------------------------------------ */
function wrapParagraph(ctx, text, maxW) {
	const words = text.split(/\s+/);
	const lines = [];
	let cur = '';
	for (const w of words) {
		const test = cur ? `${cur} ${w}` : w;
		if (ctx.measureText(test).width > maxW && cur) {
			lines.push(cur);
			cur = w;
		} else {
			cur = test;
		}
	}
	if (cur) lines.push(cur);
	return lines;
}

function paintFormulaCanvas(c, text, sub, color = '#6eeeff') {
	const ctx = c.getContext('2d');
	ctx.clearRect(0, 0, c.width, c.height);
	ctx.strokeStyle = color;
	ctx.lineWidth = 2;
	ctx.fillStyle = 'rgba(6, 18, 34, 0.42)';
	ctx.beginPath();
	ctx.roundRect(8, 12, 304, 88, 16);
	ctx.fill();
	ctx.stroke();

	ctx.fillStyle = color;
	ctx.font = `700 32px ${SERIF}`;
	ctx.textAlign = 'center';
	ctx.fillText(text, 160, 54);
	ctx.fillStyle = 'rgba(244, 216, 138, 0.88)';
	ctx.font = `600 19px ${SANS}`;
	ctx.fillText(sub, 160, 84, 286);
}

function makeFormulaSprite(text, subKey, color = '#6eeeff') {
	const c = document.createElement('canvas');
	c.width = 320;
	c.height = 112;
	paintFormulaCanvas(c, text, t(subKey), color);

	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	const mat = new THREE.SpriteMaterial({
		map: tex,
		transparent: true,
		blending: THREE.AdditiveBlending,
		depthWrite: false,
		opacity: 0.72
	});
	const sp = new THREE.Sprite(mat);
	sp.scale.set(0.28, 0.098, 1);
	sp.userData.canvas = c;
	sp.userData.formula = text;
	sp.userData.subKey = subKey;
	sp.userData.color = color;
	return sp;
}

/* ------------------------------------------------------------------ */
/*  Clase Principal: ArchimedesHologram                                */
/* ------------------------------------------------------------------ */
export class ArchimedesHologram {
	constructor(scene, hooks) {
		this.scene = scene;
		this.hooks = hooks;

		this.active = false;
		this.paused = false;
		this.actId = 'act1';
		this.stepIdx = 0;
		this.reveal = 0;
		this.revealTarget = 0;
		this.voiceEnergy = 0;
		this.clockTime = 0;
		this.isAR = false;

		this.stepElapsed = 0;
		this.stepDuration = 30;
		this.firedCues = new Set();
		this.mechRotYTarget = null;
		this.scaleTarget = null;
		this.usingFallbackSpeech = false;
		this.waitingAudioUnlock = false;
		this.autoAdvanceTimer = 0;

		// Director de cámara cinematográfico (solo escritorio/móvil; nunca en VR/AR)
		this.camGoalPos = null;
		this.camGoalTarget = null;
		this.camLookAtSkySun = false;
		this.userManualCamera = false;

		this.sharedUniforms = {
			uTime: { value: 0 },
			uVoice: { value: 0 },
			uReveal: { value: 0 }
		};

		this.root = new THREE.Group();
		this.root.name = 'archimedes-hologram';
		this.root.visible = false;
		this.scene.add(this.root);

		this.formulaSprites = [];

		this.buildEmitterPedestal();
		this.buildHologramPortrait2D();
		this.buildSacredGeometry();
		this.buildPointerBeamAndReticle();
		this.buildTourCartouche3D();
		this.initVoicePlayer();
		this.loadPortraitAvatar();

		// Vectores temporales reutilizables
		this._vA = new THREE.Vector3();
		this._vB = new THREE.Vector3();
		this._vC = new THREE.Vector3();
		this._vD = new THREE.Vector3();
		this.currentTargetWorld = new THREE.Vector3(0, 1.36, -1.0);
		this.smoothedTargetWorld = new THREE.Vector3(0, 1.36, -1.0);
		this.currentTargetLabel = '';
	}

	get currentAct() {
		return MASTERCLASS_ACTS[this.actId] || MASTERCLASS_ACTS.act1;
	}

	get currentSteps() {
		return this.currentAct.steps;
	}

	setAct(actId, startFromZero = true) {
		const nextId = MASTERCLASS_ACTS[actId] ? actId : 'act1';
		this.actId = nextId;
		this.stepIdx = 0;
		this.cartDirty = true;
		if (startFromZero) {
			if (!this.active) this.start(0);
			else this.goToStep(0, false);
		} else {
			this.notifyUI();
		}
	}

	toggleAct() {
		const order = ['act1', 'act2', 'act3', 'act4'];
		const next = order[(order.indexOf(this.actId) + 1) % order.length];
		this.setAct(next, true);
	}
	notifyUserCameraControl() {
		if (this.active) this.userManualCamera = true;
	}

	/** Libera el bloqueo de giro/escala/cámara cuando el visitante inspecciona fragmentos o epigrafía manualmente. */
	releasePoseLock() {
		this.mechRotYTarget = null;
		this.scaleTarget = null;
		this.camGoalPos = null;
		this.camGoalTarget = null;
		this.camLookAtSkySun = false;
		this.userManualCamera = true;
	}

	/* ---------------- 1. Pedestal Holoproyector ---------------- */
	buildEmitterPedestal() {
		this.pedestalGroup = new THREE.Group();
		this.root.add(this.pedestalGroup);

		const bronzeMat = new THREE.MeshStandardMaterial({
			color: 0x8b6734,
			metalness: 0.88,
			roughness: 0.32
		});
		const obsidianMat = new THREE.MeshStandardMaterial({
			color: 0x101624,
			metalness: 0.45,
			roughness: 0.22
		});
		const goldMat = new THREE.MeshStandardMaterial({
			color: 0xe6be62,
			metalness: 0.94,
			roughness: 0.22,
			emissive: 0x3b2800,
			emissiveIntensity: 0.35
		});

		this.floorColumn = new THREE.Group();
		const step1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.055, 32), obsidianMat);
		step1.position.y = 0.0275;
		const step2 = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.26, 0.05, 32), bronzeMat);
		step2.position.y = 0.08;
		const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.175, 0.38, 24), obsidianMat);
		shaft.position.y = 0.295;
		const ringBot = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.014, 10, 32), goldMat);
		ringBot.rotation.x = Math.PI / 2;
		ringBot.position.y = 0.11;
		const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.014, 10, 32), goldMat);
		ringTop.rotation.x = Math.PI / 2;
		ringTop.position.y = 0.48;
		this.floorColumn.add(step1, step2, shaft, ringBot, ringTop);
		this.pedestalGroup.add(this.floorColumn);

		this.emitterDisc = new THREE.Group();
		this.emitterDisc.position.y = 0.51;
		this.pedestalGroup.add(this.emitterDisc);

		const emitterBody = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.17, 0.065, 36), bronzeMat);
		this.emitterDisc.add(emitterBody);

		const inscrCanvas = document.createElement('canvas');
		inscrCanvas.width = 1024;
		inscrCanvas.height = 96;
		const ictx = inscrCanvas.getContext('2d');
		ictx.fillStyle = '#3b2910';
		ictx.fillRect(0, 0, 1024, 96);
		ictx.fillStyle = '#f8dc8c';
		ictx.font = `700 40px ${SERIF}`;
		ictx.textAlign = 'center';
		ictx.fillText('ΑΡΧΙΜΗΔΗΣ · ΣΥΡΑΚΟΥΣΙΟΣ · ΔΟΣ ΜΟΙ ΠΑ ΣΤΩ ·', 512, 62);
		const inscrTex = new THREE.CanvasTexture(inscrCanvas);
		inscrTex.colorSpace = THREE.SRGBColorSpace;
		inscrTex.wrapS = THREE.RepeatWrapping;
		this.inscrBand = new THREE.Mesh(
			new THREE.CylinderGeometry(0.238, 0.238, 0.032, 48, 1, true),
			new THREE.MeshStandardMaterial({ map: inscrTex, metalness: 0.75, roughness: 0.35 })
		);
		this.emitterDisc.add(this.inscrBand);

		const lens = new THREE.Mesh(
			new THREE.CircleGeometry(0.19, 40),
			new THREE.MeshBasicMaterial({ color: 0x48e5ff, transparent: true, opacity: 0.72 })
		);
		lens.rotation.x = -Math.PI / 2;
		lens.position.y = 0.034;
		this.emitterDisc.add(lens);

		this.voiceWaveRing = new THREE.Mesh(
			new THREE.RingGeometry(0.19, 0.228, 48),
			new THREE.MeshBasicMaterial({
				color: 0xf8dc88,
				side: THREE.DoubleSide,
				transparent: true,
				opacity: 0.65,
				blending: THREE.AdditiveBlending,
				depthWrite: false
			})
		);
		this.voiceWaveRing.rotation.x = -Math.PI / 2;
		this.voiceWaveRing.position.y = 0.042;
		this.emitterDisc.add(this.voiceWaveRing);

		this.holoLight = new THREE.PointLight(0x5ce6ff, 0, 2.6, 1.8);
		this.holoLight.position.set(0, 1.32, 0.15);
		this.root.add(this.holoLight);

		// Cono de proyección volumétrica
		this.coneMat = new THREE.ShaderMaterial({
			vertexShader: CONE_VERT,
			fragmentShader: CONE_FRAG,
			uniforms: {
				uTime: this.sharedUniforms.uTime,
				uReveal: this.sharedUniforms.uReveal,
				uVoice: this.sharedUniforms.uVoice
			},
			transparent: true,
			side: THREE.DoubleSide,
			blending: THREE.AdditiveBlending,
			depthWrite: false
		});
		this.coneMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.17, 1.15, 36, 1, true), this.coneMat);
		this.coneMesh.position.y = 1.12;
		this.coneMesh.renderOrder = 3;
		this.root.add(this.coneMesh);

		// Motas de luz helicoidales ascendentes
		const N = 64;
		const pos = new Float32Array(N * 3);
		this.moteSeeds = [];
		for (let i = 0; i < N; i++) {
			this.moteSeeds.push({
				ang: Math.random() * TAU,
				rad: 0.10 + Math.random() * 0.28,
				speed: 0.16 + Math.random() * 0.24,
				phase: Math.random()
			});
		}
		this.moteGeo = new THREE.BufferGeometry();
		this.moteGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
		this.motes = new THREE.Points(
			this.moteGeo,
			new THREE.PointsMaterial({
				color: 0x9ef3ff,
				size: 0.015,
				transparent: true,
				opacity: 0.68,
				blending: THREE.AdditiveBlending,
				depthWrite: false
			})
		);
		this.motes.renderOrder = 6;
		this.root.add(this.motes);
	}

	/* ---------------- 2. Proyección Holográfica 2D de Nuestro Arquímedes ---------------- */
	buildHologramPortrait2D() {
		this.portraitPivot = new THREE.Group();
		this.portraitPivot.position.set(0, 1.38, 0.02);
		this.root.add(this.portraitPivot);

		this.portraitUniforms = {
			uMap: { value: null },
			uHasMap: { value: 0.0 },
			uTime: this.sharedUniforms.uTime,
			uVoice: this.sharedUniforms.uVoice,
			uReveal: this.sharedUniforms.uReveal
		};

		this.portraitMat = new THREE.ShaderMaterial({
			vertexShader: PORTRAIT_VERT,
			fragmentShader: PORTRAIT_FRAG,
			uniforms: this.portraitUniforms,
			transparent: true,
			side: THREE.DoubleSide,
			depthWrite: false
		});

		// Plano holográfico 2D de nuestro Arquímedes (0.74 × 0.74 m)
		this.portraitMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.74, 16, 16), this.portraitMat);
		this.portraitMesh.renderOrder = 5;
		this.portraitPivot.add(this.portraitMesh);

		// Doble halo astrolabio fino alrededor del retrato 2D que palpita con su voz
		this.portraitOuterRing = new THREE.Mesh(
			new THREE.RingGeometry(0.355, 0.366, 64),
			new THREE.MeshBasicMaterial({
				color: 0x62ecff,
				side: THREE.DoubleSide,
				transparent: true,
				opacity: 0.62,
				blending: THREE.AdditiveBlending,
				depthWrite: false
			})
		);
		this.portraitOuterRing.position.z = -0.01;
		this.portraitOuterRing.renderOrder = 4;

		this.portraitInnerRing = new THREE.Mesh(
			new THREE.RingGeometry(0.376, 0.383, 64),
			new THREE.MeshBasicMaterial({
				color: 0xf6d884,
				side: THREE.DoubleSide,
				transparent: true,
				opacity: 0.48,
				blending: THREE.AdditiveBlending,
				depthWrite: false
			})
		);
		this.portraitInnerRing.position.z = -0.015;
		this.portraitInnerRing.renderOrder = 4;

		this.portraitPivot.add(this.portraitOuterRing, this.portraitInnerRing);

		// Nodo emisor del haz puntero láser (en el flanco izquierdo del retrato orientado al mecanismo)
		this.beamOrigin = new THREE.Object3D();
		this.beamOrigin.position.set(-0.27, -0.08, 0.04);
		this.portraitPivot.add(this.beamOrigin);

		this.beamEmitterGem = new THREE.Mesh(
			new THREE.SphereGeometry(0.016, 14, 12),
			new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
		);
		this.beamEmitterGem.renderOrder = 7;
		this.beamOrigin.add(this.beamEmitterGem);
	}

	/* ---------------- 3. Geometría Sagrada de Siracusa ---------------- */
	buildSacredGeometry() {
		this.haloGroup = new THREE.Group();
		this.haloGroup.position.set(0, 1.40, -0.14);
		this.root.add(this.haloGroup);

		const cyanLineMat = new THREE.LineBasicMaterial({
			color: 0x58e6ff,
			transparent: true,
			opacity: 0.36,
			blending: THREE.AdditiveBlending
		});
		const goldLineMat = new THREE.LineBasicMaterial({
			color: 0xf6d884,
			transparent: true,
			opacity: 0.42,
			blending: THREE.AdditiveBlending
		});

		this.tombEmblem = new THREE.Group();
		const R = 0.42;
		const cylEdges = new THREE.EdgesGeometry(new THREE.CylinderGeometry(R, R, R * 1.85, 28, 1, true));
		this.tombEmblem.add(new THREE.LineSegments(cylEdges, goldLineMat));
		for (let i = 0; i < 3; i++) {
			const pts = [];
			for (let k = 0; k <= 64; k++) {
				const a = (k / 64) * TAU;
				pts.push(new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0));
			}
			const loop = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cyanLineMat);
			if (i === 1) loop.rotation.y = Math.PI / 2;
			if (i === 2) loop.rotation.x = Math.PI / 2;
			this.tombEmblem.add(loop);
		}
		this.haloGroup.add(this.tombEmblem);

		const spiralPts = [];
		for (let k = 0; k <= 130; k++) {
			const th = (k / 130) * 4.5 * Math.PI;
			const r = 0.012 * th;
			spiralPts.push(new THREE.Vector3(Math.cos(th) * r, Math.sin(th) * r, 0));
		}
		this.archSpiral = new THREE.Line(new THREE.BufferGeometry().setFromPoints(spiralPts), goldLineMat);
		this.archSpiral.position.set(0.38, 0.28, -0.02);
		this.haloGroup.add(this.archSpiral);

		const formulas = [
			['V = ⅔ πr³', 'holoSphereSub', [-0.40, 0.34, 0.0], '#6eeeff'],
			['254 : 19', 'holoMetonicSub', [0.42, -0.06, 0.02], '#f6d884']
		];
		for (const [f, sub, [x, y, z], col] of formulas) {
			const sp = makeFormulaSprite(f, sub, col);
			sp.position.set(x, y, z);
			sp.userData.baseY = y;
			this.haloGroup.add(sp);
			this.formulaSprites.push(sp);
		}
	}

	/* ---------------- 4. Haz Puntero Coherente y Retícula 3D ---------------- */
	buildPointerBeamAndReticle() {
		this.beamGroup = new THREE.Group();
		this.beamGroup.visible = false;
		this.scene.add(this.beamGroup);

		const beamGeo = new THREE.BufferGeometry().setFromPoints([
			new THREE.Vector3(0, 0, 0),
			new THREE.Vector3(0, 0, 1)
		]);
		this.beamLine = new THREE.Line(
			beamGeo,
			new THREE.LineBasicMaterial({
				color: 0xffdf85,
				transparent: true,
				opacity: 0.85,
				blending: THREE.AdditiveBlending
			})
		);
		this.beamLine.frustumCulled = false;
		this.beamGroup.add(this.beamLine);

		const P_COUNT = 14;
		const pArr = new Float32Array(P_COUNT * 3);
		this.beamParticlesGeo = new THREE.BufferGeometry();
		this.beamParticlesGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
		this.beamParticles = new THREE.Points(
			this.beamParticlesGeo,
			new THREE.PointsMaterial({
				color: 0x72f2ff,
				size: 0.022,
				transparent: true,
				opacity: 0.9,
				blending: THREE.AdditiveBlending,
				depthWrite: false
			})
		);
		this.beamParticles.frustumCulled = false;
		this.beamGroup.add(this.beamParticles);

		this.reticle = new THREE.Group();
		this.reticleOuter = new THREE.Mesh(
			new THREE.RingGeometry(0.036, 0.044, 36),
			new THREE.MeshBasicMaterial({
				color: 0xffdf85,
				side: THREE.DoubleSide,
				transparent: true,
				opacity: 0.92,
				blending: THREE.AdditiveBlending,
				depthWrite: false
			})
		);
		this.reticleInner = new THREE.Mesh(
			new THREE.RingGeometry(0.016, 0.021, 24),
			new THREE.MeshBasicMaterial({
				color: 0x62eeff,
				side: THREE.DoubleSide,
				transparent: true,
				opacity: 0.88,
				blending: THREE.AdditiveBlending,
				depthWrite: false
			})
		);
		this.reticle.add(this.reticleOuter, this.reticleInner);
		this.reticle.renderOrder = 8;
		this.beamGroup.add(this.reticle);

		this.calloutCanvas = document.createElement('canvas');
		this.calloutCanvas.width = 640;
		this.calloutCanvas.height = 96;
		this.calloutTex = new THREE.CanvasTexture(this.calloutCanvas);
		this.calloutTex.colorSpace = THREE.SRGBColorSpace;
		this.calloutSprite = new THREE.Sprite(
			new THREE.SpriteMaterial({
				map: this.calloutTex,
				transparent: true,
				depthTest: false,
				depthWrite: false
			})
		);
		this.calloutSprite.scale.set(0.42, 0.063, 1);
		this.calloutSprite.renderOrder = 9;
		this.beamGroup.add(this.calloutSprite);
	}

	drawCalloutBadge(label) {
		if (this.currentTargetLabel === label) return;
		this.currentTargetLabel = label;
		const c = this.calloutCanvas, ctx = c.getContext('2d');
		ctx.clearRect(0, 0, c.width, c.height);
		if (!label) {
			this.calloutTex.needsUpdate = true;
			return;
		}
		ctx.fillStyle = 'rgba(7, 13, 28, 0.88)';
		ctx.strokeStyle = 'rgba(246, 216, 132, 0.85)';
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.roundRect(8, 10, c.width - 16, c.height - 20, 22);
		ctx.fill();
		ctx.stroke();

		ctx.fillStyle = '#fff5d6';
		ctx.font = `700 26px ${SANS}`;
		ctx.textAlign = 'center';
		ctx.fillText(label, c.width / 2, 58, c.width - 44);
		this.calloutTex.needsUpdate = true;
	}

	/* ---------------- 5. Cartela Espacial 3D Interactiva ---------------- */
	buildTourCartouche3D() {
		this.cartW = 1024;
		this.cartH = 540;
		this.cartCanvas = document.createElement('canvas');
		this.cartCanvas.width = this.cartW;
		this.cartCanvas.height = this.cartH;
		this.cartCtx = this.cartCanvas.getContext('2d');
		this.cartTex = new THREE.CanvasTexture(this.cartCanvas);
		this.cartTex.colorSpace = THREE.SRGBColorSpace;
		this.cartTex.anisotropy = 8;

		this.cartPhysW = 0.62;
		this.cartPhysH = (0.62 * this.cartH) / this.cartW;

		this.cartoucheGroup = new THREE.Group();
		this.cartoucheGroup.position.set(-0.08, 0.72, 0.36);
		this.cartoucheGroup.rotation.x = -0.34;
		this.cartoucheGroup.rotation.y = -0.14;
		this.root.add(this.cartoucheGroup);

		this.cartoucheMesh = new THREE.Mesh(
			new THREE.PlaneGeometry(this.cartPhysW, this.cartPhysH),
			new THREE.MeshBasicMaterial({ map: this.cartTex, transparent: true })
		);
		this.cartoucheMesh.name = 'archimedes-cartouche';
		this.cartoucheMesh.renderOrder = 6;
		this.cartoucheGroup.add(this.cartoucheMesh);

		const backing = new THREE.Mesh(
			new THREE.BoxGeometry(this.cartPhysW + 0.016, this.cartPhysH + 0.016, 0.006),
			new THREE.MeshStandardMaterial({ color: 0x5c421e, metalness: 0.88, roughness: 0.34 })
		);
		backing.position.z = -0.004;
		this.cartoucheGroup.add(backing);

		this.cartButtons = [];
		this.cartHover = null;
		this.cartDirty = true;
		this.lastCartDraw = 0;
		this.avatarImg = null;
	}

	loadPortraitAvatar() {
		const img = new Image();
		img.onload = () => {
			this.avatarImg = img;
			const tex = new THREE.Texture(img);
			tex.colorSpace = THREE.SRGBColorSpace;
			tex.needsUpdate = true;
			this.portraitUniforms.uMap.value = tex;
			this.portraitUniforms.uHasMap.value = 1.0;
			this.cartDirty = true;
		};
		img.src = './assets/arquimedes-holo.webp';
	}

	drawCartouche() {
		const W = this.cartW, H = this.cartH;
		const ctx = this.cartCtx;
		const act = this.currentAct;
		const steps = this.currentSteps;
		const step = steps[this.stepIdx] || steps[0];
		const prog = this.getProgress();

		ctx.clearRect(0, 0, W, H);

		const bg = ctx.createLinearGradient(0, 0, 0, H);
		bg.addColorStop(0, 'rgba(9, 18, 36, 0.94)');
		bg.addColorStop(1, 'rgba(5, 10, 22, 0.96)');
		ctx.fillStyle = bg;
		ctx.strokeStyle = 'rgba(104, 232, 255, 0.65)';
		ctx.lineWidth = 4;
		ctx.beginPath();
		ctx.roundRect(8, 8, W - 16, H - 16, 32);
		ctx.fill();
		ctx.stroke();

		const cx = 88, cy = 88, cr = 52;
		ctx.save();
		ctx.beginPath();
		ctx.arc(cx, cy, cr, 0, TAU);
		ctx.closePath();
		ctx.clip();
		if (this.avatarImg) {
			ctx.drawImage(this.avatarImg, cx - cr, cy - cr, cr * 2, cr * 2);
		} else {
			ctx.fillStyle = '#12324a';
			ctx.fillRect(cx - cr, cy - cr, cr * 2, cr * 2);
		}
		ctx.restore();
		ctx.strokeStyle = '#f6d884';
		ctx.lineWidth = 3.5;
		ctx.beginPath();
		ctx.arc(cx, cy, cr + 2, 0, TAU);
		ctx.stroke();

		ctx.textAlign = 'left';
		ctx.fillStyle = '#68e8ff';
		ctx.font = `700 22px ${SANS}`;
		ctx.fillText(t('tourKickerActFmt')(act.roman, step.roman, act.totalRoman, step.gr), 160, 58, W - 365);

		ctx.fillStyle = '#f6d884';
		ctx.font = `700 32px ${SERIF}`;
		ctx.fillText(step.title, 160, 102, W - 195);

		ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
		ctx.beginPath();
		ctx.roundRect(160, 120, W - 196, 10, 5);
		ctx.fill();
		ctx.fillStyle = '#5ee6ff';
		ctx.beginPath();
		ctx.roundRect(160, 120, Math.max(12, (W - 196) * prog), 10, 5);
		ctx.fill();

		const activeSeg = this.currentSubtitleSegment(step, prog);
		ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
		ctx.beginPath();
		ctx.roundRect(34, 154, W - 68, 250, 20);
		ctx.fill();

		ctx.fillStyle = '#f3f7ff';
		ctx.font = `500 29px ${SANS}`;
		const quoteStr = isEn() ? `“${activeSeg}”` : `«${activeSeg}»`;
		const lines = wrapParagraph(ctx, quoteStr, W - 116);
		lines.slice(0, 5).forEach((ln, idx) => {
			ctx.fillText(ln, 58, 202 + idx * 44, W - 116);
		});

		const defs = [
			{ id: 'prev', label: t('btnTourPrev') },
			{
				id: 'pause',
				label: this.waitingAudioUnlock ? t('holoCartVoice') : this.paused ? t('btnTourPausePlay') : t('btnTourPausePause'),
				active: !this.paused || this.waitingAudioUnlock
			},
			{ id: 'next', label: t('btnTourNext') },
			{ id: 'replay', label: t('btnTourReplay') },
			{ id: 'close', label: t('btnTourClose'), danger: true }
		];
		const gap = 14;
		const bw = (W - 68 - gap * (defs.length - 1)) / defs.length;
		const by = 424, bh = 84;
		this.cartButtons = [
			{
				id: 'switchAct',
				label: {
					act1: t('holoCartSwitchAct2'),
					act2: t('holoCartSwitchAct3'),
					act3: t('holoCartSwitchAct4'),
					act4: t('holoCartSwitchAct1')
				}[this.actId] || t('holoCartSwitchAct2'),
				x: W - 194,
				y: 24,
				w: 160,
				h: 48,
				active: true
			},
			...defs.map((d, i) => ({ ...d, x: 34 + i * (bw + gap), y: by, w: bw, h: bh }))
		];

		for (const b of this.cartButtons) {
			const hot = this.cartHover === b.id;
			ctx.beginPath();
			ctx.roundRect(b.x, b.y, b.w, b.h, 16);
			if (b.danger) {
				ctx.fillStyle = hot ? 'rgba(255, 105, 85, 0.38)' : 'rgba(255, 85, 65, 0.18)';
				ctx.strokeStyle = hot ? '#ffb4a0' : 'rgba(255, 150, 130, 0.6)';
			} else if (b.active) {
				ctx.fillStyle = hot ? 'rgba(94, 230, 255, 0.34)' : 'rgba(94, 230, 255, 0.20)';
				ctx.strokeStyle = '#68e8ff';
			} else {
				ctx.fillStyle = hot ? 'rgba(246, 216, 132, 0.24)' : 'rgba(255, 255, 255, 0.07)';
				ctx.strokeStyle = hot ? '#f6d884' : 'rgba(246, 216, 132, 0.35)';
			}
			ctx.lineWidth = 2.5;
			ctx.fill();
			ctx.stroke();

			ctx.fillStyle = '#fff9eb';
			ctx.font = `700 26px ${SANS}`;
			ctx.textAlign = 'center';
			ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 9, b.w - 14);
		}
		ctx.textAlign = 'left';

		this.cartTex.needsUpdate = true;
		this.cartDirty = false;
	}

	hitTestCartouche(uv) {
		if (!uv || !this.active) return null;
		const x = uv.x * this.cartW;
		const y = (1 - uv.y) * this.cartH;
		const b = this.cartButtons.find((it) => x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h);
		return b ? { id: b.id } : null;
	}

	setCartoucheHover(hit) {
		const id = hit?.id || null;
		if (id !== this.cartHover) {
			this.cartHover = id;
			this.cartDirty = true;
		}
	}

	interactCartouche(hit) {
		if (!hit?.id) return false;
		const now = performance.now();
		if (this._lastClickAt && now - this._lastClickAt < 260) return true;
		this._lastClickAt = now;

		if (hit.id === 'switchAct') this.toggleAct();
		else if (hit.id === 'prev') this.prevStep();
		else if (hit.id === 'pause') {
			if (this.waitingAudioUnlock) this.unlockBlockedAudio();
			else this.togglePause();
		}
		else if (hit.id === 'next') this.nextStep();
		else if (hit.id === 'replay') this.replayStep();
		else if (hit.id === 'close') this.stop();
		this.cartDirty = true;
		return true;
	}

	/* ---------------- 6. Reproductor de Voz Soberana ---------------- */
	initVoicePlayer() {
		this.audioEl = new Audio();
		this.audioEl.preload = 'auto';
		this.audioEl.playsInline = true;

		this.audioEl.addEventListener('loadedmetadata', () => {
			if (Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 1) {
				this.stepDuration = this.audioEl.duration;
				if (this._pendingSeekRatio !== null && this._pendingSeekRatio !== undefined) {
					const ratio = this._pendingSeekRatio;
					this._pendingSeekRatio = null;
					if (ratio > 0.02 && ratio < 0.96) {
						try { this.audioEl.currentTime = ratio * this.audioEl.duration; } catch { /* ignore */ }
					}
				}
			}
		});
		this.audioEl.addEventListener('ended', () => {
			if (!this.active || this.paused) return;
			this.onChapterAudioFinished();
		});
		this.audioEl.addEventListener('error', () => {
			if (!this.active) return;
			this.startFallbackSpeech(this.currentSteps[this.stepIdx]);
		});
	}

	playStepAudio(step) {
		this.stopFallbackSpeech();
		this.usingFallbackSpeech = false;
		this.waitingAudioUnlock = false;
		this.stepElapsed = 0;
		this.stepDuration = step.fallbackDuration || 28;
		this.autoAdvanceTimer = 0;

		const sound = this.hooks.sound;
		sound?.resume?.();
		sound?.connectVoiceElement?.(this.audioEl);
		sound?.setSpeechDucking?.(true);

		this.audioEl.pause();
		this.audioEl.src = step.audio;
		this.audioEl.currentTime = 0;

		const p = this.audioEl.play();
		if (p && typeof p.catch === 'function') {
			p.catch((err) => {
				if (!this.active || this.paused) return;
				// Si el navegador bloquea el autoarranque sonoro antes del primer gesto, esperar clic sin saltar a TTS robótico
				if (err && (err.name === 'NotAllowedError' || /user.*interact|autoplay|allowed/i.test(String(err.message || '')))) {
					this.waitingAudioUnlock = true;
					this.hooks.sound?.setSpeechDucking?.(false);
					this.cartDirty = true;
					this.notifyUI();
					return;
				}
				this.startFallbackSpeech(step);
			});
		}
	}

	unlockBlockedAudio() {
		if (!this.active || !this.waitingAudioUnlock) return false;
		this.waitingAudioUnlock = false;
		const sound = this.hooks.sound;
		sound?.resume?.();
		sound?.connectVoiceElement?.(this.audioEl);
		if (!this.paused) {
			sound?.setSpeechDucking?.(true);
			this.audioEl.play().catch(() => {
				this.startFallbackSpeech(this.currentSteps[this.stepIdx]);
			});
		}
		this.cartDirty = true;
		this.notifyUI();
		return true;
	}

	startFallbackSpeech(step) {
		this.usingFallbackSpeech = true;
		this.stepElapsed = 0;
		this.stepDuration = step.fallbackDuration || 28;
		if (!('speechSynthesis' in window)) return;
		try {
			window.speechSynthesis.cancel();
			const fullText = step.segments.map((s) => s.text).join(' ');
			const utt = new SpeechSynthesisUtterance(fullText);
			const en = isEn();
			utt.lang = en ? 'en-GB' : 'es-ES';
			utt.rate = 0.95;
			utt.pitch = 0.82;
			const voices = window.speechSynthesis.getVoices();
			const chosen = en
				? (voices.find((v) => /en[-_]GB/i.test(v.lang) && /daniel|ryan|oliver|thomas|male|google/i.test(v.name))
					|| voices.find((v) => /en[-_]GB/i.test(v.lang))
					|| voices.find((v) => /^en/i.test(v.lang)))
				: (voices.find((v) => /es[-_]ES/i.test(v.lang) && /jorge|pablo|alvaro|male|google/i.test(v.name))
					|| voices.find((v) => /es[-_]ES/i.test(v.lang))
					|| voices.find((v) => /^es/i.test(v.lang)));
			if (chosen) utt.voice = chosen;
			utt.onend = () => {
				if (this.active && !this.paused && this.usingFallbackSpeech) {
					this.onChapterAudioFinished();
				}
			};
			window.speechSynthesis.speak(utt);
		} catch { /* sin síntesis local */ }
	}

	/** Conmuta en caliente la voz, cartela 3D y emblemas geométricos al cambiar ES ↔ EN. */
	onLanguageChanged() {
		for (const sp of this.formulaSprites) {
			paintFormulaCanvas(sp.userData.canvas, sp.userData.formula, t(sp.userData.subKey), sp.userData.color);
			sp.material.map.needsUpdate = true;
		}
		this.currentTargetLabel = '';
		this.cartDirty = true;
		if (!this.active) {
			this.notifyUI();
			return;
		}
		const step = this.currentSteps[this.stepIdx];
		const prevRatio = this.getProgress();
		const wasPaused = this.paused;
		const wasWaitingUnlock = this.waitingAudioUnlock;
		this.stopFallbackSpeech();
		this.usingFallbackSpeech = false;
		this._pendingSeekRatio = prevRatio;
		this.stepDuration = step.fallbackDuration || 28;
		this.stepElapsed = prevRatio * this.stepDuration;
		this.audioEl.pause();
		this.audioEl.src = step.audio;
		this.audioEl.load();
		if (!wasPaused && !wasWaitingUnlock) {
			this.hooks.sound?.setSpeechDucking?.(true);
			const p = this.audioEl.play();
			if (p && typeof p.catch === 'function') {
				p.catch((err) => {
					if (err && (err.name === 'NotAllowedError' || /user.*interact|autoplay|allowed/i.test(String(err.message || '')))) {
						this.waitingAudioUnlock = true;
						this.hooks.sound?.setSpeechDucking?.(false);
					} else {
						this.startFallbackSpeech(step);
					}
					this.cartDirty = true;
					this.notifyUI();
				});
			}
		}
		this.notifyUI();
	}

	stopFallbackSpeech() {
		if ('speechSynthesis' in window) {
			try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
		}
	}

	onChapterAudioFinished() {
		if (this.stepIdx < this.currentSteps.length - 1) {
			this.autoAdvanceTimer = 1.15;
		} else {
			this.paused = true;
			this.hooks.sound?.setSpeechDucking?.(false);
			this.cartDirty = true;
			this.notifyUI();
		}
	}

	/* ---------------- 7. Control del Tour Guiado ---------------- */
	start(fromStep = 0) {
		this.active = true;
		this.paused = false;
		this.revealTarget = 1;
		this.userManualCamera = false;
		this.root.visible = true;
		this.hooks.sound?.playHoloSound?.('materialize');
		this.goToStep(fromStep, true);
	}

	stop() {
		if (!this.active) return;
		this.active = false;
		this.paused = false;
		this.waitingAudioUnlock = false;
		this.revealTarget = 0;
		this.autoAdvanceTimer = 0;
		this.mechRotYTarget = 0;
		this.scaleTarget = 2.2;
		this.camGoalPos = null;
		this.camGoalTarget = null;
		this.camLookAtSkySun = false;
		this.userManualCamera = false;
		this.audioEl.pause();
		this.stopFallbackSpeech();
		this.hooks.sound?.setSpeechDucking?.(false);
		this.hooks.sound?.playHoloSound?.('dematerialize');
		this.beamGroup.visible = false;
		this.hooks.setCtScan?.(false);
		this.hooks.setFragment?.('off');
		this.hooks.setTrain?.('all');
		this.hooks.setXray?.(false);
		this.notifyUI();
	}

	toggle() {
		if (this.active) this.stop();
		else this.start(0);
		return this.active;
	}

	togglePause() {
		if (!this.active) return this.start(0);
		if (this.waitingAudioUnlock) return this.unlockBlockedAudio();
		this.paused = !this.paused;
		this.autoAdvanceTimer = 0;
		if (this.paused) {
			this.audioEl.pause();
			if (this.usingFallbackSpeech && 'speechSynthesis' in window) {
				try { window.speechSynthesis.pause(); } catch { /* ignore */ }
			}
			this.hooks.sound?.setSpeechDucking?.(false);
		} else {
			if (this.stepIdx === this.currentSteps.length - 1 && this.getProgress() >= 0.98) {
				this.goToStep(0, false);
				return;
			}
			this.hooks.sound?.setSpeechDucking?.(true);
			if (this.usingFallbackSpeech && 'speechSynthesis' in window) {
				try { window.speechSynthesis.resume(); } catch { /* ignore */ }
			} else {
				this.audioEl.play().catch(() => {});
			}
		}
		this.cartDirty = true;
		this.notifyUI();
	}

	nextStep() {
		if (!this.active) return this.start(0);
		this.goToStep((this.stepIdx + 1) % this.currentSteps.length, false);
	}

	prevStep() {
		if (!this.active) return this.start(0);
		this.goToStep((this.stepIdx - 1 + this.currentSteps.length) % this.currentSteps.length, false);
	}

	replayStep() {
		if (!this.active) return this.start(0);
		this.goToStep(this.stepIdx, false);
	}

	goToStep(idx, silentTransition = false) {
		const steps = this.currentSteps;
		this.stepIdx = THREE.MathUtils.clamp(idx, 0, steps.length - 1);
		this.paused = false;
		this.firedCues.clear();
		this.autoAdvanceTimer = 0;
		this.userManualCamera = false;
		this.hooks.setCtScan?.(false);
		this.hooks.setEvidence?.(false);
		if (!silentTransition) this.hooks.sound?.playHoloSound?.('step');

		const step = steps[this.stepIdx];
		this.applyDueCues(step, 0);
		this.playStepAudio(step);
		this.cartDirty = true;
		this.notifyUI();
	}

	getProgress() {
		if (!this.usingFallbackSpeech && Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0.5) {
			return THREE.MathUtils.clamp(this.audioEl.currentTime / this.audioEl.duration, 0, 1);
		}
		return THREE.MathUtils.clamp(this.stepElapsed / Math.max(1, this.stepDuration), 0, 1);
	}

	currentSubtitleSegment(step, prog) {
		let chosen = step.segments[0].text;
		for (const seg of step.segments) {
			if (prog >= seg.at) chosen = seg.text;
		}
		return chosen;
	}

	applyDueCues(step, prog) {
		const en = isEn();
		step.cues.forEach((cue, idx) => {
			const cueAt = en && cue.atEn !== undefined ? cue.atEn : (!en && cue.atEs !== undefined ? cue.atEs : cue.at);
			if (prog >= cueAt && !this.firedCues.has(idx)) {
				this.firedCues.add(idx);
				if (cue.scale !== undefined) this.scaleTarget = cue.scale;
				if (cue.rotY !== undefined) this.mechRotYTarget = cue.rotY;
				if (cue.caseState !== undefined) this.hooks.setCaseState?.(cue.caseState);
				if (cue.train !== undefined) this.hooks.setTrain?.(cue.train);
				if (cue.xray !== undefined) this.hooks.setXray?.(cue.xray);
				if (cue.ctScan !== undefined) this.hooks.setCtScan?.(cue.ctScan);
				if (cue.evidence !== undefined) this.hooks.setEvidence?.(cue.evidence);
				if (cue.fragment !== undefined) this.hooks.setFragment?.(cue.fragment);
				if (cue.explode !== undefined) this.hooks.setExplode?.(cue.explode);
				if (cue.finish !== undefined) this.hooks.setFinish?.(cue.finish);
				if (cue.speedIdx !== undefined) this.hooks.setSpeedIdx?.(cue.speedIdx);
				if (cue.playing !== undefined) this.hooks.setPlaying?.(cue.playing);
				if (cue.sightlines !== undefined) this.hooks.setSightlines?.(cue.sightlines);
				if (cue.pinOffsetMm !== undefined) this.hooks.setPinOffsetMm?.(cue.pinOffsetMm);
				if (cue.retroPlanet !== undefined) this.hooks.setRetroPlanet?.(cue.retroPlanet);
				if (cue.eclipse2026) this.hooks.warpEclipse2026?.();
				if (cue.labOpen !== undefined) this.hooks.setLabOpen?.(cue.labOpen);
				if (cue.warpSolar) this.hooks.warpEclipse?.('solar');
				if (cue.target) this.activeTargetSpec = cue.target;
				if (cue.cam) {
					this.userManualCamera = false;
					const base = this.tholosOrigin || new THREE.Vector3(0, 0, -1.70);
					// Ajuste fino de perspectiva: -0,50 m en altura y -0,30 m más cerca del pedestal
					this.camGoalPos = new THREE.Vector3(cue.cam.pos[0], cue.cam.pos[1] - 0.50, cue.cam.pos[2] - 0.30).add(base);
					this.camLookAtSkySun = !!cue.cam.lookAtSkySun;
					this.camGoalTarget = cue.cam.target ? new THREE.Vector3(...cue.cam.target).add(base) : null;
				}
			}
		});
	}

	resolveTargetWorld(spec, out) {
		const mech = this.hooks.getMech?.();
		const tholos = this.hooks.getTholos?.();
		if (!mech || !spec) return out.set(0, 1.35, -1.0);

		mech.root.updateMatrixWorld(true);
		let obj = null;
		switch (spec.kind) {
			case 'door':
				obj = mech.frontDoor || mech.content;
				break;
			case 'egypt':
				obj = mech.egyptRing || mech.front;
				break;
			case 'crank':
				obj = mech.knob || mech.crank;
				break;
			case 'moonBall':
				obj = mech.moonBall;
				break;
			case 'metonic':
				obj = mech.metonicFollower || mech.metonicArm;
				break;
			case 'olympiad':
				obj = mech.olympiadArm;
				break;
			case 'saros':
				obj = mech.sarosFollower || mech.sarosArm;
				break;
			case 'exeligmos':
				obj = mech.exeligmosArm;
				break;
			case 'pointer':
				obj = mech.pointerBeads?.[spec.id];
				break;
			case 'gear':
				obj = mech.gearMeshes?.find((m) => m.userData?.gearId === spec.id);
				break;
			case 'skySun':
				if (tholos?.bodies?.sun) {
					tholos.bodies.sun.getWorldPosition(out);
					return out;
				}
				break;
		}
		if (obj) {
			obj.getWorldPosition(out);
			return out;
		}
		return mech.root.getWorldPosition(out);
	}

	/* ---------------- 8. Posicionamiento Espacial (Tholos vs AR) ---------------- */
	placeInTholos(tholosPos) {
		this.isAR = false;
		this.tholosOrigin = tholosPos.clone();
		this.floorColumn.visible = true;
		this.root.scale.setScalar(1.0);
		this.root.position.copy(tholosPos).add(new THREE.Vector3(0.92, 0.0, 0.24));
		this.root.rotation.set(0, -0.45, 0);
	}

	placeInAR(headPos, forwardDir, mechPos) {
		this.isAR = true;
		this.arBaseRotY = Math.atan2(-forwardDir.x, -forwardDir.z);
		this.floorColumn.visible = false;
		this.root.scale.setScalar(0.72);
		const right = new THREE.Vector3(-forwardDir.z, 0, forwardDir.x).normalize();
		this.root.position.copy(mechPos).addScaledVector(right, 0.56);
		this.root.position.y = mechPos.y - 0.52;
		this.root.lookAt(headPos.x, this.root.position.y, headPos.z);
	}

	notifyUI() {
		const act = this.currentAct;
		const steps = this.currentSteps;
		const step = steps[this.stepIdx] || steps[0];
		const prog = this.getProgress();
		this.hooks.onStateChange?.({
			active: this.active,
			paused: this.paused,
			waitingAudioUnlock: this.waitingAudioUnlock,
			actId: this.actId,
			actRoman: act.roman,
			totalRoman: act.totalRoman,
			stepIdx: this.stepIdx,
			totalSteps: steps.length,
			stepsMeta: steps.map((s) => ({ roman: s.roman, shortTitle: s.shortTitle })),
			roman: step.roman,
			title: step.title,
			gr: step.gr,
			subtitle: this.currentSubtitleSegment(step, prog),
			progress: prog
		});
	}

	/* ---------------- 9. Actualización Fotograma a Fotograma ---------------- */
	update(dt, now, camera, controls, inXR = false) {
		this.clockTime += dt;
		this.sharedUniforms.uTime.value = this.clockTime;

		// Animar aparición / desaparición láser
		const revSpeed = this.revealTarget > this.reveal ? 1.45 : 2.1;
		this.reveal += (this.revealTarget - this.reveal) * Math.min(1, dt * revSpeed * 2.4);
		if (Math.abs(this.revealTarget - this.reveal) < 0.002) this.reveal = this.revealTarget;
		this.sharedUniforms.uReveal.value = this.reveal;

		// Transición suave de escala del mecanismo (1:1 original → ampliación ×2.35)
		if (this.scaleTarget !== null && !this.isAR) {
			const curS = this.hooks.getScale?.() ?? 2.2;
			const nextS = curS + (this.scaleTarget - curS) * Math.min(1, dt * 2.4);
			if (Math.abs(this.scaleTarget - nextS) < 0.004) {
				this.hooks.setScaleSmooth?.(this.scaleTarget);
				if (!this.active) this.scaleTarget = null;
			} else {
				this.hooks.setScaleSmooth?.(nextS);
			}
		}

		if (this.reveal <= 0.002 && !this.active) {
			this.root.visible = false;
			this.beamGroup.visible = false;
			return;
		}
		this.root.visible = true;
		this.root.updateMatrixWorld(true);
		this.holoLight.intensity = 1.4 * this.reveal * (0.85 + 0.4 * this.voiceEnergy);

		// Avance temporal y cues del capítulo activo (si espera desbloqueo de voz, mantiene el inicio listo en 0:00)
		const step = this.currentSteps[this.stepIdx] || this.currentSteps[0];
		if (this.active && !this.paused && !this.waitingAudioUnlock) {
			this.stepElapsed += dt;
			if (this.autoAdvanceTimer > 0) {
				this.autoAdvanceTimer -= dt;
				if (this.autoAdvanceTimer <= 0) {
					this.goToStep(this.stepIdx + 1, false);
				}
			} else if (this.usingFallbackSpeech && !('speechSynthesis' in window) && this.stepElapsed >= this.stepDuration) {
				this.onChapterAudioFinished();
			}
			const prog = this.getProgress();
			this.applyDueCues(step, prog);
		}

		// Giro motorizado suave del mecanismo (45° para portada+engranajes, 180° cara trasera) en Escritorio, VR y AR
		const mech = this.hooks.getMech?.();
		if (mech && this.mechRotYTarget !== null) {
			const desiredRotY = this.isAR ? (this.arBaseRotY || 0) + this.mechRotYTarget : this.mechRotYTarget;
			let diff = desiredRotY - mech.root.rotation.y;
			while (diff > Math.PI) diff -= TAU;
			while (diff < -Math.PI) diff += TAU;
			if (Math.abs(diff) > 0.002) {
				mech.root.rotation.y += diff * Math.min(1, dt * 3.0);
			} else if (!this.active && Math.abs(this.mechRotYTarget) < 0.001) {
				mech.root.rotation.y = desiredRotY;
				this.mechRotYTarget = null;
			}
		}

		// Director de Cámara Cinematográfico (acerca, aleja, orbita y eleva al eclipse en escritorio/móvil)
		if (this.active && !inXR && !this.userManualCamera && camera && controls && this.camGoalPos) {
			const camK = Math.min(1, dt * 2.15);
			camera.position.lerp(this.camGoalPos, camK);

			let desiredTarget = this.camGoalTarget;
			if (this.camLookAtSkySun) {
				const tholos = this.hooks.getTholos?.();
				if (tholos?.bodies?.sun) {
					tholos.bodies.sun.getWorldPosition(this._vD);
					// Apunta hacia el Sol eclipsado en la cúpula con el peristilo en la parte baja
					desiredTarget = this._vD.clone().sub(camera.position).normalize().multiplyScalar(3.2).add(camera.position);
				}
			}
			if (desiredTarget) {
				controls.target.lerp(desiredTarget, camK);
			}
		}

		// Energía vocal real (HRTF + FFT) o envolvente de respaldo
		let rawVoice = 0;
		if (this.active && !this.paused && this.autoAdvanceTimer <= 0) {
			rawVoice = this.hooks.sound?.sampleVoiceEnergy?.() || 0;
			if (this.usingFallbackSpeech || (rawVoice < 0.01 && !this.audioEl.paused)) {
				rawVoice = Math.max(
					rawVoice,
					0.32 + 0.28 * Math.sin(this.clockTime * 11.5) * Math.sin(this.clockTime * 4.3)
				);
			}
		}
		this.voiceEnergy += (rawVoice - this.voiceEnergy) * Math.min(1, dt * 16);
		this.sharedUniforms.uVoice.value = this.voiceEnergy;

		// Actualizar audio espacial 3D en el centro del retrato holográfico de Arquímedes
		const headWorld = this.portraitPivot.getWorldPosition(this._vB);
		this.hooks.sound?.updateSpatialVoice?.(headWorld, camera);

		// Levitación suave del retrato 2D + seguimiento elegante de guiñada (yaw) hacia la cámara
		this.portraitPivot.position.y = 1.38 + Math.sin(this.clockTime * 1.65) * 0.016;
		const pulseScale = 1.0 + this.voiceEnergy * 0.022;
		this.portraitMesh.scale.setScalar(pulseScale);
		this.portraitOuterRing.scale.setScalar(1.0 + this.voiceEnergy * 0.06);
		this.portraitInnerRing.scale.setScalar(1.0 + this.voiceEnergy * 0.11);
		this.portraitOuterRing.material.opacity = (0.45 + this.voiceEnergy * 0.45) * this.reveal;
		this.portraitInnerRing.material.opacity = (0.30 + this.voiceEnergy * 0.48) * this.reveal;

		if (camera) {
			const camW = camera.getWorldPosition(this._vA);
			const localCam = this.root.worldToLocal(camW.clone()).sub(this.portraitPivot.position);
			const targetYaw = THREE.MathUtils.clamp(Math.atan2(localCam.x, localCam.z), -1.25, 1.25);
			this.portraitPivot.rotation.y += (targetYaw - this.portraitPivot.rotation.y) * Math.min(1, dt * 4.0);
		}

		// Rotación de emblemas geométricos y motas ascendentes
		this.inscrBand.rotation.y = this.clockTime * 0.28;
		this.tombEmblem.rotation.y = this.clockTime * 0.30;
		this.tombEmblem.rotation.z = Math.sin(this.clockTime * 0.4) * 0.12;
		this.archSpiral.rotation.z = -this.clockTime * 0.55;
		this.voiceWaveRing.scale.setScalar(1 + this.voiceEnergy * 0.28);
		this.voiceWaveRing.material.opacity = (0.35 + this.voiceEnergy * 0.55) * this.reveal;

		for (let i = 0; i < this.formulaSprites.length; i++) {
			const sp = this.formulaSprites[i];
			sp.position.y = sp.userData.baseY + Math.sin(this.clockTime * 1.4 + i * 2.1) * 0.018;
			sp.material.opacity = 0.65 * this.reveal;
		}

		const mArr = this.moteGeo.attributes.position.array;
		for (let i = 0; i < this.moteSeeds.length; i++) {
			const ms = this.moteSeeds[i];
			const age = (this.clockTime * ms.speed + ms.phase) % 1.0;
			const ang = ms.ang + age * 3.2;
			const rad = ms.rad * (0.65 + 0.65 * age);
			mArr[i * 3] = Math.cos(ang) * rad;
			mArr[i * 3 + 1] = 0.54 + age * 1.24;
			mArr[i * 3 + 2] = Math.sin(ang) * rad;
		}
		this.moteGeo.attributes.position.needsUpdate = true;

		// Resolver objetivo 3D señalado
		if (this.activeTargetSpec) {
			this.resolveTargetWorld(this.activeTargetSpec, this.currentTargetWorld);
			this.smoothedTargetWorld.lerp(this.currentTargetWorld, Math.min(1, dt * 5.5));
			this.drawCalloutBadge(this.activeTargetSpec.label || '');
		}

		// Haz puntero desde el retrato holográfico hasta la pieza exacta del mecanismo o el eclipse
		const showBeam = this.active && this.reveal > 0.62 && !!this.activeTargetSpec;
		this.beamGroup.visible = showBeam;
		if (showBeam) {
			this.portraitPivot.updateMatrixWorld(true);
			const tipW = this.beamOrigin.getWorldPosition(this._vA);
			const tgtW = this.smoothedTargetWorld;

			const bPos = this.beamLine.geometry.attributes.position;
			bPos.setXYZ(0, tipW.x, tipW.y, tipW.z);
			bPos.setXYZ(1, tgtW.x, tgtW.y, tgtW.z);
			bPos.needsUpdate = true;

			const pPos = this.beamParticlesGeo.attributes.position;
			for (let i = 0; i < pPos.count; i++) {
				const u = (this.clockTime * 0.85 + i / pPos.count) % 1.0;
				pPos.setXYZ(
					i,
					THREE.MathUtils.lerp(tipW.x, tgtW.x, u),
					THREE.MathUtils.lerp(tipW.y, tgtW.y, u),
					THREE.MathUtils.lerp(tipW.z, tgtW.z, u)
				);
			}
			pPos.needsUpdate = true;

			this.reticle.position.copy(tgtW);
			if (camera) this.reticle.lookAt(camera.getWorldPosition(this._vC));
			const isSky = this.activeTargetSpec?.kind === 'skySun';
			const rScale = (isSky ? 7.5 : 1.0) * (0.92 + 0.14 * Math.sin(this.clockTime * 5.0));
			this.reticle.scale.setScalar(rScale);
			this.reticleOuter.rotation.z = this.clockTime * 1.2;
			this.reticleInner.rotation.z = -this.clockTime * 2.1;

			this.calloutSprite.position.copy(tgtW).add(new THREE.Vector3(0, isSky ? -0.55 : 0.085, 0));
			this.calloutSprite.scale.set(isSky ? 1.65 : 0.44, isSky ? 0.25 : 0.066, 1);
		}

		// Redibujar cartela 3D y HUD 2D a ~6 Hz
		if (this.cartDirty || now - this.lastCartDraw > 160) {
			this.lastCartDraw = now;
			this.drawCartouche();
			if (this.active) this.notifyUI();
		}
	}
}
