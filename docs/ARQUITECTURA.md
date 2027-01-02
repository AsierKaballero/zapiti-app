# Arquitectura

## Capas

| Carpeta | Responsabilidad | Puede depender de |
| --- | --- | --- |
| `src/engine` | Reglas puras: estado + acción → estado | nada |
| `src/ai` | Bots: deciden con la misma vista que tendría una persona | `engine` |
| `src/table` | Mesa: turnos, tiempos, miradas, señas y voz | `engine`, `ai`, `history` |
| `src/history` | Registro de cada mano, reconstrucción, valoración y archivo de partidas | `engine`, `ai` |
| `src/challenge` | Reto diario: manos preparadas, solución y avance | `engine`, `ai`, `history` |
| `src/guide` | Primera partida guiada: manos preparadas, qué decir en cada momento y avance | `engine`, `ai`, `history` |
| `src/achievements` | Fichas de los rivales, logros, marcas y avance del jugador | `engine`, `history`, `scorebook`, `content`, tipos |
| `src/sound` | Sonidos generados y vibración | nada |
| `src/profile` | Lo que el jugador enseña en su perfil | `achievements`, tipos |
| `src/ranking`, `src/scorebook`, `src/learn` | Puntuación, anotador y ejercicios | `engine`, `ai` |
| `src/content` | Textos, lecciones y personajes, como datos | tipos |
| `src/i18n` | Textos por idioma y elección del idioma | `content`, tipos |
| `src/escena` | Mesa en 3D: personajes, cartas y escenarios (three.js, descarga aparte) | `engine`, `content`, `ui/naipes` |
| `src/tour` | Gira por los pueblos: camino, mesas, quién se sienta y avance | `engine`, `clans`, `content`, tipos |
| `src/storage` | Guardado local por apartados | tipos |
| `src/ui`, `src/screens`, `src/app` | Interfaz React | todo lo anterior |

ESLint impide que el motor, los bots, la mesa y el historial importen interfaz o usen el navegador.

## Decisiones

**El estado de la partida es JSON y el azar lleva semilla.** Se puede guardar, reanudar y repetir.

**Nadie recibe el estado completo.** `viewFor(estado, asiento)` entrega solo lo que ese jugador puede saber. Los bots no hacen trampas: imaginan repartos compatibles con lo visto.

**Las señas pasan por `SenaChannel`.** Cada asiento mira a uno como mucho y solo recibe la seña de quien mira, mientras dura. La interfaz no puede mostrar otras porque no le llegan.

**Cada nivel de bot es una fila de `SKILLS`** (`src/ai/skill.ts`): error al valorar, faroles, lectura de las apuestas, duración de la seña, cuánto la retrasa, si se la aguanta al notar que le miran y si engaña. Una seña falsa solo se hace cuando el compañero no mira. Con un jugador simulado de nivel Maestro y compañero Maestro, en partidas rápidas, las victorias son 69 % contra Aprendiz, 59 % contra Parroquiano, 50 % contra Maestro y 46 % contra Experto (80 partidas por nivel, medidas antes de repartir los personajes por ligas; cada cifra puede bailar unos 5 puntos). Si se tocan esos números, hay que volver a medir que cada nivel siga siendo más difícil que el anterior.

**El nivel lo pone la liga; el carácter, el personaje.** `STYLES` (`src/content/styles.ts`) da a cada uno una familia, un gesto delator y retoques propios, y `withStyle` los aplica sobre la fila de `SKILLS`. Un personaje nuevo no compila sin su estilo.

**Cada liga tiene sus rivales.** `src/content/neighbours.ts` dice en qué liga aparece cada personaje (`JOINS`) y quién se sienta enfrente en cada una (`RIVALS`): las familias fáciles abajo y las complejas arriba. El compañero sale de los ya desbloqueados y nadie se pierde al bajar. El carácter por sí solo no hacía más fácil a nadie, así que cada estilo lleva también un despiste (`slip`) que se suma al error del nivel. Con el jugador simulado, en rápidas: 60 % de victorias en Bronce III, 56 % en Plata y Oro, 54 % en Diamante y 53 % en Olivo (260-420 partidas por liga). La diferencia es suave porque una rápida tiene mucha suerte y el compañero también mejora. Quién jugó se guarda con la partida; las anteriores lo deducen de su semilla.

