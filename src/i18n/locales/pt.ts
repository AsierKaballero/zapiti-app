import type { Rank, Suit } from '../../engine'
import { es, type Messages } from './es'

const RANKS: Record<Rank, string> = { 1: 'ás', 2: 'dois', 3: 'três', 4: 'quatro', 5: 'cinco', 6: 'seis', 7: 'sete', 10: 'sota', 11: 'cavalo', 12: 'rei' }
const SUITS: Record<Suit, string> = { oros: 'ouros', copas: 'copas', espadas: 'espadas', bastos: 'paus' }
const card = (rank: Rank, suit: Suit) => `${RANKS[rank]} de ${SUITS[suit]}`

export const pt: Messages = {
  nav: { label: 'Secções', play: 'Jogar', learn: 'Aprender', ranking: 'Ranking', scorebook: 'Marcador', rules: 'Regras' },
  common: {
    back: 'Voltar', close: 'Fechar', next: 'Continuar', you: 'Tu', us: 'Nós', them: 'Eles', tie: 'Empate', alVer: 'Al ver', nth: (n) => `${n}ª`,
    chicas: (n) => `${n} ${n === 1 ? 'chica' : 'chicas'}`, malos: (n) => `${n} malos`, buenos: (n) => `${n} buenos`,
  },
  card,
  cardWithArticle: (rank, suit) => `${rank === 10 ? 'a' : 'o'} ${card(rank, suit)}`,
  hierarchy: {
    14: { name: 'O 4 de paus', note: 'A carta mais forte do jogo' }, 13: { name: 'O 7 de copas', note: 'A segunda mata' },
    12: { name: 'O 7 de ouros', note: 'A terceira mata' }, 11: { name: 'O ás de espadas', note: 'O «as de pichi»' },
    10: { name: 'Os três', note: '' }, 9: { name: 'Os dois', note: '' }, 8: { name: 'Os outros ases', note: 'Ouros, copas e paus' },
    7: { name: 'Os reis', note: '' }, 6: { name: 'Os cavalos', note: '' }, 5: { name: 'As sotas', note: '' },
    4: { name: 'Os setes falsos', note: 'Espadas e paus' }, 3: { name: 'Os seis', note: '' }, 2: { name: 'Os cincos', note: '' }, 1: { name: 'Os quatros falsos', note: 'Ouros, copas e espadas' },
  },
  hierarchyTie: 'Empatam entre si',
  senas: { cuatro: '4 de paus', copas: '7 de copas', oros: '7 de ouros', pichi: 'Ás de espadas', tres: 'Um três', dos: 'Um dois', as: 'Outro ás', nada: 'Nada de jeito' },
  gestures: {
    cejas: 'Levantar as sobrancelhas', guino: 'Piscar um olho', lengua: 'Deitar a língua de fora', beso: 'Mandar um beijo',
    pulgar: 'Mostrar o polegar', indice: 'Mostrar o indicador', menique: 'Mostrar o mindinho', ojos: 'Fechar os olhos',
  },
  bets: ['Mão', 'Truco', 'Seis', 'Nove', 'Doze', 'Quinze', 'Ahorrisi'],
  betCalls: es.betCalls,
  skills: {
    aprendiz: { name: 'Aprendiz', description: 'Sinais lentos, no início da mão' },
    parroquiano: { name: 'Freguês', description: 'Está mais atento e às vezes faz bluff' },
    maestro: { name: 'Mestre', description: 'Sinais rápidos em qualquer ronda' },
    experto: { name: 'Perito', description: 'Disfarça se olhas para ele e engana' },
  },
  speech: { 'ven-a-mi': 'Vem a mim!', 'voy-a-ti': 'Vou a ti', mata: 'Mata!', quieres: 'Queres?', quiero: 'Quero!', 'no-quiero': 'Não quero', jugamos: 'Jogamos!', 'a-casa': 'Vamos para casa' },
  advice: {
    quiero: 'Eu queria.', 'no-quiero': 'Eu não queria.', subir: 'Eu subia.', play: (c) => `Eu jogava ${c}.`,
    chance: (n) => `Sem contar com os sinais, ganham esta mão cerca de ${n} em cada 10 vezes.`,
  },
  home: {
    game: 'Zápiti',
    tagline: 'O jogo de cartas da Serra de Gata', waiting: 'Estão à tua espera na mesa', standing: (us, them, level) => `Está ${us} a ${them} contra o nível ${level}.`,
    resume: 'Continuar a partida', leave: 'Desistir', newGame: 'Jogar uma partida', difficulty: 'Dificuldade', perSeat: 'Escolher o nível de cada um',
    partner: 'O teu parceiro', right: 'Adversário da direita', left: 'Adversário da esquerda', length: 'Duração', oneChica: 'Uma chica', twoChicas: 'Duas ganhas', sit: 'Sentar-se à mesa',
    quick: 'Rápida', formatHints: {
      rapida: '4 mãos, cada jogador dá cartas uma vez. Ganha a dupla com mais chinos. Vale metade no ranking.',
      chica: 'Ganha a primeira dupla a chegar a 30 chinos.', dos: 'Ganha a primeira dupla a levar duas chicas.',
    },
    never: 'Nunca jogaste?', neverHint: 'Começa pela primeira lição', realCards: 'Jogam com cartas a sério?', realCardsHint: 'Aponta aqui os pontos da partida',
    leaveTitle: 'Desistir da partida?', leaveBody: 'Vai contar como derrota no ranking.', stay: 'Continuar a jogar',
  },
  learn: {
    lead: 'Oito lições de um par de minutos. No fim já te podes sentar em qualquer mesa.',
    allDone: 'Completaste todas as lições. Os exercícios mudam de cada vez, por isso podes repeti-las para praticar.',
    missing: 'Essa lição não existe', missingBody: 'Volta à lista de lições.', learnt: 'Lição aprendida', ready: 'Já sabes jogar ao Zápiti',
    upNext: (title) => `A seguir: ${title}`, justSit: 'Só falta sentares-te à mesa.', nextLesson: 'Lição seguinte', playNow: 'Jogar uma partida', toLessons: 'Voltar às lições',
    exit: 'Sair da lição', progress: 'Progresso da lição', right: 'É isso!', wrong: 'Não é assim.', topTie: 'As mais altas empatam', signing: 'A Vitoria faz-te um sinal', again: 'Repetir o sinal',
  },
  exercises: {
    winner: 'Que carta ganha a ronda?', winnerTie: (a, b) => `${a} e ${b} têm a mesma força: empatam.`, winnerWhy: (a) => `${a} está acima das outras duas.`,
    order: 'Toca nas cartas da mais forte à mais fraca', orderWhy: (list) => `A ordem é ${list}.`,
    sena: 'O que te diz a tua parceira?', senaFlash: 'Vai ser um instante. O que te disse?', coins: 'Quantos chinos marcam as moedas?', coinsWhy: (n) => `Essa figura vale ${n}.`,
  },
  ranking: {
    place: (n) => `${n}º`, points: (n) => `${n} pontos`, record: (won, total) => `${won} ganhas em ${total}`, none: 'Ainda não jogaste nenhuma partida', toPass: (points, name) => `A ${points} de ultrapassar ${name}`,
    note: 'É uma classificação local com vizinhos fictícios. Ganhar a adversários mais difíceis dá mais pontos, e desistir conta como derrota.',
    recent: 'Últimas partidas', won: 'Ganha', lost: 'Perdida', playFirst: 'Jogar a primeira',
  },
  reference: {
    title: 'Regras e cartas', rules: 'Regras', cards: 'Cartas', senas: 'Sinais', arrayar: 'Moedas', sources: 'Fontes', association: 'Asociación Cultural del Zápiti de Sierra de Gata',
    arrayarHint: 'Quatro moedas para contar cada metade da chica: primeiro os 15 malos (maus) e depois os 15 buenos (bons). Chama-se arrayar.',
  },
  scorebook: {
    lead: 'Aponta os pontos de uma partida a sério e guarda-a ou partilha-a no fim.', first: 'Primeira dupla', second: 'Dupla adversária', matchIs: 'A partida é', one: 'A uma chica', two: 'A duas ganhas',
    event: 'Torneio (opcional)', eventExample: 'Festas de agosto', start: 'Começar a apontar', saved: 'Partidas guardadas', pair: 'Dupla', played: 'Jog.', won: 'Gan.', chicas: 'Chicas',
    live: 'Partida em curso', add: (points, name) => `Somar ${points} a ${name}`, finished: 'Chicas jogadas', undo: 'Desfazer', save: 'Guardar partida', end: 'Terminar', reference: 'Consulta',
    endTitle: 'Terminar a partida?', endBody: 'Ainda não há vencedor. Podes guardá-la como está ou apagá-la.', saveAsIs: 'Guardar sem acabar', deleteMatch: 'Apagar a partida',
    broken: 'Ligação incompleta', brokenBody: 'Não é possível ler esta partida. Pede que te enviem a ligação outra vez.', shareTitle: 'Partida de Zápiti', copied: 'Ligação copiada', shareFailed: 'Não foi possível partilhar. Copia o endereço do navegador.',
    unfinished: 'Partida por acabar', winner: (name) => `Ganha ${name}`, chicaNth: (n) => `${n}ª chica`, inPlay: 'Em jogo', share: 'Partilhar', remove: 'Apagar', keep: 'Guardar no meu registo',
  },
  settings: {
    title: 'Definições', language: 'Idioma', deviceLanguage: 'O do dispositivo', name: 'O teu nome', pace: 'Ritmo da mesa', calm: 'Calmo', normal: 'Normal', fast: 'Rápido',
    labels: 'Explicar os sinais que vês', tips: 'Botão de conselho', beginner: 'Com Aprendiz', always: 'Sempre', never: 'Nunca', cantos: 'Cantos na mesa', cantosComun: 'Comuns', cantosAcebo: 'De Acebo',
    house: 'Regras da casa', houseHint: 'Mudam de um sítio para outro. Aplicam-se às partidas novas.', alVer: 'Jogar al ver vale', chinos: (n) => `${n} ${n === 1 ? 'chino' : 'chinos'}`,
    allTied: 'Se as três rondas empatarem', manoWins: 'Ganha a mão', nobody: 'Ninguém soma',
  },
  table: {
    pause: 'Pausa e regras', stake: 'Vale', youCall: 'Cantas', hand: 'As tuas cartas', play: (c) => `Jogar ${c}`, paused: 'A mesa espera', resume: 'Continuar a jogar', exit: 'Guardar e sair',
    yourPartner: (name) => `${name}, o teu par`, looksTable: 'Olha para a mesa', looksYou: 'Olha para ti', looksAt: (name) => `Olha para ${name}`,
    stopLooking: (name) => `Deixar de olhar para ${name}`, look: (name) => `Olhar para ${name}`, mano: 'mão', cards: (n) => `${n} cartas`, sena: 'Sinal!',
    rounds: 'Rondas', toPlay: 'Por jogar', ours: 'Nossa', theirs: 'Deles', signing: (g) => `Fazes o sinal: ${g.toLowerCase()}`, alVer: 'Estão al ver. Jogam?',
    decides: (name) => `${name} decide`, calls: (name, bet) => `${name} canta ${bet.toLowerCase()}`, thinking: 'Estão a pensar',
    roundTied: 'Ronda empatada', roundUs: 'Ronda para nós', roundThem: 'Ronda para eles', senaTime: 'Hora dos sinais. Para quem olhas?', youOpen: 'Abres tu, sem pressa', yourTurn: 'É a tua vez', turnOf: (name) => `Joga ${name}`,
    alVerPlay: 'Jogar', alVerFold: (n) => `Ir para casa (−${n})`, askSena: 'Pedir sinal', askSenaHint: (name) => `Olhas para ${name}`,
    venHint: 'Joga baixo, ganho-a eu', voyHint: 'Deixo-te a ronda', mataHint: 'Joga a tua melhor carta', quiero: 'Quero', noQuiero: 'Não quero', quieres: 'Queres?', senaButton: 'Sinal', talk: 'Falar', tip: 'Pedir conselho',
    byCards: 'Com as cartas', theyDeclined: 'Não quiseram', weDeclined: 'Vocês não quiseram', theyFolded: 'Foram para casa', weFolded: 'Vocês foram para casa', threeTies: 'Três empates: ninguém soma',
    matchWon: 'Partida ganha!', matchLost: 'Partida perdida', delta: (d) => `${d} pontos no ranking`, home: 'Voltar ao início', seeRanking: 'Ver ranking',
    tieBreak: 'Desempate', dealOf: (n, total) => `Mão ${n} de ${total}`,
    noHand: 'Mão nula', chicaUs: 'Chica para nós!', chicaThem: 'Chica para eles', pointsUs: (n) => `${n} para nós`, pointsThem: (n) => `${n} para eles`, deal: 'Dar cartas',
  },
}
