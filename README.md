# ⚙️ Mecanismo de Anticitera - Simulador Interactivo

[![Docker](https://img.shields.io/badge/Docker-enabled-blue.svg?logo=docker&logoColor=white)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Nginx](https://img.shields.io/badge/Nginx-alpine-emerald.svg?logo=nginx&logoColor=white)](https://nginx.org/)

Este proyecto es una simulación interactiva de alta fidelidad visual y matemática del **Mecanismo de Anticitera**, considerado la primera computadora analógica de la historia de la humanidad (c. 150 - 100 a.C.). 

La aplicación permite explorar las órbitas solares y lunares, ver cómo interactúan físicamente los engranajes de bronce de la máquina y predecir eclipses mediante los ciclos espirales posteriores.

🔗 **Desplegado en:** [https://antikythera.deft.work](https://antikythera.deft.work)

🏛️ **Portal del Proyecto:** [https://anticitera.deft.work](https://anticitera.deft.work)

---

## 🏛️ Características Principales

1. **Esfera Frontal (Front Dial):** Muestra el calendario solar civil egipcio (365 días) y el zodíaco griego. Incluye una esfera bicolor en 3D que rota para ilustrar las fases de la Luna en tiempo real.
2. **Tren de Engranajes Internos:** Renderizado en tiempo real en un lienzo de Canvas de HTML5. Las rotaciones y engranes respetan los ratios y dientes históricos (ej. la rueda de 127 dientes para calcular la anomalía lunar). Al pasar el cursor sobre cualquier engranaje, se detalla su historia y matemáticas.
3. **Esferas Traseras (Ciclos Metónico y Saros):** Diales espirales interactivos de 5 y 4 vueltas respectivamente, utilizados para sincronizar los calendarios lunar-solar y predecir eclipses lunares y solares futuros.
4. **Audio Procedimental (Web Audio API):** Generación de sonidos metálicos de rozamiento y clics mecánicos sincronizados físicamente con los dientes de los engranajes al girar la manivela.
5. **Manivela Manual Táctil:** Interfaz interactiva para arrastrar y hacer girar el mecanismo con el cursor del ratón o con pantallas táctiles, simulando el funcionamiento analógico del dispositivo original.

---

## 🏛️ Tholos de Arquímedes: VR / AR, Holograma Bilingüe y Rigor Arqueológico (`/arquimedes/`)

Experiencia WebXR inmersiva de grado museístico (compatible con Meta Quest VR, Portal AR *Passthrough*, *Hand Tracking* y escritorio/móvil 3D), disponible de forma nativa en **Español (`?lang=es`) e Inglés (`?lang=en`)** con conmutación instantánea en vivo tanto en el HUD 2D como en la Consola Espacial 3D dentro de VR/AR:

* **Modo Maestro en Cuatro Actos (22 capítulos bilingües) — Holograma de Arquímedes (`🗣 Holograma de Arquímedes` / tecla `M`, atajo de idioma `G`):** Un holograma volumétrico de Arquímedes de Siracusa († 212 a.C., pionero de las esferas planetarias mecánicas descritas por Cicerón) con geometría sagrada (*Esfera inscrita en el Cilindro* y espiral $r = a\theta$), audio espacial `HRTF` y **44 pistas de voz neuronal soberana en castellano peninsular e inglés académico** guía al visitante a través de **cuatro actos completos** conmutables desde el HUD 2D, desde la cartela 3D en VR/AR o por URL:
  * **Acto I — *El Cosmos de Bronce* (8 capítulos, `?act=1`):** abre las puertas del relicario a escala 1:1, extrae el chasis, recorre los 35 engranajes, el motor solar, los 5 epiciclos planetarios, la anomalía lunar de Hiparco, la espiral metónica corintio-siracusana, los Juegos Panhelénicos y el ciclo del Saros hasta provocar un **eclipse solar total en vivo** bajo la cúpula del Tholos.
  * **Acto II — *Odisea Arqueológica 1900–2024* (6 capítulos, `?act=2` / `?lang=en&act=2`):** narra cronológicamente el hallazgo de los buzos de esponjas de Symi a 45–55 m en la primavera de 1900 (Kontos y Stadiatis), la identificación de Valerios Stais en 1902 y las radiografías de Price y Karakalos (1974), despliega en 3D un **plano volumétrico animado del tomógrafo micro-CT de 450 kV (8 toneladas, Atenas 2005)** atravesando el bronce corte a corte, recorre los Fragmentos B, E y F (Iversen 2017; Anastasiou et al. 2016), resuelve el enigma de la rueda huérfana de 63 dientes del Fragmento D (UCL 2021, ciclos 462/442) y culmina en la frontera abierta de la Universidad de Glasgow (Woan y Bayley 2024) sobre el anillo del Fragmento C.
  * **Acto III — *Laboratorio de Mecánica Celeste* (4 capítulos, `?act=3` / `?lang=en&act=3`) y Panel de Experimentación en Vivo (`⚗️ Laboratorio Celeste` / tecla `B` / `?lab=1`):** permite manipular físicamente en tiempo real la excentricidad del pasador `k1/k2` de Hiparco (`0,0 mm` uniforme → `1,1 mm` original → `2,2 mm` exagerado ×2) midiendo la anomalía $\Delta\lambda$ y la velocidad angular lunar en perigeo y apogeo, trazar en 3D sobre la cúpula estrellada los **lazos retrógrados en S** de Marte (`133/284`), Júpiter, Saturno y Venus sincronizados con la inversión de las agujas epicíclicas de bronce, y verificar los **123 ciclos babilónicos del Saros** que conectan la época helenística (`205 a.C.`) con el **gran eclipse solar total del 12 de agosto de 2026** sobre España y el Mediterráneo.
  * **Acto IV — *2.100 Años de Computación Transparente* (4 capítulos, `?act=4` / `?lang=en&act=4`) y Enlaces Citables (`🔗 Citar / Compartir` / tecla `U`):** traza el linaje histórico desde las esferas de Arquímedes descritas por Cicerón (*De Re Publica* I.14), el calendario bizantino del s. VI, el astrolabio de engranajes de Al-Biruni (~1000 d.C.) y el *Astrarium* de Giovanni Dondi (1364) hasta la lección contemporánea de la **computación auditable sin cajas negras**, permitiendo copiar un enlace permanente que reproduce exactamente cualquier fecha astronómica, fragmento, despiece o experimento.
* **Motor Modular Reutilizable `Tholos XR Engine` (`arquimedes/engine/`):** SDK desacoplado en módulos ES nativos (`tholos-xr-sdk.js`, `antikythera.manifest.js` y guía de arquitectura) con escalado bimanual para Meta Quest (`TwoHandPinchScaler`), almacén reactivo bilingüe (`createBilingualStore`), planificador de actos holográficos (`HoloCueScheduler`) y manifiesto declarativo (`window.__tholosXR`) listo para impulsar futuras demostraciones científicas e históricas VR/AR en `deft.work`.
* **Rigor Histórico, Epigráfico y Científico (`📜 Ciencia y Límites` / tecla `I`, y `🏺 Evidencia` / tecla `C`):**
  * **Campaña AMRP (2005–2016):** atribuye y documenta los hallazgos por microtomografía CT y fotografía PTM del *Antikythera Mechanism Research Project* (*Freeth, Bitsakis, Moussas, Seiradakis, Tselikas et al.*, *Nature* 2006 y 2008; *Anastasiou et al.* 2016), incluyendo el naufragio a 45–55 m (Kontos/Stadiatis 1900; Stais 1902), el diferencial lunar de Hiparco (`k1/k2` con 1,1 mm de excentricidad sobre `e3`) y los glifos de eclipses del Saros (`Σ`, `Η`, `ωρ` y letras índice de color, magnitud y vientos).
  * **Calendario Corintio-Siracusano y Seis Juegos Panhelénicos (*Iversen 2017; Jones 2017*):** inscribe los 12 meses lunares de Corinto/Epiro/Siracusa (`ΦΟΙΝΙΚΑΙΟΣ`…`ΜΑΧΑΝΕΥΣ`) en las 235 celdas de la espiral metónica y distingue el dial de seis Juegos Panhelénicos (*Olimpia, Delfos, Istmia, Nemea, Naa en Dodona y Halieia en Rodas*) frente a la hipótesis histórica del subdial Calípico de 2008 (reclasificada honestamente como *hipótesis mecánica*).
  * **Cosmos Frontal (*UCL, Scientific Reports 2021*) y Frontera Abierta (*Univ. Glasgow 2024*):** 35 engranajes clásicos más los **5 trenes epicíclicos planetarios** vinculados a las inscripciones de 462 años (Venus, junto al **Fragmento D** de 63 dientes) y 442 años (Saturno), contrastados con modelos alternativos (*M. T. Wright*; *Freeth & Jones 2012*) y con el análisis bayesiano de **Woan y Bayley (2024)** sobre las 354 frente a 365 divisiones del anillo del Fragmento C.
* **Mapa Arqueológico 3D de Fragmentos (`NAM Atenas Inv. X 15087`) y Lector Epigráfico Interactivo (`🏛️ Fragmentos (A–G) y Epigrafía` / tecla `F`):** aísla en 3D los **Fragmentos A (27 ruedas), B (espiral Metónica y Juegos), C (Zodiaco, anillo con taladros y fase lunar), D (rueda suelta de 63 dientes) y E·F·G (glifos del Saros y periodos planetarios)** con contornos luminosos sobre las placas supervivientes, y permite hacer clic directamente sobre cualquier celda de bronce (235 meses corintio-siracusanos, 223 lunas del Saros con glifos `Σ / Η · ωρ` y pronósticos de color/viento, Juegos Panhelénicos o líneas del Parapegma) para transcribirla, traducirla y viajar en 1 clic a ese instante celeste.
* **Caja relicario de cedro y bronce con raíles de latón:** ábrela, desliza el mecanismo, explora el despiece continuo (`0%–100%`), activa la tomografía en **Rayos X** o alterna entre **Oro Forjado** y **Pátina del Naufragio**, y da cuerda a los siglos girando la manivela con tus propias manos.
* **Peristilo del Egeo y eclipses físicos:** mar Egeo al pie de Anticitera, braseros encendidos, cielo Hipparcos de 3.200 estrellas con constelaciones bilingües, hilos de luz entre las agujas y los astros, corona solar perlada en eclipses de Sol y luna de sangre en eclipses lunares.
* **Paisaje sonoro helenístico (Web Audio API):** lira dórica generativa con atenuación automática durante la voz de Arquímedes, escape mecánico diente a diente y campanas de bronce.

*(Nota: la escena clásica previa permanece accesible únicamente mediante URL directa en `/xr/`).*

Controles en Quest: gatillo para pulsar y señalar engranajes; grip o pellizco para agarrar el mecanismo, la caja o la manivela. Stick derecho: ↔ mueve el tiempo, ↕ despiece. Stick izquierdo: gira el mecanismo. Botones: A marcha/pausa, B trae el panel, X caja, Y rayos X. Con las manos, toca el panel con el índice.

WebXR requiere **HTTPS** (o `localhost`). Three.js (MIT) va incluido en `xr/vendor/three/`. El catálogo estelar procede de [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD-3, Hipparcos/Yale BSC).

---

## 🛠️ Estructura del Código

* `index.html` - Estructura semántica, paneles informativos y el lienzo Canvas.
* `style.css` - Estilos con CSS Vanilla (Glassmorphism, paleta de colores bronce/oro y diseño responsivo).
* `app.js` - Lógica de simulación física, cálculo de fases lunares, ciclos astronómicos, renderizado Canvas y sintetizador de sonido.

---

## 🐳 Ejecución Local con Docker

Puedes empaquetar y ejecutar esta aplicación utilizando Docker o Docker Compose en pocos segundos.

### Opción A: Usando Docker Básico

1. **Construir la imagen:**
   ```bash
   docker build -t antikythera-app .
   ```

2. **Ejecutar el contenedor:**
   ```bash
   docker run -d -p 8080:80 --name antikythera antikythera-app
   ```

3. Abre en tu navegador: **[http://localhost:8080](http://localhost:8080)**

### Opción B: Usando Docker Compose (Recomendado)

1. **Iniciar el contenedor:**
   ```bash
   docker-compose up -d
   ```

2. **Detener el contenedor:**
   ```bash
   docker-compose down
   ```

---

## 🚀 Despliegue en Producción (`antikythera.deft.work`)

Para desplegar la aplicación en tu dominio personalizado, puedes utilizar un servidor con Docker y configurar un proxy inverso para gestionar el tráfico HTTPS (SSL).

### Ejemplo con Proxy Inverso (Nginx en Servidor Host)

Puedes enlazar el contenedor en el puerto `8080` de tu host y configurar el siguiente bloque en tu servidor Nginx de producción:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name antikythera.deft.work;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name antikythera.deft.work;

    # Certificados SSL (Certbot / Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/antikythera.deft.work/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/antikythera.deft.work/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 📐 Ratios de Transmisión Históricos

El sistema utiliza las siguientes especificaciones físicas para mantener la precisión matemática helenística:

* **Ciclo Solar:** Rueda de Entrada **A1 (64 dientes)** = $1$ vuelta por año.
* **Ciclo Metónico (19 años / 235 meses sinódicos):** Relación de velocidad accionada por el tren de engranajes traseros hasta la aguja indicadora de **E5**.
* **Ciclo de Saros (223 meses sinódicos):** Relación accionada por **F1** para posicionar el pin sobre los glifos de eclipses.
* **Ciclo de la Luna:** Multiplicación a través de la rueda coaxial **C2 (127 dientes)** para modelar la posición lunar en la eclíptica.

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Consúltala en el archivo `LICENSE` para más detalles.
