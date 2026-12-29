import type { Lesson } from '../learn/types'

export const LESSONS: readonly Lesson[] = [
  {
    id: 'que-es', title: 'Un juego de la Sierra', summary: 'De dónde viene y a qué se juega',
    items: [
      { kind: 'info', title: 'Bienvenido a la mesa', body: ['El Zápiti se juega en la **Sierra de Gata**, al noroeste de Cáceres: Acebo, Hoyos, Perales del Puerto, Cilleros, Moraleja…', 'Es primo del truco, pero con cartas, señas y expresiones propias. Ha pasado de abuelos a nietos de viva voz.'] },
      { kind: 'info', title: 'Dos contra dos', body: ['Se juega por **parejas**, con tu compañero sentado enfrente. Se usa la baraja española de 40 cartas y se reparten **tres a cada uno**.', 'El turno corre hacia la derecha. Quien está a la derecha del que reparte es **mano** y abre el juego.'] },
      { kind: 'choice', question: '¿Dónde se sienta tu compañero?', options: ['A mi lado', 'Enfrente', 'Donde quiera'], answer: 1, why: 'Las parejas se sientan alternas, así que siempre lo tienes delante. Te vendrá bien para ver sus señas.' },
      { kind: 'info', title: 'Se gana por chinos', body: ['Los puntos se llaman **chinos**. La primera pareja que llega a **30** gana una **chica**.', 'La partida se juega a una chica o a ver quién gana antes dos.'] },
      { kind: 'choice', question: '¿Cuántos chinos hacen una chica?', options: ['15', '30', '40'], answer: 1, why: 'Son 30: los 15 primeros se llaman malos y los 15 siguientes, buenos.' },
    ],
  },
  {
    id: 'matas', title: 'Las cuatro matas', summary: 'Las cartas que ganan a todas',
    items: [
      { kind: 'info', title: 'El número engaña', body: ['En el Zápiti las cartas no valen por su número. Hay cuatro que ganan a todas las demás: las **matas**.'], visual: { kind: 'cards', cards: ['4-bastos', '7-copas', '7-oros', '1-espadas'] } },
      { kind: 'info', title: 'En este orden', body: ['Primero el **4 de bastos**, luego el **7 de copas**, el **7 de oros** y el **as de espadas**, al que llaman «pichi».', 'Son únicas: una mata nunca empata.'] },
      { kind: 'order', question: 'Ordena las matas, de la más fuerte a la menos', cards: ['7-oros', '4-bastos', '1-espadas', '7-copas'], why: '4 de bastos, 7 de copas, 7 de oros y as de espadas.' },
      { kind: 'card', question: '¿Cuál gana?', options: ['4-oros', '4-bastos', '12-copas'], answer: '4-bastos', tie: false, why: 'Solo el 4 de bastos es la reina de la baraja. Los otros cuatros son lo más flojo.' },
      { kind: 'card', question: '¿Y ahora?', options: ['7-espadas', '3-oros', '7-oros'], answer: '7-oros', tie: false, why: 'El 7 de oros es mata. El de espadas es un «siete falso».' },
    ],
  },
  {
    id: 'orden', title: 'El orden completo', summary: 'Treses, doses, ases… y los cuatros falsos',
    items: [
      { kind: 'info', title: 'Debajo de las matas', body: ['Siguen los **treses**, los **doses** y los **otros ases**. Después reyes, caballos y sotas. Cierran los sietes falsos, seises, cincos y cuatros falsos.'], visual: { kind: 'hierarchy' } },
      { kind: 'info', title: 'Las iguales empatan', body: ['Salvo las matas, da igual el palo: dos treses **empatan**, y dos reyes también.'], visual: { kind: 'cards', cards: ['3-oros', '3-copas'] } },
      { generate: 'winner', times: 4 },
      { generate: 'order', times: 2 },
    ],
  },
  {
    id: 'mano', title: 'Ganar la mano', summary: 'Tres rondas y la regla de la primera',
    items: [
      { kind: 'info', title: 'A tres rondas', body: ['En cada **ronda** cada jugador pone una carta. La más alta gana la ronda para su pareja, y ese jugador abre la siguiente.', 'La pareja que gana **dos rondas** se lleva la mano.'], visual: { kind: 'rounds', rounds: ['nosotros', 'ellos', 'nosotros'] } },
      { kind: 'info', title: 'La primera vale más', body: ['Si hay un empate, decide **quién ganó la primera ronda**. Por eso conviene pelearla.', 'Si empata la primera, gana quien se lleve la segunda. Y la abre el último que empató.'], visual: { kind: 'rounds', rounds: ['nosotros', 'empate'] } },
      { kind: 'choice', question: 'Ganasteis la primera y la segunda empata. ¿Qué pasa?', options: ['Ganamos la mano', 'Se juega la tercera', 'Empate, nadie suma'], answer: 0, why: 'Con un empate manda la primera ronda, y era vuestra.', visual: { kind: 'rounds', rounds: ['nosotros', 'empate'] } },
      { kind: 'choice', question: 'La primera empató y ellos ganan la segunda. ¿Y ahora?', options: ['Se juega la tercera', 'Ganan ellos', 'Ganamos nosotros'], answer: 1, why: 'Tras un empate, la siguiente ronda ganada decide la mano.', visual: { kind: 'rounds', rounds: ['empate', 'ellos'] } },
      { kind: 'choice', question: 'Una ronda para cada pareja y la tercera empata. ¿Quién gana?', options: ['Quien ganó la segunda', 'Quien ganó la primera', 'Nadie'], answer: 1, why: 'Otra vez la regla de la primera ronda.', visual: { kind: 'rounds', rounds: ['nosotros', 'ellos', 'empate'] } },
    ],
  },
  {
    id: 'truco', title: '¡Truco!', summary: 'Subir la apuesta, aceptar o irse',
    items: [
      { kind: 'info', title: 'Que valga más', body: ['Una mano vale **1 chino**. En tu turno, antes de tirar, puedes cantar **¡Truco!** para que valga 3.', 'Y se puede seguir subiendo hasta el **ahorrisi**: 30 chinos, la chica entera.'], visual: { kind: 'ladder' } },
      { kind: 'info', title: 'Tres respuestas', body: ['**Quiero**: se juega por lo cantado.', '**No quiero**: acaba la mano y quien cantó se lleva lo que valía antes.', '**Subir**: «¡Valen seis!». Una pareja no puede subir dos veces seguidas.'] },
      { kind: 'choice', question: 'Cantas truco y responden «No quiero». ¿Cuánto sumáis?', options: ['Nada', '1 chino', '3 chinos'], answer: 1, why: 'Os lleváis lo que valía la mano antes del truco: 1.' },
      { kind: 'choice', question: 'Truco querido. Ellos cantan «¡Valen seis!» y no quieres. ¿Cuánto suman?', options: ['1', '3', '6'], answer: 1, why: 'La mano ya valía 3 con el truco aceptado.' },
      { kind: 'choice', question: 'No llevas nada, pero cantas truco. ¿Se puede?', options: ['Sí, es un farol', 'No, hay que llevar mata'], answer: 0, why: 'El farol es media partida. Si no quieren, sumas sin enseñar las cartas.' },
    ],
  },
  {
    id: 'senas', title: 'Las señas', summary: 'Hablar sin hablar, y cazar a los rivales',
    items: [
      { kind: 'info', title: 'Cejas y guiños', body: ['**Levantar las cejas**: 4 de bastos. **Guiñar un ojo**: 7 de copas.', '**Sacar la lengua**: 7 de oros. **Tirar un beso**: as de espadas.'], visual: { kind: 'sena', sena: 'copas' } },
      { kind: 'info', title: 'Con la mano', body: ['**Pulgar**: un tres. **Índice**: un dos. **Meñique**: otro as.', 'Y **cerrar los ojos** es que no hay nada.'], visual: { kind: 'sena', sena: 'tres' } },
      { generate: 'sena', times: 4 },
      { kind: 'info', title: 'No puedes mirar a todos', body: ['Solo te enteras de las señas de **la persona a la que miras**. Si miras a tu compañera, los rivales se hacen señas a tus espaldas.', 'Al mirar a alguien ves también **a quién mira**. Haz tu seña cuando los rivales miren a otro lado.'] },
      { generate: 'sena-flash', times: 3 },
      { kind: 'choice', question: '¿Puedes hacer una seña falsa?', options: ['Sí, para liar a los rivales', 'No, es trampa'], answer: 0, why: 'Se permite, pero tu compañero también puede creérsela.' },
    ],
  },
  {
    id: 'arrayar', title: 'Arrayar', summary: 'La cuenta con cuatro monedas',
    items: [
      { kind: 'info', title: 'Ni cuatro perras', body: ['La cuenta se lleva con **cuatro monedas**. Según se coloquen, marcan del 1 al 14. El 15 es la mesa vacía.', 'Dicen que de aquí viene «no tener ni cuatro perras».'], visual: { kind: 'coins', points: 7 } },
      { kind: 'info', title: 'El truco para leerlo', body: ['Sueltas y en fila, del **1 al 4**. Un montón de dos vale **5** y uno de tres, **8**.', 'Las monedas de detrás suman una cada una. Una sola moneda delante vale **10**.'], visual: { kind: 'coins', points: 9 } },
      { generate: 'coins', times: 5 },
    ],
  },
  {
    id: 'al-ver', title: 'Estar al ver', summary: 'Cuando falta un solo chino',
    items: [
      { kind: 'info', title: 'A 29', body: ['Con **29 chinos** estás **al ver**. Ya no puedes cantar truco ni subir.', 'Miras tus cartas y decides: **jugar**, o **irte a casa** y ceder 2 chinos.'] },
      { kind: 'choice', question: 'Estáis al ver con una mano magnífica. ¿Puedes trucar?', options: ['Sí', 'No'], answer: 1, why: 'Al ver no se apuesta. Los rivales sí pueden hacerlo.' },
      { kind: 'info', title: '29 a 28', body: ['Con el marcador así de apretado **nadie se va ni apuesta**. La mano se juega por 2 chinos, y quien la gane se lleva la chica.'] },
      { kind: 'choice', question: 'Vais 28 y ellos 29. ¿Qué os hace falta?', options: ['Cantar truco', 'Ganar esta mano'], answer: 1, why: 'Vale 2 chinos: si la ganáis, llegáis a 30.' },
    ],
  },
]
