// La gran ruleta: pantalla, controles y conexión. Las reglas están en reglas.js y el azar en azar.js.
{
const { RONDAS, RETOS, ABC, VOCALES, CASILLAS, SEG_FINAL, VOCAL, haz } = Reglas;
const $ = i => document.getElementById(i), KEY = 'granRuleta1', PASO = 360 / CASILLAS;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = n => Math.abs(n).toLocaleString('en-US'), quieto = matchMedia('(prefers-reduced-motion:reduce)');
let modo = 'menu', S = null, P = null, room = null, jefe = null, mesa = null, pasado = [];
const pan = () => modo === 'pantalla', pre = () => modo === 'presentador', manda = () => pre() || modo === 'solo';

/* ---------- sonido ---------- */
let ac;
const suena = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) {} };
const nota = (f, d, cuando = 0, tipo = 'triangle', v = .2, a = f) => { if (!ac || pre() && mesa) return; try { const t = ac.currentTime + cuando, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (a !== f) o.frequency.exponentialRampToValueAtTime(a, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) {} };
const SON = {
  hay: n => { for (let i = 0; i < Math.min(n || 1, 8); i++) nota(990, .35, i * .16, 'triangle', .22); }, malo: () => nota(150, .6, 0, 'sawtooth', .16, 95), quiebra: () => { nota(520, 1.1, 0, 'sawtooth', .17, 70); },
  bueno: () => [660, 880, 1320].forEach((f, i) => nota(f, .3, i * .11)), gana: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, i === 5 ? .9 : .24, i * .14, 'triangle', .24)), grita: () => nota(440, .4, 0, 'square', .12), fin: () => nota(300, .9, 0, 'square', .14)
};
const luz = () => { try { navigator.wakeLock?.request('screen').catch(() => {}); } catch (e) {} };
document.addEventListener('visibilitychange', () => { if (!document.hidden && modo !== 'menu') luz(); });
for (const ev of ['pointerdown', 'click']) document.addEventListener(ev, () => { if (modo !== 'menu') { suena(); luz(); } }); // el iPhone solo deja sonar tras un «click»

/* ---------- dibujo de la ruleta ---------- */
const lienzo = $('rueda'), caja = $('caja');
const NOMBRE = { Q: ['Quiebra'], P: ['Pierde', 'turno'], D: ['Doble'], R: ['Roba', '500'], T: ['Reto'] };
let dibujada = '';
function dibuja(r) {
  const d = Math.round(parseFloat(caja.style.getPropertyValue('--d')) || 600), dpr = Math.min(devicePixelRatio || 1, 2), clave = r + '/' + d + '/' + dpr + '/' + document.fonts.check('900 30px Archivo');
  if (clave === dibujada) return; dibujada = clave;
  lienzo.width = lienzo.height = d * dpr;
  const x = lienzo.getContext('2d'), R = d / 2, a = 2 * Math.PI / CASILLAS, TONOS = ['#ff8a1f', '#ffffff', '#ffd23a'];
  x.scale(dpr, dpr); x.translate(R, R);
  x.fillStyle = '#2a0718'; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
  RONDAS[r].rueda.forEach((c, i) => {
    const mala = c === 'Q' || c === 'P', buena = typeof c === 'string' && !mala;
    x.save(); x.rotate(i * a);
    x.fillStyle = c === 'Q' ? '#2a0718' : c === 'P' ? '#6d2a4c' : buena ? '#0fb5a5' : TONOS[i % 3];
    x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R * .965, -Math.PI / 2, -Math.PI / 2 + a); x.closePath(); x.fill();
    x.strokeStyle = '#2a0718'; x.lineWidth = R * .006; x.stroke();
    x.rotate(a / 2); x.fillStyle = mala ? '#fff' : '#2a0718'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const L = NOMBRE[c] || [String(c)], f = R * (NOMBRE[c] ? c === 'Q' ? .05 : .056 : c >= 1000 ? .076 : .09);
    x.font = `900 ${f}px Archivo, system-ui, sans-serif`;
    L.forEach((t, k) => x.fillText(t, 0, -R * .965 + R * .052 + f * (.78 + k * 1.02)));
    x.restore();
  });
  x.fillStyle = '#fff'; for (let i = 0; i < CASILLAS; i++) { x.beginPath(); x.arc(Math.sin(i * a) * R * .98, -Math.cos(i * a) * R * .98, R * .0105, 0, 7); x.fill(); }
  x.fillStyle = '#860c3f'; x.beginPath(); x.arc(0, 0, R * .2, 0, 7); x.fill(); x.lineWidth = R * .02; x.strokeStyle = '#fff'; x.stroke();
}
function acomoda() {
  const w = $('lugar').clientWidth, h = $('lugar').clientHeight;
  if (w) { const d = Math.round(Math.min(1100, Math.max(500, w * .9, h * 1.35))); caja.style.setProperty('--d', d + 'px'); }
  if (P) { dibuja(P.r); tablero(P, true); }
}
new ResizeObserver(() => requestAnimationFrame(acomoda)).observe($('lugar'));
document.fonts.load('900 30px Archivo').then(() => { if (P) dibuja(P.r); }).catch(() => {});