**Los logros son tablas.** `FEATS` (`src/achievements/feats.ts`) describe cada jugada con su apartado, sus niveles y una función que la reconoce en el registro de la partida. `MILESTONES` (`milestones.ts`) son los de fuera de la mesa: lecciones y anotador. Añadir uno pide una fila y su texto en cada idioma; la pantalla, el aviso al terminar y el guardado salen solos. Las jugadas solo cuentan si se gana la mano, para no premiar que se fastidie al compañero. Al publicar un logro nuevo, `catchUp.ts` lo busca una vez en las partidas archivadas.

**Los premios salen de un catálogo.** `PRIZES` (`src/content/prizes.ts`) agrupa tapetes, reversos, chinos, celebraciones, frases y títulos por el sitio donde se llevan, y cada uno dice su meta (`Goal`): reto diario, nivel de una jugada, logro de fuera de la mesa, sellos o palabras del cuaderno. Las celebraciones se montan en `src/escena/celebraciones.ts`, con las mismas herramientas que los regalos. Lo ganado no se guarda: se deduce de `Progress`. Un premio nuevo es una fila y su nombre; un sitio nuevo pide además su muestra en `Prizes.tsx`. Ninguno cambia cartas, señas ni puntos.

**Los atuendos del perfil le valen a cualquiera.** Cada uno es una malla (`escena/modelos/atuendo-*.bin`) cosida sobre un maniquí; `viste` (`src/escena/atuendo.ts`) la ajusta con las medidas de cada cuerpo, que están en `cuerpos.json`, le recoge el pelo bajo el sombrero y tiñe las mangas. No hay modelos por pareja de vecino y atuendo. La ventana «Aspecto» (`escena/Figura.tsx`) lo enseña en 3D. Para el resto de pantallas, `MyPortrait` hace una foto al cambiarse y la guarda en `portrait`, así que Inicio no carga three.js; sin 3D se ve al personaje con su ropa. Un atuendo nuevo es su fila en `ATUENDOS` (`scripts/modelos/atuendos.py`, siempre con sombrero), `python atuendos.py <id>`, `npm run retratos -- atuendos` para la muestra, su fila en `OUTFITS` (`prizes.ts`) y sus textos. Se ganan con logros; para otra forma de conseguirlos basta otra clase de `Goal` y su caso en `isMet` y `goalText`.

**La ropa va por prendas.** `GARMENTS` (`src/content/wardrobe.ts`) son los sitios de la ropa suelta: sombrero, camisa, chaqueta, pantalón, complemento y joya. Cada uno es un sitio más de `PRIZES`, y un `Outfit` reúne lo que se lleva puesto. Una prenda manda sobre la del atuendo en su sitio; elegir un atuendo entero quita las sueltas (`putOn`). `viste` las pone por capas (camisa, chaqueta, complemento, joya) y saca cada una lo justo para que quede por encima de lo que lleva debajo (`contorno` y `encima`), así que no hay que probar las combinaciones una a una: una prenda nueva se cose solo sobre la camisa lisa. Los pantalones se ven de cuerpo entero (`entero`): en «Aspecto», al probárselos en el mercado y en el perfil, cuya foto se guarda en `figure`. Los sombreros de los atuendos ganados también se llevan sueltos (`kind: 'outfit'`). Una prenda nueva es su fila en `PRENDAS` (`scripts/modelos/prendas.py`), `python prendas.py hat-boina`, `npm run retratos -- prendas hat-boina` para la muestra, su nombre en la lista de `prizes.ts`, su precio en `STALLS`, sus textos y `publicado.json`.

**Lo que se deja de vender no se quita.** Los cuatro atuendos que se vendían enteros llevan `retired`: solo los ve quien los compró, que además tiene sus prendas (`INCLUDED`, en `market.ts`).

**El personaje del jugador puede ser suyo o un vecino.** `profile.avatar` guarda un vecino o `propio`, un cuerpo sin rasgos marcados (`jugador-propio.bin`) que no se sienta a la mesa ni es de ninguna familia. `traitsOf` (`src/profile/traits.ts`) le da siempre todos los rasgos, empezando por `START`; a un vecino, solo los que se le hayan cambiado. Cada uno recuerda los suyos en `profile.looks`, así que se puede ir y volver sin perder nada.

