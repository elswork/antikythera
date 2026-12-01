/**
 * hologram.js — Modo Maestro: Holograma Volumétrico 3D de Arquímedes con Voz Soberana Sincronizada.
 *
 * Componentes:
 *   1. Pedestal Holoproyector de bronce helenístico y obsidiana con cono de luz volumétrica,
 *      partículas helicoidales y emblema de la tumba de Siracusa (Esfera inscrita en el Cilindro + Espiral r = aθ).
 *   2. Escultura 3D articulada de Arquímedes con doble pasada (pre-pasada de profundidad sin costuras internas +
 *      shader GLSL volumétrico con Fresnel cian/oro, líneas de barrido, pulso reactivo a la voz y materialización láser).
 *   3. Brazo derecho cinemático con estilete luminoso, haz puntero coherente y retícula 3D flotante que señala
 *      en tiempo real cada rueda dentada, aguja, espiral trasera o eclipse solar en la cúpula del Tholos.
 *   4. Cartela espacial 3D interactiva (láser Quest Touch, toque con dedo índice y ratón) + sincronización
 *      con locución real en castellano peninsular (HRTF 3D + analizador espectral vocal + respaldo Web Speech API).
 */

import * as THREE from 'three';

const TAU = Math.PI * 2;
const SERIF = '"Noto Serif", "Playfair Display", Georgia, serif';
const SANS = '"Plus Jakarta Sans", system-ui, sans-serif';

export const MASTERCLASS_STEPS = [
	{
		id: 'step-01',
		roman: 'I',
		title: 'El Relicario de Anticitera',
		gr: 'ΑΡΧΙΜΗΔΗΣ · ΜΗΧΑΝΙΣΜΟΣ ΚΟΣΜΟΥ',
		audio: './audio/step-01.mp3',
		fallbackDuration: 30.85,
		segments: [
			{ at: 0.0, text: 'Bienvenido al Tholos del Egeo. Soy Arquímedes. Ante ti reposa el primer ordenador analógico de la humanidad, rescatado a cuarenta y dos metros bajo las aguas de Anticitera.' },
			{ at: 0.52, text: 'Tras estas puertas de cedro e inscripciones griegas no duerme un simple reloj, sino el cosmos entero tallado en bronce. Abramos su relicario y despertemos sus engranajes.' }
		],
		cues: [
			{
				at: 0.0,
				rotY: 0,
				train: 'all',
				xray: false,
				explode: 0,
				caseState: 'closed',
				speedIdx: 4,
				playing: true,
				target: { kind: 'door', label: '📦 Puertas de cedro y placas griegas' }
			},
			{
				at: 0.58,
				caseState: 'open',
				target: { kind: 'egypt', label: '🏛️ Faz Frontal del Cosmos' }
			}
		]
	},
	{
		id: 'step-02',
		roman: 'II',
		title: 'Arquitectura de 35 Ruedas',
		gr: 'ΤΡΙΑΚΟΝΤΑ ΠΕΝΤΕ ΤΥΜΠΑΝΑ',
		audio: './audio/step-02.mp3',
		fallbackDuration: 26.97,
		segments: [
			{ at: 0.0, text: 'Observa cómo el chasis emerge sobre sus raíles de latón. En un espacio menor que un códice conviven treinta y cinco ruedas de dientes triangulares, cuatro pilares esquineros y siete tubos coaxiales concéntricos.' },
			{ at: 0.62, text: 'Cada diente mide apenas milímetro y medio: pura geometría aplicada para encerrar el firmamento en la palma de la mano.' }
		],
		cues: [
			{
				at: 0.0,
				rotY: 0,
				caseState: 'extracted',
				train: 'all',
				xray: false,
				explode: 0.22,
				speedIdx: 5,
				playing: true,
				target: { kind: 'gear', id: 'b2', label: '⚙ Árbol Coaxial Maestro (b2 · 64 dientes)' }
			},
			{
				at: 0.54,
				explode: 0.34,
				target: { kind: 'gear', id: 'c2', label: '⚙ Trenes Triangulares de Precisión' }
			}
		]
	},
	{
		id: 'step-03',
		roman: 'III',
		title: 'El Motor Solar (a1 y b1)',
		gr: 'ΗΛΙΑΚΟΣ ΚΥΚΛΟΣ · ΣΚΓ ΟΔΟΝΤΕΣ',
		audio: './audio/step-03.mp3',
		fallbackDuration: 26.77,
		segments: [
			{ at: 0.0, text: 'Todo nace en esta manivela lateral. Al girarla, la corona de cuarenta y ocho dientes engrana en ángulo recto con la gran rueda solar b1, de cuatro radios.' },
			{ at: 0.50, text: 'Cada vuelta completa equivale a un año trópico: arrastra la aguja del Sol por los doce signos del Zodiaco, el anillo egipcio de trescientos sesenta y cinco días y el Parapegma estelar.' }
		],
		cues: [
			{
				at: 0.0,
				rotY: 0,
				caseState: 'extracted',
				train: 'solar',
				xray: false,
				explode: 0.14,
				speedIdx: 6,
				playing: true,
				target: { kind: 'crank', label: '⚙ Manivela y Corona a1 (48 dientes)' }
			},
			{
				at: 0.34,
				target: { kind: 'gear', id: 'b1', label: '☀ Gran Rueda Solar b1 (223 dientes)' }
			},
			{
				at: 0.68,
				explode: 0.04,
				target: { kind: 'pointer', id: 'sun', label: '📅 Anillo Egipcio (365d) y Zodiaco' }
			}
		]
	},
	{
		id: 'step-04',
		roman: 'IV',
		title: 'Los Cinco Planetas y sus Epiciclos',
		gr: 'ΠΕΝΤΕ ΠΛΑΝΗΤΑΙ · ΕΠΙΚΥΚΛΟΙ',
		audio: './audio/step-04.mp3',
		fallbackDuration: 29.89,
		segments: [
			{ at: 0.0, text: 'Sobre la rueda solar cabalga el planetario frontal reconstruido por los investigadores de Londres: Mercurio, Venus, Marte, Júpiter y Saturno.' },
			{ at: 0.48, text: 'Sus trenes epicíclicos emplean pasadores dorados y agujas ranuradas. Cuando la Tierra los adelanta en su órbita, el pasador invierte el giro y traza en bronce sus bucles retrógrados bajo la cúpula celeste.' }
		],
		cues: [
			{
				at: 0.0,
				rotY: 0,
				caseState: 'extracted',
				train: 'cosmos',
				xray: false,
				explode: 0.28,
				speedIdx: 7,
				playing: true,
				sightlines: true,
				target: { kind: 'gear', id: 'epi_venus', label: '🪐 Epiciclo de Venus (relación 289/462)' }
			},
			{
				at: 0.50,
				explode: 0.18,
				target: { kind: 'pointer', id: 'mars', label: '♂ Aguja Ranurada y Retrogradación de Marte' }
			}
		]
	},
	{
		id: 'step-05',
		roman: 'V',
		title: 'El Diferencial Lunar de Hiparco',
		gr: 'ΣΕΛΗΝΗΣ ΑΝΩΜΑΛΙΑ · ΙΠΠΑΡΧΟΣ',
		audio: './audio/step-05.mp3',
		fallbackDuration: 31.85,
		segments: [
			{ at: 0.0, text: 'Dirige ahora la mirada al corazón profundo del bastidor. La Luna no recorre su órbita a velocidad uniforme: acelera en el perigeo y frena en el apogeo.' },
			{ at: 0.44, text: 'Para encarnar la teoría de Hiparco, la rueda de ciento veintisiete dientes impulsa las gemelas k1 y k2: un pasador excéntrico dentro de una ranura radial que modula el giro hasta la esfera de plata y obsidiana.' }
		],
		cues: [
			{
				at: 0.0,
				rotY: 0.26,
				caseState: 'extracted',
				train: 'lunar',
				xray: false,
				explode: 0.48,
				speedIdx: 5,
				playing: true,
				target: { kind: 'gear', id: 'd2', label: '🌙 Rueda Sideral d2 (127 dientes · 254/19)' }
			},
			{
				at: 0.45,
				explode: 0.54,
				target: { kind: 'gear', id: 'k1', label: '⚙ Pasador y Ranura k1 / k2 (Hiparco)' }
			},
			{
				at: 0.80,
				rotY: 0,
				explode: 0.10,
				target: { kind: 'moonBall', label: '🌗 Esfera Diferencial Plata / Obsidiana' }
			}
		]
	},
	{
		id: 'step-06',
		roman: 'VI',
		title: 'Espiral Metónica y Corona Olímpica',
		gr: 'ΜΕΤΩΝΟΣ ΕΛΙΞ · ΟΛΥΜΠΙΑΣ',
		audio: './audio/step-06.mp3',
		fallbackDuration: 29.97,
		segments: [
			{ at: 0.0, text: 'Giremos el instrumento hacia su faz posterior. En la espiral superior de cinco vueltas late el ciclo de Metón: diecinueve años solares igualan exactamente doscientas treinta y cinco lunaciones, seguidas por un cursor deslizante.' },
			{ at: 0.60, text: 'En su interior giran el ciclo Calípico de setenta y seis años y la corona cuadrienal que convoca los Juegos Panhelénicos de Olimpia.' }
		],
		cues: [
			{
				at: 0.0,
				rotY: Math.PI,
				caseState: 'extracted',
				train: 'metonic',
				xray: false,
				explode: 0.0,
				speedIdx: 7,
				playing: true,
				target: { kind: 'metonic', label: '📅 Espiral Metónica (19 años = 235 lunas)' }
			},
			{
				at: 0.62,
				train: 'olympiad',
				target: { kind: 'olympiad', label: '🏛️ Corona de Olimpia (4a) y Calípico (76a)' }
			}
		]
	},
	{
		id: 'step-07',
		roman: 'VII',
		title: 'La Máquina de Profetizar Eclipses',
		gr: 'ΣΑΡΟΣ · ΕΚΛΕΙΨΙΣ ΗΛΙΟΥ',
		audio: './audio/step-07.mp3',
		fallbackDuration: 31.89,
		segments: [
			{ at: 0.0, text: 'En la espiral inferior de cuatro vueltas habita el ciclo babilónico del Saros: doscientas veintitrés lunas donde los glifos griegos Eta y Sigma profetizan eclipses de Sol y de Luna, desplazados ocho horas cada ciclo por el Exeligmos.' },
			{ at: 0.62, text: 'Viajemos ahora mismo al próximo eclipse solar: alza la vista a la cúpula y contempla la corona encenderse en pleno día.' }
		],
		cues: [
			{
				at: 0.0,
				rotY: Math.PI,
				caseState: 'extracted',
				train: 'saros',
				xray: false,
				explode: 0.0,
				speedIdx: 6,
				playing: true,
				target: { kind: 'saros', label: '🌑 Espiral del Saros (223 lunas · glifos Η y Σ)' }
			},
			{
				at: 0.42,
				target: { kind: 'exeligmos', label: '⏳ Subdial Exeligmos (+0h / +8h / +16h)' }
			},
			{
				at: 0.63,
				rotY: 0,
				warpSolar: true,
				target: { kind: 'skySun', label: '☀ Corona del Eclipse Solar en la Cúpula' }
			}
		]
	},
	{
		id: 'step-08',
		roman: 'VIII',
		title: 'Rayos X, Oro Forjado y Tu Turno',
		gr: 'ΔΟΣ ΜΟΙ ΠΑ ΣΤΩ ΚΑΙ ΤΟΝ ΚΟΣΜΟΝ ΚΙΝΗΣΩ',
		audio: './audio/step-08.mp3',
		fallbackDuration: 26.41,
		segments: [
			{ at: 0.0, text: 'Despleguemos por último todas sus capas en visión de rayos X, tal como la tomografía reveló sus entrañas milenarias, devolviéndole el fulgor del oro y el bronce recién forjados en nuestros talleres helenísticos.' },
			{ at: 0.62, text: 'Dadme un punto de apoyo y moveré el cosmos: ahora el mecanismo es tuyo. Toma la manivela con tus propias manos y gobierna los siglos.' }
		],
		cues: [
			{
				at: 0.0,
				rotY: 0.18,
				caseState: 'extracted',
				train: 'all',
				xray: true,
				explode: 0.84,
				finish: 'forged',
				speedIdx: 5,
				playing: true,
				target: { kind: 'gear', id: 'e3', label: '🔬 Tomografía en Rayos X · 35 Engranajes' }
			},
			{
				at: 0.64,
				rotY: 0,
				xray: false,
				explode: 0.16,
				target: { kind: 'crank', label: '✋ Tu turno: Toma la manivela lateral' }
			}
		]
	}
];