/* ---------- movimiento ----------
   dedo: sigue al dedo. libre: ya la soltaron y falta saber dónde cae. frena: va hacia la casilla sorteada. */
const W = { m: 'quieta', ang: 0, v: 0, id: 0, t: 0 };
const mod = (a, n) => ((a % n) + n) % n;
const meta = g => mod(-(g.i + g.f) * PASO, 360);
let pend = null, ultTic = 0, bandera = 0;
function frena(g) {
  const dir = Math.sign(g.v), v = Math.abs(g.v), d = mod((meta(g) - W.ang) * dir, 360), ideal = v * g.ms / 3;
  Object.assign(W, { m: 'frena', id: g.id, de: W.ang, total: dir * (d + 360 * Math.max(1, Math.round((ideal - d) / 360))), ms: g.ms, t0: performance.now() });
}
function cuadro(t) {
  const dt = Math.min(50, t - (W.t || t)), antes = W.ang; W.t = t;
  if (W.m === 'libre') W.ang += W.v * dt;
  else if (W.m === 'suelta') { W.v *= Math.pow(.997, dt); W.ang += W.v * dt; if (Math.abs(W.v) < .01) W.m = 'quieta'; }
  else if (W.m === 'frena') {
    const p = Math.min(1, Math.max(0, (performance.now() - W.t0) / W.ms));
    W.ang = quieto.matches && p < 1 ? W.de : W.de + W.total * (1 - (1 - p) ** 3);
    if (p >= 1) { W.m = 'quieta'; W.ang = mod(W.ang, 360); const x = pend; pend = null; if (x) pinta(x); }
  }
  if (W.ang !== antes) {
    if (Math.floor(W.ang / PASO) !== Math.floor(antes / PASO) && Math.abs(W.ang - antes) < 180) {
      bandera = -Math.sign(W.ang - antes) * 16;
      if (t - ultTic > 34) { ultTic = t; nota(1500, .03, 0, 'square', .07); }
    }
    lienzo.style.transform = `rotate(${W.ang}deg)`;
  }
  if (bandera) { bandera = Math.abs(bandera) < .4 ? 0 : bandera * Math.pow(.985, dt); $('punta').style.transform = `rotate(${bandera}deg)`; }
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);

/* ---------- el gesto ---------- */
const V_MIN = .45, V_MAX = 1.6;
const toca = () => P?.fase === 'girar' && P.gira && ['quieta', 'dedo', 'suelta'].includes(W.m) && (manda() || room && P.quien === room.yo);
let dedo = null, espera = 0;
const angulo = e => { const b = caja.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; };
const apunta = e => { if (dedo.p.length < 4000) dedo.p.push(e.clientX, e.clientY, e.timeStamp, performance.now(), e.pressure || 0, e.width || 0, e.height || 0); };
lienzo.addEventListener('pointerdown', e => {
  if (!toca() || dedo) return;
  e.preventDefault(); lienzo.setPointerCapture(e.pointerId);
  dedo = { id: e.pointerId, a: angulo(e), p: [], h: [[performance.now(), 0]], s: 0 }; apunta(e); W.m = 'dedo';
});
lienzo.addEventListener('pointermove', e => {
  if (!dedo || e.pointerId !== dedo.id) return;
  for (const x of e.getCoalescedEvents?.() || []) apunta(x);
  apunta(e);
  const a = angulo(e), d = mod(a - dedo.a + 180, 360) - 180; dedo.a = a; dedo.s += d; W.ang += d;
  dedo.h.push([performance.now(), dedo.s]); if (dedo.h.length > 40) dedo.h.shift();
});
const suelta = e => {
  if (!dedo || e.pointerId !== dedo.id) return;
  apunta(e); const x = dedo, t = performance.now(); dedo = null;
  const h = x.h.filter(k => t - k[0] < 110), v = h.length > 1 ? (h.at(-1)[1] - h[0][1]) / Math.max(8, t - h[0][0]) : 0;
  if (!toca()) { W.m = 'quieta'; return; }
  const px = Math.abs(v) * Math.PI / 360 * caja.offsetWidth; // velocidad del dedo en el borde, en píxeles por milisegundo
  if (px < .25) { W.m = 'quieta'; if (Math.abs(x.s) > 3) mensaje('Más fuerte: deslicen rápido y suelten.'); return; }
  lanza(Math.sign(v) * (.3 + .4 * px), x.p);
};
lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
async function lanza(v, puntos) {
  v = Math.sign(v) * Math.min(V_MAX, Math.max(V_MIN, Math.abs(v)));
  W.m = 'libre'; W.v = v; const seq = P.seq, g = await Azar.huella(puntos);
  clearTimeout(espera);
  if (manda()) return sortea(g, v, seq);
  room.emit('giro', { seq, g, v });
  espera = setTimeout(() => { if (W.m === 'libre') { W.m = 'suelta'; mensaje('No llegó al presentador. Intenten otra vez.'); } }, 4000);
}
// Quien presenta (o el aparato único) decide la casilla, con su propio azar más la huella del gesto.
let sorteando = false;
async function sortea(g, v, seq) {
  if (sorteando || !Reglas.puedeGirar(S) || S.seq !== seq) return;
  sorteando = true;
  try {
    const r = await Azar.giro(g, CASILLAS), f = (Math.abs(v) - V_MIN) / (V_MAX - V_MIN);
    if (S.seq === seq) juega('gira', { ...r, v, ms: Math.round(3600 + 2600 * f + Azar.entero(700)) });
  } finally { sorteando = false; }
}