**Los rasgos moldean la cara, no la sustituyen.** `TRAITS` (`src/profile/traits.ts`) es una tabla por rasgo. `retoca` (`src/escena/rasgos.ts`) los aplica al abrir el modelo y antes que el atuendo, en este orden: coge prestados peinado, flequillo, barba y gafas; mueve los puntos de la malla para dar forma a cara, orejas, nariz y cuencas de los ojos; y hace a medida cejas, boca y marcas. Las cuentas están en `src/escena/cara.ts`. Las formas se dan en medidas finales, no en cuánto cambiar, así que «redonda» sale igual en cualquier cabeza, y el pelo, la barba y el sombrero se mueven con ella. Los párpados los abre e inclina `Jugador` (`mirada`), para que sigan parpadeando y haciendo señas. La complexión va al final, encima de cualquier atuendo.

**Un rasgo nuevo** es su fila en la tabla, su nombre en cada idioma, su entrada en `publicado.json` y su muestra (`npm run retratos -- rasgos`, que rehace una tira por rasgo). Una prueba avisa si falta la muestra o el modelo. Los peinados, flequillos y barbas que no lleva ningún vecino se modelan en `scripts/modelos/creado.py` (`python creado.py pelo-afro`), sobre el mismo maniquí que los atuendos; como los demás modelos, no se descargan al instalar. Un tipo de rasgo nuevo pide además su apartado en `TAB_OF`.

**Las expresiones no tocan el juego.** `src/table/expressions.ts` reúne frases, gestos y convites, y qué contestan un compañero y un rival. Las mueve un azar aparte, así que una partida sale igual con ellas o sin ellas, y los bots no las usan para decidir. Las que se ganan tienen su meta en `EXPRESSION_GOALS` (`src/content/expressions.ts`). En la mesa 3D, `src/escena/reacciones.ts` dice qué movimiento lleva cada una y el humor de cada familia, y `convites.ts` modela lo que se ofrece. Una expresión nueva es una fila en la tabla y su nombre en cada idioma; si es un convite, también su modelo y su dibujo (`TreatArt`). Si falta el nombre, el modelo o el dibujo, no compila.

**Tapetes, reversos y chinos se labran con código.** `src/ui/labrado/relieve.ts` traza cada dibujo sobre un mapa de alturas y lo ilumina con luz rasante; `motivos.ts` reúne los motivos de la Sierra (olivo, encina, encaje, trucha, abejas…) y `tapetes.ts`, `reversos.ts` y `chinos.ts` los componen. La misma imagen sirve para la mesa en 3D, la plana y Premios, y no usa three.js. Un tapete nuevo es su fila en `prizes.ts` con un `art` nuevo, su dibujo (TypeScript avisa si falta) y su nombre y motivo en cada idioma.

**El mercado vende aspecto, nunca ventaja.** La moneda son las pirritas, con ese nombre en todos los idiomas, y no se compran con dinero. `collect` (`src/market/purse.ts`) mira lo ya conseguido (liga más alta, logros en su último nivel, hitos, lecciones y reto del día) y paga lo que falte, cada cosa una sola vez. Como paga por lo guardado y no por lo que acaba de pasar, perder a propósito para volver a subir no da nada, y quien ya jugaba cobra lo suyo la primera vez que abre. `openCashier` (`src/market/cashier.ts`) lo llama cada vez que se guarda algo: ninguna pantalla sabe de pirritas. Una partida suelta no paga, y los hitos que se apuntan a mano tampoco. El saldo no se guarda, se calcula, y de cada compra se guarda lo que costó, así que cambiar un precio no toca la bolsa de nadie.

**Por el mercado se pasea.** `src/screens/market/Live.tsx` pone los rótulos, los precios y el trato; `src/escena/paseo.ts` lleva la cámara, los toques y lo que se coge; `escena/lugares/mercado.ts` monta la plaza. La dirección dice dónde se está (`#/mercado`, `#/mercado/forja`, `#/mercado/forja/emblem-trucha`), así que el botón de atrás del teléfono deja el artículo, se aparta del puesto y sale, en ese orden. Los textos son HTML encima del 3D: un elemento con `data-ancla="pieza:emblem/trucha"` (o `puesto:`, `tendero:`, `vecino:`) sigue a esa cosa en cada fotograma. Con un artículo en la mano se pasa a los demás del puesto sin dejarlo: con las flechas, con un gesto rápido del dedo (`GESTO`, en `paseo.ts`; más despacio, lo gira) o con la tira de `Strip.tsx`, que sale de `STALLS` y separa cada clase de género. Pasar de uno a otro cambia la dirección sin sumar pasos al botón de atrás. El género del mostrador es el mismo que se coge: cada clase de premio tiene su pieza en `HACE` (`escena/piezas.ts`) y su hueco en `HUECOS` (`lugares/mercado.ts`), y una clase nueva pide las dos. El tamborilero sale los domingos y la luz cae por la tarde. Si el teléfono va justo, baja la resolución y luego las sombras; sin 3D, con la mesa plana o si se pide «Ver en lista», queda la lista de siempre, que vende lo mismo con el mismo trato (`shop.tsx`).

