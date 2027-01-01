// @ts-nocheck

// ============================================================================
// YVY MARÃEY — CAPÍTULOS V A VIII (EL VIERNES EN AEROCLUB)
// Archivo separado que empalma directo desde fase_2_muro sin tocar script.js
// ============================================================================

// Enganche automático del final del Capítulo IV hacia el Capítulo V
if (typeof escenas !== "undefined" && escenas.fase_2_muro) {
    escenas.fase_2_muro.opciones = [
        { texto: "CONTINUAR AL CAPÍTULO V — EL CUADERNO", destino: "cap5_portada" },
        { texto: "VOLVER A LA PORTADA (PROBAR OTRA RAMA)", destino: "tapa" }
    ];
}

// Inicializa las variables de los Capítulos V a VIII solo si todavía no existen
function inicializarStatsCap2() {
    const defaults = {
        muro_nivel: 0,
        agua_racionada: false,
        agua_asegurada: false,
        medicamentos_cap2: false,
        ruta_cap2: "",
        materiales_corralon: "",
        provisiones_mayorista: "",
        vehiculo_prestado_raul: false,
        raul_hostil: false,
        enfermera_hostil: false,
        vecinos_contacto: false,
        contacto_barrio: "ninguno",
        machete_milagros: false,
        milagros_destino: "",
        fernando_vivo_aeroclub: false,
        pista_rabia_mortal: false,
        pista_odio_cristiano: false,
        pista_bestias_hablan: false,
        guardia_noche_cap2: "",
        cap2_visto_historia: false,
        cap2_visto_bestiario: false,
        metodo_corralon: "",
        uso_segunda_oportunidad: false,
        metodo_mayorista: "",
        uso_segunda_oportunidad_may: false
    };

    Object.keys(defaults).forEach(k => {
        if (stats[k] === undefined) stats[k] = defaults[k];
    });

    if (!stats.cuaderno_entradas) {
        stats.cuaderno_entradas = {
            lobizon: false,
            pombero: false,
            malavision: false,
            tejujagua: false,
            aoao: false,
            yasi: false,
            kurupi: false,
            mboitui: false,
            monai: false
        };
    }

    if (!stats.flags) stats.flags = {};
}

// ============================================================================
// HELPERS PROPIOS DE LA SEGUNDA JORNADA (CON SINGULAR/PLURAL EXACTO)
// ============================================================================
function cantidadAliadosCap2() {
    if (!stats.aliados) return 0;
    return [stats.aliados.enzo, stats.aliados.sofia, stats.aliados.milagros].filter(Boolean).length;
}

function cantidadAliadosSalidaCap2() {
    if (!stats.aliados) return 0;
    return [stats.aliados.enzo, stats.aliados.sofia].filter(Boolean).length;
}

function hayAliadosCap2() {
    return cantidadAliadosCap2() > 0;
}

function hayAliadosSalidaCap2() {
    return cantidadAliadosSalidaCap2() > 0;
}

function sonVariosAliadosCap2() {
    return cantidadAliadosCap2() > 1;
}

function sonVariosAliadosSalidaCap2() {
    return cantidadAliadosSalidaCap2() > 1;
}

function soloMujeresAliadasCasa() {
    return Boolean(stats.aliados && !stats.aliados.enzo && (stats.aliados.sofia || stats.aliados.milagros));
}

function estaSoloCasa() {
    return stats.vinculo === "soltero" && !hayAliadosCap2();
}

function estaSoloSalida() {
    return !hayAliadosSalidaCap2();
}

function sCasa(singular, plural) {
    return estaSoloCasa() ? singular : plural;
}

function sSal(singular, plural) {
    return estaSoloSalida() ? singular : plural;
}

function listarAliadosSalidaCap2() {
    const nombres = [];
    if (stats.aliados.enzo) nombres.push("<b>Enzo</b>");
    if (stats.aliados.sofia) nombres.push("<b>Sofía</b>");
    if (nombres.length === 0) return "";
    if (nombres.length === 1) return nombres[0];
    return nombres.join(" y ");
}

function obtenerArmaCuerpoCap2() {
    if (stats.machete_milagros) {
        return { tiene: true, boton: "EL MACHETE", texto: "el machete de monte" };
    }
    if (stats.martillo_en_mano || stats.martillo_en_mochila) {
        return { tiene: true, boton: "EL MARTILLO", texto: "el martillo casero" };
    }
    if (stats.arma === "llave_inglesa") {
        return { tiene: true, boton: "LA LLAVE INGLESA", texto: "la llave inglesa" };
    }
    if (stats.arma === "destornillador") {
        return { tiene: true, boton: "EL DESTORNILLADOR", texto: "el destornillador" };
    }
    if (stats.arma_aula === "extintor") {
        return { tiene: true, boton: "EL EXTINTOR", texto: "el extintor de acero" };
    }
    if (stats.arma_aula === "cano") {
        return { tiene: true, boton: "EL CAÑO DE HIERRO", texto: "el caño de hierro" };
    }
    if (stats.arma_aula === "trincheta") {
        return { tiene: true, boton: "LA TRINCHETA", texto: "la trincheta" };
    }
    return { tiene: false, boton: "", texto: "" };
}

function nombreVehiculoCap2() {
    const mapa = {
        fiorino: "la Fiorino blanca",
        f100: "la Ford F-100",
        peugeot504: "la Peugeot 504 de Don Raúl",
        rouser: "tu Rouser P150",
        zanella: "tu Zanella 110",
        pie: "a pie"
    };
    return mapa[stats.vehiculo] || "tu transporte";
}

// ============================================================================
// BLOQUE 1A: CAPÍTULO V — EL CUADERNO (DESPERTAR, RADIO Y BOCETOS)
// ============================================================================
Object.assign(escenas, {
    cap5_portada: {
        nuevaPagina: true,
        animarOpciones: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            inicializarStatsCap2();
        },
        texto: `<div class="pantalla-capitulo">
            <div class="cap-etiqueta">CAPÍTULO V</div>
            <h2 class="cap-titulo">EL CUADERNO</h2>
            <div class="cap-epigrafe">
                «Cuando el río se pudre y la piedra se rompe, solo el que nombra a la sombra sabe de qué lado cerrar la puerta».
            </div>
            <div class="cap-fuente">— Memoria de Karaí Paytara, 1616.</div>
        </div>`,
        opciones: [{ texto: "AMANECER DEL VIERNES", destino: "cap2_amanecer" }]
    },

    cap2_amanecer: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            inicializarStatsCap2();
        },
        texto: () => {
            const hayAliados = hayAliadosCap2();
            const variosAliados = sonVariosAliadosCap2();
            const soloMujeres = soloMujeresAliadasCasa();
            const esFamiliaOPareja = stats.vinculo === "familia" || stats.vinculo === "pareja";
            let despertar = "";

            if (stats.llego_de_dia) {
                const llegada = hayAliados
                    ? `Apenas alcanzaron a dejar las mochilas junto al sofá de la sala y bajar un cambio después de toda la madrugada encerrados en la Axion`
                    : `Apenas alcanzaste a tirar tu mochila junto al sofá de la sala y soltar el aire acumulado de toda la madrugada ${p("encerrado", "encerrada")} en la Axion`;
                const miliNota = stats.aliados.milagros
                    ? ` <b>Milagros</b> ni siquiera se sacó las zapatillas; está sentada en la punta del sofá con la mochila sobre las rodillas, mirando fijo hacia la ventana del oeste.`
                    : "";
                despertar = `Todavía tenés el temblor del volante de la F-100 en las muñecas. ${llegada}, cuando el sol crudo del viernes ya empieza a calentar el machimbre.${miliNota}`;
            } else if (esFamiliaOPareja && hayAliados) {
                const notaHijo = stats.vinculo === "familia"
                    ? ` después de pasar media hora acompañando a <b>${stats.nom_hijo}</b> en su cama de una plaza hasta que el agotamiento pudo más que el miedo`
                    : "";
                const origenColchon = stats.vinculo === "familia"
                    ? `de la pieza de <b>${stats.nom_hijo}</b>`
                    : `de la segunda habitación`;
                const nocheAliados = variosAliados
                    ? `pasaron la madrugada ${soloMujeres ? "vestidas" : "vestidos"}`
                    : `pasó la madrugada ${soloMujeres ? "vestida" : "vestido"}`;
                const miliNota = stats.aliados.milagros
                    ? ` Cuando salís al comedor, <b>Milagros</b> ya está despierta en la punta del sofá con la mochila puesta y los ojos rojos de no haber pegado un ojo, clavada mirando el camino de tierra hacia Itaembé Miní.`
                    : "";
                despertar = `Dormiste mal y cortado en la habitación matrimonial junto a <b>${stats.nom_pareja}</b>${notaHijo}. En la sala, sobre el sofá y el colchón de dos plazas de visitas que sacaron ${origenColchon}, ${listarAliados(false, false)} ${nocheAliados}, sobresaltándose con cada ruido lejano.${miliNota}`;
            } else if (esFamiliaOPareja && !hayAliados) {
                const notaHijo = stats.vinculo === "familia"
                    ? `, levantándote dos veces en la madrugada a mirar por la puerta entreabierta la cama de una plaza de <b>${stats.nom_hijo}</b>`
                    : "";
                despertar = `Dormiste a saltos en la habitación matrimonial junto a <b>${stats.nom_pareja}</b>, con el oído pegado a cada crujido de la madera${notaHijo}.`;
            } else if (!esFamiliaOPareja && hayAliados) {
                const miliNota = stats.aliados.milagros
                    ? ` Al despuntar la luz, <b>Milagros</b> sale de la pieza con la mochila ya colgada al hombro, mirando por la rendija de la persiana hacia el oeste sin probar bocado.`
                    : "";
                const piezasTexto = variosAliados
                    ? `Les dejaste las dos habitaciones a los gurises para que pudieran bajar un cambio`
                    : `Le dejaste una de las habitaciones a ${listarAliados(false, false)} para que pudiera bajar un cambio`;
                despertar = `${piezasTexto} y vos te quedaste en el sofá de la sala, ${p("vestido", "vestida")} y con tu arma al alcance de la mano, cabeceando entre ruidos del barrio.${miliNota}`;
            } else {
                despertar = `Aunque tenías la habitación matrimonial a dos metros, por puro reflejo dormiste ${p("vestido", "vestida")} en el sofá de la sala, ${p("pegado", "pegada")} a la puerta y a la ventana, despertándote cada veinte minutos con el pulso acelerado.`;
            }

            let escenaCocina = "";
            if (esFamiliaOPareja) {
                const bloqueHijo = stats.vinculo === "familia"
                    ? ` En la mesa, <b>${stats.nom_hijo}</b> —apenas siete años— se tapa los oídos con las palmas y se balancea despacito mirando su taza vacía; el silencio sin tele, sin ventilador y con la rutina partida ${hijoTexto("lo", "la")} tiene al borde de desbordarse.`
                    : "";
                escenaCocina += `<br><br><b>${stats.nom_pareja}</b> se acerca a tu lado en la cocina, pasándose la mano por la cara cansada. —<b>${nombreProta()}</b>, cerrá eso o vamos a tirar oro por la pileta —te avisa en voz baja.${bloqueHijo}`;
            }
            if (hayAliados) {
                const acercamiento = variosAliados
                    ? `Desde la sala se van acercando ${listarAliados(false, false)}, moviéndose con esa incomodidad tiesa de los desconocidos metidos de golpe bajo el mismo techo, ${soloMujeres ? "todas igual de asustadas" : "todos igual de asustados"} y sin saber bien qué lugar ocupar.`
                    : `Desde la sala se acerca ${listarAliados(false, false)}, moviéndose con esa incomodidad tiesa de quien cayó de golpe bajo techo ajeno, igual de ${soloMujeres ? "asustada" : "asustado"} y sin saber bien qué lugar ocupar.`;
                escenaCocina += `<br><br>${acercamiento}`;
            }

            return `<b>Viernes, 07:45 hs. Barrio Aeroclub, Posadas.</b><br><br>
            ${despertar}<br><br>
            En la cocina te golpea lo que <b>dejó de sonar</b>: el motor de la heladera murió durante la madrugada y un hilito de agua tibia empieza a correr por debajo de la puerta del freezer.<br><br>
            Abrís la canilla de la bacha y el chorro cae con buena presión desde el <b>tanque elevado</b>. Enseguida te cae la ficha que te enfría el estómago: cuando se cortó la luz en toda la ciudad, las bombas de la red de la calle murieron con ella. <b>Lo único que ${sCasa("tenés", "tienen")} en toda la casa es lo que alcanzó a juntarse allá arriba en el tanque.</b>${escenaCocina}<br><br>
            Tenés la mano todavía sobre la canilla abierta mientras el agua corre hacia el desagüe.`;
        },
        opciones: () => [
            {
                texto: "Llenar todos los envases y cortar el tanque",
                destino: "cap2_radio_convivencia",
                accion: () => {
                    aplicarUnaVez("cap2_decision_agua", () => {
                        stats.agua_racionada = true;
                        stats.estrategia += 5;
                        stats.suministros += 5;
                        stats.prudente += 1;
                    });
                }
            },
            {
                texto: "Calentar mates y dejar la llave abierta",
                destino: "cap2_radio_convivencia",
                accion: () => {
                    aplicarUnaVez("cap2_decision_agua", () => {
                        stats.agua_racionada = false;
                        stats.moral += 5;
                    });
                }
            }
        ]
    },

    cap2_radio_convivencia: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const aguaTexto = stats.agua_racionada
                ? `En cinco minutos ${sCasa("llenás", "llenan")} cuanto bidón, botella, olla y termo ${sCasa("encontrás", "encuentran")} en las alacenas, ordenándolos contra la pared de la cocina. Recién cuando el último envase rebalsa, entreabrís la puerta lateral vigilando la zanja de enfrente, salís dos pasos y girás con fuerza la <b>llave de paso del tanque</b> antes de volver a trabar el pasador. Esa reserva no se toca sin orden.`
                : `${sCasa("Llenás", "Llenan")} la pava para calentar agua con la garrafa y ${sCasa("te mojás", "se mojan")} la cara antes de cerrar bien las canillas. ${sCasa("La llave queda abierta si te descuidás", "El agua sigue corriendo si alguien se descuida")}, pero el primer mate baja apenas el temblor de las manos.`;

            const cuandoRadio = stats.llego_de_dia ? "en el camino" : "anoche";
            const radioTexto = stats.radio
                ? `Apoyás sobre la mesa la radio policial que rescataste ${cuandoRadio}. Entre ráfagas de estática blanca se alcanza a colar un último parte quebrado antes de que la frecuencia muera para siempre:
                <div class="widget-radio">📻 VHF POLICIAL — «...cayeron el microcentro, Villa Cabello y Garupá... puente internacional cerrado desde Paraguay... sin respuesta de Oberá ni Eldorado... repliegue a...»<br><span style="color:#ff4444;">✕ SEÑAL PERDIDA</span></div>
                Después, nada. Silencio muerto.`
                : `Prendés la vieja radio portátil a pilas de la mesada y movés el dial despacio. De diez emisoras de Posadas, nueve son estática pura. En una AM de Corrientes que entra y sale con ruido metálico, un locutor con la voz rota alcanza a decir que Misiones está incomunicada desde la madrugada, que cerraron el puente con Encarnación y que los grandes centros urbanos cayeron en menos de doce horas.
                <div class="widget-radio">📻 AM CORRIENTES — 950 kHz ...estática...<br><span style="color:#ff4444;">✕ SEÑAL PERDIDA</span></div>
                Un chasquido corta también esa señal.`;

            return `${aguaTexto}<br><br>${radioTexto}`;
        },
        opciones: [{ texto: "Apagar la radio...", destino: "cap2_radio_tension" }]
    },

    cap2_radio_tension: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const hayAliados = hayAliadosCap2();
            const promesaMili = stats.llego_de_dia
                ? `hace un rato en Quaranta me prometió que apenas nos organizáramos cortábamos`
                : `anoche me prometió que hoy temprano cortábamos`;

            if (stats.vinculo === "familia" && hayAliados) {
                const detonante = stats.aliados.milagros
                    ? `Apenas muere la radio, <b>Milagros</b> se para de golpe arrastrando la silla contra el piso. Tiene la voz quebrada al límite del llanto:<br>—¿Escucharon eso?! ¡Cayó todo el sur! Profe, ${promesaMili} por los caminos de tierra hasta Itaembé Miní, ¡mi mamá y mis hermanos están solos allá!`
                    : `Apenas muere la radio, ${stats.aliados.enzo ? "<b>Enzo</b>" : "<b>Sofía</b>"} se levanta ${stats.aliados.enzo ? "nervioso" : "nerviosa"} golpeando sin querer el borde de la mesa y levantando la voz:<br>—¡No puede ser que se haya cortado todo así, alguien tiene que tener señal en algún lado!`;

                const frenoPareja = stats.pareja_gen === "f"
                    ? `—¡Basta! ¡Bajen la voz ya mismo! —les corta en seco, agachándose rápido junto a <b>${stats.nom_hijo}</b> para ${hijoTexto("abrazarlo", "abrazarla")} despacio y hablarle bajito—. Tiene autismo. Los gritos y tanta gente extraña moviéndose de golpe ${hijoTexto("lo", "la")} desbordan. Yo entiendo que estén asustados, pero esta es mi casa y acá adentro se habla despacio. ¿Quedó claro?`
                    : `—Ey, ey... frenen todos un segundo —corta en seco con la mandíbula tensa, apoyándole una mano firme en el hombro a <b>${stats.nom_hijo}</b> mientras le habla bajito al oído para ${hijoTexto("bajarlo", "bajarla")}—. Tiene autismo. Si empiezan a los gritos o a correr acá adentro ${hijoTexto("lo", "la")} van a desbordar, y hoy no podemos perder el control. Bajen un cambio todos.`;

                const reacciones = [];
                if (stats.aliados.sofia) reacciones.push(`<b>Sofía</b> asiente rápido pidiendo perdón en un susurro`);
                if (stats.aliados.enzo) reacciones.push(`<b>Enzo</b> baja la cabeza incómodo`);
                if (stats.aliados.milagros) reacciones.push(`<b>Milagros</b> se tapa la boca con una mano, temblando, y susurra un perdón ahogado, pero no se vuelve a sentar`);

                return `${detonante}<br><br>
                El ruido seco y el grito hacen estallar la tensión en el comedor. <b>${stats.nom_hijo}</b> suelta un gemido agudo, se aprieta fuerte las orejas contra la cabeza y golpea dos veces la mesa con los puños cerrados, mirando a los desconocidos con pánico.<br><br>
                Al instante, <b>${stats.nom_pareja}</b> se interpone firme entre la mesa y tus alumnos, con los ojos clavados en ellos.<br>
                ${frenoPareja}<br><br>
                El silencio cae como un ladrillo. ${reacciones.join("; ")}. <b>${stats.nom_pareja}</b> gira despacio la vista hacia vos: —<b>${nombreProta()}</b>, ordená esto ahora porque no sabemos ni contra qué estamos encerrados.`;
            }

            if (stats.vinculo === "familia" && !hayAliados) {
                return `Cuando la radio se apaga, el silencio de la casa se vuelve asfixiante. <b>${stats.nom_hijo}</b> empieza a balancearse cada vez más rápido contra la silla, ${hijoTexto("inquieto", "inquieta")} por la falta de luz y por los aullidos que se escucharon anoche, tarareando fuerte para tapar la quietud rara del barrio.<br><br>
                <b>${stats.nom_pareja}</b> se sienta a su lado para ${hijoTexto("acompañarlo", "acompañarla")} y te mira con una angustia serena pero filosa.<br>
                —<b>${nombreProta()}</b>, pensá en frío —te dice en voz baja para no ${hijoTexto("alterarlo", "alterarla")} más—. Con el autismo de <b>${stats.nom_hijo}</b>, si tenemos que quedarnos en silencio absoluto o salir corriendo en medio de un quilombo, no le podés pedir que se quede ${hijoTexto("quieto y mudo", "quieta y muda")} como un soldado. Esta casa es de madera, no tenemos luz y el tanque no dura para siempre. Y desde el martes a la siesta vos sabés algo que todavía no terminaste de contarme.`;
            }

            if (stats.vinculo === "pareja" && hayAliados) {
                const promesaPareja = stats.llego_de_dia
                    ? `hace un rato me prometió que apenas nos organizáramos íbamos a Itaembé Miní`
                    : `anoche me prometió que hoy temprano íbamos a Itaembé Miní`;
                const miliPaso = stats.aliados.milagros
                    ? `Apenas se apaga la radio, <b>Milagros</b> da un paso hacia la puerta apretando su mochila. —Profe, dijeron que cayó todo el sur... usted ${promesaPareja}. No me puedo quedar sentada acá.<br><br>`
                    : "";
                const vocero = stats.aliados.enzo ? "<b>Enzo</b>" : "<b>Sofía</b>";
                return `${miliPaso}<b>${stats.nom_pareja}</b> se apoya contra la mesada con los brazos cruzados, midiendo en silencio a ${listarAliados(false, false)} antes de clavarte la mirada a vos.<br>
                —<b>${nombreProta()}</b>, todo bien con que los hayas sacado del Montoya —te dice directo, sin gritar pero sin vueltas—. Pero acá casi ni nos conocemos, tenemos una casa de madera abierta por los cuatro costados y la radio acaba de decir que Posadas se hizo pelota. Antes de que nadie abra esa puerta, decinos qué carajo es lo que hay afuera y cómo nos vamos a manejar.<br><br>
                ${vocero} traga saliva y responde con franqueza seca: —Nadie quería meterse de prepo en tu casa. Pero afuera nos comen vivos. No nos queda otra que aguantarnos juntos.`;
            }

            if (stats.vinculo === "pareja" && !hayAliados) {
                return `Apagás la radio. <b>${stats.nom_pareja}</b> apoya las palmas sobre la mesa y te mira fijo.<br>
                —Más de la mitad de la ciudad desapareció en una noche, <b>${nombreProta()}</b> —te dice con la voz tirante—. No me vengas con el comunicado del gobierno. Desde el martes a la siesta que estás ${p("distinto", "distinta")}. ¿Esto tiene que ver con ese vivo que viste en el celular?`;
            }

            if (stats.vinculo === "soltero" && hayAliados) {
                const promesaSoltero = stats.llego_de_dia
                    ? `Hace un rato me dijo que íbamos a Itaembé Miní...`
                    : `Anoche me dijo que hoy íbamos a Itaembé Miní...`;
                const miliPaso = stats.aliados.milagros
                    ? `Apenas se apaga la radio, <b>Milagros</b> se levanta tensa apretando las correas de su mochila. —Profe, usted escuchó igual que yo: cayó todo el sur. ${promesaSoltero}<br><br>`
                    : "";
                const vocero = stats.aliados.enzo ? "<b>Enzo</b>" : "<b>Sofía</b>";
                const gestoMili = stats.aliados.milagros ? ` la frena despacio del brazo y` : "";
                const todasMujeres = stats.prota === "f" && !stats.aliados.enzo;
                return `${miliPaso}${vocero}${gestoMili} te mira con franqueza seca: —Profe, sin ofender, apenas nos conocemos de cursar y estamos ${todasMujeres ? "todas igual de cagadas" : "todos igual de cagados"} en las patas. Antes de salir a la calle a ciegas, decinos la posta: ¿qué mierda son esos bichos?`;
            }

            return `Apagás la radio. Posadas, Oberá y Eldorado callaron en menos de doce horas; del resto del país y del mundo no llega una sola señal. Nadie sabe cuántos quedaron vivos ni hasta dónde llegó esto. Estás ${p("solo", "sola")} frente a la mesa: si no ordenás ahora mismo lo que viste desde el martes, la próxima puerta que abras te va a matar.`;
        },
        opciones: () => {
            if (estaSoloCasa()) {
                return [{
                    texto: "Sacar tu cuaderno y bajar todo al papel",
                    destino: "cap2_cuaderno_bocetos"
                }];
            }

            const botones = [];
            if (stats.aliados.milagros) {
                botones.push({
                    texto: "Calmar el clima y pedir diez minutos en la mesa",
                    destino: "cap2_cuaderno_bocetos",
                    accion: () => {
                        aplicarUnaVez("cap2_tono_mesa", () => {
                            stats.moral += 5;
                            stats.prudente += 1;
                        });
                    }
                });
            } else {
                botones.push({
                    texto: "Bajar la tensión y sacar el cuaderno a la mesa",
                    destino: "cap2_cuaderno_bocetos",
                    accion: () => {
                        aplicarUnaVez("cap2_tono_mesa", () => {
                            stats.moral += 5;
                            stats.prudente += 1;
                        });
                    }
                });
            }

            botones.push({
                texto: "Cortar la incomodidad con autoridad seca",
                destino: "cap2_cuaderno_bocetos",
                accion: () => {
                    aplicarUnaVez("cap2_tono_mesa", () => {
                        stats.estrategia += 5;
                        stats.combate += 5;
                    });
                }
            });

            return botones;
        }
    },

    cap2_cuaderno_bocetos: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            if (estaSoloCasa()) {
                return `Agarrás un cuaderno grueso de tus clases y una lapicera Bic. En la primera hoja en blanco escribís un título apretado arriba de todo: <b>REGISTRO — POSADAS</b>. No es una clase; es un cuaderno de campo para anotar lo que vayas descubriendo y no repetir errores que cuestan la vida.<br><br>
                Vas trazando las líneas en silencio, obligándote a pensar en frío. Esto no empezó anoche en el Montoya: empezó el martes a las cuatro de la tarde, en un vivo de Instagram desde una excavación ilegal en San Ignacio Miní. Cuatro activistas forzaron una cripta, sacaron un libro del siglo XVII —el <i>Códice de Loreto</i>— y rompieron una losa de piedra.<br><br>
                Con trazos rápidos y nerviosos dibujás tres siluetas sobre las líneas rayadas.<br><br>
                Lo único que podés asegurar con cien por ciento de certeza es lo que viste en esa pantalla antes de que se cortara. Del hueco salió una niebla espesa color barro seco. El pibe que encabezaba el grupo, <b>Mateo</b>, se dobló en cuatro patas con la mandíbula dislocada, pelo oscuro brotándole de la espalda y un aullido que te hizo vibrar el teléfono. Otro, <b>Gael</b>, se encogió hasta la mitad con un silbido helado y un sombrero de paja podrido tejéndose desde el cráneo. La tercera, <b>Mía</b>, se estiró de forma imposible, altísima, sin rostro debajo de un velo de pelo negro mojado.`;
            }

            return `Agarrás un cuaderno grueso de tus clases y una lapicera Bic. En la primera hoja en blanco escribís un título apretado arriba de todo: <b>REGISTRO — POSADAS</b>. No es una clase; es un cuaderno de campo para anotar lo que vayan descubriendo y no repetir errores que cuestan la vida.<br><br>
            —Esto no empezó anoche en el Montoya —arrancás despacio—. Empezó el martes a las cuatro de la tarde, en un vivo de Instagram desde una excavación ilegal en San Ignacio Miní. Cuatro activistas forzaron una cripta, sacaron un libro del siglo XVII —el <i>Códice de Loreto</i>— y rompieron una losa de piedra.<br><br>
            Con trazos rápidos y nerviosos dibujás tres siluetas sobre las líneas rayadas y girás el cuaderno hacia el centro de la mesa.<br><br>
            —Lo único que puedo asegurar con cien por ciento de certeza es lo que vi en esa pantalla antes de que se cortara. Del hueco salió una niebla espesa color barro seco. El pibe que encabezaba el grupo, <b>Mateo</b>, se dobló en cuatro patas con la mandíbula dislocada, pelo oscuro brotándole de la espalda y un aullido que me hizo vibrar el teléfono. Otro, <b>Gael</b>, se encogió hasta la mitad con un silbido helado y un sombrero de paja podrido tejéndose desde el cráneo. La tercera, <b>Mía</b>, se estiró de forma imposible, altísima, sin rostro debajo de un velo de pelo negro mojado.`;
        },
        opciones: [{ texto: "Apoyar la lapicera en el espacio vacío...", destino: "cap2_cuaderno_yara" }]
    },

    cap2_cuaderno_yara: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            if (estaSoloCasa()) {
                return `Apoyás la punta de la lapicera en un espacio vacío al costado de los tres garabatos y hacés una marca de pregunta.<br><br>
                Quedaba una cuarta, <b>Yara</b>, la que sostenía la cámara. Ella soltó el celular al barro justo antes de que se cortara el vivo. No llegaste a ver en qué se transformó... pero el golpe seco del teléfono cayendo al piso te hace pensar que ella también se desplomó contra la tierra, pegada a esa cripta abierta.<br><br>
                El cuaderno queda abierto frente a vos en la cocina muda. Podés ordenar primero el origen histórico del libro —<b>1616, 1641 y qué significa de verdad la <i>Yvy Marãey</i></b>— o pasar directo a cruzar lo que viste físicamente anoche en la calle con las leyendas.`;
            }

            const reacciones = [];
            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                reacciones.push(`<b>${stats.nom_pareja}</b> se queda mirando los tres bocetos en silencio. Le cuesta tragar la escena, pero los alaridos que rodearon el barrio anoche todavía están demasiado cerca para burlarse. —<b>${nombreProta()}</b>... ¿estás ${p("seguro", "segura")} de que no fue un montaje que coincidió con otra cosa? —pregunta, aunque en su propia voz se nota que ya no se cree esa salida fácil.`);
            }
            if (stats.aliados.enzo) {
                reacciones.push(`<b>Enzo</b> se pasa la mano por la boca mirando la hoja rayada. —No fue un montaje —murmura despacio—. En la colonia, allá en el interior, los viejos no hacen chistes con esas tres formas. Eso primero es un <b>Lobizón</b>, el petiso del sombrero es el <b>Pombero</b> y la mujer alta sin cara es la <b>Mala Visión</b>.`);
            }
            if (stats.aliados.milagros) {
                reacciones.push(`<b>Milagros</b> mira los dibujos con los ojos abiertos de par en par, apretándose los brazos contra el pecho. —Profe... ¿y qué tiene que ver un libro viejo de San Ignacio con que hayan caído Posadas y el sur? ¿Por qué están atacando a todo el mundo?`);
            } else if (stats.aliados.sofia) {
                reacciones.push(`<b>Sofía</b> señala la esquina de la hoja donde anotaste el nombre del libro. —Profe... ¿qué decía exactamente ese códice antes de que rompieran la losa?`);
            }

            const bloqueReacciones = reacciones.length ? `<br><br>${reacciones.join("<br><br>")}` : "";

            return `Apoyás la punta de la lapicera en un espacio vacío al costado de los tres garabatos y hacés una marca de pregunta.<br><br>
            —Y había una cuarta, <b>Yara</b>, la que sostenía la cámara. Ella soltó el celular al barro justo antes de que se cortara el vivo. No llegué a ver en qué se transformó... pero el golpe seco del teléfono cayendo al piso me hizo pensar que ella también se desplomó contra la tierra, pegada a esa cripta abierta.${bloqueReacciones}<br><br>
            El cuaderno queda abierto frente a vos. Podés arrancar explicando el origen histórico del libro —<b>1616, 1641 y qué significa de verdad la <i>Yvy Marãey</i></b>— o ir primero a lo que vieron físicamente anoche en la calle y cruzarlo con las leyendas.`;
        },
        opciones: () => [
            {
                texto: "Empezar por la raíz: 1616, 1641 y la Yvy Marãey",
                destino: "cap2_historia_yvy_maraey",
                accion: () => {
                    aplicarUnaVez("cap2_raiz_bonus", () => { stats.estrategia += 5; });
                }
            },
            {
                texto: "Ir a lo práctico: bestiario y los infectados",
                destino: "cap2_bestiario_y_rabia"
            }
        ]
    }
});

