# 🏛️ Tholos XR Engine — Motor Modular WebXR para Demostraciones Científicas e Históricas (`deft.work`)

**`Tholos XR Engine`** (`./tholos-xr-sdk.js`) extrae y estandariza en un SDK ligero de módulos ES nativos (sin *bundlers* ni dependencias opacas) la arquitectura desarrollada para **`https://antikythera.deft.work/arquimedes/`**, de modo que podamos levantar nuevas demostraciones interactivas de grado museístico en VR (Meta Quest), Portal AR *Passthrough*, *Hand Tracking* y Escritorio/Móvil 3D reutilizando hasta el 80 % de la infraestructura.

---

## 1. Arquitectura Desacoplada en 5 Capas

```
┌───────────────────────────────────────────────────────────────────────────┐
│  CAPA 5 · Manifiesto Declarativo de Exposición (*.manifest.js)            │
│  Define actos narrados (ES/EN), niveles de evidencia científica, capas/   │
│  subsistemas 3D, experimentos interactivos de laboratorio y metadatos.    │
├───────────────────────────────────────────────────────────────────────────┤
│  CAPA 4 · Guía Holográfica Volumétrica + Director Cinematográfico         │
│  Proyección GLSL con barrido láser, cartela 3D interactiva, pato de audio │
│  (ducking), conmutación ES/EN en caliente y cámara cinematográfica suave. │
├───────────────────────────────────────────────────────────────────────────┤
│  CAPA 3 · Consola Espacial 3D + HUD Accesible + Enlaces Citables          │
│  Paneles táctiles en 3D para rayos/dedo índice en Quest, pestañas WAI-ARIA│
│  y serializador determinista de escenas (`encodeScenePermalink`).         │
├───────────────────────────────────────────────────────────────────────────┤
│  CAPA 2 · Escenario Arquitectónico & Cielo / Entorno Físico (`Tholos`)    │
│  Recinto inmersivo VR + anillo ligero de Portal AR Passthrough (`alpha`). │
├───────────────────────────────────────────────────────────────────────────┤
│  CAPA 1 · Núcleo WebXR (`tholos-xr-sdk.js`)                               │
│  `createXRStage` (WebGL2 + local-floor + hand-tracking + foveation),      │
│  `TwoHandPinchScaler` (escala bimanual ×0.4–×8.0), `createBilingualStore` │
│  y `HoloCueScheduler`.                                                    │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Primitivas Exportadas por `tholos-xr-sdk.js`

| Primitiva | Propósito en futuras demos VR/AR (`deft.work`) |
| :--- | :--- |
| `createBilingualStore(opts)` | Almacén reactivo `ES / EN` (ampliable a más idiomas) sincronizado con `?lang=`, `localStorage` y `<html lang>`, con helpers `t(key)`, `pick(es, en)` y suscripción `onChange`. |
| `createXRStage(opts)` | Inicializa `THREE.WebGLRenderer` con degradación elegante, iluminación PBR (`RoomEnvironment`), `OrbitControls` y sesiones `immersive-vr` / `immersive-ar` con *hand-tracking*. |
| `TwoHandPinchScaler` | Escalado bimanual natural en Meta Quest (separando o juntando ambas manos con *grip* o pellizco índice-pulgar entre `×0.4` y `×8.0`), aplicable a cualquier `THREE.Object3D`. |
| `HoloCueScheduler` | Planificador temporal bilingüe (`at`, `atEs`, `atEn`) para sincronizar subtítulos, locución neuronal (`Fenrir` / Gemini TTS) y coreografía 3D a lo largo de múltiples actos. |
| `encodeScenePermalink` / `decodeScenePermalink` / `copyScenePermalink` | Serialización reproducible de cualquier instante, capítulo, despiece, filtro de evidencia o parámetro de laboratorio en una URL citable por investigadores, docentes y prensa. |
| `validateArtifactManifest` / `registerExhibition` | Valida y registra un manifiesto declarativo en `window.__tholosXR`, exponiendo telemetría limpia e introspección pública del artefacto activo. |

---

## 3. Receta Rápida: Cómo Crear una Nueva Demostración XR en `deft.work`

Ejemplos inmediatos de futuras salas sobre este mismo motor:
- **`siracusa.deft.work`** — *Máquinas de Arquímedes* (Tornillo hidráulico, Polipasto compuesto, Esfera celeste de Cicerón).
- **`astrolabio.deft.work`** — *Calendario de Engranajes de Al-Biruni (~1000 d.C.) y el Astrarium de Dondi (1364)*.
- **`davinci.deft.work`** — *Códice Atlántico en Rayos X y Despiece Cinemático*.

### Plantilla mínima (`nueva-demo/main.js`)

```js
import * as THREE from 'three';
import {
	createBilingualStore,
	createXRStage,
	TwoHandPinchScaler,
	registerExhibition
} from '../arquimedes/engine/tholos-xr-sdk.js';

const i18n = createBilingualStore({
	storageKey: 'demo-lang',
	dictionaries: {
		es: { title: 'Nueva Demostración XR' },
		en: { title: 'New XR Demonstration' }
	}
});

const stage = createXRStage({
	THREE,
	container: document.getElementById('stage')
});

const artifactRoot = new THREE.Group();
stage.scene.add(artifactRoot);

const scaler = new TwoHandPinchScaler({ minScale: 0.4, maxScale: 8.0 });

registerExhibition({
	id: 'nueva-demo-xr',
	version: '1.0.0',
	title: { es: 'Nueva Demostración XR', en: 'New XR Demonstration' },
	supportedLangs: ['es', 'en'],
	evidenceTiers: ['preserved', 'deduced', 'hypothetical'],
	acts: [{ id: 'act1', roman: 'I', chapters: 4 }]
}, { i18n, stage, scaler });

stage.startLoop((dt) => {
	artifactRoot.rotation.y += dt * 0.25;
});
```

---

## 4. Estándar de Rigor Científico y Bilingüismo para Todas las Salas

1. **Separación honesta de certeza (`evidenceTiers`):** Toda reconstrucción histórica o científica sobre `Tholos XR Engine` debe distinguir visualmente en 3D la **evidencia física conservada** (verde), la **deducción documental/matemática** (ámbar) y la **hipótesis reconstructiva** (cian).
2. **Bilingüismo simétrico (`ES / EN`) sin recarga:** Tanto el HUD 2D como los lienzos espaciales 3D dentro del visor VR/AR y las pistas de voz neuronal (`audio/*.mp3` y `audio/en/*.mp3`) conmutan en tiempo real conservando el progreso del capítulo.
3. **Versionado uniforme de módulos ES (`?v=YYYYMMDDx`):** Todos los `import` relativos dentro de una sala deben compartir el mismo sufijo de versión para garantizar actualización instantánea en navegadores y visores Meta Quest sin duplicar *singletons*.
