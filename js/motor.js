// @ts-nocheck

// ============================================================================
// MOTOR DE RENDERIZADO, EFECTOS HÁPTICOS/VISUALES, QTE, AUDIO Y CUADERNO
// ============================================================================

const MODO_TESTER = true; // Cambiar a false para la versión final
let historialTester = [];

// Control de temporizadores QTE activos
let qteTimeout = null;
let qteInterval = null;
let qteDelayTimeout = null;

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

// ============================================================================
// SISTEMA DE AUDIO (BLINDADO: NO TIRA ERROR SI TODAVÍA NO HAY ARCHIVOS MP3)
// ============================================================================
const AudioMotor = {
    silenciado: false,
    pistaActual: "",
    musicaObj: null,

    alternarSilencio() {
        this.silenciado = !this.silenciado;
        const btn = document.getElementById("btn-sonido");
        if (btn) btn.innerText = this.silenciado ? "🔇" : "🔊";
        if (this.musicaObj) {
            this.musicaObj.muted = this.silenciado;
        }
    },

    reproducirMusica(nombreArchivo) {
        if (!nombreArchivo || nombreArchivo === this.pistaActual) return;
        this.pistaActual = nombreArchivo;
        try {
            if (this.musicaObj) {
                this.musicaObj.pause();
                this.musicaObj = null;
            }
            const audio = new Audio(`audio/${nombreArchivo}`);
            audio.loop = true;
            audio.volume = 0.35;
            audio.muted = this.silenciado;
            audio.play().catch(() => {});
            this.musicaObj = audio;
        } catch (e) {}
    },

    reproducirEfecto(nombreArchivo) {
        if (!nombreArchivo || this.silenciado) return;
        try {
            const sfx = new Audio(`audio/${nombreArchivo}`);
            sfx.volume = 0.7;
            sfx.play().catch(() => {});
        } catch (e) {}
    }
};

// ============================================================================
// EFECTOS HÁPTICOS (VIBRACIÓN) Y VISUALES (FLASH + SACUDIDA)
// ============================================================================
function vibrar(patron) {
    try {
        if (navigator.vibrate) navigator.vibrate(patron);
    } catch (e) {}
}

function dispararFlash(claseCss) {
    const capa = document.getElementById("efecto-pantalla");
    if (!capa) return;
    capa.className = "";
    void capa.offsetWidth; // Reinicia la animación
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
            AudioMotor.reproducirEfecto("disparo_9mm.mp3");
            break;
        case "escopeta":
            dispararFlash("flash-naranja");
            sacudirPantalla();
            vibrar([180, 50, 220]);
            AudioMotor.reproducirEfecto("escopeta.mp3");
            break;
        case "golpe":
            sacudirPantalla();
            vibrar([120, 40, 180]);
            AudioMotor.reproducirEfecto("golpe_fuerte.mp3");
            break;
        case "patada":
            sacudirPantalla();
            vibrar([80, 40, 120]);
            AudioMotor.reproducirEfecto("moto_patada.mp3");
            break;
        case "fuego":
            dispararFlash("flash-naranja");
            vibrar([90, 40, 140]);
            AudioMotor.reproducirEfecto("fuego.mp3");
            break;
        case "vidrio":
            dispararFlash("flash-blanco");
            sacudirPantalla();
            vibrar([70, 30, 130, 30, 80]);
            AudioMotor.reproducirEfecto("vidrio_roto.mp3");
            break;
        case "aullido":
            vibrar([180, 70, 260]);
            AudioMotor.reproducirEfecto("aullido.mp3");
            break;
        case "muerte":
            dispararFlash("flash-rojo");
            sacudirPantalla();
            vibrar([200, 60, 250]);
            AudioMotor.reproducirEfecto("muerte_impacto.mp3");
            break;
    }
}

