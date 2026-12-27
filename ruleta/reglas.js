// Reglas de La gran ruleta. Sin pantalla ni conexión: solo el estado de la partida.
// haz(S, accion, dato) cambia S y devuelve true, o devuelve false si esa jugada no toca.
{
const VOCALES = 'AEIOU', ABC = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ', CASILLAS = 24;
const BONO = 500, VOCAL = 200, ROBO = 500, RETO = 1000, REGALO = 'RSNLE', PIDE_CONS = 3, PIDE_VOC = 1, SEG_FINAL = 30, FRASES_RAPIDAS = 3;
// Casillas: un número son puntos; Q quiebra, P pierde turno, D doble, R roba, T reto.
const RONDAS = [
  { id: 'todo', n: 'Todo suma', corta: 'Cualquier letra da puntos y nadie los pierde.', min: 14, max: 34,
    reglas: ['Giren y digan cualquier letra, también vocales. Suman lo que marcó la ruleta por cada vez que salga.', 'Aquí no hay castigos: todos conservan sus puntos.', 'Quien resuelve la frase gana 500 más.'],
    rueda: [150, 100, 200, 100, 250, 150, 300, 100, 200, 150, 250, 100, 400, 150, 200, 100, 300, 150, 200, 100, 250, 150, 300, 200] },
  { id: 'clasica', n: 'La clásica', corta: 'Solo quien resuelve se queda con los puntos.', min: 14, max: 40,
    reglas: ['Giren y digan una consonante. Comprar una vocal cuesta 200.', 'Quiebra borra lo que llevan en la ronda. Doble lo duplica si su letra está.', 'Solo quien resuelve conserva sus puntos de la ronda, y gana 500 más.'],
    rueda: [500, 400, 800, 'Q', 600, 700, 'D', 400, 900, 500, 'P', 600, 1000, 400, 700, 'Q', 500, 800, 'D', 400, 600, 'P', 900, 500] },
  { id: 'rapida', n: 'Relámpago', corta: 'Las letras salen solas y el premio va bajando.', min: 10, max: 30,
    reglas: ['Son 3 frases. Un giro decide cuánto vale cada una.', 'Las letras salen solas y el premio va bajando. Todos juegan a la vez.', 'Griten el nombre de su equipo para contestar. Si fallan, quedan fuera de esa frase.'],
    rueda: [2000, 3000, 2500, 4000, 2000, 3500, 2500, 3000, 5000, 2000, 3000, 2500, 3500, 2000, 4000, 2500, 3000, 5000, 2000, 3500, 2500, 4000, 3000, 2500] },
  { id: 'robo', n: 'Robo', corta: 'Hay casillas para quitarle 500 a otro equipo.', min: 14, max: 40,
    reglas: ['Se juega como la clásica, pero con casillas de Roba 500.', 'Si caen ahí y su letra está, le quitan 500 puntos al equipo que quieran.', 'Lo robado ya es suyo, aunque otro equipo resuelva la frase.'],
    rueda: [600, 500, 'R', 900, 'Q', 700, 'R', 800, 400, 'P', 1000, 'R', 500, 700, 'Q', 600, 'R', 1000, 400, 800, 'R', 600, 900, 'R'] },
  { id: 'retos', n: 'Retos', corta: 'Cumplan un reto contra reloj y ganen 1,000.', min: 14, max: 40,
    reglas: ['Se juega como la clásica, pero con casillas de Reto.', 'Si cumplen el reto a tiempo, ganan 1,000 en la ronda y siguen jugando. Si no, pasa el turno.', 'Solo quien resuelve conserva sus puntos de la ronda, y gana 500 más.'],
    rueda: [700, 'T', 500, 900, 'T', 'Q', 600, 'T', 800, 500, 'T', 1000, 'P', 'T', 700, 600, 'T', 'Q', 900, 'T', 500, 800, 'T', 600] },
  { id: 'final', n: 'La gran final', corta: 'Una frase por equipo, 30 segundos, todo o nada.', min: 8, max: 18,
    reglas: ['Una frase para cada equipo. Empieza el que va de último.', 'Un giro decide el premio. Salen las letras R, S, N, L y E, y ustedes piden 3 consonantes y 1 vocal.', 'Tienen 30 segundos. Si aciertan, se llevan el premio completo. Si no, nada.'],
    rueda: [2000, 3000, 2500, 4000, 2000, 3500, 2500, 3000, 5000, 2000, 3000, 2500, 3500, 2000, 4000, 2500, 3000, 2000, 5000, 2500, 3500, 2000, 3000, 4000] }
];
const SIN = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U', Ü: 'U' };
const base = c => SIN[c] || c, letra = c => ABC.includes(base(c));
const ficha = f => { const x = FRASES[Math.floor(f / 1000)][1][f % 1000]; return Array.isArray(x) ? x : [x, '']; };
const tema = f => FRASES[Math.floor(f / 1000)][0];
const texto = f => ficha(f)[0].toUpperCase();
const largo = f => [...texto(f)].filter(letra).length;
const TODAS = FRASES.flatMap(([, a], c) => a.map((_, i) => c * 1000 + i));
const TEMAS = FRASES.map((_, i) => i);

const ronda = S => RONDAS[S.r], eq = (S, id) => S.eq.find(e => e.id === id);
const conTurnos = S => !['rapida', 'final'].includes(ronda(S).id);
const visto = (S, c, i) => !letra(c) || S.letras.includes(base(c)) || S.celdas.includes(i);
const faltan = S => S.f < 0 ? [] : [...texto(S.f)].map((c, i) => visto(S, c, i) ? -1 : i).filter(i => i >= 0);
const cuantas = (S, L) => [...texto(S.f)].filter(c => base(c) === L).length;
const quedan = (S, voc) => { const t = texto(S.f); return faltan(S).some(i => VOCALES.includes(base(t[i])) === voc); };
const puedeGirar = S => S.fase === 'girar' && (!conTurnos(S) || ronda(S).id === 'todo' || quedan(S, false));
const puedeVocal = S => S.fase === 'girar' && conTurnos(S) && ronda(S).id !== 'todo' && eq(S, S.turno).b >= VOCAL && quedan(S, true);
const premio = S => { // relámpago: baja según las letras que ya salieron
  if (S.f < 0) return 0;
  return Math.max(200, Math.round(S.valor * faltan(S).length / largo(S.f) / 50) * 50);
};

const nueva = (equipos, extra = {}) => ({
  seq: extra.seq || Math.floor(Date.now() / 1000) % 1e8, r: 0, fase: 'inicio', eq: (equipos || [{ id: 1, n: 'Equipo 1' }, { id: 2, n: 'Equipo 2' }]).map(e => ({ id: e.id, n: e.n, p: 0, b: 0 })),
  temas: extra.temas?.length ? extra.temas : [...TEMAS], vistas: extra.vistas || [], retos: extra.retos || [], usados: [],
  turno: 0, sale: 0, f: -1, nf: 0, letras: '', celdas: [], valor: 0, giro: null, reto: -1, pide: '', fuera: [], grita: 0, orden: [], reloj: null, aviso: null
});
const avisa = (S, k, mas = {}) => { S.aviso = { id: S.seq + 1, k, e: S.turno, ...mas }; };
const sigue = S => { const i = S.eq.findIndex(e => e.id === S.turno); return S.eq[(i + 1) % S.eq.length].id; };
const pasa = S => { S.turno = sigue(S); S.fase = 'girar'; S.valor = 0; };

// Escoge una frase que no haya salido, del tema que menos se ha usado en esta partida.
function otraFrase(S) {
  const R = ronda(S), sirve = f => S.temas.includes(Math.floor(f / 1000)) && largo(f) >= R.min && largo(f) <= R.max && (R.id !== 'final' || [...texto(f)].filter(c => REGALO.includes(base(c))).length >= 3);
  let hay = TODAS.filter(f => sirve(f) && !S.vistas.includes(f));
  if (!hay.length) { S.vistas = S.vistas.filter(f => !sirve(f) || S.usados.includes(f)); hay = TODAS.filter(f => sirve(f) && !S.vistas.includes(f)); }
  if (!hay.length) hay = TODAS.filter(f => sirve(f) && f !== S.f);
  if (!hay.length) hay = TODAS.filter(f => largo(f) >= R.min && largo(f) <= R.max);
  const veces = c => S.usados.filter(f => Math.floor(f / 1000) === c).length, temas = [...new Set(hay.map(f => Math.floor(f / 1000)))];
  const menos = Math.min(...temas.map(veces)), c = Azar.baraja(temas.filter(t => veces(t) === menos))[0], op = hay.filter(f => Math.floor(f / 1000) === c);
  const f = op[Azar.entero(op.length)];
  S.vistas = [...S.vistas.filter(x => x !== f), f]; S.usados.push(f);
  Object.assign(S, { f, letras: '', celdas: [], valor: 0, pide: '', fuera: [], grita: 0, reto: -1, reloj: null, fase: 'girar' });
  S.eq.forEach(e => { e.b = 0; });
  if (R.id === 'final') { S.letras = REGALO; S.turno = S.orden[S.nf]; }
}
function termina(S, id) { // id del equipo que resolvió, o 0 si nadie
  const R = ronda(S), e = eq(S, id), F = R.id === 'rapida' ? premio(S) : S.valor;
  let g = 0;
  if (R.id === 'rapida' || R.id === 'final') { if (e) e.p += g = F; }
  else { if (e) { g = e.b + BONO; e.p += g; } if (R.id === 'todo') S.eq.forEach(x => { if (x !== e) x.p += x.b; }); }
  avisa(S, e ? 'gana' : 'nadie', { e: e ? id : S.turno, g });
  S.eq.forEach(x => { x.b = 0; });
  Object.assign(S, { fase: 'frase', reloj: null, grita: 0 });
}
const ultima = S => { const id = ronda(S).id; return id === 'rapida' ? S.nf >= FRASES_RAPIDAS - 1 : id === 'final' ? S.nf >= S.orden.length - 1 : true; };
function abre(S, r) { Object.assign(S, { r, fase: 'intro', f: -1, nf: 0, letras: '', celdas: [], valor: 0, giro: null, pide: '', fuera: [], grita: 0, reto: -1, reloj: null, aviso: null }); S.eq.forEach(e => { e.b = 0; }); }

const JUGADAS = {
  empieza(S) {
    if (S.fase === 'inicio') { S.usados = []; S.sale = Azar.entero(S.eq.length); abre(S, 0); return true; }
    if (S.fase !== 'intro') return false;
    S.nf = 0;
    if (ronda(S).id === 'final') S.orden = S.eq.map((e, i) => [e.p, i, e.id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
    else S.turno = S.eq[(S.sale + S.r) % S.eq.length].id;
    otraFrase(S); return true;
  },
  gira(S, g) { // g: {i, f} de Azar.giro más {ms, v}
    if (!puedeGirar(S)) return false;
    S.giro = { id: S.seq + 1, i: g.i, f: g.f, ms: g.ms, v: g.v }; S.fase = 'gira'; S.aviso = null; return true;
  },
  para(S) {
    if (S.fase !== 'gira') return false;
    const c = ronda(S).rueda[S.giro.i];
    S.valor = c;
    if (c === 'Q') { eq(S, S.turno).b = 0; avisa(S, 'quiebra'); pasa(S); }
    else if (c === 'P') { avisa(S, 'pierde'); pasa(S); }
    else if (c === 'T') {
      const n = RETOS.map((_, i) => i); let hay = n.filter(i => !S.retos.includes(i));
      if (!hay.length) { S.retos = []; hay = n; }
      S.reto = hay[Azar.entero(hay.length)]; S.retos.push(S.reto); S.fase = 'reto'; avisa(S, 'cae');
    } else { S.fase = ronda(S).id === 'rapida' ? 'corre' : ronda(S).id === 'final' ? 'elige' : 'letra'; avisa(S, 'cae'); }
    return true;
  },
  letra(S, L) {
    if (S.fase !== 'letra' || !ABC.includes(L) || L.length !== 1 || S.letras.includes(L) || (ronda(S).id !== 'todo' && VOCALES.includes(L))) return false;
    const n = cuantas(S, L), e = eq(S, S.turno); S.letras += L;
    if (!n) { avisa(S, 'nohay', { L }); pasa(S); return true; }
    let g = 0;
    if (S.valor === 'R' && S.eq.some(x => x !== e && x.p > 0)) { avisa(S, 'hay', { L, n, g }); S.fase = 'roba'; return true; }
    g = S.valor === 'D' ? Math.max(BONO, e.b) : S.valor === 'R' ? ROBO : S.valor * n;
    e.b += g; avisa(S, 'hay', { L, n, g }); S.fase = 'girar';
    if (!faltan(S).length) termina(S, S.turno);
    return true;
  },
  vocal(S) { if (!puedeVocal(S)) return false; S.fase = 'vocal'; return true; },
  compra(S, L) {
    if (S.fase !== 'vocal' || L.length !== 1 || !VOCALES.includes(L) || S.letras.includes(L)) return false;
    const n = cuantas(S, L); eq(S, S.turno).b -= VOCAL; S.letras += L;
    if (!n) { avisa(S, 'nohay', { L }); pasa(S); return true; }
    avisa(S, 'hay', { L, n, g: 0 }); S.fase = 'girar';
    if (!faltan(S).length) termina(S, S.turno);
    return true;
  },
  roba(S, id) {
    const x = eq(S, id);
    if (S.fase !== 'roba' || !x || x.id === S.turno || x.p <= 0) return false;
    const g = Math.min(ROBO, x.p); x.p -= g; eq(S, S.turno).p += g; avisa(S, 'robo', { a: x.id, g }); S.fase = 'girar';
    if (!faltan(S).length) termina(S, S.turno);
    return true;
  },
  cumple(S, si) {
    if (S.fase !== 'reto') return false;
    S.reloj = null;
    if (si) { eq(S, S.turno).b += RETO; avisa(S, 'reto', { g: RETO }); S.fase = 'girar'; } else { avisa(S, 'noreto'); pasa(S); }
    return true;
  },
  resuelve(S) { if (S.fase !== 'girar' || !conTurnos(S)) return false; S.fase = 'resolver'; return true; },
  vuelve(S) {
    if (S.fase === 'resolver' || S.fase === 'vocal') { S.fase = 'girar'; return true; }
    if (S.fase === 'responde') { S.fase = 'corre'; S.grita = 0; return true; }
    return false;
  },
  pasa(S) { if (S.fase !== 'girar' || !conTurnos(S)) return false; S.aviso = null; pasa(S); return true; },
  sale(S) { // relámpago: aparece una letra más
    if (S.fase !== 'corre') return false;
    const h = faltan(S); if (h.length) S.celdas.push(h[Azar.entero(h.length)]);
    if (h.length <= 1) termina(S, 0);
    return true;
  },
  grita(S, id) { if (S.fase !== 'corre' || !eq(S, id) || S.fuera.includes(id)) return false; S.grita = id; S.fase = 'responde'; avisa(S, 'grita', { e: id }); return true; },
  correcta(S) {
    if (S.fase === 'resolver' || S.fase === 'crono') termina(S, S.turno);
    else if (S.fase === 'responde') termina(S, S.grita);
    else return false;
    return true;
  },
  incorrecta(S) {
    if (S.fase === 'resolver') { avisa(S, 'mal'); pasa(S); }
    else if (S.fase === 'crono') termina(S, 0);
    else if (S.fase === 'responde') { S.fuera.push(S.grita); avisa(S, 'mal', { e: S.grita }); S.grita = 0; S.fase = 'corre'; if (S.eq.every(e => S.fuera.includes(e.id))) termina(S, 0); }
    else return false;
    return true;
  },
  pide(S, L) {
    if (S.fase !== 'elige' || L.length !== 1 || !ABC.includes(L) || S.letras.includes(L)) return false;
    if (S.pide.includes(L)) { S.pide = S.pide.replace(L, ''); return true; }
    const voc = VOCALES.includes(L), ya = [...S.pide].filter(x => VOCALES.includes(x) === voc).length;
    if (ya >= (voc ? PIDE_VOC : PIDE_CONS)) return false;
    S.pide += L; return true;
  },
  listo(S) { if (S.fase !== 'elige' || S.pide.length < PIDE_CONS + PIDE_VOC) return false; S.letras += S.pide; S.fase = 'crono'; avisa(S, 'salen', { n: [...S.pide].reduce((s, L) => s + cuantas(S, L), 0) }); return true; },
  muestra(S) { if (S.f < 0 || ['frase', 'intro', 'inicio', 'fin', 'gira'].includes(S.fase)) return false; termina(S, 0); return true; },
  sigue(S) {
    if (S.fase !== 'frase') return false;
    S.aviso = null;
    if (!ultima(S)) { S.nf++; if (ronda(S).id === 'rapida') S.turno = sigue(S); otraFrase(S); }
    else if (S.r < RONDAS.length - 1) abre(S, S.r + 1);
    else Object.assign(S, { fase: 'fin', f: -1 });
    return true;
  },
  otra(S) { if (S.fase !== 'frase' || !conTurnos(S)) return false; S.aviso = null; S.turno = sigue(S); otraFrase(S); return true; },
  ronda(S, r) { if (!Number.isInteger(r) || !RONDAS[r]) return false; if (S.fase === 'inicio') { S.usados = []; S.sale = Azar.entero(S.eq.length); } abre(S, r); return true; }
};
function haz(S, a, x) { if (!Object.hasOwn(JUGADAS, a) || !JUGADAS[a](S, x)) return false; S.seq++; return true; }

// Lo que ve la pantalla: las letras que faltan van como «_», así que la frase nunca sale del aparato del presentador.
function publico(S) {
  const abierta = S.fase === 'frase', t = S.f < 0 ? '' : texto(S.f);
  return { seq: S.seq, r: S.r, fase: S.fase, eq: S.eq.map(e => ({ ...e })), turno: S.turno, tema: S.f < 0 ? '' : tema(S.f), tab: abierta ? t : [...t].map((c, i) => visto(S, c, i) ? c : '_').join(''),
    dato: abierta ? ficha(S.f)[1] : '', nf: S.nf, de: S.r === 5 ? S.orden.length || S.eq.length : S.r === 2 ? FRASES_RAPIDAS : 1, letras: S.letras, valor: S.valor, premio: S.r === 2 && ['corre', 'responde'].includes(S.fase) ? premio(S) : 0,
    giro: S.giro && { ...S.giro }, reto: S.reto, pide: S.pide, fuera: [...S.fuera], grita: S.grita, gira: puedeGirar(S), vocal: puedeVocal(S), aviso: S.aviso && { ...S.aviso },
    reloj: S.reloj ? { id: S.reloj.id, seg: S.reloj.seg, queda: Math.max(0, S.reloj.fin - Date.now()) } : null };
}

// Revisa lo que llega de otro aparato o del guardado. Devuelve una copia limpia, o null si algo no cuadra.
const ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
const FASES = ['inicio', 'intro', 'girar', 'gira', 'letra', 'vocal', 'roba', 'reto', 'resolver', 'corre', 'responde', 'elige', 'crono', 'frase', 'fin'];
const AVISOS = ['cae', 'quiebra', 'pierde', 'hay', 'nohay', 'robo', 'reto', 'noreto', 'mal', 'grita', 'salen', 'gana', 'nadie'];
const abc = s => typeof s === 'string' && s.length <= 27 && [...s].every(c => ABC.includes(c)) && new Set(s).size === s.length;
const valorOk = v => ent(v, 0, 5000) || (typeof v === 'string' && /^[QPDRT]$/.test(v));
function equipos(a) {
  if (!Array.isArray(a) || a.length < 2 || a.length > 6 || !a.every(e => e && ent(e.id, 1, 99) && typeof e.n === 'string' && ent(e.p, -1e6, 1e6) && ent(e.b, 0, 1e6))) return null;
  return new Set(a.map(e => e.id)).size === a.length ? a.map(e => ({ id: e.id, n: e.n.slice(0, 16), p: e.p, b: e.b })) : null;
}
function comun(d) { // lo que comparten el estado completo y el público
  if (!d || typeof d !== 'object') return null;
  const E = equipos(d.eq), id = v => v === 0 || E.some(e => e.id === v), g = d.giro, a = d.aviso;
  if (!E || !ent(d.seq, 0, 1e12) || !ent(d.r, 0, 5) || !FASES.includes(d.fase) || !id(d.turno) || !id(d.grita) || !ent(d.nf, 0, 9) || !abc(d.letras) || !abc(d.pide) || !valorOk(d.valor) || !ent(d.reto, -1, RETOS.length - 1)) return null;
  if (!Array.isArray(d.fuera) || d.fuera.length > 6 || !d.fuera.every(id)) return null;
  if (g && !(ent(g.id, 1, 1e9) && ent(g.i, 0, CASILLAS - 1) && num(g.f, 0, 1) && num(g.ms, 500, 9000) && num(Math.abs(g.v), .1, 3))) return null;
  if (a && !(ent(a.id, 0, 1e9) && AVISOS.includes(a.k) && id(a.e) && (a.L === undefined || abc(a.L)) && (a.n === undefined || ent(a.n, 0, 60)) && (a.g === undefined || ent(a.g, 0, 1e6)) && (a.a === undefined || id(a.a)))) return null;
  if (['girar', 'gira', 'letra', 'vocal', 'roba', 'reto', 'resolver', 'elige', 'crono'].includes(d.fase) && !d.turno) return null;
  if (d.fase === 'gira' && !g || d.fase === 'reto' && d.reto < 0) return null;
  return { seq: d.seq, r: d.r, fase: d.fase, eq: E, turno: d.turno, nf: d.nf, letras: d.letras, valor: d.valor, reto: d.reto, pide: d.pide, fuera: [...d.fuera], grita: d.grita,
    giro: g ? { id: g.id, i: g.i, f: g.f, ms: g.ms, v: g.v } : null, aviso: a ? { id: a.id, k: a.k, e: a.e, L: a.L || '', n: a.n || 0, g: a.g || 0, a: a.a || 0 } : null };
}
function limpiaPublico(d) {
  const C = comun(d), t = d?.reloj;
  if (!C || typeof d.tab !== 'string' || d.tab.length > 70 || !/^[_A-ZÁÉÍÓÚÜÑ ,¿?]*$/.test(d.tab) || d.tab.split(' ').some(w => w.length > 16) || typeof d.tema !== 'string' || typeof d.dato !== 'string' || !ent(d.de, 1, 6) || !ent(d.premio, 0, 5000)) return null;
  return { ...C, tab: d.tab, tema: d.tema.slice(0, 40), dato: d.dato.slice(0, 60), de: d.de, premio: d.premio, gira: d.gira === true, vocal: d.vocal === true, quien: typeof d.quien === 'string' ? d.quien.slice(0, 40) : '',
    reloj: t && num(t.id, 0, 1e14) && ent(t.seg, 1, 60) && num(t.queda, 0, 60000) ? { id: t.id, seg: t.seg, queda: t.queda } : null };
}
function limpia(d) { // el guardado del presentador
  const C = comun(d), lista = (a, f) => Array.isArray(a) && a.length <= 2000 && a.every(f), frase = f => TODAS.includes(f);
  if (!C || !(d.f === -1 || frase(d.f)) || !lista(d.vistas, frase) || !lista(d.usados, frase) || !lista(d.temas, t => ent(t, 0, TEMAS.length - 1)) || !d.temas.length || !lista(d.retos, i => ent(i, 0, RETOS.length - 1)) || !lista(d.celdas, i => ent(i, 0, 70)) || !lista(d.orden, i => C.eq.some(e => e.id === i)) || !ent(d.sale, 0, 5)) return null;
  if (d.f < 0 && !['inicio', 'intro', 'fin'].includes(d.fase)) return null;
  if (d.r === 5 && d.f >= 0 && !(d.nf < d.orden.length)) return null;
  return { ...C, f: d.f, vistas: [...new Set(d.vistas)], usados: [...d.usados], temas: [...new Set(d.temas)], retos: [...d.retos], celdas: [...d.celdas], orden: [...d.orden], sale: d.sale, reloj: null };
}
globalThis.Reglas = { RONDAS, RETOS, ABC, VOCALES, CASILLAS, REGALO, SEG_FINAL, VOCAL, nueva, haz, publico, limpiaPublico, limpia, faltan, visto, texto, tema, ficha, letra, ultima, conTurnos, puedeGirar, puedeVocal, premio, eq };
}
