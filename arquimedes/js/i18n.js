/**
 * i18n.js — Motor bilingüe reactivo (Español / English + Epigrafía Griega Antigua)
 * para el Tholos de Arquímedes (antikythera.deft.work/arquimedes/).
 *
 * Cumple WCAG 3.1.1 (lang dinámico en <html>, <title> y <meta name="description">)
 * y WCAG 3.1.2 (etiquetado de partes por idioma), permitiendo conmutación instantánea
 * en vivo tanto desde el HUD 2D como desde la Consola Espacial 3D en Meta Quest VR/AR.
 */

export const SUPPORTED_LANGS = ['es', 'en'];

function detectInitialLang() {
	try {
		const q = new URLSearchParams(window.location.search);
		const urlLang = (q.get('lang') || q.get('idioma') || '').toLowerCase().slice(0, 2);
		if (SUPPORTED_LANGS.includes(urlLang)) return urlLang;
	} catch { /* ignore */ }

	try {
		const saved = (localStorage.getItem('arch-lang') || '').toLowerCase().slice(0, 2);
		if (SUPPORTED_LANGS.includes(saved)) return saved;
	} catch { /* ignore */ }

	try {
		const navList = navigator.languages?.length ? navigator.languages : [navigator.language || 'es'];
		const primary = String(navList[0] || 'es').toLowerCase();
		return primary.startsWith('es') ? 'es' : 'en';
	} catch {
		return 'es';
	}
}

let currentLang = detectInitialLang();
const listeners = new Set();

export const getLang = () => currentLang;
export const isEn = () => currentLang === 'en';
export const pick = (esVal, enVal) => (currentLang === 'en' ? enVal : esVal);

export function applyDocumentMeta(lang = currentLang) {
	if (typeof document === 'undefined') return;
	const s = UI_STRINGS[lang] || UI_STRINGS.es;
	document.documentElement.lang = lang;
	document.title = s.docTitle;
	const desc = document.querySelector('meta[name="description"]');
	if (desc) desc.setAttribute('content', s.docDescription);
}

export function setLang(nextLang, { persist = true, updateUrl = true } = {}) {
	const norm = String(nextLang || '').toLowerCase().slice(0, 2);
	if (!SUPPORTED_LANGS.includes(norm)) return currentLang;
	const changed = norm !== currentLang;
	currentLang = norm;

	if (persist) {
		try { localStorage.setItem('arch-lang', currentLang); } catch { /* ignore */ }
	}
	if (updateUrl && typeof window !== 'undefined' && window.history?.replaceState) {
		try {
			const url = new URL(window.location.href);
			url.searchParams.set('lang', currentLang);
			url.searchParams.delete('idioma');
			window.history.replaceState(null, '', url.toString());
		} catch { /* ignore */ }
	}

	applyDocumentMeta(currentLang);
	if (changed) {
		for (const fn of listeners) {
			try { fn(currentLang); } catch (err) { console.error(err); }
		}
	}
	return currentLang;
}

export function toggleLang() {
	return setLang(currentLang === 'es' ? 'en' : 'es');
}

export function onLangChange(fn) {
	listeners.add(fn);
	return () => listeners.delete(fn);
}

export function t(key) {
	const dict = UI_STRINGS[currentLang] || UI_STRINGS.es;
	return dict[key] ?? UI_STRINGS.es[key] ?? key;
}

/* ------------------------------------------------------------------ */
/*  Constelaciones IAU en inglés para las 46 entradas de sky.json      */
/* ------------------------------------------------------------------ */
export const CONS_EN = {
	'Andrómeda': 'Andromeda',
	'Acuario': 'Aquarius',
	'Águila': 'Aquila',
	'Carnero': 'Aries',
	'Cochero': 'Auriga',
	'Boyero': 'Bootes',
	'Jirafa': 'Camelopardalis',
	'Cangrejo': 'Cancer',
	'Lebreles': 'Canes Venatici',
	'Perro\u2005Mayor': 'Canis Major',
	'Perro\u2005Menor': 'Canis Minor',
	'Capricornio': 'Capricornus',
	'Carina': 'Carina',
	'Casiopea': 'Cassiopeia',
	'Centauro': 'Centaurus',
	'Cefeo': 'Cepheus',
	'Ballena': 'Cetus',
	'Corona\u2005Boreal': 'Corona Borealis',
	'Cruz\u2005del\u2005Sur': 'Crux',
	'Cisne': 'Cygnus',
	'Dragón': 'Draco',
	'Erídano': 'Eridanus',
	'Gemelos': 'Gemini',
	'Hércules': 'Hercules',
	'Hidra': 'Hydra',
	'León': 'Leo',
	'Balanza': 'Libra',
	'Lira': 'Lyra',
	'Unicornio': 'Monoceros',
	'Ofiuco': 'Ophiuchus',
	'Orión': 'Orion',
	'Pavo': 'Pavo',
	'Pegaso': 'Pegasus',
	'Perseo': 'Perseus',
	'Fénix': 'Phoenix',
	'Peces': 'Pisces',
	'Pez\u2005Austral': 'Piscis Austrinus',
	'Popa': 'Puppis',
	'Sagitario': 'Sagittarius',
	'Escorpión': 'Scorpius',
	'Toro': 'Taurus',
	'Triángulo\u2005Austral': 'Triangulum Australe',
	'Osa\u2005Mayor': 'Ursa Major',
	'Osa\u2005Menor': 'Ursa Minor',
	'Vela': 'Vela',
	'Virgen': 'Virgo'
};

