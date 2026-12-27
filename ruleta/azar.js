// Azar de La gran ruleta.
// Cada giro mezcla con SHA-256: 32 bytes del generador criptográfico del aparato, todo el recorrido del dedo
// (posición, tiempo y presión de cada punto) y un pozo que arrastra los giros anteriores.
// Así el resultado depende de cómo se giró, pero nadie puede calcularlo ni apuntarle a una casilla.
{
const TOPE = 2 ** 32;
const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
const deHex = s => Uint8Array.from(s.match(/../g) || [], x => parseInt(x, 16));
const fresco = n => crypto.getRandomValues(new Uint8Array(n));
let pozo = fresco(32);

// Junta los pedazos (cada uno con su largo por delante) y devuelve 32 bytes.
async function mezcla(...partes) {
  const b = partes.map(p => p instanceof Uint8Array ? p : new Uint8Array(Float64Array.from(p).buffer));
  const todo = new Uint8Array(b.reduce((s, x) => s + x.length + 4, 0));
  let i = 0;
  for (const x of b) { new DataView(todo.buffer).setUint32(i, x.length); todo.set(x, i + 4); i += x.length + 4; }
  return new Uint8Array(await crypto.subtle.digest('SHA-256', todo));
}
// Resume el gesto en 64 letras hexadecimales. Los puntos son números: x, y, tiempo, presión…
const huella = async puntos => hex(await mezcla(fresco(32), puntos));

// Un entero parejo de 0 a n-1. Descarta los valores que harían salir unos más que otros.
const parejo = (u, n) => u < TOPE - TOPE % n ? u % n : -1;
const entero = n => { let r; do r = parejo(crypto.getRandomValues(new Uint32Array(1))[0], n); while (r < 0); return r; };

// Decide dónde cae la ruleta: casilla (0 a n-1) y punto dentro de la casilla (sin tocar la raya).
async function giro(gesto, n) {
  for (;;) {
    pozo = await mezcla(pozo, fresco(32), deHex(gesto), [performance.now(), Date.now()]);
    const d = new DataView((await mezcla(pozo, Uint8Array.of(1))).buffer), i = parejo(d.getUint32(0), n);
    if (i >= 0) return { i, f: .1 + .8 * d.getUint32(4) / TOPE };
  }
}
const baraja = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = entero(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
globalThis.Azar = { huella, giro, entero, baraja };
}