// Efectos automáticos para escenas clave del Capítulo I (sin modificar script.js)
function detectarEfectoAutoCap1(idOrigen, idDestino) {
    const golpes = [
        "matar_bicho_moto", "matar_empleado_llave", "combate_escalera",
        "defensa_ventiluz", "rescate_enzo", "embestir_bestia", "auditorium_victoria"
    ];
    if (golpes.includes(idDestino)) return "golpe";
    if (idDestino === "arranque_patada") return "patada";
    if (idDestino === "brecha_fuego") return "fuego";
    if (idDestino === "salida_ventanales_rioja") return "vidrio";
    if ((idDestino === "llegada_aeroclub_rapida" || idDestino === "llegada_aeroclub_grupo") && stats.pistola) {
        return "disparo";
    }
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

// ============================================================================
// CUADERNO DE CAMPO INTERACTIVO
// ============================================================================
function actualizarBotonCuaderno(idActual) {
    const btn = document.getElementById("btn-cuaderno");
    if (!btn) return;
    const c = stats.cuaderno_entradas || {};
    const tieneEntradas = Object.values(c).some(Boolean) || stats.pista_rabia_mortal || stats.pista_odio_cristiano;
    const mostrar = idActual !== "tapa" && idActual !== "presentacion" && tieneEntradas;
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
// MOTOR PRINCIPAL DE ESCENAS
// ============================================================================
function cargarEscena(id, desdeGuardado = false) {
    limpiarQTE();

    let idReal = typeof id === "function" ? id() : id;
    const escenaActual = escenas[idReal];

    if (!escenaActual) {
        console.error("Escena no encontrada:", idReal);
        return;
    }

    if (idReal === "tapa") {
        historialTester = [];
    }

    if (escenaActual.accion && !desdeGuardado) {
        escenaActual.accion();
    }

    const esPantallaMuerte = typeof escenaActual.esMuerte === "function"
        ? escenaActual.esMuerte()
        : !!escenaActual.esMuerte;

    // Efectos al entrar a escena
    if (escenaActual.musica) {
        AudioMotor.reproducirMusica(escenaActual.musica);
    }
    if (escenaActual.efectoEntrada) {
        dispararEfecto(escenaActual.efectoEntrada);
    } else if (esPantallaMuerte) {
        dispararEfecto("muerte");
    } else if (idReal === "la_transformacion") {
        dispararEfecto("aullido");
    }

    // Guarda automáticamente en escenas vivas (no guarda durante QTE para evitar quedar atrapado en un timer)
    if (idReal !== "tapa" && idReal !== "presentacion" && !esPantallaMuerte && !escenaActual.temporizadorMs) {
        guardarPartida(idReal);
    }

    actualizarBotonCuaderno(idReal);

    const contenedorHistoria = document.getElementById("historia");
    const contenedorOpciones = document.getElementById("opciones");

    contenedorOpciones.innerHTML = "";

    let textoMostrar = typeof escenaActual.texto === "function" ? escenaActual.texto() : escenaActual.texto;
    textoMostrar = animarCuentasRegresivas(textoMostrar);

    if (escenaActual.nuevaPagina || desdeGuardado) {
        contenedorHistoria.innerHTML = `<div class="texto-nuevo">${textoMostrar}</div>`;
        setTimeout(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, 10);
    } else {
        const bloqueId = "bloque-" + Date.now();
        contenedorHistoria.innerHTML += `<div id="${bloqueId}"><div class="separador">✥</div><div class="texto-nuevo">${textoMostrar}</div></div>`;

        setTimeout(() => {
            const nuevoBloque = document.getElementById(bloqueId);
            if (nuevoBloque) {
                nuevoBloque.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }, 50);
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
            boton.innerText = typeof opcion.texto === "function" ? opcion.texto() : opcion.texto;
            boton.className = escenaActual.temporizadorMs ? "boton-decision boton-qte" : "boton-decision";

            boton.onclick = () => {
                limpiarQTE();

                if (MODO_TESTER && idReal !== "tapa" && idReal !== "presentacion" && !escenaActual.temporizadorMs) {
                    historialTester.push({
                        escena: idReal,
                        stats: JSON.parse(JSON.stringify(stats))
                    });
                    if (historialTester.length > 40) historialTester.shift();
                }

                if (opcion.guardarDatos) opcion.guardarDatos();
                if (opcion.accion) opcion.accion();

                const destinoFinal = typeof opcion.destino === "function" ? opcion.destino() : opcion.destino;
                const efecto = opcion.efecto || detectarEfectoAutoCap1(idReal, destinoFinal);
                if (efecto) dispararEfecto(efecto);

                cargarEscena(destinoFinal, !!opcion.desdeGuardado);
            };

            contenedorOpciones.appendChild(boton);
        });
    }

    // Selector de Modo Tester en la portada (3 perfiles genéricos para probar ramas del Cap. II)
    if (MODO_TESTER && idReal === "tapa" && escenas.cap2_amanecer) {
        const btnSalto = document.createElement("button");
        btnSalto.innerText = "⚡ TESTER: SALTAR AL CAPÍTULO II";
        btnSalto.className = "boton-decision";
        btnSalto.style.borderStyle = "dashed";
        btnSalto.style.opacity = "0.85";
        btnSalto.style.fontSize = "0.95rem";

        const panelPerfiles = document.createElement("div");
        panelPerfiles.className = "oculto";

        const perfiles = [
            {
                titulo: "Perfil 1: Familia + Aliados (Fiorino, 9mm, Milagros en casa)",
                cargar: () => {
                    stats.prota = "m";
                    stats.nom_prota = "Marcos";
                    stats.nom_apellido = "Caserez";
                    stats.vinculo = "familia";
                    stats.pareja_gen = "f";
                    stats.hijo_gen = "m";
                    stats.nom_pareja = "Laura";
                    stats.nom_hijo = "Tomás";
                    stats.linaje = "Fe";
                    stats.vehiculo = "fiorino";
                    stats.pistola = true;
                    stats.radio = true;
                    stats.martillo_en_mano = true;
                    stats.aliados = { enzo: true, milagros: true, damian: false, sofia: true, fernando: false };
                    stats.milagros_llevada_jueves = false;
                    stats.fernando_estado = "aeroclub_desarmado";
                }
            },
            {
                titulo: "Perfil 2: Pareja sin Milagros (F-100 de día, Fernando armado)",
                cargar: () => {
                    stats.prota = "f";
                    stats.nom_prota = "Lucía";
                    stats.nom_apellido = "Caserez";
                    stats.vinculo = "pareja";
                    stats.pareja_gen = "m";
                    stats.nom_pareja = "Diego";
                    stats.linaje = "Renegado";
                    stats.vehiculo = "f100";
                    stats.llego_de_dia = true;
                    stats.pistola = false;
                    stats.radio = false;
                    stats.arma_aula = "cano";
                    stats.aliados = { enzo: false, milagros: false, damian: false, sofia: true, fernando: false };
                    stats.milagros_llevada_jueves = true;
                    stats.fernando_estado = "aeroclub_armado";
                }
            },
            {
                titulo: "Perfil 3: Solitario sin aliados (Rouser P150, 9mm, sin Fernando)",
                cargar: () => {
                    stats.prota = "m";
                    stats.nom_prota = "Julián";
                    stats.nom_apellido = "Caserez";
                    stats.vinculo = "soltero";
                    stats.linaje = "Escéptico";
                    stats.vehiculo = "rouser";
                    stats.pistola = true;
                    stats.radio = true;
                    stats.arma = "llave_inglesa";
                    stats.aliados = { enzo: false, milagros: false, damian: false, sofia: false, fernando: false };
                    stats.milagros_llevada_jueves = null;
                    stats.fernando_estado = "desconocido";
                }
            }
        ];

        perfiles.forEach(pf => {
            const b = document.createElement("button");
            b.innerText = pf.titulo;
            b.className = "boton-decision";
            b.style.fontSize = "0.9rem";
            b.style.padding = "10px 14px";
            b.style.borderStyle = "dashed";
            b.onclick = () => {
                reiniciarStats();
                pf.cargar();
                cargarEscena("cap2_amanecer");
            };
            panelPerfiles.appendChild(b);
        });

        btnSalto.onclick = () => panelPerfiles.classList.toggle("oculto");
        contenedorOpciones.appendChild(btnSalto);
        contenedorOpciones.appendChild(panelPerfiles);
    }
    
    // Botón temporal para testers (restaura escena y stats exactos del paso anterior)
    if (MODO_TESTER && historialTester.length > 0 && idReal !== "tapa" && idReal !== "presentacion" && !escenaActual.temporizadorMs) {
        const btnVolver = document.createElement("button");
        btnVolver.innerText = "← Volver atrás (Modo Tester)";
        btnVolver.className = "boton-decision";
        btnVolver.style.marginTop = "22px";
        btnVolver.style.opacity = "0.75";
        btnVolver.style.fontSize = "0.9rem";
        btnVolver.style.borderStyle = "dashed";

        btnVolver.onclick = () => {
            limpiarQTE();
            const anterior = historialTester.pop();
            if (anterior) {
                stats = anterior.stats;
                cargarEscena(anterior.escena, true);
            }
        };

        contenedorOpciones.appendChild(btnVolver);
    }
}

// Eventos fijos del HUD
document.addEventListener("DOMContentLoaded", () => {
    const btnSonido = document.getElementById("btn-sonido");
    if (btnSonido) btnSonido.onclick = () => AudioMotor.alternarSilencio();

    const btnCuaderno = document.getElementById("btn-cuaderno");
    if (btnCuaderno) btnCuaderno.onclick = () => abrirCuaderno();

    const btnCerrar = document.getElementById("btn-cerrar-cuaderno");
    if (btnCerrar) {
        btnCerrar.onclick = () => {
            const modal = document.getElementById("modal-cuaderno");
            if (modal) modal.classList.add("modal-oculto");
        };
    }

    // Iniciar el juego
    cargarEscena("tapa");
}); 