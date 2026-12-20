/**
 * antikythera.manifest.js — Manifiesto Declarativo Oficial de la Exposición
 * «Tholos de Arquímedes · Mecanismo de Anticitera XR» sobre Tholos XR Engine v1.0.0.
 *
 * Sirve como referencia canónica para futuras demostraciones VR/AR en deft.work.
 */

export const ANTIKYTHERA_MANIFEST = {
	id: 'antikythera-tholos-archimedes',
	version: '2.0.0',
	domain: 'https://antikythera.deft.work/arquimedes/',
	title: {
		es: 'Tholos de Arquímedes · Mecanismo de Anticitera XR',
		en: 'Tholos of Archimedes · Antikythera Mechanism XR'
	},
	inventoryRef: 'National Archaeological Museum of Athens · Inv. X 15087 (82 fragments)',
	supportedLangs: ['es', 'en'],
	xrModes: ['desktop-3d', 'immersive-vr', 'immersive-ar', 'hand-tracking'],
	evidenceTiers: [
		{ id: 'preserved', hex: '#2dd498', labelEs: 'Evidencia física conservada (Frag. A–D)', labelEn: 'Physically preserved bronze (Frag. A–D)' },
		{ id: 'deduced', hex: '#f5b841', labelEs: 'Deducción epigráfica / geométrica (AMRP / Iversen 2017)', labelEn: 'Epigraphic / geometric deduction (AMRP / Iversen 2017)' },
		{ id: 'hypothetical', hex: '#47d7ff', labelEs: 'Hipótesis mecánica (UCL 2021 / Calípico 2008)', labelEn: 'Mechanical hypothesis (UCL 2021 / Callippic 2008)' }
	],
	fragments: ['A', 'B', 'C', 'D', 'EFG'],
	acts: [
		{
			id: 'act1',
			roman: 'I',
			chapters: 8,
			titleEs: 'El Cosmos de Bronce: Astronomía y Engranajes',
			titleEn: 'The Bronze Cosmos: Astronomy & Gear Trains'
		},
		{
			id: 'act2',
			roman: 'II',
			chapters: 6,
			titleEs: 'Odisea Arqueológica (1900–2024): Del Pecio a la Micro-CT',
			titleEn: 'Archaeological Odyssey (1900–2024): From Shipwreck to Micro-CT'
		},
		{
			id: 'act3',
			roman: 'III',
			chapters: 4,
			titleEs: 'Laboratorio Interactivo de Mecánica Celeste',
			titleEn: 'Interactive Celestial Mechanics Laboratory'
		},
		{
			id: 'act4',
			roman: 'IV',
			chapters: 4,
			titleEs: '2.100 Años de Computación Transparente',
			titleEn: '2,100 Years of Transparent Computation'
		}
	],
	labExperiments: [
		'hipparchus-pin-slot-eccentricity-mm',
		'epicyclic-retrograde-loops-3d',
		'saros-2100yr-eclipse-verification'
	],
	primarySources: [
		'Price (1974) Gears from the Greeks',
		'Freeth, Bitsakis, Moussas, Seiradakis et al. (AMRP), Nature 444 (2006) & Nature 454 (2008)',
		'Anastasiou, Seiradakis, Evans et al. (2016) Almagest — Saros eclipse glyphs',
		'Iversen (2017) Hesperia 86 & Jones (2017) — Corinthian-Syracusan calendar & 6 Panhellenic Games',
		'Freeth et al. (UCL), Scientific Reports 11 (2021) — Front planetary Cosmos & Fragment D (63 teeth)',
		'Woan & Bayley (Univ. Glasgow), Horological Journal (2024) — Fragment C calendar ring Bayesian analysis'
	]
};