/* ------------------------------------------------------------------ */
/*  Shaders GLSL Volumétricos (Pre-pasada Depth + Holograma Fresnel)   */
/* ------------------------------------------------------------------ */
const HOLO_VERT = /* glsl */ `
	uniform float uTime;
	uniform float uVoice;
	varying vec3 vNormalW;
	varying vec3 vWorldPos;
	varying float vLocalY;

	void main() {
		vec3 pos = position;
		// Micro-vibración óptica cuántica muy sutil en picos armónicos
		float glitch = step(0.985, sin(uTime * 17.3 + pos.y * 12.0)) * 0.0022;
		pos.x += glitch * sin(uTime * 95.0);

		vec4 wp = modelMatrix * vec4(pos, 1.0);
		vWorldPos = wp.xyz;
		vLocalY = pos.y;
		// Codificamos la altura respecto a la raíz de la escultura usando worldPos compensado en fragment
		vNormalW = normalize(mat3(modelMatrix) * normal);
		gl_Position = projectionMatrix * viewMatrix * wp;
	}
`;

const HOLO_DEPTH_FRAG = /* glsl */ `
	uniform float uFrontierY;
	varying vec3 vWorldPos;

	void main() {
		if (vWorldPos.y > uFrontierY) discard;
		gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
	}
`;