/* ------------------------------------------------------------------ */
/*  Diccionario completo de interfaz 2D, Consola 3D y Panel Científico */
/* ------------------------------------------------------------------ */
export const UI_STRINGS = {
	es: {
		docTitle: 'Tholos de Arquímedes · Mecanismo de Anticitera en VR / AR',
		docDescription: 'Reconstrucción científica e interactiva en WebXR (VR y AR Passthrough para Meta Quest) del Mecanismo de Anticitera: trenes conservados (AMRP 2006–2016), epiciclos planetarios UCL 2021, calendario corintio-siracusano y eclipses físicos.',
		loadingInit: 'ΑΡΧΙΜΗΔΗΣ · forjando el Tholos y los epiciclos del Cosmos…',
		stepSky: 'leyendo el catálogo estelar Hipparcos',
		stepTholos: 'erigiendo el peristilo del Tholos sobre el Egeo',
		stepGears: 'tallando los 35 engranajes y los 5 epiciclos del Cosmos',
		stepConsole: 'disponiendo la consola de bronce y el heraldo celeste',
		stepHologram: 'invocando el proyector holográfico de Arquímedes',
		stepOpenSky: 'abriendo las puertas del cielo',

		brandTitle: '🏛️ ΘΟΛΟΣ ΑΡΧΙΜΗΔΟΥΣ · Anticitera XR',
		brandSubtitle: 'Peristilo del Egeo',
		btnScienceTop: '📜 Ciencia y Límites · AMRP / UCL ⓘ',
		btnScienceTopTitle: 'Fuentes arqueológicas (AMRP 2006–2016, Iversen 2017, UCL 2021, Glasgow 2024) y límites de la reconstrucción (Atajo: I)',
		btnShareTop: '🔗 Citar / Compartir',
		btnShareTopCopied: '✓ Enlace copiado',
		btnShareTopTitle: 'Copiar enlace permanente reproducible al estado exacto actual: fecha, acto, despiece, fragmento y laboratorio (Atajo: U)',
		shareToastTitle: 'Enlace Permanente Copiado',
		shareToastGr: 'ΜΝΗΜΗ · ΣΥΝΔΕΣΜΟΣ ΣΚΗΝΗΣ',
		shareToastDetail: 'La URL reproduce exactamente esta fecha, vista 3D, fragmento y parámetros',
		btnArchaeoTop: '🏛️ Fragmentos (A–G) y Epigrafía ⓘ',
		btnArchaeoTopTitle: 'Explorar el Mapa 3D de Fragmentos del Museo de Atenas (A–G) y el Lector Epigráfico Interactivo de glifos del Saros y meses corintio-siracusanos (Atajo: F)',
		btnLabTop: '⚗️ Laboratorio Celeste ⓘ',
		btnLabTopTitle: 'Abrir el Laboratorio Interactivo de Mecánica Celeste: excentricidad lunar de 1,1 mm de Hiparco, lazo retrógrado de Marte y eclipse del 12 ago 2026 (Atajo: B)',
		link2DSim: '← Simulador 2D',
		langGroupLabel: 'Selector de idioma',
		btnMasterTopIdle: '🗣 Holograma de Arquímedes',
		btnMasterTopLive: '🗣 Arquímedes: En vivo',
		btnMasterTopTitle: 'Activar la presentación guiada del Holograma de Arquímedes con voz paso a paso (Atajo: M)',
		btnVR: '🥽 Entrar en VR',
		btnAR: '✨ Portal AR (Quest)',
		btnExit: '✕ Salir',
		btnExitTitle: 'Volver al simulador 2D',

		hudPausedSuffix: ' · pausa',
		hudSolarEclipse: ' · ☀ ECLIPSE SOLAR',
		hudLunarEclipse: ' · 🌑 ECLIPSE LUNAR',

		tourAriaLabel: 'Clase magistral del Holograma de Arquímedes',
		tourAvatarAlt: 'Holograma de Arquímedes de Siracusa',
		tourKickerFmt: (roman, gr) => `CAPÍTULO ${roman} DE VIII · ${gr}`,
		tourKickerActFmt: (actRoman, roman, totalRoman, gr) => `ACTO ${actRoman} · CAP. ${roman}/${totalRoman} · ${gr}`,
		tourActsAria: 'Seleccionar acto de la presentación',
		act1Tab: '⚙ Acto I · El Cosmos',
		act2Tab: '🏺 Acto II · Odisea (1900–2024)',
		act3Tab: '⚗️ Acto III · Lab. Celeste',
		act4Tab: '🏛️ Acto IV · 2.100 Años',
		act1TitleAttr: 'Acto I (8 capítulos): Funcionamiento astronómico y mecánico del instrumento',
		act2TitleAttr: 'Acto II (6 capítulos): Del naufragio de 1900 a la microtomografía CT de 2005 y 2024',
		act3TitleAttr: 'Acto III (4 capítulos): Experimentos guiados de anomalía lunar (1,1 mm), retrogradación de Marte y eclipse de 2026',
		act4TitleAttr: 'Acto IV (4 capítulos): De las esferas de Cicerón y Al-Biruni a la computación transparente y auditable',
		holoCartSwitchAct1: '⇄ Acto I',
		holoCartSwitchAct2: '⇄ Acto II',
		holoCartSwitchAct3: '⇄ Acto III',
		holoCartSwitchAct4: '⇄ Acto IV',
		btnUnlockVoice: '🔊 Activar voz de Arquímedes (o pulsa en cualquier punto)',
		tourChaptersLabel: 'Capítulos de la presentación',
		btnTourPrev: '⏮ Ant.',
		btnTourPrevTitle: 'Capítulo anterior ([)',
		btnTourPausePlay: '▶ Seguir',
		btnTourPausePause: '❚❚ Pausa',
		btnTourPauseVoice: '🔊 Activar voz',
		btnTourNext: '⏭ Sig.',
		btnTourNextTitle: 'Capítulo siguiente (])',
		btnTourReplay: '🔁 Repetir',
		btnTourReplayTitle: 'Repetir capítulo actual',
		btnTourClose: '✕ Cerrar',
		btnTourCloseTitle: 'Cerrar Modo Maestro (Esc)',

		btnMasterDockIdle: '🗣 Guía: Arquímedes',
		btnMasterDockLive: '🗣 Guía: Activa',
		btnPlayPause: '❚❚ Pausa',
		btnPlayRun: '▶ Marcha',
		slowerTitle: 'Reducir velocidad (←)',
		fasterTitle: 'Aumentar velocidad (→)',
		reverseTitle: 'Invertir sentido del tiempo (R)',
		caseClosed: '📦 Abrir puertas',
		caseOpen: '📤 Extraer chasis',
		caseExtracted: '📥 Guardar en caja',
		explodeLabel: '⚙ Despiece',
		btnEvidenceIdle: '🏺 Evidencia',
		btnEvidenceOn: '🏺 Evidencia: Sí',
		btnEvidenceTitle: 'Colorear piezas físicas conservadas frente a deducciones epigráficas e hipótesis mecánicas (Atajo: C)',
		btnXrayIdle: '🔬 Rayos X',
		btnXrayOn: '🔬 Rayos X: Sí',
		btnFinishForged: '✨ Oro Forjado',
		btnFinishWreck: '🏺 Naufragio',
		trainSelectAria: 'Resaltar tren cinemático de engranajes',
		trainOptAll: '⚙ Tren: Todos',
		trainOptSolar: '☀ Tren Solar (b1/a1)',
		trainOptCosmos: '🪐 Cosmos Planetario (UCL 2021)',
		trainOptLunar: '🌙 Anomalía Lunar (Hiparco)',
		trainOptMetonic: '📅 Espiral Metónica (Corinto/Siracusa)',
		trainOptOlympiad: '🏛️ Juegos Panhelénicos (4a)',
		trainOptSaros: '🌑 Eclipses: Saros y Exeligmos',
		btnNextSolar: '☀ Próx. Ec. Solar',
		btnNextSolarTitle: 'Saltar al próximo eclipse solar (S)',
		btnNextLunar: '🌑 Próx. Ec. Lunar',
		btnNextLunarTitle: 'Saltar al próximo eclipse lunar (L)',
		btnToday: 'Hoy',
		btnNotifyOn: '🔔 Avisos: Sí',
		btnNotifyOff: '🔕 Avisos: No',
		btnNotifyTitle: 'Activar o desactivar las estelas de eventos celestes (V)',
		btnSightOn: '✨ Hilos: Sí',
		btnSightOff: '✨ Hilos: No',
		btnSightTitle: 'Mostrar hilos de luz entre las agujas y los astros (N: nombres)',
		btnMusicOn: '♪ Lira: Sí',
		btnMusicOff: '♪ Silencio',

		gearReadoutDefault: '💡 Pasa el cursor o apunta a cualquier rueda para inspeccionar su función, su fragmento arqueológico y su nivel de certeza.',
		gearReadoutEvidence: '🏺 Modo Evidencia: Verde = conservado físicamente (Frag. A–D) · Ámbar = deducción epigráfica/geométrica · Cian = hipótesis mecánica (UCL 2021 / Calípico 2008).',
		statusCheckingXR: 'Comprobando WebXR…',
		statusDesktopOnly: 'Modo interactivo 3D activo (abre esta URL en Meta Quest Browser para VR y AR Passthrough).',
		statusXRReady: 'Visor Meta Quest / WebXR listo: entra en VR (Tholos completo) o Portal AR (tu habitación).',
		statusDesktopFallback: 'Modo interactivo 3D activo · Ábrelo en Meta Quest para VR y AR.',
		shortcutsHint: 'Atajos: M (Arquímedes), B (laboratorio celeste), F (fragmentos y epigrafía), I (ciencia), C (evidencia 3D), U (compartir vista), G (ES/EN), Espacio (pausa), ←/→ (velocidad), E (caja), D (despiece), X (rayos X), S (eclipse solar).',
		toastJumpTitle: 'Pulsa para viajar al instante exacto de este fenómeno',

		/* Panel Museístico Logro 2: Fragmentos NAM X 15087 + Lector Epigráfico */
		archaeoKicker: 'Museo Arqueológico Nacional de Atenas · Inv. X 15087',
		archaeoTitle: 'Mapa 3D de Fragmentos (A–G) y Lector Epigráfico',
		archaeoCloseTitle: 'Cerrar panel arqueológico (Esc)',
		archaeoTabsAria: 'Vistas de arqueología y epigrafía',
		tabFragments: '🏺 Fragmentos 3D (A–G)',
		tabEpigraphy: '📜 Lector Epigráfico',
		fragChipAll: 'Mapa A–G',
		fragChipA: 'Frag. A (27)',
		fragChipB: 'Frag. B (Metón)',
		fragChipC: 'Frag. C (Zodiaco)',
		fragChipD: 'Frag. D (63)',
		fragChipEFG: 'Frag. E·F·G',
		fragRestoreBtn: '↺ Restaurar Bronce',
		fragEnableBtn: '🏺 Activar Mapa de Fragmentos 3D',
		fragStatsFmt: (gears, dims) => `${gears !== undefined ? `⚙ ${gears} ruedas físicas conservadas · ` : ''}📐 ${dims || '82 fragmentos (~1/3 del original)'}`,
		epiHint: '💡 Haz clic directamente sobre cualquier celda de la Espiral Metónica, glifo Σ/Η·ωρ del Saros, subdial de Juegos o línea del Parapegma en el bronce 3D, o elige una inscripción:',
		epiFaceFront: '👁 Portada Frontal',
		epiFaceBack: '👁 Espirales Traseras',
		btnFragDockIdle: '🏛️ Frag. A–G',
		btnFragDockActiveFmt: (fid) => `🏛️ Frag.: ${fid === 'all' ? 'A–G' : fid}`,
		c3dFragOff: '🏛️ Frag. A–G',
		c3dFragFmt: (fid) => `🏛️ Frag. ${fid === 'all' ? 'A–G' : fid} ✓`,

		/* Laboratorio Interactivo de Mecánica Celeste (Logro 4 · ES) */
		btnLabDockIdle: '⚗️ Lab. Celeste',
		btnLabDockOn: '⚗️ Lab.: Activo',
		labKicker: 'Física Helenística en Vivo · Hiparco · Apolonio · Ciclo del Saros',
		labTitle: 'Laboratorio Interactivo de Mecánica Celeste',
		labCloseTitle: 'Cerrar Laboratorio Celeste (Esc)',
		labExp1Title: '1. Anomalía Lunar de Hiparco · Pasador y Ranura (k1 / k2)',
		labExp1Desc: 'Modifica en tiempo real el desplazamiento físico entre los ejes de k1 y k2 sobre la plataforma apsidal e3 (radio del pasador: 9,6 mm; valor original medido en CT: 1,1 mm):',
		labPinSliderAria: 'Desplazamiento excéntrico k1/k2 en milímetros',
		labPinPreset0: '0,0 mm · Uniforme',
		labPinPreset11: '1,1 mm · Original Anticitera',
		labPinPreset22: '2,2 mm · Exagerado ×2',
		labJumpPerigee: '⚡ Ir a Perigeo (máx. vel.)',
		labJumpApogee: '🐢 Ir a Apogeo (mín. vel.)',
		labMoonReadoutFmt: (mm, anom, spd, apsisTag) =>
			`e = ${mm} / 9,6 mm · Δλ Hiparco: ${anom >= 0 ? '+' : ''}${anom.toFixed(2)}° · Vel. lunar: ${spd.toFixed(2)}°/día (${apsisTag})`,
		labApsisPerigee: 'cerca del Perigeo',
		labApsisApogee: 'cerca del Apogeo',
		labApsisMid: 'cuadratura anomalística',
		labExp2Title: '2. Epiciclos y Lazos Retrógrados Planetarios (UCL 2021)',
		labExp2Desc: 'Viaja al umbral de la Estación I y traza en la cúpula del Tholos el bucle S donde el giro del epiciclo invierte el sentido de la aguja de bronce:',
		labRetroMars: '🔴 Lazo de Marte (133/284)',
		labRetroJupiter: '🟠 Júpiter (391/427)',
		labRetroSaturn: '🟤 Saturno (427/442)',
		labRetroVenus: '🟡 Venus (289/462)',
		labRetroClear: '✕ Limpiar traza',
		labStateRetro: '↺ RETRÓGRADO',
		labStateStat: '⏸ ESTACIONARIO',
		labStateDirect: '→ Directo',
		labRetroSummaryFmt: (pName, dur, arc) => `Lazo activo de ${pName}: ${dur} días en retroceso · arco retrógrado ≈ ${arc}° en el Zodiaco`,
		labRetroIdleHint: 'Elige un planeta para trazar su bucle de retrogradación de 210 días en la cúpula',
		labExp3Title: '3. Verificación de 2.100 Años · Del 205 a.C. al Eclipse Ibérico de 2026',
		labExp3Desc: 'Comprueba cuántos ciclos babilónicos del Saros (223 lunas = 6.585,32 días) separan la época helenística del mecanismo de los grandes eclipses mediterráneos modernos:',
		labEc205BC: '🏛️ Época Saros (205 a.C.)',
		labEc2026: '☀ 12 Ago 2026 (España / Med.)',
		labEc2027: '☀ 2 Ago 2027 (Gibraltar)',
		labSarosReadoutFmt: (cycles, cell, exelH, ecStr) =>
			`Saros desde 205 a.C.: ${cycles} ciclos completos · Celda ${cell}/223 · Exeligmos +${exelH} h · ${ecStr}`,
		labEcActiveSolar: (pct) => `☀ Eclipse Solar (${pct}%)`,
		labEcActiveLunar: (pct) => `🌑 Eclipse Lunar (${pct}%)`,
		labEcNone: 'Pulsa un hito para verificar la corona en la cúpula',

		welcomeTitle: 'Tholos de Arquímedes activo',
		welcomeDetail: 'Época inaugural calibrada · Abre el relicario y extrae el mecanismo',
		warpSolarTitle: (sub) => `Eclipse Solar (${sub})`,
		warpLunarTitle: (sub) => `Eclipse de Luna (${sub})`,
		warpSolarGr: 'ΕΚΛΕΙΨΙΣ ΗΛΙΟΥ · Mira la cúpula',
		warpLunarGr: 'ΕΚΛΕΙΨΙΣ ΣΕΛΗΝΗΣ · Mira la cúpula',
		warpDetail: 'Viaje temporal completado hasta el umbral de totalidad',

		/* Panel Científico Riguroso */
		scienceKicker: 'Rigor Arqueológico · AMRP (2006–2016) · Iversen (2017) · UCL (2021) · Glasgow (2024)',
		scienceTitle: 'Fuentes arqueológicas, cronología y límites de esta reconstrucción',
		scienceCloseTitle: 'Cerrar ficha científica (Esc)',
		scienceLegendAria: 'Leyenda cromática de evidencia arqueológica en 3D',
		scienceLegendTitle: 'Mapa cromático de certeza en el modelo 3D',
		btnScience3DIdle: '🏺 Colorear Evidencia vs. Hipótesis en el 3D',
		btnScience3DOn: '🏺 Mapa de Evidencia 3D: Activo (pulsar para restaurar bronce)',
		scienceBlocksHtml: `
			<div class="science-block">
				<strong>1. El hallazgo (1900–1902) y la campaña AMRP (2005–2016):</strong> Rescatado en 1900 por los buzos de esponjas de Symi del capitán <strong>Dimitrios Kontos</strong> (buzo <strong>Elias Stadiatis</strong>) entre <strong>45 y 55 m</strong> de profundidad en Anticitera e identificado en mayo de 1902 por <strong>Valerios Stais</strong> (Museo Arqueológico Nacional de Atenas, <strong>82 fragmentos</strong>, ~1/3 del original). Tras las radiografías pioneras de <strong>Derek de Solla Price (1974)</strong>, el <strong>Antikythera Mechanism Research Project</strong> (<em>Freeth, Bitsakis, Moussas, Seiradakis, Tselikas et al.</em>, <em>Nature</em> 2006 y 2008; <em>Anastasiou et al.</em> 2016) reveló mediante microtomografía CT y fotografía PTM <strong>~3.500 letras griegas</strong>, el diferencial lunar y los glifos de eclipses del Saros (<code>Σ</code> lunar, <code>Η</code> solar, <code>ωρ</code> hora y letras índice de color, magnitud y vientos).
			</div>
			<div class="science-block cosmos-note">
				<strong>2. Cronología real (Arquímedes → Hiparco → Corinto/Siracusa y Rodas):</strong> <strong>Arquímedes de Siracusa († 212 a.C.)</strong> construyó las primeras esferas planetarias mecánicas documentadas por Cicerón (<em>De Re Publica</em> I.14.21–22), pero el mecanismo conservado (naufragio c. 70–60 a.C., fabricado c. 205–100 a.C.) es obra de sus herederos helenísticos: incorpora la anomalía lunar de <strong>Hiparco de Nicea</strong> (s. II a.C.) y, según las lecturas epigráficas de <strong>Paul Iversen (2017)</strong> y <strong>Alexander Jones (2017)</strong>, su espiral metónica inscribe los 12 meses del <strong>calendario corintio-siracusano</strong> (incluido <code>ΜΑΧΑΝΕΥΣ</code>) junto al dial de <strong>seis Juegos Panhelénicos</strong> (Olimpia, Delfos, Istmia, Nemea, <em>Naa</em> en Dodona y <em>Halieia</em> en Rodas), descartando el hipotético subdial Calípico propuesto en 2008.
			</div>
			<div class="science-block">
				<strong>3. El Cosmos frontal (UCL 2021 frente a otros modelos):</strong> Dos cifras leídas por CT en la cubierta frontal —<strong>462 años</strong> para Venus y <strong>442</strong> para Saturno— permitieron al equipo del <strong>UCL (<em>Scientific Reports</em>, 2021)</strong> vincular la rueda suelta del <strong>Fragmento D (63 dientes)</strong> y proponer un planetario compacto de 5 epiciclos y 7 tubos coaxiales. Existen reconstrucciones alternativas relevantes (<strong>Michael T. Wright 2002–2007</strong>; <strong>Freeth &amp; Jones 2012</strong>).
			</div>
			<div class="science-block limits-note">
				<strong>4. Frontera abierta (Universidad de Glasgow, 2024):</strong> Solo se conservan físicamente <strong>~30 ruedas de bronce</strong> (Frag. A–D). En julio de 2024, el análisis bayesiano de <strong>Woan y Bayley</strong> (<em>Horological Journal</em>) sobre los taladros bajo el anillo del Fragmento C halló fuerte evidencia estadística a favor de <strong>354 divisiones (calendario lunar)</strong> frente a las 365 solares egipcias tradicionales: el mecanismo sigue siendo ciencia viva.
			</div>
		`,
		scienceLegendRowsHtml: `
			<div class="legend-row"><span class="legend-dot preserved"></span><span><strong>Verde — Evidencia física:</strong> ~30 ruedas reales (Frag. A y D), puentes y diferencial de fases lunares (Frag. C).</span></div>
			<div class="legend-row"><span class="legend-dot deduced"></span><span><strong>Ámbar — Deducción documental:</strong> Inscripciones CT (AMRP / Iversen 2017), ejes conservados, <code>a1</code>, <code>m3</code> y dial de los Juegos Panhelénicos (<code>n2/o1</code>).</span></div>
			<div class="legend-row"><span class="legend-dot hypothetical"></span><span><strong>Cian — Hipótesis mecánica:</strong> Epiciclos planetarios y 7 tubos coaxiales (UCL 2021), más subtren Calípico histórico de 2008 (<code>n3/p1/p2/q1</code>).</span></div>
		`,

		/* Consola Espacial 3D y Tablero XR */
		c3dCalJulian: 'Cal. Juliano',
		c3dCalGregorian: 'Cal. Gregoriano',
		c3dPaused: ' (Pausa)',
		c3dSkyPrefix: 'Cielo ',
		c3dSkyNightLock: '22:00 local',
		c3dSkyRealtime: 'tiempo real',
		c3dRowEgypt: 'Calendario Egipcio',
		c3dRowSun: 'Sol Verdadero',
		c3dRowMoon: 'Luna e Hiparco',
		c3dMoonIllum: 'ilum.',
		c3dMoonAnom: 'anom.',
		c3dRowMetonic: 'Espiral Metónica',
		c3dMetonicFmt: (cell, yr, mGr) => `Celda ${cell}/235 · Año ${yr}/19 · ${mGr}`,
		c3dRowGames: 'Juegos (4 años)',
		c3dGamesFmt: (yr, g0, g1) => `Año ${yr}/4 · ${g0} & ${g1}`,
		c3dRowCallippic: 'Ciclo 76a (hip. 08)',
		c3dCallippicFmt: (sec) => `Sector ${sec}/4 (76 años · 4×19a)`,
		c3dRowSaros: 'Saros y Exeligmos',
		c3dSarosFmt: (cell, h) => `Celda ${cell}/223 · Ajuste +${h} h`,
		c3dInspectPrompt: '⚙ Apunta o haz clic sobre cualquier engranaje para inspeccionar su origen arqueológico',
		c3dInspectHint: 'Activa «🏺 Evidencia» para distinguir piezas conservadas (AMRP) frente a hipótesis (UCL 2021).',
		c3dInspectLegend: '🟢 Evidencia física (Frag. A–D) · 🟡 Deducción epigráfica · 🔵 Hipótesis mecánica',
		c3dExplodeFmt: (pct) => `Despiece ${pct}%`,
		c3dTrainShort: {
			all: 'Todos', solar: 'Solar', cosmos: 'Cosmos', lunar: 'Lunar',
			metonic: 'Metón', olympiad: 'Juegos', saros: 'Saros'
		},
		c3dSlower: '◀◀ Lento',
		c3dFaster: 'Rápido ▶▶',
		c3dReverse: '⟲ Invertir',
		c3dForward: '⟳ Directo',
		c3dGuideOn: '🗣 Guía ✓',
		c3dGuideOff: '🗣 Arquímedes',
		c3dEvidenceOn: '🏺 Evidencia ✓',
		c3dEvidenceOff: '🏺 Evidencia',
		c3dXrayOn: '🔬 Rayos X ✓',
		c3dXrayOff: '🔬 Rayos X',
		c3dNextSolar: '☀ Próx. Ec. Solar',
		c3dNextLunar: '🌑 Próx. Ec. Lunar',
		c3dEpoch178: '178 a.C.',
		c3dToday: 'Hoy',
		c3dLabelsOn: 'Nombres ✓',
		c3dLabelsOff: 'Nombres ✗',
		c3dScaleFmt: (sc) => `Escala ×${sc}`,
		c3dTicksOn: '⚙ Tics: Sí',
		c3dTicksOff: '⚙ Tics: No',
		c3dHelpOn: 'Ocultar Guía',
		c3dHelpOff: '❓ Guía XR',
		c3dExitXR: '✕ Salir de XR',
		c3dExit2D: '← Simulador 2D',
		c3dLangBtn: '🌐 EN · English',
		c3dFooter: 'Agarra con dos manos en VR/AR para escalar hasta tamaño gigante · Gira la manivela para mover los siglos',

		xrHelpTitle: 'Controles en Meta Quest (Mandos y Manos)',
		xrHelpLines: [
			'· Gatillo o dedo índice: pulsar botones 3D, cambiar idioma y barra Despiece',
			'· Grip / Pellizco (una mano): abrir caja, deslizar el chasis o cogerlo libre',
			'· Grip / Pellizco (DOS MANOS): separar/juntar manos para escalar de ×0.4 a ×8',
			'· Pomo dorado lateral: agárralo y gíralo en círculo para dar cuerda al tiempo',
			'· Stick dcho. ↔ viajar por los años · ↕ abrir/cerrar despiece de capas',
			'· Stick izq. ↔ rotar el mecanismo sobre su eje',
			'· Botones A/B: pausa y traer consola · X/Y: abrir/extraer caja y rayos X'
		],

		holoSphereSub: 'ESFERA Y CILINDRO',
		holoMetonicSub: 'CICLO METÓNICO',
		holoCartVoice: '🔊 Voz',
		sunLabel: 'Sol',
		moonLabel: 'Luna'
	},

	en: {
		docTitle: 'Tholos of Archimedes · Antikythera Mechanism in VR / AR',
		docDescription: 'Museum-grade interactive WebXR reconstruction (Meta Quest VR & AR Passthrough) of the Antikythera Mechanism: preserved gear trains (AMRP 2006–2016), UCL 2021 planetary epicycles, Corinthian-Syracusan calendar, and live celestial eclipses.',
		loadingInit: 'ΑΡΧΙΜΗΔΗΣ · forging the Aegean Tholos and Cosmos epicycles…',
		stepSky: 'reading the Hipparcos star catalogue',
		stepTholos: 'raising the Doric peristyle above the Aegean',
		stepGears: 'cutting the 35 bronze gears and 5 planetary epicycles',
		stepConsole: 'setting the bronze console and celestial herald',
		stepHologram: 'invoking the holographic projector of Archimedes',
		stepOpenSky: 'opening the gates of the firmament',

		brandTitle: '🏛️ ΘΟΛΟΣ ΑΡΧΙΜΗΔΟΥΣ · Antikythera XR',
		brandSubtitle: 'Aegean Peristyle',
		btnScienceTop: '📜 Science & Limits · AMRP / UCL ⓘ',
		btnScienceTopTitle: 'Archaeological sources (AMRP 2006–2016, Iversen 2017, UCL 2021, Glasgow 2024) and reconstruction limits (Shortcut: I)',
		btnShareTop: '🔗 Cite / Share',
		btnShareTopCopied: '✓ Link copied',
		btnShareTopTitle: 'Copy reproducible permanent link to this exact scene: date, act, explode, fragment & lab state (Shortcut: U)',
		shareToastTitle: 'Permanent Citation Link Copied',
		shareToastGr: 'ΜΝΗΜΗ · ΣΥΝΔΕΣΜΟΣ ΣΚΗΝΗΣ',
		shareToastDetail: 'This URL reconstructs the exact astronomical date, 3D view, fragment, and lab parameters',
		btnArchaeoTop: '🏛️ Fragments (A–G) & Epigraphy ⓘ',
		btnArchaeoTopTitle: 'Explore the 3D Athens Museum Fragment Map (A–G) and Interactive Epigraphic Reader for Saros glyphs & Corinthian-Syracusan months (Shortcut: F)',
		btnLabTop: '⚗️ Celestial Lab ⓘ',
		btnLabTopTitle: 'Open the Interactive Celestial Mechanics Laboratory: Hipparchus’ 1.1 mm lunar eccentricity slider, Mars retrograde loop & 12 Aug 2026 eclipse (Shortcut: B)',
		link2DSim: '← 2D Simulator',
		langGroupLabel: 'Language selector',
		btnMasterTopIdle: '🗣 Archimedes Hologram',
		btnMasterTopLive: '🗣 Archimedes: Live',
		btnMasterTopTitle: 'Launch the narrated 3D Hologram presentation by Archimedes of Syracuse (Shortcut: M)',
		btnVR: '🥽 Enter VR',
		btnAR: '✨ AR Portal (Quest)',
		btnExit: '✕ Exit',
		btnExitTitle: 'Return to 2D simulator',

		hudPausedSuffix: ' · paused',
		hudSolarEclipse: ' · ☀ SOLAR ECLIPSE',
		hudLunarEclipse: ' · 🌑 LUNAR ECLIPSE',

		tourAriaLabel: 'Archimedes Hologram Masterclass',
		tourAvatarAlt: 'Hologram of Archimedes of Syracuse',
		tourKickerFmt: (roman, gr) => `CHAPTER ${roman} OF VIII · ${gr}`,
		tourKickerActFmt: (actRoman, roman, totalRoman, gr) => `ACT ${actRoman} · CH. ${roman}/${totalRoman} · ${gr}`,
		tourActsAria: 'Select guided presentation act',
		act1Tab: '⚙ Act I · The Cosmos',
		act2Tab: '🏺 Act II · Odyssey (1900–2024)',
		act3Tab: '⚗️ Act III · Celestial Lab',
		act4Tab: '🏛️ Act IV · 2,100 Years',
		act1TitleAttr: 'Act I (8 chapters): Astronomical and mechanical operation of the instrument',
		act2TitleAttr: 'Act II (6 chapters): From the 1900 shipwreck to 2005 micro-focus CT & 2024',
		act3TitleAttr: 'Act III (4 chapters): Guided experiments on 1.1 mm lunar anomaly, Mars retrograde loop & the 2026 eclipse',
		act4TitleAttr: 'Act IV (4 chapters): From Cicero’s spheres and Al-Biruni to transparent, auditable computation',
		holoCartSwitchAct1: '⇄ Act I',
		holoCartSwitchAct2: '⇄ Act II',
		holoCartSwitchAct3: '⇄ Act III',
		holoCartSwitchAct4: '⇄ Act IV',
		btnUnlockVoice: '🔊 Enable Archimedes’ voice (or tap anywhere)',
		tourChaptersLabel: 'Presentation chapters',
		btnTourPrev: '⏮ Prev',
		btnTourPrevTitle: 'Previous chapter ([)',
		btnTourPausePlay: '▶ Resume',
		btnTourPausePause: '❚❚ Pause',
		btnTourPauseVoice: '🔊 Enable voice',
		btnTourNext: '⏭ Next',
		btnTourNextTitle: 'Next chapter (])',
		btnTourReplay: '🔁 Replay',
		btnTourReplayTitle: 'Replay current chapter',
		btnTourClose: '✕ Close',
		btnTourCloseTitle: 'Close Masterclass (Esc)',

		btnMasterDockIdle: '🗣 Guide: Archimedes',
		btnMasterDockLive: '🗣 Guide: Active',
		btnPlayPause: '❚❚ Pause',
		btnPlayRun: '▶ Run',
		slowerTitle: 'Decrease speed (←)',
		fasterTitle: 'Increase speed (→)',
		reverseTitle: 'Reverse time direction (R)',
		caseClosed: '📦 Open Doors',
		caseOpen: '📤 Extract Chassis',
		caseExtracted: '📥 Stow in Case',
		explodeLabel: '⚙ Explode',
		btnEvidenceIdle: '🏺 Evidence',
		btnEvidenceOn: '🏺 Evidence: On',
		btnEvidenceTitle: 'Colour-code preserved physical fragments vs. epigraphic deductions & mechanical hypotheses (Shortcut: C)',
		btnXrayIdle: '🔬 X-Ray',
		btnXrayOn: '🔬 X-Ray: On',
		btnFinishForged: '✨ Newly Forged',
		btnFinishWreck: '🏺 Shipwreck Patina',
		trainSelectAria: 'Highlight kinematic gear train',
		trainOptAll: '⚙ Train: All',
		trainOptSolar: '☀ Solar Train (b1/a1)',
		trainOptCosmos: '🪐 Planetary Cosmos (UCL 2021)',
		trainOptLunar: '🌙 Lunar Anomaly (Hipparchus)',
		trainOptMetonic: '📅 Metonic Spiral (Corinth/Syracuse)',
		trainOptOlympiad: '🏛️ Panhellenic Games (4 yr)',
		trainOptSaros: '🌑 Eclipses: Saros & Exeligmos',
		btnNextSolar: '☀ Next Solar Ec.',
		btnNextSolarTitle: 'Warp to next solar eclipse (S)',
		btnNextLunar: '🌑 Next Lunar Ec.',
		btnNextLunarTitle: 'Warp to next lunar eclipse (L)',
		btnToday: 'Today',
		btnNotifyOn: '🔔 Alerts: On',
		btnNotifyOff: '🔕 Alerts: Off',
		btnNotifyTitle: 'Toggle celestial event steles and alerts (V)',
		btnSightOn: '✨ Rays: On',
		btnSightOff: '✨ Rays: Off',
		btnSightTitle: 'Show celestial sightlines from dial pointers to sky bodies (N: sky labels)',
		btnMusicOn: '♪ Lyre: On',
		btnMusicOff: '♪ Mute Lyre',

		gearReadoutDefault: '💡 Hover or point at any gear wheel to inspect its astronomical role, archaeological fragment, and level of certainty.',
		gearReadoutEvidence: '🏺 Evidence Mode: Green = physically preserved (Frag. A–D) · Amber = epigraphic/geometric deduction · Cyan = mechanical hypothesis (UCL 2021 / Callippic 2008).',
		statusCheckingXR: 'Checking WebXR…',
		statusDesktopOnly: 'Interactive 3D mode active (open this URL in Meta Quest Browser for immersive VR & AR Passthrough).',
		statusXRReady: 'Meta Quest / WebXR headset ready: enter full VR (Aegean Tholos) or AR Portal (your room).',
		statusDesktopFallback: 'Interactive 3D mode active · Open in Meta Quest Browser for VR & AR.',
		shortcutsHint: 'Shortcuts: M (Archimedes), B (celestial lab), F (fragments & epigraphy), I (science), C (3D evidence), U (share view), G (ES/EN), Space (pause), ←/→ (speed), E (case), D (explode), X (X-ray), S (solar eclipse).',
		toastJumpTitle: 'Click to jump to the exact moment of this celestial phenomenon',

		/* Museum Panel Logro 2: NAM X 15087 Fragments + Epigraphic Reader */
		archaeoKicker: 'National Archaeological Museum, Athens · Inv. X 15087',
		archaeoTitle: '3D Fragment Map (A–G) & Epigraphic Reader',
		archaeoCloseTitle: 'Close archaeological panel (Esc)',
		archaeoTabsAria: 'Archaeology and epigraphy views',
		tabFragments: '🏺 3D Fragments (A–G)',
		tabEpigraphy: '📜 Epigraphic Reader',
		fragChipAll: 'All A–G',
		fragChipA: 'Frag. A (27)',
		fragChipB: 'Frag. B (Metonic)',
		fragChipC: 'Frag. C (Zodiac)',
		fragChipD: 'Frag. D (63)',
		fragChipEFG: 'Frag. E·F·G',
		fragRestoreBtn: '↺ Restore Bronze',
		fragEnableBtn: '🏺 Activate 3D Fragment Map',
		fragStatsFmt: (gears, dims) => `${gears !== undefined ? `⚙ ${gears} surviving physical gears · ` : ''}📐 ${dims || '82 fragments (~1/3 of original)'}`,
		epiHint: '💡 Click directly on any cell of the 3D Metonic Spiral, Saros Σ/Η·ωρ glyph, Games subdial, or Parapegma line on the bronze plates—or pick an inscription:',
		epiFaceFront: '👁 Front Dial',
		epiFaceBack: '👁 Rear Spirals',
		btnFragDockIdle: '🏛️ Frag. A–G',
		btnFragDockActiveFmt: (fid) => `🏛️ Frag.: ${fid === 'all' ? 'A–G' : fid}`,
		c3dFragOff: '🏛️ Frag. A–G',
		c3dFragFmt: (fid) => `🏛️ Frag. ${fid === 'all' ? 'A–G' : fid} ✓`,

		/* Interactive Celestial Mechanics Laboratory (Logro 4 · EN) */
		btnLabDockIdle: '⚗️ Celestial Lab',
		btnLabDockOn: '⚗️ Lab: On',
		labKicker: 'Live Hellenistic Physics · Hipparchus · Apollonius · Saros Cycle',
		labTitle: 'Interactive Celestial Mechanics Laboratory',
		labCloseTitle: 'Close Celestial Laboratory (Esc)',
		labExp1Title: '1. Hipparchus’ Lunar Anomaly · Pin-and-Slot Pair (k1 / k2)',
		labExp1Desc: 'Vary in real time the physical axis offset between gears k1 and k2 on apsidal turntable e3 (pin radius: 9.6 mm; CT-measured original offset: 1.1 mm):',
		labPinSliderAria: 'Eccentric k1/k2 axis offset in millimetres',
		labPinPreset0: '0.0 mm · Uniform',
		labPinPreset11: '1.1 mm · Antikythera Original',
		labPinPreset22: '2.2 mm · Exaggerated ×2',
		labJumpPerigee: '⚡ Test at Perigee (max speed)',
		labJumpApogee: '🐢 Test at Apogee (min speed)',
		labMoonReadoutFmt: (mm, anom, spd, apsisTag) =>
			`e = ${mm} / 9.6 mm · Hipparchus Δλ: ${anom >= 0 ? '+' : ''}${anom.toFixed(2)}° · Lunar speed: ${spd.toFixed(2)}°/day (${apsisTag})`,
		labApsisPerigee: 'near Perigee',
		labApsisApogee: 'near Apogee',
		labApsisMid: 'anomalistic quadrature',
		labExp2Title: '2. Epicycles & Planetary Retrograde Loops (UCL 2021)',
		labExp2Desc: 'Jump to the threshold of Station I and trace across the Tholos dome the S-loop where epicyclic motion reverses the bronze pointer:',
		labRetroMars: '🔴 Mars Loop (133/284)',
		labRetroJupiter: '🟠 Jupiter (391/427)',
		labRetroSaturn: '🟤 Saturn (427/442)',
		labRetroVenus: '🟡 Venus (289/462)',
		labRetroClear: '✕ Clear trail',
		labStateRetro: '↺ RETROGRADE',
		labStateStat: '⏸ STATIONARY',
		labStateDirect: '→ Prograde',
		labRetroSummaryFmt: (pName, dur, arc) => `Active ${pName} loop: ${dur} retrograde days · backward zodiacal arc ≈ ${arc}°`,
		labRetroIdleHint: 'Select a planet to trace its 210-day retrograde loop across the sky dome',
		labExp3Title: '3. 2,100-Year Verification · From 205 BC to the 2026 Solar Eclipse',
		labExp3Desc: 'Verify how many Babylonian Saros cycles (223 moons = 6,585.32 days) connect the Mechanism’s Hellenistic epoch to modern Mediterranean total eclipses:',
		labEc205BC: '🏛️ Saros Epoch (205 BC)',
		labEc2026: '☀ 12 Aug 2026 (Spain / Med.)',
		labEc2027: '☀ 2 Aug 2027 (Gibraltar)',
		labSarosReadoutFmt: (cycles, cell, exelH, ecStr) =>
			`Saros since 205 BC: ${cycles} completed cycles · Cell ${cell}/223 · Exeligmos +${exelH} h · ${ecStr}`,
		labEcActiveSolar: (pct) => `☀ Solar Eclipse (${pct}%)`,
		labEcActiveLunar: (pct) => `🌑 Lunar Eclipse (${pct}%)`,
		labEcNone: 'Click a milestone to ignite totality in the dome',

		welcomeTitle: 'Tholos of Archimedes Active',
		welcomeDetail: 'Inaugural epoch calibrated · Open the reliquary doors and extract the chassis',
		warpSolarTitle: (sub) => `Solar Eclipse (${sub})`,
		warpLunarTitle: (sub) => `Lunar Eclipse (${sub})`,
		warpSolarGr: 'ΕΚΛΕΙΨΙΣ ΗΛΙΟΥ · Look up at the dome',
		warpLunarGr: 'ΕΚΛΕΙΨΙΣ ΣΕΛΗΝΗΣ · Look up at the dome',
		warpDetail: 'Time warp completed to the threshold of totality',

		/* Rigorous Scientific Panel (EN) */
		scienceKicker: 'Archaeological Rigour · AMRP (2006–2016) · Iversen (2017) · UCL (2021) · Glasgow (2024)',
		scienceTitle: 'Archaeological Sources, Chronology & Reconstruction Limits',
		scienceCloseTitle: 'Close scientific notes (Esc)',
		scienceLegendAria: '3D archaeological evidence colour key',
		scienceLegendTitle: '3D Certainty Colour Map',
		btnScience3DIdle: '🏺 Colour-Code Evidence vs. Hypothesis in 3D',
		btnScience3DOn: '🏺 3D Evidence Map: Active (click to restore bronze)',
		scienceBlocksHtml: `
			<div class="science-block">
				<strong>1. Discovery (1900–1902) &amp; the AMRP Campaign (2005–2016):</strong> Recovered in spring 1900 by Symi sponge divers led by Captain <strong>Dimitrios Kontos</strong> (diver <strong>Elias Stadiatis</strong>) at <strong>45–55 m</strong> depth off Antikythera, and recognized in May 1902 by <strong>Valerios Stais</strong> at the National Archaeological Museum of Athens (<strong>82 fragments</strong>, ~1/3 of the device). Following <strong>Derek de Solla Price’s (1974)</strong> pioneering X-ray study, the <strong>Antikythera Mechanism Research Project</strong> (<em>Freeth, Bitsakis, Moussas, Seiradakis, Tselikas et al.</em>, <em>Nature</em> 2006 &amp; 2008; <em>Anastasiou et al.</em> 2016) used micro-focus X-ray CT and PTM reflectance imaging to read <strong>~3,500 hidden Greek letters</strong>, decode the lunar differential, and decipher the Saros eclipse glyphs (<code>Σ</code> lunar, <code>Η</code> solar, <code>ωρ</code> hour, plus index letters for eclipse colour, magnitude, and winds).
			</div>
			<div class="science-block cosmos-note">
				<strong>2. Chronology &amp; Provenance (Archimedes → Hipparchus → Corinth/Syracuse &amp; Rhodes):</strong> <strong>Archimedes of Syracuse († 212 BC)</strong> pioneered mechanical planetary spheres celebrated by Cicero (<em>De Re Publica</em> I.14.21–22), whereas the surviving Mechanism (shipwreck c. 70–60 BC; built c. 205–100 BC) is the masterpiece of his Hellenistic heirs. It embodies <strong>Hipparchus of Nicaea’s</strong> 2nd-century BC lunar theory, while <strong>Paul Iversen (2017)</strong> and <strong>Alexander Jones (2017)</strong> proved that its 235-month Metonic spiral bears the 12 months of the <strong>Corinthian-Syracusan calendar</strong> (including <code>ΜΑΧΑΝΕΥΣ</code>) alongside a <strong>six-festival Panhellenic Games dial</strong> (Olympia, Pythia, Isthmia, Nemea, <em>Naa</em> at Dodona, and <em>Halieia</em> at Rhodes), superseding the 2008 Callippic subdial hypothesis.
			</div>
			<div class="science-block">
				<strong>3. Front Planetary Cosmos (UCL 2021 vs. Alternative Architectures):</strong> Front-cover CT inscriptions yielding planetary period ratios —<strong>462 years</strong> for Venus (289 synodic cycles) and <strong>442 years</strong> for Saturn (427 cycles)— enabled the <strong>UCL team (<em>Scientific Reports</em>, 2021)</strong> to match the isolated <strong>63-tooth gear in Fragment D</strong> within a compact 5-planet epicyclic layout on 7 coaxial tubes, alongside notable alternative reconstructions by <strong>Michael T. Wright (2002–2007)</strong> and <strong>Freeth &amp; Jones (2012)</strong>.
			</div>
			<div class="science-block limits-note">
				<strong>4. Active Frontier (University of Glasgow, 2024):</strong> Only <strong>~30 bronze gears</strong> physically survive (Frag. A–D). In July 2024, <strong>Woan &amp; Bayley’s</strong> Bayesian analysis (<em>Horological Journal</em>) of Fragment C’s alignment holes beneath the front calendar ring found strong statistical support for <strong>354 divisions (a lunar calendar ring)</strong> rather than 365 solar days—showing that the Mechanism remains an active frontier of research.
			</div>
		`,
		scienceLegendRowsHtml: `
			<div class="legend-row"><span class="legend-dot preserved"></span><span><strong>Green — Physical Evidence:</strong> ~30 surviving bronze gears (Frag. A &amp; D), bridges, and lunar phase sphere (Frag. C).</span></div>
			<div class="legend-row"><span class="legend-dot deduced"></span><span><strong>Amber — Epigraphic / Geometric Deduction:</strong> CT inscriptions (AMRP / Iversen 2017), surviving arbors, <code>a1</code>, <code>m3</code>, and Panhellenic Games dial (<code>n2/o1</code>).</span></div>
			<div class="legend-row"><span class="legend-dot hypothetical"></span><span><strong>Cyan — Mechanical Hypothesis:</strong> Front planetary epicycles &amp; 7 coaxial tubes (UCL 2021), plus the historical 2008 Callippic sub-train (<code>n3/p1/p2/q1</code>).</span></div>
		`,

		/* 3D Spatial Console & XR Help Board */
		c3dCalJulian: 'Julian Cal.',
		c3dCalGregorian: 'Gregorian Cal.',
		c3dPaused: ' (Paused)',
		c3dSkyPrefix: 'Sky ',
		c3dSkyNightLock: '22:00 local',
		c3dSkyRealtime: 'real-time',
		c3dRowEgypt: 'Egyptian Calendar',
		c3dRowSun: 'True Sun',
		c3dRowMoon: 'Moon & Hipparchus',
		c3dMoonIllum: 'illum.',
		c3dMoonAnom: 'anom.',
		c3dRowMetonic: 'Metonic Spiral',
		c3dMetonicFmt: (cell, yr, mGr) => `Cell ${cell}/235 · Yr ${yr}/19 · ${mGr}`,
		c3dRowGames: 'Games Dial (4 yr)',
		c3dGamesFmt: (yr, g0, g1) => `Year ${yr}/4 · ${g0} & ${g1}`,
		c3dRowCallippic: '76-yr Cycle (hyp.)',
		c3dCallippicFmt: (sec) => `Sector ${sec}/4 (76 yrs · 4×19y)`,
		c3dRowSaros: 'Saros & Exeligmos',
		c3dSarosFmt: (cell, h) => `Cell ${cell}/223 · Shift +${h} h`,
		c3dInspectPrompt: '⚙ Point or click any bronze gear wheel to inspect its archaeological provenance',
		c3dInspectHint: 'Toggle “🏺 Evidence” to distinguish preserved fragments (AMRP) from mechanical hypotheses (UCL 2021).',
		c3dInspectLegend: '🟢 Physical evidence (Frag. A–D) · 🟡 Epigraphic deduction · 🔵 Mechanical hypothesis',
		c3dExplodeFmt: (pct) => `Explode ${pct}%`,
		c3dTrainShort: {
			all: 'All', solar: 'Solar', cosmos: 'Cosmos', lunar: 'Lunar',
			metonic: 'Metonic', olympiad: 'Games', saros: 'Saros'
		},
		c3dSlower: '◀◀ Slower',
		c3dFaster: 'Faster ▶▶',
		c3dReverse: '⟲ Reverse',
		c3dForward: '⟳ Forward',
		c3dGuideOn: '🗣 Guide ✓',
		c3dGuideOff: '🗣 Archimedes',
		c3dEvidenceOn: '🏺 Evidence ✓',
		c3dEvidenceOff: '🏺 Evidence',
		c3dXrayOn: '🔬 X-Ray ✓',
		c3dXrayOff: '🔬 X-Ray',
		c3dNextSolar: '☀ Next Solar Ec.',
		c3dNextLunar: '🌑 Next Lunar Ec.',
		c3dEpoch178: '178 BC',
		c3dToday: 'Today',
		c3dLabelsOn: 'Labels ✓',
		c3dLabelsOff: 'Labels ✗',
		c3dScaleFmt: (sc) => `Scale ×${sc}`,
		c3dTicksOn: '⚙ Ticks: On',
		c3dTicksOff: '⚙ Ticks: Off',
		c3dHelpOn: 'Hide Guide',
		c3dHelpOff: '❓ XR Guide',
		c3dExitXR: '✕ Exit XR',
		c3dExit2D: '← 2D Simulator',
		c3dLangBtn: '🌐 ES · Español',
		c3dFooter: 'Two-hand grab in VR/AR to scale up to giant size · Grab and turn the side crank to wind the centuries',

		xrHelpTitle: 'Meta Quest Controls (Controllers & Hands)',
		xrHelpLines: [
			'· Trigger or index finger: press 3D buttons, switch language & drag Explode slider',
			'· Grip / Pinch (one hand): open doors, slide chassis out or grab it freely',
			'· Grip / Pinch (TWO HANDS): spread/bring hands together to scale ×0.4 to ×8',
			'· Golden side crank knob: grab and turn in a circle to wind astronomical time',
			'· Right thumbstick ↔ scrub across years · ↕ expand/collapse exploded layers',
			'· Left thumbstick ↔ rotate the mechanism around its vertical axis',
			'· A/B buttons: pause & summon console · X/Y: open/extract case & X-ray view'
		],

		holoSphereSub: 'SPHERE & CYLINDER',
		holoMetonicSub: 'METONIC CYCLE',
		holoCartVoice: '🔊 Voice',
		sunLabel: 'Sun',
		moonLabel: 'Moon'
	}
};

export const SPEED_LABELS = {
	es: ['1 min/s', '15 min/s', '1 h/s', '6 h/s', '1 día/s', '3 días/s', '1 sem/s', '1 mes/s', '3 meses/s', '1 año/s'],
	en: ['1 min/s', '15 min/s', '1 hr/s', '6 hr/s', '1 day/s', '3 days/s', '1 wk/s', '1 mo/s', '3 mos/s', '1 yr/s']
};

applyDocumentMeta(currentLang);