**Un artículo nuevo** es su fila en el puesto que le toque (`STALLS`, `src/content/market.ts`), con precio y, si hace falta, liga; su premio en `prizes.ts` con `goal: sale(...)`; su dibujo o modelo, su nombre en cada idioma y su entrada en `publicado.json`. Una prueba avisa si algo se vende y no es premio, o al revés. Un puesto nuevo pide además quién atiende, lo que dice y su sitio en `escena/lugares/mercado.ts`. Las fotos de la plaza y de los puestos salen de esa escena con `npm run mercado`: son la lista y lo que se ve mientras carga el paseo. Hay que repetirlas si cambia la plaza. Los **emblemas** (`labrado/emblemas.ts`) y los **marcos** (`labrado/marcos.ts`) se labran como los chinos y los tapetes. Con el modo de prueba hay 5000 pirritas de más, y lo comprado así se guarda aparte (`trial`) y deja de valer al apagarlo.

**Las familias son datos.** `src/clans/clans.ts` lleva el árbol y los regalos de cada una. El árbol se escribe por ramas (pareja e hijos); `src/clans/tree.ts` calcula posiciones y enlaces sin dibujar nada, y `olive.ts`, el olivo que los sostiene, y `Families.tsx` solo los pinta, de una en una (`#/familias/<familia>/<pariente>`), así que cambiar su aspecto no toca los datos. Además, quién conoces y qué has ganado se calcula de `dossier`, sin guardar nada más. Para añadir una: sus personajes, una entrada en `CLANS`, sus textos en `clans.names` y, si un regalo se ve en la mesa, una función en `src/escena/regalos.ts`. Los regalos no dan ventaja y se pueden guardar. `seatCast` sienta a la derecha al invitado o a alguien a quien aún no te hayas enfrentado.

**Los personajes se descargan cuando están cerca.** La instalación no incluye sus modelos ni sus gestos: `src/app/cast.ts` guarda, con la app ya abierta, los de tu liga y los de la siguiente, y el resto se guarda al usarlo (`personajes` en `vite.config.ts`). Así, añadir familias no hace más pesada la primera descarga.

**Los regalos que comparten sitio se turnan.** `RINCONES`, en `src/escena/regalos.ts`, dice cuáles van en el mismo rincón de la mesa; cada partida saca uno, para que la mesa no se llene al sumar familias.

**La gira es una tabla.** `STOPS` (`src/tour/tour.ts`) lleva, por cada pueblo, el nivel de la mesa y dónde se juega; los vecinos salen de `CLANS` y el mapa, de `VILLAGES`. Cada pueblo tiene dos mesas: la de la familia, que es una rápida, y la de los mayores, una chica. Se guarda solo cuántas se han ganado (`tour`), y la partida recuerda de qué mesa es (`game.tour`). Cuenta para la liga como cualquier otra. Quien juega contra ti en la gira queda conocido aunque su liga no haya llegado (`isUnlocked` mira también la ficha), pero ganar en un escenario cerrado no lo abre. Las reglas son las mismas en todos los pueblos, porque no hay documentada ninguna diferencia. Al completar uno se aprende su dicho: una expresión `dicho-<familia>`, con la que también te reciben (`greeting`). Un pueblo nuevo pide su familia, su fila en `STOPS`, su dicho en `expressions.ts` y sus textos; las pruebas avisan si falta algo. Las temporadas, cuando haya online, pueden guardar un `TourState` por temporada.

**Cada vecino deja un recuerdo en la alacena.** Se gana con la primera victoria, que ya está en `dossier`. La pieza se modela en `scripts/modelos/recuerdos.py` y se fotografía con `npm run recuerdos`; una prueba avisa si falta la de algún personaje.

**La pareja se elige con la ficha completa.** `isComplete` (`src/achievements/dossier.ts`) abre la opción en Inicio, `settings.partner` la recuerda y `seatCast` la sienta enfrente sin repetirla como rival. Solo cambia el carácter del compañero: su nivel lo sigue poniendo la liga. Se elige en `MatePicker`, que enseña también a quién le falta poco.

