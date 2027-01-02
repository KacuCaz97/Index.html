// @ts-nocheck

// ============================================================================
// MOTOR DE RENDERIZADO, CONFIGURACIÓN, AUDIO, EFECTOS, CINEMÁTICAS, QTE Y CUADERNO
// ============================================================================

const MODO_TESTER = true; // Cambiar a false para la versión final
let historialTester = [];
let modoPerfilTester = "grupo"; // "grupo" (Familia + Aliados) | "solitario"

// Control de temporizadores QTE, auto-avance y cinemáticas
let qteTimeout = null;
let qteInterval = null;
let qteDelayTimeout = null;
let autoAvanceTimeout = null;
let autoAvanceFadeTimeout = null;
let golpePortadaTimeout = null;
let cinematicaTimeout = null;
let cinematicaFadeTimeout = null;
let cinematicaToken = 0;

function limpiarQTE() {
    if (qteDelayTimeout) {
        clearTimeout(qteDelayTimeout);
        qteDelayTimeout = null;
    }
    if (qteTimeout) {
        clearTimeout(qteTimeout);
        qteTimeout = null;
    }
    if (qteInterval) {
        clearInterval(qteInterval);
        qteInterval = null;
    }
}

function limpiarCinematica() {
    cinematicaToken++;
    if (cinematicaTimeout) {
        clearTimeout(cinematicaTimeout);
        cinematicaTimeout = null;
    }
    if (cinematicaFadeTimeout) {
        clearTimeout(cinematicaFadeTimeout);
        cinematicaFadeTimeout = null;
    }
    const overlay = document.getElementById("cinematica-overlay");
    if (overlay) {
        overlay.classList.remove("activa", "saliendo");
        overlay.onclick = null;
    }
}

function limpiarAutoAvance() {
    if (autoAvanceTimeout) {
        clearTimeout(autoAvanceTimeout);
        autoAvanceTimeout = null;
    }
    if (autoAvanceFadeTimeout) {
        clearTimeout(autoAvanceFadeTimeout);
        autoAvanceFadeTimeout = null;
    }
    if (golpePortadaTimeout) {
        clearTimeout(golpePortadaTimeout);
        golpePortadaTimeout = null;
    }
    const cont = document.getElementById("juego-contenedor");
    if (cont) cont.classList.remove("pantalla-saliendo");
}

// ============================================================================
// CONFIGURACIÓN PERSISTENTE DEL USUARIO
// ============================================================================
const CLAVE_CONFIG = "yvy_maraey_config_v1";

const ConfigJuego = {
    musicaActiva: true,
    volumenMusica: 0.35,
    sfxActivo: true,
    volumenSfx: 0.75,
    vibracionActiva: true,
    tamanoTexto: "normal", // "chico" | "normal" | "grande"

    cargar() {
        try {
            const raw = localStorage.getItem(CLAVE_CONFIG);
            if (!raw) return;
            const datos = JSON.parse(raw);
            if (typeof datos.musicaActiva === "boolean") this.musicaActiva = datos.musicaActiva;
            if (typeof datos.volumenMusica === "number") this.volumenMusica = datos.volumenMusica;
            if (typeof datos.sfxActivo === "boolean") this.sfxActivo = datos.sfxActivo;
            if (typeof datos.volumenSfx === "number") this.volumenSfx = datos.volumenSfx;
            if (typeof datos.vibracionActiva === "boolean") this.vibracionActiva = datos.vibracionActiva;
            if (["chico", "normal", "grande"].includes(datos.tamanoTexto)) this.tamanoTexto = datos.tamanoTexto;
        } catch (e) {}
    },

    guardar() {
        try {
            localStorage.setItem(CLAVE_CONFIG, JSON.stringify({
                musicaActiva: this.musicaActiva,
                volumenMusica: this.volumenMusica,
                sfxActivo: this.sfxActivo,
                volumenSfx: this.volumenSfx,
                vibracionActiva: this.vibracionActiva,
                tamanoTexto: this.tamanoTexto
            }));
        } catch (e) {}
    },

    aplicarTamanoTexto() {
        document.body.classList.remove("texto-chico", "texto-normal", "texto-grande");
        document.body.classList.add(`texto-${this.tamanoTexto}`);
    }
};

// ============================================================================
// MAPA DE TRANSICIONES CINEMÁTICAS (SI EL .JPG NO EXISTE AÚN, SE SALTEA SOLA)
// ============================================================================
const MAPA_CINEMATICAS = {
    // Prólogo y Cap. I
    inicio: {
        img: "vivo_san_ignacio.jpg",
        texto: "San Ignacio Miní — Martes, 15:40 hs.",
        anim: "kb-zoom-in",
        duracionMs: 4200
    },
    miercoles_viaje: {
        img: "reten_el_alcazar.jpg",
        texto: "Ruta Nacional 12 — El monte cierra el camino.",
        anim: "kb-pan-right",
        duracionMs: 4000
    },

    // Cap. II: Las 3 bifurcaciones del Aula 504
    barricada_aula: {
        img: "aula_barricada.jpg",
        texto: "«¡Los bancos contra la puerta! ¡Ya!»",
        anim: "kb-zoom-in",
        duracionMs: 3600
    },
    huida_grupo: {
        img: "aula_escaleras.jpg",
        texto: "Treinta pasos bajando a oscuras hacia el estallido.",
        anim: "kb-zoom-out",
        duracionMs: 3600
    },
    huir_solo: {
        img: "montoya_molinetes.jpg",
        texto: "La masa es una trampa. Bajás los cinco pisos solo.",
        anim: "kb-zoom-in",
        duracionMs: 3600
    },

    // Cap. III: Escape por Posadas
    galeria_via_del_sol: {
        img: "galeria_oscura.jpg",
        texto: "Galería Vía del Sol — Persianas bajas y vidrios rotos.",
        anim: "kb-zoom-in",
        duracionMs: 3600
    },
    grupo_axion: {
        img: "galeria_oscura.jpg",
        texto: "Cruzan Ayacucho hacia la boca oscura de la galería.",
        anim: "kb-zoom-in",
        duracionMs: 3600
    },
    sigilo_motos: {
        img: "plaza_caos_moto.jpg",
        texto: "Calle La Rioja — Plaza San Martín arde frente a tu moto.",
        anim: "kb-pan-left",
        duracionMs: 3800
    },
    grupo_fiorino_cordoba: {
        img: "fiorino_cordoba.jpg",
        texto: "Calle Córdoba — Corriendo a ciegas hacia la Fiorino.",
        anim: "kb-pan-right",
        duracionMs: 3800
    },

    // Cap. IV: Llegada a Aeroclub
    llegada_aeroclub_rapida: {
        img: "casa_aeroclub.jpg",
        texto: "Barrio Aeroclub — Dos centímetros de machimbre frente al monte.",
        anim: "kb-zoom-out",
        duracionMs: 3800
    },
    llegada_aeroclub_lento: {
        img: "casa_aeroclub.jpg",
        texto: "Barrio Aeroclub — Dos centímetros de machimbre frente al monte.",
        anim: "kb-zoom-out",
        duracionMs: 3800
    },
    llegada_aeroclub_grupo: {
        img: "casa_aeroclub.jpg",
        texto: "Barrio Aeroclub — Dos centímetros de machimbre frente al monte.",
        anim: "kb-zoom-out",
        duracionMs: 3800
    },

    // Cap. VII y VIII: Incursiones de la 213 y La Siesta Blanca
    cap2_corralon_llegada: {
        img: "corralon_el_amigo.jpg",
        texto: "Av. 213 y Quaranta — Corralón «El Amigo».",
        anim: "kb-pan-left",
        duracionMs: 3800
    },
    cap2_mayorista_malavision: {
        img: "changomas_malavision.jpg",
        texto: "El calor de noviembre desaparece de golpe bajo el techo gris.",
        anim: "kb-zoom-in",
        duracionMs: 4200
    },
    cap2_siesta_yasi: {
        img: "siesta_bananales.jpg",
        texto: "Todas las chicharras del barrio se callan en el mismo segundo.",
        anim: "kb-zoom-in",
        duracionMs: 4200
    }
};

function asegurarOverlayCinematica() {
    let overlay = document.getElementById("cinematica-overlay");
    if (overlay) return overlay;

    overlay = document.createElement("div");
    overlay.id = "cinematica-overlay";
    overlay.innerHTML = `
        <img id="cinematica-img" class="cinematica-img" alt="">
        <div class="cinematica-velo"></div>
        <div class="cinematica-pie">
            <div id="cinematica-texto" class="cinematica-texto"></div>
            <div class="cinematica-barra-fondo">
                <div id="cinematica-barra" class="cinematica-barra-progreso"></div>
            </div>
            <div class="cinematica-saltear">Tocá para continuar</div>
        </div>
    `;
    document.body.appendChild(overlay);
    return overlay;
}

