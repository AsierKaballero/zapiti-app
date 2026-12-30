import type { Rank, Suit } from '../../engine'
import { es, type Messages } from './es'

const RANKS: Record<Rank, string> = { 1: 'as', 2: 'deux', 3: 'trois', 4: 'quatre', 5: 'cinq', 6: 'six', 7: 'sept', 10: 'valet', 11: 'cavalier', 12: 'roi' }
const SUITS: Record<Suit, string> = { oros: 'deniers', copas: 'coupes', espadas: 'épées', bastos: 'bâtons' }
const card = (rank: Rank, suit: Suit) => `${RANKS[rank]} ${suit === 'espadas' ? 'd’' : 'de '}${SUITS[suit]}`
const nth = (n: number) => (n === 1 ? '1re' : `${n}e`)

export const fr: Messages = {
  nav: { label: 'Sections', play: 'Jouer', learn: 'Apprendre', ranking: 'Classement', scorebook: 'Score', rules: 'Règles' },
  common: {
    back: 'Retour', close: 'Fermer', next: 'Continuer', you: 'Toi', us: 'Nous', them: 'Eux', tie: 'Égalité', alVer: 'Al ver', nth,
    chicas: (n) => `${n} ${n > 1 ? 'chicas' : 'chica'}`, malos: (n) => `${n} malos`, buenos: (n) => `${n} buenos`,
  },
  card,
  cardWithArticle: (rank, suit) => `${rank === 1 ? 'l’' : 'le '}${card(rank, suit)}`,
  hierarchy: {
    14: { name: 'Le 4 de bâtons', note: 'La carte la plus forte du jeu' }, 13: { name: 'Le 7 de coupes', note: 'La deuxième mata' },
    12: { name: 'Le 7 de deniers', note: 'La troisième mata' }, 11: { name: 'L’as d’épées', note: 'Surnommé « as de pichi »' },
    10: { name: 'Les trois', note: '' }, 9: { name: 'Les deux', note: '' }, 8: { name: 'Les autres as', note: 'Deniers, coupes et bâtons' },
    7: { name: 'Les rois', note: '' }, 6: { name: 'Les cavaliers', note: '' }, 5: { name: 'Les valets', note: '' },
    4: { name: 'Les faux sept', note: 'Épées et bâtons' }, 3: { name: 'Les six', note: '' }, 2: { name: 'Les cinq', note: '' }, 1: { name: 'Les faux quatre', note: 'Deniers, coupes et épées' },
  },
  hierarchyTie: 'À égalité entre eux',
  senas: { cuatro: '4 de bâtons', copas: '7 de coupes', oros: '7 de deniers', pichi: 'As d’épées', tres: 'Un trois', dos: 'Un deux', as: 'Un autre as', nada: 'Rien de bon' },
  gestures: {
    cejas: 'Lever les sourcils', guino: 'Faire un clin d’œil', lengua: 'Tirer la langue', beso: 'Envoyer un baiser',
    pulgar: 'Montrer le pouce', indice: 'Montrer l’index', menique: 'Montrer l’auriculaire', ojos: 'Fermer les yeux',
  },
  bets: ['Donne', 'Truco', 'Six', 'Neuf', 'Douze', 'Quinze', 'Ahorrisi'],
  betCalls: es.betCalls,
  skills: {
    aprendiz: { name: 'Apprenti', description: 'Signes lents, en début de donne' },
    parroquiano: { name: 'Habitué', description: 'Plus attentif, il bluffe parfois' },
    maestro: { name: 'Maître', description: 'Signes rapides à chaque manche' },
    experto: { name: 'Expert', description: 'Se cache si tu le regardes, et trompe' },
  },
  speech: { 'ven-a-mi': 'Laisse-moi faire !', 'voy-a-ti': 'À toi', mata: 'Joue fort !', quieres: 'Tu suis ?', quiero: 'Je suis !', 'no-quiero': 'Je passe', jugamos: 'On joue !', 'a-casa': 'On rentre à la maison' },
  advice: {
    quiero: 'Moi, je suivrais.', 'no-quiero': 'Moi, je passerais.', subir: 'Moi, je relancerais.', play: (c) => `Moi, je jouerais ${c}.`,
    chance: (n) => `Sans compter les signes, vous gagnez cette donne environ ${n} fois sur 10.`,
  },
  home: {
    game: 'Zápiti',
    tagline: 'Le jeu de cartes de la Sierra de Gata', waiting: 'On t’attend à table', standing: (us, them, level) => `Score : ${us} à ${them}, niveau ${level}.`,
    resume: 'Reprendre la partie', leave: 'Abandonner', newGame: 'Faire une partie', difficulty: 'Difficulté', perSeat: 'Choisir le niveau de chacun',
    partner: 'Ton partenaire', right: 'Adversaire de droite', left: 'Adversaire de gauche', length: 'Durée', oneChica: 'Une chica', twoChicas: 'Deux gagnées', sit: 'S’asseoir à table',
    quick: 'Rapide', formatHints: {
      rapida: '4 donnes, une par joueur. L’équipe qui a le plus de chinos gagne. Compte pour moitié au classement.',
      chica: 'La première équipe à 30 chinos gagne.', dos: 'La première équipe qui remporte deux chicas gagne.',
    },
    never: 'Tu n’as jamais joué ?', neverHint: 'Commence par la première leçon', realCards: 'Vous jouez avec de vraies cartes ?', realCardsHint: 'Note ici le score de la partie',
    leaveTitle: 'Abandonner la partie ?', leaveBody: 'Elle comptera comme une défaite au classement.', stay: 'Continuer à jouer',
  },
  learn: {
    lead: 'Huit leçons de deux minutes environ. À la fin, tu pourras t’asseoir à n’importe quelle table.',
    allDone: 'Tu as terminé toutes les leçons. Les exercices changent à chaque fois : tu peux les refaire pour t’entraîner.',
    missing: 'Cette leçon n’existe pas', missingBody: 'Reviens à la liste des leçons.', learnt: 'Leçon apprise', ready: 'Tu sais jouer au Zápiti',
    upNext: (title) => `À suivre : ${title}`, justSit: 'Il ne reste plus qu’à s’asseoir à table.', nextLesson: 'Leçon suivante', playNow: 'Faire une partie', toLessons: 'Retour aux leçons',
    exit: 'Quitter la leçon', progress: 'Progression de la leçon', right: 'C’est ça !', wrong: 'Pas tout à fait.', topTie: 'Les plus fortes sont à égalité', signing: 'Vitoria te fait un signe', again: 'Revoir le signe',
  },
  exercises: {
    winner: 'Quelle carte gagne la manche ?', winnerTie: (a, b) => `${a} et ${b} ont la même force : égalité.`, winnerWhy: (a) => `${a} bat les deux autres.`,
    order: 'Touche les cartes de la plus forte à la plus faible', orderWhy: (list) => `L’ordre est ${list}.`,
    sena: 'Que te dit ta partenaire ?', senaFlash: 'Ce sera très bref. Que t’a-t-elle dit ?', coins: 'Combien de chinos indiquent les pièces ?', coinsWhy: (n) => `Cette figure vaut ${n}.`,
  },
  ranking: {
    place: (n) => (n === 1 ? '1er' : `${n}e`), points: (n) => `${n} points`, record: (won, total) => `${won} gagnées sur ${total}`, none: 'Tu n’as encore joué aucune partie', toPass: (points, name) => `À ${points} de dépasser ${name}`,
    note: 'C’est un classement local avec des voisins fictifs. Battre des adversaires plus forts rapporte plus de points, et abandonner compte comme une défaite.',
    recent: 'Dernières parties', won: 'Gagnée', lost: 'Perdue', playFirst: 'Jouer la première',
  },
  reference: {
    title: 'Règles et cartes', rules: 'Règles', cards: 'Cartes', senas: 'Signes', arrayar: 'Pièces', sources: 'Sources', association: 'Asociación Cultural del Zápiti de Sierra de Gata',
    arrayarHint: 'Quatre pièces pour compter chaque moitié de la chica : d’abord les 15 malos (mauvais), puis les 15 buenos (bons). Cela s’appelle arrayar.',
  },
  scorebook: {
    lead: 'Note le score d’une vraie partie, puis enregistre-la ou partage-la.', first: 'Première équipe', second: 'Équipe adverse', matchIs: 'La partie se joue', one: 'En une chica', two: 'En deux gagnées',
    event: 'Tournoi (facultatif)', eventExample: 'Fêtes d’août', start: 'Commencer à noter', saved: 'Parties enregistrées', pair: 'Équipe', played: 'J.', won: 'G.', chicas: 'Chicas',
    live: 'Partie en cours', add: (points, name) => `Ajouter ${points} à ${name}`, finished: 'Chicas jouées', undo: 'Annuler', save: 'Enregistrer', end: 'Terminer', reference: 'Aide-mémoire',
    endTitle: 'Terminer la partie ?', endBody: 'Il n’y a pas encore de vainqueur. Tu peux l’enregistrer telle quelle ou la supprimer.', saveAsIs: 'Enregistrer sans finir', deleteMatch: 'Supprimer la partie',
    broken: 'Lien incomplet', brokenBody: 'Impossible de lire cette partie. Demande qu’on te renvoie le lien.', shareTitle: 'Partie de Zápiti', copied: 'Lien copié', shareFailed: 'Le partage a échoué. Copie l’adresse du navigateur.',
    unfinished: 'Partie inachevée', winner: (name) => `Victoire : ${name}`, chicaNth: (n) => `${nth(n)} chica`, inPlay: 'En jeu', share: 'Partager', remove: 'Supprimer', keep: 'Garder dans mes parties',
  },
  settings: {
    title: 'Réglages', language: 'Langue', deviceLanguage: 'Celle de l’appareil', name: 'Ton nom', pace: 'Rythme de la table', calm: 'Tranquille', normal: 'Normal', fast: 'Rapide',
    labels: 'Expliquer les signes que tu vois', tips: 'Bouton de conseil', beginner: 'Avec Apprenti', always: 'Toujours', never: 'Jamais', cantos: 'Annonces à table', cantosComun: 'Courantes', cantosAcebo: 'D’Acebo',
    house: 'Règles maison', houseHint: 'Elles changent d’un village à l’autre. Elles s’appliquent aux nouvelles parties.', alVer: 'Jouer al ver vaut', chinos: (n) => `${n} ${n > 1 ? 'chinos' : 'chino'}`,
    allTied: 'Si les trois manches sont nulles', manoWins: 'Le premier gagne', nobody: 'Personne ne marque',
  },
  table: {
    pause: 'Pause et règles', stake: 'Vaut', youCall: 'Tu annonces', hand: 'Tes cartes', play: (c) => `Jouer ${c}`, paused: 'La table attend', resume: 'Continuer à jouer', exit: 'Enregistrer et quitter',
    yourPartner: (name) => `${name}, ton partenaire`, looksTable: 'Regarde la table', looksYou: 'Te regarde', looksAt: (name) => `Regarde ${name}`,
    stopLooking: (name) => `Ne plus regarder ${name}`, look: (name) => `Regarder ${name}`, mano: '1er', cards: (n) => `${n} cartes`, sena: 'Un signe !',
    rounds: 'Manches', toPlay: 'À jouer', ours: 'Pour nous', theirs: 'Pour eux', signing: (g) => `Ton signe : ${g.toLowerCase()}`, alVer: 'Vous êtes al ver. Vous jouez ?',
    decides: (name) => `${name} décide`, calls: (name, bet) => `${name} annonce ${bet.toLowerCase()}`, thinking: 'Ils réfléchissent',
    roundTied: 'Manche nulle', roundUs: 'Manche pour nous', roundThem: 'Manche pour eux', senaTime: 'C’est l’heure des signes. Qui regardes-tu ?', youOpen: 'À toi d’ouvrir, tranquille', yourTurn: 'À toi', turnOf: (name) => `À ${name} de jouer`,
    alVerPlay: 'Jouer', alVerFold: (n) => `Rentrer (−${n})`, askSena: 'Demander un signe', askSenaHint: (name) => `Tu regardes ${name}`,
    venHint: 'Joue bas, je la gagne', voyHint: 'Je te laisse la manche', mataHint: 'Joue ta meilleure carte', quiero: 'Je suis', noQuiero: 'Je passe', quieres: 'Tu suis ?', senaButton: 'Signe', talk: 'Parler', tip: 'Demander conseil',
    byCards: 'Avec les cartes', theyDeclined: 'Ils ont passé', weDeclined: 'Vous avez passé', theyFolded: 'Ils sont rentrés', weFolded: 'Vous êtes rentrés', threeTies: 'Trois égalités : personne ne marque',
    matchWon: 'Partie gagnée !', matchLost: 'Partie perdue', delta: (d) => `${d} points au classement`, home: 'Retour à l’accueil', seeRanking: 'Classement',
    tieBreak: 'Départage', dealOf: (n, total) => `Donne ${n} sur ${total}`,
    noHand: 'Donne nulle', chicaUs: 'Chica pour nous !', chicaThem: 'Chica pour eux', pointsUs: (n) => `${n} pour nous`, pointsThem: (n) => `${n} pour eux`, deal: 'Distribuer',
  },
}
