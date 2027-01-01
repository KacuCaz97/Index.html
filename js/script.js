// @ts-nocheck

// ============================================================================
// YVY MARÃEY — ¿LA TIERRA SIN MAL?
// Prólogo + Capítulos I a IV (Martes, Miércoles y Jueves)
// ============================================================================

// ============================================================================
// BLOQUE 1: ESTADO GLOBAL, GUARDADO, HELPERS, CREACIÓN Y PRÓLOGO (MARTES)
// ============================================================================

let stats = {};

const CLAVE_GUARDADO = "yvy_maraey_save_v3";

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
        asedio: 0,
        linaje: "",
        // Inventario y equipo
        martillo_en_mochila: false,
        martillo_en_mano: false,
        arma: "",                // "llave_inglesa", "destornillador"
        arma_aula: "",           // "cano", "trincheta", "extintor"
        pistola: false,
        radio: false,
        alcohol: false,
        linterna: false,
        suministros_axion: false,
        celular_perdido: false,
        vehiculo: "",            // "rouser", "zanella", "fiorino", "f100", "pie"
        llego_de_dia: false,
        // Identidad y vínculos
        prota: "m",
        nom_prota: "",
        nom_apellido: "Caserez",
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
        fernando_estado: "desconocido", // "desconocido", "montoya_escondido", "montoya_murio", "aeroclub_armado", "aeroclub_desarmado"
        milagros_llevada_jueves: null,  // true (familia viva), false (postergada -> tragedia Cap 2), null (no viajó)
        abandono_grupo: false,
        origen_patio: "",               // "rama2" o "rama3"
        salida_tipo: "",                // "porton", "buffet", "ventanales", "oratorio"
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

function parejaTexto(m, f) {
    return stats.pareja_gen === "m" ? m : f;
}

function nombreProta() {
    return stats.nom_prota || (stats.prota === "m" ? "Facundo" : "Lucía");
}

function apellidoProta() {
    return stats.nom_apellido || "Caserez";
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

function fraseExpuestosCasa() {
    if (stats.vinculo === "familia") {
        return `<b>${stats.nom_pareja}</b> y tu ${hijoTexto("hijo", "hija")} <b>${stats.nom_hijo}</b> están a cincuenta cuadras de acá, totalmente expuestos`;
    }
    return `<b>${stats.nom_pareja}</b> está a cincuenta cuadras de acá, totalmente ${parejaTexto("expuesto", "expuesta")}`;
}

// Contenedor principal de escenas (se llena bloque por bloque)
const escenas = {};

// ============================================================================
// ESCENAS DEL BLOQUE 1: PORTADA, CREACIÓN DE PERSONAJE Y PRÓLOGO (MARTES)
// ============================================================================
Object.assign(escenas, {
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
        animarOpciones: true,
        texto: `<div class="pantalla-capitulo">
            <div class="cap-etiqueta">PRÓLOGO</div>
            <h2 class="cap-titulo">EL CÓDICE DE LORETO</h2>
            <div class="cap-epigrafe">
                «Los siglos entierran la sangre, pero la tierra colorada nunca olvida lo que bebió».
            </div>
            <div class="cap-fuente">— Archivos de la Reducción de Loreto, 1641.</div>
        </div>`,
        opciones: [{ texto: "COMENZAR", destino: "creacion_1_genero" }]
    },

    creacion_1_genero: {
        nuevaPagina: true,
        texto: `Antes de que el mundo se acabe, tenés que definir quién sos y qué tenés que perder. Esta elección definirá tus motivaciones, tus miedos y tu resistencia psicológica.<br><br>
        <b>¿Cómo te identificás?</b>`,
        opciones: [
            {
                texto: "Soy un hombre",
                destino: "creacion_2_vinculo",
                accion: () => {
                    stats.prota = "m";
                    stats.combate = 5;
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
                    stats.agilidad = 13;
                    stats.estrategia = 15;
                }
            }
        ]
    },

    creacion_2_vinculo: {
        nuevaPagina: true,
        texto: `<b>¿Quién sos cuando te sacás el traje de docente?</b>`,
        opciones: [
            {
                texto: "Alguien de familia. Mi pareja y mi hijo/a son mi mundo entero.",
                destino: "creacion_3_pareja",
                accion: () => { stats.vinculo = "familia"; }
            },
            {
                texto: "Alguien con pareja. Compartimos la vida codo a codo.",
                destino: "creacion_3_pareja",
                accion: () => { stats.vinculo = "pareja"; }
            },
            {
                texto: () => stats.prota === "m"
                    ? "Un lobo solitario. Solo me preocupo por mí mismo y mi supervivencia."
                    : "Una loba solitaria. Solo me preocupo por mí misma y mi supervivencia.",
                destino: "nombres_input",
                accion: () => { stats.vinculo = "soltero"; }
            }
        ]
    },

    creacion_3_pareja: {
        nuevaPagina: true,
        texto: `<b>¿Tu pareja es...?</b>`,
        opciones: [
            {
                texto: "Un hombre",
                destino: () => stats.vinculo === "familia" ? "creacion_4_hijo" : "nombres_input",
                accion: () => { stats.pareja_gen = "m"; }
            },
            {
                texto: "Una mujer",
                destino: () => stats.vinculo === "familia" ? "creacion_4_hijo" : "nombres_input",
                accion: () => { stats.pareja_gen = "f"; }
            }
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
                ? `Antes de empezar, dale un nombre a tu historia para que el relato te reconozca.<br><br>`
                : `Tus vínculos son el ancla que te mantiene ${p("cuerdo", "cuerda")}. Dales una identidad para que la historia los recuerde.<br><br>`;

            let html = `${intro}
                        Tu nombre de pila:<br>
                        <input type='text' id='nomProta' placeholder='Tu nombre' class='input-rol'><br><br>
                        Tu apellido:<br>
                        <input type='text' id='nomApellido' value='Caserez' placeholder='Caserez' class='input-rol'>
                        <div style='font-size:0.9rem; font-style:italic; color:#a36b6b; margin-top:6px; margin-bottom:18px;'>
                            La historia principal gira en torno al linaje <b>Caserez</b>. Podés cambiarlo si querés, pero bajo tu propio riesgo: el Códice de 1641 no se hace cargo si perdés rigor histórico.
                        </div>`;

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
                    let inputApellido = document.getElementById("nomApellido");
                    if (inputApellido) {
                        stats.nom_apellido = inputApellido.value.trim() || "Caserez";
                    }
                    let inputP = document.getElementById("nomPareja");
                    if (inputP) stats.nom_pareja = inputP.value.trim() || "tu pareja";
                    let inputH = document.getElementById("nomHijo");
                    if (inputH) stats.nom_hijo = inputH.value.trim() || (stats.hijo_gen === "m" ? "tu hijo" : "tu hija");
                }
            }
        ]
    },

    // --- PRÓLOGO: MARTES — EL CÓDICE DE LORETO ---
    inicio: {
        nuevaPagina: true,
        musica: "cap2_siesta_chicharras.mp3",
        texto: () => `<b>Martes, 15:40 hs. Barrio Aeroclub, Posadas.</b><br><br>
        El tereré ya está lavado, pero no te importa. Afuera, la siesta en Posadas es un horno húmedo que anuncia tormenta, pero vos estás ${p("hipnotizado", "hipnotizada")} por la bronca frente a la pantalla de tu celular.<br><br>
        <div class="widget-live"><span class="punto-vivo"></span> EN VIVO — @colectivotierra.roja</div>
        Estás viendo un vivo de Instagram del «Colectivo Tierra Roja», una agrupación de activistas de redes que siempre te pareció puro humo y una falta de respeto total por el rigor histórico y la coherencia social. Ya los viste varias veces en marchas por el centro mezclando consignas distintas en la misma foto, con banderas indigenistas pero con imágenes del Che y pañuelos multicolores, más pendientes de la cámara que de entender qué están reclamando. Esta vez, cruzaron la línea: rompieron el alambrado de una zona de excavación restringida cerca de las ruinas de San Ignacio Miní.<br><br>
        En la pantalla, iluminados por un aro de luz a batería, están los cuatro de siempre. Mateo, el referente aniñado de Palermo que habla de «decolonización» y redistribución de la riqueza con la black card del padre y un teléfono carísimo en el bolsillo; su novia Yara, de rastas, bermudas tiro bajo y zapatillas VANS, sosteniendo la cámara cuidando el encuadre; Gael, quejándose del barro en sus borcegos importados y cuidando de no enganchar su remera de red con alguna rama; y Mía, de pelo largo y negro, la más «revolucionaria» con su remera de estrella roja que lleva escrito en fuertes letras amarillas “ABAJO EL IMPERIALISMO”, que acaba de forzar con una barreta una caja de madera podrida desenterrada del fango.`,
        opciones: [{ texto: "Seguir mirando el vivo", destino: "inicio_codice" }]
    },

    inicio_codice: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_siesta_chicharras.mp3",
        texto: `—¡Miren esto, chiques! —grita Mía, sacando un tomo grueso encuadernado en cuero enmohecido—. La Iglesia nos ocultó nuestras verdaderas energías ancestrales.<br><br>
        Gael le arranca el libro, que resulta ser el legendario <i>Códice de Loreto</i>, un registro censurado del siglo XVII que la academia creía perdido. Y lo empiezan a manosear como si fuera un folleto de supermercado.<br><br>
        —A ver qué dice la historia opresora... —Gael acerca el libro a la cámara de Yara y empieza a balbucear la caligrafía antigua con una pronunciación desastrosa—. «El año... de... nuestro señor...»<br><br>
        No podés tolerarlo más. Es un insulto.`,
        opciones: [{ texto: "Pausar el video y hacer zoom", destino: "inicio_lectura" }]
    },

    inicio_lectura: {
        nuevaPagina: true,
        musica: "cap2_siesta_chicharras.mp3",
        texto: () => `Pausás el video justo cuando la cámara hace un primer plano de la página. Tu formación profesional salta al instante. Para leer un manuscrito jesuítico del siglo XVII no podés balbucear como un nene de primaria, tenés que aplicar la clave de lectura.<br><br>
        Suspirás, frotándote la sien, y repasás mentalmente las reglas del castellano antiguo para traducir el texto antes de fulminarlos en los comentarios:<br>
        • La «f» inicial reemplaza a la «h» muda (así que <i>fervía</i> es hervía, o <i>fijo</i> es hijo).<br>
        • La «x» suena exactamente como nuestra «j» (<i>herexe</i> se lee hereje).<br>
        • Las letras «u» y «v» se intercambian caprichosamente (<i>deuorar</i> es devorar).<br>
        • Y esa vieja «ç» con cedilla se pronuncia simplemente como una «s».<br><br>
        Con el decodificador mental activado, entrecerrás los ojos, hacés zoom en la pantalla congelada y empezás a leer la caligrafía colonial con absoluta fluidez:<br><br>
        <div style="font-style: italic; font-size: 1.45rem; color: #d4c2a5; margin: 20px 0; padding: 15px; border-left: 3px solid #733c3c; background-color: rgba(0,0,0,0.2);">
        «Año de Nro. Señor de MDCXLI. El yelo de la sylva calaua los huessos. La pluvia caía inçessante, mientra vna espessa niebla se arrastraua por la ribera del Paraná, deuorando la escassa lumbre de nuestra lámpara.<br><br>
        Allí, do las aguas bramauan furiosas e negras, el herexe Ñamandú alçaua sus braços cubiertos de çeniza. A sus pies, en tres altares de piedra, yazían los cuerpos sin vida de los séptimos fijos varones. La sangre goteaua faza el barro. Con cada gota, el río feruía, e desde la escuridad, bestias pavorosas tomauan forma. El Lobizón e sus hermanos aguardauan el rompimiento del velo para deuorar nuestra Santa Yglesia.<br><br>
        Faziase menester vn sacrifiçio de sangre christiana para sellar la brecha. Quiso la providençia que allí se hallase el valeroso...»
        </div>
        El texto está borroneado por la humedad de los siglos. Solo se lee tu mismo apellido: <b>${apellidoProta()}</b>. Hacés un esfuerzo para descifrar el título o el nombre de pila que lo precede en el pergamino manchado. ¿Qué nombre lográs descifrar?`,
        opciones: () => [
            { texto: `«El Capitán ${apellidoProta()}»`, destino: "capitan" },
            { texto: `«El Padre ${apellidoProta()}»`, destino: "padre" },
            { texto: `«La conversa Araí ${apellidoProta()}»`, destino: "arai" },
            { texto: `«El Mercader ${apellidoProta()}»`, destino: "comerciante" },
            {
                texto: "Cerrar el video (no perder tiempo)",
                destino: "esceptico",
                accion: () => {
                    aplicarUnaVez("linaje_elegido", () => {
                        stats.linaje = "Escéptico";
                        stats.estrategia += 10;
                    });
                }
            }
        ]
    },

    capitan: {
        nuevaPagina: false,
        musica: "cap2_siesta_chicharras.mp3",
        texto: () => `Hacés zoom en la palabra. Dice claramente <i>«el Capitán ${apellidoProta()}»</i>. El texto antiguo continúa:<br>
        <div style="font-style: italic; font-size: 1.45rem; color: #d4c2a5; margin: 20px 0; padding: 15px; border-left: 3px solid #733c3c; background-color: rgba(0,0,0,0.2);">«...Comandante de nuestras miliçias. El Capitán, sin temor a las tenebras, desenvaynó su espada. Sabedor de que el azero non fiere a los demonios, el fidalgo se rebanó su propia mano ysquierda. Su sangre guerrera e bautizada regó las piedras, afogando el rito herexe e encadenando a las bestias a su propio linaxe.»</div>
        Soltás una risa irónica. Un miliciano rudo parando un apocalipsis chamánico. Te sentís extrañamente ${p("identificado", "identificada")} con esa determinación fría. Sin darte cuenta, tus pulgares escriben el comentario en el vivo con la precisión de quien sabe cómo empuñar algo pesado.`,
        accion: () => {
            aplicarUnaVez("linaje_elegido", () => {
                stats.linaje = "Miliciano";
                stats.combate += 5;
                stats.moral += 10;
            });
        },
        opciones: [{ texto: "Darle «Play» al video", destino: "la_transformacion" }]
    },

    padre: {
        nuevaPagina: false,
        musica: "cap2_siesta_chicharras.mp3",
        texto: () => `Hacés zoom en la palabra. Dice claramente <i>«el Padre ${apellidoProta()}»</i>. El texto antiguo continúa:<br>
        <div style="font-style: italic; font-size: 1.45rem; color: #d4c2a5; margin: 20px 0; padding: 15px; border-left: 3px solid #733c3c; background-color: rgba(0,0,0,0.2);">«...Sacerdote de nuestra orden. Careçiendo de la fuerça de los soldados, alçó su cruçifixo de plata como faro en la niebla. Rezando en latín, el buen Padre se interpuso ante el herexe. Apretando las espinas de vn rosario fasta sangrar, dexó caer sus gotas benditas sobre el altar. Su fe afogó a los demonios en el abismo del Paraná.»</div>
        Leés el texto y no podés evitar sentir un respeto solemne. Ese sacerdote usó el intelecto y el espíritu contra la brutalidad cruda. Te sentís extrañamente ${p("identificado", "identificada")} con esa sed de conocimiento para enfrentar la oscuridad.`,
        accion: () => {
            aplicarUnaVez("linaje_elegido", () => {
                stats.linaje = "Fe";
                stats.moral += 20;
            });
        },
        opciones: [{ texto: "Darle «Play» al video", destino: "la_transformacion" }]
    },

    arai: {
        nuevaPagina: false,
        musica: "cap2_siesta_chicharras.mp3",
        texto: () => `Hacés zoom en la palabra. Dice claramente <i>«la conversa Araí ${apellidoProta()}»</i>. El texto antiguo continúa:<br>
        <div style="font-style: italic; font-size: 1.45rem; color: #d4c2a5; margin: 20px 0; padding: 15px; border-left: 3px solid #733c3c; background-color: rgba(0,0,0,0.2);">«...Fija del proprio herexe Ñamandú, mas abraçada a la verdadera Fe. Ágil como la pantera, saltó de entre la espesura. Tomando el cuchillo de obsidiana de su padre, se cortó las venas sin dudar. Su sangre, del mesmo linaxe chamánico pero agora christiana, corrompió el rito desde su coraçón. Las bestias tornaron al abismo, clamando vengança sobre su ánima.»</div>
        El sacrificio te pone la piel de gallina. Una mujer usando su propia condena biológica para salvar la selva de su padre. Sentís una opresión en el pecho, una empatía profunda por el peso de la naturaleza y la culpa.`,
        accion: () => {
            aplicarUnaVez("linaje_elegido", () => {
                stats.linaje = "Renegado";
                stats.salud += 10;
                stats.culpa += 10;
                stats.agilidad += 5;
            });
        },
        opciones: [{ texto: "Darle «Play» al video", destino: "la_transformacion" }]
    },

    comerciante: {
        nuevaPagina: false,
        musica: "cap2_siesta_chicharras.mp3",
        texto: () => `Hacés zoom en la palabra. Dice claramente <i>«el Mercader ${apellidoProta()}»</i>. El texto antiguo continúa:<br>
        <div style="font-style: italic; font-size: 1.45rem; color: #d4c2a5; margin: 20px 0; padding: 15px; border-left: 3px solid #733c3c; background-color: rgba(0,0,0,0.2);">«...Vn buhonero e contrabandista que allí se escodía. Apuntando en su quaderno las herexías, fue ferido por vna bala errante de mosquete. Cayendo al fango e doliéndose en gran manera, el cobarde derramó por acçidente su sangre sobre la piedra. Tan vil e impuro fue este sello çapuçero, que los demonios, aturdidos, fueron tragados por la tierra.»</div>
        Te reís en voz alta. Un contrabandista anónimo, egoísta y calculador, salvando las misiones por puro accidente de tránsito histórico. Hay algo en esa astucia callejera, en esa capacidad de estar en el lugar indicado y tener la mochila llena, que te resulta extrañamente familiar.`,
        accion: () => {
            aplicarUnaVez("linaje_elegido", () => {
                stats.linaje = "Superviviente";
                stats.suministros += 5;
                stats.estrategia += 5;
            });
        },
        opciones: [{ texto: "Darle «Play» al video", destino: "la_transformacion" }]
    },

    esceptico: {
        nuevaPagina: false,
        musica: "cap2_siesta_chicharras.mp3",
        texto: () => `Cerrás la aplicación con fastidio. Es inútil discutir con fanáticos que romantizan un pasado que no entienden. No tenés idea de quién es ese ${apellidoProta()} ni te importa. La historia es una ciencia, no un cuento de fantasmas. Guardás el teléfono en el bolsillo, confiando en la lógica y en lo tangible.`,
        opciones: [{ texto: "Una notificación vibra... el vivo sigue", destino: "la_transformacion" }]
    },

    la_transformacion: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            let logicaInicio = stats.linaje === "Escéptico"
                ? `Abrís la notificación con desgano, esperando ver cómo la Gendarmería los saca a patadas de la zona arqueológica.`
                : `Enviás el comentario corrigiendo la burrada, le das «Play» de nuevo y te preparás para ver sus reacciones.`;

            return `<div class="widget-live"><span class="punto-vivo"></span> EN VIVO — San Ignacio Miní</div>
            ${logicaInicio}<br><br>
            Pero en la pantalla, Mía y Gael terminan de forzar la losa de la cripta bajo las ruinas. Un crujido sordo, casi telúrico, satura el micrófono del celular de Yara. No hay oro. No hay documentos. Una niebla densa, del color del barro seco y con un hedor que parece traspasar la pantalla, emerge como un géiser y los envuelve.<br><br>
            Gael es el primero en caer de rodillas, soltando el libro. Sus gritos agudos se convierten en un silbido tétrico y gutural mientras su cuerpo se encoge violentamente, sus huesos crujen y un sombrero de paja putrefacta parece tejerse desde su propio cuero cabelludo.<br><br>
            Mía intenta correr, pero la niebla la atrapa por los tobillos. Su ropa se desgarra mientras su cuerpo se alarga de forma antinatural, su rostro se borra bajo un velo de pelo negro y mugriento, convirtiéndose en una figura altísima y espectral.`;
        },
        opciones: [{ texto: "La cámara cae al barro...", destino: "la_transformacion_mateo" }]
    },

    la_transformacion_mateo: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: `Yara suelta la cámara. El dispositivo cae al fango, apuntando en un ángulo torcido hacia Mateo. El porteñito de Palermo ya no grita. Está en cuatro patas. Su mandíbula se disloca con un sonido húmedo, extendiéndose hacia adelante. Un pelaje oscuro y erizado brota de su espalda rasgando su camisa, mientras sus ojos se vuelven dos brasas amarillas.`,
        opciones: [{ texto: "No apartar la vista...", destino: "la_transformacion_aullido", efecto: "aullido_fuerte" }]
    },

    la_transformacion_aullido: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => `El último sonido de la transmisión es un aullido ensordecedor que hace vibrar el celular en tus manos y parece sacudir todo a tu alrededor, seguido de un corte abrupto a negro.
        <div class="widget-live-fin">LIVE FINALIZADO</div>
        Te quedás mirando tu propio reflejo en el vidrio apagado. Afuera todavía brilla el sol pesado de las cuatro de la tarde sobre la calle de tierra del barrio Aeroclub; pasa una moto y ladra un perro como cualquier martes de noviembre. Tu cabeza de ${p("sociólogo", "socióloga")} busca al instante la explicación lógica: tiene que ser un montaje viral, un truco de edición o inteligencia artificial para juntar seguidores. Pero el sonido húmedo de esa mandíbula, ese aullido que todavía te vibra en los oídos y el pánico real en los ojos de Yara antes de soltar el teléfono te dejaron un frío incómodo clavado en la nuca.`,
        opciones: [{ texto: "Revisar las redes", destino: "puente_martes_tarde" }]
    },

    puente_martes_tarde: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: `Abrís X y los grupos de WhatsApp con los dedos fríos, buscando alguna explicación. La cuenta del «Colectivo Tierra Roja» desapareció en cuestión de minutos, pero varios usuarios ya resubieron el recorte final del vivo. La mitad de los comentarios se ríe diciendo que es publicidad berreta para una película de terror misionera hecha con IA; la otra mitad son vecinos de San Ignacio y Gobernador Roca subiendo audios y preguntando por qué acaban de pasar camionetas de Gendarmería y dos ambulancias a toda velocidad rumbo a las ruinas.<br><br>
        El resto de la tarde se arrastra lento entre la rutina de la casa y alguna mirada de reojo al celular, esperando una confirmación oficial que nunca llega. A medida que cae el sol, el cielo de Posadas se cierra por completo y el viento húmedo de noviembre trae el olor inconfundible de una tormenta grande.`,
        opciones: [
            {
                texto: "Dejar caer la noche",
                destino: () => stats.vinculo === "soltero" ? "noche_martes_soltero" : "noche_martes_pareja"
            }
        ]
    },

    noche_martes_soltero: {
        nuevaPagina: true,
        musica: "cap1_lluvia_tension.mp3",
        accion: () => {
            aplicarUnaVez("noche_martes_soltero", () => { stats.estrategia += 5; });
        },
        texto: () => `<b>Martes, 23:10 hs.</b><br><br>
        Ya entrada la noche, la lluvia golpea con furia el techo de chapa y el silencio de tu casa contrasta violentamente con el aullido que todavía te retumba en la cabeza. Vas a la cocina, te servís un vaso de agua helada y te apoyás en la mesada, mirando por la ventana hacia las calles oscuras y embarradas del Aeroclub. Estás ${p("solo", "sola")}. No hay nadie a quien contarle lo que viste a la siesta sin sonar como ${p("un loco", "una loca")}.<br><br>
        La noche transcurre en un insomnio intermitente, entre el ruido del temporal y las imágenes de esos ojos amarillos brillando en la oscuridad. Mañana a la tarde te espera un viaje relámpago en colectivo a Montecarlo por un trámite laboral que no pudiste postergar.`,
        opciones: [{ texto: "Miércoles por la noche...", destino: "cap1_portada" }]
    },

    noche_martes_pareja: {
        nuevaPagina: true,
        musica: "cap1_lluvia_tension.mp3",
        accion: () => {
            aplicarUnaVez("noche_martes_pareja", () => { stats.moral += 10; });
        },
        texto: () => {
            let aperturaCuarto = stats.vinculo === "familia"
                ? `En el otro cuarto, <b>${stats.nom_hijo}</b> ya duerme profundo, ${hijoTexto("ajeno", "ajena")} a la tormenta. <b>${stats.nom_pareja}</b> está ${parejaTexto("despierto, recostado", "despierta, recostada")} leyendo. Al ver tu cara, deja el libro a un lado.`
                : `<b>${stats.nom_pareja}</b> está ${parejaTexto("despierto, recostado", "despierta, recostada")} leyendo. Al ver tu cara, deja el libro a un lado.`;

            let respuestaPareja = stats.pareja_gen === "m"
                ? `<b>${stats.nom_pareja}</b> frunce el ceño en silencio, procesando el relato con la mandíbula tensa.<br>—Tiene que ser un armado trucho para juntar vistas, che... pero igual está cada vez más rara la gente —dice, pasándote un brazo firme por los hombros—. Dejá el teléfono un rato, vení.`
                : `<b>${stats.nom_pareja}</b> te escucha en silencio, acariciándote la espalda. El contacto de su mano tibia te devuelve de a poco a la realidad.<br>—Seguro fue un truco de cámara, amor. Mañana vemos qué dicen las noticias. Vení, acostate —murmura, tirando suavemente de tu brazo.`;

            return `<b>Martes, 23:10 hs.</b><br><br>
            La lluvia torrencial tamborilea sobre el techo de chapa de la casa. Entrás a la habitación. La tenue luz de la calle se filtra por la persiana. ${aperturaCuarto}<br><br>
            —¿Qué pasó, <b>${nombreProta()}</b>? Seguís ${p("pálido", "pálida")} desde la siesta —te pregunta, incorporándose.<br><br>
            Te sentás en el borde del colchón y le contás en detalle lo que viste en el vivo de la tarde: la niebla brotando de la losa, el sonido de los huesos, ese aullido brutal y el corte a negro.<br><br>
            ${respuestaPareja}<br><br>
            Bajo las sábanas, la tensión de la tarde cede paso a otra clase de urgencia. El miedo sordo a lo desconocido siempre despierta las ganas de aferrarse a lo vivo. Los besos empiezan lentos, buscando consuelo, pero enseguida se vuelven intensos, transpirados por la humedad misionera mientras el temporal golpea afuera. Es la calma íntima antes de salir a la ruta: mañana a la tarde te espera un viaje relámpago en colectivo a Montecarlo por un trámite familiar que no pudiste postergar.`;
        },
        opciones: [{ texto: "Miércoles por la noche...", destino: "cap1_portada" }]
    }
});