// ============================================================================
// BLOQUE 1B: YVY MARÃEY, EL BESTIARIO Y LA ANATOMÍA DE LA RABIA
// ============================================================================
Object.assign(escenas, {
    cap2_historia_yvy_maraey: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            stats.cap2_visto_historia = true;
            aplicarUnaVez("cap2_raiz_bonus", () => {
                stats.estrategia += 5;
            });
        },
        texto: () => {
            const solo = estaSoloCasa();
            const ap = apellidoProta();
            let bloqueLinaje = "";

            if (solo) {
                if (stats.linaje !== "Escéptico") {
                    let cierreLinaje = "";
                    if (stats.linaje === "Miliciano") {
                        cierreLinaje = `Pero el hechizo se pudrió y abrió una puerta que no pudo cerrar. En esa página manchada aparecía alguien con tu mismo apellido: el <b>Capitán ${ap}</b>, que se rebanó su propia mano izquierda para regar las piedras con sangre bautizada y encadenar a esas bestias a su linaje.`;
                    } else if (stats.linaje === "Fe") {
                        cierreLinaje = `Pero el hechizo corrompió la selva y abrió una brecha en la oscuridad. En esa página manchada aparecía alguien con tu mismo apellido: el <b>Padre ${ap}</b>, que apretó las espinas de su rosario hasta sangrar sobre el altar rezando en latín para sellar la grieta.`;
                    } else if (stats.linaje === "Renegado") {
                        cierreLinaje = `Pero el hechizo se descontroló. En esa página manchada aparecía alguien con tu mismo apellido: <b>Araí ${ap}</b>, la propia hija conversa del chamán, que se cortó las venas con el cuchillo de obsidiana de su padre para pudrir el rito desde adentro.`;
                    } else {
                        cierreLinaje = `Pero el hechizo se fue al carajo, y lo más absurdo es quién lo cerró: un contrabandista con tu mismo apellido, el <b>Mercader ${ap}</b>, que ligó un balazo perdido de mosquete y manchó la piedra con su sangre por puro accidente.`;
                    }

                    bloqueLinaje = `El jesuita que escribió el pergamino hablaba de un chamán al que llamó <b>«el hereje Ñamandú»</b>. Al principio no te cerraba que un guaraní usara el nombre sagrado del Creador, hasta que recordaste <b>1616</b>: cuando arrancaban las primeras reducciones, hubo un líder chamánico que resistió el bautismo hasta el último día, el viejo <b>Karaí Paytara</b>. Veinticinco años después, en plena matanza de Mbororé, su hijo —<b>Karaí Paytara Mirĩ</b>, <i>Paytara chico</i>— vio a su propia gente desangrarse peleando con cristianos contra otros cristianos. Se convenció de que el agua del bautismo los había atado a un dios ajeno. Creyó que con un rito de sangre sobre tres altares podía <b>desbautizar a los guaraníes y darles una nueva vida</b>; por eso usurpó el nombre de Ñamandú.<br><br>
                    ${cierreLinaje}`;
                } else {
                    bloqueLinaje = `Cerraste el video antes de leer el final de esa hoja. Nombraba 1641, el año de Mbororé, y a un tal «hereje Ñamandú», seguramente <b>Karaí Paytara Mirĩ</b> —el hijo del viejo chamán Paytara de 1616—, queriendo desbautizar a su gente en medio de la guerra colonial. Pero los curas del siglo XVII le decían «demonio» a cualquier peste que no sabían explicar. Seguís sin comprar cuentos de brujería: para vos abrieron una cripta sellada y soltaron una peste real... aunque el odio que había detrás de ese manuscrito te deja ${p("helado", "helada")} igual.`;
                }

                return `Apoyás la lapicera en el margen izquierdo del cuaderno y escribís dos fechas una debajo de la otra: <b>1616</b> y <b>1641</b>. Ordenar el pasado te devuelve el eje; por unos minutos dejás de ser ${p("un sobreviviente acorralado", "una sobreviviente acorralada")} y volvés a ser ${p("el docente", "la docente")} que busca entender por qué el mundo se parte.<br><br>
                Antes de pensar qué son esos bichos, anotás en limpio qué significa <b>Yvy Marãey</b>. Para los guaraníes antiguos, la <i>Tierra Sin Mal</i> no era un cuento lindo ni el cielo después de la muerte. Era un lugar real al que se caminaba en vida, hacia el este, huyendo de la corrupción, del hambre y de la violencia. Una tierra limpia, guiada por <b>Ñamandú</b>, el Padre Primero, el Creador.<br><br>
                Subrayás las dos fechas en el margen. En la historia de Misiones, <b>1641</b> no es un año más: fue el año de la <b>Batalla de Mbororé</b>, cuando miles de guaraníes de las reducciones jesuíticas se mataron a tiros y flechazos contra los bandeirantes paulistas.<br><br>
                ${bloqueLinaje}`;
            }

            if (stats.linaje !== "Escéptico") {
                let cierreLinaje = "";
                if (stats.linaje === "Miliciano") {
                    cierreLinaje = `—Pero el hechizo se pudrió y abrió una puerta que no pudo cerrar. En esa página manchada aparecía alguien con mi mismo apellido: el <b>Capitán ${ap}</b>, que se rebanó su propia mano izquierda para regar las piedras con sangre bautizada y encadenar a esas bestias a su linaje.`;
                } else if (stats.linaje === "Fe") {
                    cierreLinaje = `—Pero el hechizo corrompió la selva y abrió una brecha en la oscuridad. En esa página manchada aparecía alguien con mi mismo apellido: el <b>Padre ${ap}</b>, que apretó las espinas de su rosario hasta sangrar sobre el altar rezando en latín para sellar la grieta.`;
                } else if (stats.linaje === "Renegado") {
                    cierreLinaje = `—Pero el hechizo se descontroló. En esa página manchada aparecía alguien con mi mismo apellido: <b>Araí ${ap}</b>, la propia hija conversa del chamán, que se cortó las venas con el cuchillo de obsidiana de su padre para pudrir el rito desde adentro.`;
                } else {
                    cierreLinaje = `—Pero el hechizo se fue al carajo, y lo más absurdo es quién lo cerró: un contrabandista con mi mismo apellido, el <b>Mercader ${ap}</b>, que ligó un balazo perdido de mosquete y manchó la piedra con su sangre por puro accidente.`;
                }

                bloqueLinaje = `—El jesuita que escribió el pergamino hablaba de un chamán al que llamó <b>«el hereje Ñamandú»</b>. Al principio no me cerraba que un guaraní usara el nombre sagrado del Creador, hasta que me acordé de <b>1616</b>: cuando arrancaban las primeras reducciones, hubo un líder chamánico que resistió el bautismo hasta el último día, el viejo <b>Karaí Paytara</b>. Veinticinco años después, en plena matanza de Mbororé, su hijo —<b>Karaí Paytara Mirĩ</b>, <i>Paytara chico</i>— vio a su propia gente desangrarse peleando con cristianos contra otros cristianos. Se convenció de que el agua del bautismo los había atado a un dios ajeno. Creyó que con un rito de sangre sobre tres altares podía <b>desbautizar a los guaraníes y darles una nueva vida</b>; por eso usurpó el nombre de Ñamandú.<br><br>
                ${cierreLinaje}`;
            } else {
                bloqueLinaje = `—Cerré el video antes de leer el final de esa hoja —admitís—. Nombraba 1641, el año de Mbororé, y a un tal «hereje Ñamandú», seguramente <b>Karaí Paytara Mirĩ</b> —el hijo del viejo chamán Paytara de 1616—, queriendo desbautizar a su gente en medio de la guerra colonial. Pero los curas del siglo XVII le decían «demonio» a cualquier peste que no sabían explicar. Yo sigo sin comprar cuentos de brujería: para mí abrieron una cripta sellada y soltaron una peste real... aunque el odio que había detrás de ese manuscrito te deja ${p("helado", "helada")} igual.`;
            }

            return `Apoyás la lapicera en el margen izquierdo del cuaderno y escribís dos fechas una debajo de la otra: <b>1616</b> y <b>1641</b>. Cuando hablás de historia, la voz te sale más firme; por unos minutos dejás de ser ${p("un sobreviviente acorralado", "una sobreviviente acorralada")} y volvés a ser ${p("el docente", "la docente")} que busca entender por qué el mundo se parte.<br><br>
            —Antes de pensar qué son esos bichos, hay que entender qué significa <b>Yvy Marãey</b> —decís en voz baja—. Para los guaraníes antiguos, la <i>Tierra Sin Mal</i> no era un cuento lindo ni el cielo después de la muerte. Era un lugar real al que se caminaba en vida, hacia el este, huyendo de la corrupción, del hambre y de la violencia. Una tierra limpia, guiada por <b>Ñamandú</b>, el Padre Primero, el Creador.<br><br>
            Señalás las dos fechas en el margen.<br>
            —Ahora fijate en el año del códice: <b>1641</b>. En la historia de Misiones ese año no es uno más: fue el año de la <b>Batalla de Mbororé</b>, cuando miles de guaraníes de las reducciones jesuíticas se mataron a tiros y flechazos contra los bandeirantes paulistas.<br><br>
            ${bloqueLinaje}`;
        },
        opciones: [{ texto: "Mirar por la ventana hacia el barrio...", destino: "cap2_historia_conclusion" }]
    },

    cap2_historia_conclusion: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            if (estaSoloCasa()) {
                return `Mirás por la ventana hacia el barrio Aeroclub: cuadras de asfalto roto, cables cortados y el monte verde apretando desde el fondo, esperando para taparlo todo de nuevo. Y la conclusión te golpea con una calma amarga.<br><br>
                Para lo que despertaron ahí abajo, <b>el mal somos nosotros</b>. No importa si alguien se cree buena persona o si va a misa los domingos: llegamos acá, volteamos el monte, secamos los arroyos, corrimos a los animales y llenamos la tierra colorada de cemento y basura. Y encima, cuando no estamos destruyendo la selva, nos matamos entre nosotros... exactamente igual que en 1641, cuando arrastramos a los guaraníes —los que cuidaban este monte— a nuestras propias guerras y matanzas. Si Paytara chico invocó la <i>Tierra Sin Mal</i> para borrar al que trajo el mal a esta tierra, la maldición no hace diferencias: <b>para que la selva vuelva a quedar limpia, tiene que desaparecer la especie humana entera</b>.<br><br>
                El silencio de tu cocina pesa como plomo en el aire.`;
            }

            const preguntaPareja = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `<b>${stats.nom_pareja}</b> apoya el codo sobre la mesa, mirándote fijo. —Esperá, <b>${nombreProta()}</b>. Si ese chamán quería limpiar la <i>Tierra Sin Mal</i>... ¿por qué están matando a todo el mundo por igual? Acá hay gente común, gurises, familias que no le hicieron nada a nadie.<br><br>`
                : "";

            let cierreCocina = `Un silencio espeso cae sobre la cocina.`;
            if (stats.vinculo === "familia") {
                cierreCocina += ` En su silla, <b>${stats.nom_hijo}</b> deja de golpear el lápiz un segundo y mira los trazos negros del cuaderno antes de volver a taparse una oreja.`;
            }
            if (stats.aliados.milagros) {
                cierreCocina += ` <b>Milagros</b> aprieta las manos temblorosas sobre su mochila, con los ojos húmedos: —Pero mi mamá no tuvo la culpa de nada, profe...`;
            }

            return `${preguntaPareja}Mirás por la ventana hacia el barrio Aeroclub: cuadras de asfalto roto, cables cortados y el monte verde apretando desde el fondo, esperando para taparlo todo de nuevo.<br><br>
            —Porque para lo que despertaron ahí abajo, <b>el mal somos nosotros</b> —respondés con una calma amarga—. No importa si te creés buena persona o si vas a misa los domingos. Pensalo un segundo: llegamos acá, volteamos el monte, secamos los arroyos, corrimos a los animales y llenamos la tierra colorada de cemento y basura. Y encima, cuando no estamos destruyendo la selva, nos matamos entre nosotros... exactamente igual que en 1641, cuando arrastramos a los guaraníes —los que cuidaban este monte— a nuestras propias guerras y matanzas. Si Paytara chico invocó la <i>Tierra Sin Mal</i> para borrar al que trajo el mal a esta tierra, la maldición no hace diferencias: <b>para que la selva vuelva a quedar limpia, tiene que desaparecer la especie humana entera</b>.<br><br>
            ${cierreCocina}<br><br>
            La idea pesa como plomo en el aire.`;
        },
        opciones: () => {
            const destinoSig = () => !stats.cap2_visto_bestiario ? "cap2_bestiario_y_rabia" : "cap2_cierre_mesa";
            return [
                {
                    texto: "Asumir ese peso: vamos a defender nuestra vida igual",
                    destino: destinoSig,
                    accion: () => {
                        aplicarUnaVez("cap2_postura_historia", () => {
                            stats.moral += 5;
                            stats.estrategia += 5;
                        });
                    }
                },
                {
                    texto: "Cortar con la culpa: nadie decide quién vive hoy",
                    destino: destinoSig,
                    accion: () => {
                        aplicarUnaVez("cap2_postura_historia", () => {
                            stats.combate += 5;
                            stats.temerario += 1;
                        });
                    }
                }
            ];
        }
    },

    cap2_bestiario_y_rabia: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            stats.cuaderno_entradas.lobizon = true;
            stats.cuaderno_entradas.pombero = true;
        },
        texto: () => {
            if (estaSoloCasa()) {
                return `Volvés a la hoja de los tres bocetos y trazás una línea limpia debajo para armar un registro serio.<br><br>
                Al principio, apenas viste la palabra <i>Lobizón</i> en el códice, pensaste en la leyenda clásica de los siete hijos malditos de Tau y Keraná. Pero mirando bien lo que apareció en el vivo, <b>no encajan todos ahí</b>: el Pombero y la Mala Visión no son hijos de Tau, vienen de otro tronco del folclore de acá. Lo que se soltó no es una sola familia de monstruos: es una mezcla oscura de leyendas antiguas del monte tirando juntas contra nosotros.<br><br>
                Pasás la lapicera por las <b>únicas cuatro entradas</b> que tienen sentido escribir hoy en el cuaderno, dejando hojas en blanco atrás para ir completando si te cruzás con algo más:<br><br>
                • <b>1. El Lobizón — Mateo (Confirmado):</b> El más fuerte de todos, el que parece comandar al resto. En las leyendas de acá no es un hombre lobo de película: es el señor de los cementerios y la carroña, con su fuerza al máximo los <b>martes y los viernes</b> —<i>justo como el martes del vivo y hoy que es viernes</i>—. Dicen que antes de verlo te golpea un olor podrido a tumba abierta, que los perros lloran bajito y se esconden, y que las balas comunes apenas lo frenan: solo lo quema el fuego o el hierro marcado.<br><br>
                • <b>2. El Pombero — Gael (Confirmado):</b> El dueño de la noche. Petiso, retacón, con pelo duro hasta en las palmas de las manos y las plantas de los pies: <b>camina sin hacer un solo ruido</b>. Te puede probar el picaporte sin que lo escuches pisar el ripio, y según las leyendas jamás hay que contestar un silbido nocturno porque también imita voces conocidas.`;
            }

            const enzoIntro = stats.aliados.enzo
                ? `<br><br><b>Enzo</b> se inclina apenas sobre el cuaderno, con la cara tensa. —Entonces vamos a anotar solo lo que sabemos seguro, profe, y dejar hojas en blanco atrás para ir completando si nos cruzamos con algo más.`
                : "";

            const enzoLobizon = stats.aliados.enzo
                ? ` —Antes de verlo te golpea un olor podrido a tumba abierta —agrega Enzo en voz baja—. Y ojo con los perros del barrio: cuando anda cerca no le ladran, bajan la cola, lloran finito y se meten abajo de la cama.`
                : "";

            const enzoPombero = stats.aliados.enzo
                ? ` —Y jamás contesten si escuchan un silbido de noche —advierte Enzo—. Si suena lejos es porque ya lo tenés atrás. También sabe imitar voces conocidas para hacerte abrir.`
                : "";

            return `Volvés a la hoja de los tres bocetos y trazás una línea limpia debajo para ir armando un registro serio.<br><br>
            —Al principio, apenas vi la palabra <i>Lobizón</i> en el códice, pensé en la leyenda clásica de los siete hijos malditos de Tau y Keraná —explicás despacio—. Pero mirando bien lo que apareció en el vivo, <b>no encajan todos ahí</b>: el Pombero y la Mala Visión no son hijos de Tau, vienen de otro tronco del folclore de acá. Lo que se soltó no es una sola familia de monstruos: es una mezcla oscura de leyendas antiguas del monte tirando juntas contra nosotros.${enzoIntro}<br><br>
            Asentís. Pasás la lapicera por las <b>únicas cuatro entradas</b> que tienen sentido escribir hoy en el cuaderno:<br><br>
            • <b>1. El Lobizón — Mateo (Confirmado):</b> El más fuerte de todos, el que parece comandar al resto. En las leyendas de acá no es un hombre lobo de película: es el señor de los cementerios y la carroña, con su fuerza al máximo los <b>martes y los viernes</b> —<i>justo como el martes del vivo y hoy que es viernes</i>—.${enzoLobizon} Dicen que las balas comunes apenas lo frenan; solo lo quema el fuego o el hierro marcado.<br><br>
            • <b>2. El Pombero — Gael (Confirmado):</b> El dueño de la noche. Petiso, retacón, con pelo duro hasta en las palmas de las manos y las plantas de los pies: <b>camina sin hacer un solo ruido</b>. Te puede probar el picaporte sin que lo escuches pisar el ripio.${enzoPombero}`;
        },
        opciones: [{ texto: "Anotar las otras dos siluetas", destino: "cap2_bestiario_parte2" }]
    },

    cap2_bestiario_parte2: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            stats.cap2_visto_bestiario = true;
            stats.cuaderno_entradas.malavision = true;
            stats.cuaderno_entradas.tejujagua = true;
        },
        texto: () => {
            if (estaSoloCasa()) {
                return `• <b>3. La Mala Visión — Mía (Confirmado):</b> Espectro de caminos oscuros, neblina y pasillos cerrados. Altísima, sin rostro debajo del pelo negro. Antes de aparecer cae un frío seco que te corta el sudor y larga un lamento largo de mujer perdida; si le gritás o le respondés, se te viene encima de golpe.<br><br>
                • <b>4. ¿Tejú Jaguá? — Yara (Sospecha):</b> Anotás el nombre con un signo de pregunta bien grande al lado. No la viste cambiar, pero el teléfono se le cayó al barro justo al lado de la cripta abierta, como si ella misma se hubiera desplomado contra la tierra. En las leyendas, el <b>Tejú Jaguá</b> es un lagarto colosal de siete cabezas de perro y ojos que arrojan fuego; demasiado pesado para correr por Posadas, hecho para vivir bajo tierra cuidando cuevas y tesoros. Si Yara quedó allá abajo custodiando el Códice en San Ignacio, todavía no es tu problema de hoy.<br><br>
                Mirás las decenas de hojas rayadas en blanco que quedan atrás en el cuaderno y subrayás una última nota al pie: a diferencia de los infectados que corren ciegos, los cuatro de San Ignacio entraron conscientes ahí. Si conservan memoria, <b>piensan, hablan y dirigen al resto</b>. Y por lo rápido que cayó toda la provincia, seguro se repartieron en distintas direcciones.<br><br>
                Pero eso explica solo a cuatro monstruos. Queda la otra mitad del horror: los miles de vecinos que se volvieron locos anoche en el centro y acá en la esquina.`;
            }

            const preguntaPareja = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `<br><br><b>${stats.nom_pareja}</b> traga saliva, mirando la punta de tu lapicera. —<b>${nombreProta()}</b>... eso explica a cuatro monstruos. ¿Pero y los miles de vecinos que se volvieron locos anoche en el centro y acá en la esquina?`
                : "";

            return `• <b>3. La Mala Visión — Mía (Confirmado):</b> Espectro de caminos oscuros, neblina y pasillos cerrados. Altísima, sin rostro debajo del pelo negro. Antes de aparecer cae un frío seco que te corta el sudor y larga un lamento largo de mujer perdida; si le gritás o le respondés, se te viene encima de golpe.<br><br>
            • <b>4. ¿Tejú Jaguá? — Yara (Sospecha):</b> Anotás el nombre con un signo de pregunta bien grande al lado. —No la vi cambiar, pero el teléfono se le cayó al barro justo al lado de la cripta abierta, como si ella misma se hubiera desplomado contra la tierra. En las leyendas, el <b>Tejú Jaguá</b> es un lagarto colosal de siete cabezas de perro y ojos que arrojan fuego; demasiado pesado para correr por Posadas, hecho para vivir bajo tierra cuidando cuevas y tesoros. Si Yara quedó allá abajo custodiando el Códice en San Ignacio... todavía no es nuestro problema de hoy.<br><br>
            Mirás las decenas de hojas rayadas en blanco que quedan atrás en el cuaderno.<br><br>
            —Y una cosa más —cerrás esa página—. A diferencia de los infectados que corren ciegos, los cuatro de San Ignacio entraron conscientes ahí. Si conservan memoria, <b>piensan, hablan y dirigen al resto</b>. Y por lo rápido que cayó toda la provincia, seguro se repartieron en distintas direcciones.${preguntaPareja}`;
        },
        opciones: [{ texto: "Dar vuelta la hoja: los infectados", destino: "cap2_anatomia_rabia" }]
    },

    cap2_anatomia_rabia: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            stats.cuaderno_entradas.aoao = true;
            aplicarUnaVez("cap2_anatomia_bonus", () => {
                stats.estrategia += 5;
            });
        },
        texto: () => {
            if (estaSoloCasa()) {
                return `Dás vuelta la hoja y escribís un título nuevo: <b>LOS INFECTADOS (OBSERVACIONES DIRECTAS)</b>.<br><br>
                Repasás mentalmente las caras que te quedaron grabadas desde el Montoya hasta la entrada de tu terreno, anotando cada rasgo concreto que viste con tus propios ojos. Hay que separar dos fenómenos que están pasando a la vez:<br><br>
                • <b>Los rasgos físicos del contagio:</b> Cuando alguien recibe un rasguño, a los cinco segundos el cuerpo le revienta. Lo que viste de cerca es brutal: <b>escupen sangre oscura y bilis</b>, tienen los <b>ojos completamente inyectados en sangre</b>, las <b>venas negras e hinchadas</b> a punto de estallar en el cuello y los brazos, y hasta los <b>dientes y las uñas les sobresalen de forma antinatural</b>, desgarrando las encías y las puntas de los dedos por la presión y los espasmos. No es una posesión limpia: es una <b>rabia real hiperacelerada</b> que les está destruyendo el organismo a toda velocidad.<br><br>
                • <b>La caza en manada (¿Ao Ao?):</b> Anotás un apunte al pie con otro signo de pregunta sobre cómo actúan cuando rodean a alguien. Si te cruza uno solo, te rasguña y sigue de largo para contagiarte. Pero cuando se juntan tres o cuatro, no te dejan mutar: se te tiran encima a devorarte vivo. En el folclore de acá eso recuerda demasiado al <b>Ao Ao</b>, bestias en jauría que se llaman con un ladrido seco y que, si te encerrás arriba, <b>cavan alrededor de las raíces o los pilotes hasta tumbar todo</b> —solo la palmera <i>pindó</i> los frena—. No sabés si el Ao Ao real anda suelto por ahí todavía; lo dejás anotado con signo de pregunta hasta ver algo concreto.`;
            }

            const introSofia = stats.aliados.sofia
                ? `<b>Sofía</b> acerca su silla un poco más, bajando la voz para no alterar el clima del comedor. —Yo me fijé bien en el tipo que se transformó en el pasillo y en los de la plaza, profe. No parecían fantasmas ni demonios mágicos. Eran personas hechas mierda por dentro.`
                : `Repasás mentalmente las caras que te quedaron grabadas desde el Montoya hasta la entrada de tu terreno.`;

            return `Dás vuelta la hoja y escribís un título nuevo: <b>LOS INFECTADOS (OBSERVACIONES DIRECTAS)</b>.<br><br>
            ${introSofia}<br><br>
            —Exacto —asentís, anotando cada rasgo concreto que vieron con sus propios ojos—. Hay que separar dos fenómenos que están pasando a la vez:<br><br>
            • <b>Los rasgos físicos del contagio:</b> Cuando alguien recibe un rasguño, a los cinco segundos el cuerpo le revienta. Lo que vimos de cerca es brutal: <b>escupen sangre oscura y bilis</b>, tienen los <b>ojos completamente inyectados en sangre</b>, las <b>venas negras e hinchadas</b> a punto de estallar en el cuello y los brazos, y hasta los <b>dientes y las uñas les sobresalen de forma antinatural</b>, desgarrando las encías y las puntas de los dedos por la presión y los espasmos. No es una posesión limpia: es una <b>rabia real hiperacelerada</b> que les está destruyendo el organismo a toda velocidad.<br><br>
            • <b>La caza en manada (¿Ao Ao?):</b> —Y fíjense en cómo actúan cuando te rodean —anotás un apunte al pie con otro signo de pregunta—. Si te cruza uno solo, te rasguña y sigue de largo para contagiarte. Pero cuando se juntan tres o cuatro, no te dejan mutar: se te tiran encima a devorarte vivo. En el folclore de acá eso recuerda demasiado al <b>Ao Ao</b>, bestias en jauría que se llaman con un ladrido seco y que, si te encerrás arriba, <b>cavan alrededor de las raíces o los pilotes hasta tumbar todo</b> —solo la palmera <i>pindó</i> los frena—. No sé si el Ao Ao real anda suelto por ahí todavía... lo dejo anotado con signo de pregunta hasta que veamos algo concreto.`;
        },
        opciones: [{ texto: "Detenerte a mirar la lista de síntomas...", destino: "cap2_anatomia_hipotesis" }]
    },

    cap2_anatomia_hipotesis: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const motivoExterminio = stats.cap2_visto_historia
                ? `la lógica de la <i>Tierra Sin Mal</i>`
                : `lo que sea que despertaron en San Ignacio`;

            if (estaSoloCasa()) {
                return `Te frenás un segundo con la lapicera en el aire, mirando la lista de síntomas físicos que acabás de escribir: <i>sangre y bilis, venas reventadas, ojos sangrando, esfuerzo extremo sin parar ni tomar una gota de agua</i>.<br><br>
                De golpe te cae la ficha de lo que implica todo esto. Ningún cuerpo humano aguanta vomitando sangre y corriendo así durante semanas sin colapsar. Si ${motivoExterminio} busca vaciar la tierra de seres humanos, <b>los infectados no necesitan vivir para siempre: solo necesitan matarnos rápido antes de reventar ellos mismos</b>.<br><br>
                Subrayás la frase con cautela en el cuaderno: es apenas una hipótesis. Todavía no viste morir a ninguno solo, así que no podés apostar la vida a eso hoy. Pero si llegara a ser verdad y lograste aguantar ${p("encerrado", "encerrada")} varios días, el problema a largo plazo no van a ser los vecinos rabiosos... <b>van a ser las bestias conscientes de San Ignacio, que esas sí siguen vivas y pensando</b>.<br><br>
                Dejás la lapicera apoyada en el medio del cuaderno abierto. Quedan montones de hojas en blanco esperando lo que todavía no conocés.`;
            }

            const gestoSofia = stats.aliados.sofia
                ? ` —decís despacio mientras a Sofía se le abren los ojos al instante al agarrar la misma idea—.`
                : ` —decís despacio—.`;

            const respuestaPareja = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `<br><br><b>${stats.nom_pareja}</b> te mira conteniendo el aire. —¿Decís que si aguantamos encerrados varios días... la mayoría de los contagiados se van a morir solos?<br>`
                : `<br><br>`;

            return `Te frenás un segundo con la lapicera en el aire, mirando la lista de síntomas físicos que acabás de escribir: <i>sangre y bilis, venas reventadas, ojos sangrando, esfuerzo extremo sin parar ni tomar una gota de agua</i>.<br><br>
            —¿Se dan cuenta de lo que implica esto?${gestoSofia} Ningún cuerpo humano aguanta vomitando sangre y corriendo así durante semanas sin colapsar. Si ${motivoExterminio} busca vaciar la tierra de seres humanos, <b>los infectados no necesitan vivir para siempre: solo necesitan matarnos rápido antes de reventar ellos mismos</b>.${respuestaPareja}—Es una hipótesis —aclarás con cautela, subrayando la frase en el cuaderno—. Todavía no vimos morir a ninguno solo, así que no podemos apostar la vida a eso hoy. Pero si llegara a ser verdad, el problema a largo plazo no van a ser los vecinos rabiosos... <b>van a ser las bestias conscientes de San Ignacio, que esas sí siguen vivas y pensando</b>.<br><br>
            Dejás la lapicera apoyada en el medio del cuaderno abierto. Quedan montones de hojas en blanco esperando lo que todavía no conocen.`;
        },
        opciones: () => {
            const botones = [];
            if (!stats.cap2_visto_historia) {
                botones.push({
                    texto: "Anotar también el Códice de 1641 y la Yvy Marãey",
                    destino: "cap2_historia_yvy_maraey"
                });
            }
            botones.push({
                texto: "Dejar el cuaderno y pasar a lo urgente",
                destino: "cap2_cierre_mesa"
            });
            return botones;
        }
    },

    cap2_cierre_mesa: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            let cierreGrupo = "";
            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                cierreGrupo = `<b>${stats.nom_pareja}</b> apoya una mano tibia sobre tu antebrazo. —Bueno, <b>${nombreProta()}</b>. Ya sabemos que no estamos peleando contra una gripe y que nadie va a venir de afuera a rescatarnos hoy —dice con una firmeza que te ancla los pies al piso—. Tenemos una casa de madera, agua contada y el día ya arrancó. ¿Qué hacemos ahora?`;
            } else if (hayAliadosCap2()) {
                const vocero = stats.aliados.enzo ? "<b>Enzo</b>" : "<b>Sofía</b>";
                cierreGrupo = `${vocero} se para despacio de la silla y mira por la ventana hacia el patio abierto. —Listo, profe. Ya tenemos la cabeza un poco más clara. ¿Cuál es el plan antes de que se nos pase la mañana?`;
            } else {
                cierreGrupo = `Te levantás de la silla mirando tus propias notas sobre el papel. No sabés si afuera queda algún vecino sano, si la rabia va a matar a los contagiados en una semana ni dónde están los cuatro de San Ignacio. Solo sabés que si te quedás ${p("sentado", "sentada")} mirando las paredes de machimbre, esta casa va a ser tu cajón.`;
            }

            const cuandoPromesa = stats.llego_de_dia
                ? `Hace un rato en Quaranta me dijo que apenas nos organizáramos cortábamos`
                : `Anoche me dijo que hoy temprano cortábamos`;

            const deudaMilagros = (stats.milagros_llevada_jueves === false && stats.aliados.milagros)
                ? `<br><br>Pero antes de que puedas dar un solo paso hacia la puerta, <b>Milagros</b> se planta en el medio del comedor con la mochila ya colgada en los hombros y las llaves de su casa apretadas entre los dedos. Tiene los ojos húmedos y fijos en vos.<br>—Profe... ya escuché todo lo del cuaderno —dice con la voz temblando pero firme—. Ahora cumpla su palabra. ${cuandoPromesa} por las calles de tierra hasta Itaembé Miní.`
                : "";

            const silencioMesa = estaSoloCasa()
                ? `El cuaderno queda abierto sobre la mesa de la cocina.`
                : `El cuaderno queda abierto sobre la mesa de la cocina. Nadie agrega nada durante unos segundos.`;

            return `${silencioMesa} El calor empieza a hacerse sentir debajo del techo de chapa y afuera, en alguna calle lejana del barrio, un perro ladra dos veces y se calla de golpe.<br><br>
            ${cierreGrupo}${deudaMilagros}`;
        },
        opciones: () => [
            {
                texto: (stats.milagros_llevada_jueves === false && stats.aliados.milagros)
                    ? "Encarar a Milagros"
                    : "Salir al patio a evaluar el terreno",
                destino: "cap6_portada"
            }
        ]
    }
});

