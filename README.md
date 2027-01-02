# Zápiti

App web para aprender y jugar al **Zápiti**, el juego de cartas tradicional de la Sierra de Gata (Cáceres). Nace para que cualquiera pueda jugarlo en cualquier sitio y para ayudar a conservarlo.

## Qué incluye la prueba de concepto

- **Aprender**: ocho lecciones interactivas con ejercicios que cambian cada vez.
- **Primera partida guiada**: siete manos preparadas en la mesa de verdad. Cada una añade una sola cosa y señala qué tocar.
- **Jugar**: partidas 2 contra 2 con bots de cuatro niveles (Aprendiz, Parroquiano, Maestro y Experto), a elegir para cada jugador de la mesa.
- **53 personajes, cada uno con su manera de jugar**: prudentes, equilibrados, lanzados, faroleros y cazadores de señas, cada uno con un gesto y una frase que le delatan, algunas en A Fala. En las ligas bajas se les nota; en las altas, casi nunca. En Bronce te enfrentas a los más fáciles y los complicados van apareciendo al subir de liga.
- **Señas con riesgo**: solo ves las de la persona a la que miras. Si cazas la de un rival, puedes contársela a tu compañero. La tuya dura lo que la mantienes: tu compañero tiene que verla, y te lo confirma, pero los rivales también pueden cazarla.
- **Conversación en la mesa**: frases, gestos y convites (aceitunas, queso, castañas…) que no cambian el juego. Cada personaje contesta según su carácter y algunos se ganan jugando.
- **Reto diario**: tres manos preparadas, las mismas para todo el mundo, con estrellas, racha y tapetes de premio. El día cuenta si consigues al menos una mano; puedes repetirlas, pero vale la primera puntuación.
- **Logros**: una ficha por rival que se completa al jugar contra él (estilo, gesto y qué significa) y jugadas con niveles.
- **Compañeros con ojo**: cada uno comenta las señas que cree haber visto a los rivales. Los de más experiencia ven más, se equivocan menos y lo dicen más seguros.
- **Momento clave**: al acabar cada mano se cuenta qué la decidió, tu compañero explica su jugada y puedes repetir la tuya.
- **Historial** de partidas para repasarlas paso a paso: qué se jugó, qué señas viste, qué decisiones eran mejorables y la opción de volver a intentarlas.
- **Ranking** local por ligas, de Bronce III a Jálama, con racha de victorias.
- **Anotador** para partidas físicas, con torneos y enlace para compartir el resultado.
- **Consulta** de reglas, jerarquía de cartas, señas y arrayado con monedas.
- **Idiomas**: español, inglés, portugués y francés, y en parte las tres hablas de A Fala: mañegu, valverdeiru y lagarteiru ([fuentes y frases por revisar](docs/A-FALA.md)). Se toma el del dispositivo y se cambia en Ajustes.

Se instala en el móvil desde el navegador y funciona sin conexión. Los datos se guardan en el dispositivo.

## Desarrollo

Requiere Node 22 o posterior.

```bash
npm install
npm run dev      # servidor de desarrollo
npm test         # reglas, bots, mesa, lecciones y anotador
npm run lint
npm run build    # compila en dist/
npm run e2e      # recorre la app compilada con Chrome (o una parte: npm run e2e -- repaso)
```

Cada cambio en `main` pasa las comprobaciones y se publica en GitHub Pages. La primera vez hay que elegir **Settings › Pages › Source: GitHub Actions**.

## Documentación

- [Reglas y fuentes](docs/REGLAS.md), con los puntos en los que las fuentes no coinciden.
- [Arquitectura](docs/ARQUITECTURA.md), con el camino hacia el juego online, los personajes y las tiendas de apps.
