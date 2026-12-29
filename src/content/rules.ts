import type { Visual } from '../learn/types'

export interface RuleSection { id: string; title: string; body: readonly string[]; visual?: Visual; note?: string }

export const RULES: readonly RuleSection[] = [
  { id: 'objetivo', title: 'Objetivo y jugadores', body: ['Cuatro jugadores en dos parejas, con el compañero enfrente. También se juega de dos o de seis.', 'Gana una **chica** la primera pareja que llega a **30 chinos**. La partida es a una chica o a dos ganadas.', 'Los 15 primeros chinos son **malos** y los 15 siguientes, **buenos**.'] },
  { id: 'reparto', title: 'Reparto y turno', body: ['Baraja española de 40 cartas, sin ochos ni nueves. Tres cartas a cada uno.', 'Se juega en sentido antihorario. El jugador a la derecha de quien reparte es **mano** y abre. Tras cada mano, el reparto pasa al siguiente.'] },
  { id: 'rondas', title: 'Rondas y mano', body: ['En cada ronda cada jugador pone una carta. Gana la más alta y su jugador abre la siguiente.', 'La pareja que gana dos rondas se lleva la mano.', 'Si alguna ronda empata, gana quien ganó la primera. Si la primera empata, decide la siguiente ronda ganada; la abre el último que empató.'], note: 'Si empatan las tres rondas, aquí gana la pareja que es mano. Puedes cambiarlo en Ajustes.' },
  { id: 'apuestas', title: 'Truco y subidas', body: ['Una mano vale 1 chino. En su turno, antes de tirar, un jugador puede cantar.', 'La pareja rival responde **quiero**, **no quiero** o **sube**. Si no quiere, quien cantó suma el valor anterior.', 'Una pareja no puede subir dos veces seguidas. También puedes preguntar a tu compañero: **¿Quieres?**'], visual: { kind: 'ladder' } },
  { id: 'al-ver', title: 'Al ver: 29 chinos', body: ['La pareja con 29 no puede cantar ni subir. Al recibir las cartas decide si juega o **se va a casa** y cede 2 chinos.', 'Con 29–28 nadie se va ni apuesta: la mano es obligatoria y decide la chica.'], note: 'La Asociación Cultural del Zápiti fija la mano al ver en 2 chinos; Wikipedia dice 1. Puedes elegirlo en Ajustes.' },
  { id: 'nombres', title: 'Nombres y cantos', body: ['También se le llama **Zápite** en Villamiel y **Zapete** en El Rebollar, ya en Salamanca.', 'En Acebo se canta trucu, valin seis, nuevi, doci, quinci y **ajorrisi**. Puedes oírlo así en la mesa desde Ajustes.'] },
  { id: 'hablar', title: 'Hablar en la mesa', body: ['Lo que se dice en voz alta lo oyen todos.', '**Ven a mí**: juega bajo, que la gano yo. **Voy a ti**: te dejo la ronda. **Mata**: tira tu carta más fuerte.'] },
]