// ============================================================================
// BLOQUE 2: CAPÍTULO VI — DEUDAS DE SANGRE (MILAGROS, MURO Y FERNANDO)
// ============================================================================
Object.assign(escenas, {
    cap6_portada: {
        nuevaPagina: true,
        animarOpciones: true,
        musica: "cap2_manana_tensa.mp3",
        texto: `<div class="pantalla-capitulo">
            <div class="cap-etiqueta">CAPÍTULO VI</div>
            <h2 class="cap-titulo">DEUDAS DE SANGRE</h2>
            <div class="cap-epigrafe">
                «Las promesas que se postergan en la noche siempre pasan factura a la luz del día».
            </div>
            <div class="cap-fuente">— Barrio Aeroclub, viernes por la mañana.</div>
        </div>`,
        opciones: () => [
            {
                texto: (stats.milagros_llevada_jueves === false && stats.aliados.milagros)
                    ? "ENCARAR A MILAGROS"
                    : "SALIR AL PATIO",
                destino: () => (stats.milagros_llevada_jueves === false && stats.aliados.milagros)
                    ? "cap2_deuda_milagros"
                    : "cap2_evaluacion_muro"
            }
        ]
    },

    cap2_deuda_milagros: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const bloques = [];

            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                const extraHijo = stats.vinculo === "familia"
                    ? ` y dejar a <b>${stats.nom_hijo}</b> más tiempo ${hijoTexto("expuesto", "expuesta")} acá adentro`
                    : "";
                bloques.push(`<b>${stats.nom_pareja}</b> te mira en silencio desde el costado de la cocina. No te dice qué hacer, pero sus ojos miden el reloj y las paredes finitas de machimbre: cada hora que gastes yendo hacia Itaembé Miní es una hora menos de luz para asegurar tu propia casa${extraHijo}.`);
            }
            if (stats.aliados.enzo) {
                const nombreChata = stats.vehiculo === "fiorino" ? "la Fiorino" : "la F-100";
                bloques.push(`<b>Enzo</b> se rasca la nuca mirando las llaves de ${nombreChata} sobre la mesa. —Si vamos ahora quemamos nafta y media mañana, profe... pero también es verdad que le prometimos. Vos decidís.`);
            }
            if (stats.aliados.sofia) {
                bloques.push(`<b>Sofía</b> baja la vista hacia su lista de agua y provisiones. —Si vamos, vamos rápido y volvemos. No podemos perder todo el día.`);
            }

            const bloqueVoces = bloques.length ? `<br><br>${bloques.join("<br><br>")}` : "";

            const reclamoMilagros = stats.llego_de_dia
                ? `—En Quaranta me dijo que la avenida estaba cortada, profe —te dice con la voz temblando de bronca y miedo contenido—. Le hice caso después de toda una madrugada sin pegar un ojo en la Axion, me vine hasta acá sin pasar por mi casa y ahora la radio acaba de decir que cayó todo el sur. Usted me dio su palabra de que apenas nos organizáramos cortábamos por las calles de tierra hasta Itaembé Miní.`
                : `—Anoche me dijo que Quaranta estaba cortada, profe —te dice con la voz temblando de bronca y miedo contenido—. Le hice caso. Me vine hasta acá y me pasé toda la noche sin pegar un ojo mirando la ventana. Ahora es de día y la radio acaba de decir que cayó todo el sur. Usted me dio su palabra de que hoy temprano cortábamos por las calles de tierra hasta Itaembé Miní.`;

            return `<b>Viernes, 08:30 hs. Comedor de tu casa, Barrio Aeroclub.</b><br><br>
            El silencio del comedor se vuelve filoso. <b>Milagros</b> sigue parada frente a la mesa con la mochila colgada y las llaves de su casa apretadas entre los nudillos blancos.<br><br>
            ${reclamoMilagros}${bloqueVoces}<br><br>
            Tenés a Milagros a un metro, mirándote como si de tu boca dependiera la vida de su madre y sus hermanos.`;
        },
        opciones: [
            {
                texto: "Cumplir tu palabra: ir a Itaembé Miní ahora",
                destino: "cap2_viaje_itaembe",
                accion: () => {
                    aplicarUnaVez("cap2_deuda_milagros_dec", () => {
                        stats.moral += 10;
                        stats.temerario += 1;
                    });
                }
            },
            {
                texto: "Negárselo: asegurar la casa primero",
                destino: "cap2_milagros_postergada",
                accion: () => {
                    stats.milagros_destino = "espera_siesta";
                    aplicarUnaVez("cap2_deuda_milagros_dec", () => {
                        stats.culpa += 20;
                        stats.moral -= 15;
                        stats.prudente += 1;
                    });
                }
            }
        ]
    },

    cap2_milagros_postergada: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            stats.milagros_destino = "espera_siesta";
        },
        texto: () => {
            let cierre = `Se sienta en la punta del sofá, dándote la espalda, con la vista clavada de nuevo en el camino de tierra del oeste.`;
            if (stats.aliados.sofia) {
                cierre += ` <b>Sofía</b> te sostiene la mirada apenas un segundo, incómoda, y después baja los ojos sin discutir.`;
            }
            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                cierre += ` <b>${stats.nom_pareja}</b> suelta un suspiro pesado y te apoya una mano en el hombro: —No había otra opción, <b>${nombreProta()}</b>. Primero aseguramos este lugar.`;
            }

            return `Milagros no grita ni arma un escándalo. Eso es lo que te hiela la sangre.<br><br>
            Se queda quieta dos segundos mirándote fijo, como si acabara de borrarte de su cabeza para siempre. Afloja los dedos alrededor de las llaves, se saca la mochila despacio y la apoya contra la pared de la sala sin decir una sola palabra más.<br><br>
            —Está bien, profe —murmura con una voz muerta, sin tono—. Ocúpese de su casa.<br><br>
            ${cierre}<br><br>
            Sabés que acabás de quebrar algo adentro de ella, pero el sol ya está subiendo y el terreno sigue abierto.`;
        },
        opciones: [
            {
                texto: "Salir al patio delantero",
                destino: "cap2_evaluacion_muro"
            }
        ]
    },

    cap2_viaje_itaembe: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const tieneArma = stats.pistola || obtenerArmaCuerpoCap2().tiene;
            const agarraEquipo = tieneArma ? `tu arma y las llaves` : `las llaves`;

            let despedida = "";
            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                const extraHijo = stats.vinculo === "familia"
                    ? ` —<b>${stats.nom_hijo}</b> queda acá conmigo, no tarden.`
                    : "";
                despedida = `<br><br>Antes de salir, <b>${stats.nom_pareja}</b> traba la puerta desde adentro y te mira por el hueco apenas abierto: —Volvé ${p("entero", "entera")}, <b>${nombreProta()}</b>. No te hagas ${p("el héroe", "la heroína")} allá.${extraHijo}`;
            }

            const vehiculoTexto = stats.vehiculo === "fiorino" ? "la Fiorino blanca" : "la Ford F-100";
            let acompanante = "";
            if (stats.aliados.enzo && stats.vehiculo === "fiorino") {
                acompanante = ` y <b>Enzo</b> al volante`;
            } else if (stats.aliados.enzo) {
                acompanante = ` y <b>Enzo</b> cubriéndote desde el asiento acompañante`;
            } else if (stats.aliados.sofia) {
                acompanante = ` y <b>Sofía</b> cubriéndote desde el asiento acompañante`;
            }

            return `—Vamos ya mismo —decís agarrando ${agarraEquipo}—. Ida y vuelta, sin frenar en ningún lado.${despedida}<br><br>
            Subís a <b>${vehiculoTexto}</b> con <b>Milagros</b> apretada contra la ventanilla${acompanante}.<br><br>
            En vez de agarrar la avenida Quaranta, cortan por las <b>calles internas de tierra colorada y barro</b> que unen el fondo del Aeroclub con Itaembé Miní. El contraste con el centro es fantasmal: casas con persianas bajas, ropa todavía colgada en las sogas desde el jueves, autos estacionados con las puertas abiertas y ningún vecino a la vista. A la altura de un descampado lleno de yuyos altos, un par de perros flacos salen corriendo al escuchar el motor, pero no los persiguen: huyen despavoridos hacia el otro lado.`;
        },
        opciones: [{ texto: "Doblar en la cuadra de Milagros...", destino: "cap2_viaje_itaembe_llegada" }]
    },

    cap2_viaje_itaembe_llegada: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: `Quince minutos después doblan por la cuadra de <b>Milagros</b>. El silencio es absoluto.<br><br>
        Ella se inclina sobre el tablero antes de que frenen. El corazón se te cae a los pies antes de apagar el motor: <b>el portón de rejas bajas está doblado hacia adentro</b>, fuera de las bisagras, y la puerta de entrada de la casa cuelga abierta de par en par. Sobre los escalones de cemento hay marcas oscuras secas y una zapatilla chica tirada al lado de una maceta rota.<br><br>
        —¡Mamá! —grita Milagros abriendo la puerta de la camioneta antes de que termine de frenar.`,
        opciones: () => {
            const vigia = stats.aliados.enzo ? "Enzo" : "Sofía";
            return [
                {
                    texto: "Frenarla y entrar vos primero a revisar",
                    destino: "cap2_tragedia_milagros",
                    accion: () => {
                        stats.flags.milagros_entro_primero = true;
                        aplicarUnaVez("cap2_entrada_casa_mili", () => {
                            stats.moral += 5;
                            stats.estrategia += 5;
                        });
                    }
                },
                {
                    texto: `Correr atrás cubriéndola (${vigia} vigila afuera)`,
                    destino: "cap2_tragedia_milagros",
                    accion: () => {
                        stats.flags.milagros_entro_primero = false;
                        aplicarUnaVez("cap2_entrada_casa_mili", () => {
                            stats.combate += 5;
                            stats.temerario += 1;
                        });
                    }
                }
            ];
        }
    },

    cap2_tragedia_milagros: {
        nuevaPagina: true,
        musica: "cap2_requiem_milagros.mp3",
        texto: () => {
            const ingreso = stats.flags.milagros_entro_primero
                ? `Entrás en tensión absoluta escaneando cada rincón oscuro hasta comprobar que ya no queda ninguna criatura viva adentro; recién ahí dejás pasar a Milagros, deseando con toda el alma poder taparle los ojos.`
                : `Milagros frena en seco en el marco de la cocina, y cuando llegás a su espalda entendés por qué no pudo dar un paso más.`;

            const cuandoAtaque = stats.llego_de_dia ? `hace apenas unas horas` : `durante la madrugada`;
            const culpaQuaranta = stats.llego_de_dia
                ? `cuando te rogó en Quaranta al amanecer, todavía podías haber llegado`
                : `anoche, cuando te rogó en Quaranta, todavía estaban vivos`;

            return `El aire adentro de la casa te golpea la cara como una pared caliente: olor a hierro, bilis seca y madera astillada. Las sillas del comedor están volcadas. El televisor cayó al suelo con la pantalla partida.<br><br>
            ${ingreso}<br><br>
            Tirado junto a la mesada hay un <b>machete de monte</b> manchado hasta el cabo. A dos metros, contra la puerta del dormitorio que intentaron trabar con un ropero, yacen la madre y los dos hermanos de Milagros. No llegaron a mutar: los acorralaron adentro ${cuandoAtaque}.<br><br>
            La culpa te parte el pecho en dos con una claridad salvaje: <i>${culpaQuaranta}</i>.`;
        },
        opciones: [{ texto: "Mirar a Milagros...", destino: "cap2_tragedia_milagros_quiebre" }]
    },

    cap2_tragedia_milagros_quiebre: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_requiem_milagros.mp3",
        texto: () => {
            const fraseQuiebre = stats.cap2_visto_historia
                ? `Tenía razón lo que anotó en el cuaderno... el mal somos nosotros.`
                : `Tiene razón lo que sea que salió de San Ignacio... acá no se salva nadie.`;
            const cuandoSeguro = stats.llego_de_dia ? `más tarde` : `hoy`;

            return `Milagros no llora a los gritos. Se arrodilla despacio al lado de su madre, le toca la mano fría y durante diez segundos eternos no respira. Cuando por fin levanta la cabeza y se gira hacia vos, sus ojos están completamente secos, vacíos, partidos por dentro.<br><br>
            —Estábamos a diez minutos —susurra con un hilo de voz roto—. Diez minutos, profe. Usted me dijo que ${cuandoSeguro} era más seguro. Usted me hizo mirar para otro lado mientras se morían solos.<br><br>
            Se levanta de golpe, retrocediendo hacia la puerta trasera del patio que da directo contra el borde del <b>monte espeso y el arroyo</b> del fondo del barrio.<br><br>
            —¿Qué mierda importa defender una casa de madera si ya no quedó nadie? —su voz se quiebra en una risa seca, espantosa, al borde de la locura—. ${fraseQuiebre} Yo no vuelvo a encerrarme con usted.<br><br>
            Empuja la puerta trasera y sale corriendo descalza hacia la muralla oscura de yuyales y tacuaras que rodea el fondo del terreno, gritando hacia la espesura como si estuviera llamando a lo que vive ahí adentro.`;
        },
        opciones: [
            {
                texto: "Correr atrás de ella hacia el yuyal",
                destino: "cap2_milagros_perdida",
                accion: () => {
                    stats.flags.milagros_corrio_atras = true;
                    stats.aliados.milagros = false;
                    stats.milagros_destino = "entregada_monte";
                    stats.machete_milagros = true;
                    aplicarUnaVez("cap2_reaccion_monte_mili", () => {
                        stats.moral += 10;
                        stats.culpa += 15;
                    });
                }
            },
            {
                texto: "Agarrar el machete y volver a la camioneta",
                destino: "cap2_milagros_perdida",
                accion: () => {
                    stats.flags.milagros_corrio_atras = false;
                    stats.aliados.milagros = false;
                    stats.milagros_destino = "entregada_monte";
                    stats.machete_milagros = true;
                    aplicarUnaVez("cap2_reaccion_monte_mili", () => {
                        stats.culpa += 25;
                        stats.moral -= 10;
                    });
                }
            }
        ]
    },

    cap2_milagros_perdida: {
        nuevaPagina: true,
        musica: "cap2_requiem_milagros.mp3",
        texto: () => {
            const compa = stats.aliados.enzo ? "<b>Enzo</b>" : "<b>Sofía</b>";
            const desenlace = stats.flags.milagros_corrio_atras
                ? `Salís ${p("disparado", "disparada")} por el patio trasero pisando barro y botellas rotas. —¡Milagros, frená, volvé acá! —le gritás con la garganta rasgada. Alcanzás a rozarle la manga de la remera justo en el borde del tacuaral, pero ella se revuelve con una furia ciega, te tira un manotazo desesperado para zafarse y se mete de lleno adentro de la espesura cerrada. Desde la calle, ${compa} toca dos bocinazos cortos de alerta: sombras rabiosas empiezan a asomar por la esquina atraídas por los gritos. Tenés que soltar el borde del monte. Al pasar de vuelta por la cocina, manoteás el <b>machete del hermano</b> del piso para no salir con las manos vacías.`
                : `Las piernas no te responden. La ves cruzar el alambrado caído del fondo y desaparecer tragada por la pared verde y negra del monte sin mirar una sola vez atrás. En la cocina solo queda el zumbido de las moscas. Te agachás con el estómago revuelto, levantás el <b>machete del hermano</b> del piso y salís despacio hacia la camioneta donde ${compa} te espera con la cara blanca.`;

            return `${desenlace}<br><br>
            El viaje de vuelta al Aeroclub se hace en un silencio de tumba. Nadie pregunta nada. Cuando bajás frente a tu casa y entrás un segundo a lavarte el barro de las manos, sentís una certeza helada en la nuca: Milagros no se fue a morir en paz en ese monte. Se entregó a la oscuridad que le robó a los suyos... y el monte siempre acepta lo que le regalan.`;
        },
        opciones: [
            {
                texto: "Salir al patio y enfrentar lo que queda",
                destino: "cap2_evaluacion_muro"
            }
        ]
    },

    cap2_evaluacion_muro: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const evalPerimetro = stats.aliados.enzo
                ? `<b>Enzo</b> sale detrás tuyo, se pone las manos en la cintura y recorre el perímetro entero con la vista acostumbrada de albañil. Al final niega despacio y larga un silbido bajo.<br>—Profe, le voy a hablar sin verso —te dice señalando las cuatro esquinas—. Acá tenés ciento treinta metros lineales de perímetro. Un paredón de ladrillo de dos metros en todo el terreno no se levanta en un día ni trayendo diez albañiles y dos camiones volcadores. Si queremos hacer algo real hoy antes de que oscurezca, tenemos que ser vivos: <b>cerrar el frente crítico con bloques, postes, chapas y alambre de púa, y blindar las ventanas y puertas de la madera</b> como primera etapa del muro.`
                : `Hacés la cuenta rápido en la cabeza: ciento treinta metros de perímetro. Levantar un paredón completo en una tarde es una fantasía imposible. Lo único viable hoy, antes de que vuelva a caer la noche, es <b>levantar un primer cierre defensivo con bloques, chapas, postes y alambre de púa</b> cubriendo el frente y blindando las aberturas débiles de la casa de madera.`;

            let evalVehiculo = "";
            if (stats.vehiculo === "fiorino" || stats.vehiculo === "f100") {
                const nomVeh = stats.vehiculo === "fiorino" ? "la Fiorino blanca" : "la Ford F-100";
                evalVehiculo = `Mirás <b>${nomVeh}</b> estacionada sobre el pasto. Con una camioneta de carga, ir a buscar materiales a un corralón es un plan real.`;
            } else {
                const nomVeh = stats.vehiculo === "rouser"
                    ? "Rouser P150"
                    : (stats.vehiculo === "zanella" ? "Zanella 110" : "patio vacío");
                evalVehiculo = `Mirás tu <b>${nomVeh}</b>. Sin una camioneta no podés acarrear palets de ladrillos ni bolsas de cemento; si elegís ir al corralón, vas a tener que improvisar allá mismo (conseguir alguna chata del depósito o llevarte chapas, tirantes, clavos y alambre como puedas).`;
            }

            let contrapeso = "";
            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                const asomaHijo = stats.vinculo === "familia"
                    ? `, con <b>${stats.nom_hijo}</b> asomando apenas detrás de su pierna`
                    : "";
                const notaAgua = stats.agua_racionada
                    ? `aunque cortaste el tanque a tiempo`
                    : `con el agua sin racionar de entrada`;
                contrapeso = `<b>${stats.nom_pareja}</b> asoma por la puerta entornada, sin despegar un ojo de la calle${asomaHijo}, y te baja de golpe la otra mitad del problema:<br>—<b>${nombreProta()}</b>, pensalo bien antes de arrancar —te dice con la voz seca—. Está bárbaro querer cerrar este terreno, pero fijate la cocina: con la heladera muerta la comida fresca se pudre hoy mismo, y ${notaAgua} en dos días de calor misionero nos quedamos secos. Si hoy perdemos la mañana en un corralón, capaz para mañana no queda un solo bidón de agua ni un remedio en el ChangoMás ni en toda la 213.`;
            } else if (stats.aliados.sofia) {
                contrapeso = `<b>Sofía</b> asoma con su hoja de inventario en la mano. —Profe, el muro nos frena a los bichos, pero sin agua potable ni comida seca en cuarenta y ocho horas caemos solos. Hoy nos da el cuerpo y la luz para <b>una sola salida grande</b>.`;
            } else {
                contrapeso = `Volvés la vista hacia la cocina. Sin heladera, sin luz y con el tanque contado, en cuarenta y ocho horas de calor de noviembre no te matan los infectados: te mata la sed. Hoy la luz del día te alcanza para <b>una sola incursión grande</b> antes de la siesta.`;
            }

            return `<b>Viernes, 09:45 hs. Patio delantero de tu casa, Barrio Aeroclub.</b><br><br>
            Salís al patio delantero bajo el sol cada vez más bravo de media mañana. La calle de tierra está quieta, apenas cortada por el canto nervioso de los pájaros y algún humo fino levantándose lejos, hacia el lado de la avenida Quaranta.<br><br>
            Caminás despacio hasta el borde del alambrado bajo y mirás el terreno entero con ojos fríos: <b>treinta metros de frente por treinta y cinco de fondo</b>. Adentro, en el medio del pasto, tu casa prefabricada de madera se ve dolorosamente chica y frágil.<br><br>
            ${evalPerimetro}<br><br>
            ${evalVehiculo}<br><br>
            ${contrapeso}`;
        },
        opciones: [{ texto: "Definir la salida urgente del día", destino: "cap2_evaluacion_muro_rutas" }]
    },

    cap2_evaluacion_muro_rutas: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: `El dilema está servido sobre la tierra colorada:<br><br>
        • <b>RUTA A — CORRALÓN «EL AMIGO» (Empezar el Muro / Blindaje Fase 1):</b> Ir al corralón <b>«El Amigo»</b> en <b>Av. 213 y Av. Quaranta</b> a conseguir materiales (bloques, cemento, chapas, tirantes, alambre de púa) para fortificar la casa de madera antes de la noche. <i>(Costo: quedás justo de agua, comida y remedios).</i><br><br>
        • <b>RUTA B — CHANGOMÁS Y FARMACIA (Sacrificar el Muro por Provisiones):</b> Dejar la fortificación para otro día e ir al <b>ChangoMás (Av. 213 y Cabo de Hornos, a diez cuadras)</b> y a su farmacia interna a buscar bidones de agua potable, comida no perecedera, pilas, velas y medicamentos antes de que se vacíe el barrio. <i>(Costo: vas a pasar la noche del viernes con la casa de madera totalmente regalada).</i>`,
        opciones: [
            {
                texto: "Ruta A: Corralón «El Amigo» (Muro Fase 1)",
                destino: "cap2_salida_aeroclub",
                accion: () => {
                    stats.ruta_cap2 = "corralon";
                    aplicarUnaVez("cap2_eleccion_ruta", () => { stats.estrategia += 5; });
                }
            },
            {
                texto: "Ruta B: ChangoMás y Farmacia (Agua y remedios)",
                destino: "cap2_salida_aeroclub",
                accion: () => {
                    stats.ruta_cap2 = "mayorista";
                    aplicarUnaVez("cap2_eleccion_ruta", () => { stats.estrategia += 5; });
                }
            }
        ]
    },

    cap2_salida_aeroclub: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const miliEspera = stats.milagros_destino === "espera_siesta";
            let prepCasa = "";

            if (stats.vinculo === "familia") {
                const ojoMili = miliEspera
                    ? `, mirando también de reojo a <b>Milagros</b>, que sigue muda en el sofá sin despegar los ojos de la ventana`
                    : "";
                prepCasa = `Acordás rápido las reglas con <b>${stats.nom_pareja}</b>: nadie deja sola la casa ni expone a <b>${stats.nom_hijo}</b> en una salida así. <b>${stats.nom_pareja}</b> se queda adentro con las puertas trabadas, el cuchillo de cocina a mano y vigilando por la persiana${ojoMili}.<br>—Cuidate, <b>${nombreProta()}</b> —te dice apretándote un segundo la mano antes de pasar el pasador—. Y volvé antes de que caiga la tarde.<br><br>`;
            } else if (stats.vinculo === "pareja") {
                const ojoMili = miliEspera
                    ? `, con <b>Milagros</b> encerrada en su silencio helado sobre el sofá`
                    : "";
                prepCasa = `Deciden en frío que dejar la casa vacía hoy es regalarla a saqueadores o bichos: <b>${stats.nom_pareja}</b> se queda adentro trabando las aberturas, juntando velas y preparando la cocina mientras vos hacés la incursión rápida${ojoMili}.<br>—Andá con los ojos abiertos, <b>${nombreProta()}</b> —te pide antes de cerrar con llave detrás tuyo.<br><br>`;
            } else if (miliEspera) {
                prepCasa = `<b>Milagros</b> ni siquiera se levanta del sofá cuando agarrás las llaves. Te vas dejándola sola adentro con el pasador puesto, con una incomodidad fría clavada en la espalda.<br><br>`;
            }

            let salidaQuien = "";
            if (hayAliadosSalidaCap2()) {
                const notaMachete = stats.machete_milagros
                    ? `, llevando también el machete que trajiste de Itaembé Miní`
                    : "";
                salidaQuien = `Salís con ${listarAliadosSalidaCap2()}${notaMachete}.`;
            } else {
                salidaQuien = `Te colgás tu mochila, chequeás tu equipo y salís ${p("solo", "sola")} a la calle de tierra del Aeroclub.`;
            }

            const tieneCruceFernando = stats.fernando_estado === "aeroclub_armado" || stats.fernando_estado === "aeroclub_desarmado";
            if (!tieneCruceFernando) {
                return `${prepCasa}${salidaQuien}`;
            }

            const destinoNombre = stats.ruta_cap2 === "corralon" ? "el corralón" : "el ChangoMás";
            const cuandoBajo = stats.llego_de_dia ? "esta mañana" : "anoche";
            let vozCompa = "";
            if (stats.aliados.enzo) {
                vozCompa = `<br><br><b>Enzo</b> mira el reloj y después mira las dos cuadras silenciosas hacia la derecha. —Es ahí nomás donde bajó el viejo ${cuandoBajo}, profe. ¿Frenamos dos minutos a ver si llegó bien o seguimos derecho hacia ${destinoNombre}?`;
            } else if (stats.aliados.sofia) {
                vozCompa = `<br><br><b>Sofía</b> señala la esquina en silencio. —Ahí dobló Fernando ${cuandoBajo}, profe. ¿Querés pasar a ver si está vivo o seguimos sin perder tiempo?`;
            }

            return `${prepCasa}${salidaQuien}<br><br>
            A diez cuadras de tu casa, justo cuando ${sSal("estás", "están")} saliendo del barrio Aeroclub rumbo a la <b>avenida 213</b>, te frenás en seco al reconocer la esquina.<br><br>
            Es exactamente el cruce donde ${cuandoBajo} se bajó <b>Fernando</b>, el recepcionista del Montoya, con su Biblia apretada contra el pecho. A dos cuadras para la derecha está su casa. La calle se ve desierta bajo el sol fuerte, con un par de bolsas de basura rotas volando despacio sobre el ripio.${vozCompa}`;
        },
        opciones: () => {
            const tieneCruceFernando = stats.fernando_estado === "aeroclub_armado" || stats.fernando_estado === "aeroclub_desarmado";

            if (tieneCruceFernando) {
                return [
                    {
                        texto: "Desviarse dos cuadras a ver a Fernando",
                        destino: () => stats.fernando_estado === "aeroclub_armado" ? "cap2_fernando_vivo" : "cap2_fernando_biblia",
                        accion: () => {
                            aplicarUnaVez("cap2_decision_fernando", () => { stats.moral += 5; });
                        }
                    },
                    {
                        texto: "Seguir derecho hacia la avenida 213",
                        destino: "cap7_portada",
                        accion: () => {
                            aplicarUnaVez("cap2_decision_fernando", () => {
                                stats.culpa += 10;
                                stats.estrategia += 5;
                                stats.prudente += 1;
                            });
                        }
                    }
                ];
            }

            const textoRumbo = stats.ruta_cap2 === "corralon"
                ? "Encarar rumbo a 213 y Quaranta"
                : "Encarar rumbo al ChangoMás sobre la 213";
            return [{
                texto: textoRumbo,
                destino: "cap7_portada"
            }];
        }
    },

    cap2_fernando_vivo: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            stats.fernando_vivo_aeroclub = true;
            aplicarUnaVez("cap2_fernando_vivo_bonus", () => {
                stats.moral += 10;
                stats.suministros += 5;
            });
        },
        texto: () => {
            const saludoVivo = sSal(`¡Gracias a Dios estás ${p("vivo", "viva")}!`, `¡Gracias a Dios están vivos!`);
            const cuandoArma = stats.llego_de_dia ? "esta mañana" : "anoche";

            return `${sSal("Doblás", "Doblan")} despacio esas dos cuadras por el ripio suelto. Casi todas las casas tienen las persianas bajas hasta el piso. Al llegar a una casa baja de material con reja negra al frente, golpeás dos veces suave el hierro llamándolo por su nombre en voz baja.<br><br>
            Durante cinco segundos no se mueve nada. Después, una cortina pesada se corre apenas dos dedos y aparece la cara cansada, viva y entera de <b>Fernando</b>. Apenas te reconoce, abre la puerta de golpe y sale hasta la reja empuñando todavía <b>el arma que le estiraste por la ventanilla ${cuandoArma}</b>, con manchas secas y oscuras en la punta.<br><br>
            —¡Profe! ${saludoVivo} —susurra emocionado, aferrándose a los barrotes—. No sabe lo que me salvó esto ${cuandoArma}. A media cuadra de acá me salió un vecino de atrás de un poste... si hubiera venido solo con mi Biblia, no llegaba a meter la llave en el candado.`;
        },
        opciones: [{ texto: "Intercambiar noticias con Fernando", destino: "cap2_fernando_vivo_regalo" }]
    },

    cap2_fernando_vivo_regalo: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const invitaCasa = estaSoloCasa()
                ? `Si allá en su casa de madera se le complica la cosa, véngase para acá; lugar sobra.`
                : `Si allá en su casa de madera se les complica la cosa, vénganse para acá con su gente; lugar sobra.`;
            const miCasa = estaSoloCasa()
                ? `en tu casa siempre tiene un lugar.`
                : `en tu terreno están organizándose juntos y las puertas quedan abiertas.`;
            const miradaVeh = stats.vehiculo === "pie" ? `tu mochila` : `el vehículo`;

            return `Intercambian rápido las pocas noticias que tienen: el silencio de las radios, la caída del centro y los rumores del barrio. Fernando mira ${miradaVeh} y después mira hacia atrás, hacia su casa sólida de ladrillo.<br><br>
            —Escuche, profe —te dice con sinceridad serena—. Mi casa es de material y tiene rejas en todas las ventanas. ${invitaCasa}<br><br>
            Le agradecés de corazón y le devolvés la invitación: si necesita refuerzos o compañía, ${miCasa} Pero los dos saben la verdad que todavía domina todo Posadas hoy: <b>nadie se anima a abandonar su propia casa mientras todavía queda esperanza de aguantar en lo suyo</b>.<br><br>
            Antes de que ${sSal("arranques", "arranquen")}, Fernando entra corriendo un segundo y vuelve con <b>dos botellas grandes de agua mineral sin abrir y un paquete de pilas alcalinas nuevas</b> que te pasa por entre las rejas.<br><br>
            —${sSal("Llévese", "Llévense")} esto, profe. Y cuide la espalda: acá cerca del arroyo, antes de que amaneciera, se escucharon perros llorando feo. Que Dios ${sSal("lo", "los")} cubra.<br><br>
            Se despiden con un apretón de manos firme entre los barrotes. Saber que hay un aliado vivo y armado a diez cuadras de tu casa te afloja apenas el nudo en el pecho.`;
        },
        opciones: [
            {
                texto: "Retomar hacia la avenida 213",
                destino: "cap7_portada"
            }
        ]
    },

    cap2_fernando_biblia: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            stats.fernando_vivo_aeroclub = false;
            stats.pista_odio_cristiano = true;
            aplicarUnaVez("cap2_fernando_biblia_bonus", () => {
                stats.culpa += 15;
                stats.estrategia += 5;
            });
        },
        texto: () => {
            const cobertura = hayAliadosSalidaCap2()
                ? ` ${p("cubierto", "cubierta")} por ${listarAliadosSalidaCap2()}`
                : "";

            return `${sSal("Doblás", "Doblan")} despacio esas dos cuadras por el ripio suelto. No hace falta llegar hasta la puerta para entender lo que pasó.<br><br>
            El portón de rejas negras está entreabierto, golpeando suavemente con la brisa caliente. A treinta metros de la entrada, junto a la zanja de tierra colorada, hay un rastro oscuro y arrastrado que se pierde entre los yuyos altos del baldío de enfrente. Fernando no llegó a cruzar su propia reja.<br><br>
            ${stats.vehiculo === "pie" ? "Te acercás un segundo" : "Bajás un segundo"}${cobertura}, con el estómago hecho un nudo de plomo. Tirado en medio de la calle, a tres metros del cordón, ves un bulto de cuero negro empapado en barro seco.<br><br>
            Es <b>la Biblia gastada de Fernando</b>.`;
        },
        opciones: [{ texto: "Agacharte a mirarla de cerca...", destino: "cap2_fernando_biblia_hojas" }]
    },

    cap2_fernando_biblia_hojas: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const reacciones = [];
            if (stats.aliados.sofia) {
                reacciones.push(`<b>Sofía</b> mira las hojas desgarradas con el rostro blanco. —Profe... un bicho con rabia común corre atrás de carne, no se frena en medio de la calle a hacer pedazos un libro hoja por hoja.`);
            }
            if (stats.aliados.enzo) {
                reacciones.push(`<b>Enzo</b> se persigna despacio, mirando los yuyos del baldío con verdadero terror en los ojos. —No era un animal cualquiera, profe. Odiaban lo que llevaba en la mano.`);
            }

            const bloqueReacciones = reacciones.length ? `<br><br>${reacciones.join("<br><br>")}` : "";

            const notaFe = stats.linaje === "Fe"
                ? `Te agachás, recogés un pedazo limpio de hoja arrugada con el salmo que Fernando repetía en el Montoya y lo guardás en el bolsillo del pecho. Entendés de golpe contra qué guerra ${sCasa("estás parado", "están parados")} de verdad.`
                : `Mirás las páginas hechas trizas flotando sobre la tierra colorada y sentís un escalofrío que ningún argumento biológico puede tapar: lo que anda suelto en Aeroclub <b>reconoce lo bautizado y lo odia con conciencia propia</b>.`;

            const dondeAnota = stats.vehiculo === "pie" ? `de pie junto al cordón` : `en el asiento`;
            const cuandoDespedida = stats.llego_de_dia ? `en esa esquina` : `anoche`;

            return `Cuando te agachás a mirarla, se te congela la sangre en las venas. No cayó simplemente al piso en un forcejeo: <b>la destrozaron con saña</b>. El lomo de cuero está partido al medio como si lo hubieran desgarrado con garras, las tapas arrancadas de cuajo y decenas de páginas de papel finísimo hechas jirones y pisoteadas contra el barro colorado y la sangre seca, volando despacio con el viento caliente de la mañana.${bloqueReacciones}<br><br>
            ${notaFe}<br><br>
            Sacás rápido el cuaderno un segundo ${dondeAnota} y anotás una sola línea subrayada al margen: <i>«Destrozaron la Biblia de Fernando a propósito. Rechazo consciente a lo cristiano»</i>.<br><br>
            El peso de no haberle entregado un arma ${cuandoDespedida} te arde en la garganta, pero no ${sSal("podés quedarte", "pueden quedarse")} un segundo más ${sSal(p("parado", "parada"), "parados")} junto a ese baldío.`;
        },
        opciones: () => [
            {
                texto: stats.vehiculo === "pie" ? "Seguir en silencio hacia la 213" : "Subir en silencio y salir a la 213",
                destino: "cap7_portada"
            }
        ]
    }
});