**Tu compañero cuenta lo que cree ver.** `src/ai/sight.ts` decide qué lee en la seña de un rival según dos cosas: su ojo y lo que alcanza a verla, que es menos cuanto más nivel tiene el rival. Puede confundirla con un gesto parecido, y dice lo seguro que está: `seguro`, `creo` o `quiza`. Quien tiene buen ojo sospecha de las que se hacen sin que mire el otro rival, porque suelen ser falsas. El ojo y el carácter de cada vecino salen de `src/content/partners.ts`: la experiencia la da la liga en la que aparece (`JOINS`) y los cazadores de señas ven más. Un vecino nuevo no necesita nada aparte. Lo que dice se registra como `aviso`, lo oye toda la mesa y cuenta para el consejo y el repaso según `RELIANCE`. `src/history/callouts.ts` dice al acabar en qué quedó y `mates` guarda sus aciertos contigo. Medido en 120 rápidas por caso con un jugador simulado: con ojo 2 hay un aviso cada dos manos contra Aprendiz y uno cada once contra Experto; con ojo 5, 0,9 y 0,5 por mano, y cuando dice estar seguro es verdad nueve de cada diez veces. Las victorias quedan igual que antes dentro del margen (61, 56, 50 y 51 % de Aprendiz a Experto; antes, 59, 57, 50 y 50 %).

**Dominar un escenario pide ganar en todas sus variantes.** `variantsOf` (`src/content/places.ts`) da las tres variantes de cada sitio; las victorias se guardan por variante en `places` y el logro cuenta la que menos lleva. Un escenario nuevo necesita su fila en `PLACES`, su montaje en `src/escena/lugares`, su fila `lugar-…` en `FEATS` y sus textos.

**Los escenarios se abren jugando.** En la rápida se elige primero el sitio y después la variante (`src/screens/PlacePicker.tsx`). Un sitio se abre al llegar a su primera liga; sus otras dos variantes, con 2 y 5 victorias en él (`OPENS_AT`, en `src/content/places.ts`). Lo que ya se ha ganado no se cierra. No se guarda qué está abierto: se deduce de la liga y de `places`. Las fotos salen de `npm run escenarios`.

**Mientras se desarrolla, todo viene abierto.** `isTesting` (`src/app/testing.ts`) deja elegir y ver lo que se desbloquea sin haberlo ganado, y Ajustes enseña un interruptor para probarlo cerrado. Para la versión final se pone `IN_DEVELOPMENT` en `false`. Los logros cuentan igual. Todo lo que se pueda desbloquear debe respetarlo. Los personajes, fichas, premios, regalos y páginas lo hacen con `useUnlocked` y `useOpenLeague` (`src/storage/useUnlocked.ts`); lo conseguido de verdad se lee con `useProgress`.

**El Cuaderno de la Sierra se abre jugando.** Tiene cuatro apartados: páginas y leyendas (por liga), pueblos (un sello por familia, al ganar a cualquiera de ella) y palabras de A Fala. Los sellos no se guardan: los deduce `stampsOf` (`src/content/villages.ts`) de las fichas. De las palabras (`src/content/words.ts`) se guarda solo su clave. Las fuentes están juntas en `src/content/sources.ts`. De las páginas, `src/content/notebook.ts` lleva la fuente de cada una, los catálogos de `src/i18n` su texto y `npm run cuaderno` su foto, sacada del propio escenario. Una página sin fuente no compila.

**Cada mano se reconstruye y se valora una vez.** `replayHand` y `judgeHand` recuerdan lo ya calculado de cada registro, porque lo miran el momento clave, los logros y el repaso.

**La ficha de un rival se completa jugando.** `dossier.ts` lleva la ficha de cada rival: el estilo se sabe al acabar una partida, el gesto al verlo, la frase al oírla y el significado a la tercera mano en que se delata. Estilo, significado y victoria son sus tres grados: conocido, calado y vencido. `solo` marca que se le ganó sin pedir consejos. De cada apuesta que le delata sale un gesto o una frase (`tellAloud`); la frase se oye sin mirarle. Las frases son `voices[id].delata` y, para quien habla en A Fala, `src/content/sayings.ts`.

**Contar una seña es un suceso más.** `aviso` solo admite las señas de `tellable`, las que has visto a un rival. Tu compañero la da por buena casi siempre y el del rival también la oye. Solo cuentan las partidas jugadas desde esta versión.