function mostrarCinematica(cfg, alTerminar) {
    if (!cfg || !cfg.img) {
        alTerminar();
        return;
    }

    const miToken = ++cinematicaToken;
    const precarga = new Image();

    precarga.onerror = () => {
        if (miToken !== cinematicaToken) return;
        alTerminar();
    };

    precarga.onload = () => {
        if (miToken !== cinematicaToken) return;

        const overlay = asegurarOverlayCinematica();
        const imgEl = document.getElementById("cinematica-img");
        const txtEl = document.getElementById("cinematica-texto");
        const barraEl = document.getElementById("cinematica-barra");

        const duracion = cfg.duracionMs || 3800;
        const animClase = cfg.anim || "kb-zoom-in";

        overlay.style.setProperty("--kb-dur", `${duracion}ms`);
        imgEl.src = precarga.src;
        imgEl.className = "cinematica-img";
        void imgEl.offsetWidth;
        imgEl.classList.add(animClase);

        txtEl.innerText = typeof cfg.texto === "function" ? cfg.texto() : (cfg.texto || "");
        txtEl.style.display = txtEl.innerText ? "block" : "none";

        barraEl.style.animation = "none";
        void barraEl.offsetWidth;
        barraEl.style.animation = "";

        overlay.classList.remove("saliendo");
        overlay.classList.add("activa");

        let cerrando = false;
        const tiempoInicio = Date.now();

        const cerrarAhora = () => {
            if (cerrando || miToken !== cinematicaToken) return;
            cerrando = true;
            if (cinematicaTimeout) {
                clearTimeout(cinematicaTimeout);
                cinematicaTimeout = null;
            }
            overlay.onclick = null;
            overlay.classList.add("saliendo");

            cinematicaFadeTimeout = setTimeout(() => {
                if (miToken !== cinematicaToken) return;
                overlay.classList.remove("activa", "saliendo");
                alTerminar();
            }, 430);
        };

        overlay.onclick = () => {
            // Margen de 350ms para que el toque del botón anterior no la saltee accidentalmente
            if (Date.now() - tiempoInicio < 350) return;
            cerrarAhora();
        };

        cinematicaTimeout = setTimeout(cerrarAhora, Math.max(1200, duracion - 430));
    };

    precarga.src = `img/${cfg.img}`;
}

// ============================================================================
// NIVELACIÓN DE VOLUMEN POR PISTA (1.0 = normal | < 1 baja | > 1 sube)
// ============================================================================
const GANANCIA_MUSICA = {
    "cap1_lluvia_tension.mp3": 0.42
};

// ============================================================================
// MAPAS CENTRALES DE AUDIO (CAPÍTULOS I A VIII)
// ============================================================================
const MAPA_MUSICA_CAP1 = {
    // Pantallas previas (silencio limpio hasta tocar ENTRAR)
    aviso_legal: "SILENCIO",
    aviso_auriculares: "SILENCIO",

    // Portada y creación
    tapa: "tema_portada.mp3",
    presentacion: "tema_portada.mp3",
    creacion_1_genero: "tema_portada.mp3",
    creacion_2_vinculo: "tema_portada.mp3",
    creacion_3_pareja: "tema_portada.mp3",
    creacion_4_hijo: "tema_portada.mp3",
    nombres_input: "tema_portada.mp3",

    // Prólogo Martes a la siesta (sol pesado, todavía NO llueve)
    inicio: "cap2_siesta_chicharras.mp3",
    capitan: "cap2_siesta_chicharras.mp3",
    padre: "cap2_siesta_chicharras.mp3",
    arai: "cap2_siesta_chicharras.mp3",
    comerciante: "cap2_siesta_chicharras.mp3",
    esceptico: "cap2_siesta_chicharras.mp3",

    // Transmisión en vivo y caída de la tarde (tensión sin lluvia)
    la_transformacion: "cap2_manana_tensa.mp3",
    puente_martes_tarde: "cap2_manana_tensa.mp3",

    // Martes a la noche y Miércoles (recién acá arranca la lluvia/tormenta)
    noche_martes_soltero: "cap1_lluvia_tension.mp3",
    noche_martes_pareja: "cap1_lluvia_tension.mp3",
    miercoles_viaje: "cap1_lluvia_tension.mp3",
    miercoles_reaccion_gendarme: "cap1_lluvia_tension.mp3",
    miercoles_reaccion_monte: "cap1_lluvia_tension.mp3",
    miercoles_reaccion_mensaje: "cap1_lluvia_tension.mp3",

    // Jueves a la mañana en Posadas (ya no llueve)
    jueves_antesala: "cap2_manana_tensa.mp3",
    prologo2_clase: "cap2_manana_tensa.mp3",

    // Estallido en el Montoya
    huir_solo: "cap1_caos_montoya.mp3",
    salto_exitoso: "cap1_caos_montoya.mp3",
    esperar_fernando: "cap1_caos_montoya.mp3",
    barricada_aula: "cap1_caos_montoya.mp3",
    buscar_armas_aula: "cap1_caos_montoya.mp3",
    ventana_post_armas: "cap1_caos_montoya.mp3",
    mirar_ventana: "cap1_caos_montoya.mp3",
    armarse_post_ventana: "cap1_caos_montoya.mp3",
    silencio_y_error: "cap1_caos_montoya.mp3",
    defensa_ventiluz: "cap1_caos_montoya.mp3",
    brecha_fuego: "cap1_caos_montoya.mp3",
    escape_ventiluz_fondo: "cap1_caos_montoya.mp3",
    rescate_enzo: "cap1_caos_montoya.mp3",
    huida_grupo: "cap1_caos_montoya.mp3",
    combate_escalera: "cap1_caos_montoya.mp3",
    rodeo_tercer_piso: "cap1_caos_montoya.mp3",
    encuentro_fernando_grupo: "cap1_caos_montoya.mp3",
    salon_auditorium: "cap1_caos_montoya.mp3",
    auditorium_victoria: "cap1_caos_montoya.mp3",
    auditorium_escape_sigilo: "cap1_caos_montoya.mp3",
    patio_central_montoya: "cap1_caos_montoya.mp3",
    salida_porton_autos: "cap1_caos_montoya.mp3",
    salida_reja_buffet: "cap1_caos_montoya.mp3",
    salida_ventanales_rioja: "cap1_caos_montoya.mp3",

    // Escape por Posadas hacia Aeroclub
    calle_ayacucho: "cap1_escape_posadas.mp3",
    galeria_via_del_sol: "cap1_escape_posadas.mp3",
    galeria_esconderse: "cap1_escape_posadas.mp3",
    buscar_arma_galeria: "cap1_escape_posadas.mp3",
    refugio_axion: "cap1_escape_posadas.mp3",
    axion_explorar_deposito: "cap1_escape_posadas.mp3",
    matar_empleado_destornillador: "cap1_escape_posadas.mp3",
    matar_empleado_llave: "cap1_escape_posadas.mp3",
    escape_moto_zanella: "cap1_escape_posadas.mp3",
    axion_salir_noche: "cap1_escape_posadas.mp3",
    axion_esperar_dia: "cap1_escape_posadas.mp3",
    patrulla_las_heras_axion: "cap1_escape_posadas.mp3",
    saquear_policia_axion: "cap1_escape_posadas.mp3",
    sigilo_motos: "cap1_escape_posadas.mp3",
    arranque_patada: "cap1_escape_posadas.mp3",
    arranque_electrico: "cap1_escape_posadas.mp3",
    combate_moto: "cap1_escape_posadas.mp3",
    matar_bicho_moto: "cap1_escape_posadas.mp3",
    escape_moto: "cap1_escape_posadas.mp3",
    saquear_policia: "cap1_escape_posadas.mp3",
    embestir_bestia: "cap1_escape_posadas.mp3",
    ruta_aeroclub: "cap1_escape_posadas.mp3",
    llegada_aeroclub_rapida: "cap1_escape_posadas.mp3",
    llegada_aeroclub_lento: "cap1_escape_posadas.mp3",
    calle_con_grupo: "cap1_escape_posadas.mp3",
    grupo_fiorino_cordoba: "cap1_escape_posadas.mp3",
    fiorino_patrulla: "cap1_escape_posadas.mp3",
    fiorino_saqueo_policia: "cap1_escape_posadas.mp3",
    grupo_axion: "cap1_escape_posadas.mp3",
    axion_grupo_noche: "cap1_escape_posadas.mp3",
    axion_grupo_amanecer: "cap1_escape_posadas.mp3",
    axion_grupo_patrulla: "cap1_escape_posadas.mp3",
    axion_grupo_saqueo_policia: "cap1_escape_posadas.mp3",
    dilema_milagros_quaranta: "cap1_escape_posadas.mp3",
    desvio_milagros: "cap1_escape_posadas.mp3",
    despedida_fernando_aeroclub: "cap1_escape_posadas.mp3",
    llegada_aeroclub_grupo: "cap1_escape_posadas.mp3",

    // Momentos de calma / solemnidad
    refugio_oratorio: "cap1_calma_refugio.mp3",
    reflexion_cierre_cap1: "cap1_calma_refugio.mp3",
    fase_2_muro: "cap1_calma_refugio.mp3"
};

// Efectos de entrada (vacío: todos los SFX ahora se activan desde botones de acción o QTE)
const MAPA_EFECTOS_ENTRADA = {};