// ============================================================================
// BLOQUE 2: CAPÍTULO I (LA RUTA CERRADA) Y ARRANQUE DEL CAPÍTULO II (AULA 504)
// ============================================================================
Object.assign(escenas, {
    cap1_portada: {
        nuevaPagina: true,
        animarOpciones: true,
        musica: "cap1_lluvia_tension.mp3",
        texto: `<div class="pantalla-capitulo">
            <div class="cap-etiqueta">CAPÍTULO I</div>
            <h2 class="cap-titulo">LA RUTA CERRADA</h2>
            <div class="cap-epigrafe">
                «El hombre abre un hilo de camino y cree haber vencido al monte; basta una sola noche de lluvia para recordar quién gobierna en verdad esta tierra».
            </div>
            <div class="cap-fuente">— Crónicas de las Misiones, siglo XVII.</div>
        </div>`,
        opciones: [{ texto: "CONTINUAR", destino: "miercoles_viaje" }]
    },

    miercoles_viaje: {
        nuevaPagina: true,
        musica: "cap1_lluvia_tension.mp3",
        texto: `<b>Miércoles, 21:15 hs. Ruta Nacional 12, acceso a El Alcázar.</b><br><br>
        Saliste de Posadas a última hora de la tarde bajo un cielo plomizo que se vino abajo apenas pasaste Candelaria. El colectivo avanza a paso de hombre entre cortinas de agua, rumbo a Montecarlo, cuando el chofer pisa el freno con un soplido neumático largo y enciende las balizas.<br><br>
        Están justo en la entrada de <b>El Alcázar</b>. Adelante, una pared de luces rojas bloquea la ruta. Nadie explica nada. Desde la cabina apenas se escucha la estática nerviosa de una radio VHF y el murmullo impaciente de los pasajeros que empiezan a pararse en el pasillo. El chofer abre la puerta delantera para estirar las piernas y hablar con un camionero; varios bajan detrás de él, buscando aire o señal, sin comprender del todo qué es lo que detuvo el camino.<br><br>
        Vos también bajás.`,
        opciones: [{ texto: "Bajar a la banquina", destino: "miercoles_viaje_banquina" }]
    },

    miercoles_viaje_banquina: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_noche_silencio.mp3",
        texto: () => `Como si alguien hubiera cerrado una canilla en el cielo, la lluvia da una tregua exacta de cinco minutos. Quedás ${p("parado", "parada")} sobre la banquina húmeda, justo en el acceso al pueblo, sintiendo el vapor tibio que sube del asfalto mojado y el olor denso de la tierra colorada removida.<br><br>
        A cincuenta metros, un cordón de gendarmes corta la mano hacia el norte. Están visiblemente nerviosos: se gritan indicaciones cortas entre sí, acomodan las correas de las escopetas largas y barren con sus linternas no tanto los autos, sino los costados del camino. A ambos lados del asfalto se levanta una muralla negra, compacta e impenetrable de árboles, tacuaras y yuyos altos que hierve con el zumbido de millones de bichos de la noche.<br><br>
        La oscuridad aquí no es simplemente falta de luz: parece una boca abierta que se traga todo. Lo único que corta ese negro cerrado son los haces nerviosos de las linternas de Gendarmería, las luces bajas de algún que otro auto particular al que, tras un breve intercambio tenso, dejan continuar hacia el norte, y los faros altos de los colectivos y camiones maniobrando con torpeza en el barro para pegar la vuelta —unos desviándose hacia Dos de Mayo, otros emprendiendo el regreso forzado hacia Posadas—.`,
        opciones: [{ texto: "Clavar la vista en la boca negra del monte...", destino: "miercoles_viaje_ruidos" }]
    },

    miercoles_viaje_ruidos: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_noche_silencio.mp3",
        texto: `Mirás esa pared de vegetación y te cae encima, de golpe, el peso antiguo de la historia misionera. Sentís lo diminuto que es este hilo de asfalto frente a la inmensidad del monte que lo tapa todo y lo devora todo en cuanto el hombre da un paso atrás. El miedo verdadero no nace de lo que ves, sino de la impotencia absoluta de no poder ver, de no conocer qué respira a diez metros detrás de la primera fila de árboles.<br><br>
        Entonces, aprovechando la pausa del aguacero, llegan los ruidos desde adentro de la espesura. Ramas gruesas que se quiebran sin viento. Un arrastre pesado entre la maleza húmeda. Y, más lejos pero inconfundible, un sonido gutural, roto y prolongado que no se parece a ningún animal que conozcas y que te devuelve, intacto, el eco de aquel último aullido de la transmisión del martes. Tu cabeza intenta ponerle forma, imaginar qué garganta puede producir algo así en medio de la noche cerrada, y no puede.<br><br>
        En la pantalla de tu celular todavía titila el 4G. Los grupos de WhatsApp empiezan a llenarse de audios confusos de vecinos de la zona hablando de animales sueltos y cortes en los caminos vecinales. Tenés apenas un par de minutos antes de que el cielo vuelva a abrirse.`,
        opciones: () => {
            let botones = [
                {
                    texto: "Encarar a un gendarme y exigir respuestas",
                    destino: "miercoles_reaccion_gendarme",
                    accion: () => {
                        aplicarUnaVez("miercoles_reaccion", () => {
                            stats.moral += 5;
                            stats.estrategia += 5;
                            stats.temerario += 1;
                        });
                    }
                },
                {
                    texto: "Vigilar en silencio la boca negra del monte",
                    destino: "miercoles_reaccion_monte",
                    accion: () => {
                        aplicarUnaVez("miercoles_reaccion", () => {
                            stats.estrategia += 10;
                            stats.prudente += 1;
                        });
                    }
                }
            ];

            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                botones.push({
                    texto: `Mandarle un WhatsApp a ${stats.nom_pareja}`,
                    destino: "miercoles_reaccion_mensaje",
                    accion: () => {
                        aplicarUnaVez("miercoles_reaccion", () => {
                            stats.moral += 10;
                            stats.prudente += 1;
                        });
                    }
                });
            }

            return botones;
        }
    },

    miercoles_reaccion_gendarme: {
        nuevaPagina: false,
        musica: "cap1_lluvia_tension.mp3",
        texto: () => `Te acercás al borde de las balizas. El gendarme más cercano, un pibe joven con el impermeable chorreando agua, se sobresalta al sentir tus pasos y gira el haz de su linterna apenas por debajo de tus ojos.<br><br>
        —¿Qué pasa más adelante, oficial? —le preguntás con la voz firme—. Necesito llegar a Montecarlo esta noche, ¿se cortó el puente o hubo un accidente?<br><br>
        El tipo no te mira a vos: mira por encima de tu hombro hacia la línea negra de los árboles. Tiene la mandíbula apretada.<br><br>
        —Desperfectos en la calzada y operativo sanitario más al norte, ${p("señor", "señora")} —escupe una fórmula aprendida de memoria que ni él mismo se cree—. Solo pasan vehículos autorizados y residentes con domicilio en la zona. Vuelva al micro, por favor. ¡Todos arriba!<br><br>
        Antes de que puedas retrucar, un sargento baja la mano desde el patrullero y grita la orden seca hacia los choferes: <i>«¡Nadie queda abajo! ¡Carguen la gente y den la vuelta ya!»</i>. En ese mismo segundo, las primeras gotas pesadas vuelven a golpear el asfalto.`,
        opciones: [{ texto: "Subir al colectivo y pegar la vuelta", destino: "jueves_antesala" }]
    },

    miercoles_reaccion_monte: {
        nuevaPagina: false,
        musica: "cap1_lluvia_tension.mp3",
        accion: () => {
            if (stats.linaje === "Fe" || stats.linaje === "Renegado") {
                aplicarUnaVez("miercoles_monte_oculto", () => { stats.estrategia += 5; });
            }
        },
        texto: () => {
            let lecturaLinaje = (stats.linaje === "Fe" || stats.linaje === "Renegado")
                ? `Un frío antiguo te recorre la espalda. No hace falta que ningún oficial lo confirme: el sello se rompió de verdad, y la selva acaba de recordar quién mandaba acá antes del asfalto.`
                : `Tu cabeza registra el panorama con frialdad: el operativo es una pantalla, las fuerzas de seguridad están conteniendo algo que no pueden explicar en voz alta y la ruta hacia el norte acaba de cerrarse para cualquiera que no sea indispensable.`;

            return `No te movés de la banquina. Dejás que tus ojos se acostumbren a la penumbra detrás de los haces blancos de las linternas. Entre los troncos mojados y la cortina de yuyos, la lluvia que vuelve a insinuarse en gotas aisladas no alcanza a tapar el movimiento: a la altura de un alambrado caído, dos sombras bajas se desplazan en paralelo a la ruta, demasiado rápido y demasiado silenciosas para el tamaño que parecen tener. Cuando el faro de un camión que gira hacia Dos de Mayo barre la banquina por un segundo, ya no hay nada ahí.<br><br>
            ${lecturaLinaje}<br><br>
            Un silbato agudo corta la noche. Dos gendarmes avanzan a paso rápido arreando a los pasajeros de vuelta hacia las puertas abiertas del micro. <i>«¡Arriba todos! ¡El coche pega la vuelta a Posadas ahora mismo!»</i>.`;
        },
        opciones: [{ texto: "Subir al colectivo y pegar la vuelta", destino: "jueves_antesala" }]
    },

    miercoles_reaccion_mensaje: {
        nuevaPagina: false,
        musica: "cap1_lluvia_tension.mp3",
        texto: () => `Sacás el teléfono con los dedos entumecidos y escribís rápido, dándole la espalda al viento húmedo que vuelve a traer olor a tormenta:
        <div class="widget-whatsapp">
            Nos frenaron en la entrada de El Alcázar. Gendarmería cortó la 12 y vi varios micros pegando la vuelta. No nos explican nada. Cerrá bien todo por las dudas; te aviso apenas sepa si seguimos o volvemos.
            <div class="widget-whatsapp-pie">21:18 <span class="tilde-azul">✓✓</span></div>
        </div>
        El doble tilde azul aparece al instante. <b>${stats.nom_pareja}</b> te contesta enseguida con un audio corto donde se escucha la lluvia repiqueteando en el techo de casa: te pide que te cuides y que le avises apenas sepas qué deciden hacer. Saber que las comunicaciones siguen intactas te afloja apenas el nudo del pecho, aunque la incomodidad de quedar ${p("varado", "varada")} a mitad de camino en plena noche te pesa en la nuca.<br><br>
        No alcanzás a guardar el celular cuando el chofer toca dos bocinazos secos y los gendarmes empiezan a apurar a los gritos a toda la gente de la banquina para que suban de inmediato: el colectivo tiene orden de pegar la vuelta a Posadas. La lluvia vuelve a desplomarse con furia mientras las puertas neumáticas se cierran a tu espalda.`,
        opciones: [{ texto: "Emprender el regreso forzado a Posadas", destino: "jueves_antesala" }]
    },

    jueves_antesala: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: `<b>Jueves, 18:10 hs. Barrio Aeroclub, Posadas.</b><br><br>
        El colectivo maniobró a duras penas en la banquina embarrada de El Alcázar y pegó la vuelta hacia el sur. Entraste a tu casa pasada la una de la madrugada con esa incomodidad sorda de los viajes truncos: no llegaste a Montecarlo, no pudiste resolver lo que tenías pendiente y nadie te dio una sola explicación coherente. Al pasar de regreso frente a San Ignacio, la terminal estaba a oscuras y el acceso al pueblo bloqueado por un anillo de balizas azules.<br><br>
        El resto del jueves en Posadas fue una olla a presión. Desde temprano, el zumbido de helicópteros de Gendarmería y Prefectura cortando el cielo sobre el Paraná no se detuvo. Las sirenas de las ambulancias resonaron durante toda la siesta por la avenida Quaranta y el centro. A las 14:00, el gobierno provincial difundió un comunicado tibio hablando de «un brote aislado de un virus rábico agresivo en la zona centro-sur» y pidiendo calma a la población. Nadie suspendió las clases. Nadie cerró los comercios.`,
        opciones: [{ texto: "Prepararte para ir al Montoya", destino: "jueves_mochila" }]
    },

    jueves_mochila: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            let despedida = "";
            if (stats.vinculo === "familia") {
                despedida = `<br><br>Antes de cruzar la puerta, te despedís rápido de <b>${stats.nom_pareja}</b> y le das un beso en la frente a <b>${stats.nom_hijo}</b> con la promesa de volver apenas termine la clase. Te miran con esa inquietud silenciosa que hoy se respira en toda la ciudad.`;
            } else if (stats.vinculo === "pareja") {
                despedida = `<br><br>Antes de cruzar la puerta, te despedís rápido de <b>${stats.nom_pareja}</b> con la promesa de volver apenas termine la clase. Te devuelve la mirada con esa inquietud silenciosa que hoy se respira en toda la ciudad.`;
            }

            return `Ahora te ponés la campera para subirte a tu <b>Rouser P150</b> e ir a dar tu clase de Sociología en el Montoya. Las redes siguen activas, pero cada vez más saturadas de rumores y videos borrosos.${despedida}<br><br>
            Al agarrar tu mochila junto a la cocina, tu vista cae sobre la caja de herramientas y ese viejo <b>martillo con mango de goma</b>.`;
        },
        opciones: [
            {
                texto: "Meter el martillo en la mochila, por las dudas",
                destino: "cap2_portada",
                accion: () => {
                    aplicarUnaVez("decision_martillo", () => {
                        stats.martillo_en_mochila = true;
                        stats.martillo_en_mano = false;
                        stats.combate += 5;
                        stats.moral -= 5;
                        stats.prudente += 1;
                    });
                }
            },
            {
                texto: "Dejarlo ahí y llevar solo apuntes y cargador",
                destino: "cap2_portada",
                accion: () => {
                    aplicarUnaVez("decision_martillo", () => {
                        stats.martillo_en_mochila = false;
                        stats.martillo_en_mano = false;
                        stats.estrategia += 5;
                        stats.moral += 5;
                    });
                }
            }
        ]
    },

    // --- CAPÍTULO II: AULA 504 (JUEVES) ---
    cap2_portada: {
        nuevaPagina: true,
        animarOpciones: true,
        musica: "cap2_manana_tensa.mp3",
        texto: `<div class="pantalla-capitulo">
            <div class="cap-etiqueta">CAPÍTULO II</div>
            <h2 class="cap-titulo">AULA 504</h2>
            <div class="cap-epigrafe">
                «El mundo rara vez avisa antes de romperse; simplemente apaga la luz mientras seguimos fingiendo normalidad».
            </div>
            <div class="cap-fuente">— Posadas, jueves por la noche.</div>
        </div>`,
        opciones: [{ texto: "ENTRAR AL AULA", destino: "prologo2_clase" }]
    },

    prologo2_clase: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            let notaMartillo = stats.martillo_en_mochila
                ? `<br><br>Al volver hacia el escritorio docente, rozás con la pierna tu mochila apoyada contra la silla y sentís el peso frío del martillo adentro. Por un segundo te sentís ${p("ridículo", "ridícula")} por haberlo traído; un segundo después, mirás las caras tensas del salón y ya no te parece tan exagerado.`
                : "";

            return `<b>Jueves, 19:30 hs. 5° piso, Aula 504 — Instituto Superior Antonio Ruiz de Montoya, Posadas.</b><br><br>
            Es casi irónico estar frente al pizarrón explicando exactamente por qué nadie se quedó en su casa hoy.<br><br>
            —El ser humano sigue yendo a trabajar aunque el mundo arda —les decís a tus alumnos, caminando entre los bancos—. A menos que la interrupción del sistema sea física, drástica y violenta, la maquinaria de la subsistencia diaria nos obliga a fingir normalidad para poder pagar las cuentas.${notaMartillo}<br><br>
            Casi nadie está tomando apuntes. Todavía hay señal y las pantallas iluminan la mitad de los rostros mientras actualizan X y los grupos de WhatsApp.<br><br>
            Cerca de la puerta está <b>Enzo</b>, un alumno robusto del interior que vive en el albergue del campus y cursa de noche después de laburar todo el día en obra; tiene todavía polvo seco en las zapatillas y mira de reojo hacia el pasillo cada vez que una sirena sube desde la calle. En el fondo, <b>Sofía</b> —la alumna callada que también vino del interior y alquila una pieza en el centro— mantiene su mochila grande apoyada sobre las rodillas, con los cierres cerrados, como si presintiera algo. Recostado contra la pared, <b>Damián</b>, más grande que el resto y de gesto frío, hace girar un encendedor descartable entre los dedos y murmura por lo bajo que el rectorado tendría que haber suspendido las clases al mediodía.`;
        },
        opciones: [{ texto: "Mirar a Milagros en la primera fila", destino: "prologo2_video" }]
    },

    prologo2_video: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: `En la primera fila, <b>Milagros</b> tiene los nudillos blancos apretando el teléfono. Levanta la vista hacia vos con la voz temblorosa y gira la pantalla para mostrarte un video que le acaban de reenviar por WhatsApp.<br><br>
        —Profe... mirá esto —susurra—. Acaban de cortar la Costanera. Dicen que hay gente atacando a los policías a mordiscones cerca de la bajada vieja.`,
        opciones: [{ texto: "Acercarte a mirar la pantalla", destino: "prologo2_apagon" }]
    },

    prologo2_apagon: {
        nuevaPagina: false,
        continuacion: true,
        musica: "SILENCIO",
        texto: `Antes de que puedas responderle, las luces fluorescentes del aula parpadean dos veces y se apagan por completo. El zumbido de los aires acondicionados muere de golpe, dejando un silencio sepulcral que dura exactamente tres segundos. Al instante, en media docena de pantallas encendidas las barritas de señal desaparecen de golpe y los mensajes quedan clavados en el relojito gris: las antenas acaban de caer.
        <div class="widget-senal"><span>4G ▁ ▂ ▄ ▆</span><span class="estado-caido">✕ SIN SERVICIO</span></div>`,
        opciones: [{ texto: "Contener la respiración en la oscuridad...", destino: "prologo2_estallido", efecto: "grito_montoya" }]
    },

    prologo2_estallido: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: `Luego, el primer grito desgarra el pasillo desde la planta baja. Es un sonido agudo, desesperado, que sube retumbando por todo el edificio. Afuera, sobre la calle Ayacucho, las alarmas de los autos estacionados estallan en un coro enloquecedor. Adentro, pasos frenéticos, golpes secos contra las paredes y alaridos inhumanos empiezan a hacer eco por el hueco de la escalera.<br><br>
        No tenés idea de cómo lograron meterse, pero el brote ya no está en San Ignacio. Ya está adentro del instituto. Y están subiendo.<br><br>
        Treinta pares de ojos te clavan la mirada, paralizados. Sos la autoridad en el aula. Tenés fracciones de segundo para decidir.`,
        opciones: [
            { texto: "«¡Cierren la puerta y armen una barricada!»", destino: "barricada_aula" },
            { texto: "«¡Agarren lo justo y bajamos en grupo!»", destino: "huida_grupo" },
            {
                texto: () => {
                    if (stats.vinculo === "soltero") return "Salir en silencio. La masa es una trampa.";
                    if (stats.vinculo === "pareja") return `Salir corriendo. ${stats.nom_pareja} me necesita.`;
                    return "Salir corriendo. Mi familia me necesita.";
                },
                destino: "huir_solo"
            }
        ]
    }
});

