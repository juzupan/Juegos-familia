// Reglas de ¿Quién se llevó el tesoro? Sin pantalla ni conexión: solo el estado de la partida.
// Las cartas son números: 0-5 sospechosos, 6-11 escondites, 12-17 objetos.
{
const mezcla = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cartas = modo => [0, 1, 2].map(g => Array.from({ length: modo === 'facil' ? 4 : 6 }, (_, i) => g * 6 + i));
const valida = (G, t) => Array.isArray(t) && t.length === 3 && cartas(G.modo).every((g, i) => g.includes(t[i]));

const nueva = (teams = [], modo = 'facil') => ({ id: 0, fase: 'sala', modo, teams: teams.map(t => ({ pid: t.pid, name: t.name, cards: [], out: false })), sol: null, turno: 0, sus: null, resp: -1, pasan: [], carta: -1, hist: [], acus: null, gana: -1, seq: 0 });

function reparte(G) {
  if (G.teams.length < 2) return false;
  const grupos = cartas(G.modo).map(mezcla);
  G.sol = grupos.map(g => g.pop());
  G.teams.forEach(t => { t.cards = []; t.out = false; });
  const n = G.teams.length, inicia = Math.floor(Math.random() * n);
  mezcla(grupos.flat()).forEach((c, i) => G.teams[(inicia + i) % n].cards.push(c));
  G.teams.forEach(t => t.cards.sort((a, b) => a - b));
  // Empieza quien recibió menos cartas
  G.turno = G.teams.reduce((m, t, i) => t.cards.length < G.teams[m].cards.length ? i : m, inicia);
  Object.assign(G, { id: Date.now(), fase: 'turno', sus: null, resp: -1, pasan: [], carta: -1, hist: [], acus: null, gana: -1 });
  G.seq++;
  return true;
}
function siguiente(G) {
  Object.assign(G, { sus: null, resp: -1, pasan: [], carta: -1 });
  if (G.teams.every(t => t.out)) { G.fase = 'fin'; G.gana = -1; }
  else {
    do G.turno = (G.turno + 1) % G.teams.length; while (G.teams[G.turno].out);
    G.fase = 'turno';
  }
  G.seq++;
}
const opciones = G => G.fase === 'muestra' ? G.teams[G.resp].cards.filter(c => G.sus.includes(c)) : [];

// Jugada de un equipo. Devuelve true si valió; una jugada fuera de turno o repetida no cambia nada.
function juega(G, pid, j) {
  const yo = G.teams.findIndex(t => t.pid === pid);
  if (yo < 0 || !j || j.seq !== G.seq) return false;
  const mio = yo === G.turno;
  if (j.tipo === 'pregunta' && G.fase === 'turno' && mio && valida(G, j.trio)) {
    G.sus = [...j.trio]; G.pasan = []; G.resp = -1; G.acus = null;
    for (let k = 1; k < G.teams.length; k++) {
      const i = (yo + k) % G.teams.length;
      if (G.teams[i].cards.some(c => G.sus.includes(c))) { G.resp = i; break; }
      G.pasan.push(i);
    }
    G.fase = G.resp < 0 ? 'visto' : 'muestra';
    G.hist.unshift({ t: yo, sus: G.sus, por: G.resp });
  } else if (j.tipo === 'muestra' && yo === G.resp && opciones(G).includes(j.carta)) {
    G.carta = j.carta; G.fase = 'visto';
  } else if (j.tipo === 'pasa' && G.fase === 'visto' && mio) {
    siguiente(G); return true;
  } else if (j.tipo === 'acusa' && mio && (G.fase === 'turno' || G.fase === 'visto') && valida(G, j.trio)) {
    const ok = j.trio.every((c, i) => c === G.sol[i]);
    G.acus = { t: yo, sus: [...j.trio], ok };
    G.hist.unshift({ t: yo, sus: [...j.trio], acusa: true, ok });
    if (ok) { G.fase = 'fin'; G.gana = yo; }
    else { G.teams[yo].out = true; siguiente(G); return true; }
  } else return false;
  G.seq++;
  return true;
}
// La mesa destraba la partida si un celular se quedó sin batería.
function salta(G) {
  const seq = G.seq;
  if (G.fase === 'muestra') return juega(G, G.teams[G.resp].pid, { tipo: 'muestra', carta: mezcla(opciones(G))[0], seq });
  if (G.fase === 'turno' || G.fase === 'visto') { siguiente(G); return true; }
  return false;
}
// Lo que todos pueden ver, y lo que solo ve un equipo.
const publico = G => ({ id: G.id, fase: G.fase, modo: G.modo, turno: G.turno, sus: G.sus, resp: G.resp, pasan: G.pasan, hist: G.hist, acus: G.acus, gana: G.gana, seq: G.seq, sol: G.fase === 'fin' ? G.sol : null, teams: G.teams.map(t => ({ pid: t.pid, name: t.name, n: t.cards.length, out: t.out })) });
const privado = (G, pid) => {
  const i = G.teams.findIndex(t => t.pid === pid);
  return { cards: G.teams[i].cards, opciones: i === G.resp ? opciones(G) : [], carta: G.fase === 'visto' && i === G.turno ? G.carta : -1 };
};
// Revisan lo que llega de la mesa antes de dibujarlo. Devuelven una copia limpia, o null si algo no cuadra.
const ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const listaDe = (l, a, b, max) => Array.isArray(l) && l.length <= max && l.every(v => ent(v, a, b));
function limpiaPublico(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.teams) || d.teams.length > 6 || !Array.isArray(d.hist)) return null;
  const n = d.teams.length, equipo = v => ent(v, 0, n - 1), alguno = v => ent(v, -1, n - 1), trio = t => valida(d, t);
  if (!['facil', 'detective'].includes(d.modo) || !['sala', 'turno', 'muestra', 'visto', 'fin'].includes(d.fase)) return null;
  if (!Number.isSafeInteger(d.id) || !Number.isSafeInteger(d.seq) || !d.teams.every(t => t && typeof t.pid === 'string' && typeof t.name === 'string' && ent(t.n, 0, 18))) return null;
  if (d.fase !== 'sala' && !(equipo(d.turno) && alguno(d.resp) && alguno(d.gana) && listaDe(d.pasan, 0, n - 1, 6))) return null;
  if ((d.sus !== null && !trio(d.sus)) || (d.sol !== null && !trio(d.sol))) return null;
  if ((d.fase === 'fin' && !d.sol) || (['muestra', 'visto'].includes(d.fase) && !d.sus) || (d.fase === 'muestra' && !equipo(d.resp))) return null;
  const sala = d.fase === 'sala';
  return { id: d.id, fase: d.fase, modo: d.modo, seq: d.seq, turno: sala ? 0 : d.turno, resp: sala ? -1 : d.resp, gana: sala ? -1 : d.gana, pasan: sala ? [] : [...d.pasan], sus: d.sus && [...d.sus], sol: d.sol && [...d.sol],
    hist: d.hist.slice(0, 200).filter(h => h && equipo(h.t) && trio(h.sus) && (h.acusa === true || alguno(h.por))).map(h => ({ t: h.t, sus: [...h.sus], por: h.acusa === true ? -1 : h.por, acusa: h.acusa === true, ok: h.ok === true })),
    teams: d.teams.map(t => ({ pid: t.pid.slice(0, 40), name: t.name.slice(0, 14), n: t.n, out: t.out === true })) };
}
function limpiaPrivado(d) {
  if (!d || typeof d !== 'object' || !Number.isSafeInteger(d.id) || !Number.isSafeInteger(d.seq) || !listaDe(d.cards, 0, 17, 18) || !listaDe(d.opciones, 0, 17, 3) || !ent(d.carta, -1, 17)) return null;
  return { id: d.id, seq: d.seq, cards: [...d.cards], opciones: [...d.opciones], carta: d.carta };
}
globalThis.Reglas = { nueva, reparte, juega, salta, publico, privado, cartas, opciones, limpiaPublico, limpiaPrivado };
}