/* ---------- lo que se ve ---------- */
const eq = (Q, id) => Q.eq.find(e => e.id === id), nom = (Q, id) => esc(eq(Q, id)?.n || 'Equipo');
const letrasDe = (n, L) => n === 1 ? `Hay una ${L}` : `Hay ${n} letras ${L}`;
// [grande, chico, tono, sonido]
function flash(Q) {
  const a = Q.aviso, e = nom(Q, a.e);
  return { hay: () => a.g ? ['+' + num(a.g), letrasDe(a.n, a.L), 'bueno', 'hay'] : [letrasDe(a.n, a.L), '', '', 'hay'], nohay: () => [`No hay ${a.L}`, 'Pasa el turno', 'malo', 'malo'], quiebra: () => ['¡Quiebra!', 'Se borra lo de esta ronda', 'malo', 'quiebra'],
    pierde: () => ['Pierde turno', e, 'malo', 'malo'], robo: () => [`¡Robo de ${num(a.g)}!`, `De ${nom(Q, a.a)} para ${e}`, 'bueno', 'bueno'], reto: () => ['+' + num(a.g), 'Reto cumplido', 'bueno', 'bueno'], noreto: () => ['No se logró', 'Pasa el turno', 'malo', 'malo'],
    mal: () => ['Incorrecto', e, 'malo', 'malo'], grita: () => [e, '¡A contestar!', '', 'grita'], salen: () => [a.n === 1 ? 'Salió 1 letra' : `Salieron ${a.n} letras`, '', '', 'hay'], gana: () => ['+' + num(a.g), e, 'bueno', 'gana'], nadie: () => ['Nadie la adivinó', '', 'malo', 'malo'] }[a.k]?.();
}
function izquierda(Q) {
  const a = Q.aviso, f = a && !['cae', 'grita'].includes(a.k) && Q.fase !== 'frase' && flash(Q), de = Q.de > 1 ? `, ${Q.r === 5 ? 'equipo' : 'frase'} ${Q.nf + 1} de ${Q.de}` : '';
  return `<p class="pre">Ronda ${Q.r + 1} de 6${de}</p><h3>${RONDAS[Q.r].n}</h3>` + (f ? `<p><strong>${f[0]}</strong>${f[1] ? '<br>' + f[1] : ''}</p>` : `<p>${RONDAS[Q.r].corta}</p>`);
}
function toca1(Q) { // [título, detalle] de lo que sigue
  const t = nom(Q, Q.turno), v = Q.valor, todo = Q.r === 0, turnos = Q.r !== 2 && Q.r !== 5;
  switch (Q.fase) {
    case 'girar': return turnos ? [`Turno de ${t}`, Q.gira ? 'Deslicen la ruleta con fuerza.' : 'Ya no hay consonantes. Compren una vocal o resuelvan.'] : [`Turno de ${t}`, 'Giren: la ruleta decide el premio.'];
    case 'gira': return ['Girando…', t];
    case 'letra': return [`${t}, digan una ${todo ? 'letra' : 'consonante'}`, v === 'D' ? 'Doble: si está, duplican lo de la ronda.' : v === 'R' ? 'Si está, roban 500 puntos.' : `${num(v)} por cada vez que salga.`];
    case 'vocal': return [`Vocal para ${t}`, `Cuesta ${VOCAL}.`];
    case 'roba': return [`${t}, ¿a quién le roban?`, 'Escojan un equipo.'];
    case 'reto': return [`Reto para ${t}`, 'Si lo logran, ganan 1,000 y siguen.'];
    case 'resolver': return [`Resuelve: ${t}`, 'Digan la frase completa.'];
    case 'corre': return [`Vale ${num(Q.premio)}`, 'Griten el nombre de su equipo para contestar.'];
    case 'responde': return [`Contesta: ${nom(Q, Q.grita)}`, `Vale ${num(Q.premio)}.`];
    case 'elige': return [`${t}, pidan 3 consonantes y 1 vocal`, `Juegan por ${num(v)}.`];
    case 'crono': return [`${t}, ¿cuál es la frase?`, `Juegan por ${num(v)}.`];
    case 'frase': { const a = Q.aviso; return [a?.k === 'gana' ? `+${num(a.g)} para ${nom(Q, a.e)}` : 'Nadie la adivinó', Q.dato ? esc(Q.dato) : '']; }
  }
  return ['', ''];
}
function panel(Q) {
  const R = RONDAS[Q.r];
  if (Q.fase === 'inicio') return `<div><h2>La gran ruleta</h2></div>${pre() ? '' : `<ol class="num">${RONDAS.map(x => `<li><div><b>${x.n}</b>${x.corta}</div></li>`).join('')}</ol>`}`;
  if (Q.fase === 'intro') return `<div><p class="pre">Ronda ${Q.r + 1} de 6</p><h2>${R.n}</h2></div><ol>${R.reglas.map(x => `<li>${x}</li>`).join('')}</ol>`;
  if (Q.fase === 'reto') return `<div><p class="pre">Reto para ${nom(Q, Q.turno)}</p><p class="g seg" data-seg="${RETOS[Q.reto][1]}"></p></div><p class="reto">${esc(RETOS[Q.reto][0])}</p>`;
  if (Q.fase === 'fin') { const L = [...Q.eq].sort((a, b) => b.p - a.p), m = L[0].p, W_ = L.filter(e => e.p === m); return `<div><p class="pre">${W_.length > 1 ? '¡Empate!' : '¡Gana!'}</p><h2>${W_.map(e => esc(e.n)).join(' y ')}</h2></div><ol>${L.map(e => `<li class="pos"><span>${esc(e.n)}</span><b>${num(e.p)}</b></li>`).join('')}</ol>`; }
  return '';
}
// Reparte las palabras en renglones para que las fichas salgan lo más grandes posible.
let tabAntes = '', tabClave = '';
function tablero(Q, fuerza) {
  const T = Q.tab, c = $('tab'), w = c.clientWidth, h = c.clientHeight;
  if (!T || !w || !h) { if (!T) tabAntes = ''; return; }
  const clave = T + w + 'x' + h; if (clave === tabClave && !fuerza) return; tabClave = clave;
  const pal = T.split(' '), min = Math.max(...pal.map(p => p.length)); let mejor = null;
  for (let m = min; m <= Math.max(min, 18); m++) {
    const L = []; for (const p of pal) { const u = L.at(-1); if (u && u.length + 1 + p.length <= m) L[L.length - 1] = u + ' ' + p; else L.push(p); }
    const col = Math.max(...L.map(l => l.length)), t = Math.min(w / (col * 1.07), h / (L.length * 1.27), 92);
    if (!mejor || t > mejor.t + .5) mejor = { t, L };
  }
  c.style.setProperty('--t', mejor.t.toFixed(1) + 'px');
  const igual = tabAntes.length === T.length; let i = 0, n = 0;
  c.innerHTML = mejor.L.map(l => `<div class="fila">${[...l].map(ch => {
    const k = i++, nueva = igual && !fuerza && tabAntes[k] === '_' && ch !== '_';
    return ch === ' ' ? '<i class="esp"></i>' : ch === '_' ? '<i></i>' : Reglas.letra(ch) ? `<i class="v${nueva ? ' nueva' : ''}"${nueva ? ` style="--e:${n++ * 130}ms"` : ''}>${ch}</i>` : `<i class="s">${ch}</i>`;
  }).join('')}</div>${(i++, '')}`).join('');
  c.setAttribute('aria-label', T.replace(/_/g, 'espacio '));
  tabAntes = T;
}
let visto = -1, tGran, primera = true;
function mensaje(t) { if (pre()) $('dice').lastElementChild.textContent = t; else { const p = $('der').querySelector('p:last-child'); if (p) p.textContent = t; } }
function pinta(Q) {
  if (W.m === 'frena' && Q.giro?.id === W.id && Q.fase !== 'gira') { pend = Q; return; }
  P = Q; pend = null; document.body.dataset.f = Q.fase;
  if (Q.giro && Q.giro.id !== W.id) { if (Q.fase === 'gira') { clearTimeout(espera); frena(Q.giro); } else { W.id = Q.giro.id; W.m = 'quieta'; W.ang = meta(Q.giro); lienzo.style.transform = `rotate(${W.ang}deg)`; } }
  else if (W.m === 'libre' && Q.fase !== 'girar') W.m = 'suelta';
  $('eq').innerHTML = Q.eq.map(e => `<li class="${(Q.grita ? e.id === Q.grita : e.id === Q.turno && !['corre', 'inicio', 'intro', 'fin', 'frase'].includes(Q.fase)) ? 'on' : Q.fuera.includes(e.id) ? 'no' : ''}"><span>${esc(e.n)}</span><i>${e.b ? '+' + num(e.b) : ''}</i><b>${num(e.p)}</b></li>`).join('');
  const conPanel = ['inicio', 'intro', 'reto', 'fin'].includes(Q.fase);
  $('panel').hidden = !conPanel; $('mesa').hidden = conPanel; $('info').hidden = conPanel;
  const h = conPanel ? panel(Q) : ''; if ($('panel').dataset.h !== h) { $('panel').dataset.h = h; $('panel').innerHTML = h; }
  if (!conPanel) {
    $('tema').textContent = Q.tema; $('izq').innerHTML = izquierda(Q);
    const [a, b] = toca1(Q); $('der').innerHTML = (Q.fase === 'crono' ? `<p class="g seg" data-seg="${SEG_FINAL}"></p>` : '') + `<h3>${a}</h3><p>${b}</p>`;
    tablero(Q);
  } else tabAntes = '';
  letras(Q); caja.classList.toggle('toca', !!toca()); dibuja(Q.r);
  if (Q.aviso && Q.aviso.id !== visto) {
    visto = Q.aviso.id; const f = !primera && flash(Q);
    if (f) { SON[f[3]](Q.aviso.n); if (!pre()) { const g = $('gran'); g.className = ''; g.innerHTML = `<b class="g">${f[0]}</b>${f[1] ? `<span>${f[1]}</span>` : ''}`; void g.offsetWidth; g.className = `ver ${f[2]}${f[0][0] === '+' ? '' : ' texto'}`; clearTimeout(tGran); tGran = setTimeout(() => { g.className = ''; }, 2000); } }
  }
  if (!Q.aviso) $('gran').className = '';
  primera = false;
  if (manda()) controles();
  segundos();
}
function letras(Q) {
  const c = $('abc'), solo = modo === 'solo', f = Q.fase; c.hidden = Q.r === 2 || f === 'frase';
  const puede = L => solo && (f === 'letra' ? !Q.letras.includes(L) && (Q.r === 0 || !VOCALES.includes(L)) : f === 'vocal' ? VOCALES.includes(L) && !Q.letras.includes(L) : f === 'elige' && !Q.letras.includes(L));
  const h = [...ABC].map(L => `<button data-l="${L}" class="${Q.letras.includes(L) ? 'ya' : Q.pide.includes(L) ? 'pide' : puede(L) ? 'toca' : ''}" ${puede(L) ? '' : 'disabled'} ${solo ? '' : 'tabindex="-1"'}>${L}</button>`).join('');
  if (c.dataset.h !== h) { c.dataset.h = h; c.innerHTML = h; }
}