// ============================================================================
// SISTEMA DE AUDIO CON LOOP CONTINUO POR CROSSFADE + SFX CON GANANCIA REAL
// ============================================================================
const AudioMotor = {
    pistaActual: "",
    pistaPendiente: "",
    ctx: null,
    masterGain: null,
    sfxLimiter: null,
    cacheBuffers: new Map(),
    cacheSfxBuffers: new Map(),
    canalActivo: null,
    tokenActual: 0,

    // Control de efectos de escena (bucle de silbido y efectos largos que se cortan al cambiar de página)
    efectosDeEscena: new Set(),
    bucleSfxToken: 0,
    bucleSfxTimer: null,

    // Respaldo HTML5 (permanente solo en file:// o sin Web Audio; puntual si una pista falla en red)
    usandoFallback: window.location.protocol === "file:",
    fallbackAudio: null,
    fallbackFadeInterval: null,

    obtenerGananciaPista(nombreArchivo) {
        return typeof GANANCIA_MUSICA[nombreArchivo] === "number"
            ? GANANCIA_MUSICA[nombreArchivo]
            : 1;
    },

    obtenerContexto() {
        if (this.ctx) return this.ctx;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        try {
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = ConfigJuego.musicaActiva ? ConfigJuego.volumenMusica : 0;
            this.masterGain.connect(this.ctx.destination);

            // Limitador suave para SFX reforzados (escopetazo, aullido cercano) sin distorsión
            this.sfxLimiter = this.ctx.createDynamicsCompressor();
            this.sfxLimiter.threshold.value = -3;
            this.sfxLimiter.knee.value = 6;
            this.sfxLimiter.ratio.value = 12;
            this.sfxLimiter.attack.value = 0.003;
            this.sfxLimiter.release.value = 0.12;
            this.sfxLimiter.connect(this.ctx.destination);

            return this.ctx;
        } catch (e) {
            return null;
        }
    },

    // Baja un instante la música de fondo para que un impacto fuerte (ej. escopetazo) golpee limpio
    atenuarMusicaBreve(factor = 0.35, duracionSeg = 0.85) {
        if (this.usandoFallback || !this.ctx || !this.masterGain || !ConfigJuego.musicaActiva) return;
        const ahora = this.ctx.currentTime;
        const volNormal = ConfigJuego.volumenMusica;
        const volBajo = Math.max(0.01, volNormal * factor);
        try {
            this.masterGain.gain.cancelScheduledValues(ahora);
            this.masterGain.gain.setTargetAtTime(volBajo, ahora, 0.02);
            this.masterGain.gain.setTargetAtTime(volNormal, ahora + duracionSeg, 0.25);
        } catch (e) {}
    },

    // Detecta y recorta silencios de relleno al inicio y final del MP3
    calcularRecorteUtil(buffer) {
        const umbral = 0.004;
        const canales = buffer.numberOfChannels;
        const largo = buffer.length;
        const paso = 256;

        let primerSample = largo;
        let ultimoSample = 0;

        for (let c = 0; c < canales; c++) {
            const datos = buffer.getChannelData(c);
            for (let i = 0; i < largo; i += paso) {
                if (Math.abs(datos[i]) > umbral) {
                    if (i < primerSample) primerSample = i;
                    break;
                }
            }
            for (let i = largo - 1; i >= 0; i -= paso) {
                if (Math.abs(datos[i]) > umbral) {
                    if (i > ultimoSample) ultimoSample = i;
                    break;
                }
            }
        }

        const inicioRaw = primerSample / buffer.sampleRate;
        const finRaw = ultimoSample / buffer.sampleRate;

        // Si la pista es demasiado suave (ej. grillos nocturnos), no recortar
        if (primerSample >= ultimoSample || (finRaw - inicioRaw) < 1.2) {
            return { inicio: 0, duracion: buffer.duration };
        }

        const inicio = Math.max(0, inicioRaw - 0.015);
        const fin = Math.min(buffer.duration, finRaw + 0.015);
        return { inicio, duracion: fin - inicio };
    },

    async cargarBuffer(nombreArchivo, esSfx = false) {
        const cache = esSfx ? this.cacheSfxBuffers : this.cacheBuffers;
        const maxEntradas = esSfx ? 14 : 5;

        if (cache.has(nombreArchivo)) {
            const buf = cache.get(nombreArchivo);
            cache.delete(nombreArchivo);
            cache.set(nombreArchivo, buf);
            return buf;
        }

        const resp = await fetch(`audio/${nombreArchivo}`);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const arrayBuf = await resp.arrayBuffer();
        const audioBuf = await this.ctx.decodeAudioData(arrayBuf);

        cache.set(nombreArchivo, audioBuf);
        if (cache.size > maxEntradas) {
            const claveVieja = cache.keys().next().value;
            cache.delete(claveVieja);
        }
        return audioBuf;
    },

    detenerCanalActivo(duracionFade = 0.85) {
        if (!this.canalActivo || !this.ctx) return;
        const canal = this.canalActivo;
        this.canalActivo = null;

        if (canal.timerId) {
            clearTimeout(canal.timerId);
            canal.timerId = null;
        }

        const ahora = this.ctx.currentTime;
        try {
            const valorActual = Math.max(0.0001, canal.trackGain.gain.value);
            canal.trackGain.gain.cancelScheduledValues(ahora);
            canal.trackGain.gain.setValueAtTime(valorActual, ahora);
            canal.trackGain.gain.linearRampToValueAtTime(0.0001, ahora + duracionFade);
        } catch (e) {}

        setTimeout(() => {
            canal.sources.forEach(src => {
                try { src.stop(); } catch (e) {}
                try { src.disconnect(); } catch (e) {}
            });
            canal.sources.clear();
            try { canal.trackGain.disconnect(); } catch (e) {}
        }, Math.round(duracionFade * 1000) + 120);
    },

    aplicarConfigMusica() {
        if (this.fallbackAudio) {
            this.fallbackAudio.muted = !ConfigJuego.musicaActiva;
            if (ConfigJuego.musicaActiva) {
                const ganancia = this.obtenerGananciaPista(this.pistaActual);
                this.fallbackAudio.volume = Math.min(1, ConfigJuego.volumenMusica * ganancia);
                if (this.fallbackAudio.paused && this.pistaActual && this.pistaActual !== "SILENCIO") {
                    this.fallbackAudio.play().catch(() => {});
                }
            } else {
                this.fallbackAudio.pause();
            }
        }

        if (this.usandoFallback) {
            if (ConfigJuego.musicaActiva && !this.fallbackAudio && this.pistaPendiente && this.pistaPendiente !== "SILENCIO") {
                this.reproducirMusicaFallback(this.pistaPendiente);
            }
            return;
        }

        if (!this.ctx || !this.masterGain) return;
        const ahora = this.ctx.currentTime;

        if (ConfigJuego.musicaActiva) {
            this.masterGain.gain.cancelScheduledValues(ahora);
            this.masterGain.gain.setTargetAtTime(ConfigJuego.volumenMusica, ahora, 0.06);
            if (this.ctx.state === "suspended") {
                this.ctx.resume().catch(() => {});
            }
            if (!this.canalActivo && !this.fallbackAudio && this.pistaPendiente && this.pistaPendiente !== "SILENCIO") {
                this.reproducirMusica(this.pistaPendiente);
            }
        } else {
            this.masterGain.gain.cancelScheduledValues(ahora);
            this.masterGain.gain.setTargetAtTime(0, ahora, 0.06);
            this.tokenActual++;
            this.pistaActual = "";
            this.detenerCanalActivo(0.35);
            this.detenerFallback(0.35);
        }
    },

    async reproducirMusica(nombreArchivo) {
        if (!nombreArchivo) return;
        this.pistaPendiente = nombreArchivo;

        // Apagar música limpiamente si la escena pide silencio absoluto
        if (nombreArchivo === "SILENCIO") {
            this.tokenActual++;
            this.pistaActual = "SILENCIO";
            this.detenerCanalActivo(0.45);
            this.detenerFallback(0.45);
            return;
        }

        if (!ConfigJuego.musicaActiva) {
            this.tokenActual++;
            this.pistaActual = "";
            this.detenerCanalActivo(0.35);
            this.detenerFallback(0.35);
            return;
        }

        if (nombreArchivo === this.pistaActual) {
            if (this.canalActivo) return;
            if (this.fallbackAudio && !this.fallbackAudio.paused) return;
        }

        if (this.usandoFallback) {
            this.reproducirMusicaFallback(nombreArchivo);
            return;
        }

        const ctx = this.obtenerContexto();
        if (!ctx) {
            this.usandoFallback = true;
            this.reproducirMusicaFallback(nombreArchivo);
            return;
        }

        const miToken = ++this.tokenActual;

        // Apagar enseguida la pista anterior para que no se arrastre mientras descarga la nueva
        if (this.pistaActual && this.pistaActual !== nombreArchivo) {
            this.detenerCanalActivo(0.6);
            this.detenerFallback(0.5);
            this.pistaActual = "";
        }

        let buffer;
        try {
            buffer = await this.cargarBuffer(nombreArchivo, false);
        } catch (e) {
            if (miToken !== this.tokenActual) return;
            // Respaldo puntual para esta pista sin apagar Web Audio el resto de la partida
            this.detenerCanalActivo(0.4);
            this.reproducirMusicaFallback(nombreArchivo);
            return;
        }

        if (miToken !== this.tokenActual || !ConfigJuego.musicaActiva) return;

        // Espera breve al desbloqueo de Web Audio tras un toque (sin colgarse antes del primer gesto)
        if (ctx.state === "suspended") {
            try {
                await Promise.race([
                    ctx.resume(),
                    new Promise(resolve => setTimeout(resolve, 250))
                ]);
            } catch (e) {}
            if (miToken !== this.tokenActual || !ConfigJuego.musicaActiva) return;
            if (ctx.state !== "running") return;
        }

        this.detenerFallback(0.4);
        this.detenerCanalActivo(0.5);
        this.pistaActual = nombreArchivo;

        const { inicio, duracion } = this.calcularRecorteUtil(buffer);
        // Duración del crossfade adaptada al largo de la pista
        let fade = duracion >= 12
            ? 2.5
            : (duracion >= 4 ? Math.min(1.6, duracion * 0.28) : Math.max(0.15, duracion * 0.22));
        fade = Math.min(fade, duracion * 0.4);

        const gananciaPista = this.obtenerGananciaPista(nombreArchivo);
        const trackGain = ctx.createGain();
        const ahora = ctx.currentTime;
        trackGain.gain.setValueAtTime(0.0001, ahora);
        trackGain.gain.linearRampToValueAtTime(gananciaPista, ahora + 0.85);
        trackGain.connect(this.masterGain);

        const canal = {
            trackGain,
            sources: new Set(),
            timerId: null,
            proximoInicio: 0,
            reprogramarAlVolver: null
        };
        this.canalActivo = canal;

        const margenAnticipacion = Math.min(1.2, Math.max(0.25, (duracion - fade) * 0.4));

        const programarCiclo = (tiempoInicio, esPrimero) => {
            if (miToken !== this.tokenActual || this.canalActivo !== canal) return;

            const t0 = Math.max(tiempoInicio, ctx.currentTime + 0.03);
            const tFadeInFin = t0 + fade;
            const tFadeOutInicio = t0 + duracion - fade;
            const tFin = t0 + duracion;

            const source = ctx.createBufferSource();
            source.buffer = buffer;

            const cycleGain = ctx.createGain();
            if (esPrimero) {
                cycleGain.gain.setValueAtTime(1, t0);
            } else {
                cycleGain.gain.setValueAtTime(0.0001, t0);
                cycleGain.gain.linearRampToValueAtTime(1, tFadeInFin);
            }
            cycleGain.gain.setValueAtTime(1, tFadeOutInicio);
            cycleGain.gain.linearRampToValueAtTime(0.0001, tFin);

            source.connect(cycleGain);
            cycleGain.connect(trackGain);

            canal.sources.add(source);
            source.onended = () => {
                canal.sources.delete(source);
                try { source.disconnect(); } catch (e) {}
                try { cycleGain.disconnect(); } catch (e) {}
            };

            source.start(t0, inicio, duracion);

            canal.proximoInicio = tFadeOutInicio;
            const esperaMs = Math.max(50, (tFadeOutInicio - ctx.currentTime - margenAnticipacion) * 1000);
            canal.timerId = setTimeout(() => {
                if (!document.hidden) {
                    programarCiclo(tFadeOutInicio, false);
                }
            }, esperaMs);
        };

        canal.reprogramarAlVolver = () => {
            if (miToken !== this.tokenActual || this.canalActivo !== canal) return;
            if (canal.timerId) clearTimeout(canal.timerId);
            const restante = canal.proximoInicio - ctx.currentTime;
            if (restante <= 0.08) {
                programarCiclo(ctx.currentTime + 0.04, false);
            } else {
                const esperaMs = Math.max(50, (restante - margenAnticipacion) * 1000);
                canal.timerId = setTimeout(() => {
                    if (!document.hidden) {
                        programarCiclo(canal.proximoInicio, false);
                    }
                }, esperaMs);
            }
        };

        programarCiclo(ahora + 0.04, true);
    },

    detenerFallback(duracionSeg = 0.5) {
        if (this.fallbackFadeInterval) {
            clearInterval(this.fallbackFadeInterval);
            this.fallbackFadeInterval = null;
        }
        if (!this.fallbackAudio) return;
        const vieja = this.fallbackAudio;
        this.fallbackAudio = null;
        if (vieja.paused) return;

        const pasos = Math.max(1, Math.round((duracionSeg * 1000) / 35));
        const decremento = vieja.volume / pasos;
        const intervalo = setInterval(() => {
            if (vieja.volume - decremento <= 0.01) {
                vieja.pause();
                vieja.volume = 0;
                clearInterval(intervalo);
            } else {
                vieja.volume = Math.max(0, vieja.volume - decremento);
            }
        }, 35);
    },

    reproducirMusicaFallback(nombreArchivo) {
        this.detenerFallback(0.4);
        this.pistaActual = nombreArchivo;
        try {
            const audio = new Audio(`audio/${nombreArchivo}`);
            audio.loop = true;
            audio.volume = 0;
            audio.muted = !ConfigJuego.musicaActiva;
            this.fallbackAudio = audio;

            audio.play().then(() => {
                const ganancia = this.obtenerGananciaPista(nombreArchivo);
                const objetivo = Math.min(1, ConfigJuego.volumenMusica * ganancia);
                const paso = Math.max(0.02, objetivo / 12);
                this.fallbackFadeInterval = setInterval(() => {
                    if (this.fallbackAudio !== audio) {
                        clearInterval(this.fallbackFadeInterval);
                        return;
                    }
                    if (audio.volume + paso >= objetivo) {
                        audio.volume = objetivo;
                        clearInterval(this.fallbackFadeInterval);
                    } else {
                        audio.volume = Math.min(1, audio.volume + paso);
                    }
                }, 35);
            }).catch(() => {});
        } catch (e) {}
    },

    desbloquearEnPrimerToque() {
        if (!ConfigJuego.musicaActiva) return;

        if (this.fallbackAudio && this.fallbackAudio.paused && this.pistaActual && this.pistaActual !== "SILENCIO") {
            const ganancia = this.obtenerGananciaPista(this.pistaActual);
            this.fallbackAudio.volume = Math.min(1, ConfigJuego.volumenMusica * ganancia);
            this.fallbackAudio.play().catch(() => {});
            return;
        }

        if (this.usandoFallback) {
            if (!this.fallbackAudio && this.pistaPendiente && this.pistaPendiente !== "SILENCIO") {
                this.reproducirMusica(this.pistaPendiente);
            }
            return;
        }

        const ctx = this.obtenerContexto();
        if (!ctx) return;

        const arrancarPendiente = () => {
            const fallbackSonando = Boolean(this.fallbackAudio && !this.fallbackAudio.paused);
            if (ConfigJuego.musicaActiva && this.pistaPendiente && this.pistaPendiente !== "SILENCIO" && !this.canalActivo && !fallbackSonando) {
                this.reproducirMusica(this.pistaPendiente);
            }
        };

        if (ctx.state === "suspended") {
            ctx.resume().then(arrancarPendiente).catch(() => {});
        } else {
            arrancarPendiente();
        }
    },

    // Corta efectos largos o en bucle (ej. bocina del Oratorio o silbido del Yasí) al pasar de página
    detenerEfectosDeEscena() {
        this.bucleSfxToken++;
        if (this.bucleSfxTimer) {
            clearTimeout(this.bucleSfxTimer);
            this.bucleSfxTimer = null;
        }

        this.efectosDeEscena.forEach(item => {
            try { item.detener(); } catch (e) {}
        });
        this.efectosDeEscena.clear();
    },

    reproducirEfectoHtml5(nombreArchivo, escala = 1, opciones = {}) {
        try {
            const sfx = new Audio(`audio/${nombreArchivo}`);
            sfx.volume = Math.max(0, Math.min(1, ConfigJuego.volumenSfx * escala));

            const registro = {
                detener: () => {
                    try {
                        sfx.pause();
                        sfx.currentTime = 0;
                    } catch (e) {}
                }
            };

            if (opciones.cortarAlSalir) {
                this.efectosDeEscena.add(registro);
            }

            sfx.onended = () => {
                this.efectosDeEscena.delete(registro);
                if (typeof opciones.alTerminar === "function") opciones.alTerminar();
            };

            sfx.play().catch(() => {
                this.efectosDeEscena.delete(registro);
            });
        } catch (e) {}
    },

    async reproducirEfecto(nombreArchivo, escala = 1, opciones = {}) {
        if (!nombreArchivo || !ConfigJuego.sfxActivo || ConfigJuego.volumenSfx <= 0) return;

        const tokenGuardado = opciones.tokenBucle;

        if (!this.usandoFallback) {
            const ctx = this.obtenerContexto();
            if (ctx && this.sfxLimiter) {
                try {
                    if (ctx.state === "suspended") await ctx.resume();
                    const buffer = await this.cargarBuffer(nombreArchivo, true);

                    if (typeof tokenGuardado === "number" && tokenGuardado !== this.bucleSfxToken) return;
                    if (!ConfigJuego.sfxActivo || ConfigJuego.volumenSfx <= 0) return;

                    const source = ctx.createBufferSource();
                    source.buffer = buffer;

                    const gainNode = ctx.createGain();
                    gainNode.gain.value = Math.max(0, ConfigJuego.volumenSfx * escala);

                    source.connect(gainNode);
                    gainNode.connect(this.sfxLimiter);

                    let detenidoManual = false;
                    const registro = {
                        detener: () => {
                            detenidoManual = true;
                            try {
                                const ahora = ctx.currentTime;
                                gainNode.gain.cancelScheduledValues(ahora);
                                gainNode.gain.setValueAtTime(Math.max(0.0001, gainNode.gain.value), ahora);
                                gainNode.gain.linearRampToValueAtTime(0.0001, ahora + 0.18);
                                source.stop(ahora + 0.2);
                            } catch (e) {
                                try { source.stop(); } catch (err) {}
                            }
                        }
                    };

                    if (opciones.cortarAlSalir) {
                        this.efectosDeEscena.add(registro);
                    }

                    source.onended = () => {
                        this.efectosDeEscena.delete(registro);
                        try { source.disconnect(); } catch (e) {}
                        try { gainNode.disconnect(); } catch (e) {}
                        if (!detenidoManual && typeof opciones.alTerminar === "function") {
                            opciones.alTerminar();
                        }
                    };

                    source.start(0);
                    return;
                } catch (e) {
                    // Si falla Web Audio, cae al reproductor HTML5
                }
            }
        }

        if (typeof tokenGuardado === "number" && tokenGuardado !== this.bucleSfxToken) return;
        this.reproducirEfectoHtml5(nombreArchivo, escala, opciones);
    },

    // Reproduce un SFX en bucle con pausa natural hasta cambiar de pantalla (ej. Yasí Yateré)
    iniciarEfectoRepetido(nombreArchivo, escala = 0.85, pausaMs = 2200) {
        if (!nombreArchivo || !ConfigJuego.sfxActivo || ConfigJuego.volumenSfx <= 0) return;

        this.detenerEfectosDeEscena();
        const miToken = this.bucleSfxToken;

        const sonar = () => {
            if (miToken !== this.bucleSfxToken || !ConfigJuego.sfxActivo) return;
            this.reproducirEfecto(nombreArchivo, escala, {
                cortarAlSalir: true,
                tokenBucle: miToken,
                alTerminar: () => {
                    if (miToken !== this.bucleSfxToken || !ConfigJuego.sfxActivo) return;
                    this.bucleSfxTimer = setTimeout(() => {
                        if (miToken === this.bucleSfxToken && !document.hidden) {
                            sonar();
                        }
                    }, pausaMs);
                }
            });
        };

        sonar();
    }
};

