// @ts-nocheck

// ============================================================================
// YVY MARÃEY — ¿LA TIERRA SIN MAL?
// Motor y Guion Completo v2: Prólogo (Martes y Miércoles) + Capítulo I (Jueves)
// ============================================================================

// 1. Estado global y guardado automático (localStorage)
let stats = {};

const CLAVE_GUARDADO = "yvy_maraey_save_v2";

function guardarPartida(idEscena) {
    try {
        localStorage.setItem(CLAVE_GUARDADO, JSON.stringify({
            escena: idEscena,
            stats: stats
        }));
    } catch (e) {
        console.warn("No se pudo guardar la partida:", e);
    }
}

function obtenerPartidaGuardada() {
    try {
        const datos = localStorage.getItem(CLAVE_GUARDADO);
        return datos ? JSON.parse(datos) : null;
    } catch (e) {
        return null;
    }
}

function borrarPartidaGuardada() {
    try {
        localStorage.removeItem(CLAVE_GUARDADO);
    } catch (e) {}
}

function reiniciarStats() {
    stats = {
        salud: 100,
        infeccion: 0,
        moral: 80,
        suministros: 2,
        combate: 0,
        estrategia: 10,
        culpa: 0,
        agilidad: 10,
        sigilo: 10,
        asedio: 0,
        linaje: "",
        // Inventario y equipo
        martillo_en_mochila: false,
        martillo_en_mano: false,
        arma: "",            // "llave_inglesa", "destornillador"
        arma_aula: "",       // "cano", "trincheta", "extintor"
        pistola: false,
        radio: false,
        alcohol: false,
        linterna: false,
        suministros_axion: false,
        vehiculo: "",        // "rouser", "zanella", "fiorino", "f100", "pie"
        // Identidad y vínculos
        prota: "m",
        nom_prota: "",
        vinculo: "familia",
        pareja_gen: "f",
        hijo_gen: "f",
        nom_pareja: "",
        nom_hijo: "",
        // Aliados y banderas de historia
        aliados: {
            enzo: false,
            milagros: false,
            damian: false,
            sofia: false,
            fernando: false
        },
        fernando_estado: "desconocido", // "montoya_escondido", "montoya_murio", "aeroclub_armado", "aeroclub_desarmado", "desconocido"
        milagros_llevada_jueves: null,  // true (familia viva), false (quedó en Aeroclub -> tragedia Cap 2), null (no viajó)
        abandono_grupo: false,
        origen_patio: "",    // "rama2" o "rama3"
        salida_tipo: "",     // "porton", "buffet", "ventanales", "oratorio"
        ruido_salida: false,
        uso_fuego: false,
        milagros_salva_grito: false,
        temerario: 0,
        prudente: 0,
        flags: {}
    };
}

reiniciarStats();

// ============================================================================
// FUNCIONES AUXILIARES DE NARRATIVA Y LÓGICA
// ============================================================================
function p(m, f) {
    return stats.prota === "m" ? m : f;
}

function hijoTexto(m, f) {
    return stats.hijo_gen === "m" ? m : f;
}

function nombreProta() {
    return stats.nom_prota || (stats.prota === "m" ? "Facundo" : "Lucía");
}

function aplicarUnaVez(clave, fn) {
    if (!stats.flags[clave]) {
        stats.flags[clave] = true;
        fn();
    }
}

function listarAliados(incluirFernando = true, incluirDamian = true) {
    const nombres = [];
    if (stats.aliados.enzo) nombres.push("<b>Enzo</b>");
    if (stats.aliados.milagros) nombres.push("<b>Milagros</b>");
    if (stats.aliados.sofia) nombres.push("<b>Sofía</b>");
    if (incluirDamian && stats.aliados.damian) nombres.push("<b>Damián</b>");
    if (incluirFernando && stats.aliados.fernando) nombres.push("<b>Fernando</b>");

    if (nombres.length === 0) return "nadie más";
    if (nombres.length === 1) return nombres[0];
    return nombres.slice(0, -1).join(", ") + " y " + nombres[nombres.length - 1];
}

function nombreArmaEnMano() {
    if (stats.martillo_en_mano) return "el martillo casero";
    if (stats.arma === "llave_inglesa") return "la llave inglesa";
    if (stats.arma === "destornillador") return "el destornillador";
    if (stats.arma_aula === "extintor") return "el extintor de acero";
    if (stats.arma_aula === "cano") return "el caño de hierro";
    if (stats.arma_aula === "trincheta") return "la trincheta";
    return "";
}

function nombreMejorArmaEnMano() {
    if (stats.pistola) return "la pistola 9mm";
    return nombreArmaEnMano();
}

function sacarMartilloDeMochila() {
    if (stats.martillo_en_mochila) {
        stats.martillo_en_mochila = false;
        stats.martillo_en_mano = true;
    }
}

function obtenerArmaParaFernando() {
    if (stats.arma_aula === "extintor") {
        return { tiene: true, nombre: "el extintor", quitar: () => { stats.arma_aula = ""; } };
    }
    if (stats.martillo_en_mano || stats.martillo_en_mochila) {
        return {
            tiene: true,
            nombre: "el martillo casero",
            quitar: () => { stats.martillo_en_mano = false; stats.martillo_en_mochila = false; }
        };
    }
    if (stats.arma === "llave_inglesa") {
        return { tiene: true, nombre: "la llave inglesa", quitar: () => { stats.arma = ""; } };
    }
    if (stats.arma_aula === "cano") {
        return { tiene: true, nombre: "el caño de hierro", quitar: () => { stats.arma_aula = ""; } };
    }
    if (stats.arma_aula === "trincheta") {
        return { tiene: true, nombre: "la trincheta", quitar: () => { stats.arma_aula = ""; } };
    }
    if (stats.pistola) {
        return { tiene: true, nombre: "la pistola 9mm", quitar: () => { stats.pistola = false; } };
    }
    return { tiene: false, nombre: "", quitar: () => {} };
}

function cerrarDespedidaDamian() {
    if (stats.aliados.damian) {
        if (stats.uso_fuego || !stats.ruido_salida) {
            aplicarUnaVez("regalo_damian", () => { stats.suministros += 5; });
        }
        stats.aliados.damian = false;
    }
}

function destinoRutaGrupo() {
    if (stats.aliados.milagros) return "dilema_milagros_quaranta";
    if (stats.aliados.fernando) return "despedida_fernando_aeroclub";
    return "llegada_aeroclub_grupo";
}

function destinoPostQuaranta() {
    return stats.aliados.fernando ? "despedida_fernando_aeroclub" : "llegada_aeroclub_grupo";
}

function textoFamiliaPareja() {
    if (stats.vinculo === "familia") {
        return `<b>${stats.nom_pareja}</b> y tu ${hijoTexto("hijo", "hija")} <b>${stats.nom_hijo}</b>`;
    }
    return `<b>${stats.nom_pareja}</b>`;
}

