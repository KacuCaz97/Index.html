// @ts-nocheck

// ============================================================================
// YVY MARÃEY — CAPÍTULO II: EL MURO DE AEROCLUB
// Archivo separado que empalma directo desde fase_2_muro sin tocar script.js
// ============================================================================

// Enganche automático del final del Capítulo I hacia el Capítulo II
if (typeof escenas !== "undefined" && escenas.fase_2_muro) {
    escenas.fase_2_muro.opciones = [
        { texto: "CONTINUAR AL CAPÍTULO II — EL MURO DE AEROCLUB", destino: "cap2_amanecer" },
        { texto: "VOLVER A LA PORTADA (PROBAR OTRA RAMA)", destino: "tapa" }
    ];
}

// Inicializa las variables del Capítulo II solo si todavía no existen (respeta partidas guardadas)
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
// HELPERS PROPIOS DEL CAPÍTULO II
// ============================================================================
function hayAliadosCap2() {
    return Boolean(stats.aliados && (stats.aliados.enzo || stats.aliados.sofia || stats.aliados.milagros));
}

function hayAliadosSalidaCap2() {
    return Boolean(stats.aliados && (stats.aliados.enzo || stats.aliados.sofia));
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
// BLOQUE 1A: EL DESPERTAR, LA CONVIVENCIA Y EL CUADERNO DE CAMPO
// ============================================================================
Object.assign(escenas, {
    cap2_amanecer: {
        nuevaPagina: true,
        musica: "cap2_manana_tensa.mp3",
        accion: () => {
            inicializarStatsCap2();
        },
        texto: () => {
            const hayAliados = hayAliadosCap2();
            const esFamiliaOPareja = stats.vinculo === "familia" || stats.vinculo === "pareja";
            let despertar = "";

            if (stats.llego_de_dia) {
                const llegada = (esFamiliaOPareja || hayAliados)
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
                const miliNota = stats.aliados.milagros
                    ? ` Cuando salís al comedor, <b>Milagros</b> ya está despierta en la punta del sofá con la mochila puesta y los ojos rojos de no haber pegado un ojo, clavada mirando el camino de tierra hacia Itaembé Miní.`
                    : "";
                despertar = `Dormiste mal y cortado en la habitación matrimonial junto a <b>${stats.nom_pareja}</b>${notaHijo}. En la sala, sobre el sofá y el colchón de dos plazas de visitas que sacaron ${origenColchon}, ${listarAliados(false, false)} pasaron la madrugada vestidos, sobresaltándose con cada ruido lejano.${miliNota}`;
            } else if (esFamiliaOPareja && !hayAliados) {
                const notaHijo = stats.vinculo === "familia"
                    ? `, levantándote dos veces en la madrugada a mirar por la puerta entreabierta la cama de una plaza de <b>${stats.nom_hijo}</b>`
                    : "";
                despertar = `Dormiste a saltos en la habitación matrimonial junto a <b>${stats.nom_pareja}</b>, con el oído pegado a cada crujido de la madera${notaHijo}.`;
            } else if (!esFamiliaOPareja && hayAliados) {
                const miliNota = stats.aliados.milagros
                    ? ` Al despuntar la luz, <b>Milagros</b> sale de la pieza con la mochila ya colgada al hombro, mirando por la rendija de la persiana hacia el oeste sin probar bocado.`
                    : "";
                despertar = `Les dejaste las dos habitaciones a los gurises para que pudieran bajar un cambio y vos te quedaste en el sofá de la sala, ${p("vestido", "vestida")} y con tu arma al alcance de la mano, cabeceando entre ruidos del barrio.${miliNota}`;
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
                escenaCocina += `<br><br>Desde la sala se van acercando ${listarAliados(false, false)}, moviéndose con esa incomodidad tiesa de los desconocidos metidos de golpe bajo el mismo techo, todos igual de asustados y sin saber bien qué lugar ocupar.`;
            }

            return `<h2 style='text-align:center; font-family:Cinzel, serif; color:#c4995c;'>CAPÍTULO II<br><span style='font-size:1.2rem; color:#a36b6b;'>EL MURO DE AEROCLUB</span></h2>
            <b>Viernes, 07:45 hs. Barrio Aeroclub, Posadas.</b><br><br>
            ${despertar}<br><br>
            En la cocina te golpea lo que <b>dejó de sonar</b>: el motor de la heladera murió durante la madrugada y un hilito de agua tibia empieza a correr por debajo de la puerta del freezer.<br><br>
            Abrís la canilla de la bacha y el chorro cae con buena presión desde el <b>tanque elevado</b>. Enseguida te cae la ficha que te enfría el estómago: cuando se cortó la luz en toda la ciudad, las bombas de la red de la calle murieron con ella. <b>Lo único que tienen en toda la casa es lo que alcanzó a juntarse allá arriba en el tanque.</b>${escenaCocina}<br><br>
            Tenés la mano todavía sobre la canilla abierta mientras el agua corre hacia el desagüe.`;
        },
        opciones: [
            {
                texto: "Juntar ya mismo todas las ollas, botellas, termos y bidones vacíos de la cocina, llenarlos hasta el tope y recién después salir un segundo a cortar la llave de paso del tanque para no perder ni una gota por descuido.",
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
                texto: "Llenar la pava para unos mates, refrescarse rápido la cara y dejar la llave abierta por ahora mientras se acomodan: si arrancan el viernes en modo pánico, nadie va a poder pensar.",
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
        texto: () => {
            const hayAliados = hayAliadosCap2();
            const aguaTexto = stats.agua_racionada
                ? `En cinco minutos llenan cuanto bidón, botella, olla y termo encuentran en las alacenas, ordenándolos contra la pared de la cocina. Recién cuando el último envase rebalsa, entreabrís la puerta lateral vigilando la zanja de enfrente, salís dos pasos y girás con fuerza la <b>llave de paso del tanque</b> antes de volver a trabar el pasador. Esa reserva no se toca sin orden.`
                : `Llenan la pava para calentar agua con la garrafa y se mojan la cara antes de cerrar bien las canillas. El agua sigue corriendo si alguien se descuida, pero el primer mate baja apenas el temblor de las manos.`;

            const radioTexto = stats.radio
                ? `Apoyás sobre la mesa la radio policial que rescataste anoche. Entre ráfagas de estática blanca se alcanza a colar un último parte quebrado antes de que la frecuencia muera para siempre: <i>«...cayeron el microcentro, Villa Cabello y Garupá... puente internacional cerrado desde Paraguay... sin respuesta de Oberá ni Eldorado... repliegue a...»</i>. Después, nada. Silencio muerto.`
                : `Prendés la vieja radio portátil a pilas de la mesada y movés el dial despacio. De diez emisoras de Posadas, nueve son estática pura. En una AM de Corrientes que entra y sale con ruido metálico, un locutor con la voz rota alcanza a decir que Misiones está incomunicada desde la madrugada, que cerraron el puente con Encarnación y que los grandes centros urbanos cayeron en menos de doce horas. Un chasquido corta también esa señal.`;

            let convivencia = "";

            if (stats.vinculo === "familia" && hayAliados) {
                const detonante = stats.aliados.milagros
                    ? `Apenas muere la radio, <b>Milagros</b> se para de golpe arrastrando la silla contra el piso. Tiene la voz quebrada al límite del llanto:<br>—¿Escucharon eso?! ¡Cayó todo el sur! Profe, anoche me prometió que hoy temprano cortábamos por los caminos de tierra hasta Itaembé Miní, ¡mi mamá y mis hermanos están solos allá!`
                    : `Apenas muere la radio, ${stats.aliados.enzo ? "<b>Enzo</b>" : "<b>Sofía</b>"} se levanta ${stats.aliados.enzo ? "nervioso" : "nerviosa"} golpeando sin querer el borde de la mesa y levantando la voz:<br>—¡No puede ser que se haya cortado todo así, alguien tiene que tener señal en algún lado!`;

                const frenoPareja = stats.pareja_gen === "f"
                    ? `—¡Basta! ¡Bajen la voz ya mismo! —les corta en seco, agachándose rápido junto a <b>${stats.nom_hijo}</b> para ${hijoTexto("abrazarlo", "abrazarla")} despacio y hablarle bajito—. Tiene autismo. Los gritos y tanta gente extraña moviéndose de golpe ${hijoTexto("lo", "la")} desbordan. Yo entiendo que estén asustados, pero esta es mi casa y acá adentro se habla despacio. ¿Quedó claro?`
                    : `—Ey, ey... frenen todos un segundo —corta en seco con la mandíbula tensa, apoyándole una mano firme en el hombro a <b>${stats.nom_hijo}</b> mientras le habla bajito al oído para ${hijoTexto("bajarlo", "bajarla")}—. Tiene autismo. Si empiezan a los gritos o a correr acá adentro ${hijoTexto("lo", "la")} van a desbordar, y hoy no podemos perder el control. Bajen un cambio todos.`;

                const reacciones = [];
                if (stats.aliados.sofia) reacciones.push(`<b>Sofía</b> asiente rápido pidiendo perdón en un susurro`);
                if (stats.aliados.enzo) reacciones.push(`<b>Enzo</b> baja la cabeza incómodo`);
                if (stats.aliados.milagros) reacciones.push(`<b>Milagros</b> se tapa la boca con una mano, temblando, y susurra un perdón ahogado, pero no se vuelve a sentar`);

                convivencia = `${detonante}<br><br>
                El ruido seco y el grito hacen estallar la tensión en el comedor. <b>${stats.nom_hijo}</b> suelta un gemido agudo, se aprieta fuerte las orejas contra la cabeza y golpea dos veces la mesa con los puños cerrados, mirando a los desconocidos con pánico.<br><br>
                Al instante, <b>${stats.nom_pareja}</b> se interpone firme entre la mesa y tus alumnos, con los ojos clavados en ellos.<br>
                ${frenoPareja}<br><br>
                El silencio cae como un ladrillo. ${reacciones.join("; ")}. <b>${stats.nom_pareja}</b> gira despacio la vista hacia vos: —<b>${nombreProta()}</b>, ordená esto ahora porque no sabemos ni contra qué estamos encerrados.`;
            } else if (stats.vinculo === "familia" && !hayAliados) {
                convivencia = `Cuando la radio se apaga, el silencio de la casa se vuelve asfixiante. <b>${stats.nom_hijo}</b> empieza a balancearse cada vez más rápido contra la silla, inquieto por la falta de luz y por los aullidos que se escucharon anoche, tarareando fuerte para tapar la quietud rara del barrio.<br><br>
                <b>${stats.nom_pareja}</b> se sienta a su lado para ${hijoTexto("acompañarlo", "acompañarla")} y te mira con una angustia serena pero filosa.<br>
                —<b>${nombreProta()}</b>, pensá en frío —te dice en voz baja para no ${hijoTexto("alterarlo", "alterarla")} más—. Con el autismo de <b>${stats.nom_hijo}</b>, si tenemos que quedarnos en silencio absoluto o salir corriendo en medio de un quilombo, no le podés pedir que se quede ${hijoTexto("quieto y mudo", "quieta y muda")} como un soldado. Esta casa es de madera, no tenemos luz y el tanque no dura para siempre. Y desde el martes a la siesta vos sabés algo que todavía no terminaste de contarme.`;
            } else if (stats.vinculo === "pareja" && hayAliados) {
                const miliPaso = stats.aliados.milagros
                    ? `Apenas se apaga la radio, <b>Milagros</b> da un paso hacia la puerta apretando su mochila. —Profe, dijeron que cayó todo el sur... usted me prometió anoche que hoy temprano íbamos a Itaembé Miní. No me puedo quedar sentada acá.<br><br>`
                    : "";
                const vocero = stats.aliados.enzo ? "<b>Enzo</b>" : "<b>Sofía</b>";
                convivencia = `${miliPaso}<b>${stats.nom_pareja}</b> se apoya contra la mesada con los brazos cruzados, midiendo en silencio a ${listarAliados(false, false)} antes de clavarte la mirada a vos.<br>
                —<b>${nombreProta()}</b>, todo bien con que los hayas sacado del Montoya —te dice directo, sin gritar pero sin vueltas—. Pero acá casi ni nos conocemos, tenemos una casa de madera abierta por los cuatro costados y la radio acaba de decir que Posadas se hizo pelota. Antes de que nadie abra esa puerta, decinos qué carajo es lo que hay afuera y cómo nos vamos a manejar.<br><br>
                ${vocero} traga saliva y responde con franqueza seca: —Nadie quería meterse de prepo en tu casa. Pero afuera nos comen vivos. No nos queda otra que aguantarnos juntos.`;
            } else if (stats.vinculo === "pareja" && !hayAliados) {
                convivencia = `Apagás la radio. <b>${stats.nom_pareja}</b> apoya las palmas sobre la mesa y te mira fijo.<br>
                —Más de la mitad de la ciudad desapareció en una noche, <b>${nombreProta()}</b> —te dice con la voz tirante—. No me vengas con el comunicado del gobierno. Desde el martes a la siesta que estás ${p("distinto", "distinta")}. ¿Esto tiene que ver con ese vivo que viste en el celular?`;
            } else if (stats.vinculo === "soltero" && hayAliados) {
                const miliPaso = stats.aliados.milagros
                    ? `Apenas se apaga la radio, <b>Milagros</b> se levanta tensa apretando las correas de su mochila. —Profe, usted escuchó igual que yo: cayó todo el sur. Anoche me dijo que hoy íbamos a Itaembé Miní...<br><br>`
                    : "";
                const vocero = stats.aliados.enzo ? "<b>Enzo</b>" : "<b>Sofía</b>";
                const gestoMili = stats.aliados.milagros ? ` la frena despacio del brazo y` : "";
                convivencia = `${miliPaso}${vocero}${gestoMili} te mira con franqueza seca: —Profe, sin ofender, apenas nos conocemos de cursar y estamos todos igual de cagados en las patas. Antes de salir a la calle a ciegas, decinos la posta: ¿qué mierda son esos bichos?`;
            } else {
                convivencia = `Apagás la radio. Posadas, Oberá y Eldorado callaron en menos de doce horas; del resto del país y del mundo no llega una sola señal. Nadie sabe cuántos quedaron vivos ni hasta dónde llegó esto. Estás ${p("solo", "sola")} frente a la mesa: si no ordenás ahora mismo lo que viste desde el martes, la próxima puerta que abras te va a matar.`;
            }

            return `${aguaTexto}<br><br>${radioTexto}<br><br>${convivencia}`;
        },
        opciones: () => {
            const hayGente = stats.vinculo !== "soltero" || hayAliadosCap2();
            if (!hayGente) {
                return [{
                    texto: "Agarrar tu cuaderno de apuntes y una lapicera Bic para bajar al papel lo único concreto que sabés desde el martes.",
                    destino: "cap2_cuaderno_bocetos"
                }];
            }

            const botones = [];
            if (stats.aliados.milagros) {
                const respaldo = stats.vinculo !== "soltero"
                    ? `Mirar primero a ${stats.nom_pareja} respaldando las reglas de la casa, y hablarle firme pero con calma a Milagros`
                    : `Hablarle firme pero con calma a Milagros`;
                botones.push({
                    texto: `${respaldo}: «No me olvidé de mi palabra, Milagros. Pero si salimos ahora sin saber a qué nos enfrentamos, nos matan en la esquina. Dame diez minutos en esta mesa».`,
                    destino: "cap2_cuaderno_bocetos",
                    accion: () => {
                        aplicarUnaVez("cap2_tono_mesa", () => {
                            stats.moral += 5;
                            stats.prudente += 1;
                        });
                    }
                });
            } else {
                const respaldo = stats.vinculo !== "soltero"
                    ? `respaldar a ${stats.nom_pareja}`
                    : `ordenar al grupo`;
                botones.push({
                    texto: `Bajar la tensión con calma, ${respaldo} y sacar un cuaderno sobre la mesa: «Siéntense y hablen bajito. Nadie más acá vio cómo empezó esto el martes».`,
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
                texto: "Cortar la incomodidad de raíz, con autoridad seca: «Nadie pidió terminar así y todos estamos muertos de miedo, pero afuera nos despedazan. O tiramos juntos y nos escuchamos diez minutos, o no pasamos el viernes».",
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
        texto: () => {
            const estaSolo = stats.vinculo === "soltero" && !hayAliadosCap2();
            const introHabla = estaSolo
                ? `vas trazando las líneas en silencio para obligarte a pensar en frío`
                : `arrancás despacio`;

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

            return `Agarrás un cuaderno grueso de tus clases y una lapicera Bic. En la primera hoja en blanco escribís un título apretado arriba de todo: <b>REGISTRO — POSADAS</b>. No es una clase; es un cuaderno de campo para anotar lo que vayan descubriendo y no repetir errores que cuestan la vida.<br><br>
            —Esto no empezó anoche en el Montoya —${introHabla}—. Empezó el martes a las cuatro de la tarde, en un vivo de Instagram desde una excavación ilegal en San Ignacio Miní. Cuatro activistas forzaron una cripta, sacaron un libro del siglo XVII —el <i>Códice de Loreto</i>— y rompieron una losa de piedra.<br><br>
            Con trazos rápidos y nerviosos dibujás tres siluetas sobre las líneas rayadas y girás el cuaderno hacia el centro de la mesa.<br><br>
            —Lo único que puedo asegurar con cien por ciento de certeza es lo que vi en esa pantalla antes de que se cortara. Del hueco salió una niebla espesa color barro seco. El pibe que encabezaba el grupo, <b>Mateo</b>, se dobló en cuatro patas con la mandíbula dislocada, pelo oscuro brotándole de la espalda y un aullido que me hizo vibrar el teléfono. Otro, <b>Gael</b>, se encogió hasta la mitad con un silbido helado y un sombrero de paja podrido tejéndose desde el cráneo. La tercera, <b>Mía</b>, se estiró de forma imposible, altísima, sin rostro debajo de un velo de pelo negro mojado.<br><br>
            Apoyás la punta de la lapicera en un espacio vacío al costado de los tres garabatos y hacés una marca de pregunta.<br><br>
            —Y había una cuarta, <b>Yara</b>, la que sostenía la cámara. Ella soltó el celular al barro justo antes de que se cortara el vivo. No llegué a ver en qué se transformó... pero el golpe seco del teléfono cayendo al piso me hizo pensar que ella también se desplomó contra la tierra, pegada a esa cripta abierta.${bloqueReacciones}<br><br>
            El cuaderno queda abierto frente a vos. Podés arrancar explicando el origen histórico del libro —<b>1616, 1641 y qué significa de verdad la <i>Yvy Marãey</i></b>— o ir primero a lo que vieron físicamente anoche en la calle y cruzarlo con las leyendas.`;
        },
        opciones: [
            {
                texto: "Empezar por la raíz: explicar el Códice de 1641, quién fue Paytara chico y qué significa realmente «La Tierra Sin Mal».",
                destino: "cap2_historia_yvy_maraey",
                accion: () => {
                    aplicarUnaVez("cap2_raiz_bonus", () => { stats.estrategia += 5; });
                }
            },
            {
                texto: "Ir directo a lo práctico primero: analizar qué son los bichos del cuaderno y los síntomas físicos reales de los infectados que vieron anoche.",
                destino: "cap2_bestiario_y_rabia"
            }
        ]
    }
});

// ============================================================================
// BLOQUE 1B: YVY MARÃEY, EL CUADERNO DE CAMPO Y LA ANATOMÍA DE LA RABIA
// ============================================================================
Object.assign(escenas, {
    cap2_historia_yvy_maraey: {
        nuevaPagina: true,
        accion: () => {
            stats.cap2_visto_historia = true;
            aplicarUnaVez("cap2_raiz_bonus", () => {
                stats.estrategia += 5;
            });
        },
        texto: () => {
            const estaSolo = stats.vinculo === "soltero" && !hayAliadosCap2();
            const modoRelato = estaSolo
                ? `vas ordenando las palabras en tu cuaderno para ver el cuadro entero`
                : `decís en voz baja`;

            const ap = apellidoProta();
            let bloqueLinaje = "";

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
                bloqueLinaje = `—Cerré el video antes de leer el final de esa hoja —admitís—. Nombraba 1641, el año de Mbororé, y a un tal «hereje Ñamandú», seguramente <b>Karaí Paytara Mirĩ</b> —el hijo del viejo chamán Paytara de 1616—, queriendo desbautizar a su gente en medio de la guerra colonial. Pero los curas del siglo XVII le decían «demonio» a cualquier peste que no sabían explicar. Yo sigo sin comprar cuentos de brujería: para mí abrieron una cripta sellada y soltaron una peste real... aunque el odio que había detrás de ese manuscrito te deja helado igual.`;
            }

            const preguntaPareja = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `<br><br><b>${stats.nom_pareja}</b> apoya el codo sobre la mesa, mirándote fijo. —Esperá, <b>${nombreProta()}</b>. Si ese chamán quería limpiar la <i>Tierra Sin Mal</i>... ¿por qué están matando a todo el mundo por igual? Acá hay gente común, gurises, familias que no le hicieron nada a nadie.`
                : "";

            let cierreCocina = `Un silencio espeso cae sobre la cocina.`;
            if (stats.vinculo === "familia") {
                cierreCocina += ` En su silla, <b>${stats.nom_hijo}</b> deja de golpear el lápiz un segundo y mira los trazos negros del cuaderno antes de volver a taparse una oreja.`;
            }
            if (stats.aliados.milagros) {
                cierreCocina += ` <b>Milagros</b> aprieta las manos temblorosas sobre su mochila, con los ojos húmedos: —Pero mi mamá no tuvo la culpa de nada, profe...`;
            }

            return `Apoyás la lapicera en el margen izquierdo del cuaderno y escribís dos fechas una debajo de la otra: <b>1616</b> y <b>1641</b>. Cuando hablás de historia, la voz te sale más firme; por unos minutos dejás de ser un sobreviviente ${p("acorralado", "acorralada")} y volvés a ser el docente que busca entender por qué el mundo se parte.<br><br>
            —Antes de pensar qué son esos bichos, hay que entender qué significa <b>Yvy Marãey</b> —${modoRelato}—. Para los guaraníes antiguos, la <i>Tierra Sin Mal</i> no era un cuento lindo ni el cielo después de la muerte. Era un lugar real al que se caminaba en vida, hacia el este, huyendo de la corrupción, del hambre y de la violencia. Una tierra limpia, guiada por <b>Ñamandú</b>, el Padre Primero, el Creador.<br><br>
            Señalás las dos fechas en el margen.<br>
            —Ahora fijate en el año del códice: <b>1641</b>. En la historia de Misiones ese año no es uno más: fue el año de la <b>Batalla de Mbororé</b>, cuando miles de guaraníes de las reducciones jesuíticas se mataron a tiros y flechazos contra los bandeirantes paulistas.<br><br>
            ${bloqueLinaje}${preguntaPareja}<br><br>
            Mirás por la ventana hacia el barrio Aeroclub: cuadras de asfalto roto, cables cortados y el monte verde apretando desde el fondo, esperando para taparlo todo de nuevo.<br><br>
            —Porque para lo que despertaron ahí abajo, <b>el mal somos nosotros</b> —respondés con una calma amarga—. No importa si te creés buena persona o si vas a misa los domingos. Pensalo un segundo: llegamos acá, volteamos el monte, secamos los arroyos, corrimos a los animales y llenamos la tierra colorada de cemento y basura. Y encima, cuando no estamos destruyendo la selva, nos matamos entre nosotros... exactamente igual que en 1641, cuando arrastramos a los guaraníes —los que cuidaban este monte— a nuestras propias guerras y matanzas. Si Paytara chico invocó la <i>Tierra Sin Mal</i> para borrar al que trajo el mal a esta tierra, la maldición no hace diferencias: <b>para que la selva vuelva a quedar limpia, tiene que desaparecer la especie humana entera</b>.<br><br>
            ${cierreCocina}<br><br>
            La idea pesa como plomo en el aire.`;
        },
        opciones: () => {
            const textoSospecha = stats.linaje !== "Escéptico"
                ? ` y la sospecha helada de que tu apellido en ese códice no es coincidencia`
                : ``;
            const destinoSig = () => !stats.cap2_visto_bestiario ? "cap2_bestiario_y_rabia" : "cap2_cierre_mesa";

            return [
                {
                    texto: `Asentir despacio, asumiendo el peso de lo que acaban de entender${textoSospecha}. «No importa si el hombre destruyó el monte: esta es nuestra vida y la vamos a defender igual».`,
                    destino: destinoSig,
                    accion: () => {
                        aplicarUnaVez("cap2_postura_historia", () => {
                            stats.moral += 5;
                            stats.estrategia += 5;
                        });
                    }
                },
                {
                    texto: "Cortar el clima filosófico de cuajo con frialdad práctica: «Basta de discursos de culpa. No somos responsables de 1641 y ninguna bestia va a decidir quién vive. Vamos a lo que sirve para sobrevivir hoy».",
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
        accion: () => {
            stats.cap2_visto_bestiario = true;
            stats.cuaderno_entradas.lobizon = true;
            stats.cuaderno_entradas.pombero = true;
            stats.cuaderno_entradas.malavision = true;
            stats.cuaderno_entradas.tejujagua = true;
        },
        texto: () => {
            const enzoIntro = stats.aliados.enzo
                ? `<br><br><b>Enzo</b> se inclina apenas sobre el cuaderno, con la cara tensa. —Entonces vamos a anotar solo lo que sabemos seguro, profe, y dejar hojas en blanco atrás para ir completando si nos cruzamos con algo más.`
                : "";

            const enzoLobizon = stats.aliados.enzo
                ? ` —Antes de verlo te golpea un olor podrido a tumba abierta —agrega Enzo en voz baja—. Y ojo con los perros del barrio: cuando anda cerca no le ladran, bajan la cola, lloran finito y se meten abajo de la cama.`
                : "";

            const enzoPombero = stats.aliados.enzo
                ? ` —Y jamás contesten si escuchan un silbido de noche —advierte Enzo—. Si suena lejos es porque ya lo tenés atrás. También sabe imitar voces conocidas para hacerte abrir.`
                : "";

            const preguntaPareja = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `<br><br><b>${stats.nom_pareja}</b> traga saliva, mirando la punta de tu lapicera. —<b>${nombreProta()}</b>... eso explica a cuatro monstruos. ¿Pero y los miles de vecinos que se volvieron locos anoche en el centro y acá en la esquina?`
                : "";

            return `Volvés a la hoja de los tres bocetos y trazás una línea limpia debajo para ir armando un registro serio.<br><br>
            —Al principio, apenas vi la palabra <i>Lobizón</i> en el códice, pensé en la leyenda clásica de los siete hijos malditos de Tau y Keraná —explicás despacio—. Pero mirando bien lo que apareció en el vivo, <b>no encajan todos ahí</b>: el Pombero y la Mala Visión no son hijos de Tau, vienen de otro tronco del folclore de acá. Lo que se soltó no es una sola familia de monstruos: es una mezcla oscura de leyendas antiguas del monte tirando juntas contra nosotros.${enzoIntro}<br><br>
            Asentís. Pasás la lapicera por las <b>únicas cuatro entradas</b> que tienen sentido escribir hoy en el cuaderno:<br><br>
            • <b>1. El Lobizón — Mateo (Confirmado):</b> El más fuerte de todos, el que parece comandar al resto. En las leyendas de acá no es un hombre lobo de película: es el señor de los cementerios y la carroña, con su fuerza al máximo los <b>martes y los viernes</b> —<i>justo como el martes del vivo y hoy que es viernes</i>—.${enzoLobizon} Dicen que las balas comunes apenas lo frenan; solo lo quema el fuego o el hierro marcado.<br><br>
            • <b>2. El Pombero — Gael (Confirmado):</b> El dueño de la noche. Petiso, retacón, con pelo duro hasta en las palmas de las manos y las plantas de los pies: <b>camina sin hacer un solo ruido</b>. Te puede probar el picaporte sin que lo escuches pisar el ripio.${enzoPombero}<br><br>
            • <b>3. La Mala Visión — Mía (Confirmado):</b> Espectro de caminos oscuros, neblina y pasillos cerrados. Altísima, sin rostro debajo del pelo negro. Antes de aparecer cae un frío seco que te corta el sudor y larga un lamento largo de mujer perdida; si le gritás o le respondés, se te viene encima de golpe.<br><br>
            • <b>4. ¿Tejú Jaguá? — Yara (Sospecha):</b> Anotás el nombre con un signo de pregunta bien grande al lado. —No la vi cambiar, pero el teléfono se le cayó al barro justo al lado de la cripta abierta, como si ella misma se hubiera desplomado contra la tierra. En las leyendas, el <b>Tejú Jaguá</b> es un lagarto colosal de siete cabezas de perro y ojos que arrojan fuego; demasiado pesado para correr por Posadas, hecho para vivir bajo tierra cuidando cuevas y tesoros. Si Yara quedó allá abajo custodiando el Códice en San Ignacio... todavía no es nuestro problema de hoy.<br><br>
            Mirás las decenas de hojas rayadas en blanco que quedan atrás en el cuaderno.<br><br>
            —Y una cosa más —cerrás esa página—. A diferencia de los infectados que corren ciegos, los cuatro de San Ignacio entraron conscientes ahí. Si conservan memoria, <b>piensan, hablan y dirigen al resto</b>. Y por lo rápido que cayó toda la provincia, seguro se repartieron en distintas direcciones.${preguntaPareja}`;
        },
        opciones: [
            {
                texto: "Dar vuelta la hoja del cuaderno y analizar en frío a los infectados comunes: las manadas y los síntomas físicos brutales que vieron anoche.",
                destino: "cap2_anatomia_rabia"
            }
        ]
    },

    cap2_anatomia_rabia: {
        nuevaPagina: true,
        accion: () => {
            stats.cuaderno_entradas.aoao = true;
            aplicarUnaVez("cap2_anatomia_bonus", () => {
                stats.estrategia += 5;
            });
        },
        texto: () => {
            const introSofia = stats.aliados.sofia
                ? `<b>Sofía</b> acerca su silla un poco más, bajando la voz para no alterar el clima del comedor. —Yo me fijé bien en el tipo que se transformó en el pasillo y en los de la plaza, profe. No parecían fantasmas ni demonios mágicos. Eran personas hechas mierda por dentro.`
                : `Repasás mentalmente las caras que te quedaron grabadas desde el Montoya hasta la entrada de tu terreno.`;

            const gestoSofia = stats.aliados.sofia
                ? ` —decís despacio mientras a Sofía se le abren los ojos al instante al agarrar la misma idea—.`
                : ` —decís despacio—.`;

            const motivoExterminio = stats.cap2_visto_historia
                ? `la lógica de la <i>Tierra Sin Mal</i>`
                : `lo que sea que despertaron en San Ignacio`;

            const respuestaPareja = (stats.vinculo === "familia" || stats.vinculo === "pareja")
                ? `<br><br><b>${stats.nom_pareja}</b> te mira conteniendo el aire. —¿Decís que si aguantamos encerrados varios días... la mayoría de los contagiados se van a morir solos?<br>`
                : `<br><br>`;

            return `Dás vuelta la hoja y escribís un título nuevo: <b>LOS INFECTADOS (OBSERVACIONES DIRECTAS)</b>.<br><br>
            ${introSofia}<br><br>
            —Exacto —asentís, anotando cada rasgo concreto que vieron con sus propios ojos—. Hay que separar dos fenómenos que están pasando a la vez:<br><br>
            • <b>Los rasgos físicos del contagio:</b> Cuando alguien recibe un rasguño, a los cinco segundos el cuerpo le revienta. Lo que vimos de cerca es brutal: <b>escupen sangre oscura y bilis</b>, tienen los <b>ojos completamente inyectados en sangre</b>, las <b>venas negras e hinchadas</b> a punto de estallar en el cuello y los brazos, y hasta los <b>dientes y las uñas les sobresalen de forma antinatural</b>, desgarrando las encías y las puntas de los dedos por la presión y los espasmos. No es una posesión limpia: es una <b>rabia real hiperacelerada</b> que les está destruyendo el organismo a toda velocidad.<br><br>
            • <b>La caza en manada (¿Ao Ao?):</b> —Y fíjense en cómo actúan cuando te rodean —anotás un apunte al pie con otro signo de pregunta—. Si te cruza uno solo, te rasguña y sigue de largo para contagiarte. Pero cuando se juntan tres o cuatro, no te dejan mutar: se te tiran encima a devorarte vivo. En el folclore de acá eso recuerda demasiado al <b>Ao Ao</b>, bestias en jauría que se llaman con un ladrido seco y que, si te encerrás arriba, <b>cavan alrededor de las raíces o los pilotes hasta tumbar todo</b> —solo la palmera <i>pindó</i> los frena—. No sé si el Ao Ao real anda suelto por ahí todavía... lo dejo anotado con signo de pregunta hasta que veamos algo concreto.<br><br>
            Te frenás un segundo con la lapicera en el aire, mirando la lista de síntomas físicos que acabás de escribir: <i>sangre y bilis, venas reventadas, ojos sangrando, esfuerzo extremo sin parar ni tomar una gota de agua</i>.<br><br>
            —¿Se dan cuenta de lo que implica esto?${gestoSofia} Ningún cuerpo humano aguanta vomitando sangre y corriendo así durante semanas sin colapsar. Si ${motivoExterminio} busca vaciar la tierra de seres humanos, <b>los infectados no necesitan vivir para siempre: solo necesitan matarnos rápido antes de reventar ellos mismos</b>.${respuestaPareja}—Es una hipótesis —aclarás con cautela, subrayando la frase en el cuaderno—. Todavía no vimos morir a ninguno solo, así que no podemos apostar la vida a eso hoy. Pero si llegara a ser verdad, el problema a largo plazo no van a ser los vecinos rabiosos... <b>van a ser las bestias conscientes de San Ignacio, que esas sí siguen vivas y pensando</b>.<br><br>
            Dejás la lapicera apoyada en el medio del cuaderno abierto. Quedan montones de hojas en blanco esperando lo que todavía no conocen.`;
        },
        opciones: () => {
            const botones = [];
            if (!stats.cap2_visto_historia) {
                botones.push({
                    texto: "«Antes de pararnos de la mesa, tengo que contarles lo que decía el Códice de 1641 y qué significa La Tierra Sin Mal».",
                    destino: "cap2_historia_yvy_maraey"
                });
            }
            botones.push({
                texto: "Cerrar la charla por ahora, dejar el cuaderno a mano sobre la mesa y pasar a lo urgente del viernes.",
                destino: "cap2_cierre_mesa"
            });
            return botones;
        }
    },

    cap2_cierre_mesa: {
        nuevaPagina: true,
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

            const deudaMilagros = (stats.milagros_llevada_jueves === false && stats.aliados.milagros)
                ? `<br><br>Pero antes de que puedas dar un solo paso hacia la puerta, <b>Milagros</b> se planta en el medio del comedor con la mochila ya colgada en los hombros y las llaves de su casa apretadas entre los dedos. Tiene los ojos húmedos y fijos en vos.<br>—Profe... ya escuché todo lo del cuaderno —dice con la voz temblando pero firme—. Ahora cumpla su palabra. Anoche me dijo que hoy temprano cortábamos por las calles de tierra hasta Itaembé Miní.`
                : "";

            return `El cuaderno queda abierto sobre la mesa de la cocina. Nadie agrega nada durante unos segundos. El calor empieza a hacerse sentir debajo del techo de chapa y afuera, en alguna calle lejana del barrio, un perro ladra dos veces y se calla de golpe.<br><br>
            ${cierreGrupo}${deudaMilagros}`;
        },
        opciones: () => {
            if (stats.milagros_llevada_jueves === false && stats.aliados.milagros) {
                return [{
                    texto: "Encarar a Milagros y decidir qué hacer con su pedido.",
                    destino: "cap2_deuda_milagros"
                }];
            }
            return [{
                texto: "Salir un segundo al patio delantero para medir el terreno y definir la prioridad del día.",
                destino: "cap2_evaluacion_muro"
            }];
        }
    }
});