// Pausa y reanuda la música limpiamente al minimizar o volver a la app
document.addEventListener("visibilitychange", () => {
    if (AudioMotor.fallbackAudio) {
        if (document.hidden) {
            AudioMotor.fallbackAudio.pause();
        } else if (ConfigJuego.musicaActiva && AudioMotor.pistaActual && AudioMotor.pistaActual !== "SILENCIO") {
            AudioMotor.fallbackAudio.play().catch(() => {});
        }
    }

    if (!AudioMotor.ctx) return;
    if (document.hidden) {
        if (AudioMotor.canalActivo && AudioMotor.canalActivo.timerId) {
            clearTimeout(AudioMotor.canalActivo.timerId);
            AudioMotor.canalActivo.timerId = null;
        }
        if (AudioMotor.ctx.state === "running") {
            AudioMotor.ctx.suspend().catch(() => {});
        }
    } else if (ConfigJuego.musicaActiva) {
        AudioMotor.ctx.resume().then(() => {
            if (AudioMotor.canalActivo && AudioMotor.canalActivo.reprogramarAlVolver) {
                AudioMotor.canalActivo.reprogramarAlVolver();
            }
        }).catch(() => {});
    }
});

// Desbloqueo de audio al primer toque en cualquier parte de la pantalla
document.addEventListener("pointerdown", () => {
    AudioMotor.desbloquearEnPrimerToque();
}, { passive: true });