// ============================================================================
// BLOQUE 3A: CAPÍTULO VII — AVENIDA 213 (PORTADA + RAMA A: CORRALÓN)
// ============================================================================
Object.assign(escenas, {
    cap7_portada: {
        nuevaPagina: true,
        animarOpciones: true,
        musica: "cap2_manana_tensa.mp3",
        texto: `<div class="pantalla-capitulo">
            <div class="cap-etiqueta">CAPÍTULO VII</div>
            <h2 class="cap-titulo">AVENIDA 213</h2>
            <div class="cap-epigrafe">
                «En la tierra colorada las huellas mienten, y las voces en la sombra casi nunca pertenecen a quien creés escuchar».
            </div>
            <div class="cap-fuente">— Advertencias del monte.</div>
        </div>`,
        opciones: () => [
            {
                texto: stats.ruta_cap2 === "corralon"
                    ? "LLEGAR AL CORRALÓN"
                    : "LLEGAR AL CHANGOMÁS",
                destino: () => stats.ruta_cap2 === "corralon"
                    ? "cap2_corralon_llegada"
                    : "cap2_mayorista_llegada"
            }
        ]
    },

    cap2_corralon_llegada: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            let llegada = "";
            if (stats.vehiculo === "fiorino" || stats.vehiculo === "f100") {
                llegada = `${sSal("Salís", "Salen")} de las calles de tierra hacia la zona de <b>Avenida Quaranta</b> manejando despacio, esquivando un colectivo urbano atravesado sobre el cantero y dos autos chocados con las puertas abiertas de par en par. El olor dulzón y pesado de la ciudad sin luz empieza a subir con el sol. Justo en la esquina de <b>213 y Quaranta</b>, sobre la avenida, aparece el corralón <b>«El Amigo»</b>: un playón amplio rodeado por muros altos, estibas de ladrillos huecos, arena a granel y el galpón metálico al fondo.`;
            } else if (stats.vehiculo === "rouser" || stats.vehiculo === "zanella") {
                llegada = `Salís hacia <b>Avenida Quaranta</b> zigzagueando en silencio entre autos abandonados y cables caídos. El sol de media mañana ya quema la nuca. En la esquina exacta de <b>213 y Quaranta</b> aparece el corralón <b>«El Amigo»</b>: playón amplio, pilas de bloques y tirantes, y el galpón de chapa al fondo. A un costado, casi pegada al depósito, distinguís estacionada una vieja <b>Peugeot 504 pick-up</b> blanca de reparto.`;
            } else {
                llegada = `Avanzás ${p("pegado", "pegada")} a los tapiales y los frentes de los locales hasta desembocar en la esquina de <b>213 y Quaranta</b>. El calor húmedo te pega la remera a la espalda. Frente a vos se abre el corralón <b>«El Amigo»</b>: estibas de bloques y chapas de zinc, y al costado del galpón trasero una vieja <b>Peugeot 504 pick-up</b> blanca con polvo colorado en los guardabarros.`;
            }

            let alertaOficina = "";
            if (stats.aliados.enzo) {
                alertaOficina = `<b>Enzo</b> clava la vista en la oficina de arriba y baja la voz: —Ojo, profe. Ese galpón no quedó así por casualidad. Acá adentro hay gente viva.`;
            } else if (stats.aliados.sofia) {
                alertaOficina = `<b>Sofía</b> señala la rendija de la oficina de arriba: —Profe, mirá la persiana. Alguien nos está mirando desde adentro.`;
            } else {
                alertaOficina = `Te frenás junto al pilar del portón mirando esa rendija oscura de la oficina. Si entrás haciendo ruido sin avisar, el primer tiro que escuches puede ser el último.`;
            }

            return `<b>Viernes, 11:10 hs. Esquina de Avenida 213 y Avenida Quaranta, Posadas.</b><br><br>
            ${llegada}<br><br>
            El portón corredizo sobre Quaranta está abierto apenas un metro y medio. Hay huellas frescas de barro en el hormigón y dos bolsas de cal reventadas en la entrada: anoche alguien intentó saquearlo a las apuradas, pero las pilas de <b>ladrillos huecos, bloques, bolsas de cemento, rollos de alambre de púa y chapas de zinc</b> siguen casi intactas en el fondo.<br><br>
            Algo te frena en seco antes de entrar: las puertas metálicas del galpón trasero están cerradas por dentro, y arriba, en la oficina vidriada que domina todo el playón, una cortina metálica está levantada apenas diez centímetros.<br><br>
            ${alertaOficina}`;
        },
        opciones: [
            {
                texto: "Entrar a la vista con las manos arriba y avisar",
                destino: "cap2_corralon_encuentro",
                accion: () => {
                    stats.flags.corralon_aviso = true;
                    aplicarUnaVez("cap2_corralon_ingreso", () => {
                        stats.estrategia += 5;
                        stats.moral += 5;
                        stats.prudente += 1;
                    });
                }
            },
            {
                texto: "Meterse en silencio a cargar junto a la entrada",
                destino: "cap2_corralon_encuentro",
                accion: () => {
                    stats.flags.corralon_aviso = false;
                    aplicarUnaVez("cap2_corralon_ingreso", () => {
                        stats.agilidad += 5;
                        stats.temerario += 1;
                    });
                }
            }
        ]
    },

    cap2_corralon_encuentro: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const notaCompa = hayAliadosSalidaCap2()
                ? `, mientras detrás tuyo se frenan en silencio siguiendo tu señal`
                : "";

            return stats.flags.corralon_aviso
                ? `Das tres pasos adentro del playón con las manos abiertas a la vista${notaCompa} y hablás fuerte hacia arriba: «¡Buen día! ${sSal(`Soy ${p("vecino", "vecina")} del Aeroclub, no vengo`, "Somos vecinos del Aeroclub, no venimos")} a lastimar a nadie». Durante cinco segundos eternos solo se escucha el zumbido de una mosca contra una chapa caliente.`
                : `Apenas apoyás las manos sobre el primer rollo de alambre de púa y dos chapas de zinc, el chirrido seco del metal corta el silencio del playón.`;
        },
        opciones: () => [
            {
                texto: stats.flags.corralon_aviso
                    ? "Levantar la vista hacia la oficina..."
                    : "Quedarte inmóvil y mirar hacia arriba...",
                destino: "cap2_corralon_encuentro_escopeta",
                efecto: "escopeta_montar"
            }
        ]
    },

    cap2_corralon_encuentro_escopeta: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const gritoQuietos = sSal(`—¡${p("Quieto", "Quieta")} ahí! ¡No des un paso más hacia el galpón!`, `—¡Quietos ahí! ¡No den un paso más hacia el galpón!`);

            const reaccionEncargado = stats.flags.corralon_aviso
                ? `Baja apenas un centímetro el cañón al ver tus manos abiertas y tu pinta de ${p("vecino común", "vecina común")}, pero no suelta el arma. —¿${sSal("Quién sos vos? ¿De dónde salís?", "Quiénes son ustedes? ¿De dónde salen?")}`
                : `El encargado tensa el dedo sobre el gatillo, furioso y aterrado a la vez. —¡Soltá esa chapa ya mismo, carajo! ¡Un movimiento raro y te parto al medio!`;

            return `<i>¡CLACK-CLACK!</i><br><br>
            El sonido inconfundible de una <b>escopeta de dos caños</b> montándose resuena justo arriba de ${sSal("tu cabeza", "sus cabezas")}. La ventana corrediza de la oficina superior se abre de golpe y el cañón oxidado de un arma larga asoma apuntando directo hacia el playón. Detrás de la culata aparece un hombre de unos sesenta años, de bigote canoso, remera transpirada y ojos enrojecidos de no haber pegado un ojo en toda la noche. A su lado asoma un muchacho flaco de unos dieciocho años empuñando una barreta de hierro.<br><br>
            ${gritoQuietos} —grita el hombre con la voz ronca, temblándole apenas los dedos sobre el guardamonte—. ¡Yo soy el encargado de esto y anoche ya tuve que correr a tres locos que quisieron meterse!<br><br>
            ${reaccionEncargado}`;
        },
        opciones: [{ texto: "Mantener la calma y presentarte", destino: "cap2_corralon_dialogo" }]
    },

    cap2_corralon_dialogo: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const necesitoMat = sCasa("solo necesito materiales", "solo necesitamos materiales");

            return `Lo mirás bien: no es un bandido ni un saqueador. Es un laburante grande muerto de miedo defendiendo el único techo de ladrillo y chapa donde se siente a salvo con su sobrino.<br><br>
            —Tranquilo, señor —levantás la voz lo justo para que te escuche sin sonar amenazante—. Me llamo <b>${nombreProta()}</b>, soy docente. Vivo acá nomás, en el barrio Aeroclub, en una casa de madera. Anoche se cortó todo y la ciudad cayó; ${necesitoMat} para cerrar el frente antes de que vuelva a oscurecer.<br><br>
            El hombre intercambia una mirada nerviosa con su sobrino. No baja la escopeta, pero el miedo crudo en su voz deja ver que está tan perdido como vos.<br><br>
            —¿Cayó todo en serio? —pregunta tragando saliva—. Mi radio se quedó sin pilas a las cuatro de la mañana. ¿Qué mierda tiene esa gente que corría ayer por Quaranta? ¿Es una peste o qué?<br><br>
            Tenés el pulso de la situación en tus manos.`;
        },
        opciones: () => [
            {
                texto: "Hablarle con franqueza de vecino a vecino",
                destino: "cap2_corralon_trato",
                accion: () => {
                    stats.vecinos_contacto = true;
                    stats.contacto_barrio = "don_raul";
                    stats.raul_hostil = false;
                    aplicarUnaVez("cap2_trato_raul", () => {
                        stats.moral += 10;
                        stats.estrategia += 5;
                    });
                }
            },
            {
                texto: "Ofrecer trueque: provisiones por materiales",
                destino: "cap2_corralon_trato",
                bloqueada: !(stats.suministros_axion || stats.radio || stats.suministros >= 10),
                motivoBloqueo: "No llevás provisiones suficientes para ofrecer",
                accion: () => {
                    stats.vecinos_contacto = true;
                    stats.contacto_barrio = "don_raul";
                    stats.raul_hostil = false;
                    aplicarUnaVez("cap2_trato_raul", () => {
                        stats.suministros = Math.max(0, stats.suministros - 5);
                        stats.estrategia += 10;
                        stats.moral += 5;
                    });
                }
            },
            {
                texto: "Mostrar la 9mm y exigir paso en seco",
                destino: "cap2_corralon_trato",
                bloqueada: !stats.pistola,
                motivoBloqueo: "No tenés la pistola 9mm",
                accion: () => {
                    stats.raul_hostil = true;
                    stats.vecinos_contacto = false;
                    stats.contacto_barrio = "ninguno";
                    aplicarUnaVez("cap2_trato_raul", () => {
                        stats.culpa += 15;
                        stats.moral -= 10;
                        stats.temerario += 1;
                    });
                }
            }
        ]
    },

    cap2_corralon_trato: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            if (stats.vecinos_contacto && (stats.vehiculo === "rouser" || stats.vehiculo === "zanella" || stats.vehiculo === "pie")) {
                stats.flags.vehiculo_previo_corralon = stats.vehiculo;
                stats.vehiculo_prestado_raul = true;
                stats.vehiculo = "peugeot504";
            }
        },
        texto: () => {
            if (stats.vecinos_contacto) {
                const invitacionRaul = estaSoloCasa()
                    ? `Si tu casa allá en el Aeroclub es de madera, venite para acá y aguantamos juntos.`
                    : `Si tu casa allá en el Aeroclub es de madera, traete a tu gente para acá y aguantamos juntos entre todos.`;

                let respuestaTecho = "";
                if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                    const notaHijo = stats.vinculo === "familia"
                        ? ` y en <b>${stats.nom_hijo}</b> desbordándose adentro de un galpón industrial lleno de desconocidos y ecos metálicos`
                        : "";
                    respuestaTecho = `Pensás al instante en <b>${stats.nom_pareja}</b>${notaHijo}. Negás despacio con respeto: —Gracias de corazón, Don Raúl, pero no puedo sacar a los míos de nuestra casa así, a cielo abierto. Si acá se les complica, las puertas de mi casa en Aeroclub también están abiertas.`;
                } else {
                    respuestaTecho = `Negás despacio con respeto: —Gracias, Don Raúl, pero mi base está armada allá en el Aeroclub. Si acá se complica, ya sabés para dónde tirar.`;
                }

                let prestamo504 = "";
                if (stats.vehiculo_prestado_raul) {
                    const previo = stats.flags.vehiculo_previo_corralon;
                    const comoVino = previo === "pie" ? "a pie" : "en moto";
                    const guardaMoto = previo !== "pie"
                        ? ` Empujás tu moto a un rincón tapado detrás de las estibas junto al galpón y le sacás el capuchón de la bujía para que nadie se la lleve antes de subirte a la 504.`
                        : "";
                    prestamo504 = `<br><br>Te frenás mirando el playón y señalás la vieja <b>Peugeot 504 pick-up</b> blanca estacionada junto al galpón. —Don Raúl... vine <b>${comoVino}</b>, así no puedo mover ni diez bloques. ¿Me presta la 504 para llevar esto al barrio? Se la devuelvo apenas calme todo.<br><br>El viejo suspira, mira a su sobrino y te tira un manojo de llaves desde la ventana de arriba. —Tiene medio tanque de gasoil. Cuidámela, profe, que con eso me gané el pan toda la vida.${guardaMoto}`;
                }

                return `La explicación sobre las radios muertas, el puente cerrado y la rabia de cinco segundos termina de bajarle los hombros al hombre. Desmonta despacio los martillos de la escopeta sin soltarla del todo y se seca el sudor de la frente con el antebrazo.<br><br>
                —La puta madre... —murmura negando con la cabeza—. Y yo esperando desde anoche que pase un patrullero por Quaranta. Me llamo <b>Raúl</b>, laburo acá hace veinte años.<br><br>
                Mira hacia su galpón de ladrillo macizo, con portones de chapa gruesa, y te mira después a vos.<br>
                —Escuchame, <b>${nombreProta()}</b>. Acá adentro tenemos muros de tres metros y techo firme. ${invitacionRaul}<br><br>
                ${respuestaTecho}<br><br>
                Don Raúl asiente; se entiende sin rencor. Todavía nadie quiere soltar su propio techo.<br>
                —Bueno, llevate lo que puedas cargar rápido —te dice bajando la voz—. Bloques, cuatro bolsas de cemento, alambre de púa y esas chapas usadas del costado.${prestamo504}`;
            }

            const sinChata = (stats.vehiculo === "rouser" || stats.vehiculo === "zanella" || stats.vehiculo === "pie")
                ? ` La 504 del fondo queda bajo su línea de tiro; no podés tocarla. Solo vas a poder llevarte lo poco que alcances a atar o cargar a mano desde las estibas del frente.`
                : "";

            return `Al ver la culata negra de la <b>pistola 9mm</b> en tu cintura, el rostro del encargado se endurece de golpe. Su sobrino da un paso atrás, pálido.<br><br>
            —Está bien... está bien —escupe el viejo con una mezcla de rabia y asco, retrocediendo un metro detrás del marco de hierro—. Agarrá lo que quieras del playón de adelante y rajá de acá. Pero al galpón no ${sSal("te acerques", "se acerquen")}, porque acá adentro morimos tirando.<br><br>
            Cierra la ventana de chapa con un golpe seco, ${sSal(`dejándote completamente ${p("solo", "sola")}`, "dejándolos completamente solos")} abajo bajo el sol.${sinChata}`;
        },
        opciones: [{ texto: "Empezar a cargar a contrarreloj", destino: "cap2_corralon_carga" }]
    },

    cap2_corralon_carga: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            let ayudaCarga = "";
            if (stats.aliados.enzo) {
                ayudaCarga += ` <b>Enzo</b> carga bloques de a dos y acomoda bolsas de cemento con una velocidad de obra impresionante.`;
            }
            if (stats.aliados.sofia) {
                ayudaCarga += ` <b>Sofía</b> desenrolla el alambre de púa, junta clavos largos y vigila la esquina de 213 y Quaranta.`;
            }

            const dondeGolpea = (stats.vehiculo === "fiorino" || stats.vehiculo === "f100" || stats.vehiculo === "peugeot504")
                ? `contra la caja metálica`
                : `contra el hormigón del playón`;

            return `${sSal("Empezás", "Empiezan")} a cargar a contrarreloj bajo el sol quemante.${ayudaCarga} El problema es inevitable: las chapas de zinc golpean ${dondeGolpea} con un estruendo hueco que reverbera tres cuadras hacia la avenida.`;
        },
        opciones: [
            {
                texto: "Cargar la tercera chapa de zinc",
                destino: "cap2_corralon_trato_ruido",
                efecto: "chapa_metal"
            }
        ]
    },

    cap2_corralon_trato_ruido: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        texto: `<i>¡CLAAANG!</i><br><br>
        Apenas termina de rebotar el eco de la tercera chapa, desde el costado de Quaranta suben cuatro chillidos agudos, rasgados y feroces. Por el hueco del portón entreabierto aparecen corriendo <b>cuatro figuras humanas</b> con las ropas desgarradas, los ojos completamente inyectados en sangre, espuma oscura en la boca y las venas negras hinchadas como cables en el cuello.`,
        opciones: [
            {
                texto: "¡Prepararte para el choque!",
                destino: "cap2_corralon_ataque"
            }
        ]
    },

    cap2_corralon_ataque: {
        nuevaPagina: true,
        musica: "cap2_combate_qte.mp3",
        accion: () => {
            stats.pista_rabia_mortal = true;
        },
        texto: () => {
            const reaccionMuerte = stats.aliados.sofia
                ? `—¡Profe, se murió solo! ¡Reventó solo! —grita <b>Sofía</b> sin poder creerlo.`
                : `Tu sospecha de la mañana acaba de confirmarse frente a tus ojos: <b>la rabia los termina matando por dentro</b>.`;

            return `Los cuatro infectados cruzan el portón a una velocidad enfermiza, derrapando sobre el hormigón del playón directo hacia donde ${sSal("estás", "están")} cargando.<br><br>
            Justo cuando el primero —un hombre flaco con las uñas partidas sangrando y los dientes sobresaliendo entre encías desgarradas— llega a diez metros de vos, pasa algo que te corta la respiración en seco.<br><br>
            En plena corrida, sin que nadie lo toque, las piernas se le traban de golpe. Se desploma de boca sobre el cemento caliente con una convulsión violenta que le arquea toda la espalda. Empieza a <b>vomitar chorros espesos de sangre negra y bilis</b>, arañándose la propia garganta con un estertor húmedo... y a los cuatro segundos <b>se queda completamente inmóvil</b>. Muerto. Reventado por dentro por la propia rabia.<br><br>
            ${reaccionMuerte}<br><br>
            Pero no tenés ni medio segundo para festejarlo: los otros <b>tres</b> saltan por encima del cuerpo caído y el más cercano ya se despega del hormigón directo hacia tu garganta.`;
        },
        opciones: [
            {
                texto: "¡REACCIONAR YA!",
                destino: "cap2_corralon_qte_1"
            }
        ]
    },

    cap2_corralon_qte_1: {
        nuevaPagina: true,
        musica: "cap2_combate_qte.mp3",
        temporizadorMs: 5000,
        alExpirar: () => stats.vecinos_contacto ? "cap2_corralon_segunda_oportunidad" : "cap2_corralon_muerte_tiempo",
        texto: `<div style="text-align:center;">
            <b style="color:#ff3b3b; font-size:1.5rem;">¡TENÉS 5 SEGUNDOS!</b><br><br>
            La bestia salta directo sobre tu cara con las garras abiertas y la boca llena de espuma negra.
        </div>`,
        opciones: () => {
            const botones = [];
            const arma = obtenerArmaCuerpoCap2();
            const destinoGolpe = () => (stats.raul_hostil && !stats.aliados.enzo && !stats.aliados.sofia)
                ? "cap2_corralon_muerte_solo"
                : "cap2_corralon_post_impacto";

            if (arma.tiene) {
                botones.push({
                    texto: `LEVANTAR ${arma.boton} Y GOLPEAR`,
                    efecto: "golpe",
                    destino: destinoGolpe,
                    accion: () => {
                        stats.metodo_corralon = "melee";
                        stats.uso_segunda_oportunidad = false;
                    }
                });
            } else {
                botones.push({
                    texto: "MANOTEAR LA PALA DE PUNTA Y FRENAR EL IMPACTO",
                    efecto: "golpe",
                    destino: destinoGolpe,
                    accion: () => {
                        stats.metodo_corralon = "pala";
                        stats.uso_segunda_oportunidad = false;
                    }
                });
            }

            if (stats.pistola) {
                botones.push({
                    texto: "SACAR LA 9MM, APUNTAR Y ¡DISPARAR!",
                    efecto: "disparo",
                    destino: destinoGolpe,
                    accion: () => {
                        stats.metodo_corralon = "pistola";
                        stats.uso_segunda_oportunidad = false;
                    }
                });
            }

            return botones;
        }
    },

    cap2_corralon_segunda_oportunidad: {
        nuevaPagina: true,
        musica: "cap2_combate_qte.mp3",
        efectoEntrada: "escopeta",
        retardoQteMs: 3000,
        temporizadorMs: 5000,
        alExpirar: "cap2_corralon_muerte_tiempo",
        texto: `<div style="text-align:center; font-size:1.2rem; line-height:1.45;">
            <b style="color:#ff8c2a; font-size:1.6rem;"><i>¡BOOOOM!</i></b><br>
            Un escopetazo desde arriba revienta en el aire al infectado que tenías encima.<br>
            —¡Despertate, profe, ahí te salta el otro! —ruge <b>Don Raúl</b>.<br><br>
            <b style="color:#ff3b3b; font-size:1.35rem;">¡OTROS 5 SEGUNDOS!</b> El siguiente ya está a dos metros.
        </div>`,
        opciones: () => {
            const botones = [];
            const arma = obtenerArmaCuerpoCap2();

            if (arma.tiene) {
                botones.push({
                    texto: `LEVANTAR ${arma.boton} Y GOLPEAR`,
                    efecto: "golpe",
                    destino: "cap2_corralon_post_impacto",
                    accion: () => {
                        stats.metodo_corralon = "melee";
                        stats.uso_segunda_oportunidad = true;
                    }
                });
            } else {
                botones.push({
                    texto: "MANOTEAR LA PALA Y FRENAR EL IMPACTO",
                    efecto: "golpe",
                    destino: "cap2_corralon_post_impacto",
                    accion: () => {
                        stats.metodo_corralon = "pala";
                        stats.uso_segunda_oportunidad = true;
                    }
                });
            }

            if (stats.pistola) {
                botones.push({
                    texto: "SACAR LA 9MM, APUNTAR Y ¡DISPARAR!",
                    efecto: "disparo",
                    destino: "cap2_corralon_post_impacto",
                    accion: () => {
                        stats.metodo_corralon = "pistola";
                        stats.uso_segunda_oportunidad = true;
                    }
                });
            }

            return botones;
        }
    },

    cap2_corralon_muerte_tiempo: {
        nuevaPagina: true,
        esMuerte: true,
        texto: `Dudás medio segundo de más. En este mundo nuevo, dudar es morir.<br><br>
        El infectado te choca de lleno en el pecho y te aplasta contra el hormigón del playón. Antes de que logres levantar los brazos, sus uñas negras y astilladas te abren un surco profundo en el cuello mientras sus dientes se hunden en tu hombro.<br><br>
        Sentís el fuego helado correrte por las venas al instante. El ruido de la avenida se apaga detrás de un zumbido insoportable.
        <div class="cuenta-infeccion-vertical">
            <span class="paso-cuenta p1">Uno...</span>
            <span class="paso-cuenta p2">Dos...</span>
            <span class="paso-cuenta p3">Tres...</span>
            <span class="paso-cuenta p4">Cuatro...</span>
            <span class="paso-cuenta p5">Cinco.</span>
        </div>
        El último pensamiento humano se te borra de golpe, reemplazado por una rabia roja y ciega.`,
        opciones: [
            {
                texto: "«Cinco segundos son la diferencia entre vivir y morir... Si tan solo pudieras volver el tiempo atrás...»",
                destino: "cap2_corralon_ataque",
                accion: () => {
                    stats.uso_segunda_oportunidad = false;
                    stats.metodo_corralon = "";
                }
            }
        ]
    },

    cap2_corralon_muerte_solo: {
        nuevaPagina: true,
        esMuerte: true,
        texto: () => {
            const arma = obtenerArmaCuerpoCap2();
            const nomArma = stats.metodo_corralon === "pala" ? "la pala" : (arma.texto || "tu arma");
            let golpe1 = "";

            if (stats.metodo_corralon === "pistola") {
                golpe1 = `El destello de la <b>9mm</b> corta el aire y el tiro entra limpio en la frente del primer infectado, tirándolo seco contra el cemento.`;
            } else if (stats.prota === "m") {
                golpe1 = `Descargás <b>${nomArma}</b> con un golpe seco de cintura que parte la mandíbula del primero, haciéndolo rodar contra las estibas.`;
            } else {
                golpe1 = `Tu reflejo de karate te hace esquivar el zarpazo en diagonal y clavar <b>${nomArma}</b> limpio en la sien del primero, haciéndolo rodar contra las estibas.`;
            }

            return `${golpe1}<br><br>
            Pero apenas termina el impacto entendés el error fatal que cometiste hace cinco minutos.<br><br>
            La cortina metálica de la oficina de arriba sigue cerrada a cal y canto. El encargado no va a disparar un solo cartucho por vos, y no tenés a nadie cubriéndote la espalda. Los otros <b>dos infectados</b> entran a la vez por izquierda y derecha antes de que puedas volver a levantar la guardia. El de la izquierda te derriba contra una pila de bloques; el segundo cae directo sobre tu garganta.<br><br>
            Enemistarte con el único ser humano armado del playón estando ${p("solo", "sola")} fue tu sentencia.`;
        },
        opciones: [
            {
                texto: () => `«Nadie aguanta ${p("solo", "sola")} haciéndose enemigos a los tiros... Si tan solo pudieras volver el tiempo atrás...»`,
                destino: "cap2_corralon_dialogo",
                accion: () => {
                    if (stats.flags.cap2_trato_raul) {
                        stats.culpa = Math.max(0, stats.culpa - 15);
                        stats.moral += 10;
                        stats.temerario = Math.max(0, stats.temerario - 1);
                        delete stats.flags.cap2_trato_raul;
                    }
                    stats.raul_hostil = false;
                    stats.vecinos_contacto = false;
                    stats.contacto_barrio = "ninguno";
                    stats.uso_segunda_oportunidad = false;
                    stats.metodo_corralon = "";
                }
            }
        ]
    },

    cap2_corralon_post_impacto: {
        nuevaPagina: true,
        musica: "cap2_combate_qte.mp3",
        accion: () => {
            if (stats.metodo_corralon === "pala" && stats.uso_segunda_oportunidad) {
                aplicarUnaVez("cap2_dano_corralon_pala", () => {
                    stats.salud = Math.max(10, stats.salud - 10);
                });
            }
            if (stats.raul_hostil && !stats.aliados.enzo && stats.aliados.sofia) {
                aplicarUnaVez("cap2_dano_corralon_hostil", () => {
                    stats.salud = Math.max(10, stats.salud - 10);
                });
            }
        },
        texto: () => {
            const arma = obtenerArmaCuerpoCap2();
            if (stats.metodo_corralon === "pistola") {
                return `El estampido de la <b>9mm</b> retumba entre las paredes del corralón. El retroceso te sacude las muñecas, pero el tiro entra seco y frena al infectado en el aire, desplomándolo a un metro de tus zapatillas.`;
            }
            if (stats.metodo_corralon === "melee" && stats.prota === "m") {
                return `La postura de karate te afirma los pies sobre el hormigón. Girás la cadera y descargás <b>${arma.texto}</b> con un golpe seco y brutal que le revienta el cráneo en el aire, tirándolo contra la pila de ladrillos.`;
            }
            if (stats.metodo_corralon === "melee" && stats.prota === "f") {
                return `Tu entrenamiento de <b>cinturón azul de karate</b> entra en automático: no vas al choque de fuerza bruta, apostás al juego de piernas y la precisión. Te deslizás medio paso en diagonal para dejar pasar sus garras, aprovechás su propio envión para descargar <b>${arma.texto}</b> directo en su sien y lo mandás de boca contra las estibas.`;
            }
            const raspadura = stats.uso_segunda_oportunidad
                ? ` En el apuro, un raspón fuerte contra el borde de una chapa te deja ${p("golpeado", "golpeada")} en el antebrazo, pero aguantás de pie.`
                : "";
            return `Manoteás la <b>pala de punta</b> apoyada contra la arena y usás la distancia de guardia de karate para frenarlo de lleno con el filo metálico en la cara, mandándolo hacia atrás sobre el cemento.${raspadura}`;
        },
        opciones: () => {
            const disparaRaul = stats.vecinos_contacto && !(stats.uso_segunda_oportunidad && stats.aliados.enzo);
            return [
                {
                    texto: disparaRaul
                        ? "¡Agacharte, el resto se te viene encima!"
                        : "¡Frenar al resto antes de que te cierren!",
                    destino: "cap2_corralon_post_impacto_resto",
                    efecto: disparaRaul ? "escopeta" : "golpe"
                }
            ];
        }
    },

    cap2_corralon_post_impacto_resto: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_combate_qte.mp3",
        texto: () => {
            let resto = "";
            if (stats.vecinos_contacto && stats.uso_segunda_oportunidad) {
                resto = stats.aliados.enzo
                    ? `A dos metros, <b>Enzo</b> termina de bajar al último de un palazo seco al pecho contra la pila de bloques.`
                    : `Desde la oficina superior, <b>Don Raúl</b> descarga el segundo caño —<i>¡BOOOOM!</i>— y limpia el playón antes de que el último alcance la camioneta.`;
            } else if (stats.vecinos_contacto && !stats.uso_segunda_oportunidad) {
                if (stats.aliados.enzo) {
                    resto = `<b>Enzo</b> frena al segundo de un palazo brutal contra las estibas mientras, desde arriba, <b>Don Raúl</b> abre la ventana y barre al tercero de un escopetazo seco —<i>¡BOOOOM!</i>—.`;
                } else if (stats.aliados.sofia) {
                    resto = `<b>Sofía</b> traba al segundo tirándole encima una escalera metálica mientras <b>Don Raúl</b> vacía los dos caños desde la ventana —<i>¡BOOOOM! ¡BOOOOM!</i>— despejando el playón.`;
                } else {
                    resto = `Antes de que los otros dos te cierren el paso, <b>Don Raúl</b> asoma desde la oficina y descarga los dos caños seguidos —<i>¡BOOOOM! ¡BOOOOM!</i>—, limpiando el playón por completo.`;
                }
            } else {
                const apoyo = stats.aliados.enzo
                    ? `<b>Enzo</b> se planta a tu espalda con una pala ancha y frena al segundo contra el guardabarros mientras vos terminás de neutralizar al tercero.`
                    : `<b>Sofía</b> hace rodar un tambor vacío contra las piernas del segundo, dándote el segundo exacto para bajar a los dos con un tirón duro en las costillas.`;
                resto = `La ventana de la oficina de arriba sigue cerrada a cal y canto; el encargado no dispara un solo tiro. ${apoyo}`;
            }

            return `${resto}<br><br>
            El pitido en tus oídos y la respiración agitada te martillan las sienes. El estruendo del combate acaba de encender un faro sobre Quaranta: a tres cuadras ya se escuchan nuevos chillidos subiendo hacia la 213.<br><br>
            Tenés <b>diez segundos reales</b> antes de que lleguen más. La mitad de los bloques, el alambre y las chapas ya están arriba de la camioneta; al costado quedaron las bolsas de cemento y las herramientas pesadas.`;
        },
        opciones: [
            {
                texto: "Aguantar 10 segundos y subir el cemento",
                destino: "cap2_corralon_escape",
                accion: () => {
                    stats.materiales_corralon = "completo";
                    aplicarUnaVez("cap2_carga_corralon_dec", () => {
                        stats.combate += 10;
                        stats.asedio += 5;
                        stats.temerario += 1;
                    });
                }
            },
            {
                texto: "Cerrar la caja ya y rajar con lo cargado",
                destino: "cap2_corralon_escape",
                accion: () => {
                    stats.materiales_corralon = "parcial";
                    aplicarUnaVez("cap2_carga_corralon_dec", () => {
                        stats.estrategia += 5;
                        stats.prudente += 1;
                    });
                }
            }
        ]
    },

    cap2_corralon_escape: {
        nuevaPagina: true,
        musica: "cap2_combate_qte.mp3",
        texto: () => {
            let salida = "";
            if (stats.materiales_corralon === "completo") {
                salida = sSal(
                    `A pura adrenalina levantás las cuatro bolsas de cemento, los postes y la pala extra, los tirás en la caja trasera y cerrás la compuerta de un golpe justo cuando las primeras sombras doblan por la esquina de la 213. Subís de un salto y salís arando cemento por el portón.`,
                    `A pura adrenalina levantan las cuatro bolsas de cemento, los postes y la pala extra, los tiran en la caja trasera y cierran la compuerta de un golpe justo cuando las primeras sombras doblan por la esquina de la 213. Suben de un salto y salen arando cemento por el portón.`
                );
            } else {
                salida = sSal(
                    `No regalás un segundo más: cerrás la puerta de golpe sin mirar atrás y salís ${p("disparado", "disparada")} hacia Quaranta antes de que la nueva jauría alcance el portón.`,
                    `—¡Arriba, nos vamos con lo que hay! —gritás. Cierran las puertas sin mirar atrás y salen disparados hacia Quaranta antes de que la nueva jauría alcance el portón.`
                );
            }

            const espejo = stats.vecinos_contacto
                ? `Por el espejo retrovisor alcanzás a ver a <b>Don Raúl</b> levantando la mano desde la ventana de arriba en señal de despedida antes de volver a bajar la cortina metálica.`
                : `Por el espejo retrovisor solo ves la cortina cerrada del corralón en un silencio rencoroso.`;

            return `${salida} ${espejo}`;
        },
        opciones: [
            {
                texto: "Cortar por los caminos internos a Aeroclub",
                destino: "cap2_corralon_regreso_kurupi"
            }
        ]
    },

    cap2_corralon_regreso_kurupi: {
        nuevaPagina: true,
        musica: "cap2_siesta_chicharras.mp3",
        accion: () => {
            stats.cuaderno_entradas.kurupi = true;
        },
        texto: () => {
            const vistaBarro = stats.aliados.enzo
                ? `<b>Enzo</b> saca la cabeza por la ventanilla para chequear si la rueda pasa limpia por el borde del barro... y se queda helado de golpe. —Pará, profe... frená un segundo. Mirá el barro al costado de la zanja.`
                : `Al inclinar la cabeza para calcular el borde de la zanja y esquivar la rama caída, tu vista se clava en la tierra colorada blanda junto al pastizal.`;

            return `<b>Viernes, 13:50 hs. Caminos internos de tierra rumbo a Aeroclub.</b><br><br>
            El regreso ${sSal("te", "los")} agarra arrancando la <b>siesta misionera</b>. El cielo está blanco de tanto calor, el aire vibra sobre la tierra colorada y las chicharras zumban sin parar desde los mangos y los bananales que bordean la zanja del arroyo, a cuatro cuadras de tu casa.<br><br>
            Tenés que bajar la velocidad casi a paso de hombre en una curva donde un gajo grueso de paraíso cayó cruzando media calle de tierra, justo al lado de un barrial húmedo que todavía no terminó de secar de la lluvia del miércoles.<br><br>
            ${vistaBarro}`;
        },
        opciones: [{ texto: "Mirar de cerca el barro...", destino: "cap2_corralon_kurupi_huellas" }]
    },

    cap2_corralon_kurupi_huellas: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_siesta_chicharras.mp3",
        texto: `Hay una hilera de <b>huellas descalzas profundas y frescas</b>, saliendo de entre los yuyales del borde del arroyo. A simple vista parece que alguien caminó hacia adentro del bananal, alejándose del barrio. Pero cuando mirás el dibujo hundido en el barro húmedo dos segundos más, se te enfría la espalda entera: el talón está marcado hacia adelante y los cinco dedos clavados con fuerza hacia atrás, empujando en dirección a la calle. <b>Los pies están girados al revés.</b><br><br>
        Te acordás de golpe de una de las leyendas que todavía tenías en blanco en el cuaderno: <b>el Kurupí</b>, el cazador brutal de los bordes del monte y las zanjas. No se estaba alejando hacia el arroyo. Acababa de cruzar hacia el lado de las casas... y el barro alrededor del borde de las huellas todavía está brillante, recién aplastado.<br><br>
        A menos de diez metros, adentro del yuyal alto que bordea el tejido de una casa abandonada, una rama gruesa cruje despacio con un peso que no corresponde a ningún perro. No hay gritos ni aullidos. Solo el silencio tenso de algo agazapado esperando a que alguien se baje a mirar.`,
        opciones: [
            {
                texto: "Pisar el acelerador y no regalar un segundo",
                destino: "cap8_portada",
                accion: () => {
                    aplicarUnaVez("cap2_reaccion_kurupi", () => {
                        stats.estrategia += 10;
                        stats.prudente += 1;
                    });
                }
            },
            {
                texto: "Seguir el rastro dos metros antes de acelerar",
                destino: "cap8_portada",
                accion: () => {
                    stats.flags.kurupi_avistado = true;
                    aplicarUnaVez("cap2_reaccion_kurupi", () => {
                        stats.estrategia += 5;
                        stats.temerario += 1;
                    });
                }
            }
        ]
    }
});

