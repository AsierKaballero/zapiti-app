import type { ContentText } from './types'

export const fr: ContentText = {
  lessons: {
    'que-es': {
      title: 'Un jeu de la Sierra', summary: 'D’où il vient et comment il se joue',
      items: [
        { title: 'Bienvenue à table', body: ['Le Zápiti se joue dans la **Sierra de Gata**, au nord-ouest de Cáceres, en Espagne : Acebo, Hoyos, Perales del Puerto, Cilleros, Moraleja…', 'C’est un cousin du truco, avec ses propres cartes, signes et expressions. Il s’est transmis de vive voix, des grands-parents aux petits-enfants.'] },
        { title: 'Deux contre deux', body: ['On joue par **équipes de deux**, ton partenaire assis en face de toi. On utilise le jeu espagnol de 40 cartes et on en distribue **trois à chacun**.', 'Le tour passe à droite. Le joueur à droite du donneur est **premier** (« mano ») et ouvre le jeu.'] },
        { question: 'Où s’assoit ton partenaire ?', options: ['À côté de moi', 'En face de moi', 'Où il veut'], why: 'Les équipes sont assises en alternance : il est toujours devant toi. C’est pratique pour voir ses signes.' },
        { title: 'On joue des chinos', body: ['Les points s’appellent des **chinos**. La première équipe qui arrive à **30** gagne une **chica**.', 'La partie se joue en une chica, ou à la première équipe qui en gagne deux.'] },
        { question: 'Combien de chinos font une chica ?', options: ['15', '30', '40'], why: 'Il en faut 30 : les 15 premiers s’appellent malos (mauvais) et les 15 suivants, buenos (bons).' },
      ],
    },
    matas: {
      title: 'Les quatre matas', summary: 'Les cartes qui battent toutes les autres',
      items: [
        { title: 'Le numéro est trompeur', body: ['Au Zápiti, les cartes ne valent pas leur numéro. Quatre d’entre elles battent toutes les autres : les **matas**.'] },
        { title: 'Dans cet ordre', body: ['D’abord le **4 de bâtons**, puis le **7 de coupes**, le **7 de deniers** et l’**as d’épées**, surnommé « pichi ».', 'Elles sont uniques : une mata n’est jamais à égalité.'] },
        { question: 'Range les matas, de la plus forte à la moins forte', why: '4 de bâtons, 7 de coupes, 7 de deniers et as d’épées.' },
        { question: 'Laquelle gagne ?', why: 'Seul le 4 de bâtons est la reine du jeu. Les autres quatre sont les cartes les plus faibles.' },
        { question: 'Et maintenant ?', why: 'Le 7 de deniers est une mata. Celui d’épées est un « faux sept ».' },
      ],
    },
    orden: {
      title: 'L’ordre complet', summary: 'Trois, deux, as… et les faux quatre',
      items: [
        { title: 'Sous les matas', body: ['Viennent les **trois**, les **deux** et les **autres as**. Puis les rois, les cavaliers et les valets. Enfin les faux sept, les six, les cinq et les faux quatre.'] },
        { title: 'Les cartes égales', body: ['Sauf pour les matas, la couleur ne compte pas : deux trois sont **à égalité**, deux rois aussi.'] },
        null, null,
      ],
    },
    mano: {
      title: 'Gagner la donne', summary: 'Trois manches et la règle de la première',
      items: [
        { title: 'En trois manches', body: ['À chaque **manche**, chaque joueur pose une carte. La plus forte gagne la manche pour son équipe, et ce joueur ouvre la suivante.', 'L’équipe qui gagne **deux manches** remporte la donne.'] },
        { title: 'La première compte plus', body: ['En cas d’égalité, c’est **l’équipe qui a gagné la première manche** qui l’emporte. Mieux vaut donc se battre pour elle.', 'Si la première est nulle, celui qui remporte la deuxième gagne. Le dernier à avoir égalisé l’ouvre.'] },
        { question: 'Vous avez gagné la première et la deuxième est nulle. Que se passe-t-il ?', options: ['Nous gagnons la donne', 'On joue la troisième', 'Égalité, personne ne marque'], why: 'En cas d’égalité, la première manche décide, et elle était à vous.' },
        { question: 'La première est nulle et ils gagnent la deuxième. Et maintenant ?', options: ['On joue la troisième', 'Ils gagnent', 'Nous gagnons'], why: 'Après une égalité, la prochaine manche gagnée décide de la donne.' },
        { question: 'Une manche partout et la troisième est nulle. Qui gagne ?', options: ['Celui qui a gagné la deuxième', 'Celui qui a gagné la première', 'Personne'], why: 'Encore la règle de la première manche.' },
      ],
    },
    truco: {
      title: 'Truco !', summary: 'Relancer, suivre ou passer',
      items: [
        { title: 'Faire monter la mise', body: ['Une donne vaut **1 chino**. À ton tour, avant de jouer, tu peux annoncer **Truco !** pour qu’elle en vaille 3.', 'Et on peut encore relancer jusqu’à l’**ahorrisi** : 30 chinos, la chica entière.'] },
        { title: 'Trois réponses', body: ['**Je suis** (« ¡Quiero! ») : on joue pour la nouvelle mise.', '**Je passe** (« No quiero ») : la donne s’arrête et l’équipe qui a annoncé prend ce qu’elle valait avant.', '**Relancer** : « ¡Valen seis! » (elles en valent six). Une équipe ne peut pas relancer deux fois de suite.'] },
        { question: 'Tu annonces truco et ils répondent « Je passe ». Combien marquez-vous ?', options: ['Rien', '1 chino', '3 chinos'], why: 'Vous prenez ce que valait la donne avant le truco : 1.' },
        { question: 'Le truco est accepté. Ils annoncent « ¡Valen seis! » et tu passes. Combien marquent-ils ?', options: ['1', '3', '6'], why: 'La donne valait déjà 3 avec le truco accepté.' },
        { question: 'Tu n’as rien, mais tu annonces truco. C’est permis ?', options: ['Oui, c’est du bluff', 'Non, il faut une mata'], why: 'Le bluff, c’est la moitié du jeu. S’ils passent, tu marques sans montrer tes cartes.' },
      ],
    },
    senas: {
      title: 'Les signes', summary: 'Parler sans parler, et surprendre les adversaires',
      items: [
        { title: 'Sourcils et clins d’œil', body: ['**Lever les sourcils** : 4 de bâtons. **Faire un clin d’œil** : 7 de coupes.', '**Tirer la langue** : 7 de deniers. **Envoyer un baiser** : as d’épées.'] },
        { title: 'Avec la main', body: ['**Pouce** : un trois. **Index** : un deux. **Auriculaire** : un autre as.', 'Et **fermer les yeux** veut dire qu’on n’a rien.'] },
        null,
        { title: 'Tu ne peux pas regarder tout le monde', body: ['Tu ne vois que les signes de **la personne que tu regardes**. Si tu regardes ta partenaire, les adversaires se font des signes dans ton dos.', 'En regardant quelqu’un, tu vois aussi **qui il regarde**. Fais ton signe quand les adversaires regardent ailleurs.'] },
        null,
        { question: 'Peux-tu faire un faux signe ?', options: ['Oui, pour tromper les adversaires', 'Non, c’est de la triche'], why: 'C’est permis, mais ta partenaire peut y croire aussi.' },
      ],
    },
    arrayar: {
      title: 'Compter avec des pièces', summary: 'Le score avec quatre pièces',
      items: [
        { title: 'Quatre petites pièces', body: ['Le score se tient avec **quatre pièces** : cela s’appelle **arrayar**. Selon leur position, elles marquent de 1 à 14. Pour 15, la table est vide.', 'On dit que l’expression espagnole « no tener ni cuatro perras » (ne pas avoir quatre sous) vient de là.'] },
        { title: 'L’astuce pour lire', body: ['Seules et en ligne, elles comptent de **1 à 4**. Une pile de deux vaut **5** et une pile de trois, **8**.', 'Chaque pièce derrière ajoute un. Une seule pièce devant vaut **10**.'] },
        null,
      ],
    },
    'al-ver': {
      title: 'Être al ver', summary: 'Quand il ne manque qu’un chino',
      items: [
        { title: 'À 29', body: ['Avec **29 chinos**, tu es **al ver** (« pour voir »). Tu ne peux plus annoncer truco ni relancer.', 'Tu regardes tes cartes et tu décides : **jouer**, ou **rentrer à la maison** et céder 2 chinos.'] },
        { question: 'Vous êtes al ver avec un jeu magnifique. Peux-tu annoncer truco ?', options: ['Oui', 'Non'], why: 'Al ver, on ne mise pas. Les adversaires, eux, le peuvent.' },
        { title: '29 à 28', body: ['Avec un score aussi serré, **personne ne rentre ni ne mise**. La donne se joue pour 2 chinos, et celui qui la gagne remporte la chica.'] },
        { question: 'Vous avez 28 et eux 29. Que vous faut-il ?', options: ['Annoncer truco', 'Gagner cette donne'], why: 'Elle vaut 2 chinos : si vous la gagnez, vous arrivez à 30.' },
      ],
    },
  },
  rules: {
    objetivo: { title: 'But et joueurs', body: ['Quatre joueurs en deux équipes, les partenaires face à face. On joue aussi à deux ou à six.', 'La première équipe qui arrive à **30 chinos** gagne une **chica**. La partie se joue en une chica ou en deux gagnées.', 'Les 15 premiers chinos sont **malos** (mauvais) et les 15 suivants, **buenos** (bons).'] },
    reparto: { title: 'Distribution et tour', body: ['Jeu espagnol de 40 cartes, sans huit ni neuf. Trois cartes chacun.', 'On joue dans le sens inverse des aiguilles d’une montre. Le joueur à droite du donneur est **premier** et ouvre. Après chaque donne, on change de donneur.'] },
    rondas: { title: 'Manches et donne', body: ['À chaque manche, chaque joueur pose une carte. La plus forte gagne et son joueur ouvre la suivante.', 'L’équipe qui gagne deux manches remporte la donne.', 'Si une manche est nulle, l’équipe qui a gagné la première l’emporte. Si la première est nulle, la prochaine manche gagnée décide ; le dernier à avoir égalisé l’ouvre.'], note: 'Si les trois manches sont nulles, c’est ici l’équipe du premier joueur qui gagne. Tu peux le changer dans les Réglages.' },
    apuestas: { title: 'Truco et relances', body: ['Une donne vaut 1 chino. À son tour, avant de jouer, un joueur peut annoncer.', 'L’équipe adverse répond **je suis** (quiero), **je passe** (no quiero) ou **relance**. Si elle passe, l’équipe qui a annoncé marque la valeur précédente.', 'Une équipe ne peut pas relancer deux fois de suite. Tu peux aussi demander à ton partenaire : **Tu suis ?** (¿Quieres?)'] },
    'al-ver': { title: 'Al ver : 29 chinos', body: ['L’équipe à 29 ne peut ni annoncer ni relancer. En recevant ses cartes, elle décide de jouer ou de **rentrer à la maison** et de céder 2 chinos.', 'À 29–28, personne ne rentre ni ne mise : la donne est obligatoire et décide de la chica.'], note: 'L’Asociación Cultural del Zápiti fixe la donne al ver à 2 chinos ; Wikipédia dit 1. Tu peux choisir dans les Réglages.' },
    nombres: { title: 'Noms et annonces', body: ['On l’appelle aussi **Zápite** à Villamiel et **Zapete** à El Rebollar, déjà dans la province de Salamanque.', 'À Acebo, on annonce trucu, valin seis, nuevi, doci, quinci et **ajorrisi**. Tu peux les utiliser à table depuis les Réglages.'] },
    hablar: { title: 'Parler à table', body: ['Ce qui se dit à voix haute, tout le monde l’entend.', '**Laisse-moi faire** (ven a mí) : joue bas, je la gagne. **À toi** (voy a ti) : je te laisse la manche. **Joue fort** (mata) : joue ta carte la plus forte.'] },
  },
}