// ============================================================================
// EFECTOS HÁPTICOS (VIBRACIÓN) Y VISUALES (FLASH + SACUDIDA)
// ============================================================================
function vibrar(patron) {
    if (!ConfigJuego.vibracionActiva) return;
    try {
        if (navigator.vibrate) navigator.vibrate(patron);
    } catch (e) {}
}

function dispararFlash(claseCss) {
    const capa = document.getElementById("efecto-pantalla");
    if (!capa) return;
    capa.className = "";
    void capa.offsetWidth;
    capa.classList.add(claseCss);
}

function sacudirPantalla() {
    const cont = document.getElementById("juego-contenedor");
    if (!cont) return;
    cont.classList.remove("sacudir-pantalla");
    void cont.offsetWidth;
    cont.classList.add("sacudir-pantalla");
}

function dispararEfecto(tipo) {
    if (!tipo) return;
    switch (tipo) {
        case "disparo":
            dispararFlash("flash-blanco");
            sacudirPantalla();
            vibrar([60, 30, 200]);
            AudioMotor.reproducirEfecto("disparo_9mm.mp3", 1.15);
            break;
        case "escopeta":
            dispararFlash("flash-naranja");
            sacudirPantalla();
            vibrar([200, 50, 260]);
            AudioMotor.atenuarMusicaBreve(0.32, 0.9);
            AudioMotor.reproducirEfecto("escopeta.mp3", 1.95);
            break;
        case "escopeta_montar":
            vibrar([45, 30, 45]);
            AudioMotor.reproducirEfecto("escopeta_montar.mp3", 1.0);
            break;
        case "golpe":
            sacudirPantalla();
            vibrar([120, 40, 180]);
            AudioMotor.reproducirEfecto("golpe_fuerte.mp3", 1.0);
            break;
        case "patada":
            sacudirPantalla();
            vibrar([80, 40, 120]);
            break;
        case "fuego":
            dispararFlash("flash-naranja");
            vibrar([90, 40, 140]);
            break;
        case "vidrio":
            dispararFlash("flash-blanco");
            sacudirPantalla();
            vibrar([70, 30, 130, 30, 80]);
            AudioMotor.reproducirEfecto("vidrio_roto.mp3", 1.0);
            break;
        case "puerta_golpe":
            sacudirPantalla();
            vibrar([140, 60, 160]);
            AudioMotor.reproducirEfecto("puerta_golpe.mp3", 1.0);
            break;
        case "termo_metal":
            vibrar([50, 40, 90]);
            AudioMotor.reproducirEfecto("termo_metal.mp3", 1.0);
            break;
        case "chapa_metal":
            vibrar([70, 30, 110]);
            break;
        case "grito_montoya":
            sacudirPantalla();
            vibrar([120, 50, 220]);
            AudioMotor.reproducirEfecto("grito_montoya.mp3", 0.58);
            break;
        case "bocina_camion":
            vibrar([260, 70, 260]);
            AudioMotor.reproducirEfecto("bocina_camion.mp3", 0.52, { cortarAlSalir: true });
            break;
        case "aullido_fuerte":
        case "aullido":
            sacudirPantalla();
            vibrar([220, 60, 300]);
            AudioMotor.reproducirEfecto("aullido.mp3", 1.45);
            break;
        case "aullido_medio":
            vibrar([140, 60, 200]);
            AudioMotor.reproducirEfecto("aullido.mp3", 0.72);
            break;
        case "aullido_lejano":
            vibrar([70, 50, 90]);
            AudioMotor.reproducirEfecto("aullido.mp3", 0.24);
            break;
        case "silbido_yasi":
            vibrar([60, 80, 60]);
            AudioMotor.iniciarEfectoRepetido("silbido_yasi.mp3", 0.85, 2200);
            break;
        case "latido":
            vibrar([45, 70, 45]);
            break;
        case "muerte":
            dispararFlash("flash-rojo");
            sacudirPantalla();
            vibrar([200, 60, 250]);
            AudioMotor.reproducirEfecto("muerte_impacto.mp3", 1.05);
            break;
    }
}

// Efectos al presionar botones de combate/acción directa del Cap. I-IV
function detectarEfectoAutoCap1(idOrigen, idDestino) {
    const golpes = [
        "matar_bicho_moto", "matar_empleado_llave", "combate_escalera",
        "defensa_ventiluz", "rescate_enzo", "embestir_bestia", "auditorium_victoria"
    ];
    if (golpes.includes(idDestino)) return "golpe";
    if (idDestino === "arranque_patada") return "patada";
    if (idDestino === "brecha_fuego") return "fuego";
    return null;
}

// Convierte los conteos "Uno... dos... tres... cuatro... cinco." en texto vibrante progresivo
function animarCuentasRegresivas(html) {
    return html
        .replace(
            /<i>Uno\.\.\.\s*dos\.\.\.\s*tres\.\.\.\s*cuatro\.\.\.\s*cinco\.<\/i>/gi,
            `<span class="cuenta-infeccion"><span class="paso-cuenta p1">Uno...</span><span class="paso-cuenta p2">dos...</span><span class="paso-cuenta p3">tres...</span><span class="paso-cuenta p4">cuatro...</span><span class="paso-cuenta p5">cinco.</span></span>`
        )
        .replace(
            /<i>Uno\.\.\.\s*dos\.\.\.\s*tres\.\.\.<\/i>/gi,
            `<span class="cuenta-infeccion"><span class="paso-cuenta p1">Uno...</span><span class="paso-cuenta p2">dos...</span><span class="paso-cuenta p3">tres...</span></span>`
        )
        .replace(
            /<i>Uno\.\.\.\s*dos\.\.\.<\/i>/gi,
            `<span class="cuenta-infeccion"><span class="paso-cuenta p1">Uno...</span><span class="paso-cuenta p2">dos...</span></span>`
        )
        .replace(
            /<i>Tres\.\.\.\s*cuatro\.\.\.<\/i>/gi,
            `<span class="cuenta-infeccion"><span class="paso-cuenta p3">Tres...</span><span class="paso-cuenta p4">cuatro...</span></span>`
        )
        .replace(
            /<i>Cinco\.<\/i>/gi,
            `<span class="cuenta-infeccion"><span class="paso-cuenta p5">Cinco.</span></span>`
        );
}

// Resalta onomatopeyas en mayúsculas (¡CLAAAANG!, ¡CRACK!, ¡BOOOOM!, etc.) como golpes tipográficos
function animarOnomatopeyas(html) {
    return html
        .replace(
            /(?:<br\s*\/?>\s*){0,2}<i>(¡[A-ZÁÉÍÓÚÑ¡!\-\s]+!)<\/i>(?:\s*<br\s*\/?>){1,2}/g,
            `<div class="golpe-texto">$1</div>`
        )
        .replace(
            /—<i>(¡[A-ZÁÉÍÓÚÑ¡!\-\s]+!)<\/i>—/g,
            `—<span class="golpe-inline">$1</span>—`
        );
}

// ============================================================================
// PANTALLAS PREVIAS Y PORTADA ANIMADA (SE INYECTAN AL ARRANCAR)
// ============================================================================
function registrarPantallasInicio() {
    if (typeof escenas === "undefined") return;

    Object.assign(escenas, {
        aviso_legal: {
            nuevaPagina: true,
            noGuardar: true,
            musica: "SILENCIO",
            autoAvanceMs: 6500,
            destinoAuto: "aviso_auriculares",
            saltearConToque: true,
            texto: `<div class="pantalla-intro">
                <div class="intro-sello">Obra de Ficción</div>
                <p class="intro-texto">
                    Todos los personajes, agrupaciones, perfiles y situaciones retratadas en esta historia existen únicamente al servicio del relato. Cualquier semejanza con personas o hechos reales es pura coincidencia.
                </p>
                <div class="intro-derechos">
                    © 2026 Facundo Caserez. Todos los derechos reservados.<br>
                    Prohibida su reproducción total o parcial sin autorización del autor.
                </div>
                <div class="intro-barra-fondo">
                    <div class="intro-barra-progreso"></div>
                </div>
                <div class="intro-saltear">Tocá la pantalla para continuar</div>
            </div>`,
            opciones: []
        },

        aviso_auriculares: {
            nuevaPagina: true,
            noGuardar: true,
            musica: "SILENCIO",
            texto: `<div class="pantalla-intro">
                <svg class="intro-icono-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
                    <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"></path>
                    <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
                </svg>
                <div class="intro-sello">Experiencia Inmersiva</div>
                <p class="intro-texto">
                    Este librojuego se disfruta mejor con <b>auriculares</b>, el sonido encendido y la vibración del celular activa.
                </p>
                <div class="intro-advertencia">
                    Contiene escenas de terror, violencia descriptiva y destellos breves en pantalla.
                </div>
            </div>`,
            opciones: [
                {
                    texto: "ENTRAR",
                    destino: "tapa",
                    accion: () => {
                        AudioMotor.desbloquearEnPrimerToque();
                    }
                }
            ]
        }
    });

    // Mejora visual de la portada conservando intacta su lógica y guardado
    if (escenas.tapa) {
        escenas.tapa.texto = `<div class="portada-envoltura">
            <span class="titulo-linea-1">YVY</span>
            <span class="titulo-linea-2">MARÃEY</span>
            <h2 class="subtitulo subtitulo-anim">¿La Tierra Sin Mal?</h2>
            <p class="autor autor-anim">Un librojuego de Facundo Caserez</p>
        </div>`;
        escenas.tapa.animarOpciones = true;
    }
}

