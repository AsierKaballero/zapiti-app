# A Fala en la app

Las tres hablas del Val de Xálima (mañegu, valverdeiru y lagarteiru) están a medio traducir a propósito: solo se usan palabras documentadas y lo demás se queda en castellano.

## Fuentes

- Miroslav Valeš, [*Diccionariu de A Fala: lagarteiru, mañegu, valverdeñu*](https://archive.org/details/diccionariu-a-fala-2022), CIDLeS, 2021, y su segunda edición web de noviembre de 2022. Tiene los derechos reservados: se consulta y se cita, pero no se copia en la app.
- Asociación Cultural A Nosa Fala, *Ortografía de A Fala* (2017), en [mañegu](https://ulagartuverdi.wordpress.com/wp-content/uploads/2019/03/ortografia-de-a-fala_2017_man.pdf), [lagarteiru](https://ulagartuverdi.wordpress.com/wp-content/uploads/2019/03/ortografia-de-a-fala_2017_lag.pdf) y [valverdeñu](https://ulagartuverdi.wordpress.com/wp-content/uploads/2019/03/ortografia-de-a-fala_2017_val.pdf).

La página de cada palabra está en `src/i18n/fala/glossary.ts`. Una prueba falla si una frase usa una palabra que no está ahí para esa habla.

**Las palabras están documentadas; las frases las ha compuesto Claude con ellas y ningún hablante las ha revisado todavía.**

## Repaso del 30 de diciembre de 2026

Se cruzaron todos los textos de la app con las dos ediciones. La de 2022 añade «trucu», que da también como tipo de juego en lagarteiru y valverdeiru. Asier da por buenas las frases por ahora; se revisarán con hablantes más adelante.

## Sin fuente todavía

Se quedan en castellano:

- Los nombres de las cartas. El diccionario recoge «oiru», «copa», «espá/ispá», «bastu» (solo como adjetivo), «rei» y «cabalu», pero no dice que se usen para la baraja, y no recoge «sota», «as» ni «naipe».
- Los términos del juego: ahorrisi, chica, chinos, matas, arrayar, al ver, ser mano.
- «Partida» (se usa «xhugu / xogu / ixhogu»), «rival» (se usa «contrariu»), «torneo» (se usa «campeonatu»), «victoria» (se usa «gañá»), «aprendiz», «desempate», «bronce» y «diamante».
- Las lecciones y las reglas completas: son explicaciones largas y sus términos clave están en los puntos anteriores.

El diccionario sí recoge el nombre del juego: **dápiti** en mañegu y **zápiti** en lagarteiru y valverdeiru.

## Frases para revisar

| Castellano | Mañegu | Valverdeiru | Lagarteiru |
| --- | --- | --- | --- |
| Secciones | Secciós | Seccións | Secciós |
| Jugar | Xhugal | Xugal | Ixhugal |
| Aprender | Aprendel | Aprendel | Aprendel |
| Ranking | Clasificación | Clasificación | Clasificación |
| Anotador | Marcaol | Marcadol | Marcadol |
| Volver | Volvel | Volvel | Volvel |
| Cerrar | Fechal | Fechal | Fechal |
| Continuar | Siguil | Siguil | Siguil |
| Nosotros | Nos | Nos | Nos |
| Ellos | Elis | Elis | Elis |
| Empate | Empati | Empati | Impati |
| {n} malos | {n} maus | {n} maus | {n} maus |
| {n} buenos | {n} bos | {n} bos | {n} bos |
| Empatan entre sí | Empatan | Empatan | Impatan |
| Nada bueno | Ná bo | Ná bo | Ná bo |
| Levantar las cejas | Levantal as ceixhas | Levantal as cejas | Levantal as ceixhas |
| Guiñar un ojo | Guiñal un ollu | Guiñal un ollu | Guiñal un ollu |
| Sacar la lengua | Sacal a lengua | Sacal a lengua | Sacal a lengua |
| Tirar un beso | Tiral un beixhu | Tiral un beixu | Tiral un beixhu |
| Enseñar el pulgar | Ensinal o pulgar | Ensinal u pulgar | Isinal u pulgar |
| Enseñar el índice | Ensinal o índici | Ensinal u índici | Isinal u índici |
| Enseñar el meñique | Ensinal o piriquín | Ensinal u miñiqui | Isinal u piriquiñu |
| Cerrar los ojos | Fechal os ollus | Fechal us ollus | Fechal us ollus |
| Hoy la suerte es mía (Vitoria, al apostar) | Hoixhi a sorti é miña | | |
| Esta va de verdad (Nico, al apostar) | | Esta vai de verdai | |
| Esto es miel (Casilda, al apostar) | | Istu é mel | |
| Esto es de verdad (Silvestre, al apostar) | | | Istu é de verdai |
| ¡Truco! | ¡Trucu! | ¡Trucu! | ¡Trucu! |
| ¡Valen seis! | ¡Valin seis! | ¡Valin seis! | ¡Valin seis! |
| ¡Valen nueve! | ¡Valin novi! | ¡Valin novi! | ¡Valin novi! |
| ¡Valen doce! | ¡Valin dodi! | ¡Valin doci! | ¡Valin dodi! |
| ¡Valen quince! | ¡Valin quindi! | ¡Valin quinci! | ¡Valin quindi! |
| Señas lentas, al empezar la mano | Señas lentas, a o empezal a mano | Señas lentas, a u empezal a mano | Señas lentas, a u impezal a mano |
| Parroquiano | Parroquianu | Parroquianu | Parroquianu |
| Se fija más y a veces va de farol | Se fija máis i a vedis vai de farol | Se fija máis i a vecis vai de farol | Se fija máis i a vedis vai de farol |
| Maestro | Maestru | Maestru | Maestru |
| Señas rápidas en cualquier ronda | Señas lixheiras en cualquel ronda | Señas ligeiras en cualquel ronda | Señas lixheiras in cualquel ronda |
| Experto | Expertu | Expertu | Ixpertu |
| Disimula si le miras y engaña | Disimula si o miras i engana | Disimula si u miras i engaña | Disimula si u miras i ingaña |
| ¡Ven a mí! | ¡Ven a mi! | ¡Ven a mi! | ¡Ven a mi! |
| Voy a ti | Voi a ti | Voi a ti | Vo a ti |
| ¿Quieres? | ¿Ques? | ¿Ques? | ¿Ques? |
| ¡Quiero! | ¡Queru! | ¡Queru! | ¡Queru! |
| No quiero | Nun queru | Nun queru | Nun queru |
| ¡Jugamos! | ¡Xhugamus! | ¡Xugamus! | ¡Ixhugamus! |
| Nos vamos a casa | Vamus a casha | Vamus a casa | Vamus a casha |
| Yo querría. | Ei quindría. | Ei querría. | Ei quilnía. |
| Yo no querría. | Ei nun quindría. | Ei nun querría. | Ei nun quilnía. |
| Yo subiría. | Ei subiría. | Ei subiría. | Ei subiría. |
| Yo tiraría {carta}. | Ei tiraría {carta}. | Ei tiraría {carta}. | Ei tiraría {carta}. |
| Sin contar las señas, ganáis esta mano unas {outOfTen} de cada 10 veces. | Sin contal as señas, gañeis esta mano unhas {outOfTen} de ca 10 vedis. | Sin contal as señas, gañais esta mano unhas {outOfTen} de ca 10 vecis. | Sin contal as señas, gañeis esta mano unhas {outOfTen} de ca 10 vedis. |
| Según tu liga | Según a túa liga | Según a túa liga | Sigún a tu liga |
| {tier}. Los rivales mejoran cuando subes | {tier}. A mesha é máis forti ca ve que subis | {tier}. A mesa é máis forti ca ve que subis | {tier}. A mesha é máis forti ca ve que subis |
| Llevas {n} victorias seguidas | Levas {n} gañás siguías | Levas {n} gañás siguías | Levas {n} gañás siguías |
| Y perderás tu racha de {n} victorias. | I perdis a túa racha de {n} gañás. | I perdis a túa racha de {n} gañás. | I perdis a tu racha de {n} gañás. |
| Zápiti | Dápiti | Zápiti | Zápiti |
| El juego de cartas de la Sierra de Gata | O xhugu de cartas da Serra de Gata | U xogu de cartas da Serra de Gata | U ixhogu de cartas da Serra de Gata |
| Te esperan en la mesa | Te esperan na mesha | Te esperan na mesa | Te isperan na mesha |
| Seguir la partida | Siguil xhugandu | Siguil xugandu | Siguil ixhugandu |
| Abandonar | Abandonal | Abandonal | Abandonal |
| Echar una partida | Vamus a xhugal | Vamus a xugal | Vamus a ixhugal |
| Dificultad | Dificultai | Dificultai | Dificultai |
| Elegir el nivel de cada uno | Eligil o nivel de ca un | Elegil u nivel de ca un | Iligil u nivel de ca un |
| Tu compañero | O tei compañeiru | U tei compañeiru | U tei compañeiru |
| Rival de la derecha | Contrariu da dereita | Contrariu da dereita | Contrariu da dereita |
| Rival de la izquierda | Contrariu da esquerda | Contrariu da esquerda | Contrariu da esquerda |
| Una chica | Unha chica | Unha chica | Unha chica |
| Dos ganadas | Dúas gañás | Dúas gañás | Dúas gañás |
| Sentarse a la mesa | Sentalsi a mesha | Sentalsi a a mesa | Sentalsi a a mesha |
| Rápida | Lixheira | Ligeira | Lixheira |
| 4 repartos, uno por jugador. Gana la pareja con más chinos. Vale la mitad en el ranking. | 4 repartus, un por xhugaol. Gaña a parella con máis chinos. Vali a mitai na clasificación. | 4 repartus, un por xugadol. Gaña a parella con máis chinos. Vali a mitai na clasificación. | 4 repartus, un pur ixhugadol. Gaña a parella cun máis chinos. Vali a mitai na clasificación. |
| Gana la primera pareja que llega a 30 chinos. | Gaña a primeira parella que chega a 30 chinos. | Gaña a primeira parella que chega a 30 chinos. | Gaña a primeira parella que chega a 30 chinos. |
| Gana la primera pareja que se lleva dos chicas. | Gaña a primeira parella que leva dúas chicas. | Gaña a primeira parella que leva dúas chicas. | Gaña a primeira parella que leva dúas chicas. |
| ¿No has jugado nunca? | ¿Nun xhugastis nunca? | ¿Nun xugastis nunca? | ¿Nun ixhugastis nunca? |
| Empieza por la primera lección | Empeza por a primeira lección | Empeza por a primeira lección | Impeza pur a primeira lección |
| ¿Jugáis con cartas de verdad? | ¿Xhugueis con cartas de verdai? | ¿Xugais con cartas de verdai? | ¿Ixhugueis cun cartas de verdai? |
| Lleva aquí la cuenta de la partida | Leva aquí a conta do xhugu | Leva aquí a conta du xogu | Leva aquí a conta du ixhogu |
| ¿Abandonar la partida? | ¿Abandonal o xhugu? | ¿Abandonal u xogu? | ¿Abandonal u ixhogu? |
| Contará como derrota en el ranking. | Contará comu derrota na clasificación. | Contará comu derrota na clasificación. | Contará comu derrota na clasificación. |
| Seguir jugando | Siguil xhugandu | Siguil xugandu | Siguil ixhugandu |
| Ocho lecciones de un par de minutos. Al terminar podrás sentarte en cualquier mesa. | Oitu lecciós de dois minutus. Dispois ya sabis xhugal en cualquel mesha. | Oitu leccións de dois minutus. Dispois ya sabis xugal en cualquel mesa. | Oitu lecciós de dois minutus. Dispois ya sabis ixhugal in cualquel mesha. |
| Has completado todas las lecciones. Los ejercicios cambian cada vez, así que puedes repetirlas para practicar. | Acabastis as oitu lecciós. Os ejercicius cambian ca ve: o millol é practical máis. | Acabastis as oitu leccións. Us ejercicius cambian ca ve: u millol é practical máis. | Acabastis as oitu lecciós. Us ijircicius cambian ca ve: u millol é practical máis. |
| No existe esa lección | Nun hai esa lección | Nun hai esa lección | Nun hai esa lección |
| Vuelve a la lista de lecciones. | Volvel a as lecciós. | Volvel a as leccións. | Volvel a as lecciós. |
| Lección aprendida | Lección aprendía | Lección aprendía | Lección aprendía |
| Ya sabes jugar al Zápiti | Ya sabis xhugal a o Dápiti | Ya sabis xugal a u Zápiti | Ya sabis ixhugal a u Zápiti |
| Solo falta sentarse a la mesa. | Solu falta sentalsi a mesha. | Solu falta sentalsi a a mesa. | Solu falta sentalsi a a mesha. |
| Siguiente lección | Siguienti lección | Siguienti lección | Siguienti lección |
| Jugar una partida | Vamus a xhugal | Vamus a xugal | Vamus a ixhugal |
| Volver a las lecciones | Volvel a as lecciós | Volvel a as leccións | Volvel a as lecciós |
| Salir de la lección | Sel da lección | Sel da lección | Sel da lección |
| Progreso de la lección | Progresu da lección | Progresu da lección | Progresu da lección |
| ¡Eso es! | ¡Isu é! | ¡Isu é! | ¡Isu é! |
| No es así. | Nun é así. | Nun é así. | Nun é así. |
| Empatan las más altas | Empatan as máis altas | Empatan as máis altas | Impatan as máis altas |
| Vitoria te hace una seña | Vitoria te fai unha seña | Vitoria te fai unha seña | Vitoria te fai unha seña |
| Que la repita | Que a repita | Que a repita | Que a ripita |
| ¿Qué carta gana la ronda? | ¿Qué carta gaña a ronda? | ¿Qué carta gaña a ronda? | ¿Qué carta gaña a ronda? |
| {a} y {b} tienen la misma fuerza: empatan. | {a} i {b} tenin a misma forza: empatan. | {a} i {b} tenin a misma forza: empatan. | {a} i {b} tenin a misma forza: impatan. |
| {a} está por encima de las otras dos. | {a} gaña a as otras dúas. | {a} gaña a as otras dúas. | {a} gaña a as otras dúas. |
| Toca las cartas de la más fuerte a la más floja | Toca as cartas da máis forti a máis froixa | Toca as cartas da máis forti a a máis floja | Toca as cartas da máis forti a a máis froixa |
| El orden es {list}. | O ordin é {list}. | U ordin é {list}. | U ordin é {list}. |
| ¿Qué te dice tu compañera? | ¿Qué te didi a túa compañeira? | ¿Qué te di a túa compañeira? | ¿Qué te di a tu compañeira? |
| Será un instante. ¿Qué te ha dicho? | Será un istanti. ¿Qué te dixu? | Será un istanti. ¿Qué te diju? | Será un istanti. ¿Qué te dixu? |
| ¿Cuántos chinos marcan las monedas? | ¿Cuántus chinos marcan as moeas? | ¿Cuántus chinos marcan as monedas? | ¿Cuántus chinos marcan as monedas? |
| Oro | Oiru | Oiru | Oiru |
| El fruto de las encinas y alcornoques de la dehesa. | O frutu das encinas da devesha. | U frutu das encinas da devesa. | U frutu das indinas da devesha. |
| Olivo | Oliveira | Oliveira | Uliveira |
| Castaño | Castañu | Castañu | Castañu |
| Los castañares de San Martín de Trevejo, a los pies del Jálama. | Os castañus da Serra de Gata. | Us castañus da Serra de Gata. | Us castañus da Serra de Gata. |
| Jálama | Xálima | Xálima | Xálima |
| Una de las cumbres más altas de la sierra: Xálima en A Fala. | Unha das cumbris máis altas da serra. | Unha das cumbris máis altas da serra. | Unha das cumbris máis altas da serra. |
| Camino hacia {tier} | Camiñu a {tier} | Camiñu a {tier} | Camiñu a {tier} |
| Te faltan {points} para {tier} | Te faltan {points} pa {tier} | Te faltan {points} pa {tier} | Te faltan {points} pa {tier} |
| Has llegado a la cumbre | Ya estás na cumbri | Ya estás na cumbri | Ya istás na cumbri |
| Tu mejor liga: {tier} | A túa millol liga: {tier} | A túa millol liga: {tier} | A tu millol liga: {tier} |
| Tu mejor racha | A túa millol racha | A túa millol racha | A tu millol racha |
| Las ligas | As ligas | As ligas | As ligas |
| Salida | Iniciu | Iniciu | Iniciu |
| Subes al llegar a los puntos de la siguiente. Si acabas de subir, una sola derrota no te baja. Ganar a rivales más difíciles da más puntos, y abandonar cuenta como derrota. | Subis a o chegal a os puntus da siguienti. Dispois de subil, unha sola derrota nun te baixa. Gañal a contrarius máis difícilis dá máis puntus, i abandonal conta comu derrota. | Subis a u chegal a us puntus da siguienti. Dispois de subil, unha sola derrota nun te baja. Gañal a contrarius máis difícilis dá máis puntus, i abandonal conta comu derrota. | Subis a u chegal a us puntus da siguienti. Dispois de subil, unha sola derrota nun te baixa. Gañal a contrarius máis difícilis dá máis puntus, i abandonal conta comu derrota. |
| {n} puntos | {n} puntus | {n} puntus | {n} puntus |
| {won} ganadas de {total} | {won} gañás de {total} | {won} gañás de {total} | {won} gañás de {total} |
| Todavía no has jugado ninguna partida | Inda nun xhugastis | Inda nun xugastis | Inda nun ixhugastis |
| A {points} de adelantar a {name} | A {points} de pasal a {name} | A {points} de pasal a {name} | A {points} de pasal a {name} |
| Es una clasificación local con vecinos ficticios. | É unha clasificación local con vidiñus ficticius. | É unha clasificación local con viciñus ficticius. | É unha clasificación local cun vidiñus ficticius. |
| Últimas partidas | Últimus xhugus | Últimus xogus | Últimus ixhogus |
| Ganada | Gañá | Gañá | Gañá |
| Perdida | Perdía | Perdía | Perdía |
| Jugar la primera | Xhugal a primeira | Xugal a primeira | Ixhugal a primeira |
| Reglas y cartas | Reglas i cartas | Reglas i cartas | Reglas i cartas |
| Fuentes | Fontis | Fontis | Fontis |
| Cuatro monedas para contar cada mitad de la chica: primero los 15 malos y luego los 15 buenos. | Cuatru moeas pa contal ca mitai da chica: primeiru os 15 maus i dispois os 15 bos. | Cuatru monedas pa contal ca mitai da chica: primeiru us 15 maus i dispois us 15 bos. | Cuatru monedas pa contal ca mitai da chica: primeiru us 15 maus i dispois us 15 bos. |
| Lleva la cuenta de una partida de verdad y guárdala o compártela al acabar. | Leva a conta de un xhugu de verdai, pa guardal i compartil a o acabal. | Leva a conta de un xogu de verdai, pa guardal i compartil a u acabal. | Leva a conta de un ixhogu de verdai, pa guardal i compartil a u acabal. |
| Primera pareja | Primeira parella | Primeira parella | Primeira parella |
| Pareja rival | Parella contraria | Parella contraria | Parella contraria |
| La partida es | O xhugu é | U xogu é | U ixhogu é |
| A una chica | A unha chica | A unha chica | A unha chica |
| A dos ganadas | A dúas gañás | A dúas gañás | A dúas gañás |
| Torneo (opcional) | Campeonatu (opcional) | Campeonatu (opcional) | Campeonatu (opcional) |
| Fiestas de agosto | Festas de agostu | Festas de agostu | Festas de agostu |
| Empezar a anotar | Empezal a anotal | Empezal a anotal | Impezal a anotal |
| Partidas guardadas | Xhugus guardaus | Xogus guardaus | Ixhogus guardaus |
| Pareja | Parella | Parella | Parella |
| Partida en directo | Xhugu en directu | Xogu en directu | Ixhogu in directu |
| Sumar {points} a {name} | Sumal {points} a {name} | Sumal {points} a {name} | Sumal {points} a {name} |
| Chicas jugadas | Chicas xhugás | Chicas xugás | Chicas ixhugás |
| Deshacer | Desfel | Desficel | Disfel |
| Guardar partida | Guardal o xhugu | Guardal u xogu | Guardal u ixhogu |
| Terminar | Acabal | Acabal | Acabal |
| Consulta | Consulta | Consulta | Cunsulta |
| ¿Terminar la partida? | ¿Acabal o xhugu? | ¿Acabal u xogu? | ¿Acabal u ixhogu? |
| Todavía no hay ganador. Puedes guardarla como está o borrarla. | Inda nun hai gañaol. Se poi guardal sin acabal. | Inda nun hai gañadol. Se poi guardal sin acabal. | Inda nun hai gañadol. Se poi guardal sin acabal. |
| Guardar sin acabar | Guardal sin acabal | Guardal sin acabal | Guardal sin acabal |
| Borrar la partida | Borral o xhugu | Borral u xogu | Borral u ixhogu |
| Enlace incompleto | Enlaci rotu | Enlaci rotu | Inlaci rotu |
| No se puede leer esta partida. Pide que te envíen el enlace otra vez. | Nun se poi lel esti xhugu. Pil o enlaci otra ve. | Nun se poi leel esti xogu. Pedil u enlaci otra ve. | Nun se poi lel esti ixhogu. Pidil u inlaci otra ve. |
| Partida de Zápiti | Xhugu de Dápiti | Xogu de Zápiti | Ixhogu de Zápiti |
| Enlace copiado | Enlaci copiau | Enlaci copiau | Inlaci copiau |
| No se ha podido compartir. Copia la dirección del navegador. | Nun se poi compartil. Copia a dirección. | Nun se poi compartil. Copia a dirección. | Nun se poi compartil. Copia a dirección. |
| Partida sin acabar | Xhugu sin acabal | Xogu sin acabal | Ixhogu sin acabal |
| Gana {name} | Gaña {name} | Gaña {name} | Gaña {name} |
| En juego | En xhugu | En xogu | In ixhogu |
| Compartir | Compartil | Compartil | Compartil |
| Borrar | Borral | Borral | Borral |
| Guardar en mi registro | Guardal en o mei registru | Guardal en u mei registru | Guardal in u mei rigistru |
| Ajustes | Configuración | Ajustis | Aixhustis |
| El del dispositivo | O do dispusitivu | U du dispositivu | U du dispusitivu |
| Tu nombre | O tei nomi | U tei nomi | U tei nomi |
| Ritmo de la mesa | Ritmu da mesha | Ritmu da mesa | Ritmu da mesha |
| Tranquilo | Tranquilu | Tranquilu | Tranquilu |
| Rápido | Lixheiru | Ligeiru | Lixheiru |
| Explicar las señas que ves | Explical as señas que ves | Explical as señas que ves | Ixplical as señas que ves |
| Botón de consejo | Botón de consellu | Botón de consellu | Botón de consellu |
| Siempre | Sempris | Sempris | Sempris |
| Cantos en la mesa | Cantus na mesha | Cantus na mesa | Cantus na mesha |
| Comunes | Comús | Comúns | — |
| Reglas de la casa | Reglas da casha | Reglas da casa | Reglas da casha |
| Cambian de un sitio a otro. Se aplican a las partidas nuevas. | Cambian de un sitiu a otru. Valin pa os xhugus novus. | Cambian de un sitiu a otru. Valin pa us xogus novus. | Cambian de un sitiu a otru. Valin pa us ixhogus novus. |
| Si empatan las tres rondas | Si empatan as tres rondas | Si empatan as tres rondas | Si impatan as tres rondas |
| Gana la mano | Gaña a mano | Gaña a mano | Gaña a mano |
| No suma nadie | Nun suma naidi | Nun suma naidi | Nun suma naidi |
| ¡Subes a {tier}! | ¡Subis a {tier}! | ¡Subis a {tier}! | ¡Subis a {tier}! |
| Bajas a {tier} | Baixas a {tier} | Bajas a {tier} | Baixas a {tier} |
| Sigues en {tier} | Siguis en {tier} | Siguis en {tier} | Siguis in {tier} |
| Se corta tu racha de {n}. ¡A por otra! | Se corta a túa racha de {n}. ¡A por otra! | Se corta a túa racha de {n}. ¡A por otra! | Se corta a tu racha de {n}. ¡A pur otra! |
| Pausa y reglas | Pausa i reglas | Pausa i reglas | Pausa i reglas |
| Vale | Vali | Vali | Vali |
| Tus cartas | As túas cartas | As túas cartas | As tus cartas |
| Jugar {carta} | Xhugal {carta} | Xugal {carta} | Ixhugal {carta} |
| La mesa espera | A mesha espera | A mesa espera | A mesha ispera |
| Salir y guardar | Sel i guardal | Sel i guardal | Sel i guardal |
| {name}, tu pareja | {name}, a túa parella | {name}, a túa parella | {name}, a tu parella |
| Mira la mesa | Mira a mesha | Mira a mesa | Mira a mesha |
| Dejar de mirar a {name} | Deixal de miral a {name} | Dejal de miral a {name} | Dixal de miral a {name} |
| Fijarse en {name} | Miral a {name} | Miral a {name} | Miral a {name} |
| Por jugar | Por xhugal | Por xugal | Pur ixhugal |
| Nuestra | Nosa | Nosa | Nosa |
| Suya | Súa | Súa | Súa |
| Haces la seña: {gesture} | Fais a seña: {gesture} | Fais a seña: {gesture} | Fais a seña: {gesture} |
| {name} decide | {name} decidi | {name} decidi | {name} dicidi |
| Se lo están pensando | Están pensandu | Están pensandu | Istán pensandu |
| Ronda empatada | Ronda empatá | Ronda empatá | Ronda impatá |
| Ronda para nosotros | Ronda pa nos | Ronda pa nos | Ronda pa nos |
| Ronda para ellos | Ronda pa elis | Ronda pa elis | Ronda pa elis |
| Momento de señas. ¿A quién miras? | Momentu de señas. ¿A quén miras? | Momentu de señas. ¿A quén miras? | Momentu de señas. ¿A quén miras? |
| Abres tú, sin prisa | Abris tú, sin presa | Abris tú, sin presa | Abris tú, sin presa |
| Juega {name} | Xhuga {name} | Xuga {name} | Ixhuga {name} |
| Irse a casa (−{n}) | Dil a casha (−{n}) | Dil a casa (−{n}) | Dil a casha (−{n}) |
| Pedir seña | Pil seña | Pedil seña | Pidil seña |
| Juega bajo, la gano yo | Xhuga baixu, a gañu ei | Xuga baju, a gañu ei | Ixhuga baixu, a gañu ei |
| Te dejo la ronda | Te deixu a ronda | Te deju a ronda | Te deixu a ronda |
| Tira tu mejor carta | Tira a túa millol carta | Tira a túa millol carta | Tira a tu millol carta |
| Quiero | Queru | Queru | Queru |
| Hablar | Falal | Falal | Falal |
| Pedir consejo | Pil consellu | Pedil consellu | Pidil consellu |
| Con las cartas | Con as cartas | Con as cartas | Cun as cartas |
| No quisieron | Nun quisheran | Nun quiseran | Nun quisheran |
| No quisisteis | Nun quishestis | Nun quisestis | Nun quishestis |
| Se fueron a casa | Foran a casha | Foran a casa | Foran a casha |
| Os fuisteis a casa | Fostis a casha | Fostis a casa | Fostis a casha |
| Tres empates: no suma nadie | Tres empatis: nun suma naidi | Tres empatis: nun suma naidi | Tres impatis: nun suma naidi |
| ¡Partida ganada! | ¡Gañamus! | ¡Gañimus! | ¡Gañamus! |
| Partida perdida | Perdemus | Perdimus | Perdemus |
| {d} puntos | {d} puntus | {d} puntus | {d} puntus |
| Volver al inicio | Volvel a o iniciu | Volvel a u iniciu | Volvel a u iniciu |
| Ver ranking | Vel a clasificación | Vel a clasificación | Vel a clasificación |
| Reparto {n} de {total} | Repartu {n} de {total} | Repartu {n} de {total} | Repartu {n} de {total} |
| ¡Chica para nosotros! | ¡Chica pa nos! | ¡Chica pa nos! | ¡Chica pa nos! |
| Chica para ellos | Chica pa elis | Chica pa elis | Chica pa elis |
| {n} para nosotros | {n} pa nos | {n} pa nos | {n} pa nos |
| {n} para ellos | {n} pa elis | {n} pa elis | {n} pa elis |
| Repartir | Repartil | Repartil | Repartil |

## Apuestas

| Castellano | Mañegu y lagarteiru | Valverdeiru |
| --- | --- | --- |
| ¡Truco! | ¡Trucu! | ¡Trucu! |
| ¡Valen seis! | ¡Valin seis! | ¡Valin seis! |
| ¡Valen nueve! | ¡Valin novi! | ¡Valin novi! |
| ¡Valen doce! | ¡Valin dodi! | ¡Valin doci! |
| ¡Valen quince! | ¡Valin quindi! | ¡Valin quinci! |
