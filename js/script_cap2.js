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

