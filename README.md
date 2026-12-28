# Juegos de la familia

Juegos de fiesta para todas las edades, con palabras y temas de Guatemala. Toca uno para jugar:

| Juego | De qué se trata | Aparatos |
|---|---|---|
| [**La papa caliente**](https://juzupan.github.io/Juegos-familia/papa-caliente/) | Digan algo del tema y pasen la papa antes de que explote. A quien le toque, cumple un reto. | 1, en el centro de la mesa |
| [**Mímica contra reloj**](https://juzupan.github.io/Juegos-familia/mimica/) | Actúa la palabra sin hablar y que tu equipo la adivine a tiempo. | 1 |
| [**La familia dijo**](https://juzupan.github.io/Juegos-familia/familia-dijo/) | Dos equipos adivinan las respuestas más populares del tablero. | 2: pantalla y presentador |
| [**Gran trivia familiar**](https://juzupan.github.io/Juegos-familia/trivia/) | Tablero de preguntas de cultura general por equipos, con 10 temas, de 1 a 4 rondas que van creciendo y una final con apuestas. | 2: pantalla y presentador, o 1 |
| [**La gran ruleta**](https://juzupan.github.io/Juegos-familia/ruleta/) | Giren la ruleta con el dedo, pidan letras y descubran la frase. 6 rondas, cada una con su propia regla de puntos: todo suma, la clásica, relámpago, robo, retos y la gran final. | 2: pantalla y presentador, o 1 |
| [**¿Quién se llevó el tesoro?**](https://juzupan.github.io/Juegos-familia/tesoro/) | Juego de detectives: descubran quién fue, dónde lo escondió y qué usó. Tres escenarios que van rotando (casona, barco y museo), con modo fácil y modo detective. | 3 o más: la mesa y un celular por equipo (2 a 6) |
| [**Botón ruidoso**](https://juzupan.github.io/Juegos-familia/boton/) | Un botón que suena, y un vs para saber quién presionó primero. | 1 o 2 |

## Instalar La papa caliente como app

1. Abre [La papa caliente](https://juzupan.github.io/Juegos-familia/papa-caliente/) en Safari, en el iPhone o el iPad.
2. Toca **Compartir** y luego **Agregar a inicio**.

Se abre a pantalla completa y funciona sin internet después de la primera vez. Por ahora es el único juego que se instala así.

## Jugar con varios aparatos

*La familia dijo*, la *Gran trivia familiar*, *La gran ruleta*, *¿Quién se llevó el tesoro?* y el vs en 2 celulares del *Botón ruidoso* piden un código: una palabra con 3 números o más, igual en todos los aparatos. El botón **Inventar uno** les da uno difícil de adivinar. Todos necesitan internet.

Quien sepa el código puede entrar a la partida, así que no lo publiquen y cámbienlo en cada fiesta.

## Cómo se decide el giro en La gran ruleta

Cada giro mezcla con SHA-256 el generador criptográfico del aparato y todo el recorrido del dedo: posición, tiempo y presión de cada punto. Con eso sale una de 24 casillas, todas con la misma probabilidad. La fuerza y la dirección del dedo también deciden cuánto dura el giro y hacia dónde va. El código está en [`ruleta/azar.js`](ruleta/azar.js).