// ============================================================================
// 2. BASE DE DATOS DE LA HISTORIA
// ============================================================================
const escenas = {
    // --- PORTADA Y CREACIÓN DE PERSONAJE ---
    tapa: {
        nuevaPagina: true,
        accion: () => { reiniciarStats(); },
        texto: `<h1 class='titulo-juego'>Yvy Marãey</h1>
                <h2 class='subtitulo'>¿La Tierra Sin Mal?</h2>
                <p class='autor'>Un librojuego de Facundo Caserez</p>`,
        opciones: () => {
            const botones = [];
            const partida = obtenerPartidaGuardada();

            if (partida && partida.escena && escenas[partida.escena]) {
                botones.push({
                    texto: "CONTINUAR PARTIDA",
                    destino: partida.escena,
                    desdeGuardado: true,
                    accion: () => { stats = partida.stats; }
                });
            }

            botones.push({
                texto: "NUEVA PARTIDA",
                destino: "presentacion",
                accion: () => {
                    borrarPartidaGuardada();
                    reiniciarStats();
                }
            });

            return botones;
        }
    },
    presentacion: {
        nuevaPagina: true,
        texto: `<br><br><br>
                <div style='text-align:center; font-style:italic; font-size:1.5rem;'>
                    «Los siglos entierran la sangre, pero la tierra colorada nunca olvida lo que bebió».<br><br>
                    <span style='font-size:1.2rem; color:#a36b6b;'>— Archivos de la Reducción de Loreto, 1641.</span>
                </div>`,
        opciones: [{ texto: "Comenzar", destino: "creacion_1_genero" }]
    },
    creacion_1_genero: {
        nuevaPagina: true,
        texto: `Antes de que el mundo se quiebre, tenés que definir quién sos y qué tenés que perder. Tu cuerpo, tus vínculos y tus reflejos van a pesar en cada decisión.<br><br>
        <b>¿Cómo te identificás?</b>`,
        opciones: [
            {
                texto: "Soy un hombre",
                destino: "creacion_2_vinculo",
                accion: () => {
                    stats.prota = "m";
                    stats.combate = 5;
                    stats.sigilo = 15;
                    stats.agilidad = 10;
                    stats.estrategia = 10;
                }
            },
            {
                texto: "Soy una mujer",
                destino: "creacion_2_vinculo",
                accion: () => {
                    stats.prota = "f";
                    stats.combate = 0;
                    stats.sigilo = 10;
                    stats.agilidad = 15;
                    stats.estrategia = 15;
                }
            }
        ]
    },
    creacion_2_vinculo: {
        nuevaPagina: true,
        texto: `<b>¿Quién sos cuando salís del aula?</b>`,
        opciones: [
            { texto: "Alguien de familia. Mi pareja y mi hijo/a son mi mundo entero.", destino: "creacion_3_pareja", accion: () => { stats.vinculo = "familia"; } },
            { texto: "Alguien con pareja. Compartimos la vida codo a codo.", destino: "creacion_3_pareja", accion: () => { stats.vinculo = "pareja"; } },
            {
                texto: () => stats.prota === "m"
                    ? "Alguien soltero. Vivo solo y me hago cargo únicamente de mí mismo."
                    : "Alguien soltera. Vivo sola y me hago cargo únicamente de mí misma.",
                destino: "nombres_input",
                accion: () => { stats.vinculo = "soltero"; }
            }
        ]
    },
    creacion_3_pareja: {
        nuevaPagina: true,
        texto: `<b>¿Tu pareja es...?</b>`,
        opciones: [
            { texto: "Un hombre", destino: () => stats.vinculo === "familia" ? "creacion_4_hijo" : "nombres_input", accion: () => { stats.pareja_gen = "m"; } },
            { texto: "Una mujer", destino: () => stats.vinculo === "familia" ? "creacion_4_hijo" : "nombres_input", accion: () => { stats.pareja_gen = "f"; } }
        ]
    },
    creacion_4_hijo: {
        nuevaPagina: true,
        texto: `<b>¿Tenés...?</b>`,
        opciones: [
            { texto: "Un hijo", destino: "nombres_input", accion: () => { stats.hijo_gen = "m"; } },
            { texto: "Una hija", destino: "nombres_input", accion: () => { stats.hijo_gen = "f"; } }
        ]
    },
    nombres_input: {
        nuevaPagina: true,
        texto: () => {
            let intro = stats.vinculo === "soltero"
                ? `Tu apellido es <b>Caserez</b>. Escribí tu nombre para que la historia te reconozca.<br><br>`
                : `Tu apellido es <b>Caserez</b>, y tus vínculos son el ancla que te mantiene ${p("cuerdo", "cuerda")}. Dales un nombre para que la historia los recuerde.<br><br>`;

            let html = `${intro}
                        Tu nombre (sin apellido):<br>
                        <input type='text' id='nomProta' placeholder='Tu nombre' class='input-rol'><br><br>`;

            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                let tituloPareja = stats.pareja_gen === "m" ? "esposo/novio" : "esposa/novia";
                html += `Nombre de tu ${tituloPareja}:<br>
                         <input type='text' id='nomPareja' placeholder='Nombre' class='input-rol'><br><br>`;
            }

            if (stats.vinculo === "familia") {
                let tituloHijo = hijoTexto("hijo", "hija");
                html += `Nombre de tu ${tituloHijo}:<br>
                         <input type='text' id='nomHijo' placeholder='Nombre' class='input-rol'><br><br>`;
            }
            return html;
        },
        opciones: [
            {
                texto: "Confirmar y avanzar",
                destino: "inicio",
                guardarDatos: () => {
                    let inputProta = document.getElementById("nomProta");
                    if (inputProta) {
                        stats.nom_prota = inputProta.value.trim() || (stats.prota === "m" ? "Facundo" : "Lucía");
                    }
                    let inputP = document.getElementById("nomPareja");
                    if (inputP) stats.nom_pareja = inputP.value.trim() || "tu pareja";
                    let inputH = document.getElementById("nomHijo");
                    if (inputH) stats.nom_hijo = inputH.value.trim() || (stats.hijo_gen === "m" ? "tu hijo" : "tu hija");
                }
            }
        ]
    },

    // ========================================================================
    // PRÓLOGO I: MARTES — EL CÓDICE DE LORETO
    // ========================================================================
    inicio: {
        nuevaPagina: true,
        texto: () => `<b>Martes, 15:40 hs. Barrio Aeroclub, Posadas.</b><br><br>
        El tereré ya está lavado, pero no te importa. Afuera, la siesta en Posadas es un horno húmedo que anuncia tormenta, pero vos estás ${p("hipnotizado", "hipnotizada")} por la bronca frente a la pantalla de tu celular.<br><br>
        Estás viendo un vivo de Instagram del “Colectivo Tierra Roja”, una agrupación de activistas que siempre te pareció un rejunte de resentimiento y falta de rigor histórico. Esta vez cruzaron la línea: rompieron el alambrado de una zona de excavación restringida cerca de las ruinas de San Ignacio Miní.<br><br>
        En la pantalla, iluminados por un aro de luz a batería, están los cuatro de siempre. Mateo, el porteño de Palermo con pañuelo al cuello que habla de “decolonización” con la tarjeta de crédito del padre; su novia Yara, afrodescendiente con rastas, que sostiene la cámara; Gael, con una remera de red, quejándose del barro en sus borcegos importados; y Mía, que acaba de forzar con una barreta una caja de madera podrida desenterrada del fango.<br><br>
        —¡Miren esto, chiques! —grita Mía, sacando un tomo grueso encuadernado en cuero enmohecido—. La Iglesia nos ocultó nuestras verdaderas energías ancestrales.<br><br>
        Gael le arranca el libro, que resulta ser el legendario <i>Códice de Loreto</i>, un registro censurado del siglo XVII que la academia creía perdido. Y lo empiezan a manosear como si fuera un folleto de supermercado.<br><br>
        —A ver qué dice la historia opresora... —Gael acerca el libro a la cámara de Yara y empieza a balbucear la caligrafía antigua con una pronunciación desastrosa—. “El año... de... nuestro señor...”<br><br>
        No podés tolerarlo más. Es un insulto. Pausás el video justo cuando la cámara hace un primer plano de la página. Tu <b>formación profesional</b> salta al instante. Para leer un manuscrito jesuítico del siglo XVII no podés balbucear como un nene de primaria, tenés que aplicar la clave de lectura.<br><br>
        Suspirás, frotándote la sien, y repasás mentalmente las reglas del castellano antiguo para traducir el texto antes de fulminarlos en los comentarios:<br>
        • La “f” inicial reemplaza a la “h” muda (así que <i>fervía</i> es hervía, o <i>fijo</i> es hijo).<br>
        • La “x” suena exactamente como nuestra “j” (<i>herexe</i> se lee hereje).<br>
        • Las letras “u” y “v” se intercambian caprichosamente (<i>deuorar</i> es devorar).<br>
        • Y esa vieja “ç” con cedilla se pronuncia simplemente como una “s”.<br><br>
        Con el decodificador mental activado, entrecerrás los ojos, hacés zoom en la pantalla congelada y empezás a leer la caligrafía colonial con absoluta fluidez:<br><br>
        <div style="font-style: italic; font-size: 1.45rem; color: #d4c2a5; margin: 20px 0; padding: 15px; border-left: 3px solid #733c3c; background-color: rgba(0,0,0,0.2);">
        «Año de Nro. Señor de MDCXLI. El yelo de la sylva calaua los huessos. La pluvia caía inçessante, mientra vna espessa niebla se arrastraua por la ribera del Paraná, deuorando la escassa lumbre de nuestra lámpara.<br><br>
        Allí, do las aguas bramauan furiosas e negras, el herexe Ñamandú alçaua sus braços cubiertos de çeniza. A sus pies, en tres altares de piedra, yazían los cuerpos sin vida de los séptimos fijos varones. La sangre goteaua faza el barro. Con cada gota, el río feruía, e desde la escuridad, bestias pavorosas tomauan forma. El Lobizón e sus hermanos aguardauan el rompimiento del velo para deuorar nuestra Santa Yglesia.<br><br>
        Faziase menester vn sacrifiçio de sangre christiana para sellar la brecha. Quiso la providençia que allí se hallase el valeroso...»
        </div>
        El texto está borroneado por la humedad de los siglos. Solo se lee claramente tu mismo apellido: <b>Caserez</b>. Hacés un esfuerzo para descifrar el título o el nombre de pila que lo precede en el pergamino manchado. ¿Qué lográs leer?`,
        opciones: [
            { texto: "“El Capitán Caserez”", destino: "capitan" },
            { texto: "“El Padre Caserez”", destino: "padre" },
            { texto: "“La conversa Araí Caserez”", destino: "arai" },
            { texto: "“El Mercader Caserez”", destino: "comerciante" },
            {
                texto: "Cerrar el video sin traducirlo. No vas a perder la siesta corrigiendo ignorantes.",
                destino: "esceptico",
                accion: () => { stats.linaje = "Escéptico"; stats.estrategia += 10; }
            }
        ]
    },
    capitan: {
        nuevaPagina: false,
        texto: () => `Hacés zoom en la palabra. Dice claramente <i>“el Capitán Caserez”</i>.<br><br>
        El texto antiguo continúa:<br>
        <div style="font-style: italic; font-size: 1.45rem; color: #d4c2a5; margin: 20px 0; padding: 15px; border-left: 3px solid #733c3c; background-color: rgba(0,0,0,0.2);">«...Comandante de nuestras miliçias. El Capitán, sin temor a las tenebras, desenvaynó su espada. Sabedor de que el azero non fiere a los demonios, el fidalgo se rebanó su propia mano ysquierda. Su sangre guerrera e bautizada regó las piedras, afogando el rito herexe e encadenando a las bestias a su propio linaxe.»</div>
        Soltás una risa breve. Un miliciano seco parando un rito oscuro a fuerza de pulso firme. Te sentís extrañamente ${p("identificado", "identificada")} con esa templanza fría mientras escribís la corrección en los comentarios.`,
        accion: () => { stats.linaje = "Miliciano"; stats.combate += 5; stats.moral += 10; },
        opciones: [{ texto: "Volver a darle “Play” al video", destino: "la_transformacion" }]
    },
    padre: {
        nuevaPagina: false,
        texto: () => `Hacés zoom en la palabra. Dice claramente <i>“el Padre Caserez”</i>.<br><br>
        El texto antiguo continúa:<br>
        <div style="font-style: italic; font-size: 1.45rem; color: #d4c2a5; margin: 20px 0; padding: 15px; border-left: 3px solid #733c3c; background-color: rgba(0,0,0,0.2);">«...Sacerdote de nuestra orden. Careçiendo de la fuerça de los soldados, alçó su cruçifixo de plata como faro en la niebla. Rezando en latín, el buen Padre se interpuso ante el herexe. Apretando las espinas de vn rosario fasta sangrar, dexó caer sus gotas benditas sobre el altar. Su fe afogó a los demonios en el abismo del Paraná.»</div>
        Leés el pasaje y te recorre un respeto solemne. Ese sacerdote enfrentó la oscuridad con espíritu y lucidez, no con furia. Algo en esa escena antigua te queda resonando en el pecho.`,
        accion: () => { stats.linaje = "Fe"; stats.moral += 20; },
        opciones: [{ texto: "Volver a darle “Play” al video", destino: "la_transformacion" }]
    },
    arai: {
        nuevaPagina: false,
        texto: `Hacés zoom en la palabra. Dice claramente <i>“la conversa Araí Caserez”</i>.<br><br>
        El texto antiguo continúa:<br>
        <div style="font-style: italic; font-size: 1.45rem; color: #d4c2a5; margin: 20px 0; padding: 15px; border-left: 3px solid #733c3c; background-color: rgba(0,0,0,0.2);">«...Fija del proprio herexe Ñamandú, mas abraçada a la verdadera Fe. Ágil como la pantera, saltó de entre la espesura. Tomando el cuchillo de obsidiana de su padre, se cortó las venas sin dudar. Su sangre, del mesmo linaxe chamánico pero agora christiana, corrompió el rito desde su coraçón. Las bestias tornaron al abismo, clamando vengança sobre su ánima.»</div>
        El sacrificio te eriza los brazos. Una mujer usando su propia sangre contra la sombra de su padre para salvar la selva. Sentís una opresión sorda en el pecho, como una memoria que no te pertenece pero te pesa igual.`,
        accion: () => { stats.linaje = "Renegado"; stats.salud += 10; stats.culpa += 10; stats.agilidad += 5; },
        opciones: [{ texto: "Volver a darle “Play” al video", destino: "la_transformacion" }]
    },
    comerciante: {
        nuevaPagina: false,
        texto: `Hacés zoom en la palabra. Dice claramente <i>“el Mercader Caserez”</i>.<br><br>
        El texto antiguo continúa:<br>
        <div style="font-style: italic; font-size: 1.45rem; color: #d4c2a5; margin: 20px 0; padding: 15px; border-left: 3px solid #733c3c; background-color: rgba(0,0,0,0.2);">«...Vn buhonero e contrabandista que allí se escodía. Apuntando en su quaderno las herexías, fue ferido por vna bala errante de mosquete. Cayendo al fango e doliéndose en gran manera, el cobarde derramó por acçidente su sangre sobre la piedra. Tan vil e impuro fue este sello çapuçero, que los demonios, aturdidos, fueron tragados por la tierra.»</div>
        Te reís por lo bajo. Un contrabandista anónimo, práctico y calculador, cerrando una brecha infernal por puro accidente histórico. Hay algo en esa astucia callejera que te cae extrañamente simpático.`,
        accion: () => { stats.linaje = "Superviviente"; stats.suministros += 5; stats.estrategia += 5; },
        opciones: [{ texto: "Volver a darle “Play” al video", destino: "la_transformacion" }]
    },
    esceptico: {
        nuevaPagina: false,
        texto: `Cerrás la aplicación con fastidio. Es inútil discutir con fanáticos que romantizan un pasado que ni siquiera saben leer. La historia es una ciencia, no un cuento de fantasmas. Dejás el teléfono sobre la mesa, confiando en lo tangible.`,
        opciones: [{ texto: "Dos minutos después, el celular vibra sin parar con alertas del mismo vivo...", destino: "la_transformacion" }]
    },

    // --- CORTE DEL VIVO Y NOCHE DEL MARTES ---
    la_transformacion: {
        nuevaPagina: false,
        texto: () => {
            let logicaInicio = stats.linaje === "Escéptico"
                ? `Abrís la notificación con fastidio, esperando ver a Gendarmería sacándolos esposados del predio arqueológico.`
                : `Enviás el comentario corrigiendo la burrada, le das “Play” de nuevo y esperás ver sus caras.`;

            return `${logicaInicio}<br><br>
            Pero en la pantalla, Mía y Gael terminan de palanquear una losa gris hundida en el fango. Un crujido seco, demasiado grave para venir de una piedra común, satura el micrófono del celular. No hay oro ni reliquias. Un vapor denso, color barro reseco, brota desde la grieta y los envuelve en un segundo.<br><br>
            Gael cae de rodillas soltando el tomo. Su grito agudo se quiebra en un silbido áspero mientras la espalda se le arquea de golpe. Mía intenta retroceder, pero el brazo le queda torcido en un ángulo imposible y el pelo mojado le cubre toda la cara mientras se alarga contra la oscuridad. La cámara cae al barro apuntando de costado hacia Mateo: está en cuatro patas, la mandíbula desencajada y un rugido que hace vibrar el parlante de tu teléfono.<br><br>
            La pantalla se corta a negro de golpe. <i>“Video en vivo finalizado”</i>.<br><br>
            Te quedás mirando tu propio reflejo en el vidrio apagado. La casa está en silencio; afuera ladra un perro y pasa una moto por la calle de tierra. Tu primera reacción racional te dice que tiene que ser un montaje viral, una puesta en escena con edición o inteligencia artificial para juntar seguidores. Pero el sonido de esos huesos y el terror en los ojos de Yara antes de soltar el teléfono te dejaron un frío incómodo en la nuca.`;
        },
        opciones: () => {
            let botones = [
                {
                    texto: "Llamar al 911 por las dudas y avisar que irrumpieron en la excavación de San Ignacio.",
                    destino: "reaccion_martes_llamar",
                    accion: () => { stats.estrategia += 5; stats.prudente += 1; }
                },
                {
                    texto: "Buscar en X y en los grupos de WhatsApp si alguien más grabó ese vivo antes de que lo bajen.",
                    destino: "reaccion_martes_redes",
                    accion: () => { stats.estrategia += 5; }
                }
            ];
            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                botones.push({
                    texto: `Dejar el celular a un lado e ir a hablar con ${stats.nom_pareja} para sacarte esa sensación rara de encima.`,
                    destino: "reaccion_martes_familia",
                    accion: () => { stats.moral += 10; }
                });
            }
            return botones;
        }
    },
    reaccion_martes_llamar: {
        nuevaPagina: true,
        texto: `Marcás el 911. La línea da dos tonos y te atiende una operadora con voz seca y apurada.<br><br>
        —Emergencias, ¿cuál es su denuncia?<br><br>
        Le explicás rápido lo del vivo en San Ignacio Miní. Del otro lado hay una pausa breve, se escucha murmullo de radios y voces tensas en la central.<br><br>
        —Sí, señor${p("", "a")}, ya entraron varios llamados por el mismo video —te corta con tono mecánico—. Gendarmería y la comisaría de San Ignacio ya están verificando si se trata de un montaje o un incidente con intrusos. Mantenga la línea despejada, por favor.<br><br>
        Cortan. El mundo sigue funcionando como siempre, pero el tono apurado de la operadora no te termina de tranquilizar.`,
        opciones: [{ texto: "Dejar pasar la noche del martes.", destino: "noche_martes" }]
    },
    reaccion_martes_redes: {
        nuevaPagina: true,
        texto: `Entrás a X e Instagram. La cuenta del “Colectivo Tierra Roja” ya figura como eliminada, pero varios usuarios resubieron recortes del último minuto del vivo. La mitad de los comentarios se ríe diciendo que es marketing trucho para una serie de terror misionera; la otra mitad son vecinos de San Ignacio y Gobernador Roca preguntando por qué acaban de pasar cuatro camionetas de Gendarmería y una ambulancia a toda velocidad hacia las ruinas.<br><br>
        A la noche, la lluvia empieza a golpear con fuerza el techo de chapa. Cerrás las pestañas, aunque las imágenes te siguen dando vueltas en la cabeza.`,
        opciones: [{ texto: "Tratar de dormir antes del viaje del miércoles.", destino: "noche_martes" }]
    },
    reaccion_martes_familia: {
        nuevaPagina: true,
        texto: () => {
            let reaccionPareja = stats.pareja_gen === "m"
                ? `<b>${stats.nom_pareja}</b> frunce el ceño mientras te escucha, apoyado contra el marco de la cocina. —Seguro es un armado berreta para juntar vistas, ${nombreProta()}. Pero igual está cada vez más loca la gente —dice, pasándote un brazo firme por los hombros.`
                : `<b>${stats.nom_pareja}</b> te escucha en silencio, acariciándote el brazo con una calma tibia. —Capaz fue un truco de cámara, ${nombreProta()}, pero si te dejó así dejá el teléfono un rato —murmura, apoyando la frente contra la tuya.`;

            return `Dejás el celular boca abajo sobre la mesa. Necesitás despejar la cabeza y escuchar una voz real. Le contás por encima lo que acabás de ver en el vivo de San Ignacio.<br><br>
            ${reaccionPareja}<br><br>
            Esa noche, mientras la lluvia torrencial empieza a golpear las chapas de la casa de madera, te acostás buscando anclarte en lo cotidiano. Mañana toca salir temprano para Montecarlo y la ruta con tormenta ya es bastante problema.`;
        },
        opciones: [{ texto: "Al día siguiente...", destino: "miercoles_viaje" }]
    },
    noche_martes: {
        nuevaPagina: true,
        texto: () => {
            if (stats.vinculo === "soltero") {
                return `La noche del martes cae pesada, envuelta en una lluvia furiosa que tamborilea sobre el techo de tu casa prefabricada. Te servís un vaso de agua y mirás la calle de tierra oscura por la ventana. Estás ${p("solo", "sola")}, y el silencio después de esos gritos en el parlante te deja un resto de vigilia incómoda.<br><br>
                Dormís cortado. Mañana tenés que tomarte el colectivo temprano hacia Montecarlo por un trámite laboral que no pudiste postergar.`;
            }
            return `La noche del martes cae pesada, envuelta en una lluvia furiosa que tamborilea sobre el techo de madera. Te acostás junto a <b>${stats.nom_pareja}</b> sin insistir demasiado con el video para no contagiar paranoia, pero tardás en conciliar el sueño.<br><br>
            Mañana toca hacer un viaje relámpago en colectivo hacia Montecarlo para ver a la familia y volver antes de la madrugada.`;
        },
        opciones: [{ texto: "Miércoles por la noche. Ruta Nacional 12...", destino: "miercoles_viaje" }]
    },

    // ========================================================================
    // PRÓLOGO II: MIÉRCOLES — EL DESVÍO EN EL ALCÁZAR
    // ========================================================================
    miercoles_viaje: {
        nuevaPagina: true,
        texto: () => {
            let motivo = stats.vinculo === "soltero"
                ? `El viaje relámpago en colectivo hacia Montecarlo por ese trámite académico fue un trámite gris pasado por agua.`
                : `El viaje relámpago en colectivo hacia Montecarlo por asuntos familiares fue más largo de lo previsto por el temporal.`;

            let compania = "";
            if (stats.vinculo === "familia") {
                compania = `Bajás con <b>${stats.nom_pareja}</b> y <b>${stats.nom_hijo}</b>, tapando a tu ${hijoTexto("hijo", "hija")} con una campera mientras buscan un tramo firme al costado de la banquina.`;
            } else if (stats.vinculo === "pareja") {
                compania = `Bajás junto a <b>${stats.nom_pareja}</b> buscando un poco de aire y un tramo firme al costado de la banquina.`;
            } else {
                compania = `Bajás del colectivo ${p("solo", "sola")} con la mochila al hombro y te quedás esperando al costado de la banquina.`;
            }

            return `<b>Miércoles, 21:15 hs. Ruta Nacional 12, altura El Alcázar.</b><br><br>
            ${motivo} El fenómeno de <b>El Súper Niño</b> no da tregua: llovió sin parar durante días y los arroyos de Misiones están desbordados.<br><br>
            Al llegar a la altura de <b>El Alcázar</b>, las balizas azules y rojas cortan la negrura de la ruta. El chofer clava los frenos y apaga el motor. Un oficial sube al estribo empapado: el puente está parcialmente inundado por la crecida y <b>solo dejan pasar tránsito liviano</b>. Los colectivos y camiones tienen que esperar el desvío o el trasbordo.<br><br>
            ${compania}<br><br>
            Al costado del camino casi no hay alumbrado público. Lo único que corta la noche cerrada de Misiones son los faros blancos de los autos, camiones y colectivos detenidos que Gendarmería obliga a desviar entre conos fosforescentes. El aire huele a tierra colorada saturada, a diésel quemado y a monte mojado.<br><br>
            De pronto, un silencio extraño cae entre el paso de un camión y otro. A diez metros, la pared negra de la selva parece observarlos. Con el recuerdo todavía fresco del video de ayer en San Ignacio, se te eriza la piel de los brazos. A pocos pasos, un gendarme joven con el impermeable brillante acomoda una baliza mirando nervioso hacia el monte oscuro.`;
        },
        opciones: [
            {
                texto: "Acercarte con desconfianza y preguntarle al gendarme si el corte es solo por el puente.",
                destino: "miercoles_gendarme",
                accion: () => { stats.estrategia += 5; }
            },
            {
                texto: "Observar en silencio al gendarme y las radios que llevan en el hombro antes de hablarle.",
                destino: "miercoles_gendarme",
                accion: () => { stats.sigilo += 5; stats.prudente += 1; }
            }
        ]
    },
    miercoles_gendarme: {
        nuevaPagina: true,
        texto: () => {
            let fraseCompania = stats.vinculo === "soltero"
                ? `Volvés despacio hacia el costado de la banquina, ${p("envuelto", "envuelta")} en tu propia sombra.`
                : `Volvés despacio hacia donde espera <b>${stats.nom_pareja}</b>, cuidando que no se te note la tensión en la cara.`;

            return `Te acercás despacio hasta el borde del cono reflectante. El gendarme pega un respingo mínimo antes de mirarte; tiene las pupilas dilatadas y una mano apoyada cerca de la funda de su arma reglamentaria, algo totalmente fuera de lugar para un corte por lluvia.<br><br>
            —Disculpe, oficial —le decís en voz baja—. ¿Esto es solo por la crecida del puente o pasó algo más abajo?<br><br>
            El gendarme mira hacia los costados, chequeando que su superior no esté cerca. Su radio crepita con una estática cortada que apaga rápido bajando la perilla.<br><br>
            —El puente está mal, sí, no pasa peso pesado... —murmura, dudando un segundo antes de soltarlo—. Pero mire, vuelva rápido a Posadas apenas habiliten el trasbordo y no paren en la ruta. No nos dijeron mucho a nosotros tampoco, pero desde anoche está pasando algo muy raro para el lado de San Ignacio y las colonias. Nos mandaron a cerrar accesos secundarios y no dejar que nadie se meta al monte.<br><br>
            Se gira bruscamente cuando un auto se adelanta de más y vuelve a hacer señas con la linterna.<br><br>
            ${fraseCompania} Te quedás mirando la masa oscura de los árboles al borde del asfalto. El silencio húmedo de la noche misionera, el olor denso del monte y las luces rojas rebotando en la neblina te envuelven por completo. Te consume una sensación pesada, helada, que no es exactamente miedo —todavía no viste nada con tus propios ojos—, pero tampoco sabés ponerle nombre. Solo sabés que la normalidad acaba de fisurarse.`;
        },
        opciones: [
            {
                texto: "Subir al trasbordo en silencio y empezar a prestarle atención a cada noticia desde mañana.",
                destino: "jueves_manana",
                accion: () => { stats.prudente += 1; stats.estrategia += 5; }
            },
            {
                texto: "Apretar los puños en los bolsillos: si algo está viniendo hacia Posadas, no te va a agarrar dormido.",
                destino: "jueves_manana",
                accion: () => { stats.temerario += 1; stats.combate += 5; }
            }
        ]
    },

    // ========================================================================
    // CAPÍTULO I: JUEVES — EL ESTALLIDO
    // ========================================================================
    jueves_manana: {
        nuevaPagina: true,
        texto: () => {
            let mensajePrevio = "";
            if (stats.vinculo === "familia") {
                mensajePrevio = `A las 18:10, mientras preparás tu mochila para ir a dar clases al Montoya, te entra un WhatsApp de <b>${stats.nom_pareja}</b> desde casa:<br><i>“Acaban de suspender las actividades en el club y dicen que cerraron los accesos por ruta 12. ¿Seguro tenés que ir hoy? ${stats.nom_hijo} está preguntando por qué pasan tantos helicópteros”.</i>`;
            } else if (stats.vinculo === "pareja") {
                mensajePrevio = `A las 18:10, mientras preparás tu mochila para ir a dar clases al Montoya, te entra un WhatsApp de <b>${stats.nom_pareja}</b>:<br><i>“Están pasando ambulancias sin parar por Quaranta y mi grupo del laburo es un caos de audios. ¿Seguro vas a ir al instituto hoy?”.</i>`;
            } else {
                mensajePrevio = `A las 18:10, mientras preparás tu mochila para ir a dar clases al Montoya, tu celular vibra con un audio de tu hermano desde Garupá:<br><i>“Che ${nombreProta()}, no sé qué carajo está pasando pero cerraron el acceso sur y están mandando videos re turbios de la Costanera. Si vas al centro hoy, andá con cien ojos”.</i>`;
            }

            return `<h2 style='text-align:center; font-family:Cinzel, serif; color:#c4995c;'>CAPÍTULO I<br><span style='font-size:1.2rem; color:#a36b6b;'>EL ESTALLIDO</span></h2>
            <b>Jueves. Todo el día en Posadas.</b><br><br>
            Ya de vuelta en la ciudad, el jueves entero es una olla a presión. Las redes sociales, el 4G y WhatsApp todavía funcionan, y eso convierte la paranoia en un incendio imparable. Desde las diez de la mañana, los videos borrosos filmados con celulares, las fotos de patrulleros chocados, las <i>fake news</i> y los audios llorando se mezclan en cada grupo con un comunicado oficial tibio que salió a las 14:00 hablando de un “brote aislado de un virus rábico agresivo en la zona de San Ignacio” y pidiendo “calma y normalidad”.<br><br>
            El zumbido de los helicópteros de Gendarmería y Prefectura cortando el cielo sobre el río Paraná no se detuvo en toda la siesta. Las escuelas y terciarios no recibieron resolución oficial de suspensión; nadie quiere firmar el cierre y quedar como alarmista.<br><br>
            ${mensajePrevio}<br><br>
            Mirás tu mochila abierta sobre la mesa de la cocina. Al lado está tu caja de herramientas con el viejo <b>martillo de mango de goma</b> que venías usando para los arreglos de tu casa prefabricada de madera. Lo que sentiste anoche en El Alcázar vuelve a pincharte la nuca. Antes de subirte a la Rouser P150 rumbo al centro, decidís cómo salir preparado para lo peor.`;
        },
        opciones: [
            {
                texto: "Meter el martillo casero en el fondo de la mochila. Mejor parecer paranoico que salir con las manos vacías.",
                destino: "prologo2_clase",
                accion: () => {
                    stats.martillo_en_mochila = true;
                    stats.martillo_en_mano = false;
                    stats.prudente += 1;
                }
            },
            {
                texto: "No llevar herramientas pesadas, pero cargar el celular al 100%, revisar el combustible de la moto y memorizar salidas rápidas.",
                destino: "prologo2_clase",
                accion: () => {
                    stats.estrategia += 5;
                    stats.agilidad += 5;
                    stats.prudente += 1;
                }
            },
            {
                texto: "Sacudir la cabeza y salir como un jueves normal. Las redes siempre exageran todo.",
                destino: "prologo2_clase",
                accion: () => {
                    stats.moral += 5;
                }
            }
        ]
    },
    prologo2_clase: {
        nuevaPagina: true,
        texto: () => {
            let ultimoWhatsapp = "";
            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                ultimoWhatsapp = `Sobre el escritorio docente, la pantalla de tu celular se ilumina con un WhatsApp nuevo de <b>${stats.nom_pareja}</b>: <i>“Recién pasaron tres patrulleros por Las Heras en contramano. Volvete apenas puedas, por favor”.</i>`;
            } else {
                ultimoWhatsapp = `Sobre el escritorio docente, la pantalla de tu celular se ilumina con un mensaje en el grupo vecinal de Aeroclub: <i>“Gente, cierren los portones, acaban de cortar avenida Quaranta y se escuchan tiros cerca del centro”.</i>`;
            }

            return `<b>Jueves, 19:30 hs. 5° piso, Aula 504. Instituto Superior Antonio Ruiz de Montoya, Posadas.</b><br><br>
            Es irónico estar acá dictando Sociología. Justamente estás explicando por qué la gente finge normalidad hasta el último segundo: “La maquinaria de la subsistencia diaria nos obliga a ignorar una crisis hasta que la interrupción del sistema se vuelve física, drástica y violenta”, decís frente al pizarrón.<br><br>
            Casi nadie toma apuntes. Todos actualizan WhatsApp y X en sus bancos.<br><br>
            En la primera fila, <b>Milagros</b> —una chica atenta que viaja todos los días desde Itaembé Miní— te muestra la pantalla con las manos temblorosas.<br>
            —Profe, mirá lo que mandaron recién —murmura—. Dicen que cerraron la Costanera y que hay gente atacando a los policías a mordiscones.<br><br>
            En la fila del medio, <b>Enzo</b> —un alumno grandote del interior que trabaja de albañil de día y cursa de noche, y que siempre se queda un minuto al final a charlar porque te tiene aprecio y extraña a su familia— frunce el ceño mirando hacia la puerta del pasillo. Atrás, <b>Sofía</b> —otra chica del interior, callada y metódica, que alquila una pieza chica en el centro— ya está guardando sus cuadernos en la mochila con calma tensa. Y contra la pared, <b>Damián</b> —un estudiante más grande y seco que vive para Villa Sarita— gira un <b>encendedor descartable</b> entre los dedos sin parar, con una mueca escéptica.<br>
            —Puro humo de las redes, profe —dice Damián—. En media hora nos mandan a casa por las dudas y listo.<br><br>
            ${ultimoWhatsapp}<br><br>
            Antes de que alcances a responder el mensaje, las luces del aula parpadean dos veces y mueren por completo. El zumbido de los aires acondicionados se apaga, dejando un silencio sepulcral que dura exactamente tres segundos.<br><br>
            Luego, un grito desgarrador sube desde planta baja por el hueco de la escalera, seguido del estallido brutal de un vidrio haciéndose añicos. Afuera, sobre calle Ayacucho, las alarmas de los autos se disparan en un coro enloquecedor. Pasos frenéticos, golpes secos y alaridos que no suenan humanos empiezan a trepar los pisos.<br><br>
            Ya no es un rumor de WhatsApp. Cruzó la puerta del Montoya. Y están subiendo.<br><br>
            Los treinta alumnos se quedan petrificados mirándote. Tenés segundos para decidir.`;
        },
        opciones: [
            { texto: "“¡Cierren la puerta y armen una barricada con los bancos!”", destino: "barricada_aula" },
            { texto: "“¡Dejen todo, bajamos por las escaleras antes de que suban!”", destino: "huida_grupo" },
            {
                texto: () => stats.vinculo === "soltero"
                    ? "Salir en silencio antes de que el curso entre en pánico. Treinta personas son una trampa."
                    : "Salir corriendo hacia la escalera. Tu familia te espera en esa casa de madera.",
                destino: "huir_solo"
            }
        ]
    },

    // ========================================================================
    // RAMA 1: EL ESCAPE SOLITARIO
    // ========================================================================
    huir_solo: {
        nuevaPagina: true,
        texto: () => {
            let logicaVinculo = "";
            if (stats.vinculo === "familia") {
                logicaVinculo = `La imagen de <b>${stats.nom_pareja}</b> y tu ${hijoTexto("hijo", "hija")} <b>${stats.nom_hijo}</b> en la casa de madera te golpea el pecho. Te necesitan con vida. La culpa por dejar atrás el aula te muerde el estómago, pero no frenás.`;
            } else if (stats.vinculo === "pareja") {
                logicaVinculo = `El último WhatsApp de <b>${stats.nom_pareja}</b> te quema en la memoria. La culpa por dejar atrás el aula te muerde el estómago, pero no frenás.`;
            } else {
                logicaVinculo = `Sabés cómo funciona una multitud en pánico: treinta personas gritando en una escalera son una condena segura.`;
            }

            let notaMartillo = stats.martillo_en_mochila
                ? ` Sentís el peso del martillo golpeándote la espalda adentro de la mochila cerrada, pero bajando a esta velocidad no tenés margen para abrir el cierre.`
                : "";

            return `No estás ${p("dispuesto", "dispuesta")} a morir por inercia institucional. ${logicaVinculo}<br><br>
            Te deslizás por la puerta antes de que la mayoría termine de reaccionar y bajás los cinco pisos saltando escalones, el corazón martillándote en las sienes.${notaMartillo} Tu único objetivo es llegar a la calle y arrancar tu moto.<br><br>
            Desembocás en planta baja. Las luces rojas de emergencia tiñen el pasillo principal. Corrés hacia la salida de Ayacucho, pero te frenás en seco: sin electricidad, los molinetes metálicos a la altura de la cintura quedaron bloqueados.<br><br>
            Podrías saltarlos apoyando una mano, pero si golpeás el caño o caés pesado, el ruido llamará a lo que sea que está golpeando los vidrios del blindex desde la calle. Al costado de los molinetes, en la penumbra de la garita, ves una silueta moviéndose.`;
        },
        opciones: [
            {
                texto: "Tomar impulso y saltar los molinetes rápido. No hay tiempo que perder.",
                destino: () => (stats.linaje === "Renegado" || stats.linaje === "Superviviente" || stats.agilidad >= 15 || stats.sigilo >= 15) ? "salto_exitoso" : "salto_fallido",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "Frenar, bajar la respiración y acercarte despacio a la garita en las sombras.",
                destino: "esperar_fernando",
                accion: () => { stats.prudente += 1; }
            }
        ]
    },
    salto_fallido: {
        nuevaPagina: true,
        esMuerte: true,
        texto: `Calculás mal el envión. Al apoyar la palma sobre el caño del molinete, el sudor te hace patinar y tu pie golpea de lleno el metal con un estruendo hueco que retumba por todo el hall.<br><br>
        Caés pesado del otro lado. Antes de que puedas incorporarte, el blindex de la entrada estalla en una lluvia de vidrio.<br><br>
        Una figura encorvada, con la boca espumante y los ojos amarillos, cruza el umbral en cuatro patas a una velocidad imposible. No llegás ni a cubrirte el cuello.`,
        opciones: [{ texto: "“Si tan solo pudieras volver unos segundos atrás...”", destino: "huir_solo" }]
    },
    salto_exitoso: {
        nuevaPagina: true,
        texto: `Apoyás una mano firme en el caño y pasás las piernas por encima del molinete con una limpieza casi silenciosa. Caés en puntas de pie amortiguando el peso con las rodillas.<br><br>
        Te deslizás hasta la hoja lateral destrabada y salís a la noche húmeda de calle Ayacucho fundiéndote contra la pared.`,
        accion: () => {
            stats.fernando_estado = "desconocido";
            aplicarUnaVez("salto_exitoso", () => { stats.agilidad += 5; });
        },
        opciones: [{ texto: "Asomarte a la calle Ayacucho.", destino: "calle_ayacucho" }]
    },
    esperar_fernando: {
        nuevaPagina: true,
        texto: () => {
            let logicaFernando = "";
            if (stats.linaje === "Fe" || stats.linaje === "Miliciano") {
                logicaFernando = `Lo agarrás firme del hombro. “Y a vos también, Fernando. Metete en el cuarto de limpieza y trabá la puerta, ¡ahora!”, le ordenás con una calma que lo saca del estupor. Fernando asiente rápido y logra escabullirse hacia el fondo justo a tiempo.`;
            } else {
                logicaFernando = `Lo mirás con un nudo en la garganta. “Escondete, Fernando”, le susurrás al pasar. Pero el recepcionista se queda congelado mirando el blindex. Apenas pisás la vereda, escuchás el vidrio reventar detrás tuyo y un grito breve que se apaga de golpe.`;
            }

            return `Frenás y regulás el aire.<br><br>
            —«Caerán a tu lado mil, y diez mil a tu diestra; mas a ti no llegará» —susurra una voz temblorosa desde la garita.<br><br>
            Es <b>Fernando</b>, el histórico recepcionista del Montoya, agazapado con su Biblia gastada contra el pecho. Con un gesto lento destraba la puertecita manual al lado de los molinetes para que pases sin hacer ruido.<br><br>
            —Que Dios te guarde, profe. Andá pegado a la pared —musita.<br><br>
            ${logicaFernando}`;
        },
        accion: () => {
            aplicarUnaVez("esperar_fernando", () => {
                if (stats.linaje === "Fe" || stats.linaje === "Miliciano") {
                    stats.moral += 10;
                    stats.fernando_estado = "montoya_escondido";
                } else {
                    stats.culpa += 15;
                    stats.fernando_estado = "montoya_murio";
                }
            });
        },
        opciones: [{ texto: "Salir a la calle Ayacucho.", destino: "calle_ayacucho" }]
    },
    calle_ayacucho: {
        nuevaPagina: true,
        texto: () => {
            let notaMochila = stats.martillo_en_mochila
                ? `<br><br>Antes de dar un paso más, te acordás del <b>martillo</b> guardado en el fondo de tu mochila: si algo se te viene encima de golpe, no vas a tener tiempo de abrir el cierre.`
                : "";

            return `Salís a la vereda de <b>calle Ayacucho</b>. El aire huele a goma quemada, lluvia vieja y sangre metálica. Frente al instituto, un inspector de tránsito yace destrozado sobre el cordón. Encima de él, una criatura demacrada y rabiosa le desgarra el cuello; su espalda se curva en una joroba antinatural y sus dedos se alargan como garras negras, un reflejo grotesco de las viejas leyendas del monte.<br><br>
            Estás en la puerta del Montoya. A tu izquierda corre calle Córdoba. A tu derecha, <b>calle La Rioja</b>, donde a pocos metros está estacionada tu <b>Rouser P150</b> en el cajón del SEM. Y justo enfrente, cruzando Ayacucho, se abre la boca oscura de la <b>Galería Vía del Sol</b>: sabés que atravesándola salís directo a San Lorenzo y La Rioja, justo en la <b>Axion</b>, donde podrías encontrar refugio, combustible o alguna herramienta pesada.${notaMochila}<br><br>
            La criatura del cordón sigue concentrada en el cuerpo.`;
        },
        opciones: () => {
            let botones = [];
            if (stats.martillo_en_mochila && !stats.martillo_en_mano) {
                botones.push({
                    texto: "Abrir despacio la mochila en las sombras, sacar el martillo y empuñarlo antes de moverte hacia tu moto (La Rioja).",
                    destino: "sigilo_motos",
                    accion: () => { sacarMartilloDeMochila(); stats.prudente += 1; }
                });
            }
            botones.push({
                texto: "Bordear la pared hacia la derecha (La Rioja) en sigilo para llegar directo a tu moto.",
                destino: "sigilo_motos"
            });
            botones.push({
                texto: "Cruzar Ayacucho y meterte en la Galería Vía del Sol rumbo a la Axion.",
                destino: "galeria_via_del_sol",
                accion: () => { if (stats.martillo_en_mochila) sacarMartilloDeMochila(); }
            });
            botones.push({
                texto: "Correr a toda velocidad directo hacia la esquina de la plaza sin frenar.",
                destino: "muerte_plaza"
            });
            return botones;
        }
    },
    muerte_plaza: {
        nuevaPagina: true,
        esMuerte: true,
        texto: () => `Salís corriendo de tu cobertura hacia la esquina, ${p("convencido", "convencida")} de que la velocidad te va a sacar de ahí.<br><br>
        Al pisar el asfalto, un Toyota Etios gris manejado en puro pánico sube a la vereda en contramano para esquivar un auto atravesado y te golpea de lleno. Caés sobre el cordón con las piernas quebradas. Lo último que ves es una sombra bajita, jorobada y babeante saltar desde el cantero de la plaza directo sobre tu pecho.`,
        opciones: [{ texto: "“Si tan solo pudieras mantener la cabeza fría y volver unos segundos atrás...”", destino: "calle_ayacucho" }]
    },

    // --- SUB-RAMA 1A: GALERÍA VÍA DEL SOL Y AXION ---
    galeria_via_del_sol: {
        nuevaPagina: true,
        texto: `Cruzar la calle abierta es un riesgo, pero la galería techada te tienta como atajo hacia la Axion. Te metés en la penumbra de la <b>Galería Vía del Sol</b>; todos los locales tienen las persianas bajas y el piso cruje con vidrios rotos.<br><br>
        A diez metros, el plan se cierra de golpe. Escuchás vidrios estallando atrás, hacia Ayacucho, y frente a vos, desde San Lorenzo, tres siluetas encorvadas entran corriendo por el pasillo angosto.<br><br>
        Tenés segundos antes de que te ubiquen en la oscuridad.`,
        opciones: [
            { texto: "Zambullirte en un hueco ciego contra las persianas y contener la respiración.", destino: "galeria_esconderse" },
            { texto: "Agarrar un cesto de basura metálico y salir al choque directo.", destino: "galeria_pelear" },
            { texto: "Patear una vidriera astillada e intentar trepar hacia el techo del local.", destino: "galeria_huir_local" }
        ]
    },
    galeria_pelear: {
        nuevaPagina: true,
        esMuerte: true,
        texto: `Levantás el cesto de acero inoxidable y salís al cruce. Le partís la mandíbula al primero con un golpe seco, pero no son personas comunes: el segundo te salta desde la pared al hombro y el tercero te barre las piernas. Te destrozan en la oscuridad.`,
        opciones: [{ texto: "“Si tan solo hubieras evitado el choque frontal y pudieras volver atrás...”", destino: "galeria_via_del_sol" }]
    },
    galeria_huir_local: {
        nuevaPagina: true,
        esMuerte: true,
        texto: `Pateás la vidriera astillada del local a tu izquierda. El estruendo atrae a las tres criaturas en el acto. Intentás trepar por las estanterías hacia el hueco del cielo raso, pero las placas ceden y caés entre maniquíes sin salida.`,
        opciones: [{ texto: "“Hacer ruido fue tu sentencia. Si tan solo pudieras volver atrás...”", destino: "galeria_via_del_sol" }]
    },
    galeria_esconderse: {
        nuevaPagina: true,
        texto: () => `Te pegás contra una persiana en la oscuridad absoluta. De golpe, una mano firme te agarra del cuello de la camisa desde un local entreabierto y te mete adentro en silencio. Es el <b>viejo relojero</b> de la galería; trabaja hace treinta años enfrente del Montoya, te cruza todas las tardes y más de una vez le llevaste tu reloj a cambiar la pila. Te hace seña de silencio mientras la jauría pasa de largo corriendo hacia Ayacucho.<br><br>
        —Quedate ${p("quieto", "quieta")}, profe... no respires —susurra con el pecho agitado.`,
        opciones: [{ texto: "Agradecerle en voz baja y ver cómo salir hacia la Axion.", destino: "buscar_arma_galeria" }]
    },
    buscar_arma_galeria: {
        nuevaPagina: true,
        texto: () => {
            let notaFuerza = stats.prota === "f"
                ? `Sobre la mesa hay una llave inglesa pesada —demasiado maciza para maniobrar rápido en un espacio chico, aunque letal si acertás— y un destornillador Phillips largo, liviano y preciso.`
                : `Sobre la mesa hay dos opciones claras: una llave inglesa pesada de acero macizo o un destornillador Phillips largo y liviano.`;

            return `—Gracias —lográs susurrar recuperando el aire.<br><br>
            El relojero te hace señas detrás de las vitrinas llenas de relojes Casio hasta la pared trasera del local, donde el durlock está flojo y una chapa vieja clausurada da al otro lado.<br><br>
            —Atrás está el depósito de la Axion, en San Lorenzo y La Rioja —murmura abriendo su caja de herramientas—. Abrimos la chapa haciendo palanca, pero ahí afuera no podés andar ${p("regalado", "regalada")}. Elegí una; yo me quedo con la otra.<br><br>
            ${notaFuerza}`;
        },
        opciones: [
            {
                texto: "Elegir la llave inglesa de acero macizo.",
                destino: "refugio_axion",
                accion: () => {
                    aplicarUnaVez("arma_galeria", () => { stats.combate += 15; stats.agilidad -= 5; });
                    stats.arma = "llave_inglesa";
                }
            },
            {
                texto: "Elegir el destornillador Phillips largo.",
                destino: "refugio_axion",
                accion: () => {
                    aplicarUnaVez("arma_galeria", () => { stats.agilidad += 15; });
                    stats.arma = "destornillador";
                }
            }
        ]
    },
    refugio_axion: {
        nuevaPagina: true,
        texto: () => {
            let apertura = stats.prota === "f"
                ? `Con paciencia y buena palanca en la junta del durlock, logran descalzar la chapa oxidada entre los dos sin hacer casi ruido.`
                : `Con dos golpes precisos y palanca sobre el candado viejo, logran vencer la chapa y el durlock.`;

            let logicaAxion = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `No podés quedarte acá. ${textoFamiliaPareja()} están en esa casa de madera, totalmente expuestos.`
                : `Tu casa prefabricada en Aeroclub es tu único refugio real, pero sin ese muro perimetral es una trampa.`;

            return `${apertura} El relojero pasa primero y vos lo seguís, cayendo al pasillo trasero del minimercado <b>Spot! de la Axion</b>.<br><br>
            El lugar parece abandonado: las persianas metálicas sobre La Rioja están abolladas hasta la mitad y los vidrios estallaron cuando la primera oleada entró a saquear y siguió de largo. Terminan de bajar las persianas y las traban con exhibidores pesados de aceite.<br><br>
            Tomás agua de una botella tirada en el piso. Tu mente viaja directo a tu terreno en el <b>barrio Aeroclub</b>: una casa prefabricada de madera sin el muro perimetral de 2 metros de alto por 30 de frente y 35 de fondo que nunca llegaste a pagar. Ahora el dinero dejó de existir; mañana conseguir ladrillos y cemento va a ser cuestión de vida o muerte. ${logicaAxion}<br><br>
            El relojero se deja caer sentado contra la caja registradora.<br>
            —Afuera es un matadero, ${p("pibe", "piba")}. Conviene esperar a que aclare; con sol capaz se guardan —murmura.<br><br>
            Mirás hacia la puerta entreabierta del depósito oscuro y hacia la salida lateral que da a los surtidores.`;
        },
        opciones: [
            {
                texto: "“No puedo esperar”. Salir ahora mismo por la puerta lateral rumbo a Aeroclub.",
                destino: "axion_salir_noche",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "“Tenés razón”. Atrincherarse detrás del mostrador y esperar la primera luz del viernes.",
                destino: "axion_esperar_dia",
                accion: () => { stats.prudente += 1; }
            },
            {
                texto: "Entrar despacio al depósito a oscuras para revisar si hay botiquín, combustible o llaves.",
                destino: "axion_explorar_deposito"
            }
        ]
    },
    axion_explorar_deposito: {
        nuevaPagina: true,
        texto: () => `Avanzás hacia el depósito sin prender la linterna del celular para no delatarte. Huele a aceite, humedad y sangre fresca. Tus suelas pisan un charco espeso.<br><br>
        Un gruñido burbujeante resuena a un metro. Un empleado de la Axion, con el uniforme desgarrado, los ojos encendidos y la mandíbula desencajada en un gesto casi animal, se lanza sobre vos desde atrás de los cajones.`,
        opciones: () => {
            let botones = [];
            if (stats.arma === "destornillador") {
                botones.push({ texto: "Esquivar la embestida y clavarle el destornillador en la base del cráneo.", destino: "matar_empleado_destornillador" });
            }
            if (stats.arma === "llave_inglesa") {
                botones.push({ texto: "Descargar la llave inglesa con toda tu fuerza contra su sien.", destino: "matar_empleado_llave" });
            }
            if (stats.martillo_en_mano) {
                botones.push({ texto: "Frenarlo en seco descargando el martillo casero sobre su cráneo.", destino: "matar_empleado_llave" });
            }
            if (botones.length === 0) {
                botones.push({ texto: "Intentar frenarlo a manos limpias en la oscuridad.", destino: "muerte_empleado" });
            }
            return botones;
        }
    },
    muerte_empleado: {
        nuevaPagina: true,
        esMuerte: true,
        texto: `Sin un arma firme en la mano, la fuerza rabiosa del atacante te supera en un segundo. Te aplasta contra las estanterías de aceite y te clava los dientes en el cuello.`,
        opciones: [{ texto: "“Si tan solo hubieras elegido mejor tu herramienta y pudieras volver atrás...”", destino: "buscar_arma_galeria" }]
    },
    matar_empleado_destornillador: {
        nuevaPagina: true,
        texto: `Te corrés hacia un costado con reflejos limpios. El empleado choca contra el estante metálico y, antes de que gire, le hundís el destornillador largo en la nuca. Cae seco, casi sin ruido.<br><br>
        Revisás rápido a tientas: rescatás un <b>botiquín intacto</b>, un <b>bidón de nafta de 20 litros</b> y, colgadas de un gancho, las llaves de una <b>Zanella 110 de delivery</b> estacionada en el patio trasero.`,
        accion: () => {
            aplicarUnaVez("deposito_destornillador", () => {
                stats.agilidad += 10;
                stats.estrategia += 5;
                stats.suministros += 10;
                stats.suministros_axion = true;
                stats.vehiculo = "zanella";
            });
        },
        opciones: [
            { texto: "Volver con el relojero y salir ahora mismo en la Zanella hacia Aeroclub.", destino: "axion_salir_noche" },
            { texto: "Guardar todo, volver con el relojero y esperar al amanecer.", destino: "axion_esperar_dia" }
        ]
    },
    matar_empleado_llave: {
        nuevaPagina: true,
        texto: () => {
            let herramienta = stats.arma === "llave_inglesa" ? "la llave inglesa" : "el martillo";
            return `No hay espacio para retroceder. Plantás los pies y descargás ${herramienta} de lleno sobre su cráneo. El cuerpo sale despedido contra una estantería metálica que se desploma con un estruendo infernal.<br><br>
            Juntás frenéticamente un <b>botiquín</b>, un <b>bidón de nafta</b> y las llaves de una <b>Zanella 110 de delivery</b> estacionada atrás.<br><br>
            Enseguida, las persianas de la calle empiezan a vibrar con golpes furiosos: el ruido trajo a la jauría de afuera. Ya no podés quedarte.`;
        },
        accion: () => {
            aplicarUnaVez("deposito_llave", () => {
                stats.combate += 10;
                stats.suministros += 10;
                stats.suministros_axion = true;
                stats.vehiculo = "zanella";
            });
        },
        opciones: [{ texto: "Correr atrás, subir a la Zanella y rajar hacia el sur.", destino: "escape_moto_zanella" }]
    },
    escape_moto_zanella: {
        nuevaPagina: true,
        texto: () => `Subís a la 110 de delivery. Arranca al primer toque. Acelerás por los callejones dejando atrás el estruendo de las persianas del Spot! cediendo, cruzás Avenida Corrientes y buscás las calles internas rumbo a <b>la Avenida Las Heras</b>.`,
        opciones: [{ texto: "Seguir rumbo a la Avenida Las Heras.", destino: "encuentro_patrulla_axion" }]
    },
    axion_salir_noche: {
        nuevaPagina: true,
        texto: () => {
            if (stats.vehiculo === "zanella") {
                return `Te despedís del relojero, que niega con la cabeza, y salís atrás en la Zanella 110 de delivery. Cruzás Corrientes por callejones oscuros buscando caer sobre <b>la Avenida Las Heras</b>.`;
            }
            return `No aguantás estar ${p("encerrado", "encerrada")}. Te despedís del relojero y salís a pie por la puerta lateral. Avanzás pegado a los tapiales durante cuadras interminables, cruzando Avenida Corrientes en cuclillas hasta acercarte a <b>la Avenida Las Heras</b>.`;
        },
        accion: () => {
            aplicarUnaVez("axion_salir_noche", () => {
                stats.estrategia += 10;
                if (stats.vehiculo !== "zanella") stats.vehiculo = "pie";
            });
        },
        opciones: [{ texto: "Avanzar hacia la Avenida Las Heras.", destino: "encuentro_patrulla_axion" }]
    },
    axion_esperar_dia: {
        nuevaPagina: true,
        texto: () => {
            let logicaNoche = "";
            if (stats.vinculo === "familia") {
                logicaNoche = `${p("Sentado", "Sentada")} en el piso, la ansiedad te quema por dentro pensando en ${textoFamiliaPareja()} en esa casa de madera. A las tres de la madrugada, tus últimos WhatsApp dejan de enviarse: las redes acaban de caer.`;
            } else if (stats.vinculo === "pareja") {
                logicaNoche = `${p("Sentado", "Sentada")} en el piso, la ansiedad te quema pensando en <b>${stats.nom_pareja}</b>. En la madrugada, la señal del celular muere por completo.`;
            } else {
                logicaNoche = `Dormitás por turnos con el relojero para recuperar aire. Para la madrugada, la barra de señal del celular desaparece del todo.`;
            }

            return `La madrugada del viernes se estira como una condena. Afuera, los gritos y sirenas se apagan de a poco hasta dejar un silencio fúnebre.<br><br>
            ${logicaNoche}<br><br>
            A las 6:00 AM, la claridad húmeda del amanecer se filtra por las abolladuras de las persianas. El relojero te entrega las llaves de su vieja <b>Ford F-100</b> estacionada atrás. “Llevátela, profe. Yo me quedo acá arriba”. Arrancás el motor V8 y encarás por las calles internas rumbo a <b>la Avenida Las Heras</b>.`;
        },
        accion: () => {
            aplicarUnaVez("axion_esperar_dia", () => {
                stats.vehiculo = "f100";
                if (stats.vinculo !== "soltero") stats.culpa += 15;
                else stats.salud = 100;
            });
        },
        opciones: [{ texto: "Encarar hacia la Avenida Las Heras.", destino: "encuentro_patrulla_axion" }]
    },
    encuentro_patrulla_axion: {
        nuevaPagina: true,
        texto: () => {
            let modo = stats.vehiculo === "pie"
                ? `Al doblar una esquina a dos cuadras de <b>la Avenida Las Heras</b>, te frenás en seco.`
                : `A dos cuadras de <b>la Avenida Las Heras</b>, tus faros iluminan una escena brutal atravesada en la bocacalle.`;

            return `${modo} Una patrulla Hilux de la Policía de Misiones está incrustada contra un tapial con la puerta arrancada. A unos metros yace un oficial sin vida; su radio todavía escupe estática suelta y en su funda descansa su <b>pistola reglamentaria 9mm</b>.<br><br>
            Pero entre las ramas bajas del lapacho que cuelga sobre la camioneta escuchás un crujido seco. Algo pesado y peludo está agazapado allá arriba, observando el movimiento.<br><br>
            Un arma de fuego y la frecuencia policial pueden marcar la diferencia en Aeroclub, pero frenar acá te deja expuesto.`;
        },
        opciones: [
            {
                texto: "Acercarte rápido, agarrar la pistola 9mm y la radio policial, y salir de ahí antes de que salte.",
                destino: "saquear_policia_axion",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "Rodea la patrulla sin detenerte. No vale la pena regalar el cuello acá.",
                destino: "ruta_aeroclub",
                accion: () => { stats.prudente += 1; }
            }
        ]
    },
    saquear_policia_axion: {
        nuevaPagina: true,
        accion: () => {
            aplicarUnaVez("saquear_policia_axion", () => {
                stats.pistola = true;
                stats.radio = true;
                stats.combate += 10;
                stats.asedio += 10;
            });
        },
        texto: () => {
            let salida = stats.vehiculo === "pie"
                ? `Apenas agarrás el arma, una masa negra y erizada se desploma desde las ramas sobre el capó de la Hilux. Aprovechás el segundo en que resbala sobre la chapa para meterte en un pasillo oscuro y perderte hacia Las Heras.`
                : `Apenas agarrás el arma, una masa negra y erizada se desploma desde el árbol hundiendo el capó de la Hilux. Saltás de vuelta a tu vehículo y acelerás a fondo antes de que clave sus ojos en vos.`;

            return `Contenés la náusea del olor a pólvora y sangre, desenganchás la radio y tirás de la <b>pistola 9mm</b>. Por el parlante se cuela una voz quebrada: <i>«...apunten a la cabeza, al cuerpo no los frena nada...»</i>. Bajás el volumen al mínimo.<br><br>
            ${salida}`;
        },
        opciones: [{ texto: "Retomar el camino hacia el barrio Aeroclub.", destino: "ruta_aeroclub" }]
    },

    // --- SUB-RAMA 1B: ESCAPE EN MOTO (ROUSER P150) ---
    sigilo_motos: {
        nuevaPagina: true,
        texto: () => {
            let lecturaMitos = (stats.linaje === "Fe" || stats.linaje === "Renegado")
                ? `Tu sangre reconoce ese horror antes que tu razón: no son los demonios originales de 1641, sino gente común cuya rabia está siendo moldeada por la maldición liberada en el sello. El muchacho se achica con la joroba y la furia del <b>Pombero</b>; a metros, otro corre en cuatro patas con la mandíbula estirada como un <b>Lobizón</b>.`
                : `Se te hiela la espalda al verlo: no es una rabia común. Mientras el oficinista convulsiona, su espalda se encoge en una joroba deforme igual a los relatos del <b>Pombero</b>, y detrás suyo otra figura corre en cuatro patas con el hocico partido y pelaje erizado como un <b>Lobizón</b>. Las pesadillas del folclore misionero están tomando carne en el medio de la plaza.`;

            return `Te movés ${p("agachado", "agachada")} doblando por <b>calle La Rioja</b>. Tu Rouser P150 está intacta en el cajón del SEM. Pero al mirar hacia enfrente, la <b>Plaza San Martín</b> es un matadero iluminado por balizas y autos chocados.<br><br>
            Te subís despacio a la moto y ponés la llave. Durante diez segundos quedás ${p("clavado", "clavada")} mirando la escena junto al mástil. Un oficinista recibe un zarpazo limpio en el hombro. Contás sin querer.<br>
            <i>Uno... dos... tres... cuatro... cinco.</i><br>
            Al quinto segundo cae de rodillas, sus huesos crujen de forma espantosa y se levanta transfigurado. ${lecturaMitos}<br><br>
            A metros, un grupo de cuatro criaturas tumba a un policía y, en vez de soltarlo, lo devora. La regla es clara: <i>si te rasguñan, mutás en cinco segundos; si te acorralan, sos comida.</i><br><br>
            Un rugido seco te avisa que la criatura de Ayacucho dobló la esquina y te vio. El encendido eléctrico viene fallando y mete chispazo ruidoso; la patada es silenciosa, pero exige técnica y firmeza a la primera.`;
        },
        accion: () => {
            stats.vehiculo = "rouser";
            aplicarUnaVez("conocimiento_oculto", () => {
                if (stats.linaje === "Fe" || stats.linaje === "Renegado") stats.estrategia += 10;
            });
        },
        opciones: [
            { texto: "Desplegar la patada de arranque y darle de un golpe seco.", destino: "arranque_patada" },
            { texto: "Apretar el embrague y darle al encendido eléctrico.", destino: "arranque_electrico" }
        ]
    },
    arranque_patada: {
        nuevaPagina: true,
        texto: () => {
            let exito = (stats.linaje === "Miliciano" || stats.linaje === "Renegado" || stats.prota === "m");
            if (exito) {
                return `Desplegás el pedal de arranque, acomodás tu peso y bajás la pierna derecha en un golpe firme y limpio. La compresión cede a la primera y el motor ruge con un sonido ronco. Metés primera y soltás el embrague justo cuando la criatura se lanza sobre la esquina.`;
            }
            return `Desplegás el pedal y bajás con todo tu peso, pero el ángulo te juega en contra: el motor tose, se ahoga y el chasquido metálico te delata. La criatura de Ayacucho ya corre a cuatro patas directo hacia tu moto.`;
        },
        opciones: [
            {
                texto: () => (stats.linaje === "Miliciano" || stats.linaje === "Renegado" || stats.prota === "m") ? "Acelerar a fondo por La Rioja." : "Prepararte para el impacto.",
                destino: () => (stats.linaje === "Miliciano" || stats.linaje === "Renegado" || stats.prota === "m") ? "escape_moto" : "combate_moto"
            }
        ]
    },
    arranque_electrico: {
        nuevaPagina: true,
        texto: () => {
            let exito = (stats.linaje === "Fe" || stats.linaje === "Superviviente" || stats.linaje === "Escéptico" || stats.prota === "f");
            if (exito) {
                return `Apretás el embrague a fondo y presionás el botón eléctrico. El burro chirría medio segundo, pero la chispa prende de golpe. Acelerás quemando cubierta sobre la vereda justo cuando las garras raspan el caño de escape.`;
            }
            return `Apretás el embrague y le das al botón, pero el burro hace un <i>clack-clack</i> seco que atrae al instante a la criatura desde Ayacucho. Viene disparada hacia vos.`;
        },
        opciones: [
            {
                texto: () => (stats.linaje === "Fe" || stats.linaje === "Superviviente" || stats.linaje === "Escéptico" || stats.prota === "f") ? "Acelerar a fondo por La Rioja." : "Prepararte para el impacto.",
                destino: () => (stats.linaje === "Fe" || stats.linaje === "Superviviente" || stats.linaje === "Escéptico" || stats.prota === "f") ? "escape_moto" : "combate_moto"
            }
        ]
    },
    combate_moto: {
        nuevaPagina: true,
        texto: () => {
            let notaMochila = (stats.martillo_en_mochila && !stats.martillo_en_mano)
                ? ` El martillo sigue adentro de tu mochila cerrada; en el suelo no tenés ni medio segundo para abrir el cierre.`
                : "";

            return `El motor no prendió a tiempo. De dos saltos, la bestia choca contra el faro delantero y te tira la Rouser encima.<br><br>
            Caés de espaldas contra el asfalto. Las garras te rasgan la ropa y la mandíbula babeante busca tu garganta.${notaMochila}`;
        },
        opciones: () => {
            let botones = [];
            let armaMano = nombreArmaEnMano();
            if (armaMano) {
                botones.push({
                    texto: `Descargar ${armaMano} directo contra la sien de la criatura.`,
                    destino: "matar_bicho_moto"
                });
            }
            botones.push({
                texto: "Meter las piernas en el medio, encajarle una patada seca al pecho y rodar para zafar.",
                destino: () => (stats.combate >= 5 || stats.agilidad >= 15) ? "matar_bicho_moto" : "muerte_arranque"
            });
            botones.push({
                texto: "Intentar empujarla de frente con las manos abiertas.",
                destino: "muerte_arranque"
            });
            return botones;
        }
    },
    matar_bicho_moto: {
        nuevaPagina: true,
        texto: () => {
            let golpe = nombreArmaEnMano()
                ? `El golpe con ${nombreArmaEnMano()} entra limpio en la sien y la hace rodar hacia un costado.`
                : `La patada frontal que entrenaste hasta el cansancio para rendir tu <b>cinturón azul de karate</b> le pega de lleno en el esternón y la manda rodando hacia el cordón.`;

            return `${golpe} La adrenalina te levanta de un tirón. Ponés la Rouser de pie, encendés el motor al primer intento y salís disparado dejando a la bestia retorciéndose atrás.`;
        },
        accion: () => {
            if (!nombreArmaEnMano()) {
                aplicarUnaVez("karate_moto", () => { stats.combate += 5; });
            }
        },
        opciones: [{ texto: "Escapar hacia las avenidas del sur.", destino: "escape_moto" }]
    },
    muerte_arranque: {
        nuevaPagina: true,
        esMuerte: true,
        texto: `Tus manos resbalan sobre su pelaje duro y ensangrentado. El peso de la bestia te clava contra el asfalto y sus fauces se cierran sobre tu rostro mientras los gritos de la plaza se apagan a tu alrededor.`,
        opciones: [{ texto: "“Si tan solo hubieras reaccionado distinto y pudieras volver atrás...”", destino: "sigilo_motos" }]
    },
    escape_moto: {
        nuevaPagina: true,
        texto: () => `Salís ${p("disparado", "disparada")} por calle La Rioja esquivando autos cruzados y peatones ciegos de terror. Cruzás Avenida Corrientes derrapando y te metés por las calles internas hacia el sur, buscando caer sobre <b>la Avenida Las Heras</b>.<br><br>
        A dos cuadras de <b>la Avenida Las Heras</b>, el faro ilumina una patrulla Hilux de la Policía de Misiones incrustada contra un muro con la puerta arrancada. A unos metros agoniza un oficial; la radio de su cinturón escupe estática y en su funda brilla su <b>pistola 9mm</b>.<br><br>
        Arriba, en la copa del árbol sobre la camioneta, se escucha un crujido pesado: la bestia que atacó al policía sigue ahí, lista para saltar.`,
        opciones: [
            { texto: "Clavar los frenos, bajar rápido por la pistola 9mm y la radio, y rajar.", destino: "saquear_policia", accion: () => { stats.temerario += 1; } },
            { texto: "Esquivar la patrulla sin bajar la velocidad y seguir directo hacia Aeroclub.", destino: "ruta_aeroclub", accion: () => { stats.prudente += 1; } },
            { texto: "Acelerar a fondo para embestir a la bestia en el aire con la moto apenas salte.", destino: "embestir_bestia", accion: () => { stats.temerario += 2; } }
        ]
    },
    saquear_policia: {
        nuevaPagina: true,
        accion: () => {
            aplicarUnaVez("saquear_policia", () => {
                stats.pistola = true;
                stats.radio = true;
                stats.combate += 10;
                stats.asedio += 10;
            });
        },
        texto: `Clavás los frenos dejando la moto regulando. Corrés hacia el oficial, desenganchás la radio y tirás de la 9mm —pesa mucho más de lo que creías—.<br><br>
        De la radio sale una voz quebrada: <i>«...Móvil 4, retrocedan, las balas no los frenan a menos que apunten a la... ¡ahhh!»</i>. Bajás el volumen al mínimo.<br><br>
        Algo enorme se desprende de las ramas. Saltás a la Rouser justo cuando una sombra peluda cae hundiendo el capó de la Hilux y acelerás perdiéndote hacia <b>la Avenida Las Heras</b>.`,
        opciones: [{ texto: "Acelerar rumbo al barrio Aeroclub.", destino: "ruta_aeroclub" }]
    },
    embestir_bestia: {
        nuevaPagina: true,
        texto: () => {
            if (stats.agilidad >= 15 || stats.linaje === "Miliciano" || stats.linaje === "Renegado") {
                return `Levantás la rueda delantera justo a tiempo. La moto golpea de lleno el pecho de la bestia en el aire y la estampa contra el techo de la Hilux con un crujido brutal. La horquilla queda algo golpeada, pero mantenés el equilibrio.<br><br>
                El oficial, tosiendo sangre, alcanza a estirarte su <b>pistola 9mm</b>. “Apuntá... a la cabeza”, susurra antes de quedarse quieto. Agarrás el arma y la radio, y volvés a acelerar hacia Las Heras.`;
            }
            return `Calculás mal por medio segundo. La rueda delantera muerde el capó de la patrulla y salís ${p("despedido", "despedida")} contra el parabrisas con las costillas quebradas. La criatura cae ilesa junto a vos y te aplasta el cráneo de un golpe.`;
        },
        accion: () => {
            if (stats.agilidad >= 15 || stats.linaje === "Miliciano" || stats.linaje === "Renegado") {
                aplicarUnaVez("embestir_bestia", () => {
                    stats.moral += 20;
                    stats.combate += 15;
                    stats.pistola = true;
                    stats.radio = true;
                });
            }
        },
        opciones: () => {
            if (stats.agilidad >= 15 || stats.linaje === "Miliciano" || stats.linaje === "Renegado") {
                return [{ texto: "Acelerar hacia el barrio Aeroclub.", destino: "ruta_aeroclub" }];
            }
            return [{ texto: "“Si tan solo pudieras volver unos segundos atrás...”", destino: "escape_moto" }];
        }
    },

    // --- CIERRE DE RAMA 1: LLEGADA AL AEROCLUB ---
    ruta_aeroclub: {
        nuevaPagina: true,
        texto: () => {
            let logicaRuta = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `La urgencia por llegar a ver a ${textoFamiliaPareja()} te quema las venas. Tu casa prefabricada de madera no tiene todavía ese muro perimetral de 2 metros de alto por 30 de frente y 35 de fondo que nunca pudiste pagar. Es una caja de fósforos expuesta.`
                : `Tu casa prefabricada de madera es tu único lugar seguro, pero sin el muro perimetral de 30×35 está totalmente regalada.`;

            return `Avanzás por <b>la Avenida Las Heras</b> rumbo al <b>barrio Aeroclub</b>. ${logicaRuta} Ahora el dinero ya no existe: mañana vas a tener que salir a conseguir materiales de algún corralón, cueste lo que cueste.<br><br>
            Estás a pocas cuadras de entrar al barrio. La avenida parece quieta, pero las sombras en las veredas engañan.`;
        },
        opciones: [
            {
                texto: () => stats.vehiculo === "pie"
                    ? "Correr directo hacia tu cuadra. Llegar rápido es lo único que importa."
                    : "Acelerar a fondo hasta frenar frente a tu terreno.",
                destino: "llegada_aeroclub_rapida",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: () => stats.vehiculo === "pie"
                    ? "Acercarte pegado a los tapiales y zanjas en silencio absoluto."
                    : "Apagar las luces, bajar el ritmo y entrar al barrio en sigilo.",
                destino: "llegada_aeroclub_lento",
                accion: () => { stats.prudente += 1; }
            }
        ]
    },
    llegada_aeroclub_rapida: {
        nuevaPagina: true,
        texto: () => {
            let llegadaIntro = stats.vehiculo === "pie"
                ? `Encarás las últimas cuadras de tierra corriendo a todo lo que te dan las piernas hasta llegar frente a tu casa de madera.`
                : `Entrás a las calles de tierra del barrio Aeroclub levantando polvo colorado hasta clavar los frenos frente a tu casa prefabricada.`;

            let resolucion = "";
            let arma = nombreMejorArmaEnMano();
            if (arma) {
                resolucion = `Bajás empuñando ${arma}. Frenás la embestida del primero con un golpe seco y aprovechás el desconcierto para despachar al segundo antes de correr hacia tu puerta.`;
            } else if (stats.vehiculo !== "pie") {
                resolucion = `No tenés armas a mano y bajar a pelear a puño limpio contra dos bestias sería suicidio. En vez de frenar, girás el manubrio y usás el golpe seco del vehículo para barrer al primero hacia la zanja, saltás al paso aprovechando el envión y corrés en diagonal hacia tu puerta antes de que el segundo alcance a girarse.`;
            } else if (stats.prota === "f") {
                resolucion = `No tenés armas encima y no podés medir fuerzas de frente contra dos cuerpos rabiosos. Te tirás de costado hacia la zanja, agarrás una rama gruesa del cerco para desviar la primera embestida y aprovechás tu agilidad para esquivarlos en zigzag y ganar la entrada de tu terreno por centímetros.`;
            } else {
                resolucion = `No tenés armas a mano. Plantás una patada baja aprendida en karate para trabar la rodilla del primero contra el barro, empujás al segundo contra el alambrado y corrés a toda velocidad hacia tu puerta.`;
            }

            let escapeLlegada = "";
            if (stats.vinculo === "familia") {
                if (stats.pareja_gen === "m") {
                    escapeLlegada = `—¡Soy yo, abrí! —gritás. <b>${stats.nom_pareja}</b> destraba el pasador con un cuchillo grande apretado en la mano, pálido y tenso, te arrastra hacia adentro y vuelve a cerrar con llave de inmediato. <b>${stats.nom_hijo}</b> sale de abajo de la mesa, ${hijoTexto("asustado", "asustada")}, y se aferra a vos. Se abrazan fuerte en silencio. Llegaste a tiempo.`;
                } else {
                    escapeLlegada = `—¡Soy yo, abrí! —gritás. <b>${stats.nom_pareja}</b> saca el pasador temblando y te arrastra hacia adentro. <b>${stats.nom_hijo}</b> está ${hijoTexto("escondido", "escondida")} debajo de la mesa. Los abrazás con toda tu alma. Llegaste a tiempo.`;
                }
            } else if (stats.vinculo === "pareja") {
                if (stats.pareja_gen === "m") {
                    escapeLlegada = `—¡Soy yo! —gritás. <b>${stats.nom_pareja}</b> abre rápido, nervioso y en guardia con un fierro en la mano; apenas te ve pasar cierra con todos los cerrojos y te abraza con fuerza contenida. Llegaste a tiempo.`;
                } else {
                    escapeLlegada = `—¡Soy yo! —gritás. <b>${stats.nom_pareja}</b> abre con un cuchillo temblando en la mano y caen abrazados contra la puerta apenas pasan la traba. Llegaste a tiempo.`;
                }
            } else {
                escapeLlegada = `Buscás las llaves con manos transpiradas, abrís de un tirón y pasás todos los cerrojos justo cuando un cuerpo se estrella contra el machimbre desde afuera.`;
            }

            return `${llegadaIntro}<br><br>
            El ruido los trae enseguida: de la zanja de enfrente salen dos vecinos completamente transfigurados, bramando con los ojos enrojecidos.<br><br>
            ${resolucion}<br><br>
            ${escapeLlegada}<br><br>
            La madera de la casa cruje con el golpe del lado de afuera. No va a aguantar un asedio real.`;
        },
        opciones: [{ texto: "Cerrar la primera noche.", destino: "fase_2_muro" }]
    },
    llegada_aeroclub_lento: {
        nuevaPagina: true,
        texto: () => {
            let llegadaIntro = stats.vehiculo === "pie"
                ? `A dos cuadras de tu terreno bajás el ritmo y avanzás pegado a la sombra de los árboles.`
                : `A dos cuadras de tu terreno apagás el motor y las luces, avanzando en silencio absoluto por la tierra.`;

            let escapeLlegada = "";
            if (stats.vinculo === "familia") {
                if (stats.pareja_gen === "m") {
                    escapeLlegada = `Hacés el golpe rítmico de siempre en la puerta trasera. <b>${stats.nom_pareja}</b> abre apenas unos centímetros con un cuchillo en la mano y la mandíbula apretada; al verte suelta el aire de golpe y te hace pasar en silencio. En la pieza, <b>${stats.nom_hijo}</b> duerme, ${hijoTexto("ajeno", "ajena")} al horror de afuera.`;
                } else {
                    escapeLlegada = `Hacés el golpe rítmico de siempre en la puerta trasera. <b>${stats.nom_pareja}</b> te ve y ahoga un suspiro de alivio, tirándote hacia adentro. En el cuarto, <b>${stats.nom_hijo}</b> duerme, ${hijoTexto("ajeno", "ajena")} a lo que pasa afuera.`;
                }
            } else if (stats.vinculo === "pareja") {
                if (stats.pareja_gen === "m") {
                    escapeLlegada = `Hacés el golpe discreto en la madera. <b>${stats.nom_pareja}</b> abre pálido y en alerta, te mete rápido en la oscuridad de la cocina y traba la puerta antes de abrazarte firme.`;
                } else {
                    escapeLlegada = `Hacés el golpe discreto en la madera. <b>${stats.nom_pareja}</b> te abre y te abraza en silencio contra la mesada oscura.`;
                }
            } else {
                escapeLlegada = `Metés la llave con pulso quirúrgico, abrís sin un crujido y pasás todos los cerrojos apoyando la espalda contra la pared.`;
            }

            return `${llegadaIntro}<br><br>
            En la esquina, bajo un farol roto, distinguís a una vecina encorvada devorando a su propio perro sobre la vereda. Pasás en cuclillas por la zanja opuesta conteniendo el aire hasta llegar a tu puerta trasera.<br><br>
            ${escapeLlegada}<br><br>
            Por la rendija de la ventana ves a la vecina levantarse y olfatear el viento. Mirás las paredes finitas de machimbre de tu casa. Mañana empieza la pelea de verdad.`;
        },
        opciones: [{ texto: "Cerrar la primera noche.", destino: "fase_2_muro" }]
    },

    // ========================================================================
    // RAMA 2: BARRICADA EN EL AULA 504
    // ========================================================================
    barricada_aula: {
        nuevaPagina: true,
        accion: () => {
            stats.aliados = { enzo: true, milagros: true, damian: true, sofia: true, fernando: false };
            stats.origen_patio = "rama2";
            aplicarUnaVez("barricada_aula", () => {
                stats.combate += 5;
                stats.asedio += 10;
            });
        },
        texto: () => {
            let trabajoBancos = stats.prota === "f"
                ? `Mientras <b>Enzo</b> levanta los pupitres dobles más pesados con su fuerza de albañil, vos coordinás rápido cómo cruzar las patas y trabar las sillas contra el marco con técnica para que no cedan.`
                : `Agarrás los pupitres dobles junto a <b>Enzo</b> y los apilás con la urgencia clavándote en los hombros hasta sellar el marco.`;

            return `La adrenalina barre el miedo. Cerrás la puerta de madera pesada con llave y te girás hacia los treinta alumnos.<br><br>
            —¡Los bancos contra la puerta! ¡Ya! —ordenás con una firmeza que corta el pánico.<br><br>
            La respiración enfocada que entrenaste durante años en el tatami hasta llegar a tu <b>cinturón azul de karate</b> te devuelve el centro. ${trabajoBancos}<br><br>
            En menos de un minuto, el aula 504 es una caja cerrada. Apagan las pantallas de los celulares y se agachan por debajo de los ventiluces. Y entonces llegan.<br><br>
            Garras raspando el mosaico. Respiraciones húmedas, animales. Algo pesado se estrella contra la puerta; la madera cruje, pero los pupitres aguantan. Están a salvo por ahora, encerrados a veinte metros del suelo.`;
        },
        opciones: [
            { texto: "Buscar rápido entre el aula y las mochilas algo que sirva para defenderse.", destino: "buscar_armas_aula" },
            { texto: "Arrastrarte despacio hasta la ventana que da a calle Ayacucho para ver qué pasa abajo.", destino: "mirar_ventana" }
        ]
    },
    buscar_armas_aula: {
        nuevaPagina: true,
        texto: () => {
            let notaMartillo = stats.martillo_en_mochila
                ? `<br><br>Además, te acordás del <b>martillo casero</b> que guardaste en el fondo de tu mochila antes de salir de casa.`
                : "";

            return `Los golpes contra la puerta se detienen de golpe; afuera solo quedan pasos arrastrados recorriendo el pasillo del quinto piso.<br><br>
            <b>Enzo</b>, agachado al fondo, termina de zafar en silencio una <b>pata de caño cuadrado de hierro</b> de un banco desoldado y te la muestra asintiendo. A dos metros, un chico del fondo aprieta contra el pecho su <b>termo de acero inoxidable</b> recién cargado con agua hirviendo para el mate.<br><br>
            <b>Sofía</b> se acerca en cuclillas, abre despacio su mochila y te muestra tres cosas útiles: una <b>trincheta industrial</b>, una <b>linterna chica</b> y una botella grande de <b>alcohol en gel</b>.<br>
            —Agarrá lo que necesités, profe —susurra.<br><br>
            Detrás tuyo, <b>Damián</b> sigue apretando su encendedor entre los dedos, pálido.<br>
            —Encerrarnos acá arriba fue una locura, che —murmura—. No los frenamos con útiles escolares.${notaMartillo}`;
        },
        opciones: () => {
            let botones = [];
            if (stats.prota === "m") {
                botones.push({
                    texto: "Agarrar el caño de hierro de Enzo y pedirle a Sofía la botella de alcohol en gel.",
                    destino: "ventana_post_armas",
                    accion: () => { stats.arma_aula = "cano"; stats.alcohol = true; stats.combate += 10; }
                });
            } else {
                botones.push({
                    texto: "Dejarle el caño pesado a Enzo, tomar la trincheta de Sofía y guardar su alcohol en gel.",
                    destino: "ventana_post_armas",
                    accion: () => { stats.arma_aula = "trincheta"; stats.alcohol = true; stats.agilidad += 5; }
                });
            }
            botones.push({
                texto: "Tomar la trincheta y la linterna de Sofía, y dejar el alcohol y el caño con los chicos.",
                destino: "ventana_post_armas",
                accion: () => { stats.arma_aula = "trincheta"; stats.linterna = true; stats.alcohol = false; stats.agilidad += 10; }
            });
            if (stats.martillo_en_mochila) {
                botones.push({
                    texto: "Sacar tu martillo casero de la mochila para tenerlo a mano y guardar también el alcohol en gel de Sofía.",
                    destino: "ventana_post_armas",
                    accion: () => { sacarMartilloDeMochila(); stats.alcohol = true; stats.moral += 10; }
                });
            }
            return botones;
        }
    },
    ventana_post_armas: {
        nuevaPagina: true,
        texto: () => {
            let lecturaMitos = (stats.linaje === "Fe" || stats.linaje === "Renegado")
                ? `Tu sangre entiende lo que tus ojos se resisten a creer: la maldición del Códice corrompe el aire y moldea la rabia de la gente en las siluetas del folclore. El chico se encoge con la joroba rabiosa de un <b>Pombero</b>, mientras otro cruza en cuatro patas alargando el hocico como un <b>Lobizón</b>.`
                : `Un escalofrío helado te cruza la espalda: no es un virus común. Mientras el muchacho se incorpora, su cuerpo se tuerce y se encoge con la postura feroz del <b>Pombero</b>, y a metros una silueta peluda corre en cuatro patas con la mandíbula estirada como un <b>Lobizón</b>.`;

            return `<b>Milagros</b> te tira despacio de la manga desde los ventanales que dan a calle Ayacucho. Tiene el rostro blanco.<br>
            —Profe... mirá abajo —susurra.<br><br>
            Asomás apenas los ojos sobre el alféizar, a veinte metros del asfalto. Los faros de un auto chocado iluminan la esquina hacia el mural del Buffet y Plaza San Martín. Justo ahí ves a un muchacho recibir un zarpazo limpio en el hombro. Contás por reflejo.<br><br>
            <i>Uno... dos... tres... cuatro... cinco.</i><br><br>
            Al quinto segundo, su cuerpo se quiebra hacia atrás con un espasmo violento y se levanta con los ojos inyectados en sangre para atacar a una mujer. ${lecturaMitos} A pocos metros, cuatro criaturas acorralan a un hombre y se tiran encima para devorarlo.<br><br>
            <i>Cinco segundos por rasguño. Si te rodean, te comen.</i> Y este edificio no tiene terraza ni salida trasera: si salen de acá, tendrán que bajar al Patio Central.`;
        },
        accion: () => {
            aplicarUnaVez("conocimiento_oculto", () => {
                if (stats.linaje === "Fe" || stats.linaje === "Renegado") stats.estrategia += 10;
            });
        },
        opciones: [{ texto: "Bajar la cabeza y volver al centro del aula en silencio.", destino: "silencio_y_error" }]
    },
    mirar_ventana: {
        nuevaPagina: true,
        texto: () => {
            let lecturaMitos = (stats.linaje === "Fe" || stats.linaje === "Renegado")
                ? `Sentís un frío antiguo en la columna: no son los demonios originales de 1641, sino la maldición moldeando a la gente a imagen de las leyendas. El atacante encorvado tiene la silueta exacta del <b>Pombero</b>; otro corre en cuatro patas con el hocico alargado del <b>Lobizón</b>.`
                : `Se te corta el aire al mirar con atención: no es rabia común. El hombre rasguñado se encoge con una joroba antinatural como los cuentos del <b>Pombero</b>, y a pocos metros otra figura corre en cuatro patas con pelaje negro y mandíbula de <b>Lobizón</b>.`;

            return `Te arrastrás ${p("agachado", "agachada")} hasta los ventanales que dan a calle Ayacucho, junto a <b>Milagros</b>. Abajo, los faros de un coche incrustado iluminan la esquina hacia Plaza San Martín.<br><br>
            Ves a un hombre de traje recibir un zarpazo en el cuello y caer de rodillas. Contás mentalmente.<br><br>
            <i>Uno... dos... tres... cuatro... cinco.</i><br><br>
            Al quinto segundo convulsiona, sus dedos se tuercen como garras y salta directo sobre otro peatón. ${lecturaMitos}<br><br>
            —Si uno solo nos rasguña acá adentro, en cinco segundos nos matamos entre todos —susurra <b>Damián</b> pegado a tu hombro, apretando su encendedor.<br><br>
            Los golpes en la puerta acaban de cesar. Tenés un instante para equiparte antes de moverte.`;
        },
        accion: () => {
            aplicarUnaVez("mirar_ventana", () => { stats.estrategia += 5; });
            aplicarUnaVez("conocimiento_oculto", () => {
                if (stats.linaje === "Fe" || stats.linaje === "Renegado") stats.estrategia += 10;
            });
        },
        opciones: [{ texto: "Retroceder rápido y ver qué tienen útil en el aula.", destino: "armarse_post_ventana" }]
    },
    armarse_post_ventana: {
        nuevaPagina: true,
        texto: () => {
            let notaMartillo = stats.martillo_en_mochila
                ? ` Además tenés tu <b>martillo casero</b> guardado adentro de la mochila.`
                : "";

            return `Te movés ${p("agachado", "agachada")} al centro del aula. <b>Enzo</b> ya sacó sin ruido una pata de caño cuadrado de un banco flojo; un alumno cerca de la esquina sostiene un <b>termo de acero</b> hirviendo; y <b>Sofía</b> abre su mochila mostrándote una <b>trincheta</b>, una <b>linterna chica</b> y una botella grande de <b>alcohol en gel</b>.${notaMartillo}`;
        },
        opciones: () => {
            let botones = [];
            if (stats.prota === "m") {
                botones.push({
                    texto: "Agarrar el caño de hierro de Enzo y guardar la botella de alcohol en gel de Sofía.",
                    destino: "silencio_y_error",
                    accion: () => { stats.arma_aula = "cano"; stats.alcohol = true; stats.combate += 10; }
                });
            } else {
                botones.push({
                    texto: "Dejarle el caño pesado a Enzo, tomar la trincheta de Sofía y guardar su alcohol en gel.",
                    destino: "silencio_y_error",
                    accion: () => { stats.arma_aula = "trincheta"; stats.alcohol = true; stats.agilidad += 5; }
                });
            }
            botones.push({
                texto: "Tomar la trincheta y la linterna de Sofía, y dejar el alcohol y el caño con los chicos.",
                destino: "silencio_y_error",
                accion: () => { stats.arma_aula = "trincheta"; stats.linterna = true; stats.alcohol = false; stats.agilidad += 10; }
            });
            if (stats.martillo_en_mochila) {
                botones.push({
                    texto: "Sacar tu martillo casero de la mochila y guardar también el alcohol en gel de Sofía.",
                    destino: "silencio_y_error",
                    accion: () => { sacarMartilloDeMochila(); stats.alcohol = true; stats.moral += 10; }
                });
            }
            return botones;
        }
    },
    silencio_y_error: {
        nuevaPagina: true,
        texto: `Afuera vuelve el silencio. A través de los <b>ventiluces altos de 45×60 cm</b> solo pasan sombras alejándose hacia un grito en el tercer piso.<br><br>
        <b>Enzo</b> te hace seña para calzar un banco más en la base de la puerta. El chico del termo intenta correrse de rodillas con las manos transpiradas, pero su codo golpea el escritorio docente.<br><br>
        El termo de acero cae en cámara lenta.<br><br>
        <i>¡CLAAAANG!</i><br><br>
        Rebota dos veces sobre el mosaico y el estruendo metálico sale disparado hacia el pasillo vacío como una campana.<br><br>
        Dos segundos de silencio helado. Al tercero, una estampida de chillidos guturales sube furiosa por las escaleras hacia el quinto piso.<br><br>
        —¡A la puerta, viejo! ¡Aguanten los bancos! —ruge <b>Enzo</b>, clavando los pies en el piso.<br><br>
        La barricada retrocede diez centímetros de un golpe brutal. Enseguida, algo trepa por el pasillo y revienta el <b>ventiluz de 45×60 cm</b> de adelante. Sin sentir dolor, una criatura mete cabeza y hombros por el hueco diminuto, desgarrándose la piel contra los vidrios rotos para colarse adentro mientras la hoja de la puerta empieza a rajarse al medio.<br><br>
        No hay puertas hacia otras aulas. Tenés tres segundos antes de que esto se vuelva una carnicería.`,
        opciones: () => {
            let botones = [
                {
                    texto: "Agarrar el termo hirviendo y lanzarte junto a Enzo contra la criatura del ventiluz para frenar la brecha.",
                    destino: "defensa_ventiluz",
                    accion: () => { stats.temerario += 1; }
                }
            ];
            if (stats.alcohol) {
                botones.push({
                    texto: "Rociar el alcohol en gel de Sofía sobre el ventiluz roto y la grieta de la puerta, y gritarle a Damián que tire su encendedor.",
                    destino: "brecha_fuego"
                });
            }
            botones.push({
                texto: "Correr al ventiluz intacto del fondo, romper el vidrio y salir al pasillo por arriba mientras Enzo contiene la puerta.",
                destino: "escape_ventiluz_fondo"
            });
            return botones;
        }
    },
    defensa_ventiluz: {
        nuevaPagina: true,
        texto: () => {
            let armaUsada = nombreArmaEnMano() || "el propio termo de acero";
            return `Destapás el termo de un tirón, te subís al primer pupitre y le descargás el chorro de agua hirviendo directo a la cara mientras golpeás con ${armaUsada}. El vapor la ciega y <b>Enzo</b> le parte el hombro de un golpe seco empujándola de vuelta al pasillo.<br><br>
            Pero en el espasmo final, las uñas negras de la criatura alcanzan a abrirle un tajo sangrante en el antebrazo al chico del termo.<br><br>
            —¡Atrás! ¡Aléjense de él YA! —gritás.<br><br>
            <i>Tres... cuatro... cinco.</i><br><br>
            Sus pupilas se dilatan hasta tragarse el iris; la espalda se le arquea de golpe y se lanza en cuatro patas sobre los bancos justo cuando la puerta principal se parte al medio.<br><br>
            El caos desarma al curso entero; la confusión adentro del aula atrae a los infectados hacia el centro, abriendo un hueco fugaz hacia las escaleras. <b>Damián</b> ya salió al pasillo; <b>Enzo</b> y <b>Sofía</b> te cubren la espalda, pero <b>Milagros</b> se quedó paralizada mirando a su compañero.`;
        },
        opciones: [
            {
                texto: "Volver dos pasos, agarrar a Milagros del brazo y arrastrarla al pasillo junto con Enzo y Sofía.",
                destino: "patio_central_montoya",
                accion: () => { stats.aliados.damian = false; stats.moral += 10; }
            },
            {
                texto: "Aprovechar el hueco detrás de Damián y rajar de inmediato con Enzo y Sofía antes de que se cierre el pasillo.",
                destino: "patio_central_montoya",
                accion: () => {
                    stats.agilidad += 5;
                    stats.culpa += 20;
                    if (stats.linaje === "Fe" || stats.linaje === "Miliciano") stats.milagros_salva_grito = true;
                    else stats.aliados.milagros = false;
                }
            }
        ]
    },
    brecha_fuego: {
        nuevaPagina: true,
        accion: () => {
            stats.estrategia += 10;
            stats.alcohol = false;
            stats.uso_fuego = true;
        },
        texto: `—¡Damián, el encendedor! ¡Tiralo ahora! —gritás mientras apretás la botella de alcohol en gel de <b>Sofía</b> rociando el torso de la criatura trabada en el ventiluz y la grieta de la puerta.<br><br>
        <b>Damián</b> enciende el descartable que venía girando desde el inicio de la clase y lo arroja limpio contra el vidrio.<br><br>
        <i>¡WHOOSH!</i><br><br>
        Una llamarada azul y naranja estalla de golpe. La criatura cae envuelta en fuego hacia atrás sobre los demás infectados del pasillo, haciéndolos retroceder en confusión hacia el ala contraria. El humo empieza a ahogar el aula.<br><br>
        —¡Corran los bancos, bajamos ya pegados a la pared! —ordenás.<br><br>
        En la estampida entre el humo, el curso se dispersa por pánico, pero el núcleo que te siguió el ritmo —<b>Enzo, Milagros, Sofía y Damián</b>— sale pegado a tu espalda rumbo a las escaleras.`,
        opciones: [{ texto: "Liderar al grupo escaleras abajo hacia el Patio Central.", destino: "patio_central_montoya" }]
    },
    escape_ventiluz_fondo: {
        nuevaPagina: true,
        texto: `La puerta cruje y se parte mientras la criatura del ventiluz delantero cae sobre los bancos. Girás hacia el fondo del salón, envolvés el antebrazo con una campera y reventás el <b>ventiluz intacto de 45×60 cm</b> que da al tramo despejado hacia la escalera.<br><br>
        <b>Damián</b> pasa primero; entre vos y <b>Sofía</b> levantan a <b>Milagros</b> para pasarla por el hueco angosto. Pero en la puerta, la pila de pupitres cede. <b>Enzo</b> cruza todo su cuerpo de albañil entre los bancos y el marco roto para aguantar la avalancha.<br><br>
        —¡Sacalos de acá, profe! ¡No aguanto más de diez segundos! —ruge con las venas del cuello marcadas.<br><br>
        <b>Sofía</b> ya cruzó y te estira la mano desde el pasillo. Vos todavía estás sobre el pupitre a cinco metros de Enzo.`,
        opciones: [
            {
                texto: "Pasar por el ventiluz del fondo y rajar con Milagros, Sofía y Damián mientras Enzo sostiene la puerta.",
                destino: "patio_central_montoya",
                accion: () => {
                    stats.aliados.enzo = false;
                    stats.culpa += 20;
                    stats.estrategia += 10;
                }
            },
            {
                texto: "Bajar del pupitre y lanzarte al cruce para despejar el marco y sacar a Enzo con vos.",
                destino: "rescate_enzo",
                accion: () => { stats.temerario += 2; }
            }
        ]
    },
    rescate_enzo: {
        nuevaPagina: true,
        texto: () => {
            let puedeRescatar = (stats.combate >= 15 || stats.linaje === "Miliciano" || stats.martillo_en_mano || (stats.prota === "f" && stats.agilidad >= 20));
            if (puedeRescatar) {
                let maniobra = stats.prota === "f"
                    ? `—¡Nadie se queda! —gritás. Sin medir fuerza bruta, aprovechás tu velocidad y la técnica de tu <b>cinturón azul de karate</b> para clavar un golpe seco a la articulación del brazo que asoma y barrer al segundo con una patada al rostro.`
                    : `—¡Nadie se queda! —rugís. La cadera alineada de tu <b>cinturón azul de karate</b> dispara un golpe brutal directo al rostro del primero y una patada frontal al pecho del segundo.`;

                return `${maniobra}<br><br>
                Un golpe seco contra el marco te deja sin aire y te lastima las costillas, pero te regala tres segundos de oro. Tirás de <b>Enzo</b> y salen disparados por la brecha lateral hacia donde esperan <b>Milagros</b> y <b>Sofía</b>. <b>Damián</b> ya bajó por su cuenta.`;
            }
            return `Te tirás de frente para cubrir a Enzo, pero el peso de tres cuerpos rabiosos vence la pila de bancos de golpe. Un pupitre te parte las costillas y caés de espaldas justo cuando la horda entra al salón.`;
        },
        accion: () => {
            let puedeRescatar = (stats.combate >= 15 || stats.linaje === "Miliciano" || stats.martillo_en_mano || (stats.prota === "f" && stats.agilidad >= 20));
            if (puedeRescatar) {
                aplicarUnaVez("rescate_enzo", () => {
                    stats.salud = Math.max(15, stats.salud - 20);
                    stats.combate += 5;
                    stats.aliados.damian = false;
                    stats.moral += 20;
                });
            }
        },
        opciones: () => {
            let puedeRescatar = (stats.combate >= 15 || stats.linaje === "Miliciano" || stats.martillo_en_mano || (stats.prota === "f" && stats.agilidad >= 20));
            if (puedeRescatar) {
                return [{ texto: "Bajar corriendo hacia el Patio Central.", destino: "patio_central_montoya" }];
            }
            return [{ texto: "“Si tan solo pudieras volver unos segundos atrás...”", destino: "silencio_y_error" }];
        }
    },

    // ========================================================================
    // RAMA 3: HUIDA EN GRUPO POR LAS ESCALERAS
    // ========================================================================
    huida_grupo: {
        nuevaPagina: true,
        accion: () => {
            stats.aliados = { enzo: true, milagros: true, damian: false, sofia: true, fernando: false };
            stats.origen_patio = "rama3";
            aplicarUnaVez("huida_grupo", () => {
                stats.estrategia += 5;
                stats.agilidad -= 5;
            });
        },
        texto: `Tu instinto docente no te deja abandonar el curso, pero sabés que quedarse encerrados en un quinto piso es una trampa.<br><br>
        —¡Dejen todo lo que pese! —ordenás en un susurro firme—. Bajamos ya por las escaleras antes de que suban. Nadie grita, nadie se corta solo.<br><br>
        Salen al pasillo rojo de emergencia. <b>Enzo</b> se pone atrás para empujar a los que dudan, <b>Milagros</b> y <b>Sofía</b> caminan pegadas a tu espalda, y <b>Damián</b> baja nervioso con su encendedor apretado en el puño.<br><br>
        En el descanso del tercer piso ocurre lo inevitable: un alumno pisa su cordón y rueda tres escalones con un golpe seco que reverbera por todo el hueco.<br><br>
        Abajo los gruñidos se detienen. Un par de ojos amarillos gira hacia arriba mirándolos desde la penumbra, y el edificio no tiene terraza. Tenés dos segundos.`,
        opciones: [
            { texto: "Arrancar el extintor de la pared y abrir brecha hacia abajo con polvo químico.", destino: "combate_escalera", accion: () => { stats.temerario += 1; } },
            { texto: "Desviar al grupo por el pasillo del tercer piso hacia la escalera interna trasera.", destino: "rodeo_tercer_piso", accion: () => { stats.prudente += 1; } }
        ]
    },
    combate_escalera: {
        nuevaPagina: true,
        accion: () => {
            aplicarUnaVez("combate_escalera", () => {
                stats.arma_aula = "extintor";
                stats.combate += 10;
            });
        },
        texto: `Arrancás el matafuegos del soporte, tirás del seguro y apretás la palanca justo cuando dos figuras saltan escalones arriba en cuatro patas.<br><br>
        <i>¡PSSSSSSSHHHHH!</i><br><br>
        Una nube blanca e irrespirable ciega todo el hueco. Las bestias resbalan chillando y le descargás el cilindro de acero a la primera en la mandíbula haciéndola rodar hacia el descanso inferior.<br><br>
        Entre la nube y las toses, la mayoría de los alumnos se dispersa por el segundo y primer piso buscando aulas vacías; <b>Damián</b> desaparece por su cuenta entre el polvo. Aferrando todavía el extintor, llegás a planta baja con el único grupo que no te soltó: <b>Enzo</b>, <b>Milagros</b> y <b>Sofía</b>.`,
        opciones: [{ texto: "Avanzar hacia el Pasillo Principal de Ingreso.", destino: "encuentro_fernando_grupo" }]
    },
    rodeo_tercer_piso: {
        nuevaPagina: true,
        accion: () => {
            aplicarUnaVez("rodeo_tercer_piso", () => {
                stats.estrategia += 10;
                stats.moral -= 5;
            });
        },
        texto: `—¡Atrás! ¡Al pasillo del tercero, vamos por la escalera interna! —ordenás.<br><br>
        La fila se rompe por el miedo: varios alumnos se encierran en aulas y baños; <b>Damián</b> acelera por el costado y se pierde solo por la escalera. Vos reagrupás en medio segundo a los que siguen tu señal: <b>Enzo</b> cerrando la marcha, <b>Sofía</b> con su mochila firme y <b>Milagros</b> pegada a tu brazo. Bajan en silencio hasta planta baja.`,
        opciones: [{ texto: "Asomarte al Pasillo Principal de Ingreso.", destino: "encuentro_fernando_grupo" }]
    },
    encuentro_fernando_grupo: {
        nuevaPagina: true,
        accion: () => {
            aplicarUnaVez("conocimiento_oculto", () => {
                if (stats.linaje === "Fe" || stats.linaje === "Renegado") stats.estrategia += 10;
            });
        },
        texto: () => {
            let notaOculta = (stats.linaje === "Fe" || stats.linaje === "Renegado")
                ? `Tu sangre reconoce la raíz de 1641 detrás de esa deformación antinatural.`
                : `Un escalofrío te recorre la nuca: las leyendas del monte están tomando carne en el centro de Posadas.`;

            return `El <b>Pasillo Principal</b> está bañado en luz roja. Los molinetes están trabados y los vidrios del blindex hacia <b>calle Ayacucho</b> vibran con golpes furiosos. Del otro lado del cristal ves a una figura encorvada rasguñar a un transeúnte; en exactamente <b>cinco segundos</b>, el cuerpo del muchacho se quiebra, su espalda se achica en la joroba feroz de un <b>Pombero</b> mientras otra sombra cruza en cuatro patas con la mandíbula estirada como un <b>Lobizón</b>. ${notaOculta}<br><br>
            —¡Profe! ¡Bajen la cabeza! —susurra <b>Fernando</b>, el recepcionista, desde atrás del mostrador aferrando su Biblia gastada—. No salgan por los molinetes, están por reventar el blindex y ya bajan por la escalera.<br><br>
            Dos sombras cortan el acceso directo al Patio Central. A metros de la garita solo tienen <b>dos puertas inmediatas</b>:<br>
            • A la derecha, bajando al subsuelo, la puerta de madera del <b>Oratorio</b>.<br>
            • A la izquierda, las puertas dobles del <b>Salón Auditórium</b>, que cruza hacia el <b>Pasillo del Aula Magna</b> y el <b>Patio Central</b>.<br><br>
            Fernando te mira esperando tu decisión, con su manojo de llaves en la cintura.`;
        },
        opciones: [
            { texto: "Bajar con Fernando y los chicos al Oratorio del subsuelo y trabar la puerta.", destino: "refugio_oratorio" },
            {
                texto: "Agarrar a Fernando del brazo y meterlos a todos adentro del Salón Auditórium hacia el Patio Central.",
                destino: "salon_auditorium",
                accion: () => { stats.aliados.fernando = true; stats.moral += 10; }
            },
            {
                texto: "Meterte rápido al Salón Auditórium con los chicos mientras Fernando traba la hoja desde afuera.",
                destino: "salon_auditorium",
                accion: () => {
                    stats.aliados.fernando = false;
                    stats.fernando_estado = "montoya_murio";
                    stats.culpa += 15;
                }
            }
        ]
    },
    refugio_oratorio: {
        nuevaPagina: true,
        texto: () => {
            let intro = `Bajan corriendo al subsuelo y <b>Fernando</b> pasa la traba de la puerta de madera maciza del <b>Oratorio</b>. Adentro el silencio es hondo; la luz roja de emergencia apenas recorta el sagrario y el crucifijo sobre el altar. No hay ventanas ni salidas traseras.<br><br>
            A los diez segundos, el blindex de arriba estalla y la estampida baja golpeando los escalones. Un embate brutal hace gemir las bisagras.<br><br>`;

            if (stats.linaje === "Fe") {
                return `${intro}Una calma más honda que el terror te sube por el pecho, como la memoria antigua de quien ya enfrentó estas sombras en 1641. Caminás junto a <b>Fernando</b> hasta el altar, tomás las manos heladas de <b>Milagros</b>, <b>Sofía</b> y <b>Enzo</b> y rezás con voz firme mientras la madera cruje: <i>«¡Calla, enmudece!»</i>.<br><br>
                De golpe, afuera —del lado de la <b>Plaza San Martín</b>— estalla el bramido grave, continuo y ensordecedor de la <b>bocina de un camión</b> trabada a fondo en medio de la noche. El estruendo rebota por Ayacucho y La Rioja. Las criaturas que arañaban la puerta se frenan en seco, chillan atraídas por el ruido y salen disparadas escaleras arriba hacia la plaza, vaciando el edificio.<br><br>
                Fernando se persigna con lágrimas en los ojos. Suben en puntas de pie hasta el hall desierto y, en silencio absoluto, Fernando gira la llave en la puerta manual sobre calle Ayacucho para que salgan a la vereda despejada.`;
            }

            if (stats.linaje === "Superviviente") {
                return `${intro}La bronca te hierve. Cuando ves a <b>Fernando</b> arrodillarse frente al altar con su Biblia, perdés la paciencia.<br><br>
                —¿Qué hacés rezando, viejo?! ¡Nos encerraste en una tumba! —gritás pateando un banco que retumba contra el altar.<br><br>
                La puerta revienta en astillas justo en medio de tus puteadas. No hay consuelo ni salida: las garras te arrancan del piso entre gritos de rabia.`;
            }

            return `${intro}Todos entienden que de acá no se sale. <b>Fernando</b> cae de rodillas frente al altar abriendo su Biblia; <b>Milagros</b>, <b>Sofía</b> y <b>Enzo</b> se acercan pegando los hombros contra vos mirando el crucifijo.<br><br>
            Aunque la razón te diga que fue un error táctico fatal, el silencio frente a Jesús te desarma. No soltás la mano de tus alumnos y acompañás la oración quebrada de Fernando mientras la madera cede en astillas. Los últimos segundos no son de pánico, sino de paz y entrega.`;
        },
        accion: () => {
            if (stats.linaje === "Fe") {
                aplicarUnaVez("milagro_oratorio", () => {
                    stats.aliados.fernando = true;
                    stats.ruido_salida = false;
                    stats.salida_tipo = "oratorio";
                    stats.moral += 25;
                    if (stats.martillo_en_mochila) sacarMartilloDeMochila();
                });
            }
        },
        opciones: () => {
            if (stats.linaje === "Fe") {
                return [{ texto: "Salir en silencio a calle Ayacucho con Fernando y los chicos.", destino: "calle_con_grupo" }];
            }
            if (stats.linaje === "Superviviente") {
                return [{ texto: "“El orgullo no sirve bajo tierra... Si tan solo pudieras volver atrás...”", destino: "encuentro_fernando_grupo" }];
            }
            return [{ texto: "“El espíritu está en paz, pero todavía no es tu hora... Si tan solo pudieras volver atrás...”", destino: "encuentro_fernando_grupo" }];
        }
    },
    salon_auditorium: {
        nuevaPagina: true,
        texto: () => {
            let llegada = stats.aliados.fernando
                ? `Tirás de Fernando hacia adentro justo cuando dos criaturas cruzan el pasillo como balas. Una hoja no llega a trabar y los dos infectados se cuelan entre las primeras filas de butacas.`
                : `Escuchás a Fernando trabar el picaporte desde afuera y, dos segundos después, el estallido del blindex y un grito breve que se apaga. El vidrio alto de la puerta cede igual y dos criaturas caen adentro entre los asientos.`;

            let notaMochila = (stats.martillo_en_mochila && !stats.martillo_en_mano)
                ? ` Aprovechás el segundo en las sombras detrás de una fila para abrir la mochila y empuñar tu <b>martillo casero</b>.`
                : "";

            return `Empujás las puertas dobles del <b>Salón Auditórium</b> y se hunden en la oscuridad inclinada entre hileras de butacas. Al fondo están las puertas hacia el <b>Pasillo del Aula Magna</b> y el <b>Patio Central</b>.<br><br>
            ${llegada}${notaMochila}<br><br>
            Las dos sombras olfatean el aire avanzando entre las filas. Tienen que abrirse paso ya mismo.`;
        },
        accion: () => {
            if (stats.martillo_en_mochila && !stats.martillo_en_mano) sacarMartilloDeMochila();
        },
        opciones: () => {
            let botones = [];
            if (stats.arma_aula === "extintor") {
                botones.push({
                    texto: "Vaciar el último resto de polvo químico a la cara de la primera bestia y derribarla con el cilindro.",
                    destino: "auditorium_victoria",
                    accion: () => { stats.combate += 10; }
                });
            }
            if (stats.martillo_en_mano || stats.linaje === "Miliciano") {
                botones.push({
                    texto: "Subir sobre los respaldos de las butacas y atacar desde arriba coordinado con Enzo.",
                    destino: "auditorium_victoria",
                    accion: () => { stats.combate += 5; stats.agilidad += 5; }
                });
            }
            botones.push({
                texto: "Activar la alarma del celular al máximo y revolearlo hacia el escenario para desviarlas y cruzar agachados.",
                destino: "auditorium_escape_sigilo",
                accion: () => {
                    stats.estrategia += 10;
                    if (stats.agilidad < 10) stats.salud = Math.max(15, stats.salud - 15);
                }
            });
            return botones;
        }
    },
    auditorium_victoria: {
        nuevaPagina: true,
        texto: () => {
            let impacto = stats.arma_aula === "extintor"
                ? "cilindro de acero del extintor"
                : (stats.martillo_en_mano ? "martillo casero" : "golpe seco de karate");

            return `La primera bestia salta sobre el tapizado y se topa de lleno con tu ${impacto}. Cae de espaldas entre dos filas y <b>Enzo</b> le traba el cuello contra un apoyabrazos hasta que deja de moverse. Cuando la segunda intenta flanquearlos, <b>Sofía</b> le arroja una silla plegable haciéndola rodar hacia el escenario.<br><br>
            Cruzan corriendo entre las últimas filas, abren las puertas del fondo y salen al <b>Pasillo del Aula Magna</b>, cerrando desde afuera justo cuando el resto entra al salón.`;
        },
        opciones: [{ texto: "Cruzar el Pasillo del Aula Magna hacia el Patio Central.", destino: "patio_central_montoya" }]
    },
    auditorium_escape_sigilo: {
        nuevaPagina: true,
        texto: () => {
            let golpe = stats.agilidad < 10
                ? ` Al bajar el último escalón resbalás contra un borde metálico y te golpeás duro las costillas, pero Enzo te levanta al vuelo.`
                : "";

            return `Ponés la alarma más estridente al máximo y arrojás el celular por encima de las butacas. Rebota sobre las tablas del escenario y el chirrido retumba en todo el Auditórium.<br><br>
            Las dos criaturas giran en seco y salen disparadas hacia el telón. Aprovechan esos segundos de oro para arrastrarse detrás de la última fila hasta las puertas del <b>Pasillo del Aula Magna</b>.${golpe} Salen y traban las hojas detrás suyo.`;
        },
        opciones: [{ texto: "Cruzar el Pasillo del Aula Magna hacia el Patio Central.", destino: "patio_central_montoya" }]
    },

    // ========================================================================
    // CONVERGENCIA GRUPAL EN PLANTA BAJA -> CALLE -> AEROCLUB
    // ========================================================================
    patio_central_montoya: {
        nuevaPagina: true,
        accion: () => {
            if (stats.martillo_en_mochila && !stats.martillo_en_mano) sacarMartilloDeMochila();
        },
        texto: () => {
            let llegada = "";
            if (stats.origen_patio === "rama3") {
                llegada = `Atraviesan el <b>Pasillo del Aula Magna</b> corriendo y salen al aire húmedo del <b>Patio Central</b>. Con vos siguen ${listarAliados(true, true)}.`;
            } else {
                let notaGrito = stats.milagros_salva_grito
                    ? ` Tu grito de mando sacó a <b>Milagros</b> del shock justo a tiempo para sumarse.`
                    : "";
                llegada = `Bajan los cinco pisos guiados por la luz roja de emergencia.${notaGrito} Del curso de treinta personas, solo el núcleo que siguió tu voz llega con vos al <b>Patio Central</b>: ${listarAliados(false, true)}.`;
            }

            let fraseProtaRuta = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `—Yo vivo en el barrio Aeroclub —decís agachado detrás del cantero, recuperando el aliento—. ${textoFamiliaPareja()} están solos en mi casa de madera. Tengo que salir hacia el sur por <b>la Avenida Las Heras</b> como sea.`
                : `—Yo vivo en el barrio Aeroclub —decís agachado detrás del cantero—. Tengo que salir del centro hacia el sur por <b>la Avenida Las Heras</b> para atrincherarme.`;

            let dialogos = [];
            if (stats.aliados.enzo) {
                dialogos.push(`<b>Enzo</b> asiente enseguida; sabés que es del interior, alquila una pieza cerca del centro y hoy no tiene a nadie acá.<br>—Yo voy con vos, profe. Mi pieza está en pleno centro, ahí no vuelvo ni loco —dice tanteándose las llaves en el bolsillo—. Dejé la Fiorino del laburo estacionada a cuadra y media sobre calle Córdoba. Si llegamos hasta la chata rajamos todos juntos para Las Heras.`);
            }
            if (stats.aliados.milagros) {
                dialogos.push(`—A mí me sirve, profe —dice <b>Milagros</b> temblando—. Vivo en Itaembé Miní; por Las Heras y Quaranta me queda de paso. Sola a pie no llego nunca.`);
            }
            if (stats.aliados.sofia) {
                dialogos.push(`—Yo tampoco tengo familia en Posadas, alquilo una pieza acá cerca —murmura <b>Sofía</b> aferrando su mochila—. Si salimos de acá, sigo con vos.`);
            }
            if (stats.aliados.fernando) {
                dialogos.push(`<b>Fernando</b> levanta su manojo de llaves de recepción.<br>—Yo vivo a dos cuadras de la entrada del Aeroclub, profe. Y acá tengo la llave del candado del portón de autos sobre Ayacucho; lo abrimos sin hacer ruido.`);
            }
            if (stats.aliados.damian) {
                dialogos.push(`—Yo vivo para Villa Sarita, para el lado contrario —corta <b>Damián</b> mirando las rejas—. Apenas pisemos la calle yo rajo a mi casa.`);
            }

            return `${llegada}<br><br>
            Hacia los molinetes se escuchan gruñidos y vidrios crujiendo: la entrada principal está tomada. Se agazapan detrás de un cantero.<br><br>
            ${fraseProtaRuta}<br><br>
            ${dialogos.join("<br><br>")}<br><br>
            Desde acá escaneás las <b>tres salidas reales</b> hacia la calle:<br>
            • A la izquierda, bajo el techo en zigzag, el <b>portón enrejado de autos</b> sobre <b>calle Ayacucho</b> (con cadena y candado; te deja a una cuadra de Córdoba y frente a la Galería Vía del Sol).<br>
            • En la esquina del frente, pasando el <b>Buffet</b>, el muro del mural con la <b>reja metálica</b> para trepar y caer en silencio en Ayacucho y La Rioja.<br>
            • A la derecha, junto a la <b>Librería del Montoya</b>, las oficinas de planta baja: forzar la puerta y reventar un <b>ventanal grande</b> para caer directo sobre <b>calle La Rioja</b>, frente a Plaza San Martín y tu Rouser P150.`;
        },
        opciones: [
            {
                texto: () => stats.aliados.fernando
                    ? "Ir al portón de autos sobre Ayacucho para que Fernando abra el candado con su llave en silencio."
                    : "Ir al portón de autos sobre Ayacucho e intentar romper el candado.",
                destino: "salida_porton_autos"
            },
            {
                texto: "Trepar por el Buffet y saltar la reja del mural en silencio hacia Ayacucho y La Rioja.",
                destino: "salida_reja_buffet"
            },
            {
                texto: "Forzar las oficinas junto a la Librería y reventar el ventanal hacia calle La Rioja.",
                destino: "salida_ventanales_rioja"
            }
        ]
    },
    salida_porton_autos: {
        nuevaPagina: true,
        texto: () => {
            let intro = `Se deslizan pegados al muro del estacionamiento hasta el <b>portón enrejado de autos</b> sobre calle Ayacucho, trabado con cadena y candado.<br><br>`;

            if (stats.aliados.fernando) {
                return `${intro}<b>Fernando</b> se arrodilla con pulso firme, encuentra la llave correcta y abre el candado con un chasquido mínimo, apoyando la cadena despacio sobre el cemento.<br><br>
                Salen a la vereda de <b>calle Ayacucho</b> en silencio absoluto.`;
            }

            let tieneHerramientaPesada = stats.martillo_en_mano || stats.arma_aula === "cano" || stats.arma_aula === "extintor";
            let puedeRomper = stats.aliados.enzo || (stats.prota === "m" && tieneHerramientaPesada) || (stats.prota === "f" && stats.arma_aula === "extintor");

            if (puedeRomper) {
                let modo = "";
                if (stats.aliados.enzo) {
                    modo = stats.prota === "f"
                        ? `Vos sostenés firme la cadena contra el barrote para que no rebote mientras <b>Enzo</b> mete el hierro entre los eslabones y hace palanca con todo su peso de albañil.`
                        : `Entre vos y <b>Enzo</b> meten el hierro entre los eslabones y hacen palanca con toda la fuerza.`;
                } else {
                    modo = `Calzás ${nombreArmaEnMano()} sobre la argolla oxidada y descargás dos golpes secos con toda la bronca.`;
                }

                return `${intro}No hay margen para sutilezas. ${modo}<br><br>
                <i>¡CRACK!</i><br><br>
                El perno salta por el aire y la cadena cae al pavimento con un estruendo metálico. Dos alaridos rabiosos responden desde el hall de entrada.<br><br>
                —¡Afuera ya! —ordenás empujando la hoja. Salen corriendo a la vereda de <b>calle Ayacucho</b> antes de que doblen desde los molinetes.`;
            }

            return `${intro}Tironeás de la cadena y golpeás el candado sin tener el peso ni la herramienta para quebrarlo. El golpeteo seco retumba en todo el patio.<br><br>
            Tres sombras salen disparadas desde los molinetes cruzando los canteros en cuatro patas. Quedan acorralados contra los barrotes sin salida.`;
        },
        accion: () => {
            stats.salida_tipo = "porton";
            let tieneHerramientaPesada = stats.martillo_en_mano || stats.arma_aula === "cano" || stats.arma_aula === "extintor";
            let puedeRomper = stats.aliados.enzo || (stats.prota === "m" && tieneHerramientaPesada) || (stats.prota === "f" && stats.arma_aula === "extintor");
            if (stats.aliados.fernando) {
                stats.ruido_salida = false;
                aplicarUnaVez("salida_porton_silencio", () => { stats.estrategia += 5; });
            } else if (puedeRomper) {
                stats.ruido_salida = true;
            }
        },
        opciones: () => {
            let tieneHerramientaPesada = stats.martillo_en_mano || stats.arma_aula === "cano" || stats.arma_aula === "extintor";
            let puedeRomper = stats.aliados.enzo || (stats.prota === "m" && tieneHerramientaPesada) || (stats.prota === "f" && stats.arma_aula === "extintor");
            if (stats.aliados.fernando || puedeRomper) {
                return [{ texto: "Reagruparse en la vereda y decidir el rumbo.", destino: "calle_con_grupo" }];
            }
            return [{ texto: "“Sin fuerza ni herramientas para esa cadena fue un error... Si tan solo pudieras volver atrás...”", destino: "patio_central_montoya" }];
        }
    },
    salida_reja_buffet: {
        nuevaPagina: true,
        accion: () => {
            stats.salida_tipo = "buffet";
            stats.ruido_salida = false;
            aplicarUnaVez("salida_buffet", () => { stats.agilidad += 5; });
        },
        texto: () => {
            let cruces = `<b>Sofía</b> cae limpia como un gato`;
            if (stats.aliados.damian) cruces += `; <b>Damián</b> salta solo y ya mira hacia el norte`;
            if (stats.aliados.fernando) cruces += `; entre vos y ${stats.aliados.enzo ? "Enzo" : "Sofía"} ayudan a bajar a <b>Fernando</b> sin ruido`;
            if (stats.aliados.enzo) cruces += `; <b>Enzo</b> cruza último haciendo gemir la reja`;
            cruces += `.`;

            let milagrosResbalon = stats.aliados.milagros
                ? `<br><br>Cuando le toca a <b>Milagros</b>, su zapatilla resbala en el borde y queda colgada a punto de gritar; la sujetás firme desde la vereda y la bajás en silencio contra tu hombro.`
                : "";

            return `Bordean el patio pasando por el <b>Buffet</b> hasta el muro del mural, en la esquina de <b>Ayacucho y La Rioja</b>. Arriman dos sillas sin ruido, subís primero a revisar la vereda y pasás las piernas por encima de la reja cayendo suave sobre el cemento.<br><br>
            Cruzan de a uno. ${cruces}${milagrosResbalon}<br><br>
            Salieron del Montoya sin llamar la atención. Están agachados contra el mural.`;
        },
        opciones: [{ texto: "Evaluar la calle y decidir cómo salir del microcentro.", destino: "calle_con_grupo" }]
    },
    salida_ventanales_rioja: {
        nuevaPagina: true,
        accion: () => {
            stats.salida_tipo = "ventanales";
            stats.ruido_salida = true;
            aplicarUnaVez("salida_ventanales", () => { stats.asedio += 10; });
        },
        texto: () => {
            let puerta = (stats.prota === "f" && stats.aliados.enzo)
                ? `<b>Enzo</b> le pega dos patadas secas al lado del picaporte de las oficinas junto a la Librería y el marco de madera salta de golpe.`
                : `Dos patadas secas al lado del picaporte hacen saltar la cerradura de chapa de las oficinas junto a la Librería.`;

            return `${puerta} Cruzan la oficina a oscuras hasta los <b>ventanales grandes</b> que dan sobre <b>calle La Rioja</b>; a cinco metros brilla tu Rouser P150 y enfrente arde el caos de la Plaza San Martín.<br><br>
            Revoleás una silla giratoria contra el vidrio.<br><br>
            <i>¡BLAAAAM!</i><br><br>
            El estruendo parte la noche. Desde el mástil de la plaza, tres figuras encorvadas giran en seco y cruzan corriendo hacia ustedes.<br><br>
            —¡Salten por el marco, ya! —gritás. Caen sobre la vereda pisando esquirlas con menos de diez segundos de ventaja.`;
        },
        opciones: [{ texto: "Decidir al instante hacia dónde escapar.", destino: "calle_con_grupo" }]
    },
    calle_con_grupo: {
        nuevaPagina: true,
        texto: () => {
            let estadoRuido = stats.ruido_salida
                ? `Los alaridos se acercan rápido desde el instituto y desde la plaza. El ruido los marcó en la oscuridad.`
                : `La salida limpia les dio unos segundos de ventaja. El caos hierve en la plaza, pero todavía nadie los vio.`;

            let bloqueDamian = "";
            if (stats.aliados.damian) {
                let regalo = (stats.uso_fuego || !stats.ruido_salida)
                    ? ` Antes de irse saca de su mochila un <b>power bank cargado y una navaja chica</b> y te los pasa al pecho. —Tenés cabeza fría, profe. Ojalá llegues a tu casa.`
                    : "";
                bloqueDamian = `<br><br><b>Damián</b> da dos pasos hacia calle Córdoba mirando las sombras.<br>—Hasta acá llego con ustedes, profe —dice seco—. Mi casa queda para Villa Sarita; si voy al sur no vuelvo más.${regalo}<br>En dos segundos desaparece corriendo hacia el norte pegado a las persianas.`;
            }

            let listaRestante = listarAliados(true, false);

            let opcionesMental = [];
            if (stats.aliados.enzo) {
                opcionesMental.push(`—¡Vamos a mi Fiorino, profe! Está acá a cuadra y media sobre Córdoba pasando el California —te apura <b>Enzo</b>—. Entramos todos atrás y salimos derecho para <b>la Avenida Las Heras</b>.`);
            }
            if (stats.aliados.fernando && stats.salida_tipo === "oratorio") {
                opcionesMental.push(`—Yo vivo a dos cuadras de la entrada del Aeroclub, profe —susurra <b>Fernando</b> apretando su Biblia—. Si van para <b>la Avenida Las Heras</b>, me dejan en la entrada del barrio.`);
            }

            let reflexionGaleria = `A la vez, mirás cruzando Ayacucho hacia la boca oscura de la <b>Galería Vía del Sol</b>: también está la opción de meterse ahí en bloque para cortar hasta la <b>Axion de San Lorenzo y La Rioja</b>, buscar agua, resguardo o algún vehículo si la calle se cierra.`;

            return `${estadoRuido}${bloqueDamian}<br><br>
            Quedás en la vereda con ${listaRestante}.<br><br>
            ${opcionesMental.length ? opcionesMental.join("<br><br>") + "<br><br>" : ""}${reflexionGaleria}<br><br>
            Y a pocos metros, doblando en La Rioja, sabés que sigue estacionada tu <b>Rouser P150</b>. En la moto no entran todos; correr hacia ella significa dejar atrás a los chicos y a cualquiera que confió en vos.`;
        },
        opciones: () => {
            let botones = [];
            if (stats.aliados.enzo) {
                botones.push({
                    texto: "“¡Vamos todos a tu Fiorino, Enzo! Pegados a la pared por Córdoba”.",
                    destino: "grupo_fiorino_cordoba",
                    accion: () => { cerrarDespedidaDamian(); }
                });
            }
            botones.push({
                texto: "“Crucemos juntos por la Galería Vía del Sol hasta la Axion. Nadie se suelta”.",
                destino: "grupo_axion",
                accion: () => { cerrarDespedidaDamian(); }
            });
            botones.push({
                texto: () => `Soltar al grupo y correr ${p("solo", "sola")} hacia tu Rouser P150 sobre calle La Rioja.`,
                destino: "sigilo_motos",
                accion: () => {
                    cerrarDespedidaDamian();
                    stats.abandono_grupo = true;
                    stats.moral -= 20;
                    stats.culpa += 30;
                    if (stats.aliados.fernando) stats.fernando_estado = "desconocido";
                    stats.aliados = { enzo: false, milagros: false, damian: false, sofia: false, fernando: false };
                }
            });
            return botones;
        }
    },

    // --- SUB-RAMA 2A: LA FIORINO DE ENZO ---
    grupo_fiorino_cordoba: {
        nuevaPagina: true,
        accion: () => { stats.vehiculo = "fiorino"; },
        texto: () => {
            let atras = ["<b>Sofía</b>"];
            if (stats.aliados.milagros) atras.push("<b>Milagros</b>");
            if (stats.aliados.fernando) atras.push("<b>Fernando</b>");
            let quienesAtras = atras.length > 1
                ? atras.slice(0, -1).join(", ") + " y " + atras[atras.length - 1]
                : atras[0];

            let posturaAcompanante = nombreArmaEnMano()
                ? `Vos te sentás en el asiento del acompañante empuñando ${nombreArmaEnMano()}.`
                : `Vos te sentás en el asiento del acompañante con las manos vacías y la traba de la puerta bajada.`;

            return `Corren en fila india por calle Córdoba pegados a las vidrieras apagadas. Al pasar la esquina del súper California, un grupo de saqueadores huye perseguido por una figura altísima de pelo negro mugriento que avanza a saltos imposibles. Aprovechan la confusión para cruzar la bocacalle.<br><br>
            A mitad de cuadra, semioculta detrás de un contenedor, está la <b>Fiat Fiorino blanca</b> de Enzo, abollada de obra.<br><br>
            —¡Atrás, rápido! —grita abriendo las puertas traseras. ${quienesAtras} se tiran entre baldes de albañil y una pala. ${posturaAcompanante} Enzo gira la llave; el motor gasolero tose dos veces...<br><br>
            <i>¡PUM!</i><br><br>
            Un cuerpo rabioso cae desde el techo de un auto directo sobre el parabrisas, astillando el vidrio en telaraña. El motor ruge al fin. Enzo mete primera y acelera raspando un tacho metálico que despega a la bestia por el costado.<br><br>
            Salen disparados hacia <b>Avenida Corrientes</b> y doblan al sur por callejones internos para caer limpio sobre <b>la Avenida Las Heras</b>.`;
        },
        opciones: [{ texto: "Afirmarte del tablero rumbo a la Avenida Las Heras.", destino: "fiorino_patrulla" }]
    },
    fiorino_patrulla: {
        nuevaPagina: true,
        texto: `A dos cuadras de <b>la Avenida Las Heras</b>, las luces bajas iluminan una patrulla Hilux de la Policía de Misiones incrustada contra un tapial. En el asfalto yace un oficial sin vida con su radio escupiendo estática y su <b>pistola 9mm</b> intacta en la funda.<br><br>
        Arriba, entre las ramas bajas de un lapacho sobre la camioneta, se escucha un crujido pesado. Algo enorme se acomoda para saltar.<br><br>
        —¿Qué hacemos, profe? —pregunta Enzo bajando un cambio—. Si frenamos capaz nos salta ese bicho, pero un fierro y la radio nos pueden salvar más adelante.<br><br>
        <b>Sofía</b> asoma la cabeza desde atrás. —Si frenás cinco segundos te cubro desde la puerta, profe.`,
        opciones: [
            {
                texto: "“¡Frená y dejala en marcha!” Bajar rápido por la 9mm y la radio con cobertura de Sofía.",
                destino: "fiorino_saqueo_policia",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "“¡No frenes, seguí por el costado!” Esquivar la patrulla directo hacia la Avenida Las Heras.",
                destino: () => destinoRutaGrupo(),
                accion: () => { stats.estrategia += 5; stats.prudente += 1; }
            }
        ]
    },
    fiorino_saqueo_policia: {
        nuevaPagina: true,
        accion: () => {
            aplicarUnaVez("fiorino_saqueo", () => {
                stats.pistola = true;
                stats.radio = true;
                stats.combate += 10;
                stats.asedio += 10;
            });
        },
        texto: () => {
            let fuenteLuz = stats.linterna ? "de su celular" : "de su linterna";
            return `Enzo clava los frenos. Saltás con la puerta abierta hacia el oficial mientras <b>Sofía</b> encandila la copa del lapacho con la luz ${fuenteLuz}.<br><br>
            Arrancás la radio y sacás la 9mm con manos temblorosas. Del parlante sale una voz quebrada: <i>«...las balas al cuerpo no los frenan, apunten a la cabeza...»</i>.<br><br>
            —¡Profe, salta! —grita Sofía.<br><br>
            Una masa peluda cae hundiendo el capó de la Hilux. Te tirás adentro justo cuando Enzo acelera quemando cubiertas; las uñas rayan la chapa lateral antes de quedar atrás en la noche.`;
        },
        opciones: [{ texto: "Retomar el camino por la Avenida Las Heras.", destino: () => destinoRutaGrupo() }]
    },

    // --- SUB-RAMA 2B: GALERÍA Y AXION EN GRUPO ---
    grupo_axion: {
        nuevaPagina: true,
        accion: () => {
            aplicarUnaVez("grupo_axion", () => {
                if (!stats.martillo_en_mano && stats.arma_aula !== "cano" && stats.arma_aula !== "extintor") {
                    stats.arma = "llave_inglesa";
                    stats.combate += 10;
                }
                stats.suministros_axion = true;
                stats.suministros += 10;
            });
        },
        texto: () => {
            let notaFernandoRelojero = stats.aliados.fernando ? ` y al ver a Fernando detrás tuyo` : "";
            let fuerzaChapa = stats.aliados.enzo
                ? (stats.prota === "f" ? `<b>Enzo</b> fuerza la chapa de servicio con una llave inglesa pesada mientras vos sostenés el marco` : `Entre vos y <b>Enzo</b> fuerzan la chapa de servicio con una llave inglesa pesada`)
                : `Con palanca paciente logran ceder la chapa de servicio usando una llave inglesa que te presta el relojero`;
            let luzSofia = stats.linterna ? `la linterna de su celular` : `su linterna`;
            let notaFernandoViaje = stats.aliados.fernando
                ? ` <b>Fernando</b> saluda al relojero con un apretón cansado y te confirma en voz baja que sigue con ustedes hasta la entrada del Aeroclub.`
                : "";
            let urgencia = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `Cada minuto ${p("encerrado", "encerrada")} acá adentro te tortura pensando en ${textoFamiliaPareja()}.`
                : `Esperar al sol es más seguro, pero salir ahora evita quedar atrapados si la horda vuelve a probar las persianas.`;

            return `Cruzan Ayacucho en bloque compacto y se meten en la <b>Galería Vía del Sol</b>. A veinte metros aparecen sombras corriendo desde San Lorenzo, pero antes de que los vean una puerta lateral se entreabre: es el <b>viejo relojero</b> de la galería, que te conoce hace años de cruzarte enfrente del Montoya. Apenas escucha a los chicos decirte “profe”${notaFernandoRelojero}, los mete detrás del mostrador mientras la jauría pasa de largo.<br><br>
            En el fondo, ${fuerzaChapa} y caen todos dentro del pasillo trasero del <b>Spot! de la Axion</b>. Entre todos terminan de bajar las persianas abolladas sobre La Rioja y las traban con exhibidores de aceite.<br><br>
            Mientras reparten agua, Sofía alumbra el depósito con ${luzSofia} mientras la cubrís. Detrás de unos cajones encuentran a un playero del turno noche aplastado bajo una estantería caída durante el primer saqueo, ya sin vida. En silencio rescatan un <b>botiquín completo</b> y un <b>bidón de nafta de 20 litros</b>.<br><br>
            El relojero se deja caer contra el mostrador.${notaFernandoViaje}<br>
            —Afuera es un matadero. Hay que esperar a que aclare —murmura sacando unas llaves viejas—. Atrás tengo mi <b>Ford F-100</b> cargada. Si esperan al amanecer se la llevan para llegar a sus casas.<br><br>
            Tu mente vuelve a tu casa de madera en <b>Aeroclub</b>. ${urgencia}`;
        },
        opciones: [
            {
                texto: "“No podemos esperar al sol, maestro. Prestame las llaves de la F-100 ahora mismo”.",
                destino: "axion_grupo_noche",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "“Tenés razón. Nos turnamos para vigilar y salimos en la F-100 con la primera luz del viernes”.",
                destino: "axion_grupo_amanecer",
                accion: () => { stats.prudente += 1; }
            }
        ]
    },
    axion_grupo_noche: {
        nuevaPagina: true,
        accion: () => {
            stats.vehiculo = "f100";
            stats.moral += 10;
            stats.asedio += 15;
        },
        texto: `El relojero lee la urgencia en tus ojos y te arroja las llaves de la <b>Ford F-100</b>.<br>
        —Dios te acompañe, profe. Cuidá a esos gurises.<br><br>
        Suben todos a la cabina ancha y la caja. El motor V8 brama como un trueno; dos criaturas saltan desde la esquina sobre los guardabarros, pero el paragolpes de hierro de la camioneta las barre sin perder fuerza. Salís a calle La Rioja, cruzás Avenida Corrientes y tomás los callejones hacia <b>la Avenida Las Heras</b>.`,
        opciones: [{ texto: "Mantener el rumbo hacia la Avenida Las Heras.", destino: "axion_grupo_patrulla" }]
    },
    axion_grupo_amanecer: {
        nuevaPagina: true,
        accion: () => {
            stats.vehiculo = "f100";
            stats.salud = 100;
            stats.estrategia += 10;
            if (stats.vinculo !== "soltero") stats.culpa += 15;
        },
        texto: () => {
            let noche = stats.vinculo === "soltero"
                ? `Dormitás dos horas mientras Sofía hace guardia. A las cuatro de la mañana revisás el celular: la señal murió por completo.`
                : `No pegás un ojo pensando en ${textoFamiliaPareja()} en la casa de madera. A las tres de la madrugada, tus mensajes de WhatsApp dejan de salir: las redes acaban de morir.`;

            return `La madrugada del viernes dentro de la Axion se hace eterna. Los gritos afuera se apagan de a poco hasta dejar una Posadas muda.<br><br>
            ${noche}<br><br>
            A las 6:00 AM, el relojero les abre el portón trasero y te entrega las llaves de su <b>Ford F-100</b>. Arrancan el motor V8 con la primera claridad del día y cruzan Corrientes esquivando autos abandonados rumbo a <b>la Avenida Las Heras</b>.`;
        },
        opciones: [{ texto: "Avanzar hacia la Avenida Las Heras.", destino: "axion_grupo_patrulla" }]
    },
    axion_grupo_patrulla: {
        nuevaPagina: true,
        texto: `A dos cuadras de <b>la Avenida Las Heras</b>, frenás un poco el ritmo al ver una patrulla Hilux policial incrustada contra un tapial. En el asfalto yace un oficial sin vida; la radio de su cinto escupe estática y su <b>pistola 9mm</b> sigue en la funda.<br><br>
        Entre las ramas bajas del lapacho que cuelga sobre la Hilux se escucha un crujido pesado.<br><br>
        <b>Sofía</b> te mira desde el asiento de al lado. —Si frenás cinco segundos bajamos juntos por esa pistola y la radio, profe. Pero lo que está arriba nos escuchó llegar.`,
        opciones: [
            {
                texto: "Frenar en seco con el motor en marcha y bajar rápido por la 9mm y la radio con Sofía.",
                destino: "axion_grupo_saqueo_policia",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "Pasar de largo por el costado sin frenar. No vale arriesgar a todos acá.",
                destino: () => destinoRutaGrupo(),
                accion: () => { stats.prudente += 1; stats.estrategia += 5; }
            }
        ]
    },
    axion_grupo_saqueo_policia: {
        nuevaPagina: true,
        accion: () => {
            aplicarUnaVez("axion_grupo_saqueo", () => {
                stats.pistola = true;
                stats.radio = true;
                stats.combate += 10;
                stats.asedio += 10;
            });
        },
        texto: () => {
            let fuenteLuz = stats.linterna ? "de su celular" : "de su linterna";
            return `Clavás los frenos de la F-100 y saltás hacia el oficial mientras <b>Sofía</b> encandila el lapacho con la luz ${fuenteLuz}. Arrancás la radio y la <b>9mm</b> de la funda justo cuando una sombra peluda se desprende de las ramas aplastando el capó de la Hilux.<br><br>
            Vuelven de un salto a la cabina y pisás el acelerador a fondo dejando atrás el chillido furioso de la criatura.`;
        },
        opciones: [{ texto: "Encarar por la Avenida Las Heras hacia el sur.", destino: () => destinoRutaGrupo() }]
    },

    // --- CIERRE GRUPAL: QUARANTA, DESPEDIDA DE FERNANDO Y AEROCLUB ---
    dilema_milagros_quaranta: {
        nuevaPagina: true,
        texto: () => {
            let notaFamilia = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `Tu casa de madera en Aeroclub está a cinco minutos para el otro lado. Cada minuto que gastás acá los deja solos.<br><br>`
                : "";
            let volante = stats.vehiculo === "fiorino"
                ? `<b>Enzo</b> aprieta el volante mirándote de reojo. —Vos mandás, profe. Si querés tiramos una corrida hasta allá, pero nos jugamos el cuero.`
                : `Apretás el volante de la F-100 sintiendo vibrar el motor. La decisión es solo tuya.`;

            return `Llegan al cruce de <b>la Avenida Las Heras y Quaranta</b>. A la izquierda empieza el acceso a tu barrio, <b>Aeroclub</b>. A la derecha, siguiendo Quaranta, queda <b>Itaembé Miní</b>, donde vive la familia de Milagros.<br><br>
            <b>Milagros</b> se inclina hacia adelante con los ojos llenos de lágrimas.<br>
            —Profe, por favor... estamos a diez minutos de mi casa —te ruega—. Mi mamá y mi hermanito están solos allá. Acercame hasta la entrada aunque sea.<br><br>
            Quaranta tiene columnas de humo negro a lo lejos y autos atravesados. Pero sabés que desde Aeroclub también se puede cortar hacia Itaembé Miní por las <b>calles internas de tierra</b> cuando calme todo.<br><br>
            ${notaFamilia}${volante}`;
        },
        opciones: [
            {
                texto: () => {
                    let orden = stats.vehiculo === "fiorino" ? "Doblá para Itaembé Miní ahora." : "Vamos para Itaembé Miní ahora.";
                    return `“${orden} No la vamos a dejar tirada”. Acercar a Milagros a su casa.`;
                },
                destino: "desvio_milagros",
                accion: () => { stats.milagros_llevada_jueves = true; }
            },
            {
                texto: "“Quaranta está cortada, Milagros. Vení a Aeroclub y mañana temprano cortamos por las calles internas de tierra”.",
                destino: () => destinoPostQuaranta(),
                accion: () => {
                    stats.milagros_llevada_jueves = false;
                    stats.culpa += 15;
                    stats.estrategia += 5;
                    stats.prudente += 1;
                }
            }
        ]
    },
    desvio_milagros: {
        nuevaPagina: true,
        accion: () => {
            stats.aliados.milagros = false;
            stats.moral += 20;
            stats.asedio += 10;
            stats.suministros += 5;
        },
        texto: `Doblan por Quaranta esquivando un colectivo atravesado y se meten por las calles de <b>Itaembé Miní</b> a los saltos. Dos infectados intentan colgarse de la caja, pero un volantazo seco los despega contra un poste.<br><br>
        Frenan frente a un portón de rejas bajas. La madre y el hermano mayor de Milagros salen corriendo con un machete; están sanos y salvos. <b>Milagros</b> te aprieta el antebrazo con los ojos húmedos.<br><br>
        —Gracias, profe... no me voy a olvidar nunca de esto —dice antes de correr adentro y cerrar el portón.<br><br>
        Antes de que arranquen, su hermano les alcanza por la ventanilla una bolsa con <b>latas de conserva y alcohol puro</b>. Pegan la vuelta en U quemando goma de regreso hacia <b>Aeroclub</b>.`,
        opciones: [{ texto: "Acelerar rumbo a tu casa en el Aeroclub.", destino: () => destinoPostQuaranta() }]
    },
    despedida_fernando_aeroclub: {
        nuevaPagina: true,
        texto: `Doblan por el acceso de tierra del <b>barrio Aeroclub</b>. Todavía faltan diez cuadras hasta tu casa, pero <b>Fernando</b> golpea despacio la chapa desde atrás.<br><br>
        —Acá mismo, profe. A dos cuadras para la derecha está mi casa —dice cuando frenan un segundo junto a una esquina oscura.<br><br>
        Baja con su Biblia gastada apretada contra el pecho. No lleva encima más que sus llaves y su fe.<br><br>
        —Gracias por no dejarme atrás en el Montoya, profe. Que Dios cubra tu casa —murmura mirando de reojo los tapiales oscuros de su cuadra—. Ojalá no me cruce con nada en estos doscientos metros.`,
        opciones: () => {
            let botones = [];
            let oferta = obtenerArmaParaFernando();
            if (oferta.tiene) {
                botones.push({
                    texto: `Estirarle ${oferta.nombre} por la ventanilla: “Llevate esto, Fernando. La fe salva el alma, pero un fierro ayuda a llegar a la puerta”.`,
                    destino: "llegada_aeroclub_grupo",
                    accion: () => {
                        oferta.quitar();
                        stats.moral += 20;
                        stats.fernando_estado = "aeroclub_armado";
                        stats.aliados.fernando = false;
                    }
                });
            }
            botones.push({
                texto: oferta.tiene
                    ? "Despedirlo sin entregar armas: “Cuidate mucho, Fernando, andá pegado a los muros. Necesito todo para defender mi casa”."
                    : "Despedirlo con un apretón de manos firme: “Cuidate mucho, Fernando, andá pegado a los muros”.",
                destino: "llegada_aeroclub_grupo",
                accion: () => {
                    if (oferta.tiene) stats.culpa += 10;
                    stats.fernando_estado = "aeroclub_desarmado";
                    stats.aliados.fernando = false;
                }
            });
            return botones;
        }
    },
    llegada_aeroclub_grupo: {
        nuevaPagina: true,
        texto: () => {
            let nombreVehiculo = stats.vehiculo === "fiorino" ? "la Fiorino de Enzo" : "la Ford F-100";
            let unVehiculo = stats.vehiculo === "fiorino" ? "una Fiat Fiorino" : "una Ford F-100";

            let combateEntrada = "";
            let arma = nombreMejorArmaEnMano();
            if (stats.aliados.enzo) {
                let armaEnzo = stats.vehiculo === "fiorino" ? "la pala de obra" : "un fierro pesado de la caja";
                if (arma) {
                    combateEntrada = `<b>Enzo</b> baja de un salto con ${armaEnzo} y barre las piernas del primero mientras vos rematás al segundo con ${arma}.`;
                } else {
                    combateEntrada = `En lugar de frenar de golpe, usás el frente de ${nombreVehiculo} para derribar al primero mientras <b>Enzo</b> baja con ${armaEnzo} para frenar al segundo y despejar la entrada hasta la puerta.`;
                }
            } else {
                combateEntrada = `Usás el paragolpes de hierro de la F-100 para barrer al primero hacia la zanja y, aprovechando el envión, <b>Sofía</b> y vos ganan la entrada de tu terreno antes de que el segundo se incorpore.`;
            }

            let reencuentro = "";
            if (stats.vinculo === "familia") {
                if (stats.pareja_gen === "m") {
                    reencuentro = `—¡Soy yo, abrí! —gritás. <b>${stats.nom_pareja}</b> destraba el pasador empuñando un cuchillo grande, pálido y en alerta; al ver a tus alumnos detrás tuyo abre paso rápido sin preguntar y vuelve a trabar la puerta. <b>${stats.nom_hijo}</b> sale de abajo de la mesa y corre a abrazarte. Llegaste a tiempo.`;
                } else {
                    reencuentro = `—¡Soy yo, abrí! —gritás. <b>${stats.nom_pareja}</b> abre temblando y hace pasar de inmediato a tus alumnos detrás tuyo. <b>${stats.nom_hijo}</b> sale de abajo de la mesa y se aferra a tus piernas. Los abrazás con toda tu alma. Llegaste a tiempo.`;
                }
            } else if (stats.vinculo === "pareja") {
                if (stats.pareja_gen === "m") {
                    reencuentro = `—¡Soy yo! —gritás. <b>${stats.nom_pareja}</b> abre pálido y tenso con un cuchillo en la mano, hace pasar rápido al pequeño grupo y cierra con todos los cerrojos antes de abrazarte fuerte. Llegaste a tiempo.`;
                } else {
                    reencuentro = `—¡Soy yo! —gritás. <b>${stats.nom_pareja}</b> abre con un cuchillo tembloroso y te abraza con alivio mientras hace pasar al grupo. Llegaste a tiempo.`;
                }
            } else {
                reencuentro = `Abrís con tus llaves, hacés entrar rápido a los chicos y pasás todos los cerrojos apoyando un mueble pesado contra la hoja.`;
            }

            let reaccionEnzoMuro = stats.aliados.enzo
                ? `<b>Enzo</b> se queda callado unos segundos mirando por la ventana el pasto abierto y luego te mira con una mezcla de respeto y alivio de no estar solo lejos de los suyos.<br>—Yo levanto paredes desde los dieciséis años, profe —dice firme—. No tengo a dónde volver en el centro y mi familia está lejos. Si me dejan quedarme acá, mañana temprano salimos con ${nombreVehiculo} a buscar ladrillos, arena y cemento en algún corralón y cerramos este terreno antes de que vuelva a anochecer.`
                : `Afuera quedó estacionada <b>${unVehiculo}</b>: al menos tenés un vehículo grande para ir mañana a saquear ladrillos y cemento de un corralón.`;

            let extras = [];
            if (stats.aliados.sofia) {
                extras.push(`<b>Sofía</b> ya acomoda en silencio las provisiones y el botiquín sobre la mesa para organizar turnos de guardia.`);
            }
            if (stats.aliados.milagros) {
                extras.push(`<b>Milagros</b> se sienta pegada a la ventana mirando hacia los caminos oscuros que cortan rumbo a Itaembé Miní; aprieta su celular esperando que vuelvan a entrar los mensajes de su mamá, prometiendo ayudar apenas aclare y puedan ir a buscarla.`);
            }

            return `Entran a las calles de tierra del <b>barrio Aeroclub</b> levantando polvo colorado. Frenan ${nombreVehiculo} sobre el pasto frente a tu <b>casa prefabricada de madera</b>. Dos vecinos transfigurados salen bramando de la zanja de enfrente, pero esta vez no estás ${p("solo", "sola")}.<br><br>
            ${combateEntrada}<br><br>
            ${reencuentro}<br><br>
            Adentro cae un silencio denso. Te apoyás contra la mesa mirando las paredes finitas de machimbre y el terreno abierto de <b>30 de frente por 35 de fondo</b>.<br><br>
            —Esta casa es una caja de fósforos —decís en voz alta, frotándote la cara—. Hace meses que tenía que levantar el muro perimetral y nunca me dio la plata. Si no cerramos el terreno mañana, acá no aguantamos ni dos días.<br><br>
            ${reaccionEnzoMuro}${extras.length ? "<br><br>" + extras.join("<br><br>") : ""}`;
        },
        opciones: [{ texto: "Cerrar la primera noche.", destino: "fase_2_muro" }]
    },

    // ========================================================================
    // CIERRE DEL CAPÍTULO I — REFLEXIÓN INTERNA (VIERNES A LA MADRUGADA)
    // ========================================================================
    fase_2_muro: {
        nuevaPagina: true,
        texto: () => {
            // 1. Perfil interno según stats ocultos
            let rasgo = "";
            if (stats.culpa >= 30) {
                rasgo = `estos tres días te dejaron un peso amargo en el pecho que no sabés si se lava con agua. Sobreviviste tomando decisiones duras, pero el costo de haber dejado gente atrás te quema por dentro`;
            } else if (stats.combate >= 20) {
                rasgo = `cuando el mundo se quebró descubriste una dureza combativa que no sabías que tenías tan a flor de piel. No te congelaste: respondiste de frente`;
            } else if (stats.temerario > stats.prudente + 1) {
                rasgo = `todo esto te empujó a volverte ${p("temerario", "temeraria")}, apostando al impulso antes que a la espera. Por ahora te mantuvo con vida, pero sabés que la suerte no dura para siempre`;
            } else if (stats.estrategia >= 25 || stats.prudente > stats.temerario) {
                rasgo = `la cabeza fría y la prudencia fueron tu verdadero escudo. Pensaste antes de moverte, leíste el peligro y eso te trajo hasta acá`;
            } else if (stats.moral >= 100) {
                rasgo = `a pesar del horror, no perdiste quién sos. Elegiste cargar con el peso de los demás cuando lo más fácil era mirar para otro lado`;
            } else {
                rasgo = `hiciste lo que pudiste con lo que tenías a mano, improvisando entre el miedo y el instinto de llegar a casa`;
            }

            // 2. Estado físico
            let cuerpo = stats.salud >= 90
                ? `Por suerte tu cuerpo aguantó entero: te duelen los músculos de correr y cargar tensión, pero no tenés heridas graves.`
                : `Te palpás las costillas doloridas bajo la remera: el golpe que te llevaste en el Montoya te recuerda al respirar que no sos invencible y que vas a necesitar cuidarte si mañana toca trabajar duro.`;

            // 3. Abandono del grupo (WhatsApp sin respuesta)
            let bloqueAbandono = "";
            if (stats.abandono_grupo) {
                bloqueAbandono = `<br><br>Antes de apoyar el celular sobre la mesada, abrís el chat del curso y escribís con los dedos pesados: <i>“¿Lograron salir? ¿Alguien llegó a su casa?”</i>. Apretás enviar. El mensaje queda congelado con el ícono de un relojito gris. <i>¿Por qué no los ayudé?</i>, te preguntás mirando la pantalla muda. Jamás va a llegar; jamás vas a tener respuesta.`;
            }

            // 4. Fernando y Milagros
            let notasPersonas = [];
            if (stats.fernando_estado === "aeroclub_armado") {
                notasPersonas.push(`Pensás en <b>Fernando</b> caminando aquellas dos cuadras con el arma que le diste; ojalá haya alcanzado a cerrar su portón.`);
            } else if (stats.fernando_estado === "aeroclub_desarmado") {
                notasPersonas.push(`Pensás en <b>Fernando</b> caminando desarmado en la oscuridad hacia su casa con solo su Biblia, y rogás que haya llegado entero.`);
            } else if (stats.fernando_estado === "montoya_murio") {
                notasPersonas.push(`Todavía te resuena el estallido del blindex detrás de <b>Fernando</b> en el Montoya.`);
            }

            if (stats.milagros_llevada_jueves === true) {
                notasPersonas.push(`Al menos <b>Milagros</b> duerme esta noche abrazada a su mamá y a su hermano en Itaembé Miní.`);
            } else if (stats.milagros_llevada_jueves === false) {
                notasPersonas.push(`Del otro lado del tabique escuchás a <b>Milagros</b> dar vueltas sin poder dormir, mirando su celular muerto esperando el amanecer para ir a Itaembé Miní. Una punzada fría en el estómago te hace preguntarte si haberla convencido de esperar hasta mañana no habrá sido un error que nunca te va a perdonar.`);
            }

            let aliadosNombres = [];
            if (stats.aliados.enzo) aliadosNombres.push("Enzo");
            if (stats.aliados.sofia) aliadosNombres.push("Sofía");
            if (stats.aliados.milagros) aliadosNombres.push("Milagros");
            let companiaCasa = aliadosNombres.length
                ? `No estás ${p("solo", "sola")} en esta casa: afuera espera el transporte y adentro descansan ${aliadosNombres.join(", ")}.`
                : `Te toca encarar lo que viene con tus propias manos.`;

            return `<h2 style='text-align:center; font-family:Cinzel, serif; color:#c4995c;'>FIN DEL CAPÍTULO I<br><span style='font-size:1.1rem; color:#a36b6b;'>EL ESTALLIDO</span></h2>
            <b>Viernes, 04:40 hs. Barrio Aeroclub, Posadas.</b><br><br>
            Te metés un minuto bajo el agua fría de la ducha para sacarte el olor a humo, polvo colorado y sangre seca. Al salir, agarrás el celular: arriba, donde hasta hace unas horas aparecía el 4G, ahora solo dice <i>“Sin servicio”</i>. Las redes sociales murieron. La radio policial —si la trajiste— o la vieja FM de la cocina solo escupen estática blanca. En menos de tres días desde aquel video del martes y la noche cerrada en El Alcázar, el brote saltó las fronteras: cayeron las comunicaciones, el gobierno provincial, el nacional y el orden entero del mundo afuera.<br><br>
            Te sentás un momento junto a la ventana en penumbra y repasás quién sos ahora, <b>${nombreProta()} Caserez</b>. Todo esto que pasó te demuestra que ${rasgo}. ${cuerpo} ${companiaCasa}${notasPersonas.length ? " " + notasPersonas.join(" ") : ""}${bloqueAbandono}<br><br>
            El cielo al este empieza a clarear apenas sobre los techos bajos de Aeroclub. Mirás las paredes de madera de tu casa. Hoy empieza la batalla por levantar el muro.<br><br>
            <p style='text-align:center; font-style:italic; color:#a36b6b;'>Próximamente: Capítulo II — El Muro de Aeroclub.</p>`;
        },
        opciones: [{ texto: "VOLVER A LA PORTADA", destino: "tapa" }]
    }
};

