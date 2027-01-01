# A Fala en la app

Las tres hablas del Val de Xálima (mañegu, valverdeiru y lagarteiru) cubren la mesa, las lecciones, las reglas y casi todas las pantallas. Solo se usan palabras documentadas; lo demás se queda en castellano.

## Fuentes

- Miroslav Valeš, [*Diccionariu de A Fala: lagarteiru, mañegu, valverdeñu*](https://archive.org/details/diccionariu-a-fala-2022), CIDLeS, 2021, y su segunda edición web de noviembre de 2022. Tiene los derechos reservados: se consulta y se cita, pero no se copia en la app.
- Asociación Cultural A Nosa Fala, *Ortografía de A Fala* (2017), en [mañegu](https://ulagartuverdi.wordpress.com/wp-content/uploads/2019/03/ortografia-de-a-fala_2017_man.pdf), [lagarteiru](https://ulagartuverdi.wordpress.com/wp-content/uploads/2019/03/ortografia-de-a-fala_2017_lag.pdf) y [valverdeñu](https://ulagartuverdi.wordpress.com/wp-content/uploads/2019/03/ortografia-de-a-fala_2017_val.pdf).

La página de cada palabra está en `src/i18n/fala/glossary.ts`. Una prueba falla si una frase usa una palabra que no está ahí para esa habla.

**Las palabras están documentadas; las frases las ha compuesto Claude con ellas y ningún hablante las ha revisado todavía.**

## Repaso del 30 de diciembre de 2026

Se cruzaron todos los textos de la app con las dos ediciones. La de 2022 añade «trucu», que da también como tipo de juego en lagarteiru y valverdeiru. Asier da por buenas las frases por ahora; se revisarán con hablantes más adelante.

## Sin fuente todavía

Se quedan en castellano:

- «As», «sota» y «bastus» para la baraja: el diccionario recoge «oiru», «copa», «espá/ispá», «rei» y «cabalu», pero «bastu» solo como adjetivo y los otros dos no. Se usan igual, marcados como `juego`.
- Los términos del juego: ahorrisi, chica, chinos, matas, arrayar, al ver, ser mano.
- «Partida» (se usa «xhugu / xogu / ixhogu»), «rival» (se usa «contrariu»), «torneo» (se usa «campeonatu»), «victoria» (se usa «gañá»), «aprendiz», «desempate», «bronce» y «diamante».
- Los textos largos que no son para jugar: historias de las familias, páginas y leyendas del cuaderno, recuerdos y lo que se cuenta de cada personaje.

El diccionario sí recoge el nombre del juego: **dápiti** en mañegu y **zápiti** en lagarteiru y valverdeiru.

## Frases para revisar

`npm run frases-fala -- frases.csv` saca todas las frases, con el castellano al lado y una columna para corregir. Sale de la propia app, así que siempre está al día.

Para añadir una frase se escribe en los tres archivos de `src/i18n/fala` y se apunta cada palabra nueva en `glossary.ts`; `npm test` dice cuáles faltan.