// ============================================================================
// BLOQUE 3B: RAMA B — CHANGOMÁS Y FARMACIA (AV. 213 Y CABO DE HORNOS)
// ============================================================================
Object.assign(escenas, {
    cap2_mayorista_llegada: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            let llegada = "";
            if (stats.vehiculo === "fiorino" || stats.vehiculo === "f100") {
                const nomVeh = stats.vehiculo === "fiorino" ? "Fiorino" : "F-100";
                llegada = `${sSal("Bajás", "Bajan")} despacio por la <b>213</b> sorteando un par de autos abandonados con las balizas ya muertas. A diez cuadras de tu casa, en la esquina con <b>Cabo de Hornos</b>, se levanta la mole gris del <b>ChangoMás</b>. ${sSal("Estacionás", "Estacionan")} la <b>${nomVeh}</b> de culata cerca de la playa techada, lista para salir de frente si la cosa se pudre.`;
            } else if (stats.vehiculo === "rouser" || stats.vehiculo === "zanella") {
                const nomVeh = stats.vehiculo === "rouser" ? "Rouser P150" : "Zanella 110";
                llegada = `Salís por la <b>213</b> esquivando bolsas rotas y cables caídos hasta la esquina con <b>Cabo de Hornos</b>. Dejás la <b>${nomVeh}</b> semioculta detrás de una columna de la playa techada del <b>ChangoMás</b>, en posición de salida rápida.`;
            } else {
                llegada = `Caminás las diez cuadras desde Aeroclub ${p("pegado", "pegada")} a los tapiales de la <b>213</b> con el corazón en la garganta hasta llegar a <b>Cabo de Hornos</b>. El playón inmenso del <b>ChangoMás</b> está sembrado de changuitos volcados, zapatillas perdidas y paquetes aplastados. Si cargás bien un changuito y mochilas, podés arrastrar agua y comida de vuelta por la calle de tierra.`;
            }

            let alertaFarmacia = "";
            if (stats.aliados.sofia) {
                const gestoSofia = stats.linterna
                    ? `apunta la mirada hacia el mostrador de la farmacia`
                    : `prende apenas su linterna hacia el piso`;
                alertaFarmacia = `<b>Sofía</b> ${gestoSofia} y te frena del brazo: —Profe, mirá debajo de la puerta de la farmacia. Hay un hilo de luz de linterna moviéndose adentro. No estamos solos.`;
            } else if (stats.aliados.enzo) {
                alertaFarmacia = `<b>Enzo</b> señala el vidrio roto de la farmacia en voz baja: —Profe, ahí adentro hay alguien alumbrando bajito. Y no parece un bicho, está abriendo cajones.`;
            } else {
                alertaFarmacia = `Al pasar frente a la farmacia interna, un reflejo chico de luz blanca rebota contra los estantes de remedios del fondo. Alguien está revisando las cajas detrás del mostrador.`;
            }

            return `<b>Viernes, 11:00 hs. Esquina de Avenida 213 y Avenida Cabo de Hornos, Posadas.</b><br><br>
            ${llegada}<br><br>
            El frente vidriado del mayorista está reventado en dos tramos. Anoche hubo saqueo desesperado, pero el salón es tan gigantesco que la oscuridad adentro intimida más que la calle: sin luz eléctrica, diez metros pasando las cajas registradoras el edificio se convierte en una boca negra y profunda.<br><br>
            Apenas cruzás el umbral entre vidrios molidos, te golpea el olor. El calor de noviembre sin aire acondicionado ni heladeras ya empezó a descomponer las carnicerías y los lácteos del fondo: un tufo agrio, dulce y pesado que te revuelve el estómago.<br><br>
            A la izquierda de la línea de cajas, detrás de un blindex astillado pero todavía en pie, está la <b>farmacia interna</b>. Y hacia el fondo oscuro, detrás de las góndolas volcadas de gaseosas, sabés que están los palets de <b>bidones de agua mineral, arroz, fideos, latas y pilas</b>.<br><br>
            ${alertaFarmacia}`;
        },
        opciones: [
            {
                texto: "Golpear suave el vidrio y avisar antes de entrar",
                destino: "cap2_mayorista_encuentro",
                accion: () => {
                    stats.flags.mayorista_aviso = true;
                    aplicarUnaVez("cap2_mayorista_ingreso", () => {
                        stats.estrategia += 5;
                        stats.moral += 5;
                        stats.prudente += 1;
                    });
                }
            },
            {
                texto: "Rodear en silencio y espiar quiénes son",
                destino: "cap2_mayorista_encuentro",
                accion: () => {
                    stats.flags.mayorista_aviso = false;
                    aplicarUnaVez("cap2_mayorista_ingreso", () => {
                        stats.agilidad += 5;
                        stats.temerario += 1;
                    });
                }
            }
        ]
    },

    cap2_mayorista_encuentro: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            const apertura = stats.flags.mayorista_aviso
                ? `Golpeás suave el vidrio roto y hablás en voz baja y clara: «Tranquilos, ${sSal(`soy ${p("vecino", "vecina")} del Aeroclub. No vengo`, "somos vecinos del Aeroclub. No venimos")} a sacarles nada». La luz de la linterna se apaga al instante. Durante cinco segundos eternos solo se escucha el crujido de unos blíster de pastillas aplastándose bajo una zapatilla.`
                : `Apenas apoyás el peso sobre una esquirla de vidrio junto al marco, el chasquido seco te delata. La luz del fondo se apaga de golpe y una sombra se planta detrás del mostrador.`;

            const reaccionPareja = stats.flags.mayorista_aviso
                ? `La enfermera le toca el brazo a su marido para que baje un poco la hoja al ver que no avanzás con violencia. —${sSal(`Es ${p("un vecino", "una vecina")}`, "Son vecinos")}, bajá eso un segundo... ¿de dónde ${sSal("venís", "vienen")}?`
                : `El hombre mantiene el cuchillo firme hacia adelante, respirando agitado. —¿Quién carajo sos? ¡Si venís a sacarnos los remedios te vas a llevar un tajo!`;

            return `${apertura}<br><br>
            —¡${p("Quieto", "Quieta")} ahí! ¡Un paso más y te clavo esto en el cuello! —escupe una voz masculina tensa desde la penumbra.<br><br>
            Un segundo después, el haz de una linterna chica se vuelve a prender apuntando al piso para no encandilar de lleno, revelando a dos personas. Un hombre de unos treinta y cinco años empuñando un <b>cuchillo de carnicero</b> con la mano temblando, parado delante de una mujer de su misma edad que todavía lleva puesta la <b>chaquetilla azul manchada de enfermera</b> y dos mochilas llenas de cajas de antibióticos, vendas y gasas.<br><br>
            ${reaccionPareja}`;
        },
        opciones: [{ texto: "Levantar las manos y presentarte", destino: "cap2_mayorista_silvina" }]
    },

    cap2_mayorista_silvina: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            stats.pista_rabia_mortal = true;
        },
        texto: () => {
            const reaccionRabia = stats.aliados.sofia
                ? `<b>Sofía</b> te mira de reojo con un escalofrío de alivio frío: —Profe... tenía razón. Si aguantamos encerrados, los infectados comunes se mueren solos.`
                : `La confirmación médica te cae como un balde de agua helada y esperanza a la vez: <b>la hipótesis de la mañana es real</b>. Los infectados comunes no van a durar semanas.`;

            return `Levantás las manos un segundo para que vean que sos un ser humano sano y en sus cabales.<br><br>
            —Tranquilos. Me llamo <b>${nombreProta()}</b>, soy docente, vivo a diez cuadras de acá en el Aeroclub —decís en voz baja para no levantar eco hacia el salón oscuro—. ${sCasa("Necesito", "Necesitamos")} agua, comida y algo de botiquín. No ${sSal("vengo", "venimos")} a pelear con gente viva.<br><br>
            La enfermera suelta todo el aire contenido y baja apenas los hombros. —Soy <b>Silvina</b>, trabajo en el hospital —dice rápido, señalando al hombre que recién ahora afloja un poco el brazo—. Él es <b>Martín</b>, mi marido. Anoche cayó el Madariaga en menos de una hora. Los sanatorios, las comisarías... todo. Dicen que ya murió más de la mitad de la ciudad y nadie sabe si del otro lado del río o en Buenos Aires queda alguien en pie.<br><br>
            Silvina señala con el haz de la linterna un rincón oscuro detrás de la segunda góndola de la farmacia. Tirado boca abajo entre cajas de remedios caídas hay un cuerpo inmóvil con el uniforme de seguridad del supermercado.<br><br>
            —Ese guardia estaba infectado cuando entramos al salón hace media hora —murmura Silvina, y su tono clínico de enfermera te eriza la piel—. No lo matamos nosotros. Lo vimos correr dos metros, caer vomitando <b>sangre negra y bilis</b>, con las venas del cuello reventadas, los ojos hemorrágicos y las uñas partidas... y <b>se murió solo en el piso</b>. Falla orgánica masiva y deshidratación extrema. Lo que sea que los contagió les está quemando el cuerpo en días.<br><br>
            ${reaccionRabia}<br><br>
            Silvina mira las pocas estanterías que quedan sin saquear atrás del mostrador: quedan dos cajas intactas de antibióticos, suero, gasas y cuatro bidones de agua potable que Martín había apartado junto a la puerta trasera de la farmacia.<br><br>
            —Nosotros vivimos a seis cuadras, para el lado de la 213 —dice Martín mirando de reojo el salón oscuro—. Si ${sSal("querés", "quieren")}, nos repartimos lo que queda acá y vamos juntos a nuestra manzana; tenemos casa de material y somos más ojos para hacer guardia.<br><br>
            Mirás a los ojos a Martín y a Silvina. Tenés que decidir cómo cerrás este encuentro antes de cruzar hacia los palets de comida del salón.`;
        },
        opciones: () => [
            {
                texto: "Repartir en paz y dejar las puertas abiertas en Aeroclub",
                destino: "cap2_mayorista_carga",
                accion: () => {
                    stats.vecinos_contacto = true;
                    stats.contacto_barrio = "silvina_martin";
                    stats.enfermera_hostil = false;
                    stats.medicamentos_cap2 = true;
                    aplicarUnaVez("cap2_trato_silvina", () => {
                        stats.moral += 10;
                        stats.estrategia += 5;
                        stats.prudente += 1;
                    });
                }
            },
            {
                texto: "Mostrar la 9mm y exigir los bidones y remedios",
                destino: "cap2_mayorista_carga",
                bloqueada: !stats.pistola,
                motivoBloqueo: "No tenés la pistola 9mm",
                accion: () => {
                    stats.enfermera_hostil = true;
                    stats.vecinos_contacto = false;
                    stats.contacto_barrio = "ninguno";
                    stats.medicamentos_cap2 = true;
                    aplicarUnaVez("cap2_trato_silvina", () => {
                        stats.culpa += 15;
                        stats.moral -= 15;
                        stats.temerario += 1;
                    });
                }
            }
        ]
    },

    cap2_mayorista_carga: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        texto: () => {
            let resolucion = "";

            if (stats.vecinos_contacto) {
                const modoCarga = stats.vehiculo === "pie"
                    ? `en un changuito metálico y en las mochilas`
                    : `en un changuito metálico para acercar todo hasta la salida`;
                resolucion = `Silvina asiente con una sonrisa breve, cansada, sin rencor. Todavía nadie quiere soltar su propio techo mientras siga en pie. En dos minutos dividen de forma justa los <b>antibióticos, analgésicos, gasas, suero y los bidones de agua</b> del fondo de la farmacia.<br><br>
                —Vamos a cruzar al pasillo de las latas y los fideos antes de rajar —te avisa Martín, apretando su cuchillo con la mirada fija en la oscuridad del salón—. Si vamos juntos cubriendo los pasillos salimos más rápido.<br><br>
                Salen en bloque hacia el pasillo central de almacén, cargando bolsas de arroz, fideos, latas de conserva, pilas y bidones de agua de seis litros ${modoCarga}.`;
            } else {
                const insulto = stats.prota === "m" ? "hijo de puta" : "hija de puta";
                const soloEstado = sSal(`completamente ${p("solo", "sola")}`, `sin nadie más cubriendo las espaldas`);
                resolucion = `El rostro de Martín se pone blanco de rabia impotente al ver el cañón oscuro de la <b>9mm</b>. Silvina le agarra la muñeca para que no haga una locura.<br><br>
                —Tomá los bidones y las cajas, ${insulto} —escupe Martín dejando caer dos cajas de remedios sobre el mostrador—. Ojalá te sirvan cuando te quedes ${p("solo", "sola")} allá afuera.<br><br>
                Retroceden rápido por la puerta trasera de servicio de la farmacia y cierran el pestillo metálico desde el otro lado, dejándote el botín entero pero ${soloEstado} frente al salón oscuro. ${sSal("Cargás los remedios y salís", "Cargan los remedios y salen")} hacia las góndolas de almacén para juntar agua, latas y comida seca a las apuradas.`;
            }

            return `${resolucion}<br><br>
            El salón del ChangoMás está en una penumbra espesa, cortada apenas por los chorros de luz blanca que entran desde las vidrieras rotas del frente. El olor a carne podrida te cierra la garganta.<br><br>
            Justo cuando levantás dos packs de botellas de agua y latas de conserva del estante inferior, una góndola torcida de enfrente cede con un chirrido metálico seco y vuelca una docena de frascos de vidrio y latas contra las baldosas.`;
        },
        opciones: [
            {
                texto: "¡Intentar frenar los frascos!",
                destino: "cap2_mayorista_carga_ruido",
                efecto: "vidrio"
            }
        ]
    },

    cap2_mayorista_carga_ruido: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_combate_qte.mp3",
        texto: () => {
            const hayGrupoEnPasillo = stats.vecinos_contacto || hayAliadosSalidaCap2();
            return `<i>¡CRAAASH! ¡CLING-CLING-CLING!</i><br><br>
            El estruendo rebota contra el techo altísimo del galpón como un disparo.<br><br>
            Al segundo siguiente, desde la boca negra del fondo de la carnicería y los depósitos llegan tres chillidos húmedos y rabiosos. Pasos frenéticos raspan el piso cerámico deslizándose entre los frascos rotos. <b>Tres infectados</b> salen disparados por el pasillo estrecho de las góndolas directo hacia donde ${hayGrupoEnPasillo ? "están" : "estás"} cargando.`;
        },
        opciones: [
            {
                texto: "¡REACCIONAR YA!",
                destino: "cap2_mayorista_qte_1"
            }
        ]
    },

    cap2_mayorista_qte_1: {
        nuevaPagina: true,
        musica: "cap2_combate_qte.mp3",
        temporizadorMs: 5000,
        alExpirar: () => stats.vecinos_contacto ? "cap2_mayorista_segunda_oportunidad" : "cap2_mayorista_muerte_tiempo",
        texto: `<div style="text-align:center;">
            <b style="color:#ff3b3b; font-size:1.5rem;">¡TENÉS 5 SEGUNDOS!</b><br><br>
            Entre vidrios rotos y penumbra, el primero salta por encima del changuito volcado directo hacia tu cara.
        </div>`,
        opciones: () => {
            const botones = [];
            const arma = obtenerArmaCuerpoCap2();
            const destinoGolpe = () => (stats.enfermera_hostil && !stats.aliados.enzo && !stats.aliados.sofia)
                ? "cap2_mayorista_muerte_solo"
                : "cap2_mayorista_post_impacto";

            if (arma.tiene) {
                botones.push({
                    texto: `LEVANTAR ${arma.boton} Y GOLPEAR`,
                    efecto: "golpe",
                    destino: destinoGolpe,
                    accion: () => {
                        stats.metodo_mayorista = "melee";
                        stats.uso_segunda_oportunidad_may = false;
                    }
                });
            } else {
                botones.push({
                    texto: "MANOTEAR UNA BARRA DE GÓNDOLA Y FRENARLO",
                    efecto: "golpe",
                    destino: destinoGolpe,
                    accion: () => {
                        stats.metodo_mayorista = "barra";
                        stats.uso_segunda_oportunidad_may = false;
                    }
                });
            }

            if (stats.pistola) {
                botones.push({
                    texto: "SACAR LA 9MM, APUNTAR Y ¡DISPARAR!",
                    efecto: "disparo",
                    destino: destinoGolpe,
                    accion: () => {
                        stats.metodo_mayorista = "pistola";
                        stats.uso_segunda_oportunidad_may = false;
                    }
                });
            }

            return botones;
        }
    },

    cap2_mayorista_segunda_oportunidad: {
        nuevaPagina: true,
        musica: "cap2_combate_qte.mp3",
        efectoEntrada: "golpe",
        retardoQteMs: 3000,
        temporizadorMs: 5000,
        alExpirar: "cap2_mayorista_muerte_tiempo",
        texto: () => `<div style="text-align:center; font-size:1.2rem; line-height:1.45;">
            <b style="color:#c4995c; font-size:1.6rem;"><i>¡CLAAANG!</i></b><br>
            <b>Martín</b> embiste de costado con un changuito cargado y aplasta al primero contra la esquina de acero de la góndola, dejándolo inmóvil bajo el carro.<br>
            —¡Ahora, <b>${nombreProta()}</b>, el de atrás te salta encima! —grita.<br><br>
            <b style="color:#ff3b3b; font-size:1.35rem;">¡OTROS 5 SEGUNDOS!</b> El segundo ya está sobre vos.
        </div>`,
        opciones: () => {
            const botones = [];
            const arma = obtenerArmaCuerpoCap2();

            if (arma.tiene) {
                botones.push({
                    texto: `LEVANTAR ${arma.boton} Y GOLPEAR`,
                    efecto: "golpe",
                    destino: "cap2_mayorista_post_impacto",
                    accion: () => {
                        stats.metodo_mayorista = "melee";
                        stats.uso_segunda_oportunidad_may = true;
                    }
                });
            } else {
                botones.push({
                    texto: "MANOTEAR LA BARRA DE GÓNDOLA Y FRENARLO",
                    efecto: "golpe",
                    destino: "cap2_mayorista_post_impacto",
                    accion: () => {
                        stats.metodo_mayorista = "barra";
                        stats.uso_segunda_oportunidad_may = true;
                    }
                });
            }

            if (stats.pistola) {
                botones.push({
                    texto: "SACAR LA 9MM, APUNTAR Y ¡DISPARAR!",
                    efecto: "disparo",
                    destino: "cap2_mayorista_post_impacto",
                    accion: () => {
                        stats.metodo_mayorista = "pistola";
                        stats.uso_segunda_oportunidad_may = true;
                    }
                });
            }

            return botones;
        }
    },

    cap2_mayorista_muerte_tiempo: {
        nuevaPagina: true,
        esMuerte: true,
        texto: () => `Dudás medio segundo de más en el pasillo oscuro.<br><br>
        La bestia cae de lleno sobre tus hombros, tirándote de espaldas sobre los frascos partidos. El vidrio te corta la espalda mientras unas uñas negras y astilladas se hunden limpias en tu cuello. El aire podrido del supermercado desaparece detrás de un zumbido rojo que te revienta los tímpanos.
        <div class="cuenta-infeccion-vertical">
            <span class="paso-cuenta p1">Uno...</span>
            <span class="paso-cuenta p2">Dos...</span>
            <span class="paso-cuenta p3">Tres...</span>
            <span class="paso-cuenta p4">Cuatro...</span>
            <span class="paso-cuenta p5">Cinco.</span>
        </div>
        Cuando tu cuerpo vuelve a levantarse entre las góndolas, ya no queda nada de <b>${nombreProta()}</b>.`,
        opciones: [
            {
                texto: "«Cinco segundos en la oscuridad son la diferencia entre vivir y morir... Si tan solo pudieras volver el tiempo atrás...»",
                destino: "cap2_mayorista_carga",
                accion: () => {
                    stats.uso_segunda_oportunidad_may = false;
                    stats.metodo_mayorista = "";
                }
            }
        ]
    },

    cap2_mayorista_muerte_solo: {
        nuevaPagina: true,
        esMuerte: true,
        texto: () => {
            const arma = obtenerArmaCuerpoCap2();
            const nomArma = stats.metodo_mayorista === "barra" ? "la barra metálica" : (arma.texto || "tu arma");
            let golpe1 = "";

            if (stats.metodo_mayorista === "pistola") {
                golpe1 = `El fogonazo de la <b>9mm</b> ilumina el pasillo medio segundo y el tiro seca al primero en el aire, tirándolo entre latas aplastadas.`;
            } else if (stats.prota === "m") {
                golpe1 = `Descargás <b>${nomArma}</b> de lleno sobre el cráneo del primero haciéndolo caer contra el estante.`;
            } else {
                golpe1 = `Tu reflejo de karate te hace esquivar el zarpazo en diagonal y clavar <b>${nomArma}</b> limpio en la sien del primero.`;
            }

            return `${golpe1}<br><br>
            Pero en un pasillo angosto de góndolas no tenés espacio para retroceder ni nadie que te cubra el flanco. La puerta trasera de la farmacia sigue trabada desde el otro lado por la pareja a la que apuntaste hace cinco minutos.<br><br>
            Los otros <b>dos infectados</b> te cierran la salida a la vez: uno salta por arriba del estante volcado y el otro te traba las piernas desde abajo. Intentás zafar usando el entrenamiento del tatami, pero el piso resbaloso de aceite y vidrio partido te traiciona. Te tiran contra las baldosas y sus mandíbulas se cierran sobre tu garganta en la oscuridad.`;
        },
        opciones: [
            {
                texto: () => `«Dejar enemigos atrás estando ${p("solo", "sola")} te cierra todas las salidas... Si tan solo pudieras volver el tiempo atrás...»`,
                destino: "cap2_mayorista_silvina",
                accion: () => {
                    if (stats.flags.cap2_trato_silvina) {
                        stats.culpa = Math.max(0, stats.culpa - 15);
                        stats.moral += 15;
                        stats.temerario = Math.max(0, stats.temerario - 1);
                        delete stats.flags.cap2_trato_silvina;
                    }
                    stats.enfermera_hostil = false;
                    stats.vecinos_contacto = false;
                    stats.contacto_barrio = "ninguno";
                    stats.medicamentos_cap2 = false;
                    stats.uso_segunda_oportunidad_may = false;
                    stats.metodo_mayorista = "";
                }
            }
        ]
    },

    cap2_mayorista_post_impacto: {
        nuevaPagina: true,
        musica: "cap2_combate_qte.mp3",
        accion: () => {
            if (stats.metodo_mayorista === "barra" && stats.uso_segunda_oportunidad_may) {
                aplicarUnaVez("cap2_dano_mayorista_barra", () => {
                    stats.salud = Math.max(10, stats.salud - 10);
                });
            }
            if (stats.enfermera_hostil && !stats.aliados.enzo && stats.aliados.sofia) {
                aplicarUnaVez("cap2_dano_mayorista_hostil", () => {
                    stats.salud = Math.max(10, stats.salud - 10);
                });
            }
        },
        texto: () => {
            const arma = obtenerArmaCuerpoCap2();
            let miGolpe = "";

            if (stats.metodo_mayorista === "pistola") {
                miGolpe = `El estampido de la <b>9mm</b> retumba como un cañonazo bajo el techo metálico del ChangoMás. El fogonazo blanco ilumina por una fracción de segundo los ojos inyectados en sangre del atacante justo cuando el plomo lo frena seco sobre las baldosas.`;
            } else if (stats.metodo_mayorista === "melee" && stats.prota === "m") {
                miGolpe = `Plantás los pies evitando los vidrios rotos, girás la cadera como en el tatami y descargás <b>${arma.texto}</b> con un golpe seco y brutal que parte la mandíbula del primero y lo manda de espalda contra la góndola metálica.`;
            } else if (stats.metodo_mayorista === "melee" && stats.prota === "f") {
                miGolpe = `Tu entrenamiento de <b>cinturón azul de karate</b> entra en automático: el pasillo es angosto, así que no chocás de frente. Girás el torso en diagonal para dejar pasar el zarpazo por centímetros, aprovechás su propio envión para descargar <b>${arma.texto}</b> con precisión letal en su sien y lo mandás de cabeza contra el estante inferior.`;
            } else {
                const corte = stats.uso_segunda_oportunidad_may
                    ? ` Al apoyarte en el apuro, un vidrio del piso te abre un corte molesto en el brazo, pero seguís firme.`
                    : "";
                miGolpe = `Levantás una <b>barra de acero de góndola</b> del piso y aplicás la distancia exacta de guardia de karate para frenarlo de lleno en el rostro, haciéndolo rebotar contra un palet de gaseosas.${corte}`;
            }

            let resto = "";
            if (stats.vecinos_contacto && stats.uso_segunda_oportunidad_may) {
                const quienTraba = hayAliadosSalidaCap2()
                    ? `${listarAliadosSalidaCap2()} le traban los brazos`
                    : `vos le trabás los brazos`;
                resto = `<b>Martín</b> se recupera del golpe y hunde su cuchillo de carnicero en la base del cráneo del último mientras ${quienTraba} contra el changuito volcado.`;
            } else if (stats.vecinos_contacto && !stats.uso_segunda_oportunidad_may) {
                if (stats.aliados.enzo) {
                    resto = `<b>Enzo</b> baja al segundo con un golpe brutal contra la góndola mientras <b>Martín</b> frena al tercero con el cuchillo de carnicero y Silvina les grita que la salida está libre.`;
                } else if (stats.aliados.sofia) {
                    resto = `<b>Martín</b> embiste al segundo con el changuito metálico y lo remata en el piso mientras <b>Sofía</b> le revolea una caja pesada de latas al tercero para que lo liquides.`;
                } else {
                    resto = `<b>Martín</b> embiste al segundo con el changuito metálico y lo remata en el piso, dejándote el ángulo limpio para bajar al tercero de un solo golpe.`;
                }
            } else {
                const apoyo = stats.aliados.enzo
                    ? `<b>Enzo</b> se planta a tu espalda volcando media góndola encima del segundo y abriéndote espacio para bajar al tercero.`
                    : `<b>Sofía</b> desliza un carro metálico contra las piernas del segundo, dándote el segundo exacto para bajar a los dos con un tirón duro en el hombro.`;
                resto = `La puerta de la farmacia sigue trabada. ${apoyo}`;
            }

            return `${miGolpe}<br><br>
            ${resto}<br><br>
            El silencio vuelve de golpe, cortado solo por el goteo de aceite roto en las baldosas. Pero el ruido adentro del galpón ya despertó movimiento en el fondo oscuro del depósito: golpes secos y gruñidos empiezan a acercarse desde la carnicería.<br><br>
            Ya ${sSal("tenés", "tienen")} asegurados los <b>bidones de agua y los remedios</b> en las mochilas y el primer carro. A tres metros, en la góndola de al lado, quedaron intactos los packs grandes de <b>latas de conserva, fideos, arroz, velas y pilas</b> para aguantar semanas.`;
        },
        opciones: [
            {
                texto: "Aguantar 10 segundos y barrer la góndola",
                destino: "cap2_mayorista_escape",
                accion: () => {
                    stats.provisiones_mayorista = "completo";
                    stats.agua_asegurada = true;
                    aplicarUnaVez("cap2_carga_mayorista_dec", () => {
                        stats.suministros += 15;
                        stats.asedio += 5;
                        stats.temerario += 1;
                    });
                }
            },
            {
                texto: "Rajar ya con el agua y los remedios",
                destino: "cap2_mayorista_escape",
                accion: () => {
                    stats.provisiones_mayorista = "parcial";
                    stats.agua_asegurada = true;
                    aplicarUnaVez("cap2_carga_mayorista_dec", () => {
                        stats.suministros += 8;
                        stats.estrategia += 5;
                        stats.prudente += 1;
                    });
                }
            }
        ]
    },

    cap2_mayorista_escape: {
        nuevaPagina: true,
        musica: "cap2_combate_qte.mp3",
        texto: () => {
            const hayGrupoEnSalon = stats.vecinos_contacto || hayAliadosSalidaCap2();
            let salida = "";

            if (stats.provisiones_mayorista === "completo") {
                salida = hayGrupoEnSalon
                    ? `Meten a las brazadas latas de atún, arvejas, paquetes de arroz, cajas de velas y pilas dentro del carro y las mochilas. Apenas doblan por la línea de cajas hacia la playa techada, las primeras sombras rabiosas asoman entre las góndolas que acaban de dejar atrás.`
                    : `Metés a las brazadas latas de atún, arvejas, paquetes de arroz, cajas de velas y pilas dentro del carro y la mochila. Apenas doblás por la línea de cajas hacia la playa techada, las primeras sombras rabiosas asoman entre las góndolas que acabás de dejar atrás.`;
            } else {
                salida = hayGrupoEnSalon
                    ? `—¡Listo, rajamos con el agua y los remedios! —cortás en seco. Salen disparados por entre las cajas registradoras hacia la claridad de la playa techada.`
                    : `No regalás un segundo más: agarrás el agua y los remedios y salís ${p("disparado", "disparada")} por entre las cajas registradoras hacia la claridad de la playa techada.`;
            }

            let despedidaSilvina = "";
            if (stats.vecinos_contacto) {
                const cuidarQuien = estaSoloCasa() ? `Cuidate mucho.` : `Cuidá a tu gente.`;
                despedidaSilvina = `<br><br>Justo antes de cruzar las puertas rotas de salida, <b>Silvina</b> y <b>Martín</b> se desvían hacia su auto estacionado sobre Cabo de Hornos. Silvina te mira un segundo con los ojos húmedos: —Si nos pasa algo allá, caminamos para el Aeroclub, <b>${nombreProta()}</b>. ${cuidarQuien}`;
            }

            return `${salida}${despedidaSilvina}`;
        },
        opciones: [
            {
                texto: "Salir a la playa techada",
                destino: "cap2_mayorista_malavision"
            }
        ]
    },

    cap2_mayorista_malavision: {
        nuevaPagina: true,
        musica: "cap2_malavision_frio.mp3",
        accion: () => {
            stats.cuaderno_entradas.malavision = true;
        },
        texto: () => {
            const reaccionCompa = hayAliadosSalidaCap2()
                ? ` ${listarAliadosSalidaCap2()} ${sonVariosAliadosSalidaCap2() ? "se frenan" : "se frena"} en seco con la piel de gallina y los ojos desorbitados.`
                : "";

            return `${sSal("Salís", "Salen")} a la <b>playa de estacionamiento techada</b> del ChangoMás, donde el techo bajo de chapa corta el sol del mediodía y deja todo envuelto en una penumbra gris.<br><br>
            Y entonces, en pleno mediodía húmedo de noviembre, <b>el calor desaparece de golpe</b>.<br><br>
            No es una brisa fresca. Es un <span class="texto-borroso"><b>frío seco, antinatural</b>, que te corta el sudor en la espalda</span> y te hace ver un hilito blanco de tu propia respiración saliendo de la boca.${reaccionCompa}<br><br>
            Desde el fondo oscuro de la playa techada —junto a las columnas de hormigón que dan hacia la calle lateral— nace un <b>lamento largo, agudo y desgarrador</b>. Empieza como el llanto de una mujer perdida y termina quebrándose en un alarido que te perfora los oídos.<br><br>
            Tu cabeza grita la regla que anotaste esta mañana en el cuaderno: <b>Mala Visión. No respondas. No grites.</b><br><br>
            Pero cuando cargás el último bidón y levantás apenas la vista hacia la penumbra entre las columnas, la ves quieta a treinta metros. <b>Demasiado alta.</b> Casi un metro más alta que cualquier ser humano, extremidades largas y flacas envueltas en harapos empapados, el rostro borrado por completo bajo una mata espesa de pelo negro mojado que no se mueve.`;
        },
        opciones: [
            {
                texto: "Parpadear un segundo...",
                destino: "cap2_mayorista_malavision_voz",
                efecto: "latido"
            }
        ]
    },

    cap2_mayorista_malavision_voz: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_malavision_frio.mp3",
        accion: () => {
            stats.pista_bestias_hablan = true;
        },
        texto: () => {
            const manosSobre = stats.vehiculo === "pie"
                ? `sobre las manijas del carro cargado`
                : `sobre las llaves`;

            return `Parpadeás una sola vez... y está diez metros más cerca, con la cabeza inclinada hacia un costado, estudiándote.<br><br>
            Y entonces pasa algo que te hiela hasta los huesos y te confirma el peor de tus miedos de esta mañana. Debajo de ese velo de pelo negro, el lamento se corta de golpe y sale una <b>voz humana</b>, rota, chillona y burlona —la misma voz de <b>Mía</b> del vivo de San Ignacio— arrastrando las sílabas como si te conociera:<br><br>
            <i>—«...¿Qué pasa, profe? ¿Ya te vas a tu casita de madera? No cierres tan fuerte la puerta...»</i><br><br>
            No es un animal rabioso. <b>Piensa. Habla. Y acaba de verte la cara.</b><br><br>
            El frío te entumece los dedos ${manosSobre}. Sentís el impulso helado de mirar una vez más debajo de ese pelo negro para ver qué tiene en la cara... y el instinto gritándote que salgas de abajo de ese techo hacia la luz del sol ya mismo.`;
        },
        opciones: () => [
            {
                texto: `Bajar la vista y salir ${p("disparado", "disparada")} al sol`,
                destino: "cap8_portada",
                accion: () => {
                    aplicarUnaVez("cap2_reaccion_malavision", () => {
                        stats.estrategia += 10;
                        stats.moral += 5;
                        stats.prudente += 1;
                    });
                }
            },
            {
                texto: "Aguantarle la mirada un segundo al escapar",
                destino: "cap8_portada",
                accion: () => {
                    stats.flags.malavision_desafiada = true;
                    aplicarUnaVez("cap2_reaccion_malavision", () => {
                        stats.moral -= 15;
                        stats.estrategia += 5;
                        stats.temerario += 1;
                    });
                }
            }
        ]
    }
});