/* ---------- reloj ---------- */
let reloj = null;
function segundos() {
  const r = manda() ? S?.reloj : reloj, q = r ? Math.max(0, r.fin - Date.now()) : 0;
  document.querySelectorAll('[data-seg]').forEach(x => { x.textContent = r ? q ? Math.ceil(q / 1000) : '¡Tiempo!' : x.dataset.seg; });
  if (r && !q && !r.ya) { r.ya = true; SON.fin(); }
  if (r && q && q < 5200 && Math.ceil(q / 1000) !== r.s) { r.s = Math.ceil(q / 1000); nota(700, .09, 0, 'square', .08); }
}
setInterval(segundos, 150);

/* ---------- presentador ---------- */
const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
let tPara = 0, proxima = 0, enviando = 0;
function refresca() { guarda(); pinta({ ...Reglas.publico(S), quien: mesa || '' }); envia(); }
function juega(a, x) {
  const antes = JSON.stringify(S);
  if (!haz(S, a, x)) return false;
  if (!['para', 'sale', 'pide'].includes(a)) { pasado.push(antes); if (pasado.length > 30) pasado.shift(); }
  if (a === 'gira') programa();
  if (S.fase === 'corre' && a !== 'sale') proxima = Date.now() + 1800;
  if (a === 'listo') arranca(SEG_FINAL);
  refresca(); return true;
}
function programa() { clearTimeout(tPara); tPara = setTimeout(() => juega('para'), S.giro.ms + 350); }
function arranca(seg) { S.reloj = { id: Date.now(), seg, fin: Date.now() + seg * 1000 }; }
setInterval(() => { if (manda() && S?.fase === 'corre' && Date.now() >= proxima) { proxima = Date.now() + 2300; juega('sale'); } }, 200);
function deshace() {
  const x = pasado.pop(); if (!x) return;
  clearTimeout(tPara); const seq = S.seq + 1; S = JSON.parse(x); Object.assign(S, { seq, aviso: null, reloj: null });
  if (W.m !== 'quieta') { W.m = 'quieta'; pend = null; }
  proxima = Date.now() + 2500; refresca();
}
const b = (a, t, c = '', x = '') => `<button data-a="${a}" ${x === '' ? '' : `data-x="${esc(x)}"`} class="${c}">${t}</button>`;
const teclas = f => `<div class="teclas">${[...ABC].map(L => `<button data-l="${L}" class="${S.pide.includes(L) ? 'pide' : ''}" ${f(L) ? '' : 'disabled'}>${L}</button>`).join('')}</div>`;
function controles() {
  const f = S.fase, solo = modo === 'solo', E = x => esc(Reglas.eq(S, x)?.n || ''), libre = L => !S.letras.includes(L); let h = '';
  const ver = solo ? b('ojo', 'Mantén presionado para ver la frase', 'menos') : '', juez = b('incorrecta', 'Incorrecta') + b('correcta', 'Correcta', 'si');
  if (f === 'inicio') h = b('ajustes', 'Equipos y temas') + b('empieza', 'Empezar el juego', 'si todo');
  else if (f === 'intro') h = b('empieza', 'Empezar la ronda', 'si todo');
  else if (f === 'girar') {
    const T = Reglas.conTurnos(S), g = Reglas.puedeGirar(S);
    h = (T ? b('resuelve', 'Quieren resolver', 'claro') : '') + (Reglas.puedeVocal(S) ? b('vocal', `Comprar vocal, ${VOCAL}`) : '') + (T ? b('pasa', 'Pasar turno') : '') + (g ? b('boton', solo ? 'Girar' : 'Girar por ellos') : '') + (T ? b('muestra', 'Mostrar la frase', 'menos') : '');
  } else if (f === 'letra') h = solo ? '' : teclas(L => libre(L) && (S.r === 0 || !VOCALES.includes(L)));
  else if (f === 'vocal') h = (solo ? '' : teclas(L => libre(L) && VOCALES.includes(L))) + b('vuelve', 'Mejor no', 'menos');
  else if (f === 'roba') h = S.eq.filter(e => e.id !== S.turno && e.p > 0).map(e => b('roba', `${esc(e.n)} (${num(e.p)})`, '', e.id)).join('');
  else if (f === 'reto') h = b('tiempo', S.reloj ? 'Reiniciar el tiempo' : `Iniciar ${RETOS[S.reto][1]} segundos`, 'claro todo') + b('nocumple', 'No lo lograron') + b('cumple', 'Lo lograron', 'si');
  else if (f === 'resolver') h = ver + juez + b('vuelve', 'Todavía no', 'menos');
  else if (f === 'corre') h = S.eq.filter(e => !S.fuera.includes(e.id)).map(e => b('grita', esc(e.n), 'claro', e.id)).join('') + b('muestra', 'Mostrar la frase', 'menos');
  else if (f === 'responde') h = ver + juez + b('vuelve', 'Me equivoqué de equipo', 'menos');
  else if (f === 'elige') h = (solo ? '' : teclas(libre)) + `<button data-a="listo" class="si todo" ${S.pide.length < 4 ? 'disabled' : ''}>${S.pide.length < 4 ? `Llevan ${S.pide.length} de 4 letras` : 'Mostrar letras e iniciar 30 segundos'}</button>`;
  else if (f === 'crono') h = ver + b('incorrecta', 'No la adivinaron') + b('correcta', 'Correcta', 'si') + b('tiempo', 'Reiniciar 30 segundos', 'menos');
  else if (f === 'frase') h = b('sigue', !Reglas.ultima(S) ? S.r === 5 ? 'Siguiente equipo' : 'Siguiente frase' : S.r < 5 ? `Ir a la ronda ${S.r + 2}: ${RONDAS[S.r + 1].n}` : 'Ver al ganador', 'si todo') + (Reglas.conTurnos(S) ? b('otra', 'Otra frase en esta ronda', 'menos') : '');
  else if (f === 'fin') h = b('nuevo', 'Jugar otra vez', 'si todo');
  if ($('ctl').dataset.h !== h) { $('ctl').dataset.h = h; $('ctl').innerHTML = h; }
  $('deshacer').disabled = !pasado.length;
  const s = $('secreto'); s.hidden = S.f < 0 || f === 'reto'; s.classList.remove('ver');
  if (S.f >= 0) { const [, d] = Reglas.ficha(S.f); s.innerHTML = `<p>${esc(Reglas.tema(S.f))}${d ? ', ' + esc(d) : ''}</p><div>${[...Reglas.texto(S.f)].map((c, i) => Reglas.visto(S, c, i) ? esc(c) : `<s>${c}</s>`).join('')}</div>${S.fase === 'frase' ? '' : '<p>En rosado, lo que falta por salir. No la digas.</p>'}`; }
  const [x, y] = toca1(P), av = P.aviso && P.aviso.k !== 'cae' && f !== 'frase' && flash(P);
  $('dice').hidden = ['inicio', 'intro', 'fin', 'reto'].includes(f);
  $('dice').innerHTML = `<b>${x}</b><span>${av && f === 'girar' ? `${av[0]}${av[1] ? ', ' + av[1] : ''}. ` : ''}${f === 'girar' && P.gira ? mesa ? 'Que giren la ruleta en la pantalla, o gírala tú aquí abajo.' : 'Desliza la ruleta con el dedo.' : y}</span>`;
}
let apreta = 0;
$('ctl').addEventListener('pointerdown', e => { const x = e.target.closest('[data-a]'); if (x?.dataset.a === 'ojo') { $('secreto').classList.add('ver'); } else apreta = performance.now(); });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('ctl').addEventListener(ev, () => $('secreto').classList.remove('ver'));
document.addEventListener('contextmenu', e => { if (e.target.closest('#ctl,#zona')) e.preventDefault(); });
$('ctl').addEventListener('click', e => {
  const x = e.target.closest('button'); if (!x || !S) return;
  if (x.dataset.l) return tecla(x.dataset.l);
  const a = x.dataset.a;
  if (a === 'ojo') return;
  if (a === 'ajustes') return abreAjustes();
  if (a === 'nuevo') return nuevo();
  if (a === 'tiempo') { arranca(S.fase === 'reto' ? RETOS[S.reto][1] : SEG_FINAL); S.seq++; return refresca(); }
  if (a === 'cumple' || a === 'nocumple') return juega('cumple', a === 'cumple');
  if (a === 'boton') { if (!toca()) return; const t = performance.now(); return lanza((.6 + Azar.entero(1000) / 1000) * (Azar.entero(4) ? 1 : -1), [e.clientX, e.clientY, e.timeStamp, t, t - apreta]); }
  juega(a, x.dataset.x === undefined ? undefined : +x.dataset.x);
});
function tecla(L) { juega({ letra: 'letra', vocal: 'compra', elige: 'pide' }[S.fase] || '', L); }
$('abc').addEventListener('click', e => { const x = e.target.closest('[data-l]'); if (x && modo === 'solo') tecla(x.dataset.l); });
addEventListener('keydown', e => { if (!manda() || !S || $('aj').open || document.querySelector('#sala') || e.metaKey || e.ctrlKey || e.altKey) return; const L = e.key.toUpperCase(); if (L.length === 1 && ABC.includes(L)) tecla(L); });
$('deshacer').onclick = deshace;