// ============================================================================
// ÍNDICE DE CAPÍTULOS PARA TESTERS (SOLO VISIBLE SI MODO_TESTER = true)
// ============================================================================
function prepararEstadoTester(modo, etapa, rutaForzada = "") {
    reiniciarStats();
    if (typeof inicializarStatsCap2 === "function") {
        inicializarStatsCap2();
    }

    const linajes = ["Miliciano", "Fe", "Renegado", "Superviviente", "Escéptico"];
    stats.linaje = linajes[Math.floor(Math.random() * linajes.length)];

    // Protagonista y familia prearmados
    stats.prota = "m";
    stats.nom_prota = "Marcos";
    stats.nom_apellido = "Caserez";
    stats.combate = 15;
    stats.agilidad = 15;
    stats.estrategia = 15;
    stats.moral = 85;

    const esGrupo = modo === "grupo";
    if (esGrupo) {
        stats.vinculo = "familia";
        stats.pareja_gen = "f";
        stats.hijo_gen = "m";
        stats.nom_pareja = "Laura";
        stats.nom_hijo = "Tomás";
    } else {
        stats.vinculo = "soltero";
    }

    // Progreso coherente según el capítulo al que se salta
    if (etapa >= 2) {
        stats.martillo_en_mochila = true;
    }

    if (etapa >= 3) {
        stats.martillo_en_mochila = false;
        stats.martillo_en_mano = true;
        if (esGrupo) {
            stats.origen_patio = "rama2";
            stats.salida_tipo = "buffet";
            stats.ruido_salida = false;
            stats.aliados = { enzo: true, milagros: true, damian: true, sofia: true, fernando: false };
        } else {
            stats.origen_patio = "";
            stats.fernando_estado = "montoya_escondido";
            stats.aliados = { enzo: false, milagros: false, damian: false, sofia: false, fernando: false };
        }
    }

    if (etapa >= 4) {
        stats.pistola = true;
        stats.radio = true;
        if (esGrupo) {
            stats.origen_patio = "rama3";
            stats.abandono_grupo = false;
            stats.vehiculo = "fiorino";
            stats.aliados = { enzo: true, milagros: true, damian: false, sofia: true, fernando: true };
        } else {
            stats.origen_patio = "";
            stats.vehiculo = "rouser";
            stats.aliados = { enzo: false, milagros: false, damian: false, sofia: false, fernando: false };
        }
    }

    if (etapa >= 5) {
        if (esGrupo) {
            stats.vehiculo = "fiorino";
            stats.aliados = { enzo: true, milagros: true, damian: false, sofia: true, fernando: false };
            stats.milagros_llevada_jueves = false;
            stats.fernando_estado = "aeroclub_desarmado";
        } else {
            stats.vehiculo = "rouser";
            stats.arma = "llave_inglesa";
            stats.aliados = { enzo: false, milagros: false, damian: false, sofia: false, fernando: false };
            stats.milagros_llevada_jueves = null;
            stats.fernando_estado = "desconocido";
        }
    }

    if (etapa >= 6) {
        stats.agua_racionada = true;
        stats.cap2_visto_historia = true;
        stats.cap2_visto_bestiario = true;
        stats.cuaderno_entradas.lobizon = true;
        stats.cuaderno_entradas.pombero = true;
        stats.cuaderno_entradas.malavision = true;
        stats.cuaderno_entradas.tejujagua = true;
        stats.cuaderno_entradas.aoao = true;
    }

    if (etapa >= 7) {
        stats.ruta_cap2 = rutaForzada || "corralon";
        if (esGrupo) {
            stats.aliados.milagros = false;
            stats.milagros_llevada_jueves = true;
            stats.milagros_destino = "";
        }
    }

    if (etapa >= 8) {
        stats.ruta_cap2 = "corralon";
        stats.materiales_corralon = "completo";
        stats.pista_rabia_mortal = true;
        stats.cuaderno_entradas.kurupi = true;
        stats.vecinos_contacto = true;
        stats.contacto_barrio = "don_raul";
        if (!esGrupo) {
            stats.vehiculo = "peugeot504";
            stats.vehiculo_prestado_raul = true;
        }
    }
}

function renderizarIndiceTester(contenedorOpciones) {
    const btnIndice = document.createElement("button");
    btnIndice.innerText = "⚡ ÍNDICE DE CAPÍTULOS (TESTER)";
    btnIndice.className = "boton-decision";
    btnIndice.style.borderStyle = "dashed";
    btnIndice.style.opacity = "0.85";
    btnIndice.style.fontSize = "0.95rem";

    const panel = document.createElement("div");
    panel.className = "oculto";
    panel.style.maxWidth = "360px";
    panel.style.margin = "8px auto 0 auto";
    panel.style.padding = "12px";
    panel.style.background = "rgba(15, 5, 5, 0.72)";
    panel.style.border = "1px dashed #733c3c";
    panel.style.borderRadius = "6px";

    const nota = document.createElement("div");
    nota.style.fontSize = "0.85rem";
    nota.style.color = "#a36b6b";
    nota.style.fontStyle = "italic";
    nota.style.marginBottom = "10px";
    nota.innerHTML = "Prearmado: <b>Marcos Caserez</b> · Linaje al azar";
    panel.appendChild(nota);

    // Selector rápido: Familia + Grupo vs. Solitario
    const filaModo = document.createElement("div");
    filaModo.className = "cfg-grupo-botones";
    filaModo.style.marginBottom = "12px";

    const btnGrupo = document.createElement("button");
    btnGrupo.type = "button";
    btnGrupo.innerText = "Familia + Grupo";
    btnGrupo.className = "cfg-btn-tamano" + (modoPerfilTester === "grupo" ? " activo" : "");

    const btnSolo = document.createElement("button");
    btnSolo.type = "button";
    btnSolo.innerText = "Solitario";
    btnSolo.className = "cfg-btn-tamano" + (modoPerfilTester === "solitario" ? " activo" : "");

    const actualizarBotonesModo = () => {
        btnGrupo.classList.toggle("activo", modoPerfilTester === "grupo");
        btnSolo.classList.toggle("activo", modoPerfilTester === "solitario");
    };

    btnGrupo.onclick = () => { modoPerfilTester = "grupo"; actualizarBotonesModo(); };
    btnSolo.onclick = () => { modoPerfilTester = "solitario"; actualizarBotonesModo(); };

    filaModo.appendChild(btnGrupo);
    filaModo.appendChild(btnSolo);
    panel.appendChild(filaModo);

    const capitulos = [
        { titulo: "Prólogo — El Códice de Loreto", destino: "inicio", etapa: 0 },
        { titulo: "Cap. I — La Ruta Cerrada", destino: "cap1_portada", etapa: 1 },
        { titulo: "Cap. II — Aula 504", destino: "cap2_portada", etapa: 2 },
        { titulo: "Cap. III — Posadas en Llamas", destino: "cap3_portada", etapa: 3 },
        { titulo: "Cap. IV — Caja de Fósforos", destino: "cap4_portada", etapa: 4 },
        { titulo: "Cap. V — El Cuaderno", destino: "cap5_portada", etapa: 5 },
        { titulo: "Cap. VI — Deudas de Sangre", destino: "cap6_portada", etapa: 6 },
        { titulo: "Cap. VII (A) — Corralón «El Amigo»", destino: "cap7_portada", etapa: 7, ruta: "corralon" },
        { titulo: "Cap. VII (B) — ChangoMás y Farmacia", destino: "cap7_portada", etapa: 7, ruta: "mayorista" },
        { titulo: "Cap. VIII — La Siesta Blanca", destino: "cap8_portada", etapa: 8 }
    ];

    capitulos.forEach(cap => {
        if (!escenas[cap.destino]) return;
        const b = document.createElement("button");
        b.type = "button";
        b.innerText = cap.titulo;
        b.className = "boton-decision";
        b.style.fontSize = "0.9rem";
        b.style.padding = "9px 12px";
        b.style.margin = "8px auto";
        b.style.width = "100%";
        b.style.borderStyle = "dashed";
        b.onclick = () => {
            AudioMotor.detenerEfectosDeEscena();
            prepararEstadoTester(modoPerfilTester, cap.etapa, cap.ruta || "");
            cargarEscena(cap.destino);
        };
        panel.appendChild(b);
    });

    btnIndice.onclick = () => panel.classList.toggle("oculto");
    contenedorOpciones.appendChild(btnIndice);
    contenedorOpciones.appendChild(panel);
}

// ============================================================================
// CUADERNO DE CAMPO INTERACTIVO
// ============================================================================
function actualizarBotonCuaderno(idActual) {
    const btn = document.getElementById("btn-cuaderno");
    if (!btn) return;
    const c = stats.cuaderno_entradas || {};
    const tieneEntradas = Object.values(c).some(Boolean) || stats.pista_rabia_mortal || stats.pista_odio_cristiano;
    const pantallasOcultas = ["aviso_legal", "aviso_auriculares", "tapa", "presentacion"];
    const mostrar = !pantallasOcultas.includes(idActual) && tieneEntradas;
    btn.classList.toggle("oculto", !mostrar);
}

