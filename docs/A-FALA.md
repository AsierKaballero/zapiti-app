# A Fala en la app

Las tres hablas del Val de Xálima (mañegu, valverdeiru y lagarteiru) están a medio traducir a propósito: solo se usan palabras documentadas y lo demás se queda en castellano.

## Fuentes

- Miroslav Valeš, [*Diccionariu de A Fala: lagarteiru, mañegu, valverdeñu*](https://archive.org/details/diccionariu-a-fala-2022), CIDLeS, 2021. Tiene los derechos reservados: se consulta y se cita, pero no se copia en la app.
- Asociación Cultural A Nosa Fala, *Ortografía de A Fala* (2017), en [mañegu](https://ulagartuverdi.wordpress.com/wp-content/uploads/2019/03/ortografia-de-a-fala_2017_man.pdf), [lagarteiru](https://ulagartuverdi.wordpress.com/wp-content/uploads/2019/03/ortografia-de-a-fala_2017_lag.pdf) y [valverdeñu](https://ulagartuverdi.wordpress.com/wp-content/uploads/2019/03/ortografia-de-a-fala_2017_val.pdf).

La página de cada palabra está en `src/i18n/fala/glossary.ts`. Una prueba falla si una frase usa una palabra que no está ahí para esa habla.

**Las palabras están documentadas; las frases las ha compuesto Claude con ellas y ningún hablante las ha revisado todavía.**

## Sin fuente todavía

Se quedan en castellano hasta preguntar a hablantes:

- Los palos y las figuras de la baraja. El diccionario recoge «oiru», «copa», «espá/ispá», «rei» y «cabalu», pero no dice que se usen para las cartas; no recoge «sota», «as» ni «naipe».
- Los términos del juego: truco, ahorrisi, chica, chinos, matas, arrayar, al ver, ser mano, farol.
- «Partida», «rival», «torneo» y «aprendiz».
- Las lecciones, los consejos y las reglas completas.

El diccionario sí recoge el nombre del juego: **dápiti** en mañegu y **zápiti** en lagarteiru y valverdeiru.

## Frases para revisar

| Castellano | Mañegu | Valverdeiru | Lagarteiru |
| --- | --- | --- | --- |
| Jugar | Xhugal | Xugal | Ixhugal |
| Aprender | Aprendel | Aprendel | Aprendel |
| Anotador | Marcaol | Marcadol | Marcadol |
| Volver | Volvel | Volvel | Volvel |
| Cerrar | Fechal | Fechal | Fechal |
| Continuar | Siguil | Siguil | Siguil |
| Nosotros | Nos | Nos | Nos |
| Ellos | Elis | Elis | Elis |
| Empate | Empati | Empati | Impati |
| Levantar las cejas | Levantal as ceixhas | Levantal as cejas | Levantal as ceixhas |
| Guiñar un ojo | Guiñal un ollu | Guiñal un ollu | Guiñal un ollu |
| Sacar la lengua | Sacal a lengua | Sacal a lengua | Sacal a lengua |
| Tirar un beso | Tiral un beixhu | Tiral un beixu | Tiral un beixhu |
| Enseñar el pulgar | Ensinal o pulgar | Ensinal u pulgar | Isinal u pulgar |
| Enseñar el índice | Ensinal o índici | Ensinal u índici | Isinal u índici |
| Enseñar el meñique | Ensinal o piriquín | Ensinal u miñiqui | Isinal u piriquiñu |
| Cerrar los ojos | Fechal os ollus | Fechal us ollus | Fechal us ollus |
| Parroquiano | Parroquianu | Parroquianu | Parroquianu |
| Maestro | Maestru | Maestru | Maestru |
| Experto | Expertu | Expertu | Ixpertu |
| ¡Ven a mí! | ¡Ven a mi! | ¡Ven a mi! | ¡Ven a mi! |
| Voy a ti | Voi a ti | Voi a ti | Vo a ti |
| ¿Quieres? | ¿Ques? | ¿Ques? | ¿Ques? |
| ¡Quiero! | ¡Queru! | ¡Queru! | ¡Queru! |
| No quiero | Nun queru | Nun queru | Nun queru |
| ¡Jugamos! | ¡Xhugamus! | ¡Xugamus! | ¡Ixhugamus! |
| Vamos a casa | Vamus a casha | Vamus a casa | Vamus a casha |
| Zápiti | Dápiti | Zápiti | Zápiti |
| El juego de cartas de la Sierra de Gata | O xhugu de cartas da Serra de Gata | U xogu de cartas da Serra de Gata | U ixhogu de cartas da Serra de Gata |
| Seguir jugando | Siguil xhugandu | Siguil xugandu | Siguil ixhugandu |
| Abandonar | Abandonal | Abandonal | Abandonal |
| Vamos a jugar | Vamus a xhugal | Vamus a xugal | Vamus a ixhugal |
| Dificultad | Dificultai | Dificultai | Dificultai |
| Duración | Duración | Duración | Duración |
| Tu compañero | O tei compañeiru | U tei compañeiru | U tei compañeiru |
| Contrario de la derecha | Contrariu da dereita | Contrariu da dereita | Contrariu da dereita |
| Contrario de la izquierda | Contrariu da esquerda | Contrariu da esquerda | Contrariu da esquerda |
| Rápida | Lixheira | Ligeira | Lixheira |
| Dos ganadas | Dúas gañás | Dúas gañás | Dúas gañás |
| Sentarse a la mesa | Sentalsi a mesha | Sentalsi a a mesa | Sentalsi a a mesha |
| ¿No jugaste nunca? | ¿Nun xhugastis nunca? | ¿Nun xugastis nunca? | ¿Nun ixhugastis nunca? |
| Empieza por la primera lección | Empeza por a primeira lección | Empeza por a primeira lección | Impeza pur a primeira lección |
| Lección aprendida | Lección aprendía | Lección aprendía | Lección aprendía |
| Ya sabes jugar al Zápiti | Ya sabis xhugal a o Dápiti | Ya sabis xugal a u Zápiti | Ya sabis ixhugal a u Zápiti |
| Siguiente lección | Siguienti lección | Siguienti lección | Siguienti lección |
| ¡Eso es! | ¡Isu é! | ¡Isu é! | ¡Isu é! |
| No es así. | Nun é así. | Nun é así. | Nun é así. |
| ¿Qué carta gana la ronda? | ¿Qué carta gaña a ronda? | ¿Qué carta gaña a ronda? | ¿Qué carta gaña a ronda? |
| Toca las cartas de la más fuerte a la más floja | Toca as cartas da máis forti a máis froixa | Toca as cartas da máis forti a a máis floja | Toca as cartas da máis forti a a máis froixa |
| Todavía no jugaste | Inda nun xhugastis | Inda nun xugastis | Inda nun ixhugastis |
| {n} puntos | {n} puntus | {n} puntus | {n} puntus |
| Ganada | Gañá | Gañá | Gañá |
| Perdida | Perdía | Perdía | Perdía |
| Jugar la primera | Xhugal a primeira | Xugal a primeira | Ixhugal a primeira |
| Reglas y cartas | Reglas i cartas | Reglas i cartas | Reglas i cartas |
| Fuentes | Fontis | Fontis | Fontis |
| Primera pareja | Primeira parella | Primeira parella | Primeira parella |
| Pareja contraria | Parella contraria | Parella contraria | Parella contraria |
| Empezar a anotar | Empezal a anotal | Empezal a anotal | Impezal a anotal |
| Pareja | Parella | Parella | Parella |
| Deshacer | Desfel | Desficel | Disfel |
| Acabar | Acabal | Acabal | Acabal |
| Gana {name} | Gaña {name} | Gaña {name} | Gaña {name} |
| Compartir | Compartil | Compartil | Compartil |
| Borrar | Borral | Borral | Borral |
| El del dispositivo | O do dispusitivu | U du dispositivu | U du dispusitivu |
| Tu nombre | O tei nomi | U tei nomi | U tei nomi |
| Ritmo de la mesa | Ritmu da mesha | Ritmu da mesa | Ritmu da mesha |
| Tranquilo | Tranquilu | Tranquilu | Tranquilu |
| Rápido | Lixheiru | Ligeiru | Lixheiru |
| Explicar las señas que ves | Explical as señas que ves | Explical as señas que ves | Ixplical as señas que ves |
| Botón de consejo | Botón de consellu | Botón de consellu | Botón de consellu |
| Siempre | Sempris | Sempris | Sempris |
| Reglas de la casa | Reglas da casha | Reglas da casa | Reglas da casha |
| Si empatan las tres rondas | Si empatan as tres rondas | Si empatan as tres rondas | Si impatan as tres rondas |
| No suma nadie | Nun suma naidi | Nun suma naidi | Nun suma naidi |
| Vale | Vali | Vali | Vali |
| Tus cartas | As túas cartas | As túas cartas | As tus cartas |
| Salir y guardar | Sel i guardal | Sel i guardal | Sel i guardal |
| Mira la mesa | Mira a mesha | Mira a mesa | Mira a mesha |
| Nuestra | Nosa | Nosa | Nosa |
| Suya | Súa | Súa | Súa |
| Haces la seña: {gesture} | Fais a seña: {gesture} | Fais a seña: {gesture} | Fais a seña: {gesture} |
| {name} decide | {name} decidi | {name} decidi | — |
| Están pensando | Están pensandu | Están pensandu | Istán pensandu |
| Ronda empatada | Ronda empatá | Ronda empatá | Ronda impatá |
| Ronda para nosotros | Ronda pa nos | Ronda pa nos | Ronda pa nos |
| Ronda para ellos | Ronda pa elis | Ronda pa elis | Ronda pa elis |
| Momento de señas. ¿A quién miras? | Momentu de señas. ¿A quén miras? | Momentu de señas. ¿A quén miras? | Momentu de señas. ¿A quén miras? |
| Abres tú, sin prisa | Abris tú, sin presa | Abris tú, sin presa | Abris tú, sin presa |
| Juega {name} | Xhuga {name} | Xuga {name} | Ixhuga {name} |
| Ir a casa (−{n}) | Dil a casha (−{n}) | Dil a casa (−{n}) | Dil a casha (−{n}) |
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
| ¡Ganamos! | ¡Gañamus! | ¡Gañimus! | ¡Gañamus! |
| Perdimos | Perdemus | Perdimus | Perdemus |
| Volver al inicio | Volvel a o iniciu | Volvel a u iniciu | Volvel a u iniciu |
| Ver clasificación | Vel a clasificación | Vel a clasificación | Vel a clasificación |
| ¡Chica para nosotros! | ¡Chica pa nos! | ¡Chica pa nos! | ¡Chica pa nos! |
| Chica para ellos | Chica pa elis | Chica pa elis | Chica pa elis |
| {n} para nosotros | {n} pa nos | {n} pa nos | {n} pa nos |
| {n} para ellos | {n} pa elis | {n} pa elis | {n} pa elis |
| Repartir | Repartil | Repartil | Repartil |
| Reparto {n} de {total} | Repartu {n} de {total} | Repartu {n} de {total} | Repartu {n} de {total} |

## Apuestas

| Castellano | Mañegu y lagarteiru | Valverdeiru |
| --- | --- | --- |
| ¡Valen seis! | ¡Valin seis! | ¡Valin seis! |
| ¡Valen nueve! | ¡Valin novi! | ¡Valin novi! |
| ¡Valen doce! | ¡Valin dodi! | ¡Valin doci! |
| ¡Valen quince! | ¡Valin quindi! | ¡Valin quinci! |