/* ---------- ajustes ---------- */
function abreAjustes() { pintaAjustes(); $('nuevo').textContent = 'Juego nuevo'; $('aj').showModal(); }
function pintaAjustes() {
  const fijo = S.r === 5 && !['intro', 'fin'].includes(S.fase); // en la final el orden de equipos ya está echado
  $('ajEq').innerHTML = S.eq.map(e => `<div class="eqs"><input data-n="${e.id}" maxlength="16" aria-label="Nombre del equipo" value="${esc(e.n)}"><button data-p="-100" data-i="${e.id}" aria-label="Quitar 100 puntos">−</button><span>${e.p < 0 ? '−' : ''}${num(e.p)}</span><button data-p="100" data-i="${e.id}" aria-label="Sumar 100 puntos">+</button><button data-q="${e.id}" aria-label="Quitar equipo" ${S.eq.length < 3 || fijo ? 'disabled' : ''}>✕</button></div>`).join('');
  $('mas').disabled = S.eq.length > 5 || fijo;
  $('ajTemas').innerHTML = FRASES.map(([n], i) => `<button data-t="${i}" aria-pressed="${S.temas.includes(i)}">${esc(n)}</button>`).join('');
  $('ajRondas').innerHTML = RONDAS.map((r, i) => `<button data-r="${i}" aria-pressed="${S.fase !== 'inicio' && S.r === i}">${i + 1}. ${r.n}</button>`).join('');
}
const cambia = f => { f(); S.seq++; refresca(); };
$('ajEq').oninput = e => { const x = Reglas.eq(S, +e.target.dataset.n); if (x) cambia(() => { x.n = e.target.value.trim().slice(0, 16) || 'Equipo ' + x.id; }); };
$('ajEq').onclick = e => {
  const x = e.target.closest('button'); if (!x) return;
  if (x.dataset.p) cambia(() => { const q = Reglas.eq(S, +x.dataset.i); q.p = Math.max(0, q.p + +x.dataset.p); });
  if (x.dataset.q) cambia(() => {
    const id = +x.dataset.q; pasado = [];
    if (S.turno === id || S.grita === id) { const i = S.eq.findIndex(q => q.id === id); S.turno = S.turno === id ? S.eq[(i + 1) % S.eq.length].id : S.turno; if (S.grita === id) { S.grita = 0; S.fase = 'corre'; } else if (['gira', 'letra', 'vocal', 'roba', 'reto', 'resolver'].includes(S.fase)) { clearTimeout(tPara); S.fase = 'girar'; } }
    S.eq = S.eq.filter(q => q.id !== id); S.fuera = S.fuera.filter(q => q !== id); S.orden = S.orden.filter(q => q !== id); S.sale = 0; S.aviso = null;
  });
  pintaAjustes();
};
$('mas').onclick = () => { cambia(() => { const id = Math.max(...S.eq.map(e => e.id)) + 1; S.eq.push({ id, n: 'Equipo ' + (S.eq.length + 1), p: 0, b: 0 }); }); pintaAjustes(); };
$('ajTemas').onclick = e => { const x = e.target.closest('button'); if (!x) return; const t = +x.dataset.t; if (S.temas.includes(t) && S.temas.length < 4) return; cambia(() => { S.temas = S.temas.includes(t) ? S.temas.filter(i => i !== t) : [...S.temas, t].sort((a, c) => a - c); }); pintaAjustes(); };
$('ajRondas').onclick = e => { const x = e.target.closest('button'); if (!x) return; clearTimeout(tPara); juega('ronda', +x.dataset.r); $('aj').close(); };
$('ajustes').onclick = abreAjustes; $('cierra').onclick = () => $('aj').close();
$('nuevo').onclick = e => { if (e.target.textContent === 'Juego nuevo') e.target.textContent = '¿Borrar los puntos?'; else { nuevo(); $('aj').close(); } };
function nuevo() { clearTimeout(tPara); pasado = []; S = Reglas.nueva(S?.eq, { ...S, seq: (S?.seq || 0) + 1 || undefined }); refresca(); }