// ============================================================================
// 3. MOTOR DE RENDERIZADO
// ============================================================================
function cargarEscena(id, desdeGuardado = false) {
    let idReal = typeof id === "function" ? id() : id;
    const escenaActual = escenas[idReal];

    if (!escenaActual) {
        console.error("Escena no encontrada:", idReal);
        return;
    }

    if (escenaActual.accion && !desdeGuardado) {
        escenaActual.accion();
    }

    // Guarda automáticamente en cualquier escena viva (no sobrescribe en tapa, cita ni pantallas de muerte)
    if (idReal !== "tapa" && idReal !== "presentacion" && !escenaActual.esMuerte) {
        guardarPartida(idReal);
    }

    const contenedorHistoria = document.getElementById("historia");
    const contenedorOpciones = document.getElementById("opciones");

    contenedorOpciones.innerHTML = "";

    let textoMostrar = typeof escenaActual.texto === "function" ? escenaActual.texto() : escenaActual.texto;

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

    if (escenaActual.opciones) {
        let opcionesArreglo = typeof escenaActual.opciones === "function" ? escenaActual.opciones() : escenaActual.opciones;

        opcionesArreglo.forEach(opcion => {
            const boton = document.createElement("button");
            boton.innerText = typeof opcion.texto === "function" ? opcion.texto() : opcion.texto;
            boton.className = "boton-decision";

            boton.onclick = () => {
                if (opcion.guardarDatos) opcion.guardarDatos();
                if (opcion.accion) opcion.accion();
                cargarEscena(opcion.destino, !!opcion.desdeGuardado);
            };

            contenedorOpciones.appendChild(boton);
        });
    }
}

// 4. Iniciar el juego
cargarEscena("tapa");