// ============================================================================
// BLOQUE 4: CAPÍTULO VIII — LA SIESTA BLANCA (YASÍ, BALANCE Y CIERRE)
// ============================================================================
Object.assign(escenas, {
    cap8_portada: {
        nuevaPagina: true,
        animarOpciones: true,
        musica: "cap2_siesta_chicharras.mp3",
        texto: `<div class="pantalla-capitulo">
            <div class="cap-etiqueta">CAPÍTULO VIII</div>
            <h2 class="cap-titulo">LA SIESTA BLANCA</h2>
            <div class="cap-epigrafe">
                «Cuando el sol de la siesta blanquea el patio y todas las chicharras se callan a la vez, entrá a la casa y no mires hacia los bananales».
            </div>
            <div class="cap-fuente">— Dicho popular de Misiones.</div>
        </div>`,
        opciones: [{ texto: "VOLVER A CASA", destino: "cap2_regreso_trabajo" }]
    },

    cap2_regreso_trabajo: {
        nuevaPagina: true,
        musica: "cap2_siesta_chicharras.mp3",
        texto: () => {
            let llegadaRama = "";

            if (stats.ruta_cap2 === "corralon") {
                const vehMap = {
                    fiorino: "la Fiorino",
                    f100: "la F-100",
                    peugeot504: "la Peugeot 504 de Don Raúl",
                    rouser: "tu Rouser P150",
                    zanella: "tu Zanella 110"
                };
                const nomVeh = vehMap[stats.vehiculo] || "tu transporte";
                const cargaMat = stats.materiales_corralon === "completo"
                    ? `bloques, cemento, chapas, postes y alambre de púa`
                    : `bloques, chapas y alambre de púa`;
                const ecoKurupi = stats.flags.kurupi_avistado
                    ? `Apenas bajás, la silueta baja y musculosa hundiéndose entre las enredaderas a tres cuadras de tu terreno y esas huellas descalzas al revés todavía te pican en la nuca.`
                    : `Apenas bajás, la imagen de esas huellas descalzas al revés en el barro colorado a cuatro cuadras todavía te pica en la nuca.`;

                llegadaRama = `Entrás al terreno con <b>${nomVeh}</b> cargada hasta el tope de <b>${cargaMat}</b>. El motor se apaga con un chasquido metálico caliente. ${ecoKurupi}`;
            } else {
                let vehTexto = "";
                if (stats.vehiculo === "fiorino") vehTexto = `la Fiorino`;
                else if (stats.vehiculo === "f100") vehTexto = `la F-100`;
                else if (stats.vehiculo === "rouser" || stats.vehiculo === "zanella") vehTexto = `la moto cargada de mochilas`;
                else vehTexto = `el changuito metálico chirriando sobre el ripio`;

                const cargaProv = stats.provisiones_mayorista === "completo"
                    ? `latas, fideos, arroz, velas y pilas`
                    : `algunos paquetes de arroz y fideos`;
                const ecoMia = stats.flags.malavision_desafiada
                    ? `Aunque el sol de las dos y media quema la nuca, el frío imposible del estacionamiento del ChangoMás te cala todavía el pecho y la voz burlona de Mía diciendo tu cargo y tu casa de madera no deja de resonarte detrás de los oídos.`
                    : `Aunque el sol de las dos y media quema la nuca, todavía tenés clavado en la espalda el frío imposible del estacionamiento del ChangoMás y la voz burlona de Mía diciendo tu cargo y tu casa de madera.`;

                llegadaRama = `Entrás al terreno con <b>${vehTexto}</b> rebalsando de <b>bidones de agua mineral, cajas de antibióticos y gasas, y ${cargaProv}</b>. ${ecoMia}`;
            }

            // Bifurcación inmediata: ¿Milagros quedó postergada esperando la siesta?
            if (stats.milagros_destino === "espera_siesta") {
                let escenaFuga = "";
                if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                    const abrazoHijo = stats.vinculo === "familia"
                        ? `, apretando a <b>${stats.nom_hijo}</b> contra su costado`
                        : "";
                    escenaFuga = `Apenas abrís la puerta de entrada, el rostro pálido de <b>${stats.nom_pareja}</b> te hiela la sangre antes de que bajes una sola caja.<br><br>
                    —<b>${nombreProta()}</b>, se escapó <b>Milagros</b> —te dice <b>${stats.nom_pareja}</b> con la voz quebrada, señalando el fondo del patio${abrazoHijo}—. Esperó a que bajara el calor de la siesta, destrabó la puerta de atrás sin hacer ruido y salió caminando con su mochila hacia los caminos de tierra de Itaembé Miní. Cuando quise salir a frenarla desde la galería... de golpe <b>se callaron todas las chicharras de la cuadra</b> y empezó un silbido rarísimo, dulce, detrás de los bananales del fondo. Ni me animé a bajar el escalón. Ella giró la cabeza hacia los yuyos y se metió derecho adentro del monte.`;
                } else {
                    escenaFuga = `Apenas abrís la puerta de entrada, la hoja trasera entreabierta y la casa en silencio te hielan la sangre antes de que bajes una sola caja.<br><br>
                    Encontrás el pasador trasero destrabado, la pieza revuelta y su mochila desaparecida; sobre la mesa, <b>Milagros</b> dejó una nota arrancada de un cuaderno con cuatro palabras temblorosas: <i>«No los voy a dejar solos»</i>. Salís ${p("disparado", "disparada")} al patio trasero buscando su rastro hacia los yuyales del fondo.`;
                }

                return `<b>Viernes, 14:20 hs. Tu casa, Barrio Aeroclub.</b><br><br>
                ${llegadaRama}<br><br>
                ${escenaFuga}`;
            }

            // Rama normal (sin fuga de Milagros)
            let recepcion = "";
            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                const asomaHijo = stats.vinculo === "familia"
                    ? ` mientras <b>${stats.nom_hijo}</b> se asoma desde la sala mirando las cajas nuevas con curiosidad tensa`
                    : "";
                recepcion = `<b>${stats.nom_pareja}</b> abre el pasador con alivio contenido apenas te reconoce por la rendija${asomaHijo}. —Gracias a Dios volviste ${p("entero", "entera")}, <b>${nombreProta()}</b> —murmura ayudándote a bajar la carga rápido antes de que la tarde avance.`;
            } else if (hayAliadosSalidaCap2()) {
                recepcion = `Entre vos y ${listarAliadosSalidaCap2()} empiezan a bajar rápido la carga en la galería mientras vigilan de reojo la calle de tierra desierta.`;
            } else {
                const armaCuerpo = obtenerArmaCuerpoCap2();
                const generoApoyo = armaCuerpo.texto.startsWith("la ") ? "apoyada" : "apoyado";
                const armaApo = stats.pistola
                    ? `la 9mm apoyada`
                    : (armaCuerpo.tiene ? `${armaCuerpo.texto} ${generoApoyo}` : `la mochila abierta`);
                recepcion = `Bajás la carga a pulso bajo el sol blanco, con la remera empapada en sudor y ${armaApo} a un metro de tu mano sobre el borde de la galería.`;
            }

            const accionDescarga = stats.ruta_cap2 === "corralon"
                ? `Sin perder un minuto, ${sCasa("empezás", "empiezan")} a bajar bloques y chapas junto al frente de la casa para arrancar el blindaje antes de que afloje la luz.`
                : `Sin perder un minuto, ${sCasa("empezás", "empiezan")} a acarrear los bidones de agua de seis litros y las cajas hacia la cocina antes de que afloje la luz.`;

            return `<b>Viernes, 14:20 hs. Tu casa, Barrio Aeroclub.</b><br><br>
            ${llegadaRama}<br><br>
            ${recepcion}<br><br>
            ${accionDescarga}`;
        },
        opciones: () => [
            {
                texto: stats.milagros_destino === "espera_siesta"
                    ? "Correr al límite trasero del terreno"
                    : "Seguir descargando bajo el sol blanco",
                destino: "cap2_regreso_silencio"
            }
        ]
    },

    cap2_regreso_silencio: {
        nuevaPagina: false,
        continuacion: true,
        musica: "SILENCIO",
        texto: () => {
            if (stats.milagros_destino === "espera_siesta") {
                return `Corrés hasta el límite trasero del terreno. Sobre el pasto aplastado junto al alambrado bajo quedó caída la colita de pelo de Milagros... y más allá, a veinte metros, la pared verde y densa de bananales y yuyos está completamente quieta. Ni una chicharra. Ni un pájaro.`;
            }
            return `Son las <b>14:45 hs</b>. El sol misionero cae a plomo, blanco y pesado. Las chicharras aturden desde los mangos y los bananales del terreno vecino.<br><br>
            Y entonces, sin transición, <b>todas las chicharras del barrio se callan en el mismo exacto segundo</b>.`;
        },
        opciones: () => [
            {
                texto: stats.milagros_destino === "espera_siesta"
                    ? "Quedarte inmóvil escuchando el monte..."
                    : "Frenarte en seco y escuchar...",
                destino: "cap2_siesta_yasi",
                efecto: "silbido_yasi"
            }
        ]
    },

    cap2_siesta_yasi: {
        nuevaPagina: true,
        musica: "cap2_yasi_silbido.mp3",
        accion: () => {
            stats.cuaderno_entradas.yasi = true;
            if (stats.milagros_destino === "espera_siesta") {
                stats.milagros_destino = "yasi_yatere";
                stats.aliados.milagros = false;
                aplicarUnaVez("cap2_milagros_yasi_pena", () => {
                    stats.culpa += 20;
                    stats.moral -= 10;
                });
            }
        },
        texto: () => {
            let escenaCentral = "";

            if (stats.milagros_destino === "yasi_yatere") {
                const peligroHijo = stats.vinculo === "familia"
                    ? `<br><br>Y al girarte por reflejo hacia la galería, el corazón se te paraliza: el silbido limpio y repetitivo también alcanzó a <b>${stats.nom_hijo}</b>, que acaba de soltarse de la mano de <b>${stats.nom_pareja}</b> con una sonrisa vacía y está dando un paso hacia el umbral mirando directo a los bananales.`
                    : "";

                escenaCentral = `Entre el segundo y el tercer silbido, desde adentro de la espesura cerrada se escucha el chasquido suave de unas zapatillas pisando hojas secas... y una <b>risa bajita, ausente, perdida</b>, que reconocés con un escalofrío helado: es la voz de <b>Milagros</b>, caminando cada vez más adentro del monte detrás de ese sonido sin mirar atrás.${peligroHijo}`;
            } else if (stats.vinculo === "familia") {
                escenaCentral = `Te girás por reflejo hacia la puerta entreabierta de la casa... y el corazón se te paraliza en el pecho. <b>El sonido limpio, rítmico y repetitivo del silbido atravesó la casa.</b> En el marco de la entrada, <b>${stats.nom_hijo}</b> bajó las manos de sus oídos, dejó de balancearse y está dando un paso hacia la galería con una sonrisa tranquila y completamente vacía, mirando directo hacia los bananales. <b>${stats.nom_pareja}</b> suelta un grito ahogado desde la cocina y se lanza a cruzar el comedor para ${hijoTexto("frenarlo", "frenarla")}.`;
            } else {
                escenaCentral = `<span class="texto-borroso">Por una fracción de segundo sentís los párpados pesados, como si el cansancio de dos días sin dormir te empujara dulcemente a soltar lo que tenés en las manos y caminar hacia el verde fresco de los bananales.</span>`;
            }

            return `El silencio bajo el sol pleno de la siesta es más opresivo que la noche cerrada. El aire parece espesarse alrededor de los oídos.<br><br>
            Desde atrás de las hojas anchas de los bananales que bordean el fondo del terreno, a menos de veinte metros, nace un <b>silbido dulce, limpio, de tres notas repetidas</b>. No suena agresivo ni monstruoso. Suena inocente. Suena como un gurí llamándote a caminar hacia la sombra fresca de los árboles.<br><br>
            ${escenaCentral}<br><br>
            Tu cabeza reacciona a tiempo y le pone el nombre exacto de la leyenda que hasta esta mañana no habías anotado en el cuaderno: <b>El Yasí Yateré</b>. El terror de la siesta misionera.<br><br>
            Las hojas de banana se mueven despacio donde no corre una sola gota de viento. El silbido vuelve a empezar, un poco más cerca del alambrado.`;
        },
        opciones: () => {
            const botones = [];

            if (stats.vinculo === "familia") {
                botones.push({
                    texto: `Levantar a ${stats.nom_hijo}, taparle los oídos y encerrarse`,
                    destino: "cap2_siesta_yasi_bordeo",
                    mantenerEfectos: true,
                    accion: () => {
                        stats.flags.yasi_asomo = false;
                        aplicarUnaVez("cap2_reaccion_yasi", () => {
                            stats.moral += 10;
                            stats.estrategia += 5;
                            stats.prudente += 1;
                        });
                    }
                });
            } else {
                botones.push({
                    texto: `${sCasa("Meterte", "Meterse")} de golpe y trabar puertas sin mirar`,
                    destino: "cap2_siesta_yasi_bordeo",
                    mantenerEfectos: true,
                    accion: () => {
                        stats.flags.yasi_asomo = false;
                        aplicarUnaVez("cap2_reaccion_yasi", () => {
                            stats.estrategia += 10;
                            stats.prudente += 1;
                        });
                    }
                });
            }

            botones.push({
                texto: "Asomarte un segundo por la rendija hacia los bananales",
                destino: "cap2_siesta_yasi_bordeo",
                mantenerEfectos: true,
                accion: () => {
                    stats.flags.yasi_asomo = true;
                    aplicarUnaVez("cap2_reaccion_yasi", () => {
                        stats.moral -= 10;
                        stats.estrategia += 5;
                        stats.temerario += 1;
                    });
                }
            });

            return botones;
        }
    },

    cap2_siesta_yasi_bordeo: {
        nuevaPagina: true,
        musica: "cap2_yasi_silbido.mp3",
        texto: () => {
            let resolucionYasi = "";
            if (stats.flags.yasi_asomo) {
                resolucionYasi = `Por la rendija de la madera alcanzás a ver, entre dos troncos de banana a quince metros, la silueta quieta de un <b>chico rubio, descalzo, con un sombrero de paja raído</b>, mirándote fijo sin parpadear mientras sostiene en la mano derecha un <b>bastón fino de oro</b> que brilla bajo el sol blanco. Cerrás el pasador de un golpe con las manos heladas y <span class="texto-borroso">un pitido agudo zumbándote detrás de las sienes durante media hora.</span>`;
            } else {
                const contencionFamilia = stats.vinculo === "familia"
                    ? `, con <b>${stats.nom_hijo}</b> ${hijoTexto("apretado", "apretada")} entre vos y <b>${stats.nom_pareja}</b>, tapándole suavemente las orejas mientras le tararean despacio hasta que su respiración vuelve a bajar`
                    : "";
                resolucionYasi = `${sCasa("Trabás", "Traban")} los cerrojos altos, ${sCasa("bajás", "bajan")} las persianas y ${sCasa("te quedás inmóvil", "se quedan inmóviles")} en el pasillo interno, lejos de las aberturas${contencionFamilia}.`;
            }

            return `${resolucionYasi}<br><br>
            El silbido da una vuelta lenta por el costado del terreno, rozando la galería sin golpear ninguna puerta.`;
        },
        opciones: [
            {
                texto: "Esperar inmóvil hasta que el silbido se aleje...",
                destino: "cap2_tarde_balance"
            }
        ]
    },

    cap2_tarde_balance: {
        nuevaPagina: true,
        musica: "cap2_atardecer.mp3",
        accion: () => {
            if (stats.ruta_cap2 === "corralon") {
                if (stats.materiales_corralon === "completo" && stats.aliados.enzo) {
                    stats.muro_nivel = 2;
                } else {
                    stats.muro_nivel = 1;
                }
            } else {
                stats.muro_nivel = 0;
                stats.agua_asegurada = true;
            }
        },
        texto: () => {
            const notaMilagros = stats.milagros_destino === "yasi_yatere"
                ? `<br><br>Cuando por fin ${sCasa("te animás", "se animan")} a entreabrir la persiana trasera, el yuyal está vacío. Milagros desapareció tragada por la siesta. El silencio que queda en la sala pesa como una lápida.`
                : "";

            let balanceFisico = "";
            if (stats.muro_nivel === 2) {
                const ayudaExtra = [];
                if (stats.aliados.sofia) ayudaExtra.push("<b>Sofía</b>");
                if (stats.vinculo === "familia" || stats.vinculo === "pareja") ayudaExtra.push(`<b>${stats.nom_pareja}</b>`);
                const conQuienes = ayudaExtra.length ? ` y ${ayudaExtra.join(" y ")}` : "";
                const notaAgua = !stats.agua_racionada
                    ? ` (apenas queda agua para pasar el sábado)`
                    : ``;

                balanceFisico = `Trabajan como animales hasta que les sangran las palmas. <b>Enzo</b> marca niveles con hilo, prepara mezcla con el agua que alcanzan a sacrificar y levanta junto a vos${conQuienes} una <b>trinchera real de bloques trabados cubriendo el frente crítico de la galería</b>, rematada con postes clavados, alambre de púa tensado en el portón y chapas de zinc atornilladas por fuera sobre las ventanas más débiles del machimbre. No es todavía el paredón completo de treinta por treinta y cinco metros, pero la casa dejó de ser un papel abierto: ahora cualquiera que quiera entrar de frente va a chocar contra cemento, chapa y alambre. El precio está a la vista en la cocina: <b>los bidones y ollas de agua bajaron a la mitad</b>${notaAgua}.`;
            } else if (stats.muro_nivel === 1) {
                const motivoParcial = stats.aliados.enzo
                    ? `Con media carga encima, ${sCasa("hacés", "hacen")} lo más inteligente antes de que caiga el sol`
                    : `Sin mano de obra de albañil, ${sCasa("hacés", "hacen")} lo más inteligente antes de que caiga el sol`;

                balanceFisico = `${motivoParcial}: <b>blindaje de emergencia</b>. ${sCasa("Clavás", "Clavan")} chapas de zinc y tirantes cruzados por fuera en las ventanas vulnerables de la casa de madera, ${sCasa("tendés", "tienden")} el alambre de púa sobre el cerco del frente y ${sCasa("apilás", "apilan")} los bloques trabados formando un parapeto bajo frente a la puerta principal. Las manos te tiemblan del esfuerzo y las ampollas arden. La casa aguanta mucho más que anoche, aunque los costados del terreno siguen abiertos... y en la cocina <b>el agua y la comida están contadas</b> para no más de dos días.`;
            } else if (stats.provisiones_mayorista === "completo") {
                balanceFisico = `Al caer la tarde, el rincón de la cocina parece otro mundo: filas prolijas de <b>bidones de agua potable de seis litros</b>, cajas de antibióticos, vendas y gasas, paquetes de arroz, fideos, latas de conserva, velas y pilas nuevas. Tenés agua y alimento asegurados para aguantar ${sCasa(p("encerrado", "encerrada"), "encerrados")} si el brote dura semanas. Pero cuando salís un segundo a la galería con el sol poniéndose detrás de los árboles, mirás el <b>terreno de treinta por treinta y cinco completamente abierto</b> y las paredes finitas de machimbre. Apenas ${sCasa("trabaste", "trabaron")} la puerta principal con una barra de madera y ${sCasa("corriste", "corrieron")} dos muebles pesados contra las ventanas del frente.`;
            } else {
                balanceFisico = `Al caer la tarde, el rincón de la cocina respira otro aire: <b>bidones de agua potable de seis litros</b>, cajas de antibióticos, vendas y gasas, y los pocos paquetes de arroz y fideos que alcanzaste a sacar antes de rajar del salón. Tenés agua y remedios asegurados, aunque las latas, las velas y las pilas quedaron atrás y la comida seca alcanza justo para los próximos días. Y cuando salís un segundo a la galería con el sol poniéndose detrás de los árboles, mirás el <b>terreno de treinta por treinta y cinco completamente abierto</b> y las paredes finitas de machimbre. Apenas ${sCasa("trabaste", "trabaron")} la puerta principal con una barra de madera y ${sCasa("corriste", "corrieron")} dos muebles pesados contra las ventanas del frente.`;
            }

            return `Diez minutos después el silbido se aleja hacia el arroyo... y de golpe las chicharras vuelven a zumbar todas juntas como si nada hubiera pasado.${notaMilagros}<br><br>
            <b>Viernes, 18:10 hs. Atardecer en tu casa, Barrio Aeroclub.</b><br><br>
            Recién cuando afloja el sol blanco de la siesta ${sCasa("volvés a moverte", "vuelven a moverse")} a contrarreloj para aprovechar las últimas tres horas de luz natural.<br><br>
            ${balanceFisico}`;
        },
        opciones: [{ texto: "Abrir el Cuaderno con la última luz", destino: "cap2_tarde_cuaderno" }]
    },

    cap2_tarde_cuaderno: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_atardecer.mp3",
        texto: () => {
            const apuntes = [
                `• <b>Rabia Mortal (Confirmado):</b> Los infectados comunes colapsan y mueren solos vomitando sangre negra y bilis por falla orgánica extrema. <i>(Si ${sCasa("aguantás", "aguantamos")} unos días ${sCasa(p("vivo", "viva"), "vivos")}, la masa de la calle puede apagarse sola).</i>`,
                `• <b>El Yasí Yateré (Confirmado):</b> Ataca en la siesta blanca cuando se callan las chicharras, con un silbido dulce de tres notas que atrae chicos y personas quebradas.${stats.milagros_destino === "yasi_yatere" ? " <i>Anotás con el pulso duro el nombre de <b>Milagros</b> al pie de esa página.</i>" : ""}`
            ];

            if (stats.cuaderno_entradas.kurupi) {
                apuntes.push(`• <b>El Kurupí (Confirmado en Aeroclub):</b> Huellas descalzas frescas con los pies girados al revés en el barro del arroyo, a cuatro cuadras de casa.`);
            }
            if (stats.pista_bestias_hablan) {
                apuntes.push(`• <b>La Mala Visión / Mía (Confirmado en Posadas):</b> Apareció en el ChangoMás, habló con voz humana consciente y <b>sabe que vivís en una casa de madera</b>.`);
            }
            if (stats.pista_odio_cristiano) {
                apuntes.push(`• <b>Rechazo a lo sagrado:</b> La Biblia de Fernando fue hecha jirones a propósito en el barro colorado.`);
            }

            let cierrePersianas = "";
            if (stats.vinculo === "familia" || stats.vinculo === "pareja") {
                cierrePersianas = `<b>${stats.nom_pareja}</b> cierra las últimas persianas mientras el cielo afuera vira del naranja al violeta oscuro. —Ya cae la noche, <b>${nombreProta()}</b>. ¿Cómo hacemos la guardia hoy?`;
            } else if (hayAliadosSalidaCap2()) {
                const vocero = stats.aliados.enzo ? "<b>Enzo</b>" : "<b>Sofía</b>";
                cierrePersianas = `${vocero} cierra las últimas persianas mientras el cielo afuera vira del naranja al violeta oscuro. —Ya cae la noche, profe. ¿Cómo hacemos la guardia hoy?`;
            } else {
                cierrePersianas = `Cerrás las últimas persianas mientras el cielo afuera vira del naranja al violeta oscuro. La noche del viernes cae sobre el barrio y tenés que decidir cómo vas a sostener la vigilia.`;
            }

            return `Con la última luz naranja entrando por la ventana de la cocina, abrís el <b>Cuaderno de Campo</b> sobre la mesa para dejar asentado en tinta lo que hoy dejaron de ser teorías y pasaron a ser certezas:<br><br>
            ${apuntes.join("<br><br>")}<br><br>
            ${cierrePersianas}`;
        },
        opciones: () => [
            {
                texto: `Oscuridad total y ${sCasa("vigilia estricta", "turnos estrictos")}`,
                destino: "cap2_noche_calma",
                accion: () => {
                    stats.guardia_noche_cap2 = "oscuras";
                    aplicarUnaVez("cap2_guardia_dec", () => {
                        stats.estrategia += 5;
                        stats.prudente += 1;
                    });
                }
            },
            {
                texto: "Vela baja tapada y cinco minutos de respiro",
                destino: "cap2_noche_calma",
                accion: () => {
                    stats.guardia_noche_cap2 = "vela";
                    aplicarUnaVez("cap2_guardia_dec", () => {
                        stats.moral += 10;
                    });
                }
            }
        ]
    },

    cap2_noche_calma: {
        nuevaPagina: true,
        musica: "cap2_noche_silencio.mp3",
        texto: () => {
            let distribucion = "";
            const tieneArmaPropia = stats.pistola || obtenerArmaCuerpoCap2().tiene;
            const armaEnGuardia = tieneArmaPropia ? "tu arma apoyada" : "un cuchillo de cocina apoyado";

            let notaAliadosSala = "";
            if (stats.aliados.enzo && stats.aliados.sofia) {
                notaAliadosSala = `, mientras <b>Enzo</b> y <b>Sofía</b> descansan vestidos sobre el colchón de dos plazas de visitas, listos para el relevo`;
            } else if (stats.aliados.enzo) {
                notaAliadosSala = `, mientras <b>Enzo</b> descansa vestido sobre el colchón de dos plazas de visitas, listo para el relevo`;
            } else if (stats.aliados.sofia) {
                notaAliadosSala = `, mientras <b>Sofía</b> descansa vestida sobre el colchón de dos plazas de visitas, lista para el relevo`;
            }

            if (stats.vinculo === "familia") {
                distribucion = `<b>${stats.nom_hijo}</b> por fin logró dormirse en su cama de una plaza después de una tarde al límite; <b>${stats.nom_pareja}</b> se quedó un rato ${parejaTexto("sentado", "sentada")} en el borde de su cama hasta escuchar su respiración pareja y ahora viene en silencio a la sala a hacerte compañía en el primer turno${notaAliadosSala}.`;
            } else if (stats.vinculo === "pareja") {
                distribucion = `<b>${stats.nom_pareja}</b> está a tu lado junto a la mesa, sin soltar el cuchillo de cocina${notaAliadosSala}.`;
            } else if (hayAliadosSalidaCap2()) {
                distribucion = `${listarAliadosSalidaCap2()} ${sonVariosAliadosSalidaCap2() ? "duermen cortado" : "duerme cortado"} en las piezas mientras vos sostenés el primer turno en el sofá de la sala, con la espalda apoyada en la pared y ${armaEnGuardia} sobre las rodillas.`;
            } else {
                distribucion = `Estás ${p("solo", "sola")} en el sofá de la sala, con las zapatillas puestas y ${armaEnGuardia} sobre los muslos, escuchando tu propia respiración en el silencio de las paredes de madera.`;
            }

            const luzAmbiente = stats.guardia_noche_cap2 === "oscuras"
                ? `La casa es una boca cerrada de sombra; apenas distinguís los contornos de los muebles por memoria.`
                : `La llama diminuta de la vela escondida debajo de la mesada apenas recorta sombras largas y quietas contra el machimbre.`;

            return `<b>Viernes, 22:50 hs. Noche cerrada en Barrio Aeroclub.</b><br><br>
            Sin alumbrado público en toda Posadas, la noche cae con un peso antiguo que nadie de esta generación conocía. Por las rendijas de la persiana no entra el resplandor naranja de la ciudad: solo el negro absoluto del monte y un cielo lleno de estrellas frías sobre los techos apagados del Aeroclub.<br><br>
            ${distribucion}<br><br>
            ${luzAmbiente}<br><br>
            El barrio entero está mudo. Ni un motor. Ni un televisor. Ni una sirena.<br><br>
            A las once menos cinco pasa lo primero. A dos cuadras, hacia el lado del descampado, <b>los pocos perros que quedaban vivos en el barrio dejan de ladrar todos a la vez</b>. No salen corriendo ni gruñen. Empiezan a soltar un <b>llanto finito, quebrado y lastimero</b>, gimiendo bajito como si intentaran cavar un pozo debajo de las camas.<br><br>
            Recordás de golpe lo que anotaste esta mañana sobre los <b>martes y los viernes</b>.`;
        },
        opciones: [
            {
                texto: "Contener el aire en la oscuridad...",
                destino: "cap2_noche_calma_aullido",
                efecto: "aullido_medio"
            }
        ]
    },

    cap2_noche_calma_aullido: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_noche_silencio.mp3",
        texto: () => {
            const gestoPareja = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? ` —<b>${stats.nom_pareja}</b> te agarra la muñeca sin hacer un solo ruido, conteniendo el aire—`
                : "";

            const barreraFrente = stats.muro_nivel >= 1
                ? `las chapas y bloques del frente`
                : `la madera desnuda de la puerta`;

            const tieneArmaPropia = stats.pistola || obtenerArmaCuerpoCap2().tiene;
            const objetoApretado = tieneArmaPropia ? "de tu arma" : "del mango del cuchillo";

            return `Dos segundos después, el aire húmedo de la noche vibra entero. Desde el borde sur de Aeroclub —mucho más cerca que anoche— sube un <b>aullido grave, largo y brutal</b> que hace temblar suavemente el vidrio de la ventana de tu sala y te afloja el estómago. No es un perro. No es el chillido agudo de un vecino infectado. Es el llamado profundo del que comanda la purga.<br><br>
            El aullido se apaga.<br><br>
            Y detrás cae un <b>silencio total, espeso, insoportable</b>.<br><br>
            Apretás los dedos alrededor ${objetoApretado} hasta que te duelen los nudillos${gestoPareja}. Contás mentalmente esperando el golpe seco contra <b>${barreraFrente}</b>. Esperás pasos en el ripio. Esperás el chirrido del alambre.<br><br>
            Pasa un minuto entero. Pasan dos.<br><br>
            <b>No golpea nadie.</b><br><br>
            Solo el crujido lento de una tabla de madera enfriándose con el rocío de la noche... y la certeza helada, mucho peor que un ataque directo, de que afuera siguen caminando, que ya saben dónde está cada casa viva del barrio y que el silencio de esta noche es apenas la respiración honda antes de que se desate la tormenta.`;
        },
        opciones: [
            {
                texto: "Cerrar el balance del viernes",
                destino: "cap2_reflexion_cierre"
            }
        ]
    },

    cap2_reflexion_cierre: {
        nuevaPagina: true,
        musica: "cap2_noche_silencio.mp3",
        texto: () => {
            // Bloque 1: Refugio vs. Provisiones
            let bloqueRefugio = "";
            if (stats.muro_nivel === 2) {
                bloqueRefugio = `Saber que afuera hay bloques, cemento, chapas y alambre de púa cerrando el frente te da una cuota mínima de aire en el pecho. La casa ya no es una caja indefensa... pero cada vez que escuchás el silencio de la cocina pensás en el agua contada que queda en los bidones. Mañana el hambre y la sed no van a esperar.`;
            } else if (stats.muro_nivel === 1) {
                bloqueRefugio = `Las chapas clavadas en las ventanas y el parapeto bajo del frente te compran segundos vitales si algo intenta entrar esta noche, pero sabés que es un parche a medio camino. Y en la cocina, el agua y la comida apenas alcanzan para estirar el fin de semana.`;
            } else {
                const adentro = estaSoloCasa() ? `tu propia garganta` : `los que duermen adentro`;
                const nivelProvisiones = stats.provisiones_mayorista === "completo"
                    ? `agua potable, comida y medicamentos para aguantar días ${sCasa(p("encerrado", "encerrada"), "encerrados")} sin morir de sed ni de infección`
                    : `agua potable y medicamentos para pasar los próximos días, aunque la comida seca quedó justa`;
                bloqueRefugio = `En la cocina hay ${nivelProvisiones}. Pero cada crujido de la madera te recuerda el precio que pagaste hoy: el terreno de treinta por treinta y cinco sigue abierto de par en par, y entre la oscuridad de afuera y ${adentro} solo hay dos centímetros de machimbre.`;
            }

            // Bloque 2: El peso de las personas
            const ecosPersonas = [];
            if (stats.milagros_destino === "entregada_monte") {
                ecosPersonas.push(`Te cierra el pecho recordar el portón doblado de Itaembé Miní y la mirada rota de <b>Milagros</b> corriendo hacia la pared negra del monte. No murió ahí; se entregó. Y en el fondo sabés que esa herida no se cerró todavía.`);
            } else if (stats.milagros_destino === "yasi_yatere") {
                const lugarMili = stats.llego_de_dia ? `El lugar vacío en la punta del sofá` : `El lugar vacío donde durmió anoche`;
                ecosPersonas.push(`La culpa te quema como ácido en el estómago. ${lugarMili}, la puerta trasera destrabada y esa risa perdida detrás de los bananales al son del silbido de la siesta no se te van a borrar nunca de la cabeza.`);
            } else if (stats.milagros_llevada_jueves === true) {
                const cuandoQuaranta = stats.llego_de_dia ? `esta mañana` : `anoche`;
                ecosPersonas.push(`En medio de tanta ruina, un solo alivio te sostiene ${p("entero", "entera")}: ${cuandoQuaranta} te jugaste el cuero en Quaranta, y <b>Milagros</b> está viva detrás de un portón cerrado con su madre y sus hermanos.`);
            }

            if (stats.fernando_vivo_aeroclub) {
                ecosPersonas.push(`Pensás en <b>Fernando</b>, vivo y entero a diez cuadras de acá gracias al arma que le estiraste por la ventanilla. Todavía quedan buenas personas de pie en Aeroclub.`);
            }
            if (stats.pista_odio_cristiano) {
                ecosPersonas.push(`No podés sacarte de la cabeza las hojas de la <b>Biblia de Fernando</b> hechas jirones sobre el barro colorado. No fue hambre animal: fue odio viejo y consciente.`);
            }
            if (stats.vecinos_contacto) {
                const quienes = stats.contacto_barrio === "don_raul"
                    ? `Don Raúl y su sobrino en el corralón «El Amigo»`
                    : `Silvina y Martín a pocas cuadras del ChangoMás`;
                ecosPersonas.push(`Saber que <b>${quienes}</b> siguen vivos y te ofrecieron su techo te recuerda que no sos el último ser humano cuerdo en Posadas.`);
            }

            const bloquePersonas = ecosPersonas.length ? `<br><br>${ecosPersonas.join("<br><br>")}` : "";

            return `Mientras la medianoche avanza en silencio sobre las chapas del techo, apoyás la espalda contra la pared de madera con los ojos bien abiertos en la oscuridad y repasás lo que dejó este primer día completo del fin del mundo.<br><br>
            ${bloqueRefugio}${bloquePersonas}`;
        },
        opciones: [{ texto: "Mirar el Cuaderno cerrado sobre la mesa", destino: "cap2_reflexion_linaje" }]
    },

    cap2_reflexion_linaje: {
        nuevaPagina: false,
        continuacion: true,
        musica: "cap2_noche_silencio.mp3",
        texto: () => {
            const ap = apellidoProta();
            let ecoLinaje = "";
            if (stats.linaje === "Fe") {
                ecoLinaje = `Apretás los dedos en la oscuridad recordando al Padre <b>${ap}</b> en 1641. Ahora entendés que esto no es solo supervivencia: es una guerra antigua entre la vida que Dios defiende y la oscuridad que quiere extinguirnos.`;
            } else if (stats.linaje === "Miliciano") {
                ecoLinaje = `Recordás al Capitán <b>${ap}</b> cortándose la mano para sellar el altar. No vas a esperar ${p("sentado", "sentada")} a que entren: si quieren esta casa, van a tener que pasar por arriba de vos.`;
            } else if (stats.linaje === "Renegado") {
                ecoLinaje = `Recordás a Araí <b>${ap}</b>. El monte afuera respira con un pulso viejo que te resulta inquietantemente cercano, como si la maldición estuviera esperando a ver de qué lado terminás ${p("parado", "parada")}.`;
            } else if (stats.linaje === "Superviviente") {
                ecoLinaje = `Siempre confiaste en la astucia, el cálculo y tener la mochila llena como aquel Mercader <b>${ap}</b>. Pero el silbido helado de la siesta y lo que viste hoy en la calle te abrieron una grieta incómoda en el pecho: hay cosas afuera contra las que ninguna viveza alcanza sola.`;
            } else {
                const pistaEsceptico = stats.ruta_cap2 === "corralon"
                    ? `y huellas al revés en el barro`
                    : `y una voz imposible bajo un velo de pelo negro`;
                ecoLinaje = `Tu cabeza racional se aferra a la prueba médica de la rabia mortal como a un salvavidas. Pero un silbido que silencia las chicharras al mediodía ${pistaEsceptico} acaban de hacer crujir todo tu escepticismo por primera vez.`;
            }

            return `El <b>Cuaderno de Campo</b> descansa cerrado sobre la mesa. Hoy confirmaste una verdad que cambia todo el tablero: los vecinos infectados están reventando por dentro por la propia rabia; si ${sCasa("resistís", "resisten")} unos días, las calles pueden empezar a vaciarse de esa marea ciega. Pero también confirmaste la contracara más oscura: <b>lo que salió de San Ignacio y las leyendas que despertaron en el monte no mueren de fiebre</b>. Cazan de siesta y de noche, piensan, hablan y quieren borrar al hombre de esta tierra.<br><br>
            ${ecoLinaje}<br><br>
            Afuera, la noche del viernes sigue inmóvil sobre el barrio Aeroclub. Todavía no sabés si van a golpear la puerta antes del alba... o si el silencio va a durar hasta mañana.`;
        },
        opciones: [
            {
                texto: "GUARDAR Y CERRAR EL CAPÍTULO VIII",
                destino: "cap2_puente_cap3"
            }
        ]
    },

    cap2_puente_cap3: {
        nuevaPagina: true,
        musica: "cap2_noche_silencio.mp3",
        accion: () => {
            try {
                localStorage.setItem("yvy_maraey_save_cap2_v1", JSON.stringify({
                    escena: "cap2_puente_cap3",
                    stats: stats
                }));
            } catch (e) {
                console.warn("No se pudo guardar el respaldo del cierre:", e);
            }
        },
        texto: () => {
            const defensaTexto = stats.muro_nivel === 2
                ? "Frente fortificado con bloques, chapas y alambre"
                : (stats.muro_nivel === 1
                    ? "Blindaje de emergencia en aberturas y frente"
                    : "Casa de madera sin fortificación exterior");

            let aguaTexto = "";
            if (stats.agua_asegurada && stats.provisiones_mayorista === "completo") {
                aguaTexto = "Reservas completas de agua potable, comida y medicamentos";
            } else if (stats.agua_asegurada) {
                aguaTexto = "Reservas sólidas de agua y medicamentos, comida moderada";
            } else if (stats.agua_racionada) {
                aguaTexto = "Reservas ajustadas del tanque racionado — urgentes en 48 hs";
            } else {
                aguaTexto = "Reservas críticas de agua y comida";
            }

            const mapaVehiculos = {
                fiorino: "Fiat Fiorino de Enzo",
                f100: "Ford F-100 del relojero",
                peugeot504: "Peugeot 504 de Don Raúl",
                rouser: "Moto Rouser P150",
                zanella: "Moto Zanella 110",
                pie: "A pie"
            };

            const refugio = [];
            if (stats.vinculo === "familia") refugio.push(`${stats.nom_pareja} y ${stats.nom_hijo}`);
            else if (stats.vinculo === "pareja") refugio.push(`${stats.nom_pareja}`);
            if (stats.aliados.enzo) refugio.push("Enzo");
            if (stats.aliados.sofia) refugio.push("Sofía");

            let estadoMilagros = "Paradero desconocido desde el Montoya";
            if (stats.milagros_llevada_jueves === true) {
                estadoMilagros = "A salvo con su familia en Itaembé Miní";
            } else if (stats.milagros_destino === "entregada_monte") {
                estadoMilagros = "Desaparecida en el monte tras la tragedia familiar";
            } else if (stats.milagros_destino === "yasi_yatere") {
                estadoMilagros = "Reclamada por el silbido de la siesta";
            }

            let estadoFernando = "Sin confirmar";
            if (stats.fernando_vivo_aeroclub) {
                estadoFernando = "Vivo y armado a diez cuadras en Aeroclub";
            } else if (stats.pista_odio_cristiano) {
                estadoFernando = "Caído en Aeroclub — Biblia destrozada";
            } else if (stats.fernando_estado === "montoya_escondido") {
                estadoFernando = "Escondido en el Montoya";
            } else if (stats.fernando_estado === "montoya_murio") {
                estadoFernando = "Caído en la entrada del Montoya";
            }

            let contactoTexto = "Ninguno";
            if (stats.contacto_barrio === "don_raul") {
                contactoTexto = "Don Raúl y su sobrino en el corralón «El Amigo»";
            } else if (stats.contacto_barrio === "silvina_martin") {
                contactoTexto = "Silvina y Martín cerca del ChangoMás";
            }

            const equipo = [];
            if (stats.pistola) equipo.push("Pistola 9mm");
            if (stats.radio) equipo.push("Radio policial");
            if (stats.machete_milagros) equipo.push("Machete de monte (Itaembé Miní)");
            if (stats.martillo_en_mano || stats.martillo_en_mochila) equipo.push("Martillo casero");
            if (stats.arma === "llave_inglesa") equipo.push("Llave inglesa");
            if (stats.arma === "destornillador") equipo.push("Destornillador Phillips");
            if (stats.arma_aula === "cano") equipo.push("Caño de hierro");
            if (stats.arma_aula === "trincheta") equipo.push("Trincheta");
            if (stats.arma_aula === "extintor") equipo.push("Extintor");
            if (stats.linterna) equipo.push("Linterna");
            if (stats.medicamentos_cap2) equipo.push("Antibióticos y botiquín (ChangoMás)");
            if (stats.suministros_axion) equipo.push("Botiquín y bidón de nafta (Axion)");

            const c = stats.cuaderno_entradas || {};
            const cuadernoLista = [];
            if (c.lobizon) cuadernoLista.push("Lobizón");
            if (c.pombero) cuadernoLista.push("Pombero");
            if (c.malavision) cuadernoLista.push(stats.pista_bestias_hablan ? "Mala Visión (consciente)" : "Mala Visión");
            if (c.tejujagua) cuadernoLista.push("Tejú Jaguá (sospecha)");
            if (c.aoao) cuadernoLista.push("Ao Ao (sospecha)");
            if (stats.pista_rabia_mortal) cuadernoLista.push("Rabia Mortal (confirmado)");
            if (c.yasi) cuadernoLista.push("Yasí Yateré (confirmado)");
            if (c.kurupi) cuadernoLista.push("Kurupí (confirmado)");
            if (stats.pista_odio_cristiano) cuadernoLista.push("Rechazo a lo sagrado");

            return `<h2 style='text-align:center; font-family:Cinzel, serif; color:#c4995c;'>FIN DEL CAPÍTULO VIII<br><span style='font-size:1.1rem; color:#a36b6b;'>LA SIESTA BLANCA</span></h2>
            <p style='text-align:center; font-style:italic;'>Próxima fase en desarrollo: Capítulo IX.</p>
            <div style="margin: 20px 0; padding: 15px; border: 1px solid #733c3c; background-color: rgba(0,0,0,0.25); font-size: 1.05rem; line-height: 1.7; text-align:left;">
                <b>CRÓNICA DE TU SUPERVIVENCIA (ESTADO CONSOLIDADO PARA EL CAPÍTULO IX)</b><br>
                • <b>Protagonista:</b> ${nombreProta()} ${apellidoProta()}<br>
                • <b>Defensa del refugio:</b> ${defensaTexto}<br>
                • <b>Agua y Provisiones:</b> ${aguaTexto}<br>
                • <b>Transporte disponible:</b> ${mapaVehiculos[stats.vehiculo] || "Sin vehículo"}<br>
                • <b>En tu refugio de Aeroclub:</b> ${refugio.length ? refugio.join(", ") : p("Solo", "Sola")}<br>
                • <b>Destino de Milagros:</b> ${estadoMilagros}<br>
                • <b>Destino de Fernando:</b> ${estadoFernando}<br>
                • <b>Contacto humano en la zona:</b> ${contactoTexto}<br>
                • <b>Equipo destacado:</b> ${equipo.length ? equipo.join(", ") : "Manos vacías"}<br>
                • <b>Cuaderno de Campo:</b> ${cuadernoLista.length ? cuadernoLista.join(", ") : "Sin registros"}
            </div>`;
        },
        opciones: [
            { texto: "VOLVER A LA PORTADA (PROBAR OTRA RAMA)", destino: "tapa" }
        ]
    }
});