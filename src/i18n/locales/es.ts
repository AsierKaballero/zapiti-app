import type { Fact } from '../../achievements/dossier'
import type { FeatId } from '../../achievements/feats'
import type { SkillId } from '../../ai'
import type { CharacterId } from '../../content/characters'
import type { PlaceId } from '../../content/places'
import type { FeltId } from '../../content/prizes'
import type { FamilyId, TellId } from '../../content/styles'
import type { Reason } from '../../history/moment'
import type { ChallengeKind } from '../../challenge/daily'
import type { DayStatus } from '../../challenge/progress'
import type { LeagueId } from '../../ranking/leagues'
import type { FormatId, GestureId, Rank, SenaId, Suit } from '../../engine'
import type { Speech } from '../../table'

const RANKS: Record<Rank, string> = { 1: 'as', 2: 'dos', 3: 'tres', 4: 'cuatro', 5: 'cinco', 6: 'seis', 7: 'siete', 10: 'sota', 11: 'caballo', 12: 'rey' }
const SUITS: Record<Suit, string> = { oros: 'oros', copas: 'copas', espadas: 'espadas', bastos: 'bastos' }
const card = (rank: Rank, suit: Suit) => `${RANKS[rank]} de ${SUITS[suit]}`

/** Primera letra en mayúscula, para empezar frase con un nombre de carta. */
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

