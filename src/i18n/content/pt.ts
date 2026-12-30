import type { ContentText } from './types'

export const pt: ContentText = {
  lessons: {
    'que-es': {
      title: 'Um jogo da Serra', summary: 'De onde vem e ao que se joga',
      items: [
        { title: 'Bem-vindo à mesa', body: ['O Zápiti joga-se na **Serra de Gata**, no noroeste de Cáceres, em Espanha: Acebo, Hoyos, Perales del Puerto, Cilleros, Moraleja…', 'É primo do truco, mas com cartas, sinais e expressões próprias. Passou de avós para netos de viva voz.'] },
        { title: 'Dois contra dois', body: ['Joga-se em **duplas**, com o teu parceiro sentado à frente. Usa-se o baralho espanhol de 40 cartas e dão-se **três a cada um**.', 'A vez passa para a direita. Quem está à direita de quem dá as cartas é **mão** e abre o jogo.'] },
        { question: 'Onde se senta o teu parceiro?', options: ['Ao meu lado', 'À minha frente', 'Onde quiser'], why: 'As duplas sentam-se alternadas, por isso tem-lo sempre à frente. Vai dar jeito para lhe ver os sinais.' },
        { title: 'Ganha-se com chinos', body: ['Os pontos chamam-se **chinos**. A primeira dupla a chegar a **30** ganha uma **chica**.', 'A partida joga-se a uma chica ou a ver quem ganha primeiro duas.'] },
        { question: 'Quantos chinos fazem uma chica?', options: ['15', '30', '40'], why: 'São 30: os 15 primeiros chamam-se malos (maus) e os 15 seguintes, buenos (bons).' },
      ],
    },
    matas: {
      title: 'As quatro matas', summary: 'As cartas que ganham a todas',
      items: [
        { title: 'O número engana', body: ['No Zápiti as cartas não valem pelo número. Há quatro que ganham a todas as outras: as **matas**.'] },
        { title: 'Por esta ordem', body: ['Primeiro o **4 de paus**, depois o **7 de copas**, o **7 de ouros** e o **ás de espadas**, a que chamam «pichi».', 'São únicas: uma mata nunca empata.'] },
        { question: 'Ordena as matas, da mais forte à mais fraca', why: '4 de paus, 7 de copas, 7 de ouros e ás de espadas.' },
        { question: 'Qual ganha?', why: 'Só o 4 de paus é a rainha do baralho. Os outros quatros são o mais fraco que há.' },
        { question: 'E agora?', why: 'O 7 de ouros é mata. O de espadas é um «sete falso».' },
      ],
    },
    orden: {
      title: 'A ordem completa', summary: 'Três, dois, ases… e os quatros falsos',
      items: [
        { title: 'Abaixo das matas', body: ['Seguem-se os **três**, os **dois** e os **outros ases**. Depois reis, cavalos e sotas. Fecham os setes falsos, seis, cincos e quatros falsos.'] },
        { title: 'As iguais empatam', body: ['Tirando as matas, o naipe não conta: dois três **empatam**, e dois reis também.'] },
        null, null,
      ],
    },
    mano: {
      title: 'Ganhar a mão', summary: 'Três rondas e a regra da primeira',
      items: [
        { title: 'Em três rondas', body: ['Em cada **ronda** cada jogador põe uma carta. A mais alta ganha a ronda para a sua dupla, e esse jogador abre a seguinte.', 'A dupla que ganha **duas rondas** leva a mão.'] },
        { title: 'A primeira vale mais', body: ['Se houver um empate, decide **quem ganhou a primeira ronda**. Por isso vale a pena lutar por ela.', 'Se a primeira empatar, ganha quem levar a segunda. E abre-a o último que empatou.'] },
        { question: 'Ganharam a primeira e a segunda empata. O que acontece?', options: ['Ganhamos a mão', 'Joga-se a terceira', 'Empate, ninguém soma'], why: 'Com um empate manda a primeira ronda, e era vossa.' },
        { question: 'A primeira empatou e eles ganham a segunda. E agora?', options: ['Joga-se a terceira', 'Ganham eles', 'Ganhamos nós'], why: 'Depois de um empate, a ronda ganha a seguir decide a mão.' },
        { question: 'Uma ronda para cada dupla e a terceira empata. Quem ganha?', options: ['Quem ganhou a segunda', 'Quem ganhou a primeira', 'Ninguém'], why: 'Outra vez a regra da primeira ronda.' },
      ],
    },
    truco: {
      title: 'Truco!', summary: 'Subir a aposta, aceitar ou desistir',
      items: [
        { title: 'Que valha mais', body: ['Uma mão vale **1 chino**. Na tua vez, antes de jogar a carta, podes cantar **Truco!** para que valha 3.', 'E pode-se continuar a subir até ao **ahorrisi**: 30 chinos, a chica inteira.'] },
        { title: 'Três respostas', body: ['**Quero** («¡Quiero!»): joga-se pelo que foi cantado.', '**Não quero** («No quiero»): acaba a mão e quem cantou leva o que ela valia antes.', '**Subir**: «¡Valen seis!» (valem seis). Uma dupla não pode subir duas vezes seguidas.'] },
        { question: 'Cantas truco e respondem «Não quero». Quanto somam?', options: ['Nada', '1 chino', '3 chinos'], why: 'Levam o que a mão valia antes do truco: 1.' },
        { question: 'Truco aceite. Eles cantam «¡Valen seis!» e tu não queres. Quanto somam eles?', options: ['1', '3', '6'], why: 'A mão já valia 3 com o truco aceite.' },
        { question: 'Não tens nada, mas cantas truco. Pode-se?', options: ['Sim, é bluff', 'Não, é preciso ter mata'], why: 'O bluff é meia partida. Se não quiserem, somas sem mostrar as cartas.' },
      ],
    },
    senas: {
      title: 'Os sinais', summary: 'Falar sem falar, e apanhar os adversários',
      items: [
        { title: 'Sobrancelhas e piscadelas', body: ['**Levantar as sobrancelhas**: 4 de paus. **Piscar um olho**: 7 de copas.', '**Deitar a língua de fora**: 7 de ouros. **Mandar um beijo**: ás de espadas.'] },
        { title: 'Com a mão', body: ['**Polegar**: um três. **Indicador**: um dois. **Mindinho**: outro ás.', 'E **fechar os olhos** é que não há nada.'] },
        null,
        { title: 'Não podes olhar para todos', body: ['Só vês os sinais da **pessoa para quem olhas**. Se olhas para a tua parceira, os adversários fazem sinais nas tuas costas.', 'Ao olhar para alguém vês também **para quem olha**. Faz o teu sinal quando os adversários estiverem a olhar para outro lado.'] },
        null,
        { question: 'Podes fazer um sinal falso?', options: ['Sim, para baralhar os adversários', 'Não, é batota'], why: 'É permitido, mas a tua parceira também pode acreditar.' },
      ],
    },
    arrayar: {
      title: 'Contar com moedas', summary: 'As contas com quatro moedas',
      items: [
        { title: 'Quatro moedinhas', body: ['As contas fazem-se com **quatro moedas**, o que se chama **arrayar**. Conforme se colocam, marcam de 1 a 14. O 15 é a mesa vazia.', 'Dizem que é daqui que vem a expressão espanhola «no tener ni cuatro perras» (não ter nem quatro moedas).'] },
        { title: 'O truque para ler', body: ['Soltas e em fila, de **1 a 4**. Um monte de duas vale **5** e um de três, **8**.', 'As moedas de trás somam uma cada uma. Uma só moeda à frente vale **10**.'] },
        null,
      ],
    },
    'al-ver': {
      title: 'Estar al ver', summary: 'Quando falta um só chino',
      items: [
        { title: 'Aos 29', body: ['Com **29 chinos** estás **al ver** («a ver»). Já não podes cantar truco nem subir.', 'Olhas para as tuas cartas e decides: **jogar**, ou **ir para casa** e ceder 2 chinos.'] },
        { question: 'Estão al ver com uma mão magnífica. Podes trucar?', options: ['Sim', 'Não'], why: 'Al ver não se aposta. Os adversários, sim, podem fazê-lo.' },
        { title: '29 a 28', body: ['Com o marcador assim apertado **ninguém se vai embora nem aposta**. A mão joga-se por 2 chinos, e quem a ganhar leva a chica.'] },
        { question: 'Vocês têm 28 e eles 29. O que vos falta?', options: ['Cantar truco', 'Ganhar esta mão'], why: 'Vale 2 chinos: se a ganharem, chegam a 30.' },
      ],
    },
  },
  rules: {
    objetivo: { title: 'Objetivo e jogadores', body: ['Quatro jogadores em duas duplas, com o parceiro à frente. Também se joga a dois ou a seis.', 'Ganha uma **chica** a primeira dupla a chegar a **30 chinos**. A partida é a uma chica ou a duas ganhas.', 'Os 15 primeiros chinos são **malos** (maus) e os 15 seguintes, **buenos** (bons).'] },
    reparto: { title: 'Dar cartas e vez', body: ['Baralho espanhol de 40 cartas, sem oitos nem noves. Três cartas a cada um.', 'Joga-se no sentido contrário ao dos ponteiros do relógio. O jogador à direita de quem dá é **mão** e abre. Depois de cada mão, dá as cartas o seguinte.'] },
    rondas: { title: 'Rondas e mão', body: ['Em cada ronda cada jogador põe uma carta. Ganha a mais alta e o seu jogador abre a seguinte.', 'A dupla que ganha duas rondas leva a mão.', 'Se alguma ronda empatar, ganha quem ganhou a primeira. Se a primeira empatar, decide a ronda ganha a seguir; abre-a o último que empatou.'], note: 'Se as três rondas empatarem, aqui ganha a dupla que é mão. Podes mudá-lo nas Definições.' },
    apuestas: { title: 'Truco e subidas', body: ['Uma mão vale 1 chino. Na sua vez, antes de jogar a carta, um jogador pode cantar.', 'A dupla adversária responde **quero**, **não quero** ou **sobe**. Se não quiser, quem cantou soma o valor anterior.', 'Uma dupla não pode subir duas vezes seguidas. Também podes perguntar ao teu parceiro: **Queres?**'] },
    'al-ver': { title: 'Al ver: 29 chinos', body: ['A dupla com 29 não pode cantar nem subir. Ao receber as cartas decide se joga ou **vai para casa** e cede 2 chinos.', 'Com 29–28 ninguém se vai embora nem aposta: a mão é obrigatória e decide a chica.'], note: 'A Asociación Cultural del Zápiti fixa a mão al ver em 2 chinos; a Wikipédia diz 1. Podes escolher nas Definições.' },
    nombres: { title: 'Nomes e cantos', body: ['Também se chama **Zápite** em Villamiel e **Zapete** em El Rebollar, já em Salamanca.', 'Em Acebo canta-se trucu, valin seis, nuevi, doci, quinci e **ajorrisi**. Podes usá-los na mesa a partir das Definições.'] },
    hablar: { title: 'Falar à mesa', body: ['O que se diz em voz alta ouvem-no todos.', '**Vem a mim**: joga baixo, que a ganho eu. **Vou a ti**: deixo-te a ronda. **Mata**: joga a tua carta mais forte.'] },
  },
}