// ============================================================================
// BLOQUE 3: RAMA 1 — EL ESCAPE SOLITARIO + PORTADAS CAPÍTULO III Y IV
// ============================================================================
Object.assign(escenas, {
    huir_solo: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        texto: () => {
            let logicaVinculo = "";
            if (stats.vinculo === "familia") {
                logicaVinculo = `La imagen de <b>${stats.nom_pareja}</b> y tu ${hijoTexto("hijo", "hija")} <b>${stats.nom_hijo}</b> te golpea como un martillo. Te necesitan con vida. La culpa por abandonar a tus alumnos te muerde el estómago, pero la reprimís.`;
            } else if (stats.vinculo === "pareja") {
                logicaVinculo = `La imagen de <b>${stats.nom_pareja}</b> te golpea como un martillo. Prometieron volver a verse a la noche. La culpa por abandonar a tus alumnos te muerde el estómago, pero la reprimís.`;
            } else {
                logicaVinculo = `No le debés tu vida a nadie. Sobrevivir es un juego de números, y treinta personas asustadas hacen demasiado ruido.`;
            }

            return `La masa es una trampa. Cualquier libro de sociología del comportamiento te lo confirma, y no estás ${p("dispuesto", "dispuesta")} a morir por la inercia institucional.<br><br>
            ${logicaVinculo}<br><br>
            Manoteás tu mochila del respaldo de la silla y te deslizás por la puerta antes de que los alumnos entiendan qué está pasando. Bajás los cinco pisos de a tres escalones, el corazón latiéndote en las sienes. Tu único objetivo es salir, llegar a la calle y arrancar tu moto.`;
        },
        opciones: [{ texto: "Llegar a planta baja", destino: "huir_solo_molinetes" }]
    },

    huir_solo_molinetes: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: `Llegás a la planta baja. Las luces de emergencia tiñen todo de rojo. Corrés hacia la salida principal sobre Ayacucho, pero te frenás en seco. Sin luz, los molinetes a la altura de la cintura están bloqueados eléctricamente.<br><br>
        Están bajos. Podrías saltarlos apoyando una mano, pero si hacés ruido al caer del otro lado o tus zapatos golpean el metal, el eco en el pasillo llamará a lo que sea que esté destrozando la puerta de blindex que da a la calle. Al lado de los molinetes, en la penumbra de la garita, ves movimiento.`,
        opciones: [
            {
                texto: "Saltar los molinetes a toda velocidad",
                destino: () => (stats.linaje === "Renegado" || stats.linaje === "Superviviente" || stats.agilidad >= 15) ? "salto_exitoso" : "salto_fallido",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "Frenar y acercarte a la garita en silencio",
                destino: "esperar_fernando",
                accion: () => { stats.prudente += 1; }
            }
        ]
    },

    salto_fallido: {
        nuevaPagina: true,
        esMuerte: true,
        texto: `Calculás mal la adrenalina. Al apoyar la mano para pivotar sobre el caño del molinete, la transpiración te traiciona. Tu pie impacta de lleno contra el metal con un golpe seco que reverbera por todo el pasillo.<br><br>
        Perdés el equilibrio y caés pesadamente del otro lado. Antes de que puedas ponerte de pie, la puerta de blindex de la entrada estalla en pedazos.<br><br>
        Una figura deforme, consumida por la rabia, entra corriendo en cuatro patas. Es demasiado rápida. No te da tiempo ni a levantar los brazos. Sus fauces se cierran directamente sobre tu garganta, ahogando tu grito en sangre.`,
        opciones: [{ texto: "«Si tan solo pudieras volver el tiempo atrás...»", destino: "huir_solo_molinetes" }]
    },

    salto_exitoso: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        accion: () => {
            stats.fernando_estado = "desconocido";
            aplicarUnaVez("salto_exitoso", () => { stats.agilidad += 5; });
        },
        texto: `La memoria de tu sangre actúa por vos. Apoyás una sola mano en el caño y pasás las piernas por encima del molinete con una fluidez casi fantasmal. Aterrizás sobre las puntas de los pies, sin hacer un solo ruido, absorbiendo el impacto con las rodillas flexionadas.<br><br>
        Te deslizás rápidamente hacia la puerta manual que da a Ayacucho y salís a la noche de Posadas, fundiéndote con la penumbra.`,
        opciones: [{ texto: "Salir a calle Ayacucho", destino: "cap3_portada" }]
    },

    esperar_fernando: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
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
        texto: () => {
            let logicaFernando = "";
            if (stats.linaje === "Fe" || stats.linaje === "Miliciano") {
                logicaFernando = `El peso de tu herencia se impone. Lo agarrás del hombro con firmeza. «Y a vos también, Fernando. El Señor es nuestro escudo. Metete en el cuarto de limpieza y trabá la puerta, ¡ahora!», le ordenás. La autoridad en tu voz lo saca del estupor. Fernando asiente, rápido, y logra escabullirse hacia los pasillos internos justo a tiempo.`;
            } else {
                logicaFernando = `Le devolvés la mirada con pena. «Escondete, Fernando», le decís, deslizando tu cuerpo hacia la salida. Pero el recepcionista está congelado por el terror. Mientras cruzás la puerta, escuchás cómo el blindex principal estalla. El grito de Fernando es breve y húmedo. Se sacrificó para que vos pases.`;
            }

            return `Te frenás, respirando despacio.<br>
            —«Caerán a tu lado mil, y diez mil a tu diestra; mas a ti no llegará» —susurra una voz temblorosa desde la garita.<br><br>
            Es <b>Fernando</b>. El histórico recepcionista está agazapado, aferrando una Biblia gastada. Te mira con los ojos desorbitados, pero su devoción es más fuerte que el pánico. Con un gesto lento, empuja la puertecita manual al lado de los molinetes, destrabándola para vos.<br><br>
            —Que Dios te guarde, profe. No hagas ruido —te dice, con un hilo de voz.<br><br>
            ${logicaFernando}`;
        },
        opciones: [{ texto: "Salir a calle Ayacucho", destino: "cap3_portada" }]
    },

    // --- CAPÍTULO III: POSADAS EN LLAMAS (PORTADA COMPARTIDA) ---
    cap3_portada: {
        nuevaPagina: true,
        animarOpciones: true,
        musica: "cap1_escape_posadas.mp3",
        texto: `<div class="pantalla-capitulo">
            <div class="cap-etiqueta">CAPÍTULO III</div>
            <h2 class="cap-titulo">POSADAS EN LLAMAS</h2>
            <div class="cap-epigrafe">
                «Cinco segundos bastan para que el vecino deje de ser humano. Si te cruza uno solo, mutás; si te acorralan en manada, sos comida».
            </div>
            <div class="cap-fuente">— Microcentro de Posadas, jueves por la noche.</div>
        </div>`,
        opciones: [
            {
                texto: "SALIR A LA CALLE",
                destino: () => (stats.origen_patio === "rama2" || stats.origen_patio === "rama3") ? "calle_con_grupo" : "calle_ayacucho"
            }
        ]
    },

    calle_ayacucho: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: `Salís a la vereda de Ayacucho. El aire huele a asfalto quemado y sangre de metal. Y ahí lo ves. Justo frente al instituto, un inspector de tránsito yace destrozado sobre el cordón. Arrodillada sobre él, devorando su garganta, hay una figura esquelética, consumida por una rabia salvaje.<br><br>
        Estás en la puerta del ISARM. A tu izquierda, la calle Córdoba. A tu derecha, la calle La Rioja, donde doblás y a pocos metros está el estacionamiento del SEM con tu moto. Frente a vos, cruzando Ayacucho, se abre la oscura entrada de la <b>Galería Vía del Sol</b>. Sabés que atravesando esa galería podés salir a la calle San Lorenzo y La Rioja, justo donde está la <b>Axion</b>. Una estación de servicio significa combustible, herramientas pesadas y tal vez un refugio improvisado.<br><br>
        El monstruo de tránsito está concentrado en su festín.`,
        opciones: [
            { texto: "Correr directo hacia la plaza", destino: "muerte_plaza" },
            { texto: "Bordear la pared hacia La Rioja (sigilo)", destino: "sigilo_motos" },
            { texto: "Cruzar y meterte en la Galería Vía del Sol", destino: "galeria_via_del_sol" }
        ]
    },

    muerte_plaza: {
        nuevaPagina: true,
        esMuerte: true,
        texto: () => `El pánico toma el control. Salís corriendo de tu cobertura sin mirar, lanzándote hacia el cajón de motos, ${p("convencido", "convencida")} de que la velocidad te va a salvar.<br><br>
        Pero la sociología nunca se equivoca: el comportamiento de las masas en crisis es ciego y destructivo. Al pisar el asfalto, un Toyota Etios gris, conducido por alguien consumido por el terror, acelera a fondo por la contramano subiéndose a la vereda para esquivar el embotellamiento.<br><br>
        El impacto te lanza por el aire. Aterrizás pesadamente sobre tu propia moto, derribándola. No podés mover las piernas. Lo último que ves es a un hombre deforme, bajito y ensangrentado saltando desde la plaza, cayendo directamente sobre vos para morderte la cara.`,
        opciones: [{ texto: "«Si tan solo pudieras mantener la cabeza fría y volver el tiempo atrás...»", destino: "calle_ayacucho" }]
    },

    // --- SUB-RAMA 1A: GALERÍA VÍA DEL SOL Y ESTACIÓN AXION ---
    galeria_via_del_sol: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let estadoArma = stats.martillo_en_mochila
                ? `El martillo sigue en el fondo de tu mochila cerrada; no tenés tiempo de abrir el cierre ni te serviría contra tres a la vez.`
                : `No tenés armas.`;

            return `Cruzar la calle abierta es un riesgo, pero la galería techada te tienta como un atajo seguro hacia la Axion. Te escabullís por la entrada. Adentro está completamente a oscuras, los locales comerciales tienen las persianas bajas.<br><br>
            Avanzás diez metros cuando la sociología te falla y las matemáticas te acorralan. Escuchás el crujido de vidrios rotos a tus espaldas, bloqueando la salida a Ayacucho. Y frente a vos, desde el lado de San Lorenzo, tres sombras deformes entran corriendo por el pasillo angosto. ¡Una emboscada!<br><br>
            ${estadoArma} Solo tenés segundos antes de que te huelan en la oscuridad.`;
        },
        opciones: [
            { texto: "Zambullirte en un hueco oscuro en silencio", destino: "galeria_esconderse" },
            { texto: "Agarrar un cesto de metal e ir al choque", destino: "galeria_pelear" },
            { texto: "Patear una vidriera y trepar a los conductos", destino: "galeria_huir_local" }
        ]
    },

    galeria_pelear: {
        nuevaPagina: true,
        esMuerte: true,
        texto: () => `Tu instinto te empuja hacia adelante. Levantás el pesado cesto de basura de acero inoxidable, listo para romperles el cráneo. Pero no es una pelea de bar. Son tres bestias con la fuerza de la locura. Peleás como ${p("un león", "una leona")}, quebrando la mandíbula del primero con un golpe seco, pero el segundo te salta al cuello desde la pared. Las garras te destrozan antes de que el tercero se sume al festín. Morís luchando.`,
        opciones: [{ texto: "«Si tan solo hubieras sido más prudente y pudieras volver el tiempo atrás...»", destino: "galeria_via_del_sol" }]
    },

    galeria_huir_local: {
        nuevaPagina: true,
        esMuerte: true,
        texto: `Pateás la vidriera astillada del local de lencería que tenés a tu izquierda. El ruido es ensordecedor. Las tres bestias giran sus cabezas hacia vos. Intentás trepar por los estantes hacia el hueco del aire acondicionado en el techo, pero las persianas metálicas internas están trabadas. Te acorralan entre los maniquíes. No hay salida.`,
        opciones: [{ texto: "«Hacer ruido fue tu sentencia. Si tan solo pudieras volver el tiempo atrás...»", destino: "galeria_via_del_sol" }]
    },

    galeria_esconderse: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => `Te pegás contra la persiana en la oscuridad total. De repente, una mano humana te agarra del cuello de la camisa desde las sombras y te arrastra hacia adentro de un local. Es el <b>viejo relojero</b> de la galería; trabaja hace treinta años justo enfrente del Montoya, te cruza todas las tardes en la vereda y más de una vez le llevaste tu reloj a cambiar la pila. Te tapa la boca mientras las bestias pasan de largo corriendo.<br><br>
        —«Quedate ${p("quieto", "quieta")}, profe... no respires» —susurra con el pecho agitado. Estás a salvo, y sobre su mostrador hay herramientas pesadas.`,
        opciones: [{ texto: "Seguir al relojero y buscar un arma", destino: "buscar_arma_galeria" }]
    },

    buscar_arma_galeria: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => `—Gracias —lográs balbucear, respirando ${p("agitado", "agitada")}.<br><br>
        El viejo relojero de la Vía del Sol no dice nada. Pone el dedo índice sobre sus labios pidiendo silencio y te hace señas para que lo sigas. Pasan detrás de los mostradores de vidrio llenos de relojes Casio juntando polvo.<br><br>
        Llegan a la parte trasera del local. Hay una pared de durlock astillada y una puerta de servicio clausurada con un candado oxidado.<br><br>
        —Del otro lado está el depósito de la Axion, en la esquina de San Lorenzo —susurra el viejo, abriendo una caja de herramientas de chapa—. Con esto abrimos la chapa, pero vas a necesitar algo para defenderte ahí afuera. Agarrá una, yo me quedo con la otra.<br><br>
        Sobre la mesa de trabajo hay dos opciones claras.`,
        opciones: [
            {
                texto: "Agarrar la llave inglesa de acero macizo",
                destino: "refugio_axion",
                accion: () => {
                    aplicarUnaVez("arma_galeria", () => {
                        stats.combate += 15;
                        stats.agilidad -= 5;
                    });
                    stats.arma = "llave_inglesa";
                }
            },
            {
                texto: "Agarrar el destornillador Phillips largo",
                destino: "refugio_axion",
                accion: () => {
                    aplicarUnaVez("arma_galeria", () => {
                        stats.agilidad += 15;
                    });
                    stats.arma = "destornillador";
                }
            }
        ]
    },

    refugio_axion: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            let cierrePersianas = stats.prota === "m"
                ? `Vos vas directo a las persianas, las cerrás del todo y las trabás cruzando unos exhibidores de aceite pesados.`
                : `Vos bajás las persianas de golpe y, haciendo palanca junto con el relojero, arrastran un par de exhibidores de aceite pesados para trabarlas por dentro.`;

            return `Con un par de golpes secos y precisos sobre la cerradura y la junta del durlock, logran hacer palanca. La chapa cede con un gemido sordo. El relojero pasa primero, y vos lo seguís, cayendo directamente en el pasillo trasero del minimercado <b>Spot!</b>.<br><br>
            El Spot! de la Axion es un escenario fantasma. Las persianas metálicas que dan a la calle La Rioja están bajas hasta la mitad, completamente abolladas por fuera. Los vidrios están estallados. Evidentemente, cuando empezó el caos, una multitud intentó entrar, pero al no encontrar nada ni a nadie adentro, la horda siguió de largo.<br><br>
            Hay góndolas tiradas y paquetes de galletitas aplastados. El relojero se apoya contra el mostrador, agotado, agarrándose el pecho. ${cierrePersianas} El relojero se deja caer en el suelo respirando hondo. Están atrincherados.`;
        },
        opciones: [{ texto: "Tomar agua y pensar en tu casa", destino: "refugio_axion_plan" }]
    },

    refugio_axion_plan: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            let logicaAxion = "";
            if (stats.vinculo === "familia") {
                logicaAxion = `No podés quedarte en esta estación de servicio. Tu familia está en esa casa de madera, expuesta. Cada segundo que pasás acá es un segundo que ellos están en peligro.`;
            } else if (stats.vinculo === "pareja") {
                logicaAxion = `No podés quedarte en esta estación de servicio. <b>${stats.nom_pareja}</b> está en esa casa de madera, totalmente ${parejaTexto("expuesto", "expuesta")}. Cada segundo que pasás acá es un segundo que corre peligro.`;
            } else {
                logicaAxion = `Estar acá te da tiempo para pensar. La casa de madera es tu único refugio real a largo plazo, pero necesitás fortificarla urgentemente si planeás sobrevivir al apocalipsis.`;
            }

            return `Agarrás una botella de agua del piso y te la tomás de un trago, sintiendo el sudor frío en la frente. El refugio es táctico, pero tu mente viaja inmediatamente al barrio Aeroclub.<br><br>
            Tenés una casa prefabricada de madera allá. Una estructura vulnerable. Hace tiempo que deberías haber levantado el muro perimetral de 2 metros de alto por 30x35 de fondo, pero no tenías plata. Ahora, entendés de golpe que la plata ya no existe y que recolectar ladrillos y cemento en las próximas horas será cuestión de vida o muerte.<br><br>
            ${logicaAxion}<br><br>
            El relojero te mira desde el piso.<br>
            —Afuera es un matadero, ${p("pibe", "piba")}. Hay que esperar a que salga el sol. Con luz, estas porquerías tal vez se escondan —murmura.<br><br>
            Mirás el arma en tu mano. Podrías forzar la puerta lateral que da a los surtidores e intentar el viaje a pie en la noche, hacerle caso al viejo, o explorar el oscuro depósito del Spot! para buscar suministros vitales antes de moverte.`;
        },
        opciones: [
            {
                texto: "Salir ahora mismo hacia la noche",
                destino: "axion_salir_noche",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "Atrincherarte y esperar la luz del día",
                destino: "axion_esperar_dia",
                accion: () => { stats.prudente += 1; }
            },
            {
                texto: "Explorar el depósito a oscuras",
                destino: "axion_explorar_deposito"
            }
        ]
    },

    axion_explorar_deposito: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => `El instinto de supervivencia te empuja hacia la puerta entreabierta del depósito. Necesitás suministros para lo que se viene. El relojero te mira como si estuvieras ${p("loco", "loca")}, pero no te detiene.<br><br>
        Entrás. La oscuridad es casi absoluta. Huele a aceite de motor, humedad y algo dulzón, metálico. Sangre. No prendés la linterna del celular para no delatarte. Avanzás a tientas hasta que pisás un charco espeso.<br><br>
        Un gruñido burbujeante resuena a un metro de distancia. Un empleado de la Axion, con el uniforme manchado y la mandíbula colgando de un solo tendón, se abalanza sobre vos desde las sombras.`,
        opciones: () => {
            let botones = [];
            if (stats.arma === "destornillador" || stats.arma === "llave_inglesa") {
                botones.push({
                    texto: "Esquivarlo y clavarle el destornillador en la sien",
                    destino: "matar_empleado_destornillador",
                    bloqueada: stats.arma !== "destornillador",
                    motivoBloqueo: "Dejaste el destornillador en la relojería"
                });
                botones.push({
                    texto: "Reventarle el cráneo con la llave inglesa",
                    destino: "matar_empleado_llave",
                    efecto: "golpe",
                    bloqueada: stats.arma !== "llave_inglesa",
                    motivoBloqueo: "Dejaste la llave inglesa en la relojería"
                });
            } else {
                botones.push({
                    texto: "Pelear a puño limpio en la oscuridad",
                    destino: "muerte_empleado"
                });
            }
            return botones;
        }
    },

    muerte_empleado: {
        nuevaPagina: true,
        esMuerte: true,
        texto: `Tus puños no son rivales para un cuerpo que ya no siente dolor. El empleado te acorrala contra los estantes de aceite y entierra sus dientes en tu cuello.`,
        opciones: [{ texto: "«Si tan solo hubieras agarrado un arma y pudieras volver el tiempo atrás...»", destino: "buscar_arma_galeria" }]
    },

    matar_empleado_destornillador: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            aplicarUnaVez("deposito_destornillador", () => {
                stats.agilidad += 10;
                stats.estrategia += 5;
                stats.suministros += 10;
                stats.suministros_axion = true;
                stats.vehiculo = "zanella";
            });
        },
        texto: `Te hacés a un lado con una rapidez felina. El empleado choca contra una estantería. Antes de que pueda girarse, te acercás por la espalda y le hundís el destornillador Phillips directamente en la nuca, cortando su médula espinal. Cae como un peso muerto, sin hacer un solo ruido. El arma es silenciosa y letal.<br><br>
        Revisás el depósito rápidamente. Encontrás un <b>botiquín de primeros auxilios intacto</b>, un <b>bidón de nafta de 20 litros lleno</b>, y colgando de un tablero, las llaves de una moto <b>Zanella 110 de delivery</b> que está estacionada en la puerta trasera. Tu transporte está asegurado.`,
        opciones: [
            { texto: "Salir ahora mismo en la Zanella 110", destino: "axion_salir_noche" },
            { texto: "Esperar con el relojero hasta el amanecer", destino: "axion_esperar_dia" }
        ]
    },

    matar_empleado_llave: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        accion: () => {
            aplicarUnaVez("deposito_llave", () => {
                stats.combate += 10;
                stats.suministros += 10;
                stats.suministros_axion = true;
                stats.vehiculo = "zanella";
            });
        },
        texto: `No hay espacio para esquivar. Plantás los pies en el piso, levantás la pesada llave inglesa con ambas manos y descargás todo el peso del acero como si fuera un bate de béisbol. El impacto contra el cráneo del empleado suena como un melón reventando. El cuerpo sale despedido hacia atrás, derribando una estantería metálica con un estruendo ensordecedor.<br><br>
        Revisás el depósito frenéticamente. Encontrás un <b>botiquín</b>, un <b>bidón de nafta de 20 litros lleno</b>, y las llaves de una moto <b>Zanella 110 de delivery</b> estacionada en la puerta trasera.<br><br>
        De repente, las persianas de la calle empiezan a sonar. El ruido del golpe atrajo a los infectados que deambulaban afuera. Están golpeando el metal. Ya no podés esperar al día.`,
        opciones: [
            { texto: "Subir a la Zanella y escapar", destino: "escape_moto_zanella" }
        ]
    },

    escape_moto_zanella: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        accion: () => {
            stats.vehiculo = "zanella";
            stats.llego_de_dia = false;
        },
        texto: () => `Te subís a la moto de delivery. No tiene el pique de tu Rouser, pero arranca al primer toque. Acelerás por los callejones, dejando el microcentro atrás, ${p("envuelto", "envuelta")} en la oscuridad de Posadas mientras escuchás las persianas del Spot! ceder bajo el peso de la horda.`,
        opciones: [{ texto: "Avanzar hacia Avenida Las Heras", destino: "patrulla_las_heras_axion" }]
    },

    axion_salir_noche: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        accion: () => {
            stats.llego_de_dia = false;
            aplicarUnaVez("axion_salir_noche", () => {
                stats.estrategia += 15;
                if (stats.vehiculo !== "zanella") stats.vehiculo = "pie";
            });
        },
        texto: () => {
            if (stats.vehiculo === "zanella") {
                return `Te despedís del relojero, que niega con la cabeza, y te subís a la moto de delivery en la parte trasera del local. No tiene el pique de tu Rouser, pero el escape es silencioso. Acelerás por los callejones, dejando el microcentro atrás, ${p("envuelto", "envuelta")} en la oscuridad de Posadas.`;
            }
            return `No podés esperar. Cada segundo que pasás ${p("encerrado", "encerrada")} es una agonía. Te despedís del relojero, que niega con la cabeza, y salís a pie por la puerta lateral.<br><br>
            Son cincuenta cuadras hasta el barrio Aeroclub en medio de la oscuridad. La ciudad gime. Avanzás pegándote a las paredes, cruzando las calles en cuclillas. Tardás casi dos horas de pura tensión, esquivando jaurías de perros rabiosos e infectados, pero el sigilo funciona y lográs dejar atrás el microcentro.`;
        },
        opciones: [{ texto: "Acercarte a Avenida Las Heras", destino: "patrulla_las_heras_axion" }]
    },

    axion_esperar_dia: {
        nuevaPagina: true,
        musica: "cap2_noche_silencio.mp3",
        accion: () => {
            stats.vehiculo = "f100";
            stats.llego_de_dia = true;
            aplicarUnaVez("axion_esperar_dia", () => {
                if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                    stats.culpa += 20;
                } else {
                    stats.salud = 100;
                }
            });
        },
        texto: () => {
            let logicaNoche = "";
            if (stats.vinculo === "familia") {
                logicaNoche = `${p("Sentado", "Sentada")} en el piso del minimercado, la culpa te consume. <b>${stats.nom_pareja}</b> está a cincuenta cuadras de distancia con tu ${hijoTexto("hijo", "hija")}. Rogás que hayan cerrado bien la puerta de esa maldita casa de madera.`;
            } else if (stats.vinculo === "pareja") {
                logicaNoche = `${p("Sentado", "Sentada")} en el piso del minimercado, la culpa te consume. <b>${stats.nom_pareja}</b> está a cincuenta cuadras de distancia, ${parejaTexto("solo", "sola")}. Rogás que haya cerrado bien la puerta de esa maldita casa de madera.`;
            } else {
                logicaNoche = `Aprovechás para dormir un par de horas por turnos con el relojero. Conservar energía es la regla número uno de la supervivencia.`;
            }

            return `La noche es larga y tortuosa. Los gritos en la calle La Rioja se apagan de a poco, reemplazados por el sonido espeluznante de masticación y pasos arrastrados.<br><br>
            ${logicaNoche}<br><br>
            A las 6:00 AM, el sol misionero empieza a calentar las chapas. El relojero se levanta. «Afuera parece tranquilo. La luz les jode la vista, o tal vez ya se llenaron la panza», dice. Te entrega las llaves de su vieja camioneta <b>Ford F-100</b> estacionada atrás. «Llevátela, profe. Yo me quedo acá, este es mi fuerte ahora». Le agradecés con un abrazo rápido. Arrancás el motor V8 y encarás hacia la Avenida Las Heras.`;
        },
        opciones: [{ texto: "Manejar hacia Avenida Las Heras", destino: "patrulla_las_heras_axion" }]
    },

    patrulla_las_heras_axion: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let escenaPatrulla = "";
            if (stats.llego_de_dia) {
                escenaPatrulla = `Con la claridad gris de la mañana, cruzás Avenida Corrientes esquivando autos abandonados. A dos cuadras de caer sobre <b>la Avenida Las Heras</b>, ves una patrulla Hilux de la Policía de Misiones incrustada contra un muro con la puerta arrancada. Sobre el asfalto yace un oficial ya sin vida; la radio de su cinturón todavía chisporrotea con poca batería y en su funda táctica descansa su <b>pistola 9mm</b>. A media cuadra, un par de figuras encorvadas olfatean entre los autos estacionados: si frenás la F-100, el ronquido del V8 puede atraerlas en segundos.`;
            } else if (stats.vehiculo === "zanella") {
                escenaPatrulla = `Doblás por las calles internas evitando las avenidas principales. A dos cuadras de caer sobre <b>la Avenida Las Heras</b>, el faro chico de la Zanella ilumina una escena brutal atravesada en la bocacalle. Una patrulla Hilux de la Policía de Misiones está incrustada contra el muro de una casa, con la puerta arrancada de cuajo. Tirado a unos metros hay un oficial agonizando. Le falta la mitad del cuello. La radio de su cinturón escupe estática y en su funda táctica descansa su <b>arma reglamentaria 9mm</b>. Un crujido pesado en la copa del árbol sobre la patrulla te advierte que la bestia que lo atacó sigue ahí arriba, lista para saltar.`;
            } else {
                escenaPatrulla = `${p("Pegado", "Pegada")} a los muros, llegás a dos cuadras de <b>la Avenida Las Heras</b> y te congelás en la esquina. En medio de la bocacalle, una patrulla Hilux de la Policía de Misiones yace incrustada contra un tapial, con las balizas parpadeando débilmente y la puerta arrancada de cuajo. A unos metros agoniza un oficial, con la radio del cinto escupiendo estática y su <b>pistola 9mm</b> intacta en la funda. Arriba, entre las ramas oscuras del árbol que cubre la camioneta, un crujido pesado delata que algo enorme sigue acechando.`;
            }

            return `${escenaPatrulla}<br><br>
            No tenés idea de cómo usar una pistola, pero mejor tener algo que nada. Detenerte implica arriesgar todo lo que ganaste hasta acá.`;
        },
        opciones: [
            {
                texto: "Frenar y agarrar la 9mm y la radio",
                destino: "saquear_policia_axion",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "Pasar de largo sin arriesgarte",
                destino: "cap4_portada",
                accion: () => { stats.prudente += 1; }
            }
        ]
    },

    saquear_policia_axion: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        accion: () => {
            aplicarUnaVez("saquear_policia_axion", () => {
                stats.pistola = true;
                stats.radio = true;
                stats.combate += 10;
                stats.asedio += 10;
            });
        },
        texto: () => {
            if (stats.llego_de_dia) {
                return `Clavás el freno con la camioneta regulando, bajás de un salto dejando la puerta abierta y corrés hacia el oficial caído. Desenganchás la radio —que todavía repite en bucle una alerta grabada de emergencia— y sacás la <b>pistola 9mm</b> de la funda.
                <div class="widget-radio">📻 VHF POLICIAL — «...alerta de emergencia: las balas al cuerpo no los frenan, disparen solo a la cabeza...»</div>
                El ronquido del V8 hace girar de golpe a las dos figuras que merodeaban a media cuadra. Subís de un brinco a la cabina, metés primera y salís arando asfalto antes de que alcancen la esquina.`;
            }
            if (stats.vehiculo === "zanella") {
                return `Clavás los frenos y dejás la 110 regulando. Corrés hacia el oficial. El olor a sangre metálica te revuelve el estómago. Con manos temblorosas, desenganchás la radio de su cinto y tirás de la <b>pistola 9mm</b>. Pesa mucho más de lo que imaginabas en las películas.
                <div class="widget-radio">📻 VHF POLICIAL — «...Móvil 4, retrocedan, no disparen a la masa, repito, las balas no los frenan a menos que... ¡ahhh!»</div>
                Bajás el volumen al mínimo y te la colgás en el cinturón.<br><br>
                El crujido en la copa del árbol se hace ensordecedor: saltás a la Zanella y acelerás a fondo justo cuando una sombra pesada cae sobre el capó de la Hilux, abollándolo por completo.`;
            }
            return `Te deslizás ${p("agachado", "agachada")} hasta el oficial conteniendo la respiración. El olor a sangre metálica te revuelve el estómago. Desenganchás la radio con dedos helados y tirás de la <b>pistola 9mm</b> de la funda táctica.
            <div class="widget-radio">📻 VHF POLICIAL — «...repito, las balas al cuerpo no los frenan, apunten a la cabeza...»</div>
            Bajás el volumen al instante.<br><br>
            En ese segundo, las ramas del árbol crujen arriba tuyo; rodás detrás de un auto estacionado y salís corriendo en silencio por la zanja oscura justo cuando una masa negra y peluda cae sobre el capó de la Hilux.`;
        },
        opciones: [{ texto: "Encarar hacia Avenida Las Heras", destino: "cap4_portada" }]
    },

    // --- SUB-RAMA 1B: ESCAPE EN MOTO (ROUSER P150) ---
    sigilo_motos: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        accion: () => {
            stats.vehiculo = "rouser";
            stats.llego_de_dia = false;
            if (stats.martillo_en_mochila) {
                stats.flags.saco_martillo_moto = true;
                sacarMartilloDeMochila();
            }
            aplicarUnaVez("conocimiento_oculto", () => {
                if (stats.linaje === "Fe" || stats.linaje === "Renegado") {
                    stats.estrategia += 10;
                }
            });
        },
        texto: () => {
            if (stats.abandono_grupo) {
                return `Soltás al grupo atrás y te movés ${p("agachado", "agachada")} hacia el cajón de motos sobre calle La Rioja, reprimiendo la culpa que te quema el estómago. Tu <b>Rouser P150</b> está intacta.<br><br>
                Al levantar la vista hacia la Plaza San Martín, la carnicería se ve todavía peor a nivel de la calle: una marea de gente corre a ciegas, autos chocan tratando de salir del microcentro y entre la masa hay horrores cazando.<br><br>
                Te subís despacio a la moto y metés la llave en el tambor con las manos transpiradas.`;
            }

            let logicaMitos = (stats.linaje === "Fe" || stats.linaje === "Renegado")
                ? `Tu sangre reconoce las sombras. Entendés de inmediato: <i>no son los Mitos</i>. Las figuras legendarias liberadas del sello infectan el ambiente. La rabia de esta gente adopta formas folclóricas. Un tipo se encoge, deformándose como el Pombero, lleno de furia. Otro se alarga. No son los demonios originales, son víctimas mutadas por su propia psiquis colectiva.`
                : `Solo ves un virus rábico. La gente enloquece y ataca. No tenés idea de por qué algunos mutan sus huesos o les crece pelo, solo sabés que es una infección biológica brutal.`;

            return `Te movés ${p("agachado", "agachada")} hacia la derecha, doblando en La Rioja. Tu <b>Rouser P150</b> está intacta. Pero al mirar hacia el otro lado de la calle, se te hiela la sangre.<br><br>
            La Plaza San Martín es una carnicería. Una marea de gente corre en todas direcciones. Autos fuera de control chocan tratando de escapar. Y entre la masa, hay horrores cazando.<br><br>
            Te subís despacio a la moto. Ponés la llave en el tambor, pero el caos te obliga a congelarte durante quince segundos. Tu cerebro de ${p("sociólogo", "socióloga")} empieza a procesar el horror.<br><br>
            ${logicaMitos}`;
        },
        opciones: () => [
            {
                texto: stats.abandono_grupo ? "Prepararte para arrancar la moto" : "Mirar hacia el mástil de la plaza...",
                destino: "sigilo_motos_regla"
            }
        ]
    },

    sigilo_motos_regla: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let notaMartillo = stats.flags.saco_martillo_moto
                ? `<br><br>Sin soltar la vista de la esquina, te bajás una tira de la mochila, abrís el cierre de un tirón y sacás el <b>martillo casero</b> para calzártelo firme en la cintura de la campera. Si tenés que usarlo, no vas a tener tiempo de hurgar adentro.`
                : "";

            if (stats.abandono_grupo) {
                return `Ya sabés de sobra la regla desde el Montoya: cinco segundos tras un rasguño y te volvieron bestia; si te acorralan, sos comida.${notaMartillo}<br><br>
                Un rugido seco te avisa que una de las criaturas que bajaban desde el instituto te acaba de ver. Tenés que arrancar ya. El arranque eléctrico de la moto viene fallando y hace un chispazo ruidoso. La patada es silenciosa, pero requiere fuerza y técnica a la primera.`;
            }

            return `Independientemente de su origen, la mecánica del desastre es clara. Observás a un oficinista cerca del mástil de la plaza recibir un zarpazo de un infectado. Contás mentalmente.<br>
            <i>Uno... dos... tres...</i><br>
            A los cinco segundos, el oficinista se desploma. Sus huesos crujen, se levanta con los ojos inyectados en sangre y se abalanza sobre otra persona. El contagio por rasguño es fulminante.<br>
            Pero a pocos metros, un grupo de cuatro criaturas acorrala a un policía y, en lugar de mutarlo, lo devoran por completo.<br>
            <i>Si me rasguñan, muto. Si me acorralan, soy comida.</i>${notaMartillo}<br><br>
            Un rugido te avisa que el infectado de Ayacucho te vio. Tenés que arrancar ya. El arranque eléctrico de la moto viene fallando y hace un chispazo ruidoso. La patada es silenciosa, pero requiere fuerza y técnica a la primera.`;
        },
        opciones: [
            { texto: "Darle a la patada (kickstart)", destino: "arranque_patada", efecto: "patada" },
            { texto: "Apretar el encendido eléctrico", destino: "arranque_electrico" }
        ]
    },

    arranque_patada: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            const criatura = stats.abandono_grupo ? "la criatura que bajó del instituto" : "la criatura de Ayacucho";
            const monstruo = stats.abandono_grupo ? "el monstruo que bajó del instituto" : "el monstruo de Ayacucho";

            if (stats.linaje === "Miliciano" || stats.linaje === "Renegado") {
                return `Desplegás el pedal de arranque. Sabés que el encendido eléctrico te va a delatar, así que apostás a la fuerza bruta. Te parás sobre los pedales de la Rouser, acomodás el peso de tu cuerpo y dejás caer toda tu fuerza sobre la pierna derecha en un solo movimiento seco y letal.<br><br>
                La compresión del motor cede perfectamente. El monocilíndrico ruge con un sonido ronco y hermoso. Acelerás en vacío una vez, metés primera y soltás el embrague justo cuando ${criatura} dobla la esquina corriendo en cuatro patas hacia vos.`;
            }
            return `Desplegás el pedal de arranque. Sabés que el encendido eléctrico te va a delatar, así que apostás a la fuerza bruta. Te parás sobre los pedales de la Rouser y pateás con todas tus fuerzas.<br><br>
            Tu pierna baja sin la técnica necesaria. El motor tose, se ahoga y un silbido metálico delata tu posición. Intentás patear de nuevo, ${p("desesperado", "desesperada")}, pero ${monstruo} ya te vio y corre hacia vos a una velocidad inhumana.`;
        },
        opciones: [
            {
                texto: () => (stats.linaje === "Miliciano" || stats.linaje === "Renegado") ? "Acelerar a fondo y escapar" : "¡Prepararte para el impacto!",
                destino: () => (stats.linaje === "Miliciano" || stats.linaje === "Renegado") ? "escape_moto" : "combate_moto"
            }
        ]
    },

    arranque_electrico: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            const criatura = stats.abandono_grupo ? "la criatura que bajó del instituto" : "la criatura de Ayacucho";
            let desequilibrio = `Patear el motor lleva demasiado tiempo y te deja ${p("desequilibrado", "desequilibrada")}.`;
            if (stats.linaje === "Fe" || stats.linaje === "Superviviente" || stats.linaje === "Escéptico") {
                return `${desequilibrio} Apretás el embrague a fondo, rogando a cualquier dios que escuche en esta ciudad abandonada, y presionás el botón de arranque eléctrico.<br><br>
                El burro de arranque hace un chirrido agudo, pero la chispa prende al instante. Tu decisión dio resultado. El motor arranca de golpe. Acelerás a fondo, quemando caucho sobre la vereda del estacionamiento, justo cuando las garras del infectado raspan el caño de escape de tu moto.`;
            }
            return `${desequilibrio} Apretás el embrague a fondo y presionás el botón de arranque eléctrico.<br><br>
            El burro de arranque hace un cortocircuito. Un <i>clack-clack-clack</i> seco y patético es el único sonido que sale del motor. El ruido atrae instantáneamente a ${criatura}, que corre a cuatro patas directo hacia tu motocicleta.`;
        },
        opciones: [
            {
                texto: () => (stats.linaje === "Fe" || stats.linaje === "Superviviente" || stats.linaje === "Escéptico") ? "Acelerar a fondo y escapar" : "¡Prepararte para el impacto!",
                destino: () => (stats.linaje === "Fe" || stats.linaje === "Superviviente" || stats.linaje === "Escéptico") ? "escape_moto" : "combate_moto"
            }
        ]
    },

    combate_moto: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: `La decisión fue equivocada. El motor no prendió a la primera. En dos saltos inhumanos, el monstruo cubre la distancia y se abalanza sobre el faro delantero de tu Rouser, tirándote la moto encima.<br><br>
        Caés de espaldas contra el asfalto. Las garras raspan tu ropa y la mandíbula babeante, llena de dientes astillados, se acerca a tu yugular. Tu única ventaja es tu propio instinto de lucha.`,
        opciones: () => {
            let botones = [];
            let armaCuerpo = nombreArmaEnMano();
            if (armaCuerpo) {
                let textoAccion = stats.martillo_en_mano
                    ? `Manotear el martillo y descargarlo en su sien`
                    : `Manotear ${armaCuerpo} y golpearlo en la sien`;
                botones.push({
                    texto: textoAccion,
                    destino: "matar_bicho_moto",
                    efecto: "golpe"
                });
            } else {
                botones.push({
                    texto: "Manotear el martillo casero y golpearlo en la sien",
                    bloqueada: true,
                    motivoBloqueo: "Dejaste el martillo en tu casa"
                });
                botones.push({
                    texto: "Encajarle una patada frontal al pecho",
                    destino: () => (stats.combate > 0 || stats.agilidad >= 15) ? "matar_bicho_moto" : "muerte_arranque",
                    efecto: "golpe"
                });
            }
            botones.push({
                texto: "Intentar empujarlo a mano limpia",
                destino: "muerte_arranque"
            });
            return botones;
        }
    },

    matar_bicho_moto: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let levantarMoto = stats.prota === "m"
                ? `Levantás la Rouser de un tirón, ignorando el dolor en los hombros.`
                : `Hacés palanca con las piernas y la espalda, aprovechando la adrenalina para enderezar la Rouser de una sola vez pese al tirón en los hombros.`;

            return `El impacto es seco y brutal. La criatura chilla, perdiendo el equilibrio el tiempo suficiente para que te la saques de encima a patadas. La adrenalina te inyecta una fuerza sobrehumana. ${levantarMoto} Esta vez no dudás. Pisás la patada con furia ciega y el motor ruge a la primera. Acelerás a fondo dejando a la bestia retorciéndose en el suelo.`;
        },
        opciones: [{ texto: "Escapar hacia las avenidas", destino: "escape_moto" }]
    },

    muerte_arranque: {
        nuevaPagina: true,
        esMuerte: true,
        texto: `El asfalto te raspa la cara mientras la criatura se posiciona sobre tu pecho. El aliento a sangre coagulada te inunda los pulmones. Intentás empujarla, pero la fuerza de la rabia que la consume es inhumana. Tus manos resbalan por su pelaje mugriento. Sus mandíbulas se abren de par en par sobre tu rostro, y lo último que escuchás es el eco de los gritos en la plaza.`,
        opciones: [{ texto: "«Si tan solo hubieras confiado en tu verdadero instinto y pudieras volver el tiempo atrás...»", destino: "sigilo_motos_regla" }]
    },

    escape_moto: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => `Salís ${p("disparado", "disparada")} por calle La Rioja, esquivando el primer auto chocado a centímetros del espejo retrovisor. El viento caliente de noviembre te golpea la cara. El microcentro es una zona de guerra. Acelerás a fondo, sorteando a peatones desesperados y perros callejeros que huyen despavoridos.<br><br>
        Cruzás la Avenida Corrientes derrapando, dejando atrás el epicentro del caos. El paisaje cambia bruscamente. Las calles internas son un desierto oscuro. El pánico todavía no llegó masivamente a los barrios. Doblás por los callejones, usando tu memoria geográfica para evitar las avenidas principales, buscando alcanzar <b>la Avenida Las Heras</b>.`,
        opciones: [{ texto: "Acercarte a Avenida Las Heras", destino: "escape_moto_patrulla" }]
    },

    escape_moto_patrulla: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_escape_posadas.mp3",
        texto: `A un par de cuadras de la Avenida Las Heras, los faros iluminan una escena brutal. Una patrulla Hilux de la Policía de Misiones está incrustada contra el muro de una casa, con la puerta arrancada de cuajo. Tirado a unos metros hay un oficial agonizando. Le falta la mitad del cuello. La radio de su cinturón escupe estática. En su funda táctica descansa su <b>arma reglamentaria 9mm</b>.<br><br>
        No tenés idea de cómo usar una pistola, pero mejor tener algo que nada. El problema es que detener la moto significa perder el envión y arriesgarte a que la horda te alcance. Un crujido en la copa del árbol sobre la patrulla te advierte que la bestia que atacó al policía sigue ahí arriba, lista para saltar.`,
        opciones: [
            {
                texto: "Frenar y saquear al policía (9mm y radio)",
                destino: "saquear_policia",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "Acelerar y esquivar la patrulla",
                destino: "cap4_portada",
                accion: () => { stats.prudente += 1; }
            },
            {
                texto: "Acelerar a fondo y embestir a la bestia",
                destino: "embestir_bestia",
                efecto: "golpe",
                accion: () => { stats.temerario += 2; }
            }
        ]
    },

    saquear_policia: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        accion: () => {
            aplicarUnaVez("saquear_policia", () => {
                stats.pistola = true;
                stats.radio = true;
                stats.combate += 10;
                stats.asedio += 10;
            });
        },
        texto: `Clavás los frenos y dejás la moto en marcha. Corrés hacia el oficial. El olor a sangre metálica te revuelve el estómago. Con manos temblorosas, desenganchás la radio de su cinto y tirás de la <b>pistola 9mm</b>. Pesa mucho más de lo que imaginabas en las películas.
        <div class="widget-radio">📻 VHF POLICIAL — «...Móvil 4, retrocedan, no disparen a la masa, repito, las balas no los frenan a menos que... ¡ahhh!»</div>
        Cortás la transmisión bajando el volumen al mínimo y te la colgás en el cinturón.<br><br>
        El crujido en la copa del árbol se hace ensordecedor. Algo enorme se está lanzando. Saltás a la Rouser justo cuando una sombra pesada cae sobre el capó de la Hilux, abollándolo por completo. Acelerás a fondo, perdiéndote en la oscuridad antes de que la criatura fije sus ojos en vos.`,
        opciones: [{ texto: "Acelerar hacia Avenida Las Heras", destino: "cap4_portada" }]
    },

    embestir_bestia: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        esMuerte: () => !(stats.agilidad >= 15 || stats.linaje === "Miliciano" || stats.linaje === "Renegado"),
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
        texto: () => {
            if (stats.agilidad >= 15 || stats.linaje === "Miliciano" || stats.linaje === "Renegado") {
                return `Tirás de la dirección y levantás la rueda delantera en un <i>wheelie</i> perfecto. La moto impacta como un misil de 150 kilos directamente contra el pecho de la bestia en el aire, aplastándola contra el techo de la Hilux con un crujido asqueroso de huesos rotos.<br><br>
                La suspensión de tu Rouser llora y la horquilla se dobla levemente, pero lográs mantener el equilibrio y frenás derrapando. El monstruo yace reventado sobre la chapa de la patrulla.<br><br>
                El policía, tosiendo sangre, te mira con una mezcla de shock y gratitud. Con su mano temblorosa, te extiende su <b>pistola 9mm</b>. «Apuntá... a la cabeza», susurra antes de que sus ojos se queden blancos y deje de respirar.<br><br>
                Agarrás el arma y su radio. La moto está dañada, pero sigue funcionando. Salvaste tu conciencia, pero la noche recién empieza.`;
            }
            return `Calculaste mal el <i>timing</i>. La bestia salta desde el árbol un segundo antes. Al intentar embestirla en el aire, la rueda delantera de la Rouser muerde el capó de la patrulla policial. Salís ${p("despedido", "despedida")} por encima del manubrio, estrellándote contra el parabrisas de la Hilux. Te rompés tres costillas en el impacto.<br><br>
            <span class="texto-borroso">Caés al asfalto. No podés respirar.</span> La bestia, ilesa, abandona al policía y se gira hacia vos. Es enorme, cubierta de un pelaje negro y rígido. Antes de que puedas siquiera arrastrarte, te aplasta el cráneo de un solo pisotón.`;
        },
        opciones: () => {
            if (stats.agilidad >= 15 || stats.linaje === "Miliciano" || stats.linaje === "Renegado") {
                return [{ texto: "Acelerar hacia Avenida Las Heras", destino: "cap4_portada" }];
            }
            return [{ texto: "«El heroísmo sin precisión es suicidio. Si tan solo pudieras volver el tiempo atrás...»", destino: "escape_moto_patrulla" }];
        }
    },

    // --- CAPÍTULO IV: CAJA DE FÓSFOROS (PORTADA COMPARTIDA) ---
    cap4_portada: {
        nuevaPagina: true,
        animarOpciones: true,
        musica: "cap1_escape_posadas.mp3",
        texto: `<div class="pantalla-capitulo">
            <div class="cap-etiqueta">CAPÍTULO IV</div>
            <h2 class="cap-titulo">CAJA DE FÓSFOROS</h2>
            <div class="cap-epigrafe">
                «El techo de chapa y dos centímetros de machimbre alcanzan para frenar la lluvia. No para frenar lo que despertó en el monte».
            </div>
            <div class="cap-fuente">— Rumbo al barrio Aeroclub.</div>
        </div>`,
        opciones: [
            {
                texto: "AVANZAR HACIA AEROCLUB",
                destino: () => ((stats.origen_patio === "rama2" || stats.origen_patio === "rama3") && !stats.abandono_grupo)
                    ? destinoRutaGrupo()
                    : "ruta_aeroclub"
            }
        ]
    },

    // --- CIERRE DE RAMA 1: LLEGADA AL BARRIO AEROCLUB ---
    ruta_aeroclub: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let logicaRuta = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `La urgencia por verlos te quema las venas. Pero hay un problema enorme. Tu casa no es una fortaleza de hormigón; es una vivienda prefabricada de madera. Hace meses que venís posponiendo la construcción del muro perimetral gigante que necesitás (de 2 metros de alto por 30 de frente y 35 de fondo) porque los números no te daban. Es una caja de fósforos expuesta. Ahora, mientras esquivás el fin del mundo, una epifanía cruda cruza por tu cabeza: si la civilización cayó, robar materiales de un corralón ya no es un delito, es una obligación moral para proteger a los tuyos.`
                : `Necesitás llegar y atrincherarte. Pero tu refugio es vulnerable. Es una casa prefabricada de madera, sin muro perimetral. Necesitás un paredón inmenso para estar realmente a salvo, una obra que nunca hiciste por falta de plata. Viendo el caos a tu alrededor, tu cerebro se ajusta a la nueva realidad: el dinero ya no vale nada. Saquear materiales de construcción de algún corralón cercano acaba de convertirse en tu misión principal para las próximas horas.`;

            return `Retomás el escape con el corazón en la boca. A medida que te acercás a <b>la Avenida Las Heras</b>, tu mente empieza a proyectar el destino final: tu casa en el <b>barrio Aeroclub</b>.<br><br>
            ${logicaRuta}<br><br>
            Estás a pocas cuadras de entrar al barrio. La avenida parece despejada, pero las sombras en las veredas son engañosas.`;
        },
        opciones: [
            {
                texto: () => stats.vehiculo === "pie"
                    ? "Correr directo por la avenida"
                    : "Acelerar a fondo para llegar ya",
                destino: "llegada_aeroclub_rapida",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: () => stats.vehiculo === "pie"
                    ? `Avanzar ${p("pegado", "pegada")} a los tapiales en silencio`
                    : "Apagar las luces y entrar en sigilo",
                destino: "llegada_aeroclub_lento",
                accion: () => { stats.prudente += 1; }
            }
        ]
    },

    llegada_aeroclub_rapida: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let llegadaIntro = stats.vehiculo === "pie"
                ? `La velocidad es seguridad. Encarás las últimas cuadras de tierra del barrio Aeroclub corriendo a todo lo que te dan las piernas, con la respiración ruidosa y las zapatillas golpeando el ripio hasta llegar frente a tu casa prefabricada de madera.`
                : `La velocidad es seguridad. Entrás a las calles de tierra del barrio Aeroclub acelerando a fondo. El motor rompe el silencio sepulcral. Levantás una nube de polvo rojizo, esquivando pozos hasta frenar bruscamente en el pasto, frente a tu casa prefabricada de madera.`;

            return `${llegadaIntro}<br><br>
            El ruido atrajo atención indeseada. De la zanja de enfrente emergen dos vecinos. Pero ya no son ellos. Sus ojos inyectados en sangre y sus espaldas encorvadas te confirman que la infección ya llegó al barrio. Corren hacia vos bramando.`;
        },
        opciones: () => {
            let armaCuerpo = nombreArmaEnMano();
            if (stats.pistola) {
                return [{ texto: "Sacar la pistola 9mm y disparar", destino: "llegada_aeroclub_rapida_combate", efecto: "disparo" }];
            }
            if (armaCuerpo) {
                return [{ texto: `Empuñar ${armaCuerpo} y frenarlos`, destino: "llegada_aeroclub_rapida_combate", efecto: "golpe" }];
            }
            if (stats.vehiculo !== "pie") {
                return [{ texto: "Acelerar un segundo más y barrerlos", destino: "llegada_aeroclub_rapida_combate", efecto: "golpe" }];
            }
            return [{ texto: "Patear los ladrillos a su paso", destino: "llegada_aeroclub_rapida_combate", efecto: "golpe" }];
        }
    },

    llegada_aeroclub_rapida_combate: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let bajada = stats.vehiculo === "pie" ? "" : "Dejás el vehículo. ";
            let resolucion = "";
            let armaCuerpo = nombreArmaEnMano();

            if (stats.pistola) {
                resolucion = `${bajada}Sacás la <b>pistola 9mm</b> con las manos temblando por la adrenalina. Dos disparos secos retumban en la cuadra; el retroceso te sacude las muñecas, pero frenás a los dos antes de que lleguen a tocarte.`;
            } else if (armaCuerpo && stats.prota === "m") {
                resolucion = `${bajada}Empuñás ${armaCuerpo}. Reventás la rodilla del primero de una patada frontal y despachás al segundo de un golpe seco antes de que logren morderte. Estás jadeando, bañado en sangre ajena.`;
            } else if (armaCuerpo && stats.prota === "f") {
                resolucion = `${bajada}Empuñás ${armaCuerpo}. No vas al choque de fuerza: bajás el centro de gravedad para esquivar el primer zarpazo, le descargás el arma directo en la sien aprovechando su propio envión y desviás al segundo contra el alambrado para rematarlo antes de que se incorpore. Estás jadeando, bañada en sangre ajena.`;
            } else if (stats.vehiculo !== "pie") {
                let golpeVehiculo = stats.vehiculo === "f100"
                    ? `el paragolpes de acero de la F-100`
                    : `un golpe seco con la rueda delantera de la moto`;
                resolucion = `No te bajás a regalarles el cuerpo. Acelerás de golpe un segundo más: con ${golpeVehiculo} barrés de costado al primero y obligás al segundo a trastabillar en la zanja, ganándote los segundos exactos para saltar del vehículo y encarar tu entrada.`;
            } else {
                resolucion = `No podés ir a las piñas contra dos cuerpos rabiosos. Usás el terreno que conocés de memoria: al cruzar tu portón, pateás con toda tu fuerza la pila de ladrillos sueltos y un caballete viejo de madera justo en su camino; el primero tropieza de cara contra el ripio y vos esquivás el zarpazo del segundo por centímetros para ganar la galería.`;
            }

            return `${resolucion}<br><br>
            Corrés hacia tu puerta.`;
        },
        opciones: () => [
            {
                texto: stats.vinculo === "soltero" ? "Meter la llave y encerrarte adentro" : "Golpear la puerta y gritar que abran",
                destino: "llegada_aeroclub_rapida_adentro",
                efecto: stats.vinculo === "soltero" ? "puerta_golpe" : undefined
            }
        ]
    },

    llegada_aeroclub_rapida_adentro: {
        nuevaPagina: false,
        continuacion: true,
        musica: "SILENCIO",
        texto: () => {
            let escapeLlegada = "";
            if (stats.vinculo === "familia") {
                if (stats.pareja_gen === "f") {
                    escapeLlegada = `La puerta está trabada desde adentro. «¡Soy yo, abran!», gritás. <b>${stats.nom_pareja}</b> saca el pasador llorando y te arrastra hacia adentro. <b>${stats.nom_hijo}</b> está ${hijoTexto("escondido", "escondida")} debajo de la mesa, ${hijoTexto("aterrorizado", "aterrorizada")}. Los abrazás con la ropa manchada. Llegaste a tiempo.`;
                } else {
                    escapeLlegada = `La puerta está trabada desde adentro. «¡Soy yo, abran!», gritás. <b>${stats.nom_pareja}</b> saca el pasador con el rostro pálido y la mandíbula tensa, sosteniendo un fierro en la otra mano, y te arrastra hacia adentro de un tirón antes de volver a trabar la hoja. <b>${stats.nom_hijo}</b> está ${hijoTexto("escondido", "escondida")} debajo de la mesa, ${hijoTexto("aterrorizado", "aterrorizada")}. Los abrazás con la ropa manchada. Llegaste a tiempo.`;
                }
            } else if (stats.vinculo === "pareja") {
                if (stats.pareja_gen === "f") {
                    escapeLlegada = `La puerta está trabada. «¡Soy yo!», gritás. <b>${stats.nom_pareja}</b> te abre, con un cuchillo de cocina temblando en la mano, y caen abrazados al piso del pasillo. Llegaste a tiempo.`;
                } else {
                    escapeLlegada = `La puerta está trabada. «¡Soy yo!», gritás. <b>${stats.nom_pareja}</b> te abre de golpe, con los ojos desorbitados por la tensión y un cuchillo de cocina empuñado con firmeza; te mete adentro de un brazo, pasa la llave y te aprieta fuerte contra la pared del pasillo soltando todo el aire contenido. Llegaste a tiempo.`;
                }
            } else {
                escapeLlegada = `Buscás desesperadamente las llaves en tu bolsillo. La cerradura cede. Entrás, cerrás la puerta de un portazo y pasás todos los cerrojos justo cuando un tercer infectado se estrella contra la madera del lado de afuera. Estás a salvo en tu refugio.`;
            }

            let cuandoSalir = stats.llego_de_dia ? "hoy mismo" : "mañana";

            return `${escapeLlegada}<br><br>
            El problema es evidente. La casa cruje con el impacto. Es madera. Una caja de fósforos. Para sobrevivir a esta locura, vas a tener que salir ${cuandoSalir} y construir un muro perimetral masivo, cueste lo que cueste.`;
        },
        opciones: [{ texto: "Tomarte un minuto a solas", destino: "reflexion_cierre_cap1" }]
    },

    llegada_aeroclub_lento: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let llegadaIntro = stats.vehiculo === "pie"
                ? `A dos cuadras de tu casa, bajás el ritmo y te deslizás en cuclillas por la sombra de los árboles. La precaución te va a mantener con vida.`
                : `A dos cuadras de tu casa, apagás el motor del vehículo y las luces. La precaución te va a mantener con vida. Avanzás en absoluto silencio por la calle de tierra.`;

            let escenaVecina = stats.llego_de_dia
                ? `La neblina gris de la primera mañana te permite moverte ${p("pegado", "pegada")} a los tapiales sin ser ${p("visto", "vista")}. A unos metros, junto a un farol apagado, ves a una vecina devorando a su propio perro sobre la vereda.`
                : `La oscuridad te permite ver sin ser ${p("visto", "vista")}. A unos metros, iluminada por un farol roto, ves a una vecina devorando a su propio perro sobre la vereda.`;

            return `${llegadaIntro}<br><br>
            ${escenaVecina} Pasás arrastrando los pies por la zanja opuesta, conteniendo la respiración, hasta llegar al cerco de tu terreno.<br><br>
            Te deslizás hasta la puerta trasera.`;
        },
        opciones: [
            {
                texto: () => stats.vinculo === "soltero" ? "Meter la llave en silencio y entrar" : "Hacer el golpe secreto en la puerta",
                destino: "llegada_aeroclub_lento_adentro"
            }
        ]
    },

    llegada_aeroclub_lento_adentro: {
        nuevaPagina: false,
        continuacion: true,
        musica: "SILENCIO",
        texto: () => {
            let escapeLlegada = "";
            if (stats.vinculo === "familia") {
                if (stats.pareja_gen === "f") {
                    escapeLlegada = `Hacés el golpe rítmico que usás siempre cuando te olvidás la llave. La puerta se abre unos centímetros. <b>${stats.nom_pareja}</b> te ve y ahoga un grito de alivio, tirándote hacia adentro. En el cuarto, <b>${stats.nom_hijo}</b> duerme, ${hijoTexto("ajeno", "ajena")} al fin del mundo. Los abrazás con una fuerza que te duele el pecho.`;
                } else {
                    escapeLlegada = `Hacés el golpe rítmico que usás siempre cuando te olvidás la llave. La puerta se abre unos centímetros y ves la cara tensa y pálida de <b>${stats.nom_pareja}</b> asomando con un fierro en la mano. Apenas te reconoce, suelta todo el aire contenido y te mete rápido hacia adentro. En el cuarto, <b>${stats.nom_hijo}</b> duerme, ${hijoTexto("ajeno", "ajena")} al fin del mundo. Los abrazás con una fuerza que te duele el pecho.`;
                }
            } else if (stats.vinculo === "pareja") {
                if (stats.pareja_gen === "f") {
                    escapeLlegada = `Hacés el golpe secreto en la madera. <b>${stats.nom_pareja}</b> abre y te tira del brazo hacia la oscuridad de la cocina. Lloran en silencio, abrazados contra la mesada.`;
                } else {
                    escapeLlegada = `Hacés el golpe secreto en la madera. <b>${stats.nom_pareja}</b> abre de golpe, con los nudillos blancos alrededor del picaporte, y te mete en silencio hacia la cocina. Se quedan inmóviles contra la mesada, respirando agitados y abrazados con fuerza mientras asimilan que seguís ${p("vivo", "viva")}.`;
                }
            } else {
                escapeLlegada = `Metés la llave con pulso de cirujano. La puerta se abre sin un crujido. Cerrás por dentro, pasás los cerrojos y apoyás la espalda contra la pared, soltando todo el aire retenido.`;
            }

            let cuandoSalir = stats.llego_de_dia ? "Hoy mismo" : "Mañana";

            return `${escapeLlegada}<br><br>
            Por la ventana, ves cómo la vecina infectada se levanta y empieza a olfatear el aire. Mirás las frágiles paredes de machimbre de tu casa prefabricada. El refugio no va a aguantar un asedio. ${cuandoSalir} vas a tener que salir, buscar un corralón y robar los materiales para construir el muro perimetral definitivo. Cueste lo que cueste.`;
        },
        opciones: [{ texto: "Tomarte un minuto a solas", destino: "reflexion_cierre_cap1" }]
    }
});