const HOLO_FRAG = /* glsl */ `
	uniform float uTime;
	uniform float uVoice;
	uniform float uReveal;
	uniform float uFrontierY;
	uniform vec3 uColorPrimary;
	uniform vec3 uColorSecondary;
	uniform float uAlphaScale;

	varying vec3 vNormalW;
	varying vec3 vWorldPos;

	void main() {
		if (vWorldPos.y > uFrontierY) discard;

		vec3 N = normalize(vNormalW);
		vec3 V = normalize(cameraPosition - vWorldPos);

		// Iluminación escultórica tridimensional (para leer facciones, barba y pliegues con nitidez)
		vec3 lightDirA = normalize(vec3(-0.45, 0.72, 0.52));
		vec3 lightDirB = normalize(vec3(0.55, 0.25, -0.45));
		float diffA = max(0.0, dot(N, lightDirA));
		float diffB = max(0.0, dot(N, lightDirB)) * 0.35;
		float relief = 0.26 + 0.58 * diffA + diffB;

		// Borde Fresnel holográfico
		float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
		float fresnel = pow(1.0 - ndotv, 2.05);

		// Líneas de barrido horizontales finas + onda armónica ascendente
		float scanFine = 0.84 + 0.16 * sin(vWorldPos.y * 210.0 - uTime * 6.2);
		float wave = smoothstep(0.75, 1.0, sin(vWorldPos.y * 7.5 - uTime * 2.4));

		// Pulso vocal en pecho, rostro y estilete cuando habla Arquímedes
		float voiceGlow = uVoice * (0.38 + 0.45 * fresnel);

		// Mezcla cromática Cian del Egeo + Oro de Siracusa en crestas
		vec3 baseCol = mix(uColorPrimary * 0.42, uColorPrimary, relief);
		vec3 rimCol = mix(uColorPrimary, uColorSecondary, clamp(fresnel * 0.75 + wave * 0.45 + uVoice * 0.35, 0.0, 1.0));
		vec3 col = baseCol * scanFine + rimCol * (fresnel * 1.15 + wave * 0.22 + voiceGlow);

		// Frontera incandescente de materialización / desmaterialización láser
		float distEdge = uFrontierY - vWorldPos.y;
		float edgeBand = 1.0 - smoothstep(0.0, 0.055, distEdge);
		col += mix(uColorSecondary, vec3(1.0, 0.97, 0.86), 0.55) * edgeBand * 2.1;

		float alpha = clamp((0.56 + 0.36 * fresnel + 0.18 * uVoice + edgeBand * 0.5) * uAlphaScale * smoothstep(0.0, 0.12, uReveal), 0.0, 0.96);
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
		float a = edge * vFade * streaks * (0.20 + 0.14 * uVoice) * uReveal;
		gl_FragColor = vec4(col, a);
	}
`;

/* ------------------------------------------------------------------ */
/*  Utilidades de UI Canvas 2D seguras                                 */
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