**Los gestos delatores no son señas.** Al apostar, un bot puede hacer el suyo; unos delatan un farol y otros, una buena mano. `tell`, `falseTell`, `tellMs` y `tellTimes` dicen cuánto se le nota en cada nivel. La mesa solo avisa de que hay gesto a quien le está mirando; cuál es, lo pone `content`.

**La interfaz habla con `TableClient`, no con el motor.** `LocalTable` es la versión con bots.

**La seña del jugador dura lo que él quiera.** `sena` la empieza y `sena-end` la acaba. Cada asiento que mira necesita un tiempo para captarla, así que alargarla ayuda al compañero y también a los rivales. `senaReply` cuenta si el compañero la vio.

**Las esperas se pueden acortar, no quitar.** `waiting` dice qué se está esperando y `hurry` lo termina. Los bots tardan poco en lo evidente y más en lo dudoso.

**El ambiente solo reacciona a lo público.** `src/table/mood.ts` saca la tensión, la carta brillante y el final de la vista del jugador. La escena y el sonido leen de ahí, así que el entorno no puede revelar cartas.

**Ninguna actualización borra lo guardado.** `src/storage/muestras` tiene lo que guardaba cada versión importante, sacado de ella jugando. `guardado.test.ts` comprueba que todas se leen sin perder nada, que la partida a medias se puede acabar y que el historial se puede repasar; `npm run e2e -- guardado` lo repite en la app compilada. Al cambiar lo que se guarda: la adaptación de lo antiguo va en `migrate` (`src/storage/storage.ts`) y, al publicar, se saca otra muestra con `npm run build && npm run guardado -- <fecha>-<nombre>`. Las anteriores no se tocan. Los nombres que acaban guardados (personajes, logros, premios, escenarios…) están en `src/storage/publicado.json`: se añaden, no se quitan. Lo que no se sabe leer se aparta en `rescate.*` antes de empezar de cero, y si el navegador se queda sin sitio se sacrifican la foto del perfil y las partidas más antiguas del historial, nunca la partida en curso ni los premios.

**El reto diario sale de la fecha.** `src/challenge/daily.ts` busca con una semilla del día tres manos con solución y `solver.ts` comprueba que se pueda acertar con lo que se ve. No hace falta servidor y sale igual en todos los móviles. Cambiar el motor o los bots puede cambiar el reto del día. Los premios (`src/content/prizes.ts`) se deducen del avance guardado. El día suma a la racha con al menos una mano conseguida, y repetirlas (`reto/repetir/N`) no guarda nada.

**La primera partida guiada son datos.** `GUIDE` (`src/guide/hands.ts`) lleva siete manos preparadas, cada una con sus cartas, los botones que enseña la mesa (`controls`), lo que dice el guía según cómo va la mano (`coach`) y si se ha hecho lo que enseñaba (`learnt`). Se juega en la mesa de siempre: `Guide.tsx` le pasa esos botones y `Cue` rodea lo que toca pulsar buscándolo por `data-card`, `data-seat`, `data-control` y `data-sena`, así que mover los botones de sitio no la rompe. Una prueba recorre todas las jugadas posibles y comprueba que, haciendo caso, se gana siempre. No cuenta para el ranking ni para las fichas. Una mano nueva es una entrada en `GUIDE` y sus textos.

**El momento clave es un resumen del registro.** `src/history/moment.ts` elige uno por mano y dice desde qué paso se puede repetir. La repetición es otra `LocalTable` y no puntúa.

**El historial guarda sucesos, no pantallas.** De cada mano se anotan el reparto y lo que pasa (cartas, cantos, señas con quién las vio y frases), unos 800 caracteres. `replayHand` la reconstruye con el mismo motor, así que el repaso no puede contradecir las reglas. Si un cambio de reglas deja ilegible un registro antiguo, la app lo dice y no falla. Se guardan 50 partidas, con un tope de tamaño para no dejar sin sitio a la partida en curso.

**Las decisiones se valoran con lo que el jugador sabía, no con el resultado.** `judge` (`src/ai/judge.ts`) recibe su vista y las señas que vio, y compara lo que hizo con la mejor opción. Perder menos de 10 puntos de probabilidad de ganar la mano cuenta como buena decisión; a partir de 25, como fallo claro. Un farol no es un fallo.