// ============================================================================
// BLOQUE 4: RAMA 2 — BARRICADA EN EL AULA 504 (COMPLETA)
// ============================================================================
Object.assign(escenas, {
    barricada_aula: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        accion: () => {
            stats.aliados = { enzo: true, milagros: true, damian: true, sofia: true, fernando: false };
            stats.alcohol = false;
            stats.linterna = false;
            stats.arma_aula = "";
            stats.martillo_en_mano = false;
            stats.vehiculo = "";
            stats.ruido_salida = false;
            stats.suministros_axion = false;
            stats.uso_fuego = false;
            stats.milagros_salva_grito = false;
            stats.origen_patio = "rama2";
            aplicarUnaVez("barricada_aula", () => {
                stats.combate += 5;
                stats.asedio += 10;
            });
        },
        texto: () => {
            let trabajoBancos = stats.prota === "m"
                ? `Mientras los chicos reaccionan torpemente, vos agarrás los escritorios dobles y los apilás con una fuerza nacida de la pura urgencia.`
                : `Mientras los chicos reaccionan torpemente, le hacés una seña seca a Enzo y entre los dos arrastran y traban los escritorios dobles haciendo palanca contra la hoja, ordenándoles al resto que apilen sillas detrás.`;

            return `La adrenalina borra el pánico. Cerrás la puerta de madera pesada con llave y te girás hacia los treinta alumnos que te miran petrificados.<br><br>
            —¡Los bancos contra la puerta! ¡Ya! —gritás, con una voz de mando que no sabías que tenías.<br><br>
            El entrenamiento físico responde antes que tu mente. La respiración enfocada que aprendiste sudando en el tatami para rendir ese <b>cinturón azul de karate</b> te devuelve el centro. ${trabajoBancos}<br><br>
            En menos de un minuto, el aula 504 es un búnker. Apagan los celulares. Se tiran todos al suelo, debajo del nivel de los ventiluces del pasillo. Y entonces, los escuchan llegar.`;
        },
        opciones: [{ texto: "Aguantar la respiración...", destino: "barricada_aula_golpe", efecto: "puerta_golpe" }]
    },

    barricada_aula_golpe: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: `Garras rayando las baldosas. Respiraciones húmedas y silbantes que huelen a perro mojado y sangre. Algo pesado se estrella contra la puerta de tu aula. La madera cruje, pero los pupitres aguantan. Están a salvo por ahora, pero acabás de convertir el aula en una jaula a veinte metros de altura.`,
        opciones: [
            { texto: "Buscar algo que sirva como arma", destino: "buscar_armas_aula" },
            { texto: "Asomarte a la ventana de Ayacucho", destino: "mirar_ventana" }
        ]
    },

    buscar_armas_aula: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: `Te alejás un paso de la puerta. La madera tiembla con un golpe más y después, de golpe, los embates frenan. Afuera solo quedan pasos arrastrados y respiraciones húmedas recorriendo el pasillo del quinto piso.<br><br>
        En la penumbra teñida apenas por el resplandor rojizo de la luz de emergencia, recorrés el aula con la mirada. Treinta pares de ojos te siguen en silencio absoluto. Necesitás herramientas ya.<br><br>
        <b>Enzo</b> ya está agachado al fondo forcejeando en silencio con un banco viejo que tiene las soldaduras flojas. Logra zafar una pata de caño cuadrado de hierro y te la muestra asintiendo. A dos metros, un gurí del fondo aprieta contra el pecho su <b>termo de acero inoxidable</b> recién cargado con agua hirviendo para el mate, temblando como una hoja.<br><br>
        Desde la última fila se acerca agachada <b>Sofía</b>. Abre su mochila despacio para que el cierre no haga ruido y saca una <b>trincheta de librería con hoja ancha</b>, una <b>linterna chica</b> y una botella grande de <b>alcohol en gel</b>.<br><br>
        —Es lo único que tengo que sirve, profe. Agarrá lo que necesités —susurra sin que le tiemble la voz.<br><br>
        Detrás tuyo, <b>Damián</b> niega con la cabeza mirando la puerta, haciendo girar todavía su encendedor descartable entre los dedos.<br><br>
        —Encerrarnos acá arriba fue una locura, che —murmura entre dientes—. No vamos a poder frenar lo que sea que esté afuera con útiles escolares.<br><br>
        Tenés segundos para decidir qué equipamiento tomás antes de asomarte a evaluar la calle.`,
        opciones: () => [
            {
                texto: "Caño de hierro + alcohol en gel",
                destino: "ventana_post_armas",
                accion: () => {
                    aplicarUnaVez("armas_aula_elegidas", () => {
                        stats.arma_aula = "cano";
                        stats.alcohol = true;
                        stats.linterna = false;
                        stats.combate += 10;
                    });
                }
            },
            {
                texto: "Trincheta + linterna (dejar el caño a Enzo)",
                destino: "ventana_post_armas",
                accion: () => {
                    aplicarUnaVez("armas_aula_elegidas", () => {
                        stats.arma_aula = "trincheta";
                        stats.linterna = true;
                        stats.alcohol = false;
                        stats.agilidad += 10;
                    });
                }
            },
            {
                texto: "Sacar tu martillo casero + alcohol en gel",
                destino: "ventana_post_armas",
                bloqueada: !stats.martillo_en_mochila,
                motivoBloqueo: "Dejaste el martillo en tu casa",
                accion: () => {
                    aplicarUnaVez("armas_aula_elegidas", () => {
                        sacarMartilloDeMochila();
                        stats.alcohol = true;
                        stats.linterna = false;
                        stats.moral += 10;
                    });
                }
            }
        ]
    },

    ventana_post_armas: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: `Antes de que puedas responderle a Damián, <b>Milagros</b> te tira suavemente de la manga desde el costado de las ventanas que dan a calle Ayacucho. Tiene la cara blanca del horror.<br><br>
        —Profe... mirá abajo. ¿Qué es eso? —susurra con un hilo de voz.<br><br>
        Te arrastrás hasta el marco y asomás apenas los ojos sobre el alféizar, veinte metros por encima del asfalto. La calle Ayacucho es un caos de autos atravesados y bocinas trabadas. Los faros de una camioneta chocada iluminan de lleno la esquina hacia el mural del Buffet y la Plaza San Martín.`,
        opciones: [{ texto: "Mirar hacia la esquina iluminada...", destino: "ventana_post_armas_cuenta" }]
    },

    ventana_post_armas_cuenta: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            aplicarUnaVez("conocimiento_oculto", () => {
                if (stats.linaje === "Fe" || stats.linaje === "Renegado") {
                    stats.estrategia += 10;
                }
            });
        },
        texto: () => {
            let lecturaLinaje = (stats.linaje === "Fe" || stats.linaje === "Renegado")
                ? `Tu sangre reconoce lo que tus ojos se niegan a aceptar. No es un virus común: mientras el muchacho se incorpora, su postura se achica y se deforma con la silueta torcida de un Pombero rabioso. Los mitos liberados en San Ignacio corrompen el aire y moldean la rabia colectiva.`
                : `Tu cerebro procesa los datos en frío. Un contagio rábico fulminante de cinco segundos por rasguño; si te acorralan en manada, sos carne.`;

            return `Ahí lo ves con una claridad brutal. Un muchacho corre desesperado hacia la vereda del instituto, pero una figura rabiosa y encorvada lo cruza en diagonal y le lanza un zarpazo limpio en el hombro. El muchacho logra zafar y da tres pasos más. Vos contás por puro reflejo.<br><br>
            <i>Uno... dos... tres... cuatro... cinco.</i><br><br>
            Al quinto segundo, el cuerpo del chico se quiebra hacia atrás con un espasmo violento. Se desploma sobre el cordón, sus huesos crujen de una forma antinatural y se levanta de golpe con los ojos inyectados en sangre, abalanzándose sobre una mujer que intentaba ayudarlo. A pocos metros, en cambio, tres criaturas acorralan a un hombre contra una persiana y, en lugar de dejarlo levantarse, se tiran encima para devorarlo vivo.<br><br>
            ${lecturaLinaje}<br><br>
            <i>Si te rasguñan, mutás en cinco segundos. Si te acorralan, te comen.</i><br><br>
            Bajar por la fachada desde un quinto piso es suicidio, y sabés de memoria que el edificio no tiene terraza ni salidas traseras. Si salen de esta aula, la única forma de escapar del Montoya va a ser bajando al Patio Central.`;
        },
        opciones: [{ texto: "Volver al centro del aula en silencio", destino: "silencio_y_error" }]
    },

    mirar_ventana: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        texto: () => `Ignorás por un segundo el ruido de los bancos y te arrastrás ${p("agachado", "agachada")} hasta los ventanales que dan a calle Ayacucho. <b>Milagros</b> ya está pegada a la pared, mirando hacia afuera con las manos sobre la boca. Asomás apenas la frente por encima del alféizar, a veinte metros del asfalto.<br><br>
        El microcentro de Posadas es un infierno. Los faros de un auto incrustado contra un árbol iluminan la esquina del Buffet hacia Plaza San Martín como un escenario teatral. Justo ahí ves a un hombre de traje correr hacia la vereda del Montoya. Una sombra encorvada le salta desde un coche estacionado y le clava las uñas en el cuello antes de seguir de largo.`,
        opciones: [{ texto: "No apartar la vista...", destino: "mirar_ventana_cuenta" }]
    },

    mirar_ventana_cuenta: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        accion: () => {
            aplicarUnaVez("mirar_ventana", () => { stats.estrategia += 5; });
            aplicarUnaVez("conocimiento_oculto", () => {
                if (stats.linaje === "Fe" || stats.linaje === "Renegado") {
                    stats.estrategia += 10;
                }
            });
        },
        texto: () => {
            let lecturaLinaje = (stats.linaje === "Fe" || stats.linaje === "Renegado")
                ? `Sentís un frío helado en la columna. La silueta del atacante que corrió hacia la plaza tiene la joroba y la furia antinatural del Pombero; otro que cruza en cuatro patas alarga la mandíbula como un perro gigante. No son los demonios originales: es la maldición del sello mutando a la gente a imagen de las leyendas.`
                : `Anotás la regla con frialdad quirúrgica: cinco segundos de incubación por rasguño; muerte instantánea si te rodean.`;

            return `El hombre se lleva la mano a la herida, tambalea y cae de rodillas. Contás mentalmente por inercia.<br><br>
            <i>Uno... dos... tres... cuatro... cinco.</i><br><br>
            Al quinto segundo, se arquea con una convulsión espantosa. Sus dedos se tuercen como garras y se incorpora de un salto, con los ojos desorbitados y la boca llena de espuma negra, lanzándose directo sobre otro peatón. A unos metros, cuatro atacantes tumban a un motociclista y, en vez de soltarlo, empiezan a desgarrarlo entre todos.<br><br>
            ${lecturaLinaje}<br><br>
            —De acá arriba no bajamos vivos, profe —susurra <b>Damián</b> pegado a tu hombro, con una calma casi helada, haciendo girar el encendedor entre los dedos—. Y si uno solo de esos bichos toca a alguien acá adentro, en cinco segundos nos matamos entre todos.<br><br>
            Volvés la vista hacia el salón. Los golpes en la puerta acaban de detenerse, dejando un silencio denso. Tenés apenas un momento para armarte antes de decidir qué hacer.`;
        },
        opciones: [{ texto: "Buscar herramientas entre los alumnos", destino: "armarse_post_ventana" }]
    },

    armarse_post_ventana: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => `Te movés ${p("agachado", "agachada")} hacia el centro del aula. <b>Enzo</b> ya arrancó sin hacer ruido la pata de caño de un pupitre desoldado y sostiene el fierro con firmeza. A su lado, un gurí nervioso aprieta un <b>termo de acero inoxidable</b> hirviendo contra el pecho.<br><br>
        <b>Sofía</b>, desde el fondo, te hace una seña y abre su mochila con sumo cuidado. Adentro ves una <b>trincheta industrial</b>, una <b>linterna chica</b> y una botella grande de <b>alcohol en gel</b>.<br><br>
        —Agarrá lo que te sirva, profe —susurra.`,
        opciones: () => [
            {
                texto: "Caño de hierro + alcohol en gel",
                destino: "silencio_y_error",
                accion: () => {
                    aplicarUnaVez("armas_aula_elegidas", () => {
                        stats.arma_aula = "cano";
                        stats.alcohol = true;
                        stats.linterna = false;
                        stats.combate += 10;
                    });
                }
            },
            {
                texto: "Trincheta + linterna (dejar el caño a Enzo)",
                destino: "silencio_y_error",
                accion: () => {
                    aplicarUnaVez("armas_aula_elegidas", () => {
                        stats.arma_aula = "trincheta";
                        stats.linterna = true;
                        stats.alcohol = false;
                        stats.agilidad += 10;
                    });
                }
            },
            {
                texto: "Sacar tu martillo casero + alcohol en gel",
                destino: "silencio_y_error",
                bloqueada: !stats.martillo_en_mochila,
                motivoBloqueo: "Dejaste el martillo en tu casa",
                accion: () => {
                    aplicarUnaVez("armas_aula_elegidas", () => {
                        sacarMartilloDeMochila();
                        stats.alcohol = true;
                        stats.linterna = false;
                        stats.moral += 10;
                    });
                }
            }
        ]
    },

    silencio_y_error: {
        nuevaPagina: true,
        musica: "SILENCIO",
        texto: `En el pasillo vuelve a reinar un silencio sepulcral. A través de los <b>ventiluces</b> —esas ventanas angostas de 45 por 60 centímetros que corren arriba, contra el techo de la pared del pasillo— apenas se distinguen sombras moviéndose hacia las escaleras. Un alarido lejano en el tercer piso parece haberlos distraído. Los pasos se alejan.<br><br>
        Nadie respira. El aula 504 es un horno húmedo lleno de olor a transpiración y miedo. Cerca de la esquina, una chica empieza a hiperventilar con un sollozo agudo; <b>Milagros</b> la abraza rápido y le apoya la mano suavemente sobre la boca para ahogar el ruido, haciéndole señas para que respire con ella.<br><br>
        <b>Enzo</b> te hace una seña desde la pila de pupitres: quiere calzar un banco más en la base porque la cerradura está floja. El chico del fondo intenta correrse de rodillas para hacerle lugar, con las manos empapadas en sudor.<br><br>
        Su codo roza el borde del escritorio docente, justo donde había apoyado su <b>termo de acero inoxidable</b>.<br><br>
        El cilindro metálico se inclina en cámara lenta. Enzo se tira para atraparlo. Sus dedos rozan el tapón de plástico, pero lo único que logra es empujarlo más lejos.`,
        opciones: [{ texto: "¡Intentar frenar el termo!", destino: "silencio_y_error_termo", efecto: "termo_metal" }]
    },

    silencio_y_error_termo: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: `<i>¡CLAAAANG!</i><br><br>
        El termo golpea de lleno contra el piso de mosaico, rebota dos veces y rueda haciendo un estruendo metálico que reverbera por todo el salón y se escapa limpio hacia el pasillo vacío como el tañido de una campana.<br><br>
        Durante dos segundos eternos, nadie mueve un músculo. El chico del termo se queda petrificado, con lágrimas cayéndole por la cara.<br><br>
        Al tercer segundo, desde el hueco de las escaleras sube un coro de chillidos guturales. No es uno ni son dos. Es una estampida frenética subiendo los escalones de golpe hacia el quinto piso.<br><br>
        —¡A la puerta, viejo! ¡Aguanten los bancos! —ruge Enzo, clavando los pies en el piso.<br><br>
        El impacto contra la madera es brutal. La barricada se corre diez centímetros hacia atrás con un chirrido espantoso. Pero esta vez no se quedan empujando a ciegas. Algo pesado trepa por los marcos del pasillo y golpea de lleno los vidrios altos.`,
        opciones: [{ texto: "¡Cuidado arriba, el ventiluz!", destino: "silencio_y_error_ventiluz", efecto: "vidrio" }]
    },

    silencio_y_error_ventiluz: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: `<i>¡CRACK!</i><br><br>
        El <b>ventiluz de 45×60 cm</b> más cercano a la puerta estalla hacia adentro en una lluvia de esquirlas. Sin una pizca de instinto de conservación, una criatura demacrada y rabiosa mete la cabeza y los hombros por el hueco diminuto. Los filos irregulares del vidrio roto le abren tajos profundos en la cara, las costillas y los antebrazos, salpicando sangre oscura sobre los pupitres de adelante. No frena. No grita de dolor. Se retuerce y se desgarra la propia carne para forzar el torso hacia adentro del aula mientras otra mano ya se agarra del marco de al lado.<br><br>
        Al mismo tiempo, la hoja de la puerta se raja al medio con un chasquido seco. No hay puertas que conecten con otros cursos: salir de acá implica despejar el pasillo por la puerta o jugarse la vida por el ventiluz del fondo. Tenés tres segundos antes de que el aula se vuelva una carnicería.`,
        opciones: () => [
            {
                texto: "Frenar la brecha con el termo hirviendo y tu arma",
                destino: "defensa_ventiluz",
                efecto: "golpe",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "Rociar alcohol en gel y prender fuego con Damián",
                destino: "brecha_fuego",
                efecto: "fuego",
                bloqueada: stats.alcohol !== true,
                motivoBloqueo: "No agarraste el alcohol en gel de Sofía"
            },
            {
                texto: "Escapar por el ventiluz del fondo mientras Enzo aguanta",
                destino: "escape_ventiluz_fondo"
            }
        ]
    },

    defensa_ventiluz: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        texto: () => {
            let armaUsada = stats.martillo_en_mano
                ? "martillo casero"
                : (stats.arma_aula === "cano" ? "caño de hierro" : "trincheta");

            return `No dudás un segundo. Levantás el termo del piso, desenroscás la tapa de un tirón y te subís de un salto sobre el primer pupitre justo cuando el torso ensangrentado de la criatura asoma medio cuerpo por el ventiluz de 45×60.<br><br>
            Le arrojás el chorro de agua hirviendo directo a la cara y descargás tu ${armaUsada} contra su cráneo. El vapor le abrasa los ojos; la bestia aúlla y se sacude con una violencia animal, trabada entre los vidrios rotos. <b>Enzo</b> salta a tu lado y le parte la clavícula de un golpe seco, empujándola de vuelta hacia el pasillo.<br><br>
            Pero en el espasmo final antes de caer, las uñas negras y partidas de la criatura alcanzan a abrirle un surco sangrante en el antebrazo al chico del termo, que se había acercado a ayudar.<br><br>
            El chico cae de espaldas mirando su propio brazo. Nadie entiende todavía por qué te congelás. Vos sí sabés.`;
        },
        opciones: [{ texto: "¡Atrás! ¡Aléjense de él YA!", destino: "defensa_ventiluz_contagio" }]
    },

    defensa_ventiluz_contagio: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: `<i>Uno... dos...</i><br><br>
        —¡Atrás! ¡Aléjense de él YA! —gritás, sintiendo que se te desgarra la garganta.<br><br>
        <i>Tres... cuatro...</i><br><br>
        El chico levanta la vista hacia Milagros con terror puro. —Profe, me arde... me arde mucho...<br><br>
        <i>Cinco.</i><br><br>
        Sus pupilas se dilatan hasta tragarse el iris. Se lanza a cuatro patas sobre los bancos justo cuando la puerta principal finalmente se parte al medio y la barricada se derrumba en una avalancha de madera y metal.<br><br>
        El pánico borra cualquier resto de orden. Más de veinte alumnos corren ciegos en todas direcciones; la confusión y los gritos adentro del salón atraen a los infectados hacia el centro del aula, dejando un segundo de hueco mortal en el corredor hacia las escaleras. <b>Damián</b> ya se abrió paso a codazos hacia el pasillo despejado. <b>Enzo</b> y <b>Sofía</b> te cubren la espalda, pero <b>Milagros</b> se quedó paralizada mirando al compañero mutado lanzarse sobre otro alumno.`,
        opciones: [
            {
                texto: "Volver dos pasos y arrastrar a Milagros",
                destino: "patio_central_montoya",
                accion: () => {
                    stats.aliados.damian = false;
                    aplicarUnaVez("defensa_ventiluz_decision", () => { stats.moral += 10; });
                }
            },
            {
                texto: "Rajar ya por el hueco que abrió Damián",
                destino: "patio_central_montoya",
                accion: () => {
                    aplicarUnaVez("defensa_ventiluz_decision", () => {
                        stats.agilidad += 5;
                        stats.culpa += 20;
                    });
                    if (stats.linaje === "Fe" || stats.linaje === "Miliciano") {
                        stats.milagros_salva_grito = true;
                    } else {
                        stats.aliados.milagros = false;
                    }
                }
            }
        ]
    },

    brecha_fuego: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        accion: () => {
            stats.alcohol = false;
            stats.uso_fuego = true;
            aplicarUnaVez("brecha_fuego", () => {
                stats.estrategia += 10;
            });
        },
        texto: `—¡Damián, el encendedor! ¡Metele! —gritás mientras destapás a mordiscones la botella de alcohol en gel de <b>Sofía</b>.<br><br>
        Apretás el envase con toda tu fuerza, rociando un chorro espeso y transparente sobre los hombros desgarrados de la bestia trabada en el ventiluz de 45×60 y dejando una línea húmeda sobre la madera astillada de la puerta. <b>Damián</b>, sin dudar un segundo, enciende su encendedor descartable y lo arroja contra el vidrio roto.<br><br>
        <i>¡WHOOSH!</i><br><br>
        Una llamarada azul y naranja estalla de golpe en la oscuridad. El olor a alcohol y pelo quemado inunda el aula. La criatura atrapada en el ventiluz se prende fuego como una antorcha viva, chillando con un sonido agudo y espantoso mientras se desploma hacia atrás sobre los otros infectados que se amontonaban en el pasillo.<br><br>
        El fuego los hace retroceder en confusión hacia el ala contraria, despejando el acceso hacia la escalera. <span class="texto-borroso">Pero el humo denso empieza a ahogar el aula 504 y las cortinas prenden rápido.</span><br><br>
        —¡Corran los bancos, hay que rajar por la escalera! ¡Pegados a la pared! —ordenás.<br><br>
        En la estampida a través del humo, la masa de treinta estudiantes se desarma por completo: muchos corren ciegos hacia el baño o los pisos equivocados por puro terror. Solo el núcleo que te siguió el ritmo desde el principio —<b>Enzo, Milagros, Sofía y Damián</b>— se cierra detrás tuyo en bloque y atraviesa el umbral humeante detrás de tu espalda.`,
        opciones: [{ texto: "Bajar hacia el Patio Central", destino: "patio_central_montoya" }]
    },

    escape_ventiluz_fondo: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        texto: `La madera de la puerta cruje como un hueso seco y se parte en dos mitades mientras la criatura del ventiluz delantero cae pesadamente sobre los pupitres de adelante. El aula entera estalla en gritos; salir por la puerta ahora es tirarse directo a sus fauces.<br><br>
        Te girás hacia el fondo del salón. El último <b>ventiluz de 45×60 cm</b>, alejado del amontonamiento de la entrada, da al tramo despejado del pasillo que lleva a la escalera.`,
        opciones: [{ texto: "Reventar el vidrio del ventiluz", destino: "escape_ventiluz_fondo_salto", efecto: "vidrio" }]
    },

    escape_ventiluz_fondo_salto: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: `—¡Todos al fondo! ¡Suban a los bancos! —ordenás mientras envolvés tu brazo con una campera y reventás el vidrio del ventiluz de un golpe limpio, barriendo los bordes filosos del marco con una silla para que nadie se corte al pasar.<br><br>
        El espacio es angosto, apenas entran los hombros de costado. <b>Damián</b> sube de un salto, se desliza cabeza primero y cae al pasillo. Vos y <b>Sofía</b> empujan a <b>Milagros</b> hacia arriba para que pase por el hueco, mientras los demás alumnos se atropellan entre gritos detrás de ustedes.`,
        opciones: [{ texto: "Mirar hacia la puerta...", destino: "escape_ventiluz_fondo_enzo" }]
    },

    escape_ventiluz_fondo_enzo: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: `Pero en la puerta, la pila de escritorios empieza a venirse abajo. Si cae ahora, la horda barre el salón entero antes de que puedan terminar de salir. De golpe, <b>Enzo</b> mete todo su cuerpo cruzado entre dos escritorios dobles y el marco roto, usando su espalda y sus piernas de albañil para trabar la avalancha. Las venas del cuello le sobresalen; las uñas de los infectados rasguñan el aire a centímetros de su nuca.<br><br>
        —¡Sacalos de acá, profe! ¡No aguanto más de diez segundos! —ruge con los dientes apretados—. ¡Llevate a las gurisas, carajo!<br><br>
        <b>Sofía</b> ya pasó el torso por el ventiluz y te estira la mano desde el pasillo, con <b>Milagros</b> llorando abajo y <b>Damián</b> mirando hacia las escaleras. Vos todavía estás arriba del pupitre, a cinco metros de Enzo.`,
        opciones: [
            {
                texto: "Pasar por el ventiluz y salvar a las chicas",
                destino: "patio_central_montoya",
                accion: () => {
                    stats.aliados.enzo = false;
                    aplicarUnaVez("sacrificio_enzo", () => {
                        stats.culpa += 20;
                        stats.estrategia += 10;
                        stats.prudente += 1;
                    });
                }
            },
            {
                texto: "Bajar del pupitre y lanzarte a sacar a Enzo",
                destino: "rescate_enzo",
                efecto: "golpe",
                accion: () => { stats.temerario += 2; }
            }
        ]
    },

    rescate_enzo: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        esMuerte: () => !(stats.combate >= 15 || stats.agilidad >= 20 || stats.linaje === "Miliciano" || stats.martillo_en_mano),
        accion: () => {
            let exito = stats.combate >= 15 || stats.agilidad >= 20 || stats.linaje === "Miliciano" || stats.martillo_en_mano;
            if (exito) {
                aplicarUnaVez("rescate_enzo", () => {
                    stats.salud = Math.max(10, stats.salud - 20);
                    stats.aliados.damian = false;
                    stats.moral += 20;
                });
            }
        },
        texto: () => {
            let exito = stats.combate >= 15 || stats.agilidad >= 20 || stats.linaje === "Miliciano" || stats.martillo_en_mano;
            let armaUsada = stats.martillo_en_mano
                ? "martillo casero"
                : (stats.arma_aula === "cano" ? "caño de hierro" : "trincheta");

            if (exito && stats.prota === "m") {
                return `—¡Nadie se queda acá! —rugís. La disciplina física que entrenaste en el tatami te alinea la cadera y el golpe sale limpio, brutal. Hundís tu ${armaUsada} directo en el rostro de la primera bestia que asomaba sobre el escritorio y metés una patada frontal al pecho de la segunda, haciéndola rebotar contra el pasillo.<br><br>
                El esfuerzo te cuesta un golpe seco contra el marco que te deja sin aire, pero te regala tres segundos de oro. Agarrás a <b>Enzo</b> del cuello de la remera, lo arrancás del marco y salen disparados por la brecha lateral hacia donde <b>Milagros</b> y <b>Sofía</b> los esperan cerca de las escaleras. <b>Damián</b> ya desapareció bajando por su cuenta.`;
            }

            if (exito && stats.prota === "f") {
                return `—¡Nadie se queda acá! —gritás. Sabés que no podés ganarles a fuerza bruta, así que apostás a la velocidad y a la precisión que entrenaste en el tatami. Te deslizás por debajo del primer zarpazo, descargás tu ${armaUsada} con un corte seco y certero en el rostro de la primera bestia y metés una patada lateral seca a la rodilla de la segunda para que se desplome trabando el marco.<br><br>
                Un codo perdido te golpea duro las costillas y te deja sin aire, pero el hueco alcanza: tomás a <b>Enzo</b> del brazo mientras él empuja el último banco con el hombro y salen disparados por la brecha hacia donde <b>Milagros</b> y <b>Sofía</b> los esperan cerca de las escaleras. <b>Damián</b> ya desapareció bajando por su cuenta.`;
            }

            return `Te tirás de frente para cubrir a Enzo, pero la fuerza de tres cuerpos rabiosos empujando a la vez te supera por completo. El primer pupitre vuela por el aire y te parte las costillas; caés de espaldas justo cuando el peso de la horda vence la puerta.<br><br>
            Las garras te clavan al piso antes de que puedas gritar. Enzo intenta sacártelos de encima, pero ya es tarde: los dientes se cierran sobre tu garganta.`;
        },
        opciones: () => {
            let exito = stats.combate >= 15 || stats.agilidad >= 20 || stats.linaje === "Miliciano" || stats.martillo_en_mano;
            if (exito) {
                return [{ texto: "Bajar corriendo hacia el Patio Central", destino: "patio_central_montoya" }];
            }
            return [{ texto: "«Si tan solo hubieras encontrado otra forma de frenarlos... o pudieras volver el tiempo atrás...»", destino: "silencio_y_error" }];
        }
    }
});

