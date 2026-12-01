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

## 🥽 Bóveda Celeste: VR / AR para Meta Quest (`/xr/`)

Experiencia WebXR inmersiva (también funciona en escritorio con ratón):

* **Mecanismo fiel a la reconstrucción de Freeth et al. (2006, 2008, 2021):** 34 engranajes con su número de dientes real (b1 = 223, d2 = 127, e3 = 223, pin-y-ranura k1/k2…), dientes triangulares y ejes situados para que cada par engrane. Las relaciones son exactas (254/19 meses siderales por año, 5/19 vueltas metónicas, 1/76 calípica, ¼ olímpica, 4 vueltas por Saros, Exeligmos de 54 años). La disposición en planta es aproximada.
* **Caja de madera con puertas:** ábrela, agarra el mecanismo y tira de él para sacarlo; despiece por capas y modo rayos X; gira la manivela con la mano.
* **Sala abovedada (tholos) con planetario:** el cielo de Rodas (36°N) con 3.200 estrellas reales, constelaciones, Vía Láctea y precesión de la época. Sol, Luna (con fase y anomalía del pin-y-ranura), planetas y nodos se calculan **con los engranajes del mecanismo**, no con efemérides modernas. El mecanismo se calibra en una fecha y a partir de ahí deriva como el original. El botón «Recalibrar» lo vuelve a poner en hora.
* **Eventos destacados con notificaciones luminosas:** eclipses (glifos Σ/Η del Saros calculados por el propio modelo), solsticios y equinoccios, parapegma (Pléyades, Sirio, Arturo…), juegos panhelénicos del dial de la Olimpiada, retrogradaciones, conjunciones y ciclos completos.
* **VR:** sala completa. **AR (passthrough):** el mecanismo y un cielo holográfico en tu habitación.
* **Música ambiente generativa** (Web Audio, sin ficheros): pads en La dórico, campanillas de bronce, eco y viento. Se activa o desactiva con «♪ Música».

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
