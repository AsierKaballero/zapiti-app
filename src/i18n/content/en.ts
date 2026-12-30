import type { ContentText } from './types'

export const en: ContentText = {
  lessons: {
    'que-es': {
      title: 'A game from the hills', summary: 'Where it comes from and how it works',
      items: [
        { title: 'Welcome to the table', body: ['Zápiti is played in the **Sierra de Gata**, in the north-west of Cáceres, Spain: Acebo, Hoyos, Perales del Puerto, Cilleros, Moraleja…', 'It is a cousin of truco, but with its own cards, signals and expressions. It has been handed down by word of mouth from grandparents to grandchildren.'] },
        { title: 'Two against two', body: ['You play in **pairs**, with your partner sitting opposite. It uses the 40-card Spanish deck, and **three cards are dealt to each player**.', 'Play moves to the right. The player to the right of the dealer has the **lead** (the “mano”) and starts.'] },
        { question: 'Where does your partner sit?', options: ['Next to me', 'Opposite me', 'Anywhere'], why: 'The pairs alternate, so your partner is always in front of you. That helps you see their signals.' },
        { title: 'You play for chinos', body: ['Points are called **chinos**. The first pair to reach **30** wins a **chica**.', 'A match is a single chica, or the first pair to win two.'] },
        { question: 'How many chinos make a chica?', options: ['15', '30', '40'], why: 'It takes 30: the first 15 are called “malos” (bad) and the next 15 “buenos” (good).' },
      ],
    },
    matas: {
      title: 'The four matas', summary: 'The cards that beat all the others',
      items: [
        { title: 'Numbers can fool you', body: ['In Zápiti cards are not ranked by number. Four of them beat all the rest: the **matas**.'] },
        { title: 'In this order', body: ['First the **4 of clubs**, then the **7 of cups**, the **7 of coins** and the **ace of swords**, nicknamed “pichi”.', 'Each one is unique: a mata never ties.'] },
        { question: 'Order the matas from strongest to weakest', why: '4 of clubs, 7 of cups, 7 of coins and ace of swords.' },
        { question: 'Which one wins?', why: 'Only the 4 of clubs is queen of the deck. The other fours are the weakest cards.' },
        { question: 'And now?', why: 'The 7 of coins is a mata. The 7 of swords is a “false seven”.' },
      ],
    },
    orden: {
      title: 'The full order', summary: 'Threes, twos, aces… and the false fours',
      items: [
        { title: 'Below the matas', body: ['Next come the **threes**, the **twos** and the **other aces**. Then kings, knights and jacks. Last are the false sevens, sixes, fives and false fours.'] },
        { title: 'Equal cards tie', body: ['Except for the matas, suits don’t matter: two threes **tie**, and so do two kings.'] },
        null, null,
      ],
    },
    mano: {
      title: 'Winning the hand', summary: 'Three rounds and the first-round rule',
      items: [
        { title: 'Best of three rounds', body: ['In each **round** every player plays one card. The highest wins the round for their pair, and that player starts the next one.', 'The pair that wins **two rounds** takes the hand.'] },
        { title: 'The first one counts most', body: ['If a round ties, what matters is **who won the first round**. That is why it is worth fighting for.', 'If the first round ties, whoever wins the second takes the hand. The last player who tied starts it.'] },
        { question: 'You won the first round and the second is a tie. What happens?', options: ['We win the hand', 'We play the third', 'Tie, nobody scores'], why: 'With a tie the first round decides, and it was yours.' },
        { question: 'The first round tied and they win the second. What now?', options: ['We play the third', 'They win', 'We win'], why: 'After a tie, the next round won decides the hand.' },
        { question: 'One round each, and the third is a tie. Who wins?', options: ['Whoever won the second', 'Whoever won the first', 'Nobody'], why: 'The first-round rule again.' },
      ],
    },
    truco: {
      title: 'Truco!', summary: 'Raise, accept or drop out',
      items: [
        { title: 'Raising the stakes', body: ['A hand is worth **1 chino**. On your turn, before playing a card, you can call **Truco!** to make it worth 3.', 'And it can keep rising up to the **ahorrisi**: 30 chinos, the whole chica.'] },
        { title: 'Three answers', body: ['**I’m in** (“¡Quiero!”): you play for the new stake.', '**I’m out** (“No quiero”): the hand ends and the caller’s pair takes what it was worth before.', '**Raise**: “¡Valen seis!” (they’re worth six). A pair cannot raise twice in a row.'] },
        { question: 'You call truco and they say “I’m out”. How much do you score?', options: ['Nothing', '1 chino', '3 chinos'], why: 'You take what the hand was worth before the truco: 1.' },
        { question: 'Truco was accepted. They call “¡Valen seis!” and you decline. How much do they score?', options: ['1', '3', '6'], why: 'The hand was already worth 3 with the accepted truco.' },
        { question: 'You have nothing, but you call truco. Is that allowed?', options: ['Yes, it’s a bluff', 'No, you need a mata'], why: 'Bluffing is half the game. If they decline, you score without showing your cards.' },
      ],
    },
    senas: {
      title: 'The signals', summary: 'Talking without words, and catching your opponents',
      items: [
        { title: 'Eyebrows and winks', body: ['**Raise your eyebrows**: 4 of clubs. **Wink**: 7 of cups.', '**Stick out your tongue**: 7 of coins. **Blow a kiss**: ace of swords.'] },
        { title: 'With your hand', body: ['**Thumb**: a three. **Index finger**: a two. **Little finger**: another ace.', 'And **closing your eyes** means you have nothing.'] },
        null,
        { title: 'You can’t watch everyone', body: ['You only see the signals of **the person you are watching**. If you watch your partner, your opponents can signal behind your back.', 'When you watch someone you also see **who they are watching**. Signal when your opponents are looking elsewhere.'] },
        null,
        { question: 'Can you make a false signal?', options: ['Yes, to confuse opponents', 'No, that’s cheating'], why: 'It is allowed, but your partner may believe it too.' },
      ],
    },
    arrayar: {
      title: 'Counting with coins', summary: 'Keeping score with four coins',
      items: [
        { title: 'Four little coins', body: ['The score is kept with **four coins**, which is called **arrayar**. Their layout shows any number from 1 to 14. For 15 the table is empty.', 'They say this is where the Spanish saying “no tener ni cuatro perras” (not having even four coins) comes from.'] },
        { title: 'How to read it', body: ['Loose and in a row, they count from **1 to 4**. A stack of two is worth **5** and a stack of three, **8**.', 'Each coin behind adds one. A single coin in front is worth **10**.'] },
        null,
      ],
    },
    'al-ver': {
      title: 'Being al ver', summary: 'When you need just one more chino',
      items: [
        { title: 'At 29', body: ['With **29 chinos** you are **al ver** (“let’s see”). You can no longer call truco or raise.', 'You look at your cards and decide: **play**, or **go home** and give away 2 chinos.'] },
        { question: 'You are al ver with a magnificent hand. Can you call truco?', options: ['Yes', 'No'], why: 'You can’t raise when you are al ver. Your opponents can.' },
        { title: '29 to 28', body: ['When the score is this close **nobody can go home or raise**. The hand is worth 2 chinos, and whoever wins it takes the chica.'] },
        { question: 'You have 28 and they have 29. What do you need?', options: ['Call truco', 'Win this hand'], why: 'It is worth 2 chinos: win it and you reach 30.' },
      ],
    },
  },
  rules: {
    objetivo: { title: 'Aim and players', body: ['Four players in two pairs, with partners sitting opposite. It can also be played by two or six.', 'The first pair to reach **30 chinos** wins a **chica**. A match is one chica, or the first pair to win two.', 'The first 15 chinos are **malos** (bad) and the next 15, **buenos** (good).'] },
    reparto: { title: 'Dealing and turns', body: ['A 40-card Spanish deck, without eights or nines. Three cards each.', 'Play goes anticlockwise. The player to the dealer’s right has the **lead** and starts. After each hand, the deal passes to the next player.'] },
    rondas: { title: 'Rounds and hands', body: ['In each round every player plays one card. The highest wins, and its player starts the next round.', 'The pair that wins two rounds takes the hand.', 'If a round ties, the pair that won the first round wins. If the first one ties, the next round won decides; the last player who tied starts it.'], note: 'If all three rounds tie, here the pair with the lead wins. You can change this in Settings.' },
    apuestas: { title: 'Truco and raises', body: ['A hand is worth 1 chino. On their turn, before playing a card, a player can call a raise.', 'The other pair answers **I’m in** (quiero), **I’m out** (no quiero) or **raises**. If they decline, the caller’s pair scores the previous value.', 'A pair cannot raise twice in a row. You can also ask your partner: **You in?** (¿Quieres?)'] },
    'al-ver': { title: 'Al ver: 29 chinos', body: ['The pair with 29 cannot call or raise. After receiving their cards they decide whether to play or **go home** and give away 2 chinos.', 'At 29–28 nobody can go home or raise: the hand must be played and it decides the chica.'], note: 'The Asociación Cultural del Zápiti sets the al ver hand at 2 chinos; Wikipedia says 1. You can choose in Settings.' },
    nombres: { title: 'Names and calls', body: ['It is also called **Zápite** in Villamiel and **Zapete** in El Rebollar, over in Salamanca.', 'In Acebo the calls are trucu, valin seis, nuevi, doci, quinci and **ajorrisi**. You can use them at the table from Settings.'] },
    hablar: { title: 'Table talk', body: ['Everyone hears what is said out loud.', '**Leave it to me** (ven a mí): play low, I’ll win it. **It’s yours** (voy a ti): I leave you the round. **Go high** (mata): play your strongest card.'] },
  },
}