// ============================================================================
// BLOQUE 5: RAMA 3 — HUIDA EN GRUPO POR LAS ESCALERAS (COMPLETA)
// ============================================================================
Object.assign(escenas, {
    huida_grupo: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        accion: () => {
            stats.aliados = { enzo: true, milagros: true, damian: false, sofia: true, fernando: false };
            stats.alcohol = false;
            stats.linterna = false;
            stats.arma_aula = "";
            stats.martillo_en_mano = false;
            stats.vehiculo = "";
            stats.ruido_salida = false;
            stats.suministros_axion = false;
            stats.uso_fuego = false;
            stats.celular_perdido = false;
            stats.origen_patio = "rama3";
            aplicarUnaVez("huida_grupo", () => {
                stats.estrategia += 5;
                stats.agilidad -= 5;
            });
        },
        texto: () => {
            let notaMochila = stats.martillo_en_mochila
                ? `Manoteás tu mochila del respaldo de la silla —el peso del martillo adentro te recuerda por qué lo trajiste— y abrís la puerta.`
                : `Manoteás tu mochila del respaldo de la silla y abrís la puerta.`;

            return `Tu mente sociológica sabe que la masa en pánico es estúpida y predecible, pero tu instinto docente te prohíbe dejarlos atrás. Las películas de terror te enseñaron una regla de oro: quedarse encerrado es una sentencia de muerte. Moverse es vivir.<br><br>
            —¡Dejen los apuntes en los bancos! ¡Agarren solo lo indispensable y salimos hacia la escalera antes de que suban! —ordenás en un susurro violento—. Si alguien grita o se separa, nos matan a todos. ¿Entendido?<br><br>
            ${notaMochila} El pasillo del quinto piso está a oscuras, iluminado solo por las luces rojas titilantes de las salidas de emergencia. El grupo avanza pegado a la pared, temblando. Liderás la marcha, sintiendo el peso muerto de treinta vidas en tus hombros. La agilidad no sirve de nada cuando tenés que frenar a cada paso para que una alumna que llora en silencio no se tropiece.`;
        },
        opciones: [{ texto: "Bajar hacia el descanso del tercer piso", destino: "huida_grupo_escalera" }]
    },

    huida_grupo_escalera: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: `Llegan al descanso del tercer piso. Abajo, el sonido de huesos partiéndose y los gruñidos guturales son ensordecedores. Y entonces ocurre lo inevitable. Alguien pisa su propio cordón y rueda tres escalones. El golpe reverbera por todo el hueco de la escalera.<br><br>
        El ruido de abajo se detiene. Un par de ojos amarillos, brillantes en la oscuridad, gira hacia arriba para mirarlos, y el edificio no tiene terraza a la que escapar. Tenés dos segundos para actuar.`,
        opciones: [
            {
                texto: "Arrancar el extintor y abrir brecha",
                destino: "combate_escalera",
                efecto: "golpe",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "Desviar al pasillo del 3° hacia la otra escalera",
                destino: "rodeo_tercer_piso",
                accion: () => { stats.prudente += 1; }
            }
        ]
    },

    combate_escalera: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        accion: () => {
            aplicarUnaVez("combate_escalera", () => {
                stats.arma_aula = "extintor";
                stats.combate += 10;
            });
        },
        texto: `Arrancás el matafuegos rojo del soporte de un tirón, sacás el seguro de metal y te plantás delante de los chicos justo cuando dos figuras rabiosas saltan escalones arriba en cuatro patas.<br><br>
        Apretás la palanca a fondo.<br><br>
        <i>¡PSSSSSSSHHHHH!</i><br><br>
        Un chorro violento de polvo químico blanco inunda todo el hueco de la escalera, <span class="texto-borroso">convirtiendo el aire en una nube densa e irrespirable.</span> Las criaturas chillan cegadas, resbalando sobre el polvo fino y cayendo pesadamente contra el descanso del segundo piso. Cuando la primera intenta trepar a tientas por la baranda, aprovechás el envión y le descargás el cilindro de acero directo en la mandíbula con un golpe seco que la hace rodar hacia abajo.<br><br>
        —¡Bajen ahora, tapándose la boca! ¡Metele, carajo! —rugís.<br><br>
        La nube blanca desata el caos total en el grupo: entre toses y gritos, más de veinte alumnos se dispersan por el segundo y primer piso buscando aulas vacías donde meterse, y <b>Damián</b> aprovecha el desbande para cortarse solo escaleras abajo entre la polvareda sin mirar atrás. Aferrando todavía el extintor pesado como maza, bajás de a tres escalones hasta planta baja con el único grupo que no te perdió el rastro: <b>Enzo</b>, <b>Milagros</b> y <b>Sofía</b>.`,
        opciones: [{ texto: "Bajar al Pasillo Principal de Ingreso", destino: "encuentro_fernando_grupo" }]
    },

    rodeo_tercer_piso: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        accion: () => {
            aplicarUnaVez("rodeo_tercer_piso", () => {
                stats.estrategia += 10;
                stats.moral -= 5;
            });
        },
        texto: `—¡Atrás! ¡Al pasillo del tercero, vamos por la otra escalera! —ordenás en un susurro quebrado.<br><br>
        Giran en seco justo cuando el primer alarido sube por el hueco. Corren a ciegas por el corredor oscuro del tercer piso. El pánico rompe la fila en pedazos: varios alumnos se meten desesperados en los baños y en aulas vacías cerrando con llave desde adentro; <b>Damián</b> te pasa por el costado a toda velocidad y desaparece escaleras abajo por su cuenta sin mirar atrás.<br><br>
        Vos te frenás medio segundo en la esquina para reagrupar a los que todavía te miran esperando una señal: <b>Enzo</b> sostiene el ritmo atrás para que nadie quede rezagado, <b>Sofía</b> lleva su mochila bien aferrada y <b>Milagros</b> corre pegada a tu codo. Bajan por la escalera interna en absoluto silencio hasta desembocar en el pasillo de planta baja, justo frente a la entrada principal.`,
        opciones: [{ texto: "Asomarte al Pasillo Principal", destino: "encuentro_fernando_grupo" }]
    },

    encuentro_fernando_grupo: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        accion: () => {
            if (stats.martillo_en_mochila && stats.arma_aula !== "extintor") {
                stats.flags.saco_martillo_garita = true;
                sacarMartilloDeMochila();
            }
            aplicarUnaVez("conocimiento_oculto", () => {
                if (stats.linaje === "Fe" || stats.linaje === "Renegado") {
                    stats.estrategia += 10;
                }
            });
        },
        texto: () => {
            let notaOculta = (stats.linaje === "Fe" || stats.linaje === "Renegado")
                ? `Tu sangre te lo grita antes que tu mente: no es solo rabia, la deformación torcida de sus cuerpos copia las siluetas de las viejas leyendas de la selva.<br><br>`
                : "";

            return `El <b>Pasillo Principal de Ingreso</b> está bañado en luz roja de emergencia. A diez metros, los molinetes eléctricos están trabados y las puertas de blindex que dan a <b>calle Ayacucho</b> vibran con golpes secos desde afuera. Del otro lado del vidrio, en la vereda iluminada por autos chocados, alcanzás a ver cómo una figura encorvada rasguña a un muchacho; en exactamente <b>cinco segundos</b>, el chico se desploma, sus huesos crujen y se levanta rabioso para atacar a otro peatón.<br><br>
            ${notaOculta}—¡Profe! ¡Por acá, bajen la cabeza! —susurra una voz temblorosa desde la penumbra de la garita.<br><br>
            Es <b>Fernando</b>, el histórico recepcionista del Montoya. Está agazapado detrás del mostrador aferrando su Biblia gastada, con los ojos desorbitados pero firmes.`;
        },
        opciones: [{ texto: "Agacharte junto a la garita", destino: "encuentro_fernando_decision" }]
    },

    encuentro_fernando_decision: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: () => {
            let notaMartillo = stats.flags.saco_martillo_garita
                ? `<br><br>${p("Agachado", "Agachada")} junto al mostrador, aprovechás dos segundos para bajar el cierre de tu mochila, sacar el <b>martillo casero</b> y empuñarlo con firmeza. Ya no es momento de andar con las manos vacías.`
                : "";

            return `—«Caerán a tu lado mil, y diez mil a tu diestra...» —musita rápido mientras los frena con la mano—. No salgan por los molinetes, profe, están por reventar el blindex y con tantos gurises no pasan ni a palos. Y ya vienen bajando por el hueco de la escalera.${notaMartillo}<br><br>
            Escuchás garras raspando el granito desde el primer piso y el primer cristal del blindex rajándose frente a ustedes. El acceso directo al Patio Central quedó cortado por dos sombras que acaban de cruzar desde el costado. Acá mismo, a pocos pasos de la garita de Fernando, solo tienen <b>dos puertas inmediatas</b>:<br>
            • A la derecha, bajando las escaleras hacia el subsuelo, la puerta de madera del <b>Oratorio</b>.<br>
            • A la izquierda, las puertas dobles del <b>Salón Auditórium</b>, que cruza todo el ala oeste y tiene salida trasera hacia el <b>Pasillo del Aula Magna</b> y el <b>Patio Central</b>.<br><br>
            Fernando te mira esperando tu orden, con su manojo de llaves colgando del cinto. Tenés tres segundos.`;
        },
        opciones: [
            {
                texto: "Bajar al Oratorio y encerrarse bajo llave",
                destino: "refugio_oratorio"
            },
            {
                texto: "Meter a Fernando y a todos al Auditórium",
                destino: "salon_auditorium",
                accion: () => {
                    stats.aliados.fernando = true;
                    aplicarUnaVez("decision_fernando_rama3", () => { stats.moral += 10; });
                }
            },
            {
                texto: "Entrar al Auditórium (Fernando traba afuera)",
                destino: "salon_auditorium",
                accion: () => {
                    stats.aliados.fernando = false;
                    stats.fernando_estado = "montoya_murio";
                    aplicarUnaVez("decision_fernando_rama3", () => { stats.culpa += 15; });
                }
            }
        ]
    },

    refugio_oratorio: {
        nuevaPagina: true,
        musica: "cap1_calma_refugio.mp3",
        texto: `El pánico y el agotamiento te doblan las rodillas. Empujás a <b>Milagros</b>, <b>Sofía</b> y <b>Enzo</b> escaleras abajo hacia el subsuelo, con <b>Fernando</b> cerrando la marcha y pasando la traba de la puerta de madera maciza del <b>Oratorio</b>.<br><br>
        Al instante, el ruido del fin del mundo parece amortiguarse detrás del hormigón. Adentro reina un silencio distinto, profundo, casi tibio. La tenue luz roja de la salida de emergencia apenas alcanza a recortar el perfil del sagrario y el crucifijo sobre el altar. No hay ventanas. No hay salidas traseras. Es una caja de cemento bajo tierra.`,
        opciones: [{ texto: "Aferrarte a la oscuridad detrás de la puerta...", destino: "refugio_oratorio_golpe", efecto: "puerta_golpe" }]
    },

    refugio_oratorio_golpe: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_calma_refugio.mp3",
        texto: `A los diez segundos, el blindex de arriba estalla en mil pedazos y una estampida de pasos rabiosos baja golpeando los escalones hacia el subsuelo. Un impacto brutal sacude la puerta. Las bisagras gimen.`,
        opciones: () => {
            if (stats.linaje === "Fe") {
                return [{ texto: "Acercarte al altar junto a Fernando", destino: "refugio_oratorio_desenlace" }];
            }
            if (stats.linaje === "Superviviente") {
                return [{ texto: "Encarar a Fernando y buscar otra salida", destino: "refugio_oratorio_desenlace" }];
            }
            return [{ texto: "Acompañar la oración frente al altar", destino: "refugio_oratorio_desenlace" }];
        }
    },

    refugio_oratorio_desenlace: {
        nuevaPagina: false,
        continuacion: true,
        musica: () => stats.linaje === "Fe" ? "SILENCIO" : "cap1_calma_refugio.mp3",
        esMuerte: () => stats.linaje !== "Fe",
        texto: () => {
            if (stats.linaje === "Fe") {
                return `Sentís una calma imposible, más honda que el miedo, subiéndote por el pecho como el recuerdo de una sangre antigua que ya venció a estas sombras en 1641. Caminás despacio junto a <b>Fernando</b> hasta quedar delante de Jesús en el altar, tomás las manos heladas de <b>Milagros</b>, <b>Sofía</b> y <b>Enzo</b> y empezás a rezar en voz firme, sin que te tiemble una sílaba, mientras la madera cruje a punto de partirse: <i>«¡Calla, enmudece!»</i>.`;
            }

            if (stats.linaje === "Superviviente") {
                return `La bronca te hierve en la garganta. Cuando ves a <b>Fernando</b> arrodillarse frente al altar abriendo su Biblia, la paciencia se te termina de golpe. —¿Qué carajo hacés rezando, viejo?! ¡Nos metiste en una tumba! —le gritás, pateando un banco de madera que retumba contra el altar con un golpe seco, buscando a ciegas un conducto o una salida que no existe. Despreciás la calma de los demás, maldiciendo el crucifijo, la suerte y el día que entraste al Montoya. La puerta revienta en mil astillas justo en medio de tus puteadas. No hay consuelo ni solemnidad: las garras te arrancan del piso y te desgarran entre gritos de rabia impotente.`;
            }

            return `Nadie intenta buscar armas esta vez. Todos entienden que de acá no se sale. <b>Fernando</b> camina despacio hasta el pie del altar y cae de rodillas, abriendo la Biblia. <b>Milagros</b> se arrodilla a su lado llorando en silencio y <b>Sofía</b> y <b>Enzo</b> se acercan pegando los hombros contra vos, mirando el crucifijo. Aunque la razón te diga que cometiste un error táctico fatal, el silencio frente a Jesús te desarma por completo. No soltás la mano de tus gurises; cerrás los ojos con dignidad, acompañando la oración quebrada de Fernando mientras la madera cede en una lluvia de astillas. Los últimos segundos no son de pánico, sino de paz y entrega frente al altar.`;
        },
        opciones: () => {
            if (stats.linaje === "Fe") {
                return [{ texto: "Sostener la oración mientras cruje la madera...", destino: "refugio_oratorio_milagro", efecto: "bocina_camion" }];
            }
            if (stats.linaje === "Superviviente") {
                return [{ texto: "«El orgullo no sirve de nada bajo tierra... Si tan solo pudieras volver el tiempo atrás...»", destino: "encuentro_fernando_decision" }];
            }
            return [{ texto: "«El espíritu está en paz, pero todavía no es tu hora... Si tan solo pudieras volver el tiempo atrás...»", destino: "encuentro_fernando_decision" }];
        }
    },

    refugio_oratorio_milagro: {
        nuevaPagina: false,
        continuacion: true,
        musica: "SILENCIO",
        accion: () => {
            aplicarUnaVez("milagro_oratorio", () => {
                stats.aliados.fernando = true;
                stats.ruido_salida = false;
                stats.salida_tipo = "oratorio";
                stats.moral += 25;
            });
        },
        texto: `De golpe, una quietud inexplicable envuelve el subsuelo. Justo en ese instante, afuera —del lado de la <b>Plaza San Martín</b>— estalla de la nada el bramido grave, continuo y ensordecedor de la <b>bocina de un camión</b> que queda trabada a fondo en medio de la noche, como si una mano invisible hubiera apoyado todo su peso sobre el volante para desviar la tormenta. El estruendo rebota contra las fachadas de Ayacucho y La Rioja. Las criaturas que arañaban la puerta del Oratorio se frenan en seco, chillan atraídas por el alarido de aire comprimido y salen disparadas escaleras arriba rumbo a la plaza, vaciando el edificio.<br><br>
        El pasillo principal queda en silencio absoluto, salvo por esa bocina lejana que les regala tiempo. Fernando te mira con los ojos llenos de lágrimas, se persigna y aferra su manojo de llaves. Suben en puntas de pie hasta el hall vacío. Sin hacer un solo ruido, Fernando gira la llave en la puerta manual de la <b>entrada principal</b> sobre calle Ayacucho, destrabándola en silencio y sigilo para que salgan todos a la vereda despejada.`,
        opciones: [{ texto: "Salir en silencio a calle Ayacucho", destino: "cap3_portada" }]
    },

    salon_auditorium: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        texto: `Empujás las puertas dobles del <b>Salón Auditórium</b> y se meten en la oscuridad inclinada del salón, rodeados de hileras interminables de butacas tapizadas. Al fondo, al costado del escenario, sabés que están las puertas traseras hacia el <b>Pasillo del Aula Magna</b>, que comunica directo con el <b>Patio Central</b>.`,
        opciones: () => [
            {
                texto: stats.aliados.fernando ? "¡Trabar las puertas dobles ya!" : "Escuchar detrás de la puerta...",
                destino: "salon_auditorium_irrupcion",
                efecto: stats.aliados.fernando ? "puerta_golpe" : "vidrio"
            }
        ]
    },

    salon_auditorium_irrupcion: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: () => {
            let llegada = stats.aliados.fernando
                ? `Tirás del brazo de Fernando para meterlo adentro justo cuando dos criaturas cruzan el pasillo como balas. Logran cerrar una hoja, pero la otra no traba a tiempo: los dos infectados se cuelan por la rendija gruñendo y saltan sobre las primeras filas de butacas.`
                : `Escuchás el chasquido metálico de Fernando trabando el picaporte desde afuera y, dos segundos después, el estallido seco del blindex y un grito breve que se apaga de golpe. Te arde el pecho de culpa, pero antes de que lleguen al fondo del salón, el vidrio alto de la puerta cede y dos criaturas se desploman adentro entre las butacas.`;

            return `${llegada}<br><br>
            La oscuridad del Auditórium es una trampa si te quedás ${p("quieto", "quieta")}. Las dos sombras rabiosas olfatean el aire entre las filas y avanzan hacia ustedes. Tenés que abrirte paso hacia las puertas del fondo ya mismo.`;
        },
        opciones: () => [
            {
                texto: "Vaciar el extintor y partirle la cabeza",
                destino: "auditorium_victoria",
                efecto: "golpe",
                bloqueada: stats.arma_aula !== "extintor",
                motivoBloqueo: "No bajaste con el extintor",
                accion: () => {
                    aplicarUnaVez("auditorium_accion", () => {
                        stats.combate += 10;
                        stats.temerario += 1;
                    });
                }
            },
            {
                texto: "Saltar sobre las butacas y golpear desde arriba",
                destino: "auditorium_victoria",
                efecto: "golpe",
                bloqueada: !(stats.martillo_en_mano || stats.linaje === "Miliciano"),
                motivoBloqueo: "Sin martillo ni linaje Miliciano",
                accion: () => {
                    aplicarUnaVez("auditorium_accion", () => {
                        stats.combate += 5;
                        stats.agilidad += 5;
                        stats.temerario += 1;
                    });
                }
            },
            {
                texto: "Tirar tu celular con la alarma al escenario",
                destino: "auditorium_escape_sigilo",
                accion: () => {
                    aplicarUnaVez("auditorium_accion", () => {
                        stats.estrategia += 10;
                        stats.celular_perdido = true;
                        stats.prudente += 1;
                        if (stats.agilidad < 10) {
                            stats.salud = Math.max(10, stats.salud - 15);
                            stats.flags.golpe_auditorium = true;
                        }
                    });
                }
            }
        ]
    },

    auditorium_victoria: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        texto: () => {
            let impacto = "";
            if (stats.arma_aula === "extintor") {
                impacto = `Descargás el cilindro de acero del extintor aprovechando la altura de las butacas. El impacto lo tira de espaldas entre dos filas de asientos.`;
            } else if (stats.martillo_en_mano) {
                impacto = `Descargás el martillo casero aprovechando la altura de las butacas. El impacto lo tira de espaldas entre dos filas de asientos.`;
            } else if (stats.prota === "m") {
                impacto = `Metés una patada frontal seca al pecho que lo desarma en el aire y lo tira de espaldas entre dos filas de asientos.`;
            } else {
                impacto = `Te apartás medio paso usando el respaldo de la butaca como apoyo, le desviás el envión y le encajás una patada seca a la rodilla que lo hace caer de espaldas entre dos filas de asientos.`;
            }

            return `No retrocedés un centímetro. El primer infectado salta sobre el tapizado con las garras por delante y se encuentra de lleno con tu respuesta. ${impacto} <b>Enzo</b> se le tira encima con todo su peso y le traba el cuello contra un apoyabrazos metálico hasta que deja de moverse.<br><br>
            Cuando la segunda criatura intenta flanquearlos por el pasillo lateral, <b>Sofía</b> le revolea una silla plegable contra las piernas haciéndola rodar escalones abajo hacia el escenario.<br><br>
            —¡Ahora, al fondo! ¡Al Pasillo del Aula Magna! —gritás.<br><br>
            Cruzan corriendo entre las últimas filas, empujan la barra de la puerta trasera del Auditórium y salen al <b>Pasillo del Aula Magna</b>, cerrando con llave desde afuera justo cuando el resto de la horda irrumpe en el salón.`;
        },
        opciones: [{ texto: "Cruzar hacia el Patio Central", destino: "patio_central_montoya" }]
    },

    auditorium_escape_sigilo: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        texto: () => {
            let golpe = stats.flags.golpe_auditorium
                ? ` Al cruzar el último escalón resbalás contra un borde metálico y te golpeás duro las costillas, quedándote un segundo sin aire, pero Enzo te levanta del brazo sin soltarte.`
                : "";

            return `Activás la alarma más estridente del celular, la ponés al máximo y revoleás el aparato por encima de las butacas. Rebota con un golpe seco sobre las tablas del escenario y empieza a sonar con un chirrido agudo que retumba en todo el Auditórium.<br><br>
            Las dos criaturas frenan en seco, giran las cabezas hacia el ruido y se lanzan a toda velocidad pasillo abajo, desgarrando el telón buscando la fuente del sonido.<br><br>
            Aprovechan esos cinco segundos de oro para arrastrarse agachados por detrás de la última fila hacia las puertas laterales que dan al <b>Pasillo del Aula Magna</b>.${golpe} Empujan la salida trasera y logran cerrarla sin que las bestias alcancen a volver.`;
        },
        opciones: [{ texto: "Cruzar hacia el Patio Central", destino: "patio_central_montoya" }]
    }
});