function abrirCuaderno() {
    const modal = document.getElementById("modal-cuaderno");
    const cont = document.getElementById("cuaderno-contenido");
    if (!modal || !cont) return;

    const c = stats.cuaderno_entradas || {};
    const entradas = [];

    if (c.lobizon) {
        entradas.push(`<b>El Lobizón — Mateo (Confirmado):</b> El más fuerte. Pico de furia los martes y viernes. Antes de verlo golpea un olor podrido a tumba abierta y los perros lloran bajo y se esconden. Las balas comunes apenas lo frenan; fuego o hierro marcado.`);
    }
    if (c.pombero) {
        entradas.push(`<b>El Pombero — Gael (Confirmado):</b> Dueño de la noche. Pelo duro hasta en manos y pies: camina sin hacer ruido. Nunca responder a un silbido nocturno; imita voces conocidas.`);
    }
    if (c.malavision) {
        const extraMia = stats.pista_bestias_hablan
            ? ` <i>Confirmado en el ChangoMás: conserva conciencia, habla con la voz de Mía y sabe que vivís en una casa de madera.</i>`
            : "";
        entradas.push(`<b>La Mala Visión — Mía (Confirmado):</b> Frío seco antinatural antes de aparecer y lamento largo femenino. Altísima, sin rostro bajo pelo negro. No responder ni mirarla.${extraMia}`);
    }
    if (c.tejujagua) {
        entradas.push(`<b>¿Tejú Jaguá? — Yara (Sospecha):</b> Lagarto colosal de siete cabezas y ojos de fuego, guardián de cuevas y tesoros. Posible custodia del Códice bajo San Ignacio.`);
    }
    if (c.aoao) {
        entradas.push(`<b>¿Ao Ao? (Sospecha):</b> Caza en manada devorando a quien acorralan. En las leyendas cavan bajo raíces y pilotes; solo la palmera pindó los frena.`);
    }
    if (stats.pista_rabia_mortal) {
        entradas.push(`<b>Rabia Mortal (Confirmado):</b> Los infectados comunes sufren falla orgánica masiva, vomitan sangre negra y bilis y mueren solos. Las bestias conscientes no mueren de fiebre.`);
    }
    if (c.kurupi) {
        entradas.push(`<b>El Kurupí (Confirmado en Aeroclub):</b> Cazador de bordes de monte y arroyos. Pies girados al revés: si las huellas en el barro parecen alejarse, acaba de entrar.`);
    }
    if (c.yasi) {
        const extraMili = stats.milagros_destino === "yasi_yatere"
            ? ` <i>Se llevó a Milagros hacia el monte.</i>`
            : "";
        entradas.push(`<b>El Yasí Yateré (Confirmado):</b> Ataca en la siesta blanca cuando se callan todas las chicharras. Silbido dulce de tres notas y bastón de oro; hipnotiza a chicos y personas quebradas.${extraMili}`);
    }
    if (stats.pista_odio_cristiano) {
        entradas.push(`<b>Rechazo a lo sagrado (Confirmado):</b> La Biblia de Fernando fue hecha jirones a propósito en el barro colorado. Odio consciente hacia lo bautizado.`);
    }

    cont.innerHTML = entradas.length
        ? entradas.map(e => `<div class="entrada-cuaderno">${e}</div>`).join("")
        : `<p style="font-style:italic; text-align:center;">Todavía no hay anotaciones registradas.</p>`;

    modal.classList.remove("modal-oculto");
}

// ============================================================================
// PANEL DE CONFIGURACIÓN
// ============================================================================
function sincronizarUIModalConfig() {
    const chkMus = document.getElementById("cfg-musica");
    const sldMus = document.getElementById("cfg-vol-musica");
    const chkSfx = document.getElementById("cfg-sfx");
    const sldSfx = document.getElementById("cfg-vol-sfx");
    const chkVib = document.getElementById("cfg-vibracion");

    if (chkMus) chkMus.checked = ConfigJuego.musicaActiva;
    if (sldMus) {
        sldMus.value = Math.round(ConfigJuego.volumenMusica * 100);
        sldMus.disabled = !ConfigJuego.musicaActiva;
    }
    if (chkSfx) chkSfx.checked = ConfigJuego.sfxActivo;
    if (sldSfx) {
        sldSfx.value = Math.round(ConfigJuego.volumenSfx * 100);
        sldSfx.disabled = !ConfigJuego.sfxActivo;
    }
    if (chkVib) chkVib.checked = ConfigJuego.vibracionActiva;

    document.querySelectorAll(".cfg-btn-tamano").forEach(btn => {
        btn.classList.toggle("activo", btn.dataset.tamano === ConfigJuego.tamanoTexto);
    });
}

function inicializarEventosConfig() {
    const modal = document.getElementById("modal-config");
    const btnAbrir = document.getElementById("btn-config");
    const btnCerrar = document.getElementById("btn-cerrar-config");
    const chkMus = document.getElementById("cfg-musica");
    const sldMus = document.getElementById("cfg-vol-musica");
    const chkSfx = document.getElementById("cfg-sfx");
    const sldSfx = document.getElementById("cfg-vol-sfx");
    const chkVib = document.getElementById("cfg-vibracion");
    const btnBorrar = document.getElementById("btn-borrar-save");

    if (btnAbrir && modal) {
        btnAbrir.onclick = () => {
            sincronizarUIModalConfig();
            modal.classList.remove("modal-oculto");
        };
    }

    if (btnCerrar && modal) {
        btnCerrar.onclick = () => modal.classList.add("modal-oculto");
    }

    if (chkMus) {
        chkMus.onchange = () => {
            ConfigJuego.musicaActiva = chkMus.checked;
            ConfigJuego.guardar();
            sincronizarUIModalConfig();
            AudioMotor.aplicarConfigMusica();
        };
    }

    if (sldMus) {
        sldMus.oninput = () => {
            ConfigJuego.volumenMusica = Number(sldMus.value) / 100;
            ConfigJuego.guardar();
            AudioMotor.aplicarConfigMusica();
        };
    }

    if (chkSfx) {
        chkSfx.onchange = () => {
            ConfigJuego.sfxActivo = chkSfx.checked;
            ConfigJuego.guardar();
            if (!ConfigJuego.sfxActivo) AudioMotor.detenerEfectosDeEscena();
            sincronizarUIModalConfig();
        };
    }

    if (sldSfx) {
        sldSfx.oninput = () => {
            ConfigJuego.volumenSfx = Number(sldSfx.value) / 100;
            ConfigJuego.guardar();
        };
    }

    if (chkVib) {
        chkVib.onchange = () => {
            ConfigJuego.vibracionActiva = chkVib.checked;
            ConfigJuego.guardar();
            if (ConfigJuego.vibracionActiva) vibrar(50);
        };
    }

    document.querySelectorAll(".cfg-btn-tamano").forEach(btn => {
        btn.onclick = () => {
            ConfigJuego.tamanoTexto = btn.dataset.tamano;
            ConfigJuego.guardar();
            ConfigJuego.aplicarTamanoTexto();
            sincronizarUIModalConfig();
        };
    });

    if (btnBorrar && modal) {
        btnBorrar.onclick = () => {
            const ok = confirm("¿Seguro que querés borrar la partida guardada y volver a la portada?");
            if (!ok) return;
            AudioMotor.detenerEfectosDeEscena();
            borrarPartidaGuardada();
            try { localStorage.removeItem("yvy_maraey_save_cap2_v1"); } catch (e) {}
            modal.classList.add("modal-oculto");
            cargarEscena("tapa");
        };
    }
}