/** Textos de la interfaz en castellano: la referencia que siguen los demás idiomas. */
export const es = {
  nav: { label: 'Secciones', play: 'Jugar', learn: 'Aprender', ranking: 'Ranking', scorebook: 'Anotador', rules: 'Reglas' },
  common: {
    back: 'Volver', close: 'Cerrar', next: 'Continuar', you: 'Tú', us: 'Nosotros', them: 'Ellos', tie: 'Empate',
    alVer: 'Al ver',
    /** Ordinal en femenino: rondas y chicas. */
    nth: (n: number) => `${n}ª`,
    chicas: (n: number) => `${n} ${n === 1 ? 'chica' : 'chicas'}`,
    malos: (n: number) => `${n} malos`,
    buenos: (n: number) => `${n} buenos`,
  },
  card,
  cardWithArticle: (rank: Rank, suit: Suit) => `${rank === 10 ? 'la' : 'el'} ${card(rank, suit)}`,
  /** Grupos de cartas por fuerza, de 14 a 1. */
  hierarchy: {
    14: { name: 'El 4 de bastos', note: 'La carta más fuerte del juego' },
    13: { name: 'El 7 de copas', note: 'La segunda mata' },
    12: { name: 'El 7 de oros', note: 'La tercera mata' },
    11: { name: 'El as de espadas', note: 'El «as de pichi»' },
    10: { name: 'Los treses', note: '' },
    9: { name: 'Los doses', note: '' },
    8: { name: 'Los otros ases', note: 'Oros, copas y bastos' },
    7: { name: 'Los reyes', note: '' },
    6: { name: 'Los caballos', note: '' },
    5: { name: 'Las sotas', note: '' },
    4: { name: 'Los sietes falsos', note: 'Espadas y bastos' },
    3: { name: 'Los seises', note: '' },
    2: { name: 'Los cincos', note: '' },
    1: { name: 'Los cuatros falsos', note: 'Oros, copas y espadas' },
  } as Record<number, { name: string; note: string }>,
  hierarchyTie: 'Empatan entre sí',
  senas: { cuatro: '4 de bastos', copas: '7 de copas', oros: '7 de oros', pichi: 'As de espadas', tres: 'Un tres', dos: 'Un dos', as: 'Otro as', nada: 'Nada bueno' } as Record<SenaId, string>,
  gestures: {
    cejas: 'Levantar las cejas', guino: 'Guiñar un ojo', lengua: 'Sacar la lengua', beso: 'Tirar un beso',
    pulgar: 'Enseñar el pulgar', indice: 'Enseñar el índice', menique: 'Enseñar el meñique', ojos: 'Cerrar los ojos',
  } as Record<GestureId, string>,
  /** Nombre de cada apuesta, en el orden de `BETS`. */
  bets: ['Mano', 'Truco', 'Seis', 'Nueve', 'Doce', 'Quince', 'Ahorrisi'] as readonly string[],
  /** Gritos comunes. En inglés, portugués y francés se dejan en castellano: son parte del juego. */
  betCalls: ['', '¡Truco!', '¡Valen seis!', '¡Valen nueve!', '¡Valen doce!', '¡Valen quince!', '¡Ahorrisi!'] as readonly string[],
  skills: {
    aprendiz: { name: 'Aprendiz', description: 'Señas lentas, al empezar la mano' },
    parroquiano: { name: 'Parroquiano', description: 'Se fija más y a veces va de farol' },
    maestro: { name: 'Maestro', description: 'Señas rápidas en cualquier ronda' },
    experto: { name: 'Experto', description: 'Disimula si le miras y engaña' },
  } as Record<SkillId, { name: string; description: string }>,
  /** Lo que se dice en la mesa, salvo los gritos de apuesta, que están en `content/cantos.ts`. */
  speech: {
    'ven-a-mi': '¡Ven a mí!', 'voy-a-ti': 'Voy a ti', mata: '¡Mata!',
    quieres: '¿Quieres?', quiero: '¡Quiero!', 'no-quiero': 'No quiero', jugamos: '¡Jugamos!', 'a-casa': 'Nos vamos a casa',
    voy: '¡Voy!', vale: 'Vale', 'no-puedo': 'No puedo', 'ya-he-tirado': 'Ya he tirado', 'ya-la-vi': 'Ya la vi', visto: '¡Visto!',
    bien: '¡Bien jugado!', 'buena-retirada': 'Buena retirada', gana: '¡Esta es nuestra!', pierde: 'Otra vez será', delata: 'A ver, a ver', farol: '¡Iba de farol!',
  } as Record<Speech, string>,
  advice: {
    quiero: 'Yo querría.', 'no-quiero': 'Yo no querría.', subir: 'Yo subiría.',
    play: (withArticle: string) => `Yo tiraría ${withArticle}.`,
    chance: (outOfTen: number) => `Con lo que se ha visto, ganáis esta mano unas ${outOfTen} de cada 10 veces.`,
  },
  places: { bar: 'Bar de la plaza', olivar: 'Olivar', boiga: 'Boiga', campo: 'Campo', campanario: 'Campanario', ermita: 'Ermita' } as Record<PlaceId, string>,
  home: {
    where: 'Escenario', whereLeague: (place: string) => `Según tu liga: ${place}`,
    byLeague: 'Según tu liga',
    byLeagueHint: (tier: string) => `${tier}. Los rivales mejoran cuando subes`,
    streak: (n: number) => `Llevas ${n} victorias seguidas`,
    leaveStreak: (n: number) => `Y perderás tu racha de ${n} victorias.`,
    game: 'Zápiti',
    tagline: 'El juego de cartas de la Sierra de Gata',
    waiting: 'Te esperan en la mesa',
    standing: (us: number, them: number, level: string) => `Vas ${us} a ${them} contra nivel ${level}.`,
    resume: 'Seguir la partida', leave: 'Abandonar', newGame: 'Echar una partida', difficulty: 'Dificultad',
    perSeat: 'Elegir el nivel de cada uno', partner: 'Tu compañero', right: 'Rival de la derecha', left: 'Rival de la izquierda',
    length: 'Duración', oneChica: 'Una chica', twoChicas: 'Dos ganadas', sit: 'Sentarse a la mesa',
    quick: 'Rápida', formatHints: {
      rapida: '4 repartos, uno por jugador. Gana la pareja con más chinos. Vale la mitad en el ranking.',
      chica: 'Gana la primera pareja que llega a 30 chinos.', dos: 'Gana la primera pareja que se lleva dos chicas.',
    } as Record<FormatId, string>,
    never: '¿No has jugado nunca?', neverHint: 'Empieza por la primera lección',
    realCards: '¿Jugáis con cartas de verdad?', realCardsHint: 'Lleva aquí la cuenta de la partida',
    leaveTitle: '¿Abandonar la partida?', leaveBody: 'Contará como derrota en el ranking.', stay: 'Seguir jugando',
  },
  learn: {
    lead: 'Ocho lecciones de un par de minutos. Al terminar podrás sentarte en cualquier mesa.',
    allDone: 'Has completado todas las lecciones. Los ejercicios cambian cada vez, así que puedes repetirlas para practicar.',
    missing: 'No existe esa lección', missingBody: 'Vuelve a la lista de lecciones.',
    learnt: 'Lección aprendida', ready: 'Ya sabes jugar al Zápiti',
    upNext: (title: string) => `Lo siguiente: ${title.toLowerCase()}.`, justSit: 'Solo falta sentarse a la mesa.',
    nextLesson: 'Siguiente lección', playNow: 'Jugar una partida', toLessons: 'Volver a las lecciones',
    exit: 'Salir de la lección', progress: 'Progreso de la lección',
    right: '¡Eso es!', wrong: 'No es así.', topTie: 'Empatan las más altas',
    signing: 'Vitoria te hace una seña', again: 'Que la repita',
  },
  exercises: {
    winner: '¿Qué carta gana la ronda?',
    winnerTie: (a: string, b: string) => `${a} y ${b} tienen la misma fuerza: empatan.`,
    winnerWhy: (a: string) => `${a} está por encima de las otras dos.`,
    order: 'Toca las cartas de la más fuerte a la más floja', orderWhy: (list: string) => `El orden es ${list}.`,
    sena: '¿Qué te dice tu compañera?', senaFlash: 'Será un instante. ¿Qué te ha dicho?',
    coins: '¿Cuántos chinos marcan las monedas?', coinsWhy: (n: number) => `Esa figura son ${n}.`,
  },
  leagues: {
    bronce: { name: 'Bronce', about: '' },
    plata: { name: 'Plata', about: '' },
    oro: { name: 'Oro', about: '' },
    diamante: { name: 'Diamante', about: '' },
    bellota: { name: 'Bellota', about: 'El fruto de las encinas y alcornoques de la dehesa.' },
    olivo: { name: 'Olivo', about: 'Los bancales de manzanilla cacereña, la aceituna del aceite Gata-Hurdes.' },
    castano: { name: 'Castaño', about: 'Los castañares de San Martín de Trevejo, a los pies del Jálama.' },
    jalama: { name: 'Jálama', about: 'Una de las cumbres más altas de la sierra: Xálima en A Fala.' },
  } as Record<LeagueId, { name: string; about: string }>,
  ranking: {
    toward: (tier: string) => `Camino hacia ${tier}`,
    missing: (points: number, tier: string) => `Te faltan ${points} para ${tier}`,
    summit: 'Has llegado a la cumbre',
    bestLeague: (tier: string) => `Tu mejor liga: ${tier}`,
    streak: 'Racha de victorias',
    bestStreak: 'Tu mejor racha',
    leagues: 'Las ligas',
    start: 'Salida',
    leaguesNote: 'Subes al llegar a los puntos de la siguiente. Si acabas de subir, una sola derrota no te baja. Ganar a rivales más difíciles da más puntos, y abandonar cuenta como derrota.',
    ladder: 'Clasificación',
    place: (n: number) => `${n}º`, points: (n: number) => `${n} puntos`,
    record: (won: number, total: number) => `${won} ganadas de ${total}`, none: 'Todavía no has jugado ninguna partida',
    toPass: (points: number, name: string) => `A ${points} de adelantar a ${name}`,
    note: 'Es una clasificación local con vecinos ficticios.',
    recent: 'Últimas partidas', won: 'Ganada', lost: 'Perdida', playFirst: 'Jugar la primera',
  },
  reference: {
    title: 'Reglas y cartas', rules: 'Reglas', cards: 'Cartas', senas: 'Señas', arrayar: 'Arrayar',
    sources: 'Fuentes', association: 'Asociación Cultural del Zápiti de Sierra de Gata',
    arrayarHint: 'Cuatro monedas para contar cada mitad de la chica: primero los 15 malos y luego los 15 buenos.',
  },
  scorebook: {
    lead: 'Lleva la cuenta de una partida de verdad y guárdala o compártela al acabar.',
    first: 'Primera pareja', second: 'Pareja rival', matchIs: 'La partida es', one: 'A una chica', two: 'A dos ganadas',
    event: 'Torneo (opcional)', eventExample: 'Fiestas de agosto', start: 'Empezar a anotar', saved: 'Partidas guardadas',
    pair: 'Pareja', played: 'Jug.', won: 'Gan.', chicas: 'Chicas',
    live: 'Partida en directo', add: (points: number, name: string) => `Sumar ${points} a ${name}`,
    finished: 'Chicas jugadas', undo: 'Deshacer', save: 'Guardar partida', end: 'Terminar', reference: 'Consulta',
    endTitle: '¿Terminar la partida?', endBody: 'Todavía no hay ganador. Puedes guardarla como está o borrarla.', saveAsIs: 'Guardar sin acabar', deleteMatch: 'Borrar la partida',
    broken: 'Enlace incompleto', brokenBody: 'No se puede leer esta partida. Pide que te envíen el enlace otra vez.',
    shareTitle: 'Partida de Zápiti', copied: 'Enlace copiado', shareFailed: 'No se ha podido compartir. Copia la dirección del navegador.',
    unfinished: 'Partida sin acabar', winner: (name: string) => `Gana ${name}`, chicaNth: (n: number) => `${n}ª chica`, inPlay: 'En juego',
    share: 'Compartir', remove: 'Borrar', keep: 'Guardar en mi registro',
  },
  settings: {
    sound: 'Sonido', vibration: 'Vibración', on: 'Sí', off: 'No', felt: 'Tapete', feltHint: 'Los demás se ganan con el reto diario.',
    table: 'Mesa', in3d: 'En 3D', flat: 'Plana',
    title: 'Ajustes', language: 'Idioma', deviceLanguage: 'El del dispositivo', name: 'Tu nombre',
    pace: 'Ritmo de la mesa', calm: 'Tranquilo', normal: 'Normal', fast: 'Rápido',
    labels: 'Explicar las señas que ves', tips: 'Botón de consejo', beginner: 'Con Aprendiz', always: 'Siempre', never: 'Nunca',
    cantos: 'Cantos en la mesa', cantosComun: 'Comunes', cantosAcebo: 'De Acebo',
    house: 'Reglas de la casa', houseHint: 'Cambian de un sitio a otro. Se aplican a las partidas nuevas.',
    alVer: 'Jugar al ver vale', chinos: (n: number) => `${n} ${n === 1 ? 'chino' : 'chinos'}`,
    allTied: 'Si empatan las tres rondas', manoWins: 'Gana la mano', nobody: 'No suma nadie',
  },
  table: {
    ready: 'Listo', speedUp: 'Seguir',
    /** Lo que está en juego con cada respuesta, antes de elegir. */
    atStake: (n: number) => `por ${n}`, giveUp: (n: number) => `pierdes ${n}`, betHint: (n: number, now: number) => `Vale ${n}; si no quieren, ${now}`,
    replySeen: (name: string) => `${name} ha visto tu seña`, replyMissed: (name: string) => `${name} no ha visto tu seña`, nods: 'Asiente',
    holdHint: 'Mantén pulsada la seña y suelta para acabarla. Corta es más discreta, pero tu compañero tiene que estar mirándote.', tapHint: 'Toca una seña para hacerla. Tu compañero tiene que estar mirándote.',
    senaSeenBy: (names: readonly string[]) => (names.length ? `Tu seña la ${names.length > 1 ? 'vieron' : 'vio'} ${names.join(' y ')}.` : 'Tu seña no la vio nadie.'),
    leagueUp: (tier: string) => `¡Subes a ${tier}!`,
    leagueDown: (tier: string) => `Bajas a ${tier}`,
    leagueSame: (tier: string) => `Sigues en ${tier}`,
    streakLost: (n: number) => `Se corta tu racha de ${n}. ¡A por otra!`,
    pause: 'Pausa y reglas', stake: 'Vale', youCall: 'Cantas', hand: 'Tus cartas', play: (card: string) => `Jugar ${card}`,
    paused: 'La mesa espera', resume: 'Seguir jugando', exit: 'Salir y guardar', yourPartner: (name: string) => `${name}, tu pareja`,
    looksTable: 'Mira la mesa', looksYou: 'Te mira', looksAt: (name: string) => `Mira a ${name}`,
    stopLooking: (name: string) => `Dejar de mirar a ${name}`, look: (name: string) => `Fijarse en ${name}`,
    mano: 'mano', cards: (n: number) => `${n} cartas`, sena: '¡Seña!',
    rounds: 'Rondas', toPlay: 'Por jugar', ours: 'Nuestra', theirs: 'Suya',
    signing: (gesture: string) => `Haces la seña: ${gesture.toLowerCase()}`, alVer: 'Estáis al ver. ¿Jugáis?',
    decides: (name: string) => `${name} decide`, calls: (name: string, bet: string) => `${name} canta ${bet.toLowerCase()}`, thinking: 'Se lo están pensando',
    roundTied: 'Ronda empatada', roundUs: 'Ronda para nosotros', roundThem: 'Ronda para ellos',
    senaTime: 'Momento de señas. ¿A quién miras?', youOpen: 'Abres tú, sin prisa', yourTurn: 'Te toca', turnOf: (name: string) => `Juega ${name}`,
    alVerPlay: 'Jugar', alVerFold: (n: number) => `Irse a casa (−${n})`,
    tell: (who: string, what: string) => `He visto a ${who}: ${what}`, tellHint: (partner: string) => `Díselo a ${partner}. Os oye toda la mesa`, askSena: 'Pedir seña', askSenaHint: (name: string) => `Miras a ${name}`,
    venHint: 'Juega bajo, la gano yo', voyHint: 'Te dejo la ronda', mataHint: 'Tira tu mejor carta',
    quiero: 'Quiero', noQuiero: 'No quiero', quieres: '¿Quieres?', senaButton: 'Seña', talk: 'Hablar', tip: 'Pedir consejo',
    byCards: 'Con las cartas', theyDeclined: 'No quisieron', weDeclined: 'No quisisteis', theyFolded: 'Se fueron a casa', weFolded: 'Os fuisteis a casa', threeTies: 'Tres empates: no suma nadie',
    matchWon: '¡Partida ganada!', matchLost: 'Partida perdida', delta: (d: string) => `${d} puntos`, home: 'Volver al inicio', seeRanking: 'Ver ranking',
    tieBreak: 'Desempate', dealOf: (n: number, total: number) => `Reparto ${n} de ${total}`,
    noHand: 'Mano nula', chicaUs: '¡Chica para nosotros!', chicaThem: 'Chica para ellos', pointsUs: (n: number) => `${n} para nosotros`, pointsThem: (n: number) => `${n} para ellos`, deal: 'Repartir',
  },
  /** Historial y repaso. `who` es `null` cuando fuiste tú; las probabilidades van de 0 a 10. */
  review: {
    title: 'Historial', open: 'Repasar', invite: 'Repasa tus partidas', inviteHint: 'Mano a mano, para aprender de cada decisión', toGames: 'Repasar partidas',
    lead: 'Repasa cada mano paso a paso. Donde había una jugada mejor, puedes volver a intentarlo.',
    empty: 'Aquí aparecerán las partidas que termines, con todas sus manos.', play: 'Jugar una partida',
    abandoned: 'Abandonada', hands: (n: number) => `${n} ${n === 1 ? 'mano' : 'manos'}`,
    accuracy: 'buenas decisiones', accuracyOf: (percent: number) => `${percent} % de aciertos`,
    progress: (now: number, before: number) => `${now} % en tus últimas 5 partidas; ${before} % en las 5 anteriores.`,
    note: 'Cada decisión se valora con lo que sabías entonces: tus cartas, lo jugado y las señas que viste. Es una estimación, no la única forma de jugar. Se guardan las 50 últimas partidas en este dispositivo.',
    missing: 'No se puede repasar', missingBody: 'Esta partida ya no está guardada o es de una versión anterior.', toList: 'Ver el historial',
    hand: (n: number, total: number) => `Mano ${n} de ${total}`, score: (us: number, them: number) => `Nosotros ${us}, ellos ${them}`,
    flawed: 'con algo que mejorar', showAll: 'Ver cartas', hideAll: 'Tapar cartas',
    prev: 'Paso anterior', next: 'Siguiente', nextHand: 'Mano siguiente', finish: 'Terminar', nextMistake: 'Siguiente fallo', noMistakes: 'Sin más fallos',
    event: {
      deal: (who: string | null) => (who ? `Se reparte. La mano es ${who}.` : 'Se reparte. Eres mano.'),
      play: (who: string | null, card: string) => (who ? `${who} juega ${card}.` : `Juegas ${card}.`),
      roundUs: 'Ronda para vosotros.', roundThem: 'Ronda para ellos.', roundTied: 'Ronda empatada.',
      bet: (who: string | null, bet: string) => (who ? `${who} canta ${bet.toLowerCase()}.` : `Cantas ${bet.toLowerCase()}.`),
      quiero: (who: string | null) => (who ? `${who} quiere.` : 'Quieres.'),
      noQuiero: (who: string | null) => (who ? `${who} no quiere.` : 'No quieres.'),
      raise: (who: string | null, bet: string) => (who ? `${who} sube: ${bet.toLowerCase()}.` : `Subes: ${bet.toLowerCase()}.`),
      alVerPlay: (who: string | null) => (who ? `${who} decide jugar al ver.` : 'Decides jugar al ver.'),
      alVerFold: (who: string | null) => (who ? `${who} decide irse a casa.` : 'Decides irte a casa.'),
      say: (who: string | null, text: string) => (who ? `${who} dice: ${text}` : `Dices: ${text}`),
      sena: (who: string | null, card: string) => (who ? `${who} hace una seña: ${card.toLowerCase()}.` : `Haces una seña: ${card.toLowerCase()}.`),
      senaMissed: (who: string) => `${who} hace una seña y no la ves.`, senaFalse: 'Era falsa.',
      seenBy: (names: readonly string[]) => (names.length ? `La ${names.length > 1 ? 'ven' : 've'} ${names.join(' y ')}.` : 'No la ve nadie.'), you: 'tú',
      nobody: 'La mano no suma para nadie.', endUs: (chinos: string) => `${chinos} para vosotros.`, endThem: (chinos: string) => `${chinos} para ellos.`,
    },
    level: { buena: 'Buena decisión', mejorable: 'Había algo mejor', error: 'Fallo claro', farol: 'Farol', forzada: 'Sin alternativa' },
    obeyed: 'Seguiste la consigna de tu compañero.',
    chance: (n: number) => `Así ganabais la mano unas ${n} de cada 10 veces.`,
    betterCard: (best: string, bestN: number, mine: string, mineN: number) => `${cap(best)} ganaba unas ${bestN} de cada 10 veces; ${mine}, ${mineN}.`,
    threshold: (n: number, needed: number) => `Con lo que sabías ganabais unas ${n} de cada 10 veces. Compensaba seguir a partir de ${needed}.`,
    bluff: (n: number) => `Si te querían, ganabais unas ${n} de cada 10 veces. Sirve si no abusas.`,
    couldBet: (bet: string) => `Además, con esta mano podías cantar ${bet.toLowerCase()}.`,
    question: '¿Qué harías ahora?', questionHint: 'En la partida elegiste algo mejorable.',
    reveal: 'Ver la respuesta', stillWrong: 'Tampoco es lo mejor. Prueba otra vez.', inGame: (what: string) => `En la partida: ${what}`, fold: 'Irse a casa',
  },
  /** Manera de jugar de cada personaje. */
  families: { prudente: 'Prudente', equilibrado: 'Equilibrado', lanzado: 'Lanzado', farolero: 'Farolero', cazador: 'Cazador de señas' } as Record<FamilyId, string>,
  styles: {
    bernabe: 'El más seguro: si canta, créele.', vitoria: 'Paciente: se retira pronto y no se deja picar.',
    ovidio: 'Regular, sin sorpresas.', remedios: 'Calcula y tarda en decidir.', fermin: 'Callado: quiere casi todo y sube poco.',
    zacarias: 'Canta fuerte y le cuesta retirarse.', nico: 'Rápido: truca con poco.', saturnina: 'Habla mucho y resube con ganas.',
    evaristo: 'Apuesta grande para que te vayas.', casilda: 'Farolea a menudo, pero en pequeño.',
    candela: 'Caza las señas ajenas mejor que nadie.', eusebio: 'Zorro viejo: hace señas falsas para engañarte.',
  } as Record<CharacterId, string>,
  tells: {
    panuelo: 'Se ajusta el pañuelo', bigote: 'Se atusa el bigote', frente: 'Se seca la frente', ala: 'Se toca el sombrero', barba: 'Se rasca la barba', gafas: 'Se ajusta las gafas',
    dedos: 'Tamborilea con los dedos', mono: 'Se recoge el moño', cartas: 'Vuelve a mirar sus cartas', nuca: 'Se rasca la nuca', abeja: 'Espanta a su abeja', nudillos: 'Golpea la mesa con los nudillos',
  } as Record<TellId, string>,
  /** Frases propias. Lo que no esté aquí sale de `speech`. */
  voices: {
    bernabe: { gana: 'Despacio y buena letra', pierde: 'Mañana será otro día', farol: 'Hasta yo me atrevo', delata: 'A ver si escampa' }, vitoria: { gana: 'La paciencia da fruto', pierde: 'Ya caerá la nuestra', farol: 'Y no llevaba nada', delata: 'Hoy la suerte es mía' },
    ovidio: { gana: 'Recién salida del horno', pierde: 'Se nos ha quemado', farol: 'Mucha miga no tenía', delata: 'Esto está en su punto' }, remedios: { gana: 'Lo tenía calculado', pierde: 'No me salen las cuentas', farol: 'Era puro suero', delata: 'Cada cosa a su tiempo' },
    fermin: { gana: 'Pues ya está', pierde: 'Bah', farol: 'No llevaba nada', delata: 'Bueno, bueno' }, zacarias: { gana: '¡A hierro caliente!', pierde: 'Se ha enfriado la fragua', farol: '¡Puro ruido!', delata: 'Al pan, pan' },
    nico: { gana: '¡Que suene el tamboril!', pierde: 'He perdido el compás', farol: '¡Era de oído!', delata: 'Esta va de verdad' }, saturnina: { gana: '¡A esta ronda invito yo!', pierde: 'Apúntala en mi cuenta', farol: '¡Te la he colado!', delata: 'Id pidiendo la cuenta' },
    evaristo: { gana: 'Pata negra', pierde: 'Calderilla', farol: 'No llevaba ni tocino', delata: 'De lo bueno, lo mejor' }, casilda: { gana: 'Dulce como la miel', pierde: 'Esta ha picado', farol: 'Era solo un zumbido', delata: 'Esto es miel' },
    candela: { gana: 'Os he visto venir', pierde: 'Se me ha escapado', farol: 'No la has cazado', delata: 'Con vuestro permiso' }, eusebio: { gana: 'Más sabe el zorro por viejo', pierde: 'Me habéis pillado', farol: 'Te la he dado con queso', delata: 'A mi edad ya no se miente' },
  } as Record<CharacterId, { gana: string; pierde: string; farol: string; delata: string }>,
  /** El momento clave de la mano y la explicación de tu compañero. */
  moment: {
    bluffPaid: (who: string) => `${who} iba de farol.`, bluffCalled: (who: string) => `${who} iba de farol y no coló.`, yourBluff: '¡Tu farol ha colado!',
    goodFold: (n: number) => (n > 0 ? `Buena retirada: os ahorrasteis ${n}.` : 'Buena retirada.'), badFold: 'Esa mano se podía ganar.',
    missedSena: (who: string, card: string) => `Se te escapó la seña de ${who}: ${card.toLowerCase()}.`, caughtSena: (who: string) => `${who} cazó tu seña.`,
    betterCard: (card: string) => `Había una carta mejor: ${card}.`, shouldAccept: 'Compensaba querer.', shouldFold: 'Compensaba retirarse.', shouldPlay: 'Compensaba jugar.', yourCard: (card: string) => `Tu carta decidió la mano: ${card}.`,
    retry: 'Repetir esa jugada', practice: 'Repites la jugada. No cuenta para la partida.', again: 'Otra vez', back: 'Volver a la partida',
    partner: (who: string, why: string) => `${who}: «${why}»`,
    reasons: {
      consigna: (card) => `Tiré ${card} porque me lo pediste.`, 'tu-sena': (card) => `Tiré ${card} y me fié de tu seña.`, 'ya-ganabas': (card) => `Ya ganabas tú, así que tiré ${card}.`,
      'lo-justo': (card) => `Con ${card} me bastaba para ganarles.`, 'no-llegaba': (card) => `No llegaba, así que solté ${card}.`, abrir: (card) => `Salí con ${card} para asegurar la ronda.`,
    } as Record<Reason, (card: string) => string>,
  },
  logros: {
    title: 'Logros', hint: 'Jugadas por conseguir y fichas de tus rivales', lead: 'Algunos logros son jugadas. Otros, conocer a quien tienes enfrente: cada partida completa un poco más su ficha.', count: (n: number, total: number) => `${n} de ${total} logros`,
    plays: 'Jugadas', neighbours: 'Fichas de tus rivales',
    feats: { farol: { name: 'Farol ganador', how: 'Cuela un farol y gana la partida.' }, ahorrisi: { name: 'A por todas', how: 'Gana una mano con el ahorrisi en juego.' } } as Record<FeatId, { name: string; how: string }>,
    toNext: (n: number, need: number, level: number) => `${n} de ${need} ${need === 1 ? 'partida' : 'partidas'} para el nivel ${'I'.repeat(level)}`, top: (n: number) => `Nivel máximo. Lo has hecho en ${n} partidas`, level: (n: number) => `Nivel ${n}`, levelUp: (name: string, level: number) => `¡Logro! ${name} ${'I'.repeat(level)}`,
    facts: { estilo: 'Estilo', gesto: 'Gesto', frase: 'Frase', significado: 'Qué significa', victoria: 'Victoria' } as Record<Fact, string>,
    howTo: { estilo: 'Acaba una partida en su contra', gesto: 'Obsérvale cuando haga una apuesta', frase: 'Escucha lo que dice al apostar', victoria: 'Gánale una partida' } as Record<Exclude<Fact, 'significado'>, string>, seeAgain: (n: number) => `Fíjate en su gesto o su frase en ${n} ${n === 1 ? 'mano' : 'manos'} más`,
    inSpeech: (speech: string, meaning: string) => `En ${speech[0].toLowerCase()}${speech.slice(1)}: «${meaning}».`,
    means: { farol: 'Suele ir de farol', juego: 'Suele llevar buenas cartas' }, hints: { farol: '¿Farol?', juego: '¿Buenas cartas?' }, unknownStyle: 'Aún no conoces su estilo.', record: (won: number, games: number) => `${won} ganadas de ${games}`, notMet: 'Sin partidas todavía',
    locked: (league: string) => `Aparece en la liga ${league}`, joins: (names: string) => `Nuevos rivales: ${names}`, joined: (names: string) => `¡Nuevos rivales! ${names}`, learned: (what: string) => `Ficha al día: ${what}`,
  },
  daily: {
    title: 'Reto diario', done: (stars: number, total: number) => `Hoy: ${stars} de ${total} estrellas`, lead: 'Tres manos preparadas, las mismas para todo el mundo. Dos estrellas por conseguirlo y otra por no cometer fallos.',
    kinds: {
      abre: { name: 'Sales tú', goal: 'Gana la mano. Fíjate en las señas que ya has visto.' }, responde: { name: 'Te cantan truco', goal: 'Decide si quieres. A veces, acertar es retirarse a tiempo.' }, cierra: { name: 'Juegas el tercero', goal: 'Gana la mano ayudando a tu compañero.' },
    } as Record<ChallengeKind, { name: string; goal: string }>,
    start: 'Empezar el reto', resume: 'Seguir el reto', next: 'Mano siguiente', finish: 'Ver el resultado', handOf: (n: number, total: number) => `Mano ${n} de ${total}`, youSaw: (list: string) => `Has visto: ${list}.`,
    success: '¡Conseguido!', fail: 'Esta vez no', wasFold: 'Lo acertado era retirarse.', stars: (n: number) => `${n} ${n === 1 ? 'estrella' : 'estrellas'}`,
    streak: (n: number) => (n === 1 ? 'Llevas 1 día seguido' : `Llevas ${n} días seguidos`), best: (n: number) => `Tu mejor racha: ${n}`, bonus: (n: number) => `+${n} puntos en el ranking`, tomorrow: 'Mañana hay otro reto.',
    rule: 'Consigue al menos uno de los tres y el día suma a tu racha.', repeat: 'Repetir', repeatHint: 'Puedes repetir las manos ya jugadas. Siempre cuenta tu primer resultado.', repeating: 'Repetición: no cambia tu resultado.', kept: 'Cuenta tu primer resultado', backToDaily: 'Volver al reto',
    dayCounts: (n: number) => (n === 1 ? '¡Empiezas una racha!' : `¡Racha de ${n} días!`), streakTitle: 'Racha de retos diarios', days: (n: number): string => (n === 1 ? 'día seguido' : 'días seguidos'), toPrize: (n: number, name: string) => `${n === 1 ? 'Falta 1 día' : `Faltan ${n} días`} para el tapete ${name.toLowerCase()}`, go: 'Ir al reto',
    status: { empezar: 'Consigue una mano y empieza una racha', 'en-juego': 'Consigue una mano hoy para no perder la racha', sumado: 'Hoy ya suma a tu racha', fallado: 'Hoy no ha salido. Mañana, otra oportunidad' } as Record<DayStatus, string>,
    prizes: 'Premios', prizeHint: 'Tapetes para tu mesa. Se eligen en Ajustes.', won: 'Ganado', newPrize: (name: string) => `¡Has ganado el tapete ${name.toLowerCase()}!`,
    goals: { streak: (n: number) => `${n} días seguidos`, perfect: (n: number) => (n === 1 ? 'Un día con todas las estrellas' : `${n} días con todas las estrellas`), total: (n: number) => `${n} estrellas en total` },
    felts: { verde: 'Verde', granate: 'Granate', azul: 'Azul', miel: 'Miel', pizarra: 'Pizarra' } as Record<FeltId, string>,
    share: 'Compartir', shareText: (day: string, marks: string, total: string, streak: number) => `Reto del Zápiti, ${day}: ${marks} (${total})${streak > 1 ? `. ${streak} días seguidos` : ''}`,
  },
}

/** Todo idioma completo tiene que cumplir esta forma: si falta un texto, no compila. */
export type Messages = typeof es