// ============================================================================
// BLOQUE 6A: CONVERGENCIA EN PLANTA BAJA, CALLE Y SUB-RAMA FIORINO DE ENZO
// ============================================================================
Object.assign(escenas, {
    patio_central_montoya: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        texto: () => {
            let llegada = "";
            if (stats.origen_patio === "rama3") {
                llegada = `Atraviesan el <b>Pasillo del Aula Magna</b> corriendo y salen al aire húmedo del <b>Patio Central</b> de planta baja, cerrando las puertas detrás suyo. Con vos siguen ${listarAliados(true, true)}.`;
            } else {
                let notaGrito = stats.milagros_salva_grito
                    ? ` Tu grito de mando sacó a <b>Milagros</b> del shock justo a tiempo para sumarse a la corrida.`
                    : "";
                llegada = `Bajan los cinco pisos por la escalera saltando escalones de a dos, guiados apenas por la luz roja de los carteles de salida. El edificio entero retumba con gritos, vidrios rompiéndose y carreras en los pisos superiores.${notaGrito} Del curso de treinta personas, solo el pequeño núcleo que reaccionó con vos sigue pegado a tu espalda: ${listarAliados(false, true)}. Desembocan en el <b>Patio Central</b> de planta baja.`;
            }

            let obsCasa = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `Tu cabeza martilla con una sola obsesión: salir de este edificio ya mismo y volver a tu casa prefabricada de madera en el barrio Aeroclub. ${fraseExpuestosCasa()}.`
                : `Necesitás salir de este edificio y del microcentro cuanto antes para llegar a tu casa en Aeroclub y atrincherarte.`;

            let notaFernando = stats.aliados.fernando
                ? `<br><br><b>Fernando</b> saca despacio de su cinto el <b>manojo de llaves de recepción</b> y señala hacia la izquierda en un susurro:<br>—El portón de autos sobre Ayacucho tiene cadena y candado, profe. Acá tengo la llave; lo abrimos sin hacer un solo ruido.`
                : "";

            return `${llegada}<br><br>
            El cielo nocturno de Posadas se abre arriba de los canteros verdes, pero el patio está encerrado por los muros de hormigón del instituto y las medianeras que dan a Canal 12. Hacia el pasillo principal de ingreso sobre Ayacucho se escuchan gruñidos y cristales crujiendo bajo patas rápidas: la entrada de los molinetes está tomada.<br><br>
            Están agazapados detrás de uno de los canteros, respirando agitados. ${obsCasa}${notaFernando}`;
        },
        opciones: [{ texto: "Escanear las salidas del patio", destino: "patio_central_salidas" }]
    },

    patio_central_salidas: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: () => `Desde donde estás ${p("agachado", "agachada")}, escaneás las <b>tres salidas reales</b> que te separan de la calle:<br><br>
        • A la izquierda, junto al estacionamiento interno, el <b>portón enrejado de autos</b> bajo el techo en zigzag que da directo a <b>calle Ayacucho</b> (cerrado con cadena y candado; te deja a una cuadra de Córdoba y frente a la Galería Vía del Sol).<br><br>
        • En la esquina del frente, pasando el <b>Buffet</b>, el muro del mural coronado por la <b>reja metálica</b> (se puede trepar y saltar en silencio para caer justo en la esquina de Ayacucho y La Rioja).<br><br>
        • A la derecha, junto a la <b>Librería del Montoya</b>, las puertas de madera de las <b>oficinas de planta baja</b> (Coordinación de Servicios): si forzás la puerta y reventás uno de los <b>ventanales grandes de vidrio</b>, caés directo sobre la vereda de <b>calle La Rioja</b>, frente a la Plaza San Martín y justo donde estacionaste tu Rouser P150.`,
        opciones: [
            {
                texto: () => stats.aliados.fernando
                    ? "Portón de autos (Fernando abre en silencio)"
                    : "Portón de autos (forzar el candado)",
                destino: "salida_porton_autos"
            },
            {
                texto: "Trepar la reja del Buffet en silencio",
                destino: "salida_reja_buffet"
            },
            {
                texto: "Oficinas de planta baja (reventar ventanal)",
                destino: "salida_ventanales_rioja"
            }
        ]
    },

    salida_porton_autos: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        esMuerte: () => {
            const tieneFuerza = stats.martillo_en_mano || stats.martillo_en_mochila || stats.arma_aula === "cano" || stats.arma_aula === "extintor" || stats.aliados.enzo;
            return !stats.aliados.fernando && !tieneFuerza;
        },
        accion: () => {
            stats.salida_tipo = "porton";
            const tieneFuerza = stats.martillo_en_mano || stats.martillo_en_mochila || stats.arma_aula === "cano" || stats.arma_aula === "extintor" || stats.aliados.enzo;
            if (stats.aliados.fernando) {
                stats.ruido_salida = false;
                aplicarUnaVez("salida_porton_silencio", () => { stats.estrategia += 5; });
            } else if (tieneFuerza) {
                if (stats.martillo_en_mochila && !stats.martillo_en_mano && !stats.aliados.enzo && stats.arma_aula !== "cano" && stats.arma_aula !== "extintor") {
                    sacarMartilloDeMochila();
                }
                stats.ruido_salida = true;
            }
        },
        texto: () => {
            let intro = `Se deslizan pegados al muro del estacionamiento interno hasta llegar bajo el techo en zigzag del <b>portón enrejado de autos</b>, sobre calle Ayacucho. Las hojas metálicas están cerradas con una cadena gruesa y un candado viejo. Afuera, la vereda está en penumbra, cortada por el reflejo naranja de un auto prendido fuego cerca de la esquina.<br><br>`;

            if (stats.aliados.fernando) {
                return `${intro}<b>Fernando</b> se arrodilla junto al candado con pulso tembloroso pero certero. Prueba una llave, gira el tambor con un chasquido apenas audible y retira la cadena apoyándola suavemente sobre el cemento para que no haga ruido.<br><br>
                —Listo, profe. Pasen rápido —susurra abriendo apenas la hoja del portón.<br><br>
                Salen todos en fila hacia la vereda de <b>calle Ayacucho</b> en silencio absoluto.`;
            }

            const tieneHerramienta = stats.martillo_en_mano || stats.martillo_en_mochila || stats.arma_aula === "cano" || stats.arma_aula === "extintor";
            if (stats.aliados.enzo || tieneHerramienta) {
                let modo = "";
                if (stats.aliados.enzo && stats.prota === "m") {
                    modo = `<b>Enzo</b> mete el hierro entre los eslabones de la cadena y vos hacés palanca junto a él con todo el peso de tu cuerpo.`;
                } else if (stats.aliados.enzo && stats.prota === "f") {
                    modo = `Vos sostenés la cadena tensa contra el barrote mientras <b>Enzo</b> mete el hierro entre los eslabones y descarga todo su peso de albañil haciendo palanca sobre el candado.`;
                } else {
                    let herramienta = stats.martillo_en_mano
                        ? "tu martillo casero"
                        : (stats.arma_aula === "cano" ? "el caño de hierro" : "el extintor");
                    if (stats.prota === "m") {
                        modo = `Calzás ${herramienta} en la argolla del candado y descargás dos golpes secos con toda la bronca contenida.`;
                    } else {
                        let ayuda = stats.aliados.damian ? `<b>Sofía</b> y <b>Damián</b>` : `<b>Sofía</b>`;
                        modo = `Metés ${herramienta} trabado contra el barrote del portón para multiplicar la palanca y, haciendo fuerza coordinada junto con ${ayuda}, retorcés el arco oxidado hasta que cede.`;
                    }
                }

                return `${intro}No hay tiempo para sutilezas. ${modo}`;
            }

            return `${intro}Tironeás de la cadena con las manos desnudas y golpeás el candado con el cabo de la trincheta, ${p("desesperado", "desesperada")}. El metal ni se inmuta, pero el golpeteo retumba en todo el patio vacío.<br><br>
            Desde el pasillo de los molinetes salen disparadas tres figuras en cuatro patas cruzando los canteros a una velocidad imposible. Quedan atrapados contra los barrotes sin salida.`;
        },
        opciones: () => {
            const tieneFuerza = stats.martillo_en_mano || stats.martillo_en_mochila || stats.arma_aula === "cano" || stats.arma_aula === "extintor" || stats.aliados.enzo;
            if (stats.aliados.fernando) {
                return [{ texto: "Salir a calle Ayacucho", destino: "cap3_portada" }];
            }
            if (tieneFuerza) {
                return [{ texto: "Forzar el candado con toda tu fuerza", destino: "salida_porton_autos_roto", efecto: "golpe" }];
            }
            return [{ texto: "«Si tan solo hubieras tenido algo pesado para romper esa cadena... o pudieras volver el tiempo atrás...»", destino: "patio_central_salidas" }];
        }
    },

    salida_porton_autos_roto: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: () => {
            let pasoDamian = stats.aliados.damian
                ? ` <b>Damián</b> es el primero en deslizarse por la abertura mirando hacia el norte, mientras vos apurás al resto detrás de él.`
                : "";

            return `<i>¡CRACK!</i><br><br>
            El perno oxidado salta por el aire con un estallido metálico. La cadena cae al pavimento haciendo un ruido que se escucha hasta la esquina. Del lado del pasillo principal estallan dos alaridos rabiosos: los infectados del hall acaban de localizarlos.<br><br>
            —¡Corran, rajemos ya! —ordenás empujando la hoja del portón.${pasoDamian} Salen todos a la vereda de <b>calle Ayacucho</b> a toda velocidad antes de que las sombras doblen desde la puerta principal.`;
        },
        opciones: [{ texto: "Salir a calle Ayacucho", destino: "cap3_portada" }]
    },

    salida_reja_buffet: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        accion: () => {
            stats.salida_tipo = "buffet";
            stats.ruido_salida = false;
            aplicarUnaVez("salida_buffet", () => { stats.agilidad += 5; });
        },
        texto: () => {
            let cruces = `<b>Sofía</b> cae limpia como un gato`;
            if (stats.aliados.damian) cruces += `; <b>Damián</b> salta sin esperar ayuda y ya mira hacia el norte`;
            if (stats.aliados.fernando) cruces += `; entre vos y ${stats.aliados.enzo ? "Enzo" : "Sofía"} ayudan a <b>Fernando</b> a bajar sin lastimarse`;
            if (stats.aliados.enzo) cruces += `; <b>Enzo</b> pasa su cuerpo pesado al final haciendo crujir el metal`;
            cruces += `.`;

            let milagrosResbalon = stats.aliados.milagros
                ? `<br><br>Cuando le toca a <b>Milagros</b>, su zapatilla resbala en el borde del muro y queda colgada de los barrotes, temblando a punto de soltar un grito. Estirás los brazos desde la vereda, la agarrás firme de la cintura y la bajás en silencio contra tu pecho mientras le hacés seña de que respire despacio.`
                : "";

            return `Bordean el patio en cuclillas, pasando entre las mesas volcadas del <b>Buffet</b> hasta el paredón de la esquina, justo detrás del mural que da a <b>Ayacucho y La Rioja</b>. Arriba del muro corre la reja metálica. No tiene puntas filosas, pero está a más de dos metros y medio del piso.<br><br>
            Arriman dos sillas plásticas contra la pared sin hacer ruido. Subís primero para vigilar la calle: en la esquina no hay nadie, aunque a media cuadra hacia la Plaza San Martín se ven siluetas corriendo entre los autos trabados.<br><br>
            Pasás las piernas por encima de la reja y caés amortiguando el golpe sobre la vereda. Desde abajo hacés seña para que crucen de a uno. ${cruces}${milagrosResbalon}<br><br>
            Lograron salir del Montoya sin levantar una sola sospecha. Están agachados contra el mural, en la esquina exacta de Ayacucho y La Rioja.`;
        },
        opciones: [{ texto: "Salir a la esquina de Ayacucho y La Rioja", destino: "cap3_portada" }]
    },

    salida_ventanales_rioja: {
        nuevaPagina: true,
        musica: "cap1_caos_montoya.mp3",
        accion: () => {
            stats.salida_tipo = "ventanales";
            stats.ruido_salida = true;
            aplicarUnaVez("salida_ventanales", () => { stats.asedio += 10; });
        },
        texto: () => {
            let aperturaPuerta = "";
            if (stats.prota === "m") {
                aperturaPuerta = `Dos patadas secas al lado del picaporte hacen saltar el marco de madera.`;
            } else if (stats.aliados.enzo) {
                aperturaPuerta = `Le hacés una seña seca a <b>Enzo</b>, que se planta de costado y de dos patadas secas al lado del picaporte hace saltar el marco de madera.`;
            } else {
                let apoyo = stats.aliados.damian ? `<b>Sofía</b> y <b>Damián</b>` : `<b>Sofía</b>`;
                aperturaPuerta = `Metés el hombro junto a ${apoyo} y, apoyando un golpe seco sobre el pestillo flojo, hacen saltar el marco de madera.`;
            }

            return `Corren agachados hacia el ala derecha del patio, bordeando la <b>Librería Ediciones Montoya</b> hasta las puertas de las <b>oficinas de Coordinación de Servicios</b>. La cerradura es de chapa común. ${aperturaPuerta}<br><br>
            Entran a la oficina a oscuras, sorteando escritorios y monitores. Frente a ustedes, los <b>ventanales grandes de vidrio</b> dan directo sobre la vereda de <b>calle La Rioja</b>. Del otro lado del cristal, a cinco metros, distinguís la silueta intacta de tu <b>Rouser P150</b> estacionada en el cajón de motos del SEM. Y enfrente, cruzando la calle, la Plaza San Martín es una boca de lobo iluminada por balizas y faros chocados.`;
        },
        opciones: [
            {
                texto: () => stats.prota === "m"
                    ? "Revolear una silla contra el ventanal"
                    : "Estrellar una silla contra el ventanal",
                destino: "salida_ventanales_rioja_roto",
                efecto: "vidrio"
            }
        ]
    },

    salida_ventanales_rioja_roto: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_caos_montoya.mp3",
        texto: () => {
            let golpeSilla = stats.prota === "m"
                ? `Agarrás una silla giratoria y la revoleás con toda tu fuerza contra el ventanal.`
                : `Empujás una silla giratoria con ruedas tomando carrera por el pasillo y la estrellás de lleno contra el ventanal.`;

            let saltoDamian = stats.aliados.damian ? ` —con <b>Damián</b> saltando a tu lado—` : "";

            return `${golpeSilla}<br><br>
            <i>¡BLAAAAM!</i><br><br>
            La lámina de vidrio estalla hacia la vereda en mil pedazos. El estruendo corta la noche como un disparo. Al instante, desde el mástil de la plaza, tres figuras encorvadas giran la cabeza en seco hacia el sonido y arrancan a correr cruzando La Rioja directo hacia ustedes.<br><br>
            —¡Salten por los vidrios, metele que vienen! —gritás cubriéndote la cara.<br><br>
            Cruzan el marco roto pisando esquirlas${saltoDamian} y caen directo sobre la vereda de La Rioja. No tienen más de diez segundos antes de que las criaturas lleguen al cordón.`;
        },
        opciones: [{ texto: "Saltar a calle La Rioja", destino: "cap3_portada" }]
    },

    calle_con_grupo: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let estadoRuido = stats.ruido_salida
                ? `Los alaridos se acercan rápido desde el instituto y desde la plaza. El ruido que hicieron al salir los marcó como un faro en la oscuridad.`
                : `La salida limpia les regaló unos segundos de oro. El caos hierve hacia la Plaza San Martín, pero todavía nadie los vio.`;

            let listaTodos = listarAliados(true, true);

            let motivoAeroclub = "";
            if (stats.vinculo === "familia") {
                motivoAeroclub = `, <b>${stats.nom_pareja}</b> y <b>${stats.nom_hijo}</b> están solos en mi casa de madera`;
            } else if (stats.vinculo === "pareja") {
                motivoAeroclub = `, <b>${stats.nom_pareja}</b> está ${parejaTexto("solo", "sola")} en mi casa de madera`;
            } else {
                motivoAeroclub = `, a mi casa`;
            }

            let ubicacionGaleria = stats.salida_tipo === "ventanales"
                ? `doblando la esquina sobre Ayacucho`
                : `acá enfrente, cruzando Ayacucho`;

            return `${estadoRuido}<br><br>
            Te quedás ${p("parado", "parada")} en la vereda con los que siguen pegados a vos: ${listaTodos}. La ciudad se está viniendo abajo.<br><br>
            —Escuchen bien —les decís rápido, con la voz baja y firme—. Yo tengo que ir para el barrio Aeroclub ya mismo${motivoAeroclub}. A pocos metros sobre La Rioja tengo estacionada mi moto, pero ahí no entramos todos; si no, podemos cruzar ${ubicacionGaleria} por la <b>Galería Vía del Sol</b> hasta la estación <b>Axion</b> de San Lorenzo y ver si rescatamos agua, refugio o algún vehículo. ¿Ustedes para dónde van?`;
        },
        opciones: [{ texto: "Escuchar qué responde cada uno", destino: "calle_con_grupo_decision" }]
    },

    calle_con_grupo_decision: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let dialogos = [];

            if (stats.aliados.damian) {
                let regalo = (stats.uso_fuego || !stats.ruido_salida)
                    ? ` Antes de darse vuelta, saca de su mochila un <b>power bank cargado y una navaja suiza chica</b> y te los tira al pecho. —Tomá, tenés cabeza fría. Ojalá llegues a tu casa, che.`
                    : "";
                dialogos.push(`<b>Damián</b> da dos pasos hacia calle Córdoba, mirando de reojo las sombras que se mueven entre los autos.<br>—Yo vivo para el lado de Villa Sarita, profe, para el otro lado —te dice con la voz seca, sin rencor pero sin dudas—. Hasta acá voy con ustedes; si me voy al sur no vuelvo más.${regalo}<br>En dos segundos se pierde corriendo hacia el norte por la sombra de las paredes.`);
            }
            if (stats.aliados.milagros) {
                dialogos.push(`—Yo vivo en Itaembé Miní, profe... —dice <b>Milagros</b> temblando—. Para el mismo lado del sur, por Quaranta. Sola a pie ni a palos llego.`);
            }
            if (stats.aliados.sofia) {
                dialogos.push(`—Yo alquilo una pieza acá en el centro, no tengo familia en Posadas —confiesa <b>Sofía</b> en voz baja, aferrando su mochila—. Si salimos de acá, voy con vos a donde vayas.`);
            }
            if (stats.aliados.fernando) {
                dialogos.push(`—Yo vivo justo a dos cuadras de la entrada del Aeroclub, profe —susurra <b>Fernando</b> con alivio contenido, aferrando su Biblia y el manojo de llaves—. Si conseguimos en qué salir de acá, voy con ustedes y me dejan en la entrada del barrio.`);
            }
            if (stats.aliados.enzo) {
                dialogos.push(`<b>Enzo</b> se pasa la mano por la cara llena de sudor y niega con la cabeza.<br>—Yo soy del interior, profe, vivo en el albergue del campus allá por Miguel Lanús. Con el quilombo que viene subiendo por la Ruta 12 para ese lado no puedo ir ni en pedo, y quedarme regalado en el centro es suicidio —jadea, tanteándose el bolsillo donde tintinean unas llaves—. Dejé mi <b>Fiorino</b> vieja del laburo estacionada acá nomás, a cuadra y media sobre calle Córdoba pasando el súper California. Si vamos para Aeroclub e Itaembé Miní nos metemos todos atrás, salimos por Corrientes hasta la Avenida Las Heras y tiramos derecho para el sur.`);
            } else {
                dialogos.push(`<b>Sofía</b> señala hacia la boca oscura de la <b>Galería Vía del Sol</b>. —Sin camioneta no podemos caminar cincuenta cuadras a campo abierto, profe. Hay que meterse hasta la Axion y ver si conseguimos algo allá.`);
            }

            return `${dialogos.join("<br><br>")}<br><br>
            Mirás de reojo la boca oscura de la galería, la esquina de calle Córdoba y el tramo de La Rioja donde espera tu <b>Rouser P150</b>. Ir ${p("solo", "sola")} hacia tu moto significa dejar al resto a su suerte. Tenés segundos para decidir.`;
        },
        opciones: () => [
            {
                texto: "Correr todos a la Fiorino de Enzo por Córdoba",
                destino: "grupo_fiorino_cordoba",
                bloqueada: !stats.aliados.enzo,
                motivoBloqueo: "Enzo quedó atrás en el Aula 504",
                accion: () => { cerrarDespedidaDamian(); }
            },
            {
                texto: "Cruzar juntos por Galería Vía del Sol a la Axion",
                destino: "grupo_axion",
                accion: () => { cerrarDespedidaDamian(); }
            },
            {
                texto: () => `Soltarlos y correr ${p("solo", "sola")} a tu Rouser P150`,
                destino: "sigilo_motos",
                accion: () => {
                    cerrarDespedidaDamian();
                    stats.abandono_grupo = true;
                    stats.culpa += 25;
                    if (stats.aliados.fernando) stats.fernando_estado = "desconocido";
                    stats.aliados = { enzo: false, milagros: false, damian: false, sofia: false, fernando: false };
                }
            }
        ]
    },

    // --- SUB-RAMA 2A: LA FIORINO DE ENZO (CÓRDOBA -> AVENIDA LAS HERAS) ---
    grupo_fiorino_cordoba: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        accion: () => {
            stats.vehiculo = "fiorino";
            stats.llego_de_dia = false;
        },
        texto: () => {
            let atras = ["<b>Sofía</b>"];
            if (stats.aliados.milagros) atras.push("<b>Milagros</b>");
            if (stats.aliados.fernando) atras.push("<b>Fernando</b>");
            let quienesAtras = atras.length > 1
                ? atras.slice(0, -1).join(", ") + " y " + atras[atras.length - 1]
                : atras[0];

            let armaMano = nombreArmaEnMano();
            let posturaAcompanante = armaMano
                ? `Vos te sentás en el asiento del acompañante con ${armaMano} listo sobre las rodillas.`
                : `Vos te sentás en el asiento del acompañante con las manos vacías, aferrándote a la manija del tablero y escaneando la vereda oscura.`;

            return `Encaran hacia calle Córdoba corriendo en fila india, pegados a las vidrieras apagadas. Al pasar frente a la esquina del supermercado California, un grupo de saqueadores huye a los gritos perseguido por una criatura alargada de pelo negro y mugriento que se mueve a saltos espantosos. Aprovechan la confusión para cruzar la bocacalle sin que los noten.<br><br>
            A mitad de cuadra, semioculta detrás de un contenedor de basura, está la <b>Fiat Fiorino blanca</b> de Enzo, golpeada por años de obra y con la baca portaescaleras en el techo.<br><br>
            —¡Atrás, entren rápido! —grita Enzo mientras destraba las puertas traseras de un tirón.<br><br>
            ${quienesAtras} se tiran adentro entre baldes de albañil, bolsas vacías y una pala. ${posturaAcompanante} Enzo gira la llave. El motor gasolero tose una vez, dos veces...`;
        },
        opciones: [{ texto: "¡Arrancá, Enzo!", destino: "grupo_fiorino_cordoba_impacto", efecto: "golpe" }]
    },

    grupo_fiorino_cordoba_impacto: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_escape_posadas.mp3",
        texto: `<i>¡PUM!</i><br><br>
        Un cuerpo rabioso cae desde el techo de un auto estacionado directamente sobre el parabrisas de la Fiorino, astillando el vidrio como una telaraña. Sus ojos amarillos te miran a centímetros de la cara mientras araña el limpiaparabrisas.<br><br>
        El motor ruge de golpe. Enzo mete primera, suelta el embrague y acelera a fondo contra la vereda. La camioneta pega un tirón brutal y el golpe contra un tacho de metal hace volar a la bestia por el costado.<br><br>
        Salen disparados por calle Córdoba hacia <b>Avenida Corrientes</b>, esquivando autos abandonados y gente corriendo a ciegas. Al cruzar Corrientes, Enzo dobla hacia el sur buscando los callejones internos para caer limpio sobre <b>la Avenida Las Heras</b>.`,
        opciones: [{ texto: "Encarar hacia Avenida Las Heras", destino: "fiorino_patrulla" }]
    },

    fiorino_patrulla: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: `A dos cuadras de alcanzar la Avenida Las Heras, las luces bajas de la Fiorino iluminan una escena brutal atravesada en la bocacalle. Una patrulla Hilux de la Policía de Misiones está incrustada contra un muro con la puerta del conductor arrancada. Tirado sobre el asfalto agoniza un oficial, con la radio del cinto escupiendo estática y su <b>pistola 9mm</b> intacta en la funda.<br><br>
        Pero arriba, entre las ramas bajas de un lapacho sobre la camioneta, se escucha un crujido pesado. Algo enorme se está acomodando para saltar.<br><br>
        Enzo baja un cambio y te mira con el sudor corriéndole por la frente.<br>
        —¿Qué hacemos, profe? Si frenamos capaz nos agarra ese bicho. Pero un fierro y la radio de la policía nos pueden salvar la vida más adelante.<br><br>
        Desde atrás, <b>Sofía</b> asoma la cabeza entre los asientos. —Si frenás cinco segundos yo bajo con vos, profe. Pero tiene que ser ya.`,
        opciones: [
            {
                texto: "Frenar y bajar con Sofía por la 9mm y la radio",
                destino: "fiorino_saqueo_policia",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "Esquivar la patrulla y seguir sin arriesgar",
                destino: "cap4_portada",
                accion: () => {
                    aplicarUnaVez("fiorino_esquivar", () => {
                        stats.estrategia += 5;
                        stats.prudente += 1;
                    });
                }
            }
        ]
    },

    fiorino_saqueo_policia: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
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
            return `Enzo clava los frenos a tres metros de la Hilux. Saltás del asiento con la puerta todavía abierta y corrés hacia el oficial mientras <b>Sofía</b> apunta el haz de luz ${fuenteLuz} hacia la copa del árbol para encandilar a lo que sea que esté arriba.<br><br>
            El olor a pólvora y sangre te revuelve el estómago. Arrancás la radio del cinturón y sacás la 9mm de la funda con manos temblorosas.
            <div class="widget-radio">📻 VHF POLICIAL — «...repito, las balas al cuerpo no los frenan, apunten a la cabeza... ¡se metieron en la comisaría!»</div>
            —¡Profe, salta! —grita Sofía.`;
        },
        opciones: [{ texto: "¡Tirarte de cabeza adentro de la Fiorino!", destino: "fiorino_saqueo_policia_salto", efecto: "golpe" }]
    },

    fiorino_saqueo_policia_salto: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_escape_posadas.mp3",
        texto: `Una masa oscura y peluda se desploma desde el lapacho sobre el capó de la Hilux, hundiendo la chapa de golpe. Te tirás de cabeza adentro de la Fiorino justo cuando Enzo acelera quemando cubiertas. Las uñas de la bestia rayan el lateral metálico de la camioneta con un chirrido espeluznante antes de quedar atrás en la oscuridad.`,
        opciones: [{ texto: "Retomar hacia Avenida Las Heras", destino: "cap4_portada" }]
    }
});