// ============================================================================
// MOTOR PRINCIPAL DE ESCENAS
// ============================================================================
function cargarEscena(id, desdeGuardado = false, forzarNuevaPagina = false) {
    limpiarQTE();
    limpiarAutoAvance();
    limpiarCinematica();

    let idReal = typeof id === "function" ? id() : id;
    const escenaActual = escenas[idReal];

    if (!escenaActual) {
        console.error("Escena no encontrada:", idReal);
        return;
    }

    const esIntro = idReal === "aviso_legal" || idReal === "aviso_auriculares";
    const esPortada = esIntro || idReal === "tapa" || idReal === "presentacion";
    document.body.classList.toggle("en-intro", esIntro);
    document.body.classList.toggle("en-portada", esPortada);

    if (idReal === "tapa") {
        historialTester = [];
        AudioMotor.detenerEfectosDeEscena();
        // Vibración sutil al aparecer el título gigante MARÃEY
        golpePortadaTimeout = setTimeout(() => {
            vibrar(45);
        }, 900);
    }

    if (escenaActual.accion && !desdeGuardado) {
        escenaActual.accion();
    }

    const esPantallaMuerte = typeof escenaActual.esMuerte === "function"
        ? escenaActual.esMuerte()
        : !!escenaActual.esMuerte;

    // Música de fondo (entra ya durante la cinemática para dar clima)
    const pistaEscena = typeof escenaActual.musica === "function"
        ? escenaActual.musica()
        : escenaActual.musica;
    const pista = pistaEscena || MAPA_MUSICA_CAP1[idReal];
    if (pista) {
        AudioMotor.reproducirMusica(pista);
    }

    const renderizarContenidoEscena = () => {
        // Efectos al entrar a escena
        const efectoAutoEntrada = escenaActual.efectoEntrada || MAPA_EFECTOS_ENTRADA[idReal];
        if (esPantallaMuerte) {
            dispararEfecto("muerte");
        } else if (efectoAutoEntrada) {
            dispararEfecto(efectoAutoEntrada);
        }

        // Guarda automáticamente en escenas vivas (no guarda en intro, portada, muerte ni QTE)
        if (!esPortada && !escenaActual.noGuardar && !esPantallaMuerte && !escenaActual.temporizadorMs) {
            guardarPartida(idReal);
        }

        actualizarBotonCuaderno(idReal);

        const contenedorHistoria = document.getElementById("historia");
        const contenedorOpciones = document.getElementById("opciones");

        contenedorHistoria.onclick = null;
        contenedorOpciones.innerHTML = "";
        contenedorOpciones.classList.remove("opciones-tapa");
        if (escenaActual.animarOpciones) {
            void contenedorOpciones.offsetWidth;
            contenedorOpciones.classList.add("opciones-tapa");
        }

        let textoMostrar = typeof escenaActual.texto === "function" ? escenaActual.texto() : escenaActual.texto;
        textoMostrar = animarCuentasRegresivas(textoMostrar);
        textoMostrar = animarOnomatopeyas(textoMostrar);

        if (escenaActual.nuevaPagina || desdeGuardado || forzarNuevaPagina) {
            contenedorHistoria.innerHTML = `<div class="texto-nuevo">${textoMostrar}</div>`;
            setTimeout(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, 10);
        } else {
            const bloqueId = "bloque-" + Date.now();
            const sep = escenaActual.continuacion ? "" : `<div class="separador">✥</div>`;
            contenedorHistoria.innerHTML += `<div id="${bloqueId}">${sep}<div class="texto-nuevo">${textoMostrar}</div></div>`;

            setTimeout(() => {
                const nuevoBloque = document.getElementById(bloqueId);
                if (nuevoBloque) {
                    const barra = document.getElementById("barra-herramientas");
                    const margenSuperior = barra ? Math.max(96, barra.offsetHeight + 28) : 96;
                    const destinoY = Math.max(0, nuevoBloque.getBoundingClientRect().top + window.scrollY - margenSuperior);
                    window.scrollTo({ top: destinoY, behavior: "smooth" });
                }
            }, 60);
        }

        // Soporte de auto-avance con fade-out suave (ej. pantalla legal previa)
        if (escenaActual.autoAvanceMs && escenaActual.destinoAuto) {
            const avanzarAhora = () => {
                limpiarAutoAvance();
                const cont = document.getElementById("juego-contenedor");
                if (cont) cont.classList.add("pantalla-saliendo");
                autoAvanceFadeTimeout = setTimeout(() => {
                    cargarEscena(escenaActual.destinoAuto);
                }, 420);
            };

            autoAvanceTimeout = setTimeout(avanzarAhora, Math.max(800, escenaActual.autoAvanceMs - 420));

            if (escenaActual.saltearConToque) {
                contenedorHistoria.style.cursor = "pointer";
                contenedorHistoria.onclick = () => {
                    contenedorHistoria.style.cursor = "";
                    avanzarAhora();
                };
            }
        } else {
            contenedorHistoria.style.cursor = "";
        }

        // Si es una escena de Combate Rápido (QTE), renderiza el contador (con retardo opcional)
        if (escenaActual.temporizadorMs) {
            const duracion = escenaActual.temporizadorMs;
            const retardo = escenaActual.retardoQteMs || 0;
            const segundosIniciales = Math.ceil(duracion / 1000);

            const cajaQte = document.createElement("div");
            cajaQte.className = "qte-caja";
            cajaQte.innerHTML = `
                <div id="qte-estado" class="qte-estado">${retardo > 0 ? "PREPARATE..." : "¡REACCIONÁ!"}</div>
                <div id="qte-numero" class="qte-numero ${retardo > 0 ? "qte-pausa" : ""}">${segundosIniciales}</div>
                <div class="qte-barra-fondo"><div id="qte-barra" class="qte-barra-progreso"></div></div>
            `;
            contenedorOpciones.appendChild(cajaQte);

            const iniciarCuenta = () => {
                const numEl = document.getElementById("qte-numero");
                const estadoEl = document.getElementById("qte-estado");
                if (numEl) numEl.classList.remove("qte-pausa");
                if (estadoEl) estadoEl.innerText = "¡REACCIONÁ!";

                const inicio = Date.now();
                qteInterval = setInterval(() => {
                    const restante = Math.max(0, duracion - (Date.now() - inicio));
                    const n = document.getElementById("qte-numero");
                    const b = document.getElementById("qte-barra");
                    if (n) n.innerText = Math.max(1, Math.ceil(restante / 1000));
                    if (b) b.style.width = `${(restante / duracion) * 100}%`;
                }, 50);

                qteTimeout = setTimeout(() => {
                    limpiarQTE();
                    AudioMotor.detenerEfectosDeEscena();
                    if (escenaActual.alExpirar) {
                        cargarEscena(escenaActual.alExpirar);
                    }
                }, duracion);
            };

            if (retardo > 0) {
                qteDelayTimeout = setTimeout(iniciarCuenta, retardo);
            } else {
                iniciarCuenta();
            }
        }

        if (escenaActual.opciones) {
            let opcionesArreglo = typeof escenaActual.opciones === "function" ? escenaActual.opciones() : escenaActual.opciones;

            opcionesArreglo.forEach(opcion => {
                const boton = document.createElement("button");
                const textoBtn = typeof opcion.texto === "function" ? opcion.texto() : opcion.texto;
                const estaBloqueada = typeof opcion.bloqueada === "function" ? opcion.bloqueada() : !!opcion.bloqueada;

                if (estaBloqueada) {
                    const motivo = typeof opcion.motivoBloqueo === "function"
                        ? opcion.motivoBloqueo()
                        : (opcion.motivoBloqueo || "");
                    boton.disabled = true;
                    boton.className = "boton-decision boton-bloqueado";
                    boton.innerHTML = `<span class="candado-icono">🔒</span><span class="texto-tachado">${textoBtn}</span>${motivo ? `<span class="motivo-bloqueo">${motivo}</span>` : ""}`;
                } else {
                    boton.innerText = textoBtn;
                    boton.className = escenaActual.temporizadorMs ? "boton-decision boton-qte" : "boton-decision";

                    boton.onclick = () => {
                        limpiarQTE();
                        limpiarAutoAvance();
                        AudioMotor.desbloquearEnPrimerToque();

                        if (MODO_TESTER && !esPortada && !escenaActual.noGuardar && !escenaActual.temporizadorMs) {
                            historialTester.push({
                                escena: idReal,
                                stats: JSON.parse(JSON.stringify(stats))
                            });
                            if (historialTester.length > 40) historialTester.shift();
                        }

                        if (opcion.guardarDatos) opcion.guardarDatos();
                        if (opcion.accion) opcion.accion();

                        if (!opcion.mantenerEfectos) AudioMotor.detenerEfectosDeEscena();

                        const destinoFinal = typeof opcion.destino === "function" ? opcion.destino() : opcion.destino;
                        const escenaDestino = escenas[destinoFinal];
                        const destinoEsMuerte = escenaDestino
                            ? (typeof escenaDestino.esMuerte === "function" ? escenaDestino.esMuerte() : !!escenaDestino.esMuerte)
                            : false;

                        const efecto = opcion.efecto || detectarEfectoAutoCap1(idReal, destinoFinal);
                        if (efecto && !destinoEsMuerte) dispararEfecto(efecto);

                        cargarEscena(destinoFinal, !!opcion.desdeGuardado, esPantallaMuerte);
                    };
                }

                contenedorOpciones.appendChild(boton);
            });
        }

        // Índice de capítulos para testers en la portada
        if (MODO_TESTER && idReal === "tapa") {
            renderizarIndiceTester(contenedorOpciones);
        }

        // Botón temporal para testers (restaura escena y stats exactos del paso anterior)
        if (MODO_TESTER && historialTester.length > 0 && !esPortada && !escenaActual.noGuardar && !escenaActual.temporizadorMs) {
            const btnVolver = document.createElement("button");
            btnVolver.innerText = "← Volver atrás (Modo Tester)";
            btnVolver.className = "boton-decision";
            btnVolver.style.marginTop = "22px";
            btnVolver.style.opacity = "0.75";
            btnVolver.style.fontSize = "0.9rem";
            btnVolver.style.borderStyle = "dashed";

            btnVolver.onclick = () => {
                limpiarQTE();
                limpiarAutoAvance();
                limpiarCinematica();
                AudioMotor.detenerEfectosDeEscena();
                const anterior = historialTester.pop();
                if (anterior) {
                    stats = anterior.stats;
                    cargarEscena(anterior.escena, true);
                }
            };

            contenedorOpciones.appendChild(btnVolver);
        }
    };

    // Transición cinemática previa si la escena tiene imagen asignada y es avance normal
    const cinematicaCfg = escenaActual.cinematica || MAPA_CINEMATICAS[idReal];
    if (cinematicaCfg && !desdeGuardado && !forzarNuevaPagina && !escenaActual.temporizadorMs) {
        mostrarCinematica(cinematicaCfg, renderizarContenidoEscena);
    } else {
        renderizarContenidoEscena();
    }
}

// Arranque y eventos fijos del HUD
document.addEventListener("DOMContentLoaded", () => {
    ConfigJuego.cargar();
    ConfigJuego.aplicarTamanoTexto();
    inicializarEventosConfig();
    registrarPantallasInicio();

    const btnCuaderno = document.getElementById("btn-cuaderno");
    if (btnCuaderno) btnCuaderno.onclick = () => abrirCuaderno();

    const btnCerrarCuaderno = document.getElementById("btn-cerrar-cuaderno");
    if (btnCerrarCuaderno) {
        btnCerrarCuaderno.onclick = () => {
            const modal = document.getElementById("modal-cuaderno");
            if (modal) modal.classList.add("modal-oculto");
        };
    }

    // Arranca por las pantallas previas (Legal -> Auriculares -> Portada animada)
    cargarEscena("aviso_legal");
});