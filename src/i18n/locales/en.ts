import type { Rank, Suit } from '../../engine'
import { es, type Messages } from './es'

const RANKS: Record<Rank, string> = { 1: 'ace', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 10: 'jack', 11: 'knight', 12: 'king' }
const SUITS: Record<Suit, string> = { oros: 'coins', copas: 'cups', espadas: 'swords', bastos: 'clubs' }
const card = (rank: Rank, suit: Suit) => `${RANKS[rank]} of ${SUITS[suit]}`
const nth = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th')}`

export const en: Messages = {
  nav: { label: 'Sections', play: 'Play', learn: 'Learn', ranking: 'Ranking', scorebook: 'Score', rules: 'Rules' },
  common: {
    back: 'Back', close: 'Close', next: 'Continue', you: 'You', us: 'Us', them: 'Them', tie: 'Tie', alVer: 'Al ver', nth,
    chicas: (n) => `${n} ${n === 1 ? 'chica' : 'chicas'}`, malos: (n) => `${n} malos`, buenos: (n) => `${n} buenos`,
  },
  card,
  cardWithArticle: (rank, suit) => `the ${card(rank, suit)}`,
  hierarchy: {
    14: { name: 'The 4 of clubs', note: 'The strongest card in the game' }, 13: { name: 'The 7 of cups', note: 'The second mata' },
    12: { name: 'The 7 of coins', note: 'The third mata' }, 11: { name: 'The ace of swords', note: 'Known as “as de pichi”' },
    10: { name: 'Threes', note: '' }, 9: { name: 'Twos', note: '' }, 8: { name: 'The other aces', note: 'Coins, cups and clubs' },
    7: { name: 'Kings', note: '' }, 6: { name: 'Knights', note: '' }, 5: { name: 'Jacks', note: '' },
    4: { name: 'False sevens', note: 'Swords and clubs' }, 3: { name: 'Sixes', note: '' }, 2: { name: 'Fives', note: '' }, 1: { name: 'False fours', note: 'Coins, cups and swords' },
  },
  hierarchyTie: 'They tie with each other',
  senas: { cuatro: '4 of clubs', copas: '7 of cups', oros: '7 of coins', pichi: 'Ace of swords', tres: 'A three', dos: 'A two', as: 'Another ace', nada: 'Nothing good' },
  gestures: {
    cejas: 'Raise your eyebrows', guino: 'Wink', lengua: 'Stick out your tongue', beso: 'Blow a kiss',
    pulgar: 'Show your thumb', indice: 'Show your index finger', menique: 'Show your little finger', ojos: 'Close your eyes',
  },
  bets: ['Hand', 'Truco', 'Six', 'Nine', 'Twelve', 'Fifteen', 'Ahorrisi'],
  betCalls: es.betCalls,
  skills: {
    aprendiz: { name: 'Apprentice', description: 'Slow signals, at the start of the hand' },
    parroquiano: { name: 'Regular', description: 'More alert and bluffs now and then' },
    maestro: { name: 'Master', description: 'Quick signals in any round' },
    experto: { name: 'Expert', description: 'Hides signals if watched, and deceives' },
  },
  speech: { 'ven-a-mi': 'Leave it to me!', 'voy-a-ti': 'It’s yours', mata: 'Go high!', quieres: 'Are you in?', quiero: 'I’m in!', 'no-quiero': 'I’m out', jugamos: 'We play!', 'a-casa': 'We’re going home' },
  advice: {
    quiero: 'I would accept.', 'no-quiero': 'I would decline.', subir: 'I would raise.', play: (c) => `I would play ${c}.`,
    chance: (n) => `Leaving signals aside, you win this hand about ${n} times out of 10.`,
  },
  home: {
    game: 'Zápiti',
    tagline: 'The card game of the Sierra de Gata', waiting: 'They are waiting for you', standing: (us, them, level) => `It’s ${us}–${them} against ${level} level.`,
    resume: 'Resume game', leave: 'Give up', newGame: 'Play a game', difficulty: 'Difficulty', perSeat: 'Choose each player’s level',
    partner: 'Your partner', right: 'Opponent on the right', left: 'Opponent on the left', length: 'Length', oneChica: 'One chica', twoChicas: 'First to two', sit: 'Sit at the table',
    quick: 'Quick', formatHints: {
      rapida: '4 deals, one per player. The pair with the most chinos wins. Counts half in the ranking.',
      chica: 'The first pair to reach 30 chinos wins.', dos: 'The first pair to win two chicas wins.',
    },
    never: 'Never played before?', neverHint: 'Start with the first lesson', realCards: 'Playing with real cards?', realCardsHint: 'Keep the score here',
    leaveTitle: 'Give up this game?', leaveBody: 'It will count as a loss in the ranking.', stay: 'Keep playing',
  },
  learn: {
    lead: 'Eight lessons of a couple of minutes each. By the end you can join any table.',
    allDone: 'You have finished every lesson. The exercises change each time, so you can repeat them to practise.',
    missing: 'That lesson does not exist', missingBody: 'Go back to the list of lessons.', learnt: 'Lesson learnt', ready: 'You can now play Zápiti',
    upNext: (title) => `Up next: ${title}`, justSit: 'All that’s left is to sit at the table.', nextLesson: 'Next lesson', playNow: 'Play a game', toLessons: 'Back to lessons',
    exit: 'Leave the lesson', progress: 'Lesson progress', right: 'That’s it!', wrong: 'Not quite.', topTie: 'The highest cards tie', signing: 'Vitoria is signalling to you', again: 'Show it again',
  },
  exercises: {
    winner: 'Which card wins the round?', winnerTie: (a, b) => `${a} and ${b} are equally strong: they tie.`, winnerWhy: (a) => `${a} beats the other two.`,
    order: 'Tap the cards from strongest to weakest', orderWhy: (list) => `The order is ${list}.`,
    sena: 'What is your partner telling you?', senaFlash: 'It will only last a moment. What did she say?', coins: 'How many chinos do the coins show?', coinsWhy: (n) => `That pattern is ${n}.`,
  },
  ranking: {
    place: nth, points: (n) => `${n} points`, record: (won, total) => `${won} won out of ${total}`, none: 'You haven’t played any games yet',
    toPass: (points, name) => `${points} to overtake ${name}`,
    note: 'This is a local ranking with fictional neighbours. Beating harder opponents earns more points, and giving up counts as a loss.',
    recent: 'Latest games', won: 'Won', lost: 'Lost', playFirst: 'Play your first game',
  },
  reference: {
    title: 'Rules and cards', rules: 'Rules', cards: 'Cards', senas: 'Signals', arrayar: 'Coins', sources: 'Sources', association: 'Asociación Cultural del Zápiti de Sierra de Gata',
    arrayarHint: 'Four coins to count each half of the chica: first the 15 “malos” (bad ones), then the 15 “buenos” (good ones). This is called arrayar.',
  },
  scorebook: {
    lead: 'Keep the score of a real game, then save it or share it.', first: 'First pair', second: 'Opposing pair', matchIs: 'The match is', one: 'One chica', two: 'First to two',
    event: 'Tournament (optional)', eventExample: 'August fiestas', start: 'Start scoring', saved: 'Saved games', pair: 'Pair', played: 'Pl.', won: 'Won', chicas: 'Chicas',
    live: 'Game in progress', add: (points, name) => `Add ${points} to ${name}`, finished: 'Chicas played', undo: 'Undo', save: 'Save game', end: 'Finish', reference: 'Reference',
    endTitle: 'Finish this game?', endBody: 'There is no winner yet. You can save it as it is or delete it.', saveAsIs: 'Save unfinished', deleteMatch: 'Delete game',
    broken: 'Incomplete link', brokenBody: 'This game can’t be read. Ask for the link to be sent again.', shareTitle: 'Zápiti game', copied: 'Link copied', shareFailed: 'Sharing failed. Copy the address from your browser.',
    unfinished: 'Unfinished game', winner: (name) => `${name} win`, chicaNth: (n) => `${nth(n)} chica`, inPlay: 'In play', share: 'Share', remove: 'Delete', keep: 'Save to my games',
  },
  settings: {
    title: 'Settings', language: 'Language', deviceLanguage: 'Same as device', name: 'Your name', pace: 'Table pace', calm: 'Relaxed', normal: 'Normal', fast: 'Fast',
    labels: 'Explain the signals you see', tips: 'Advice button', beginner: 'With Apprentice', always: 'Always', never: 'Never', cantos: 'Calls at the table', cantosComun: 'Common', cantosAcebo: 'From Acebo',
    house: 'House rules', houseHint: 'They vary from place to place. They apply to new games.', alVer: 'Playing al ver is worth', chinos: (n) => `${n} ${n === 1 ? 'chino' : 'chinos'}`,
    allTied: 'If all three rounds tie', manoWins: 'Lead pair wins', nobody: 'Nobody scores',
  },
  table: {
    pause: 'Pause and rules', stake: 'Worth', youCall: 'You call', hand: 'Your cards', play: (c) => `Play the ${c}`, paused: 'The table can wait', resume: 'Keep playing', exit: 'Save and exit',
    yourPartner: (name) => `${name}, your partner`, looksTable: 'Looking at the table', looksYou: 'Looking at you', looksAt: (name) => `Looking at ${name}`,
    stopLooking: (name) => `Stop watching ${name}`, look: (name) => `Watch ${name}`, mano: 'lead', cards: (n) => `${n} cards`, sena: 'Signal!',
    rounds: 'Rounds', toPlay: 'To be played', ours: 'Ours', theirs: 'Theirs', signing: (g) => `You signal: ${g.toLowerCase()}`, alVer: 'You are al ver. Do you play?',
    decides: (name) => `${name} decides`, calls: (name, bet) => `${name} calls ${bet.toLowerCase()}`, thinking: 'They are thinking it over',
    roundTied: 'Round tied', roundUs: 'Round for us', roundThem: 'Round for them', senaTime: 'Time to signal. Who will you watch?', youOpen: 'You lead, no rush', yourTurn: 'Your turn', turnOf: (name) => `${name} to play`,
    alVerPlay: 'Play', alVerFold: (n) => `Go home (−${n})`, askSena: 'Ask for a signal', askSenaHint: (name) => `You look at ${name}`,
    venHint: 'Play low, I’ll win it', voyHint: 'I leave you the round', mataHint: 'Play your best card', quiero: 'I’m in', noQuiero: 'I’m out', quieres: 'You in?', senaButton: 'Signal', talk: 'Talk', tip: 'Ask for advice',
    byCards: 'On the cards', theyDeclined: 'They declined', weDeclined: 'You declined', theyFolded: 'They went home', weFolded: 'You went home', threeTies: 'Three ties: nobody scores',
    matchWon: 'You won the game!', matchLost: 'You lost the game', delta: (d) => `${d} ranking points`, home: 'Back to start', seeRanking: 'See ranking',
    tieBreak: 'Tie-break', dealOf: (n, total) => `Deal ${n} of ${total}`,
    noHand: 'No score', chicaUs: 'Chica for us!', chicaThem: 'Chica for them', pointsUs: (n) => `${n} for us`, pointsThem: (n) => `${n} for them`, deal: 'Deal',
  },
}