function makeFormulaSprite(text, sub, color = '#6eeeff') {
	const c = document.createElement('canvas');
	c.width = 320;
	c.height = 112;
	const ctx = c.getContext('2d');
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
	ctx.fillText(sub, 160, 84);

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
		this.stepIdx = 0;
		this.reveal = 0; // 0..1 materialización
		this.revealTarget = 0;
		this.voiceEnergy = 0;
		this.clockTime = 0;
		this.isAR = false;

		this.stepElapsed = 0;
		this.stepDuration = 24;
		this.firedCues = new Set();
		this.mechRotYTarget = null;
		this.usingFallbackSpeech = false;
		this.autoAdvanceTimer = 0;

		// Uniformes compartidos del shader holográfico
		this.sharedUniforms = {
			uTime: { value: 0 },
			uVoice: { value: 0 },
			uReveal: { value: 0 },
			uFrontierY: { value: 0 }
		};

		this.holoDepthMat = new THREE.ShaderMaterial({
			vertexShader: HOLO_VERT,
			fragmentShader: HOLO_DEPTH_FRAG,
			uniforms: {
				uTime: this.sharedUniforms.uTime,
				uVoice: this.sharedUniforms.uVoice,
				uFrontierY: this.sharedUniforms.uFrontierY
			},
			colorWrite: false,
			depthWrite: true,
			polygonOffset: true,
			polygonOffsetFactor: 1,
			polygonOffsetUnits: 2
		});

		this.holoCyanMat = this.makeHoloMat(0x52e5ff, 0xf6d884, 1.0);
		this.holoTunicMat = this.makeHoloMat(0x36b8eb, 0xe8c76b, 0.94);
		this.holoBeardMat = this.makeHoloMat(0x9cf2ff, 0xfff0be, 1.0);
		this.holoGoldMat = this.makeHoloMat(0xf5cb62, 0xfff6d6, 1.0);

		this.root = new THREE.Group();
		this.root.name = 'archimedes-hologram';
		this.root.visible = false;
		this.scene.add(this.root);

		this.figureRoot = new THREE.Group();
		this.root.add(this.figureRoot);

		this.holoParts = [];
		this.formulaSprites = [];

		this.buildEmitterPedestal();
		this.buildSacredGeometry();
		this.buildSculptedFigure();
		this.buildPointerBeamAndReticle();
		this.buildTourCartouche3D();
		this.initVoicePlayer();
		this.loadPortraitAvatar();

		// Vectores temporales reutilizables
		this._vA = new THREE.Vector3();
		this._vB = new THREE.Vector3();
		this._vC = new THREE.Vector3();
		this._qA = new THREE.Quaternion();
		this._mA = new THREE.Matrix4();
		this.currentTargetWorld = new THREE.Vector3(0, 1.36, -1.0);
		this.smoothedTargetWorld = new THREE.Vector3(0, 1.36, -1.0);
		this.currentTargetLabel = '';
	}

	makeHoloMat(primaryHex, secondaryHex, alphaScale = 1.0) {
		return new THREE.ShaderMaterial({
			vertexShader: HOLO_VERT,
			fragmentShader: HOLO_FRAG,
			uniforms: {
				uTime: this.sharedUniforms.uTime,
				uVoice: this.sharedUniforms.uVoice,
				uReveal: this.sharedUniforms.uReveal,
				uFrontierY: this.sharedUniforms.uFrontierY,
				uColorPrimary: { value: new THREE.Color(primaryHex) },
				uColorSecondary: { value: new THREE.Color(secondaryHex) },
				uAlphaScale: { value: alphaScale }
			},
			transparent: true,
			depthWrite: false,
			depthTest: true,
			depthFunc: THREE.LessEqualDepth
		});
	}

	/** Añade una pieza escultórica con pre-pasada de profundidad para evitar costuras internas. */
	addSculptMesh(geo, holoMat, parent) {
		const depthMesh = new THREE.Mesh(geo, this.holoDepthMat);
		depthMesh.renderOrder = 4;
		const colorMesh = new THREE.Mesh(geo, holoMat);
		colorMesh.renderOrder = 5;
		const grp = new THREE.Group();
		grp.add(depthMesh, colorMesh);
		parent.add(grp);
		this.holoParts.push(grp);
		return grp;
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

		// Columna inferior para suelo del Tholos (oculta en modo AR flotante)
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

		// Plato emisor superior (siempre visible tanto en Tholos como en AR)
		this.emitterDisc = new THREE.Group();
		this.emitterDisc.position.y = 0.51;
		this.pedestalGroup.add(this.emitterDisc);

		const emitterBody = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.17, 0.065, 36), bronzeMat);
		this.emitterDisc.add(emitterBody);

		// Anillo grabado griego giratorio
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
		const inscrBand = new THREE.Mesh(
			new THREE.CylinderGeometry(0.238, 0.238, 0.032, 48, 1, true),
			new THREE.MeshStandardMaterial({ map: inscrTex, metalness: 0.75, roughness: 0.35 })
		);
		this.inscrBand = inscrBand;
		this.emitterDisc.add(inscrBand);

		// Lente de zafiro luminosa + anillos de onda vocal
		const lens = new THREE.Mesh(
			new THREE.CircleGeometry(0.19, 40),
			new THREE.MeshBasicMaterial({ color: 0x48e5ff, transparent: true, opacity: 0.72 })
		);
		lens.rotation.x = -Math.PI / 2;
		lens.position.y = 0.034;
		this.emitterLens = lens;
		this.emitterDisc.add(lens);

		this.voiceWaveRing = new THREE.Mesh(
			new THREE.RingGeometry(0.19, 0.225, 48),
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

		// Luz puntual cian/dorada que baña sutilmente el entorno cuando aparece Arquímedes
		this.holoLight = new THREE.PointLight(0x5ce6ff, 0, 2.6, 1.8);
		this.holoLight.position.set(0, 1.28, 0.15);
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
		const coneGeo = new THREE.CylinderGeometry(0.39, 0.17, 1.28, 36, 1, true);
		this.coneMesh = new THREE.Mesh(coneGeo, this.coneMat);
		this.coneMesh.position.y = 1.18;
		this.coneMesh.renderOrder = 3;
		this.root.add(this.coneMesh);

		// Motas de luz helicoidales ascendentes
		const N = 68;
		const pos = new Float32Array(N * 3);
		this.moteSeeds = [];
		for (let i = 0; i < N; i++) {
			this.moteSeeds.push({
				ang: Math.random() * TAU,
				rad: 0.08 + Math.random() * 0.26,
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
				size: 0.016,
				transparent: true,
				opacity: 0.68,
				blending: THREE.AdditiveBlending,
				depthWrite: false
			})
		);
		this.motes.renderOrder = 6;
		this.root.add(this.motes);
	}

	/* ---------------- 2. Geometría Sagrada de Siracusa ---------------- */
	buildSacredGeometry() {
		this.haloGroup = new THREE.Group();
		this.haloGroup.position.set(0, 1.38, -0.10);
		this.figureRoot.add(this.haloGroup);

		const cyanLineMat = new THREE.LineBasicMaterial({
			color: 0x58e6ff,
			transparent: true,
			opacity: 0.42,
			blending: THREE.AdditiveBlending
		});
		const goldLineMat = new THREE.LineBasicMaterial({
			color: 0xf6d884,
			transparent: true,
			opacity: 0.48,
			blending: THREE.AdditiveBlending
		});

		// Emblema de la tumba de Arquímedes: Esfera inscrita en un Cilindro (V = 2/3 V_cil)
		this.tombEmblem = new THREE.Group();
		const R = 0.34;
		const cylEdges = new THREE.EdgesGeometry(new THREE.CylinderGeometry(R, R, R * 2, 28, 1, true));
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

		// Espiral de Arquímedes (r = a * theta) detrás del hombro izquierdo
		const spiralPts = [];
		for (let k = 0; k <= 130; k++) {
			const th = (k / 130) * 4.5 * Math.PI;
			const r = 0.012 * th;
			spiralPts.push(new THREE.Vector3(Math.cos(th) * r, Math.sin(th) * r, 0));
		}
		this.archSpiral = new THREE.Line(new THREE.BufferGeometry().setFromPoints(spiralPts), goldLineMat);
		this.archSpiral.position.set(0.30, 0.24, -0.04);
		this.haloGroup.add(this.archSpiral);

		// Glifos matemáticos flotantes (guiño directo al avatar canónico de Proyecto Anticitera)
		const formulas = [
			['V = ⅔ πr³', 'ESFERA Y CILINDRO', [-0.34, 0.28, -0.02], '#6eeeff'],
			['254 : 19', 'CICLO METÓNICO', [0.35, -0.04, 0.02], '#f6d884'],
			['223 Λ', 'ΣΑΡΟΣ · ECLIPSES', [-0.35, -0.08, 0.03], '#f6d884']
		];
		for (const [f, sub, [x, y, z], col] of formulas) {
			const sp = makeFormulaSprite(f, sub, col);
			sp.position.set(x, y, z);
			sp.userData.baseY = y;
			this.haloGroup.add(sp);
			this.formulaSprites.push(sp);
		}
	}

	/* ---------------- 3. Escultura 3D Articulada de Arquímedes ---------------- */
	buildSculptedFigure() {
		this.bodyGroup = new THREE.Group();
		this.figureRoot.add(this.bodyGroup);

		// A. Torso con quitón e himatión helenístico drapeado (y = 0.56 .. 1.35)
		this.torsoGroup = new THREE.Group();
		this.bodyGroup.add(this.torsoGroup);

		const lathePts = [
			new THREE.Vector2(0.155, 0.55),
			new THREE.Vector2(0.172, 0.72),
			new THREE.Vector2(0.165, 0.92),
			new THREE.Vector2(0.195, 1.12),
			new THREE.Vector2(0.228, 1.27),
			new THREE.Vector2(0.145, 1.35),
			new THREE.Vector2(0.068, 1.37)
		];
		const chitonGeo = new THREE.LatheGeometry(lathePts, 36);
		// Pliegues verticales esculpidos en la túnica
		const posAttr = chitonGeo.attributes.position;
		for (let i = 0; i < posAttr.count; i++) {
			const x = posAttr.getX(i), y = posAttr.getY(i), z = posAttr.getZ(i);
			const ang = Math.atan2(z, x);
			const fold = 1 + 0.045 * Math.sin(ang * 11.0 + y * 5.0) * smoothstepJS(0.58, 1.25, y);
			// Escala el pecho ligeramente más ancho que profundo (proporción anatómica)
			posAttr.setXYZ(i, x * fold * 1.12, y, z * fold * 0.78);
		}
		chitonGeo.computeVertexNormals();
		this.addSculptMesh(chitonGeo, this.holoTunicMat, this.torsoGroup);

		// Banda diagonal del Himatión (hombro izquierdo a costado derecho)
		const sashCurve = new THREE.CatmullRomCurve3([
			new THREE.Vector3(0.21, 1.32, -0.06),
			new THREE.Vector3(0.18, 1.33, 0.11),
			new THREE.Vector3(0.02, 1.15, 0.165),
			new THREE.Vector3(-0.17, 0.94, 0.13),
			new THREE.Vector3(-0.19, 0.88, -0.08)
		]);
		const sashGeo = new THREE.TubeGeometry(sashCurve, 32, 0.048, 12, false);
		this.addSculptMesh(sashGeo, this.holoCyanMat, this.torsoGroup);

		// Ribete áureo sobre el himatión
		const trimGeo = new THREE.TubeGeometry(sashCurve, 32, 0.014, 8, false);
		trimGeo.translate(0, 0.036, 0.012);
		this.addSculptMesh(trimGeo, this.holoGoldMat, this.torsoGroup);

		// Hombros envueltos en manto
		for (const side of [-1, 1]) {
			const pad = new THREE.SphereGeometry(0.088, 18, 14);
			pad.scale(1.18, 0.82, 0.95);
			const grp = this.addSculptMesh(pad, this.holoTunicMat, this.torsoGroup);
			grp.position.set(side * 0.215, 1.285, 0.0);
		}

		// Cuello
		const neckGeo = new THREE.CylinderGeometry(0.056, 0.066, 0.11, 20);
		const neck = this.addSculptMesh(neckGeo, this.holoCyanMat, this.torsoGroup);
		neck.position.set(0, 1.39, 0.01);

		// B. Cabeza noble y expresiva + Barba articulada con la voz
		this.headGroup = new THREE.Group();
		this.headGroup.position.set(0, 1.495, 0.015);
		this.bodyGroup.add(this.headGroup);

		// Cráneo y rostro esculpido
		const headGeo = new THREE.SphereGeometry(0.106, 28, 24);
		const hPos = headGeo.attributes.position;
		for (let i = 0; i < hPos.count; i++) {
			let x = hPos.getX(i), y = hPos.getY(i), z = hPos.getZ(i);
			x *= 0.89;
			y *= 1.14;
			z *= 0.98;
			// Pómulos marcados y sienes helenísticas
			if (z > 0.02 && y > -0.03 && y < 0.04) {
				x *= 1.05;
			}
			hPos.setXYZ(i, x, y, z);
		}
		headGeo.computeVertexNormals();
		this.addSculptMesh(headGeo, this.holoCyanMat, this.headGroup);

		// Arco superciliar firme (mirada intensa de ingeniero sabio)
		for (const side of [-1, 1]) {
			const browGeo = new THREE.CapsuleGeometry(0.012, 0.036, 6, 10);
			const brow = this.addSculptMesh(browGeo, this.holoBeardMat, this.headGroup);
			brow.position.set(side * 0.036, 0.030, 0.094);
			brow.rotation.z = Math.PI / 2 - side * 0.16;
			brow.rotation.y = side * 0.22;
		}

		// Ojos luminosos (con parpadeo natural en update)
		this.eyes = [];
		const eyeMat = new THREE.MeshBasicMaterial({ color: 0xdffbff });
		for (const side of [-1, 1]) {
			const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 12, 10), eyeMat);
			eye.scale.set(1.25, 0.78, 0.7);
			eye.position.set(side * 0.034, 0.014, 0.094);
			eye.renderOrder = 6;
			this.headGroup.add(eye);
			this.eyes.push(eye);
		}

		// Nariz helenística recta
		const noseGeo = new THREE.ConeGeometry(0.018, 0.058, 12);
		noseGeo.scale(0.78, 1.0, 1.15);
		const nose = this.addSculptMesh(noseGeo, this.holoCyanMat, this.headGroup);
		nose.position.set(0, -0.002, 0.106);
		nose.rotation.x = 0.28;

		// Diadema / Cinta de filósofo geómetra (Strophion dorado)
		const filletGeo = new THREE.TorusGeometry(0.098, 0.009, 10, 32);
		filletGeo.scale(0.91, 1.0, 1.02);
		const fillet = this.addSculptMesh(filletGeo, this.holoGoldMat, this.headGroup);
		fillet.rotation.x = Math.PI / 2 - 0.12;
		fillet.position.set(0, 0.056, 0.0);

		// Cabellera ondulada sabia (mechones laterales, nuca y coronilla)
		const hairSpecs = [
			[-0.088, 0.04, 0.02, 0.042], [0.088, 0.04, 0.02, 0.042],
			[-0.094, 0.00, -0.01, 0.046], [0.094, 0.00, -0.01, 0.046],
			[-0.082, -0.04, -0.04, 0.044], [0.082, -0.04, -0.04, 0.044],
			[-0.055, 0.075, -0.05, 0.048], [0.055, 0.075, -0.05, 0.048],
			[0.0, 0.085, -0.06, 0.052], [0.0, 0.02, -0.095, 0.055],
			[-0.048, -0.02, -0.088, 0.048], [0.048, -0.02, -0.088, 0.048],
			[-0.065, 0.072, 0.035, 0.036], [0.065, 0.072, 0.035, 0.036]
		];
		for (const [hx, hy, hz, hr] of hairSpecs) {
			const hLock = new THREE.SphereGeometry(hr, 12, 10);
			hLock.scale(0.88, 1.15, 1.05);
			const m = this.addSculptMesh(hLock, this.holoBeardMat, this.headGroup);
			m.position.set(hx, hy, hz);
		}

		// Bigote poblado
		for (const side of [-1, 1]) {
			const musGeo = new THREE.CapsuleGeometry(0.014, 0.034, 6, 10);
			const mus = this.addSculptMesh(musGeo, this.holoBeardMat, this.headGroup);
			mus.position.set(side * 0.024, -0.034, 0.096);
			mus.rotation.z = Math.PI / 2 + side * 0.34;
		}

		// Mandíbula y Gran Barba Helenística Articulada con la Voz (jawGroup)
		this.jawGroup = new THREE.Group();
		this.jawGroup.position.set(0, -0.042, 0.035);
		this.headGroup.add(this.jawGroup);

		const beardCoreGeo = new THREE.ConeGeometry(0.082, 0.19, 20);
		beardCoreGeo.scale(0.96, 1.0, 0.78);
		const beardCore = this.addSculptMesh(beardCoreGeo, this.holoBeardMat, this.jawGroup);
		beardCore.rotation.x = Math.PI - 0.14;
		beardCore.position.set(0, -0.068, 0.032);

		// Mechones rizados de la barba para relieve escultórico auténtico
		for (let i = -3; i <= 3; i++) {
			const t = i / 3;
			const lockGeo = new THREE.CapsuleGeometry(0.017 - Math.abs(t) * 0.003, 0.085 - Math.abs(t) * 0.018, 6, 10);
			const lock = this.addSculptMesh(lockGeo, this.holoBeardMat, this.jawGroup);
			lock.position.set(t * 0.058, -0.062 + Math.abs(t) * 0.014, 0.052 - Math.abs(t) * 0.022);
			lock.rotation.z = -t * 0.14;
			lock.rotation.x = -0.10;
		}

		// C. Brazo Izquierdo sosteniendo el Compás Áureo de Siracusa (+X en espacio local del personaje)
		this.leftArmGroup = new THREE.Group();
		this.leftArmGroup.position.set(0.23, 1.27, 0.0);
		this.bodyGroup.add(this.leftArmGroup);

		const lUpper = this.addSculptMesh(new THREE.CylinderGeometry(0.046, 0.040, 0.25, 14), this.holoTunicMat, this.leftArmGroup);
		lUpper.position.set(0.04, -0.11, 0.02);
		lUpper.rotation.z = 0.24;
		lUpper.rotation.x = -0.22;

		const lFore = this.addSculptMesh(new THREE.CylinderGeometry(0.036, 0.030, 0.23, 14), this.holoCyanMat, this.leftArmGroup);
		lFore.position.set(0.05, -0.22, 0.13);
		lFore.rotation.x = Math.PI / 2 - 0.35;
		lFore.rotation.z = -0.25;

		const lHand = this.addSculptMesh(new THREE.SphereGeometry(0.034, 12, 10), this.holoCyanMat, this.leftArmGroup);
		lHand.position.set(0.02, -0.18, 0.24);

		// Compás de proporción áurea en la mano izquierda
		const compassGrp = new THREE.Group();
		compassGrp.position.set(0.01, -0.12, 0.27);
		compassGrp.rotation.z = 0.18;
		compassGrp.rotation.x = -0.25;
		this.leftArmGroup.add(compassGrp);
		const cHinge = this.addSculptMesh(new THREE.SphereGeometry(0.016, 10, 8), this.holoGoldMat, compassGrp);
		cHinge.position.y = 0.08;
		for (const s of [-1, 1]) {
			const leg = this.addSculptMesh(new THREE.ConeGeometry(0.008, 0.18, 8), this.holoGoldMat, compassGrp);
			leg.position.set(s * 0.026, -0.005, 0);
			leg.rotation.z = Math.PI + s * 0.26;
		}

		// D. Brazo Derecho Cinemático con Estilete Puntero (-X local, orientado hacia el Mecanismo)
		this.rightShoulder = new THREE.Group();
		this.rightShoulder.position.set(-0.235, 1.28, 0.02);
		this.bodyGroup.add(this.rightShoulder);

		// El grupo rightArmAim apunta su eje +Z local hacia el objetivo 3D
		this.rightArmAim = new THREE.Group();
		this.rightShoulder.add(this.rightArmAim);

		const rUpper = this.addSculptMesh(new THREE.CylinderGeometry(0.045, 0.038, 0.24, 14), this.holoTunicMat, this.rightArmAim);
		rUpper.rotation.x = Math.PI / 2;
		rUpper.position.z = 0.11;

		const rFore = this.addSculptMesh(new THREE.CylinderGeometry(0.035, 0.027, 0.22, 14), this.holoCyanMat, this.rightArmAim);
		rFore.rotation.x = Math.PI / 2;
		rFore.position.z = 0.31;

		const rHand = this.addSculptMesh(new THREE.SphereGeometry(0.032, 12, 10), this.holoCyanMat, this.rightArmAim);
		rHand.position.z = 0.43;

		// Estilete geométrico de bronce y luz (gnomon)
		const stylus = this.addSculptMesh(new THREE.CylinderGeometry(0.004, 0.009, 0.20, 10), this.holoGoldMat, this.rightArmAim);
		stylus.rotation.x = Math.PI / 2;
		stylus.position.z = 0.52;

		this.stylusTip = new THREE.Object3D();
		this.stylusTip.position.set(0, 0, 0.62);
		this.rightArmAim.add(this.stylusTip);

		const tipGem = new THREE.Mesh(
			new THREE.SphereGeometry(0.013, 12, 10),
			new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
		);
		tipGem.renderOrder = 7;
		this.stylusTip.add(tipGem);
	}

	/* ---------------- 4. Haz Puntero Coherente y Retícula 3D ---------------- */
	buildPointerBeamAndReticle() {
		this.beamGroup = new THREE.Group();
		this.beamGroup.visible = false;
		this.scene.add(this.beamGroup);

		// Línea luminosa principal estilete → objetivo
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

		// Pulsos de fotones viajando por el haz hacia la pieza explicada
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

		// Retícula 3D sobre el engranaje / dial señalado
		this.reticle = new THREE.Group();
		const outerRing = new THREE.Mesh(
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
		const innerRing = new THREE.Mesh(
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
		this.reticleOuter = outerRing;
		this.reticleInner = innerRing;
		this.reticle.add(outerRing, innerRing);
		this.reticle.renderOrder = 8;
		this.beamGroup.add(this.reticle);

		// Etiqueta flotante 3D sobre la retícula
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
		ctx.font = `700 27px ${SANS}`;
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
			this.cartDirty = true;
		};
		img.src = './assets/arquimedes-holo.webp';
	}

	drawCartouche() {
		const W = this.cartW, H = this.cartH;
		const ctx = this.cartCtx;
		const step = MASTERCLASS_STEPS[this.stepIdx];
		const prog = this.getProgress();

		ctx.clearRect(0, 0, W, H);

		// Fondo translúcido de obsidiana y borde cian/oro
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

		// Medallón holográfico con el retrato de nuestro Arquímedes
		const cx = 88, cy = 88, cr = 52;
		ctx.save();
		ctx.beginPath();
		ctx.arc(cx, cy, cr, 0, TAU);
		ctx.closePath();
		ctx.clip();
		if (this.avatarImg) {
			ctx.drawImage(this.avatarImg, cx - cr, cy - cr, cr * 2, cr * 2);
			ctx.fillStyle = 'rgba(56, 215, 255, 0.18)';
			ctx.fillRect(cx - cr, cy - cr, cr * 2, cr * 2);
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

		// Cabecera del capítulo
		ctx.textAlign = 'left';
		ctx.fillStyle = '#68e8ff';
		ctx.font = `700 22px ${SANS}`;
		ctx.fillText(`CAPÍTULO ${step.roman} DE VIII · ${step.gr}`, 160, 58, W - 195);

		ctx.fillStyle = '#f6d884';
		ctx.font = `700 34px ${SERIF}`;
		ctx.fillText(step.title, 160, 102, W - 195);

		// Barra de progreso del capítulo
		ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
		ctx.beginPath();
		ctx.roundRect(160, 120, W - 196, 10, 5);
		ctx.fill();
		ctx.fillStyle = '#5ee6ff';
		ctx.beginPath();
		ctx.roundRect(160, 120, Math.max(12, (W - 196) * prog), 10, 5);
		ctx.fill();

		// Subtítulo activo sincronizado
		const activeSeg = this.currentSubtitleSegment(step, prog);
		ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
		ctx.beginPath();
		ctx.roundRect(34, 154, W - 68, 250, 20);
		ctx.fill();

		ctx.fillStyle = '#f3f7ff';
		ctx.font = `500 29px ${SANS}`;
		const lines = wrapParagraph(ctx, `«${activeSeg}»`, W - 116);
		lines.slice(0, 5).forEach((ln, idx) => {
			ctx.fillText(ln, 58, 202 + idx * 44, W - 116);
		});

		// 5 botones táctiles 3D
		const defs = [
			{ id: 'prev', label: '⏮ Ant.' },
			{ id: 'pause', label: this.paused ? '▶ Seguir' : '❚❚ Pausa', active: !this.paused },
			{ id: 'next', label: '⏭ Sig.' },
			{ id: 'replay', label: '🔁 Repetir' },
			{ id: 'close', label: '✕ Cerrar', danger: true }
		];
		const gap = 14;
		const bw = (W - 68 - gap * (defs.length - 1)) / defs.length;
		const by = 424, bh = 84;
		this.cartButtons = defs.map((d, i) => ({ ...d, x: 34 + i * (bw + gap), y: by, w: bw, h: bh }));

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

		if (hit.id === 'prev') this.prevStep();
		else if (hit.id === 'pause') this.togglePause();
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
			}
		});
		this.audioEl.addEventListener('ended', () => {
			if (!this.active || this.paused) return;
			this.onChapterAudioFinished();
		});
		this.audioEl.addEventListener('error', () => {
			if (!this.active) return;
			this.startFallbackSpeech(MASTERCLASS_STEPS[this.stepIdx]);
		});
	}

	playStepAudio(step) {
		this.stopFallbackSpeech();
		this.usingFallbackSpeech = false;
		this.stepElapsed = 0;
		this.stepDuration = step.fallbackDuration || 24;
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
			p.catch(() => {
				if (this.active && !this.paused) {
					this.startFallbackSpeech(step);
				}
			});
		}
	}

	startFallbackSpeech(step) {
		this.usingFallbackSpeech = true;
		this.stepElapsed = 0;
		this.stepDuration = step.fallbackDuration || 24;
		if (!('speechSynthesis' in window)) return;
		try {
			window.speechSynthesis.cancel();
			const fullText = step.segments.map((s) => s.text).join(' ');
			const utt = new SpeechSynthesisUtterance(fullText);
			utt.lang = 'es-ES';
			utt.rate = 0.95;
			utt.pitch = 0.82;
			const voices = window.speechSynthesis.getVoices();
			const esSpain = voices.find((v) => /es[-_]ES/i.test(v.lang) && /jorge|pablo|alvaro|male|google/i.test(v.name))
				|| voices.find((v) => /es[-_]ES/i.test(v.lang))
				|| voices.find((v) => /^es/i.test(v.lang));
			if (esSpain) utt.voice = esSpain;
			utt.onend = () => {
				if (this.active && !this.paused && this.usingFallbackSpeech) {
					this.onChapterAudioFinished();
				}
			};
			window.speechSynthesis.speak(utt);
		} catch { /* sin síntesis local */ }
	}

	stopFallbackSpeech() {
		if ('speechSynthesis' in window) {
			try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
		}
	}

	onChapterAudioFinished() {
		if (this.stepIdx < MASTERCLASS_STEPS.length - 1) {
			this.autoAdvanceTimer = 1.15; // Breve respiración dramática entre capítulos
		} else {
			// Capítulo VIII completado: mantiene a Arquímedes presente en calma o permite repetir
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
		this.root.visible = true;
		this.hooks.sound?.playHoloSound?.('materialize');
		this.goToStep(fromStep, true);
	}

	stop() {
		if (!this.active) return;
		this.active = false;
		this.paused = false;
		this.revealTarget = 0;
		this.autoAdvanceTimer = 0;
		this.mechRotYTarget = 0;
		this.audioEl.pause();
		this.stopFallbackSpeech();
		this.hooks.sound?.setSpeechDucking?.(false);
		this.hooks.sound?.playHoloSound?.('dematerialize');
		this.beamGroup.visible = false;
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
		if (!this.active) {
			this.start(0);
			return;
		}
		this.paused = !this.paused;
		this.autoAdvanceTimer = 0;
		if (this.paused) {
			this.audioEl.pause();
			if (this.usingFallbackSpeech && 'speechSynthesis' in window) {
				try { window.speechSynthesis.pause(); } catch { /* ignore */ }
			}
			this.hooks.sound?.setSpeechDucking?.(false);
		} else {
			// Si terminó el último capítulo y pulsa Seguir, reinicia desde el principio
			if (this.stepIdx === MASTERCLASS_STEPS.length - 1 && this.getProgress() >= 0.98) {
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
		const next = (this.stepIdx + 1) % MASTERCLASS_STEPS.length;
		this.goToStep(next, false);
	}

	prevStep() {
		if (!this.active) return this.start(0);
		const prev = (this.stepIdx - 1 + MASTERCLASS_STEPS.length) % MASTERCLASS_STEPS.length;
		this.goToStep(prev, false);
	}

	replayStep() {
		if (!this.active) return this.start(0);
		this.goToStep(this.stepIdx, false);
	}

	goToStep(idx, silentTransition = false) {
		this.stepIdx = THREE.MathUtils.clamp(idx, 0, MASTERCLASS_STEPS.length - 1);
		this.paused = false;
		this.firedCues.clear();
		this.autoAdvanceTimer = 0;
		if (!silentTransition) this.hooks.sound?.playHoloSound?.('step');

		const step = MASTERCLASS_STEPS[this.stepIdx];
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
		step.cues.forEach((cue, idx) => {
			if (prog >= cue.at && !this.firedCues.has(idx)) {
				this.firedCues.add(idx);
				if (cue.rotY !== undefined) this.mechRotYTarget = cue.rotY;
				if (cue.caseState !== undefined) this.hooks.setCaseState?.(cue.caseState);
				if (cue.train !== undefined) this.hooks.setTrain?.(cue.train);
				if (cue.xray !== undefined) this.hooks.setXray?.(cue.xray);
				if (cue.explode !== undefined) this.hooks.setExplode?.(cue.explode);
				if (cue.finish !== undefined) this.hooks.setFinish?.(cue.finish);
				if (cue.speedIdx !== undefined) this.hooks.setSpeedIdx?.(cue.speedIdx);
				if (cue.playing !== undefined) this.hooks.setPlaying?.(cue.playing);
				if (cue.sightlines !== undefined) this.hooks.setSightlines?.(cue.sightlines);
				if (cue.warpSolar) this.hooks.warpEclipse?.('solar');
				if (cue.target) this.activeTargetSpec = cue.target;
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
		this.floorColumn.visible = true;
		this.root.scale.setScalar(1.0);
		this.root.position.copy(tholosPos).add(new THREE.Vector3(0.82, 0.0, 0.22));
		// Orientado hacia el visitante con ligero giro hacia el mecanismo central
		this.root.rotation.set(0, -0.52, 0);
	}

	placeInAR(headPos, forwardDir, mechPos) {
		this.isAR = true;
		this.floorColumn.visible = false;
		this.root.scale.setScalar(0.72);
		const right = new THREE.Vector3(-forwardDir.z, 0, forwardDir.x).normalize();
		this.root.position.copy(mechPos).addScaledVector(right, 0.52);
		this.root.position.y = mechPos.y - 0.52;
		this.root.lookAt(headPos.x, this.root.position.y, headPos.z);
	}

	notifyUI() {
		const step = MASTERCLASS_STEPS[this.stepIdx];
		const prog = this.getProgress();
		this.hooks.onStateChange?.({
			active: this.active,
			paused: this.paused,
			stepIdx: this.stepIdx,
			totalSteps: MASTERCLASS_STEPS.length,
			roman: step.roman,
			title: step.title,
			gr: step.gr,
			subtitle: this.currentSubtitleSegment(step, prog),
			progress: prog
		});
	}

	/* ---------------- 9. Actualización Fotograma a Fotograma ---------------- */
	update(dt, now, camera) {
		this.clockTime += dt;
		this.sharedUniforms.uTime.value = this.clockTime;

		// Animar aparición / desaparición láser
		const revSpeed = this.revealTarget > this.reveal ? 1.35 : 2.1;
		this.reveal += (this.revealTarget - this.reveal) * Math.min(1, dt * revSpeed * 2.4);
		if (Math.abs(this.revealTarget - this.reveal) < 0.002) this.reveal = this.revealTarget;
		this.sharedUniforms.uReveal.value = this.reveal;

		if (this.reveal <= 0.002 && !this.active) {
			this.root.visible = false;
			this.beamGroup.visible = false;
			return;
		}
		this.root.visible = true;

		// Altura mundial de la frontera láser de materialización
		this.root.updateMatrixWorld(true);
		const baseW = this.root.getWorldPosition(this._vA);
		const scaleY = this.root.scale.y;
		this.sharedUniforms.uFrontierY.value = baseW.y + (0.46 + this.reveal * 1.48) * scaleY;
		this.holoLight.intensity = 1.35 * this.reveal * (0.85 + 0.35 * this.voiceEnergy);

		// Avance temporal y cues del capítulo activo
		const step = MASTERCLASS_STEPS[this.stepIdx];
		if (this.active && !this.paused) {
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

		// Giro motorizado suave del mecanismo para mostrar la cara trasera en Capítulos VI y VII
		const mech = this.hooks.getMech?.();
		if (mech && this.mechRotYTarget !== null && !this.isAR) {
			let diff = this.mechRotYTarget - mech.root.rotation.y;
			while (diff > Math.PI) diff -= TAU;
			while (diff < -Math.PI) diff += TAU;
			if (Math.abs(diff) > 0.002) {
				mech.root.rotation.y += diff * Math.min(1, dt * 3.2);
			} else if (!this.active && Math.abs(this.mechRotYTarget) < 0.001) {
				mech.root.rotation.y = 0;
				this.mechRotYTarget = null;
			}
		}

		// Energía vocal real (HRTF + FFT) o envolvente sintética de respaldo
		let rawVoice = 0;
		if (this.active && !this.paused && this.autoAdvanceTimer <= 0) {
			rawVoice = this.hooks.sound?.sampleVoiceEnergy?.() || 0;
			if (this.usingFallbackSpeech || rawVoice < 0.01 && !this.audioEl.paused) {
				rawVoice = Math.max(
					rawVoice,
					0.32 + 0.28 * Math.sin(this.clockTime * 11.5) * Math.sin(this.clockTime * 4.3)
				);
			}
		}
		this.voiceEnergy += (rawVoice - this.voiceEnergy) * Math.min(1, dt * 16);
		this.sharedUniforms.uVoice.value = this.voiceEnergy;

		// Actualizar audio espacial 3D en la posición de la boca de Arquímedes
		const headWorld = this.headGroup.getWorldPosition(this._vB);
		this.hooks.sound?.updateSpatialVoice?.(headWorld, camera);

		// Animación viva de Arquímedes: respiración, mandíbula/barba, parpadeo y mirada inteligente
		const breath = Math.sin(this.clockTime * 1.75) * 0.008;
		this.torsoGroup.position.y = breath;
		this.jawGroup.rotation.x = this.voiceEnergy * 0.21;
		this.jawGroup.position.y = -0.042 - this.voiceEnergy * 0.007;

		// Parpadeo natural cada ~4.6 s
		const blinkCycle = this.clockTime % 4.6;
		const blink = blinkCycle > 4.42 ? Math.sin(((blinkCycle - 4.42) / 0.18) * Math.PI) : 0;
		for (const eye of this.eyes) {
			eye.scale.y = Math.max(0.1, 0.78 * (1 - blink));
		}

		// Rotación de emblemas geométricos y motas ascendentes
		this.inscrBand.rotation.y = this.clockTime * 0.28;
		this.tombEmblem.rotation.y = this.clockTime * 0.32;
		this.tombEmblem.rotation.z = Math.sin(this.clockTime * 0.4) * 0.12;
		this.archSpiral.rotation.z = -this.clockTime * 0.55;
		this.voiceWaveRing.scale.setScalar(1 + this.voiceEnergy * 0.28);
		this.voiceWaveRing.material.opacity = (0.35 + this.voiceEnergy * 0.55) * this.reveal;

		for (let i = 0; i < this.formulaSprites.length; i++) {
			const sp = this.formulaSprites[i];
			sp.position.y = sp.userData.baseY + Math.sin(this.clockTime * 1.4 + i * 2.1) * 0.018;
			sp.material.opacity = 0.68 * this.reveal;
		}

		const mArr = this.moteGeo.attributes.position.array;
		for (let i = 0; i < this.moteSeeds.length; i++) {
			const ms = this.moteSeeds[i];
			const age = (this.clockTime * ms.speed + ms.phase) % 1.0;
			const ang = ms.ang + age * 3.2;
			const rad = ms.rad * (0.65 + 0.65 * age);
			mArr[i * 3] = Math.cos(ang) * rad;
			mArr[i * 3 + 1] = 0.54 + age * 1.26;
			mArr[i * 3 + 2] = Math.sin(ang) * rad;
		}
		this.moteGeo.attributes.position.needsUpdate = true;

		// Resolver objetivo 3D señalado y orientar brazo derecho + mirada
		if (this.activeTargetSpec) {
			this.resolveTargetWorld(this.activeTargetSpec, this.currentTargetWorld);
			this.smoothedTargetWorld.lerp(this.currentTargetWorld, Math.min(1, dt * 5.5));
			this.drawCalloutBadge(this.activeTargetSpec.label || '');
		}

		// Mirada alterna con naturalidad entre los ojos del visitante (65%) y el engranaje explicado (35%)
		if (camera) {
			const camW = camera.getWorldPosition(this._vA);
			const gazeMix = 0.5 + 0.5 * Math.sin(this.clockTime * 0.65);
			const lookPt = this._vC.copy(camW).lerp(this.smoothedTargetWorld, gazeMix > 0.68 ? 0.55 : 0.12);
			const localLook = this.bodyGroup.worldToLocal(lookPt.clone()).sub(this.headGroup.position);
			const yaw = THREE.MathUtils.clamp(Math.atan2(localLook.x, Math.max(0.15, localLook.z)), -0.55, 0.55);
			const pitch = THREE.MathUtils.clamp(-Math.atan2(localLook.y, Math.hypot(localLook.x, localLook.z)), -0.42, 0.35);
			this.headGroup.rotation.y += (yaw - this.headGroup.rotation.y) * Math.min(1, dt * 4.5);
			this.headGroup.rotation.x += (pitch - this.headGroup.rotation.x) * Math.min(1, dt * 4.5);
		}

		// Orientar brazo derecho hacia el punto exacto del mecanismo o de la cúpula (con protección cenital)
		const localTargetArm = this.rightShoulder.worldToLocal(this.smoothedTargetWorld.clone());
		const lenArm = localTargetArm.length();
		if (lenArm > 1e-4) {
			const upVec = Math.abs(localTargetArm.y / lenArm) > 0.95
				? new THREE.Vector3(0, 0, 1)
				: new THREE.Vector3(0, 1, 0);
			this._mA.lookAt(localTargetArm, new THREE.Vector3(0, 0, 0), upVec);
			this._qA.setFromRotationMatrix(this._mA);
			this.rightArmAim.quaternion.slerp(this._qA, Math.min(1, dt * 6.0));
		}

		// Actualizar haz puntero y retícula 3D
		const showBeam = this.active && this.reveal > 0.62 && !!this.activeTargetSpec;
		this.beamGroup.visible = showBeam;
		if (showBeam) {
			this.rightArmAim.updateMatrixWorld(true);
			const tipW = this.stylusTip.getWorldPosition(this._vA);
			const tgtW = this.smoothedTargetWorld;

			const bPos = this.beamLine.geometry.attributes.position;
			bPos.setXYZ(0, tipW.x, tipW.y, tipW.z);
			bPos.setXYZ(1, tgtW.x, tgtW.y, tgtW.z);
			bPos.needsUpdate = true;

			const pPos = this.beamParticlesGeo.attributes.position;
			for (let i = 0; i < pPos.count; i++) {
				const u = ((this.clockTime * 0.85 + i / pPos.count) % 1.0);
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

		// Redibujar cartela 3D y HUD 2D a ~6 Hz (o inmediatamente si cambió botón/estado)
		if (this.cartDirty || now - this.lastCartDraw > 160) {
			this.lastCartDraw = now;
			this.drawCartouche();
			if (this.active) this.notifyUI();
		}
	}
}

function smoothstepJS(edge0, edge1, x) {
	const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
	return t * t * (3 - 2 * t);
}