// ============================================================================
// BLOQUE 6B: AXION GRUPAL, QUARANTA, AEROCLUB, REFLEXIÓN FINAL Y PUENTE CAP V
// ============================================================================
Object.assign(escenas, {
    // --- SUB-RAMA 2B: GALERÍA Y AXION EN GRUPO ---
    grupo_axion: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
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
            let cruceInicio = stats.salida_tipo === "ventanales"
                ? `Doblan rápido la esquina, cruzan Ayacucho en bloque compacto`
                : `Cruzan Ayacucho en bloque compacto`;

            let notaFernandoRelojero = stats.aliados.fernando
                ? ` y al ver a Fernando detrás tuyo`
                : "";

            return `${cruceInicio} y se meten en la boca oscura de la <b>Galería Vía del Sol</b>. Adentro el silencio es espeso; los locales tienen las persianas bajas y el piso cruje con vidrios rotos.<br><br>
            Cuando avanzan veinte metros, sombras rabiosas aparecen corriendo desde el extremo de San Lorenzo.<br><br>
            —¡Profe, vienen de allá! —susurra Sofía, frenando en seco.<br><br>
            Antes de que las criaturas los alcancen, una puerta lateral se entreabre en la oscuridad y un brazo flaco les hace señas desesperadas. Es el <b>viejo relojero</b> de la galería; trabaja hace treinta años justo enfrente del Montoya, te cruza todas las tardes en la vereda y más de una vez le llevaste tu reloj a cambiar la pila. Apenas escucha a los chicos decirte «profe»${notaFernandoRelojero}, entiende todo de golpe.<br><br>
            —¡Qué hacés trayendo a todos estos gurises, profe! ¡Métanse adentro ya, sin hacer ruido! —susurra pálido, empujándolos detrás del mostrador de los relojes mientras la jauría pasa de largo corriendo hacia Ayacucho.`;
        },
        opciones: [{ texto: "Seguir al relojero al fondo", destino: "grupo_axion_spot" }]
    },

    grupo_axion_spot: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            let fuerzaChapa = "";
            if (stats.aliados.enzo) {
                fuerzaChapa = `Entre vos y <b>Enzo</b> hacen palanca sobre la chapa de servicio hasta vencer la bisagra oxidada.`;
            } else if (stats.prota === "m") {
                fuerzaChapa = `A pura fuerza de palanca vencés la chapa de servicio con la llave inglesa.`;
            } else {
                fuerzaChapa = `Trabás la llave inglesa en la junta del durlock y, haciendo palanca coordinada junto con el relojero y <b>Sofía</b>, vencen la chapa de servicio.`;
            }

            let luzSofia = stats.linterna ? `la linterna de su celular` : `su linterna`;

            let notaFernandoViaje = stats.aliados.fernando
                ? `<br><br><b>Fernando</b> saluda al relojero con un apretón de manos cansado y agradecido, y asiente hacia vos en voz baja:<br>—Con esa camioneta llegamos todos hasta la entrada del Aeroclub, profe. Voy con ustedes.`
                : "";

            let urgencia = "";
            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                urgencia = `Cada minuto ${p("encerrado", "encerrada")} acá adentro es una tortura pensando en ${textoFamiliaPareja()}.`;
            } else {
                urgencia = `Esperar a la luz es más seguro, pero salir ahora te evita quedar ${p("atrapado", "atrapada")} si la horda vuelve a probar las persianas.`;
            }

            return `Sin perder un segundo, el viejo señala la pared astillada de durlock del fondo y abre su caja de herramientas para pasarte una llave inglesa pesada. ${fuerzaChapa} Caen todos dentro del pasillo trasero del <b>Spot! de la Axion</b>.<br><br>
            El minimercado es un pueblo fantasma: las persianas metálicas sobre La Rioja están abolladas y a medio bajar, y los vidrios estallaron cuando la primera oleada intentó saquearlo sin encontrar a nadie. Entre todos cierran las persianas del todo y las traban cruzando los exhibidores de aceite.<br><br>
            Mientras reparten botellas de agua del piso, Sofía alumbra con ${luzSofia} y revisa rápido el depósito con vos cubriéndole la espalda. Detrás de unos cajones de bebidas encuentran a un <b>playero del turno noche</b> aplastado bajo una estantería pesada que cedió durante el primer saqueo, ya sin vida. La escena les hiela la sangre y les revuelve el estómago, pero les ahorra otra pelea. En silencio, rescatan un <b>botiquín completo</b> y un <b>bidón de nafta de 20 litros</b>.<br><br>
            El relojero se deja caer contra la caja registradora, respirando agitado.<br><br>
            —Afuera es un matadero. Hay que esperar a que aclare; con el sol capaz se guardan —murmura el relojero, sacando unas llaves viejas del bolsillo—. Atrás, en el playón cerrado, tengo mi <b>Ford F-100</b> cargada. Si esperamos al amanecer los dejo llevarse la chata para llegar hasta sus casas.${notaFernandoViaje}<br><br>
            Tu cabeza viaja directo a tu casa prefabricada de madera en el barrio <b>Aeroclub</b>, sin muro perimetral, totalmente expuesta. ${urgencia}`;
        },
        opciones: [
            {
                texto: "Salir ahora mismo en la Ford F-100",
                destino: "axion_grupo_noche",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "Hacer guardia y salir al amanecer",
                destino: "axion_grupo_amanecer",
                accion: () => { stats.prudente += 1; }
            }
        ]
    },

    axion_grupo_noche: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        accion: () => {
            stats.vehiculo = "f100";
            stats.llego_de_dia = false;
            aplicarUnaVez("axion_grupo_noche", () => {
                stats.moral += 10;
                stats.asedio += 15;
            });
        },
        texto: () => {
            const cantAliados = [stats.aliados.enzo, stats.aliados.milagros, stats.aliados.sofia, stats.aliados.fernando].filter(Boolean).length;
            const ubicacionChata = cantAliados >= 3
                ? `a la cabina ancha y a la caja trasera de la camioneta vieja`
                : `a la cabina ancha de la camioneta vieja`;

            return `El relojero te mira un segundo, entiende el fuego que tenés en los ojos y te tira las llaves de la <b>Ford F-100</b> al pecho.<br>
            —Dios te acompañe, profe. Cuidá a esos gurises.<br><br>
            Salen en silencio al playón trasero y se suben ${ubicacionChata}. Apenas girás la llave, el motor V8 brama como un trueno, haciendo vibrar los vidrios rotos del Spot!. Dos figuras deformes salen corriendo desde la esquina de San Lorenzo y se tiran sobre los guardabarros.`;
        },
        opciones: [{ texto: "¡Meter primera y pisar a fondo!", destino: "axion_grupo_noche_impacto", efecto: "golpe" }]
    },

    axion_grupo_noche_impacto: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_escape_posadas.mp3",
        texto: `Metés primera a fondo y soltás el embrague. El paragolpes de hierro macizo de la F-100 parte en dos a la primera criatura y barre a la segunda contra un surtidor. Salís a calle La Rioja arando asfalto, cruzás Avenida Corrientes sin soltar el acelerador y tomás los callejones internos hacia <b>la Avenida Las Heras</b> con las manos aferradas al volante.`,
        opciones: [{ texto: "Mantener el rumbo a Las Heras", destino: "axion_grupo_patrulla" }]
    },

    axion_grupo_amanecer: {
        nuevaPagina: true,
        musica: "cap2_noche_silencio.mp3",
        accion: () => {
            stats.vehiculo = "f100";
            stats.llego_de_dia = true;
            aplicarUnaVez("axion_grupo_amanecer", () => {
                stats.salud = 100;
                stats.estrategia += 10;
                if (stats.vinculo !== "soltero") stats.culpa += 20;
            });
        },
        texto: () => {
            let noche = "";
            if (stats.vinculo === "familia") {
                noche = `No pegás un ojo. Tenés el estómago hecho un nudo pensando en ${textoFamiliaPareja()} solos en esa casa de madera mientras vos hacés tiempo detrás de una caja registradora.`;
            } else if (stats.vinculo === "pareja") {
                noche = `No pegás un ojo. Tenés el estómago hecho un nudo pensando en <b>${stats.nom_pareja}</b> ${parejaTexto("solo", "sola")} en esa casa de madera mientras vos hacés tiempo detrás de una caja registradora.`;
            } else {
                noche = `Dormís dos horas cortadas mientras Sofía hace guardia. La cabeza se te despeja; necesitás energía para lo que viene.`;
            }

            return `La madrugada dentro de la Axion se hace eterna. Se turnan detrás del mostrador escuchando gritos cada vez más lejanos y sirenas que se van apagando una por una hasta que Posadas queda envuelta en un silencio fúnebre.<br><br>
            ${noche}<br><br>
            A las 6:00 AM, la claridad húmeda del amanecer misionero se filtra por las abolladuras de las persianas. La calle parece desierta. El relojero les abre el portón trasero y te pasa las llaves de su <b>Ford F-100</b>.<br>
            —Llevátela, profe. Yo me atrinchero acá arriba, no estoy para correr.<br><br>
            Arrancan el motor V8 con la primera luz del día. Cruzan una Avenida Corrientes cubierta de autos abandonados y avanzan por las calles internas hacia <b>la Avenida Las Heras</b> esquivando cuerpos inmóviles sobre el asfalto.`;
        },
        opciones: [{ texto: "Avanzar hacia Avenida Las Heras", destino: "axion_grupo_patrulla" }]
    },

    axion_grupo_patrulla: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let escena = stats.llego_de_dia
                ? `Con la claridad gris de la mañana, a dos cuadras de alcanzar <b>la Avenida Las Heras</b>, te topás con una patrulla Hilux de la Policía de Misiones incrustada contra un muro con la puerta arrancada. Sobre el asfalto yace un oficial ya sin vida; la radio de su cinturón todavía chisporrotea con poca batería y su <b>pistola 9mm</b> sigue intacta en la funda. A media cuadra, un par de figuras encorvadas olfatean entre los autos estacionados: el ronquido del motor V8 ya empieza a llamarles la atención.`
                : `A dos cuadras de alcanzar <b>la Avenida Las Heras</b>, las luces bajas de la F-100 iluminan una escena brutal atravesada en la bocacalle. Una patrulla Hilux de la Policía de Misiones está incrustada contra un muro con la puerta del conductor arrancada. Tirado sobre el asfalto agoniza un oficial, con la radio del cinto escupiendo estática y su <b>pistola 9mm</b> intacta en la funda. Pero arriba, entre las ramas bajas de un lapacho sobre la camioneta, se escucha un crujido pesado. Algo enorme se está acomodando para saltar.`;

            return `${escena}<br><br>
            <b>Sofía</b> señala el cinturón del oficial desde el asiento del acompañante.<br>
            —Profe... un fierro y la radio de la policía nos pueden cambiar todo. Si frenás cinco segundos yo bajo con vos para cubrirte, pero tiene que ser ya.`;
        },
        opciones: [
            {
                texto: "Frenar y bajar con Sofía por la 9mm y la radio",
                destino: "axion_grupo_saqueo_policia",
                accion: () => { stats.temerario += 1; }
            },
            {
                texto: "Pasar de largo sin arriesgar al grupo",
                destino: "cap4_portada",
                accion: () => {
                    aplicarUnaVez("axion_grupo_esquivar", () => {
                        stats.estrategia += 5;
                        stats.prudente += 1;
                    });
                }
            }
        ]
    },

    axion_grupo_saqueo_policia: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        accion: () => {
            aplicarUnaVez("axion_grupo_saqueo", () => {
                stats.pistola = true;
                stats.radio = true;
                stats.combate += 10;
                stats.asedio += 10;
            });
        },
        texto: () => {
            if (stats.llego_de_dia) {
                return `Clavás los frenos con la F-100 regulando y bajás de un salto mientras <b>Sofía</b> se planta junto a la puerta abierta vigilando la cuadra con la vista fija en los autos estacionados. Arrancás la radio —que repite en bucle una alerta grabada advirtiendo disparar solo a la cabeza— y sacás la <b>9mm</b> de la funda.
                <div class="widget-radio">📻 VHF POLICIAL — «...alerta de emergencia: las balas al cuerpo no los frenan, disparen solo a la cabeza...»</div>
                El ronquido del V8 hace girar de golpe a las dos figuras que merodeaban a media cuadra y arrancan a correr hacia ustedes. —¡Subí, profe, vienen! —grita Sofía.`;
            }

            let fuenteLuz = stats.linterna ? "de su celular" : "de su linterna";
            return `Clavás los frenos a tres metros de la Hilux dejando el motor rugiendo. Saltás de la cabina y corrés hacia el oficial mientras <b>Sofía</b> apunta el haz de luz ${fuenteLuz} hacia la copa del lapacho para encandilar a lo que sea que esté arriba.<br><br>
            El olor a pólvora y sangre te revuelve el estómago. Arrancás la radio del cinturón y sacás la <b>9mm</b> de la funda con manos temblorosas.
            <div class="widget-radio">📻 VHF POLICIAL — «...repito, las balas al cuerpo no los frenan, apunten a la cabeza... ¡se metieron en la comisaría!»</div>
            —¡Profe, salta! —grita Sofía.`;
        },
        opciones: () => [
            {
                texto: stats.llego_de_dia ? "Saltar a la cabina y acelerar" : "¡Tirarte de cabeza a la F-100!",
                destino: "axion_grupo_saqueo_policia_escape",
                efecto: stats.llego_de_dia ? undefined : "golpe"
            }
        ]
    },

    axion_grupo_saqueo_policia_escape: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            if (stats.llego_de_dia) {
                return `Saltan a la cabina, metés primera y salís arando asfalto rumbo a la avenida.`;
            }
            return `Una masa oscura y peluda se desploma sobre el capó de la Hilux hundiendo la chapa. Se tiran de cabeza adentro de la F-100 y salís quemando cubiertas antes de que las garras alcancen el estribo.`;
        },
        opciones: [{ texto: "Retomar hacia Avenida Las Heras", destino: "cap4_portada" }]
    },

    // --- CIERRE GRUPAL: QUARANTA, DESPEDIDA DE FERNANDO Y AEROCLUB ---
    dilema_milagros_quaranta: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let notaFamilia = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `Tu propia casa de madera en Aeroclub está a cinco minutos para el otro lado. Cada minuto que regalás acá es un minuto que dejás a los tuyos desprotegidos.<br><br>`
                : "";
            let volante = stats.vehiculo === "fiorino"
                ? `<b>Enzo</b> aprieta el volante y te mira de reojo. —Vos mandás, profe. Si querés tiramos una corrida rápida hasta allá, pero nos jugamos el cuero.`
                : `Apretás el volante de la F-100 sintiendo el rugido del motor bajo tus pies. La decisión es completamente tuya.`;

            return `Llegan al cruce de <b>Avenida Las Heras y Quaranta</b>. Hacia la izquierda, a pocas cuadras, empieza el camino directo hacia tu casa en el <b>barrio Aeroclub</b>. Hacia la derecha, siguiendo Quaranta, está la entrada a <b>Itaembé Miní</b>, donde vive la familia de Milagros.<br><br>
            <b>Milagros</b> se inclina hacia adelante, con los ojos llenos de lágrimas y las manos apretadas contra el respaldo.<br>
            —Profe, por favor... estamos a diez minutos de mi casa —te ruega con la voz quebrada—. Mi mamá y mis hermanos están solos allá. Acercame hasta la entrada del barrio aunque sea, después me bajo corriendo.<br><br>
            Mirás el panorama por el parabrisas: Quaranta tiene columnas de humo negro subiendo a lo lejos y varios autos atravesados en el medio de la avenida. Meterse por ahí ahora implica gastar tiempo, combustible y arriesgar la camioneta. Al mismo tiempo, sabés de memoria que desde tu casa en Aeroclub también se puede cortar hacia Itaembé Miní por las <b>calles internas de tierra y barro</b>, esquivando la avenida principal.<br><br>
            ${notaFamilia}${volante}`;
        },
        opciones: [
            {
                texto: "Desviarse a Itaembé Miní por Milagros",
                destino: "desvio_milagros",
                accion: () => {
                    stats.milagros_llevada_jueves = true;
                }
            },
            {
                texto: () => stats.llego_de_dia
                    ? "Seguir a Aeroclub (ir más tarde por tierra)"
                    : "Seguir a Aeroclub (ir mañana por tierra)",
                destino: () => destinoPostQuaranta(),
                accion: () => {
                    stats.milagros_llevada_jueves = false;
                    aplicarUnaVez("milagros_postergada", () => {
                        stats.culpa += 15;
                        stats.estrategia += 5;
                        stats.prudente += 1;
                    });
                }
            }
        ]
    },

    desvio_milagros: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        accion: () => {
            stats.aliados.milagros = false;
            stats.milagros_llevada_jueves = true;
            aplicarUnaVez("desvio_milagros", () => {
                stats.moral += 20;
                stats.asedio += 10;
                stats.suministros += 5;
            });
        },
        texto: `Doblan por Quaranta esquivando un colectivo cruzado por el medio del bulevar y se meten por las calles internas de <b>Itaembé Miní</b> a los saltos. Dos infectados intentan colgarse de la caja trasera, pero un volantazo seco los despega contra un poste.<br><br>
        Frenan frente a un portón de rejas bajas. La luz de una linterna parpadea desde la ventana y el hermano mayor de Milagros sale corriendo con un machete en la mano, con la madre y el hermano más chico asomando ilesos detrás de la puerta. <b>Milagros</b> abre la puerta, te mira un segundo con los ojos húmedos y te agarra el antebrazo con fuerza.<br><br>
        —Gracias, profe... no me voy a olvidar nunca de esto —dice antes de correr hacia el portón, que se cierra con llave detrás de ella. Están todos vivos.<br><br>
        Antes de arrancar de nuevo, el hermano te tira por la ventanilla una bolsa pesada con <b>latas de conserva y una botella de alcohol puro</b>. Pegan la vuelta en U quemando goma y encaran de regreso por Las Heras directo al barrio <b>Aeroclub</b>.`,
        opciones: [{ texto: "Acelerar rumbo a Aeroclub", destino: () => destinoPostQuaranta() }]
    },

    despedida_fernando_aeroclub: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let esquina = stats.llego_de_dia ? "silenciosa" : "oscura";
            let luzCara = stats.llego_de_dia ? "La claridad gris de la mañana" : "La luz débil del tablero";
            let entornoCuadra = stats.llego_de_dia
                ? "las casas silenciosas y los tapiales de su cuadra"
                : "las sombras quietas entre los tapiales de su cuadra";

            return `Doblan por el acceso de tierra del <b>barrio Aeroclub</b>. Todavía faltan diez cuadras hasta tu casa prefabricada, pero <b>Fernando</b> golpea despacio la chapa desde atrás y te hace señas.<br><br>
            —Acá mismo, profe. A dos cuadras para la derecha está mi casa —dice cuando frenan un segundo junto a una esquina ${esquina}, con el motor regulando bajito.<br><br>
            Fernando baja con su Biblia gastada apretada contra el pecho. ${luzCara} le marca las ojeras profundas y el temblor de las manos, pero te mira con una gratitud serena. No lleva encima más que sus llaves y su fe.<br><br>
            —Gracias por no dejarme atrás en el Montoya, profe. Que Dios te cubra a vos y a tu casa —murmura, mirando de reojo ${entornoCuadra}—. Ojalá no me cruce con nada en estos doscientos metros.<br><br>
            Sabés que vas a necesitar todo lo que tengas para defender tu terreno en las próximas horas, pero verlo caminar desarmado hacia su cuadra te aprieta el pecho.`;
        },
        opciones: () => {
            let botones = [];
            let oferta = obtenerArmaParaFernando();
            if (oferta.tiene) {
                botones.push({
                    texto: `Darle ${oferta.nombre} a Fernando`,
                    destino: "llegada_aeroclub_grupo",
                    accion: () => {
                        oferta.quitar();
                        stats.moral += 20;
                        stats.fernando_estado = "aeroclub_armado";
                        stats.aliados.fernando = false;
                    }
                });
                botones.push({
                    texto: "Despedirlo sin entregar armas",
                    destino: "llegada_aeroclub_grupo",
                    accion: () => {
                        stats.culpa += 10;
                        stats.fernando_estado = "aeroclub_desarmado";
                        stats.aliados.fernando = false;
                    }
                });
            } else {
                botones.push({
                    texto: "Estirarle un arma a Fernando",
                    bloqueada: true,
                    motivoBloqueo: "No llevás ningún arma encima"
                });
                botones.push({
                    texto: "Despedirlo con un apretón de manos",
                    destino: "llegada_aeroclub_grupo",
                    accion: () => {
                        stats.fernando_estado = "aeroclub_desarmado";
                        stats.aliados.fernando = false;
                    }
                });
            }
            return botones;
        }
    },

    llegada_aeroclub_grupo: {
        nuevaPagina: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let nombreVehiculo = stats.vehiculo === "fiorino" ? "la Fiorino de Enzo" : "la Ford F-100";

            return `Entran a las calles de tierra del <b>barrio Aeroclub</b> levantando una nube de polvo colorado. El silencio del barrio pone la piel de gallina: apenas ladran perros a lo lejos y una casa a dos cuadras tiene la puerta abierta de par en par con manchas oscuras en el porche.<br><br>
            Frenan ${nombreVehiculo} sobre el pasto, frente a tu <b>casa prefabricada de madera</b>. Dos vecinos infectados emergen de la zanja de enfrente bramando con los ojos inyectados en sangre, pero esta vez no estás ${p("solo", "sola")}.`;
        },
        opciones: () => {
            let armaCuerpo = nombreArmaEnMano();
            if (stats.aliados.enzo) {
                if (stats.pistola) {
                    return [{ texto: "Sacar la 9mm y cubrir a Enzo", destino: "llegada_aeroclub_grupo_combate", efecto: "disparo" }];
                }
                if (armaCuerpo) {
                    return [{ texto: `Bajar con Enzo (${armaCuerpo})`, destino: "llegada_aeroclub_grupo_combate", efecto: "golpe" }];
                }
                return [{ texto: "Cubrir a Enzo desde la camioneta", destino: "llegada_aeroclub_grupo_combate", efecto: "golpe" }];
            }
            if (stats.pistola) {
                return [{ texto: "Barrer con la F-100 y disparar la 9mm", destino: "llegada_aeroclub_grupo_combate", efecto: "disparo" }];
            }
            return [{ texto: "Barrer con la F-100 junto a Sofía", destino: "llegada_aeroclub_grupo_combate", efecto: "golpe" }];
        }
    },

    llegada_aeroclub_grupo_combate: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_escape_posadas.mp3",
        texto: () => {
            let combateEntrada = "";
            let armaCuerpo = nombreArmaEnMano();
            if (stats.aliados.enzo) {
                let armaEnzo = stats.vehiculo === "fiorino"
                    ? "la pala de obra"
                    : (stats.origen_patio === "rama2" && stats.arma_aula !== "cano" ? "su caño de hierro" : "un fierro de la caja");
                if (stats.pistola) {
                    combateEntrada = `<b>Enzo</b> baja de un salto empuñando ${armaEnzo} y le barre las piernas al primero mientras vos, con el pulso tenso, frenás al segundo de un disparo seco con la <b>pistola 9mm</b> antes de que toque a nadie.`;
                } else if (armaCuerpo && stats.prota === "m") {
                    combateEntrada = `<b>Enzo</b> baja de un salto empuñando ${armaEnzo} y le barre las piernas al primero mientras vos rematás al segundo con un golpe seco de ${armaCuerpo} antes de que toque a nadie.`;
                } else if (armaCuerpo && stats.prota === "f") {
                    combateEntrada = `<b>Enzo</b> baja de un salto empuñando ${armaEnzo} y le barre las piernas al primero mientras vos aprovechás su envión para esquivar el zarpazo y descargar ${armaCuerpo} directo a la sien del segundo antes de que toque a nadie.`;
                } else {
                    combateEntrada = `<b>Enzo</b> baja de un salto empuñando ${armaEnzo} y revienta de costado al primero mientras vos hacés sonar la bocina para distraer al segundo, le trabás el paso abriendo de golpe la puerta metálica de la camioneta y dejás que Enzo lo termine de bajar contra el pasto.`;
                }
            } else {
                let mejorArma = nombreMejorArmaEnMano();
                if (mejorArma) {
                    combateEntrada = `Frenás de golpe y usás el paragolpes de acero de la F-100 para barrer de lleno al primero; bajás ${p("cubierto", "cubierta")} por <b>Sofía</b> y terminás de neutralizar al segundo con ${mejorArma}.`;
                } else {
                    combateEntrada = `Frenás de golpe y usás el paragolpes de acero de la F-100 para barrer de lleno al primero; metés marcha atrás dos metros para encerrar al segundo contra el alambrado mientras <b>Sofía</b> le traba las piernas con un fierro de la caja hasta dejarlo inmóvil.`;
                }
            }

            return `${combateEntrada}<br><br>
            Corrés hacia la puerta de tu casa con el corazón saliéndose del pecho.`;
        },
        opciones: () => [
            {
                texto: stats.vinculo === "soltero" ? "Abrir rápido y meter a los gurises" : "Golpear la puerta y gritar que abran",
                destino: "llegada_aeroclub_grupo_adentro"
            }
        ]
    },

    llegada_aeroclub_grupo_adentro: {
        nuevaPagina: false,
        continuacion: true,
        musica: "SILENCIO",
        texto: () => {
            let reencuentro = "";
            if (stats.vinculo === "familia") {
                if (stats.pareja_gen === "f") {
                    reencuentro = `—¡Soy yo, abran! —gritás golpeando la madera. <b>${stats.nom_pareja}</b> saca el pasador llorando, te abre y se queda helada un segundo al ver a tus alumnos detrás tuyo, pero los hace pasar a todos de inmediato. <b>${stats.nom_hijo}</b> sale de abajo de la mesa, ${hijoTexto("aterrorizado", "aterrorizada")}, y se aferra a tus piernas. Los abrazás con toda tu alma. Llegaste a tiempo.`;
                } else {
                    reencuentro = `—¡Soy yo, abran! —gritás golpeando la madera. <b>${stats.nom_pareja}</b> saca el pasador con el rostro pálido y un fierro empuñado en la otra mano; se tensa un segundo al ver a tus alumnos detrás tuyo, pero baja apenas el brazo al escucharte y los hace pasar a todos de inmediato antes de volver a trabar la puerta. <b>${stats.nom_hijo}</b> sale de abajo de la mesa, ${hijoTexto("aterrorizado", "aterrorizada")}, y se aferra a tus piernas. Los abrazás con toda tu alma. Llegaste a tiempo.`;
                }
            } else if (stats.vinculo === "pareja") {
                if (stats.pareja_gen === "f") {
                    reencuentro = `—¡Soy yo! —gritás. <b>${stats.nom_pareja}</b> abre la puerta empuñando un cuchillo de cocina tembloroso y se te cuelga del cuello llorando, antes de mirar con asombro al pequeño grupo que trajiste con vos y hacerlos entrar rápido. Llegaste a tiempo.`;
                } else {
                    reencuentro = `—¡Soy yo! —gritás. <b>${stats.nom_pareja}</b> abre la puerta con la mandíbula apretada y un cuchillo de cocina firme en la mano; al reconocerte suelta todo el aire contenido, te atrae de un brazo en un abrazo seco y urgente y mira con cautela al pequeño grupo detrás tuyo antes de hacerlos entrar rápido y pasar llave. Llegaste a tiempo.`;
                }
            } else {
                reencuentro = `Metés la llave en la cerradura con manos temblorosas, abrís de par en par y hacés entrar rápido a los gurises antes de pasar todos los cerrojos y apoyar un mueble contra la hoja.`;
            }

            return `${reencuentro}<br><br>
            Adentro, el silencio cae de golpe. Todos respiran agitados alrededor de la mesa.`;
        },
        opciones: [{ texto: "Mirar por la ventana hacia el patio", destino: "llegada_aeroclub_grupo_muro" }]
    },

    llegada_aeroclub_grupo_muro: {
        nuevaPagina: false,
        continuacion: true,
        musica: "SILENCIO",
        texto: () => {
            let unVehiculo = stats.vehiculo === "fiorino" ? "una Fiat Fiorino" : "una Ford F-100";
            let cuandoCorralon = stats.llego_de_dia ? "hoy mismo apenas juntemos aire" : "mañana temprano";
            let cuandoBatalla = stats.llego_de_dia ? "En unas horas" : "Mañana";

            let ventajas = [`• Afuera, estacionada en tu terreno, tenés <b>${unVehiculo}</b> lista para ir a saquear materiales de un corralón.`];
            if (stats.aliados.enzo) {
                ventajas.push(`• <b>Enzo</b> se acerca a la ventana, estudia el tamaño del terreno y asiente despacio: —Al albergue del campus no puedo volver con todo el sur cortado, profe, y solo en la calle no duro una noche. Si nos dejás hacer base acá, ${cuandoCorralon} salimos a buscar ladrillos, arena y cemento en algún corralón de la zona. Yo levanto paredes desde los dieciséis años; entre todos cerramos este terreno antes de que vuelva a oscurecer.`);
            }
            if (stats.aliados.sofia) {
                ventajas.push(`• <b>Sofía</b> ya está desplegando sobre la mesa las provisiones, el botiquín y su mochila para organizar turnos de guardia.`);
            }
            if (stats.aliados.milagros) {
                ventajas.push(`• <b>Milagros</b> se sienta cerca de la ventana, mirando con angustia hacia los caminos de tierra que cortan rumbo a Itaembé Miní; promete dar una mano con lo que haga falta, esperando la primera oportunidad segura que le prometiste para ir a buscar a los suyos.`);
            }

            return `Vos caminás hasta la ventana, corrés apenas la cortina y mirás el patio abierto y las paredes finitas de machimbre de tu casa prefabricada.<br><br>
            —Esto es una caja de fósforos —decís en voz baja, más para vos que para ellos—. Hace meses vengo pateando levantar un muro perimetral alrededor del terreno —son treinta de frente por treinta y cinco de fondo— porque nunca me alcanzaba la plata. Sin un paredón de dos metros, si vienen en manada nos pasan por arriba.<br><br>
            El silencio dura un segundo, hasta que el grupo reacciona a tus palabras. Ahora el dinero ya no existe, pero tenés algo que no habrías tenido escapando ${p("solo", "sola")}:<br><br>
            ${ventajas.join("<br><br>")}<br><br>
            Sobrevivieron al estallido del Montoya. ${cuandoBatalla} empieza la verdadera batalla por fortificar el refugio.`;
        },
        opciones: [{ texto: "Tomarte un minuto a solas", destino: "reflexion_cierre_cap1" }]
    },

    // ========================================================================
    // CIERRE REFLEXIVO DEL CAPÍTULO IV (COMPARTIDO POR TODAS LAS RAMAS)
    // ========================================================================
    reflexion_cierre_cap1: {
        nuevaPagina: true,
        musica: "cap1_calma_refugio.mp3",
        texto: () => {
            let luzBano = stats.llego_de_dia
                ? "la claridad gris de la mañana que se filtra por el ventiluz"
                : (stats.linterna ? "la luz baja de la linterna" : "una vela");

            return `Media hora después, cuando el temblor de las manos empieza a ceder, entrás al baño chico de la casa. La canilla escupe apenas un hilo de aire y agua turbia antes de cortarse: la presión de red también empezó a caer. Usás el agua fría que quedó cargada en un balde junto a la ducha para lavarte la cara, el cuello y los antebrazos cubiertos de sudor, polvo colorado y manchas secas que preferís no mirar de cerca.<br><br>
            Te apoyás en el borde de la pileta, frente al espejo borroso iluminado apenas por ${luzBano}, y por primera vez en toda la jornada dejás que el cuerpo y la cabeza hagan balance de lo que acaba de pasar.`;
        },
        opciones: [{ texto: "Mirarte al espejo...", destino: "reflexion_cierre_cap1_balance" }]
    },

    reflexion_cierre_cap1_balance: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_calma_refugio.mp3",
        texto: () => {
            // 1. Reflejo de Salud
            let reflejoSalud = stats.salud >= 100
                ? `Te revisás los brazos, los hombros y las piernas con alivio incrédulo. Más allá del agotamiento brutal, saliste ${p("entero", "entera")}: ni un rasguño, ni un hueso fisurado. En un mundo donde una uña mal esquivada te mata en cinco segundos, seguir ${p("intacto", "intacta")} es casi un milagro.`
                : `Al levantar el brazo sentís el latigazo sordo en las costillas y los hematomas que empiezan a ponerse violetas bajo la remera. Aguantaste el golpe gracias a la adrenalina, pero sabés que el cuerpo te va a pasar factura y que te va a llevar días recuperarte del todo si no bajás un cambio.`;

            // 2. Reflejo de Combate y Agilidad
            let reflejoAccion = "";
            if (stats.combate >= 15) {
                reflejoAccion = `Mirás tus nudillos raspados en el espejo y sentís una extrañeza fría: no sabías que tenías adentro esa reacción seca, esa capacidad para golpear sin dudar cuando la muerte te respira en la nuca. El docente que explicaba teoría frente al pizarrón hace unas horas ya no es del todo la misma persona.`;
            } else if (stats.agilidad >= 15) {
                let horizonte = stats.llego_de_dia ? "esta noche" : "mañana";
                reflejoAccion = `No ganaste a fuerza bruta, y lo sabés. Sobreviviste porque leíste los huecos antes que el resto y te moviste rápido cuando otros se congelaron. Si seguís ${p("vivo", "viva")} ${horizonte}, va a ser por piernas y reflejos, no por chocar de frente.`;
            } else {
                reflejoAccion = `Todavía te tiemblan los dedos contra la loza fría. Te queda claro que no sos ningún héroe de película: saliste ${p("vivo", "viva")} a fuerza de cabeza, suerte y decisiones al límite. Si te toca pelear cuerpo a cuerpo otra vez, vas a necesitar algo más que valor.`;
            }

            // 3. Reflejo de Moral y Culpa
            let reflejoMoral = "";
            if (stats.culpa >= 20) {
                reflejoMoral = `Pero el agua fría no te limpia lo que pesa en el pecho. Te vuelven de golpe las caras de los que quedaron atrás —el eco del aula, los que se soltaron en el camino o las promesas postergadas— y te preguntás en silencio si podrías haber sido un poco más valiente, si haberte jugado un segundo más habría salvado una vida más. La supervivencia siempre cobra peaje, y vos sabés que hoy pagaste caro.`;
            } else if (stats.moral >= 95) {
                reflejoMoral = `Pese al horror, te invade una paz rara, firme. Cuando el miedo paralizó a todos, no te escondiste ni abandonaste a los que dependían de vos. Esa entereza es lo único que todavía separa esta casa de madera de la selva que despertó afuera.`;
            } else {
                reflejoMoral = `Sentís la cabeza agotada, al borde de la saturación. Hiciste lo que pudiste con las cartas sucias que te tocaron, pero el desgaste psicológico empieza a acumularse: sabés que mantener la cordura va a ser tan difícil como levantar un muro.`;
            }

            // 4. Eco de Linaje / Apellido
            let ecoLinaje = "";
            const ap = apellidoProta();
            if (stats.linaje === "Miliciano") {
                ecoLinaje = `Al secarte la cara recordás aquellas líneas de 1641 sobre el Capitán <b>${ap}</b>. La sangre fría no se aprende en los libros.`;
            } else if (stats.linaje === "Fe") {
                ecoLinaje = `Al secarte la cara recordás al Padre <b>${ap}</b> sosteniendo la fe en la niebla de 1641. Algo más grande que el azar todavía te mantiene en pie.`;
            } else if (stats.linaje === "Renegado") {
                ecoLinaje = `Al secarte la cara recordás a la conversa Araí <b>${ap}</b>. Sentís que la selva y vos comparten un pulso viejo que recién empieza a despertar.`;
            } else if (stats.linaje === "Superviviente") {
                ecoLinaje = `Al secarte la cara sonreís apenas recordando al viejo Mercader <b>${ap}</b>. Astucia, pragmatismo y no regalar nada: así se sobrevive al fin del mundo.`;
            } else {
                ecoLinaje = `Al secarte la cara negás con la cabeza. Seguís sin creer en maldiciones viejas ni apellidos grabados en pergamino: lo que hay afuera es una amenaza real, y solo la lógica fría te va a sacar adelante.`;
            }

            // 5. Notas breves sobre abandono / Milagros / Fernando
            let ecosExtra = [];
            if (stats.abandono_grupo) {
                if (!stats.celular_perdido) {
                    ecosExtra.push(`Mirás la pantalla muerta de tu celular apoyado sobre la mesada: <i>«Sin servicio»</i>. Pensás en el grupo que soltaste en la vereda del Montoya; nunca vas a saber si lograron llegar a sus casas.`);
                } else {
                    ecosExtra.push(`Pensás en el grupo que soltaste en la vereda del Montoya; con las comunicaciones muertas, nunca vas a saber si lograron llegar a sus casas.`);
                }
            }
            if (stats.milagros_llevada_jueves === false) {
                let estadoMilagrosBano = stats.llego_de_dia
                    ? `Del otro lado del tabique sabés que <b>Milagros</b> sigue sentada en la sala sin sacarse la mochila, mirando por la ventana hacia Itaembé Miní.`
                    : `Del otro lado del tabique escuchás a <b>Milagros</b> dar vueltas sin poder dormir, esperando el cruce hacia Itaembé Miní.`;
                ecosExtra.push(`${estadoMilagrosBano} Una punzada incómoda en el estómago te hace preguntarte si postergar ese desvío no habrá sido un error imposible de reparar.`);
            }
            if (stats.fernando_estado === "aeroclub_desarmado") {
                let momentoFernando = stats.llego_de_dia ? `Antes de salir del baño` : `Antes de apagar la luz`;
                ecosExtra.push(`${momentoFernando} pensás en <b>Fernando</b> caminando desarmado aquellas dos cuadras hacia su casa con solo su Biblia en el pecho.`);
            }

            return `${reflejoSalud}<br><br>
            ${reflejoAccion}<br><br>
            ${reflejoMoral}<br><br>
            ${ecoLinaje}${ecosExtra.length ? "<br><br>" + ecosExtra.join(" ") : ""}`;
        },
        opciones: [{ texto: "Salir del baño hacia la casa", destino: "reflexion_cierre_cap1_aullido", efecto: "aullido_lejano" }]
    },

    reflexion_cierre_cap1_aullido: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap1_calma_refugio.mp3",
        texto: () => {
            let hayAliados = stats.aliados.enzo || stats.aliados.sofia || stats.aliados.milagros;
            let destinoSalida = "";
            if (stats.vinculo !== "soltero" && hayAliados) {
                destinoSalida = `donde te esperan los tuyos y los chicos que trajiste del Montoya`;
            } else if (stats.vinculo !== "soltero") {
                destinoSalida = `donde te esperan los tuyos`;
            } else if (hayAliados) {
                destinoSalida = stats.llego_de_dia
                    ? `donde te esperan los chicos que trajiste del Montoya`
                    : `donde descansan los chicos que trajiste del Montoya`;
            } else {
                destinoSalida = `con el eco vacío de las paredes de madera alrededor`;
            }

            let lugarAullido = stats.llego_de_dia
                ? `en algún punto lejano del barrio Aeroclub`
                : `en algún punto oscuro del barrio Aeroclub`;

            return `Salís del baño hacia el silencio tenso de la casa, ${destinoSalida}. Afuera, ${lugarAullido}, un aullido lejano corta la calma.<br><br>
            El estallido ya pasó. Ahora empieza la verdadera pelea.`;
        },
        opciones: [{ texto: "GUARDAR Y CONTINUAR AL CAPÍTULO V", destino: "fase_2_muro" }]
    },

    // ========================================================================
    // PUENTE AL CAPÍTULO V (CRÓNICA LIMPIA SIN NÚMEROS CRUDOS DE STATS)
    // ========================================================================
    fase_2_muro: {
        nuevaPagina: true,
        musica: "cap1_calma_refugio.mp3",
        texto: () => {
            const mapaVehiculos = {
                rouser: "Moto Rouser P150",
                zanella: "Moto Zanella 110 (Axion)",
                fiorino: "Fiat Fiorino de Enzo",
                f100: "Camioneta Ford F-100 del relojero",
                pie: "A pie"
            };

            let refugio = [];
            if (stats.vinculo === "familia") refugio.push(`${stats.nom_pareja} y ${stats.nom_hijo}`);
            else if (stats.vinculo === "pareja") refugio.push(`${stats.nom_pareja}`);
            if (stats.aliados.enzo) refugio.push("Enzo");
            if (stats.aliados.sofia) refugio.push("Sofía");
            if (stats.aliados.milagros) refugio.push("Milagros");

            let estadoMilagros = "Paradero desconocido (quedó en el Montoya)";
            if (stats.milagros_llevada_jueves === true) {
                estadoMilagros = "A salvo con su familia en Itaembé Miní";
            } else if (stats.aliados.milagros) {
                estadoMilagros = "En tu casa de Aeroclub, esperando cruzar a Itaembé Miní";
            }

            let estadoFernando = "Se quedó en el Montoya";
            if (stats.fernando_estado === "aeroclub_armado") {
                estadoFernando = "Llegó a la entrada del Aeroclub (armado)";
            } else if (stats.fernando_estado === "aeroclub_desarmado") {
                estadoFernando = "Llegó a la entrada del Aeroclub (desarmado)";
            } else if (stats.fernando_estado === "montoya_escondido") {
                estadoFernando = "Se escondió en el Montoya";
            } else if (stats.fernando_estado === "montoya_murio") {
                estadoFernando = "Cayó en la entrada del Montoya";
            }

            let equipo = [];
            if (stats.pistola) equipo.push("Pistola 9mm");
            if (stats.radio) equipo.push("Radio policial");
            if (stats.martillo_en_mano || stats.martillo_en_mochila) equipo.push("Martillo casero");
            if (stats.arma === "llave_inglesa") equipo.push("Llave inglesa");
            if (stats.arma === "destornillador") equipo.push("Destornillador Phillips");
            if (stats.arma_aula === "cano") equipo.push("Caño de hierro");
            if (stats.arma_aula === "trincheta") equipo.push("Trincheta");
            if (stats.arma_aula === "extintor") equipo.push("Extintor");
            if (stats.linterna) equipo.push("Linterna");
            if (stats.suministros_axion) equipo.push("Botiquín y bidón de nafta");

            return `<h2 style='text-align:center; font-family:Cinzel, serif; color:#c4995c;'>FIN DEL CAPÍTULO IV<br><span style='font-size:1.1rem; color:#a36b6b;'>CAJA DE FÓSFOROS</span></h2>
            <p style='text-align:center; font-style:italic;'>Próxima fase: Capítulo V — El Cuaderno.</p>
            <div style="margin: 20px 0; padding: 15px; border: 1px solid #733c3c; background-color: rgba(0,0,0,0.25); font-size: 1.05rem; line-height: 1.7;">
                <b>CRÓNICA DE TU SUPERVIVENCIA (ESTADO PARA EL CAPÍTULO V)</b><br>
                • <b>Protagonista:</b> ${nombreProta()} ${apellidoProta()}<br>
                • <b>Transporte disponible:</b> ${mapaVehiculos[stats.vehiculo] || "Sin vehículo"}<br>
                • <b>En tu refugio de Aeroclub:</b> ${refugio.length ? refugio.join(", ") : p("Solo", "Sola")}<br>
                • <b>Destino de Milagros:</b> ${estadoMilagros}<br>
                • <b>Destino de Fernando:</b> ${estadoFernando}<br>
                • <b>Equipo en tu poder:</b> ${equipo.length ? equipo.join(", ") : "Manos vacías"}
            </div>`;
        },
        opciones: [{ texto: "VOLVER A LA PORTADA (PROBAR OTRA RAMA)", destino: "tapa" }]
    }
});