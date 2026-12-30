# Reglas del Zápiti en la app

Fuentes: [Asociación Cultural del Zápiti de Sierra de Gata](https://zapiti.es/reglas-del-zapiti/) y [Wikipedia](https://es.wikipedia.org/wiki/Zapiti), consultadas el 29 de diciembre de 2026. Si se contradicen, manda la Asociación, salvo que se indique.

## Resumen

- 40 cartas, tres por jugador, dos parejas alternas.
- Orden: 4 de bastos, 7 de copas, 7 de oros, as de espadas, treses, doses, otros ases, reyes, caballos, sotas, sietes falsos, seises, cincos, cuatros falsos. Dentro de cada grupo empatan.
- Gana la mano la pareja que gana dos rondas. Si hay empates, manda la primera ronda ganada. Tras una ronda empatada abre el último que empató.
- Apuestas: 1, truco (3), 6, 9, 12, 15 y ahorrisi (30). «No quiero» paga el escalón anterior. Una pareja no sube dos veces seguidas.
- Chica a 30 chinos. Partida a una chica o a dos ganadas.
- Al ver (29): sin apostar; se juega o se ceden 2 chinos. A 29–28 la mano es obligatoria y sin apuestas.

## Partida rápida

Es un modo de la app, no una regla tradicional. Se juegan 4 repartos, uno por jugador, y gana la pareja con más chinos. Si hay empate se reparte otra mano hasta deshacerlo. Llegar a 30 gana al momento. El resto de reglas no cambia. Las duraciones están en `FORMATS` (`src/engine/rules.ts`).

## Dónde no coinciden las fuentes

| Punto | zapiti.es | Wikipedia | En la app |
| --- | --- | --- | --- |
| Valor de la mano al ver | 2 chinos | 1 chino | 2; se cambia en Ajustes |
| Sentido del juego | Antihorario | El turno, horario; el reparto, antihorario | Antihorario |
| Seña del as de espadas | El texto dice guiño; la foto muestra un beso | Beso | Beso |
| Nombre de la apuesta de 30 | Ahorrisi | Ajorrise | Ahorrisi; con los cantos de Acebo, ajorrisi |
| 29–28 | Obligatoria, 2 chinos, sin apuestas | No lo menciona | Como zapiti.es |

## Lo que ninguna aclara

| Punto | Decisión provisional |
| --- | --- |
| Empatan las tres rondas | Gana la pareja que es mano, como en el truco; se cambia en Ajustes |
| 29–29 | Igual que 29–28 |
| Irse a casa con el rival a 28 | No se permite: le daría la chica |
| Quién responde a una apuesta | Cualquiera de la pareja; en la app respondes tú o delegas con «¿Quieres?» |

Las variantes de reglas están en `src/engine/rules.ts`.

## Variantes por pueblo

Hay diferencias documentadas de nombre y de cantos, pero no de reglas ni de señas, así que la app no atribuye ninguna regla o seña a un pueblo. Detalle y fuentes en el [informe de variantes](https://claude.ai/artifact/B7A6iNBmJ59MYcasVs55GC).

Son tres piezas independientes: reglas (`RuleSet`), señas (`SenaSet`, que no admite gestos repetidos) y cantos (`src/content/cantos.ts`).