**El motor, los bots y la mesa no contienen textos.** Lo que se dice en la mesa (`Speech`) y los consejos (`Advice`) viajan como datos y la interfaz los escribe en el idioma de cada jugador. Online, cada uno leerá la misma partida en el suyo.

**Un idioma son dos ficheros.** `src/i18n/locales` tiene la interfaz: el castellano define la forma y, si falta un texto, no compila. `src/i18n/content` tiene lecciones y reglas: solo el texto, porque las cartas y las respuestas correctas salen siempre de `src/content`. Una prueba comprueba que no falte ningún paso. Los gritos de apuesta («¡Truco!», «¡Valen seis!») no se traducen al inglés, al portugués ni al francés.

**A Fala solo usa palabras con fuente.** `src/i18n/fala` son traducciones parciales que se completan con el castellano. Una prueba rechaza cualquier palabra que no esté en `glossary.ts` para esa habla. Ver [A-FALA.md](A-FALA.md).

**La liga sale de los puntos.** `src/ranking/leagues.ts` tiene los escalones como datos, y los catálogos de `src/i18n`, sus nombres. Se sube al llegar a los puntos y se baja con un margen. Añadir o mover ligas no toca la pantalla ni lo guardado. `skillsFor` da los rivales de cada liga: la liga decide el nivel de la mesa y `src/ai/skill.ts`, cómo juega cada nivel. `best` guarda el escalón más alto, para futuras recompensas; `streak` y `bestStreak`, las victorias seguidas.

**El perfil casi no guarda nada.** `src/profile/profile.ts` solo recuerda lo que el jugador elige: personaje y logros enmarcados. El resto sale de lo ya guardado. Las partidas ganadas, perdidas y abandonadas se cuentan en `ranking.totals`, porque la lista de partidas se recorta a 200; `completeRanking` las calcula para quien viene de antes y reconoce los abandonos por el historial. Un abandono puntúa como derrota y baja el porcentaje, pero se enseña aparte. El perfil se guarda en el dispositivo.

**La mesa en 3D es una capa, no otra pantalla.** `Table.tsx` pinta los mismos botones y textos en las dos mesas. En 3D, `src/escena/mesa.ts` dibuja debajo y coloca los asientos sobre las cabezas; las cartas de tu mano se dibujan donde están sus botones, que siguen recibiendo el toque y el teclado. Solo recibe `EstadoMesa`, con lo que el jugador puede ver. Si no hay WebGL, falla la descarga o se elige en Ajustes, se juega en la plana.

**Los botones se ven pequeños y se tocan grandes.** Los de la mesa miden 38 puntos de alto, para no tapar la partida, pero `.act::after` amplía la zona que acierta el dedo hasta 48. Las bandejas (señas, hablar) se abren justo encima de ellos. Con el móvil en horizontal (`orientation: landscape` y menos de 560 puntos de alto) la mano y los botones pasan a una columna a la derecha y la mesa se queda con todo el alto; `mesa.ts` centra la cámara en el hueco de `.felt`, esté donde esté. El recorrido `-horizontal` de `npm run e2e` comprueba las dos cosas.

**Los personajes y los vecinos se generan con código.** `scripts/modelos` (Python, con numpy, scikit-image y fast-simplification) crea las mallas de `src/escena/modelos`: `python jugadores.py vitoria`, `python vecinos.py`. Cada familia de sangre tiene su propio fichero (`olivar.py`, `queseria.py`, `fragua.py`…), que se añade a `FAMILIAS` en `jugadores.py`, con una ficha y tres funciones por pariente: pelo, ropa y tocado. Los ocho vecinos del fondo salen del mismo generador, con menos triángulos: `vecinos.py` les pone piernas, mangas y ojos, y `src/escena/vecino.ts` los mueve con un esqueleto de dieciséis huesos. Cada escenario elige la ropa y, si quiere, la piel y el pelo. `empaqueta.py` las guarda comprimidas con gzip y `src/escena/malla.ts` las lee. `npm run retratos` rehace las fotos que usan las lecciones y la consulta.

**Cada jugador está sentado en su silla.** `src/escena/silla.ts` hace la silla y `src/escena/brazo.ts` dobla hombro y codo para que la mano llegue adonde toca: a las cartas, a la mesa o a la seña. Al echar una carta, la mano la sigue hasta soltarla.

**Un escenario es una función** en `src/escena/lugares`, que recibe la variante y devuelve objetos, luz y movimiento. Añadir uno pide su fila en `src/content/places.ts`, que dice también dónde se juega en cada liga, y sus nombres en cada idioma.