/* ---------- conexión (lib/sala.js) ----------
   El presentador manda lo que se ve, sin la frase. La pantalla solo contesta con el gesto de la ruleta. */
function envia() { if (pre() && room && !enviando) enviando = setTimeout(() => { enviando = 0; if (pre() && S) room.emit('st', { ...Reglas.publico(S), quien: mesa || '' }).catch(() => {}); }, 30); }
setInterval(() => { if (pre()) envia(); }, 2500);
function recibe(d) {
  const Q = pan() && Reglas.limpiaPublico(d); if (!Q) return;
  if (Q.reloj) { if (reloj?.id !== Q.reloj.id) reloj = { id: Q.reloj.id, fin: Date.now() + Q.reloj.queda, ya: Q.reloj.queda <= 0 }; } else reloj = null;
  document.body.classList.remove('espera');
  if (P && !pend && Q.seq === P.seq && Q.quien === P.quien) return; // repetido: ya está en pantalla
  pinta(Q);
}
const rol = p => p?.presence?.role;
function gente(l) {
  const a = (Array.isArray(l) ? l : []).filter(p => !p.sameTab), pres = a.filter(p => rol(p) === 'presentador'), pant = a.filter(p => rol(p) === 'pantalla'), otro = '¡Hay otro presentador! Cambien el código';
  // La pantalla obedece al primer presentador que llegó; el presentador solo acepta giros de la primera pantalla.
  if (!pres.some(p => p.peer === jefe)) jefe = pres[0]?.peer ?? null;
  const m = mesa; if (!pant.some(p => p.peer === mesa)) mesa = pant[0]?.peer ?? null;
  const cod = 'Código: ' + (room?.codigo || ''), lleno = room?.motivo === 'lleno' && 'Sala llena: usen otro código';
  if (pre()) { cartel(pres.length ? otro : pant.length ? 'Conectada' : lleno || 'Buscando pantalla. ' + cod, pant.length && !pres.length); if (m !== mesa && S) refresca(); }
  if (pan()) {
    $('esperaTxt').textContent = pres.length > 1 ? otro : pres.length ? 'Conectado. Ya casi.' : lleno || `En tu iPhone abre esta misma página, toca Presentador y escribe el código ${room?.codigo || ''}.`;
    // Con el juego ya en pantalla, un corte no la borra: se queda el tablero y un aviso arriba mientras vuelve.
    if (!pres.length && !P) document.body.classList.add('espera');
    reco(!pres.length && P ? 'Reconectando con el presentador… ' + cod : '');
  }
}
const reco = t => { const r = $('reco'); if (r) { r.textContent = t; r.hidden = !t; } }; // si el navegador guardó la página vieja, no hay aviso pero el juego sigue
const cartel = (t, ok) => { $('conn').textContent = t; $('conn').classList.toggle('ok', !!ok); if (pan()) $('esperaTxt').textContent = t; };
function hola() { if (!room) return; room.presence({ role: modo }).catch(() => {}); if (pan()) room.emit('need', 1).catch(() => {}); envia(); }
(async () => {
  await 0;
  while (!pan() && !pre()) await new Promise(r => addEventListener('hashchange', () => setTimeout(r), { once: true }));
  try { room = await Sala.abrir(); } catch (e) {}
  if (!room) return cartel('Sin conexión: recarga para poner el código');
  room.on('st', m => { if (m.peer === jefe) recibe(m.data); });
  room.on('need', () => envia());
  room.on('giro', m => {
    const d = m.data; if (!pre() || !S || m.peer !== mesa || !d || typeof d.g !== 'string' || !/^[0-9a-f]{64}$/.test(d.g) || !Number.isFinite(d.v) || !d.v || d.seq !== S.seq) return;
    sortea(d.g, Math.sign(d.v) * Math.min(V_MAX, Math.max(V_MIN, Math.abs(d.v))), d.seq);
  });
  room.onPeers(c => { gente(c.peers); envia(); });
  room.onConnection(ok => { if (ok) { hola(); gente(room.peers()); } else { cartel('Conectando…'); if (pan() && P) reco('Reconectando con el presentador… Código: ' + room.codigo); } });
  hola();
})();
$('begin').onclick = () => { suena(); document.body.classList.add('on'); luz(); acomoda(); }; // sin pantalla completa: en el iPad, deslizar hacia abajo la cierra, y aquí se desliza para girar

/* ---------- modos ---------- */
function ruta() {
  const h = location.hash.slice(1); modo = ['pantalla', 'presentador', 'solo'].includes(h) ? h : 'menu';
  document.body.dataset.v = modo; document.body.classList.toggle('espera', pan()); reco(''); if ($('aj').open) $('aj').close();
  clearTimeout(tPara); primera = true; pasado = []; $('panel').dataset.h = '';
  if (manda()) {
    if (!S) try { S = Reglas.limpia(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
    if (!S) S = Reglas.nueva();
    if (S.fase === 'gira') haz(S, 'para');
    proxima = Date.now() + 4000; acomoda(); refresca();
  } else { S = null; P = null; reloj = null; }
  hola();
  if (room) gente(room.peers());
}
addEventListener('hashchange', ruta);
ruta();
}