**Cada escenario tiene tres variantes, y en cada una cambian el entorno y la gente.** La variante se guarda en la partida (`olivar-vareo`): no se renombra. Las piezas de fiesta, de trabajo y de cada estación (farolillos, hogueras, nieve, puestos, mantos) están en `src/escena/adornos.ts`, que también cambia la hora (`aOtraHora`). Lo que la gente se pone o lleva en las manos está en `src/escena/prendas.ts` y se cuelga de un hueso; lo que hace, en los gestos de `src/escena/vecino.ts`. Lo que no se mueve se coloca con `mueble`: al cerrar el escenario se une por materiales y se dibuja de una vez.

**La escena se adapta al teléfono.** Si no llega a unas 40 imágenes por segundo, baja la resolución y después quita las sombras. Se detiene en pausa y en segundo plano, y respeta la preferencia de menos movimiento.

**La baraja se dibuja una vez.** `src/ui/naipes.ts` es la fuente de las cartas planas y de las de la mesa. Los palos y las figuras son fotos de modelos 3D propios (`src/ui/baraja`). Para rehacerlas: `python baraja.py` y `python jugadores.py` con los identificadores de las figuras (`rey-copas`), y después `npm run baraja`.

Hay dos series con el mismo papel, los mismos sitios y los mismos números: la corriente y la de la Sierra (`Serie`), que se gana carta a carta con las familias y se elige en Premios (`useSierraCards`). La segunda tiene sus piezas (`-s`), sus figuras (`mozo`, `jinete`, `patriarca`) y una orla con la cenefa de cada palo; sus modelos salen de `scripts/modelos/sierra.py`. Otra serie nueva son sus fotos, una entrada en `FIGURAS` y su orla. Las fotos de la Sierra solo se cargan si hay alguna carta ganada.

En la mesa cada carta es una pieza con grosor, canto redondeado y comba (`src/escena/carta.ts`), y lo impreso se levanta del papel. Las cartas planas imitan ese canto con CSS.

**La app se actualiza sola** (`src/app/update.ts`). Al abrirla con conexión, `public/sw-al-dia.js` enseña directamente la versión publicada; si la red falla o tarda más de 4 segundos, la guardada. Si sale otra con la app abierta, se descarga por detrás y la app se recarga al tenerla lista, pero nunca con una partida, una lección o el anotador a medias a la vista: espera a que se salga o, en la partida, a que la app quede en segundo plano. Al final de Ajustes aparece la fecha de la versión.

## Cómo crece

- **Online**: una `RemoteTable` que implemente `TableClient` y un servidor que ejecute `engine` y `SenaChannel`. El servidor es la autoridad y envía a cada jugador solo su vista. Para no hacer esperar, un bot puede ocupar el asiento libre.
- **Ranking online**: `recordMatch` pasa al servidor; la pantalla sigue pintando `LadderEntry`.
- **Personajes**: `CharacterSpec` describe el aspecto en la mesa plana y `scripts/modelos/jugadores.py`, en la 3D.
- **Repaso online**: el servidor guarda el mismo `HandLog` y lo entrega al acabar la partida, nunca antes, porque lleva las cartas de todos.
- **Cuentas de usuario**: perfil, ranking, historial, fichas, logros y avance del reto son apartados de `src/storage`, JSON con identificadores estables y sin textos. Una cuenta podrá subirlos tal cual; nivel y desbloqueos se calculan de ahí.
- **Más logros y premios**: una fila en `FEATS`, `MILESTONES` o `PRIZES`.
- **Más frases, gestos o convites**: una fila en `src/table/expressions.ts`.
- **Más pueblos, palabras o leyendas**: un pueblo va con su familia (`VILLAGES`); una palabra, en `WORDS`; una leyenda, en `TALES`. Siempre con fuente, y con su texto en cada idioma.
- **Variantes de pueblo**: `RuleSet` para reglas, `SenaSet` para gestos y `CANTOS` para textos, sin mezclar.
- **Play Store y App Store**: la compilación usa rutas relativas y es instalable; se puede envolver con Capacitor.

## Límites actuales

- El ranking es local y sus vecinos son ficticios.
- El motor admite 2, 4 y 6 jugadores; la mesa, solo 4.
- Los sonidos se generan al vuelo; faltan voces grabadas para los cantos.
- La vibración depende del navegador: en Android funciona y en iPhone, no.
