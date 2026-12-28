{
const $ = i => document.getElementById(i), { escenarios, grupos } = Cartas, R = Reglas;
let C = escenarios[0].C;
const frase = t => `Fue ${C[t[0]].f}, ${C[t[1]].f}, ${C[t[2]].f}`;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const COL = ['#ff8a5c', '#5cc8e8', '#ffd23f', '#e07be0', '#8fdc6a', '#a9b4ff'];
const eq = (t, i) => `<b class="eq" style="background:${COL[i]}"></b>${esc(t.name)}`;
const carta = (c, tag = 'div', at = '', cl = '', x = '') => `<${tag} class="carta ${cl}" ${at}>${C[c].svg}${x}<span>${C[c].n}</span></${tag}>`;
const pone = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
const hist = P => P.hist.map(h => `<li><b>${eq(P.teams[h.t], h.t)}</b>${h.acusa ? 'Acusó: ' : ''}${frase(h.sus)}. ${h.acusa ? (h.ok ? '¡Acertó!' : 'Falló.') : h.por < 0 ? 'Nadie enseñó.' : 'Enseñó el equipo ' + esc(P.teams[h.por].name) + '.'}</li>`).join('');

let ac;
const nota = (f, t = 0, d = .18, tipo = 'triangle') => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(.25, a + .02); g.gain.exponentialRampToValueAtTime(.0001, a + d); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + d + .05); };
const suena = k => ({ turno: () => [523, 659].forEach((f, i) => nota(f, i * .12)), pregunta: () => [330, 311, 294].forEach((f, i) => nota(f, i * .14)), carta: () => nota(880, 0, .12), mal: () => [220, 165].forEach((f, i) => nota(f, i * .25, .4, 'sawtooth')), gana: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, i * .14, .3)) })[k]?.();
const despierta = () => { try { ac ??= new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch (e) {} luz(); };
const luz = () => { try { navigator.wakeLock?.request('screen').catch(() => {}); } catch (e) {} };
document.addEventListener('visibilitychange', () => { if (!document.hidden && room) luz(); });

function pregunta(t, p, cs, si, fn) {
  $('cT').textContent = t; $('cP').textContent = p; $('cSi').textContent = si;
  $('cC').innerHTML = cs.map(c => carta(c)).join('');
  $('cSi').onclick = () => { $('conf').close(); fn(); };
  $('conf').showModal();
}
$('cNo').onclick = () => $('conf').close();
const raiz = document.documentElement;
// Pone las cartas, los colores y el edificio de un escenario.
function escenario(i) {
  if (raiz.dataset.esc === String(i)) return;
  const e = escenarios[i]; C = e.C; raiz.dataset.esc = i;
  ['--wall', '--deep', '--peach'].forEach((v, k) => raiz.style.setProperty(v, e.color[k]));
  $('cuartos').innerHTML = $('cuartos2').innerHTML = [6, 7, 11, 8, 9, 10].map(c => C[c].svg).join('');
}
escenario(0);

let room;
async function entraSala(rol) {
  despierta();
  try { room = await Sala.abrir({ rol, recuerda: rol === 'invitado' }); } catch (e) { room = null; }
  if (room) $('menu').hidden = true;
  return room;
}

/* ---------- Mesa ---------- */
$('soyMesa').onclick = async () => {
  if (!await entraSala('anfitrion')) return;
  $('mesa').hidden = false;
  const memoria = R.limpiaMemoria(lee('tesoroSoluciones', []));
  const sigue = i => (i + 1) % R.ESCENARIOS;
  let G = lee('tesoroMesa3', null), linea = new Set(), ok = false, ultimo = '';
  if (!Array.isArray(G?.teams) || !Array.isArray(G.usa) || !escenarios[G.esc]) G = R.nueva();
  $('cod').textContent = room.codigo;
  // La mano de cada equipo viaja solo a su celular. Los avisos se juntan para que nadie pueda saturar a los demás.
  let aviso = 0;
  const reparteAvisos = () => {
    aviso = 0;
    room.emit('mesa', R.publico(G));
    G.teams.forEach(t => room.emit('mano', { id: G.id, seq: G.seq, ...R.privado(G, t.pid) }, t.pid));
  };
  const manda = () => { aviso ||= setTimeout(reparteAvisos, 80); };
  const cambia = () => { guarda('tesoroMesa3', G); manda(); pinta(); };
  // `peer` es la identidad que la sala ya comprobó: cada celular solo puede jugar por su equipo.
  room.on('hola', ({ data: d, peer: pid }) => {
    if (typeof d?.name !== 'string') return;
    const name = d.name.trim().slice(0, 14) || 'Equipo', t = G.teams.find(t => t.pid === pid);
    if (t) { if (G.fase === 'sala' && t.name !== name) { t.name = name; G.seq++; cambia(); } else manda(); }
    else if (G.fase === 'sala' && G.teams.length < 6) { G.teams.push({ pid, name, cards: [], out: false }); G.seq++; suena('carta'); cambia(); }
    else manda();
  });
  room.on('jugada', ({ data: d, peer: pid }) => { if (R.juega(G, pid, d)) cambia(); else manda(); });
  room.onPeers(({ peers }) => { linea = new Set(peers.map(p => p.peer)); pinta(); });
  room.onConnection(v => { ok = v; pinta(); if (v) manda(); });
  setInterval(manda, 2000);

  $('mFacil').onclick = () => { G.modo = 'facil'; G.seq++; cambia(); };
  $('mDet').onclick = () => { G.modo = 'detective'; G.seq++; cambia(); };
  $('lista').onclick = e => { const b = e.target.closest('button'); if (b) { G.teams.splice(+b.dataset.i, 1); G.seq++; cambia(); } };
  $('reparte').onclick = () => { despierta(); if (R.reparte(G, memoria)) { guarda('tesoroSoluciones', memoria); cambia(); } };
  $('otroEsc').onclick = () => { G.esc = sigue(G.esc); G.seq++; cambia(); };
  $('salta').onclick = () => {
    const m = G.fase === 'muestra', t = G.teams[m ? G.resp : G.turno].name, s = G.seq;
    pregunta(m ? `¿Enseñar por el equipo ${t}?` : `¿Saltar al equipo ${t}?`, m ? 'El juego enseña una de sus cartas al azar.' : 'Pierde este turno y sigue el próximo equipo.', [], m ? 'Enseñar' : 'Saltar', () => { if (s === G.seq && R.salta(G)) cambia(); });
  };
  $('otra').onclick = () => {
    const f = () => { const s = G.seq + 1; G = R.nueva(G.teams, G.modo, sigue(G.esc)); G.seq = s; cambia(); };
    G.fase === 'fin' ? f() : pregunta('¿Empezar otra partida?', `Se pierde la partida actual. Los equipos se quedan y pasan a ${escenarios[sigue(G.esc)].donde}.`, [], 'Nueva partida', f);
  };

  function pinta() {
    escenario(G.esc);
    const s = G.fase === 'sala', P = R.publico(G), T = G.teams, y = T[G.turno];
    $('redM').textContent = ok ? '' : room.motivo === 'ocupado' ? 'Otra mesa ya usa este código. Recarguen y pongan otro.' : 'Conectando…';
    $('lobby').hidden = !s; $('ronda').hidden = $('todas').hidden = $('otra').hidden = s;
    $('salta').hidden = s || G.fase === 'fin'; $('salta').textContent = G.fase === 'muestra' ? 'Enseñar por ellos' : 'Saltar turno';
    if (s) {
      $('escN').textContent = escenarios[G.esc].n; $('escI').textContent = escenarios[G.esc].intro;
      pone($('lista'), T.map((t, i) => `<button data-i="${i}" aria-label="Quitar a ${esc(t.name)}">${eq(t, i)} ✕</button>`).join('') || '<p>Todavía no hay equipos. Se necesitan de 2 a 6.</p>');
      $('mFacil').setAttribute('aria-pressed', G.modo === 'facil'); $('mDet').setAttribute('aria-pressed', G.modo !== 'facil');
      $('reparte').disabled = T.length < 2;
      return;
    }
    let h, p, tr = G.sus;
    if (G.fase === 'turno') { h = `Turno de ${esc(y.name)}`; p = 'Escojan en su celular a quién investigar.'; if (G.acus) p = `El equipo ${esc(T[G.acus.t].name)} acusó y falló. Ya no puede acusar.`; }
    if (G.fase === 'muestra') { h = frase(G.sus); p = `El equipo ${esc(T[G.resp].name)} tiene al menos una. Le toca enseñarla en secreto.`; }
    if (G.fase === 'visto') { h = frase(G.sus); p = G.resp < 0 ? '¡Nadie enseñó ninguna carta!' : `El equipo ${esc(T[G.resp].name)} le enseñó una carta al equipo ${esc(y.name)}.`; }
    if (G.fase === 'fin') { tr = G.sol; h = G.gana < 0 ? 'El ladrón se escapó' : `¡Ganó el equipo ${esc(T[G.gana].name)}!`; p = (G.gana < 0 ? 'Nadie acertó. ' : '') + frase(G.sol) + '.'; }
    pone($('esc'), `<h1>${h}</h1><div class="trio">${tr ? tr.map(c => carta(c)).join('') : grupos.map(g => `<div class="carta vacia">${g}</div>`).join('')}</div><p>${p}</p>${G.pasan.length && G.resp >= 0 ? `<p>Sin ninguna de las tres: ${G.pasan.map(i => esc(T[i].name)).join(', ')}.</p>` : ''}`);
    pone($('equipos'), T.map((t, i) => `<div class="${i === G.turno && G.fase !== 'fin' ? 'va' : ''} ${t.out ? 'out' : ''}"><span>${eq(t, i)}</span><small>${!linea.has(t.pid) ? 'Sin conexión' : t.out ? 'Ya no acusa' : t.cards.length + ' cartas'}</small></div>`).join(''));
    pone($('histM'), hist(P) || '<li>Aquí irán quedando las preguntas de todos.</li>');
    const n = G.usa; $('todas').style.gridTemplateColumns = innerWidth > 760 ? `repeat(${innerWidth > 1000 ? n.length : n.length < 18 ? 6 : 9},minmax(0,1fr))` : '';
    pone($('todas'), n.map(c => carta(c)).join(''));
    const k = G.id + G.fase + G.seq;
    if (ultimo && k !== ultimo) suena(G.fase === 'fin' ? (G.gana < 0 ? 'mal' : 'gana') : G.fase === 'turno' ? (G.acus && !G.sus ? 'mal' : 'turno') : G.fase === 'muestra' ? 'pregunta' : 'carta');
    ultimo = k;
  }
  addEventListener('resize', pinta);
  pinta();
};

/* ---------- Celular ---------- */
$('soyEquipo').onclick = async () => {
  if (!await entraSala('invitado')) return;
  $('cel').hidden = false;
  const pid = room.yo;
  let name = '', P = null, H = null, sel = [-1, -1, -1], tab = 'jugada', acuso = false, tapa = false, notas = {}, partida = 0, visto = 0, enviado = -1, antes = '', estaba = false;
  $('nombre').value = lee('tesoroNombre', '');
  const hola = () => name && room.emit('hola', { name });
  const yo = () => P ? P.teams.findIndex(t => t.pid === pid) : -1;
  room.onConnection(ok => { $('redC').textContent = ok ? '' : 'Conectando…'; if (ok) hola(); });
  setInterval(() => { if (yo() < 0) hola(); if (Date.now() - visto > 7000) $('redC').textContent = room.motivo === 'lleno' ? 'La sala está llena' : 'Buscando la mesa…'; }, 2000);
  $('entra').onsubmit = e => { e.preventDefault(); const v = $('nombre').value.trim(); if (!v) return $('nombre').focus(); name = v; guarda('tesoroNombre', v); $('nombre').blur(); hola(); pinta(); };
  room.on('mesa', ({ data, anfitrion }) => {
    const p = anfitrion && R.limpiaPublico(data); if (!p) return;
    visto = Date.now(); $('redC').textContent = ''; P = p;
    if (yo() >= 0) estaba = true;
    else if (estaba && P.fase === 'sala') { estaba = false; name = ''; $('entraP').textContent = 'La mesa sacó a este equipo. Si fue un error, entren otra vez.'; }
    if (yo() >= 0 && !name) name = P.teams[yo()].name;
    if (P.id !== partida) { partida = P.id; const g = lee('tesoroNotas', {}); notas = g.id === partida ? g.n : {}; sel = [-1, -1, -1]; H = null; tab = 'jugada'; }
    pinta();
  });
  room.on('mano', ({ data, anfitrion }) => {
    const d = anfitrion && R.limpiaPrivado(data);
    if (!d || !P || d.id !== P.id) return;
    H = d;
    let c = 0; const fija = x => { if (x >= 0 && notas[x] !== 'x') { notas[x] = 'x'; c = 1; } };
    if (P.modo === 'facil') { H.cards.forEach(fija); fija(H.carta); }
    else if (!notas.lista) { H.cards.forEach(fija); notas.lista = 1; c = 1; }
    if (c) guarda('tesoroNotas', { id: partida, n: notas });
    pinta();
  });
  const juega = j => { if (enviado === P.seq) return; const s = enviado = P.seq; room.emit('jugada', { ...j, seq: s }); setTimeout(() => { if (P.seq === s) { enviado = -1; pinta(); } }, 3000); pinta(); };

  function pinta() {
    if (P) escenario(P.esc);
    const i = yo(), dentro = !!P && i >= 0 && P.fase !== 'sala';
    $('yoSoy').innerHTML = i >= 0 ? eq(P.teams[i], i) : esc(name);
    $('entra').hidden = !!name; $('tabs').hidden = !dentro;
    $('jugada').hidden = !name || (dentro && tab !== 'jugada'); $('libreta').hidden = !dentro || tab !== 'libreta';
    document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tab));
    if (!name) return;
    if (!dentro) return pone($('jugada'), `<div class="aviso"><h1>${!P ? 'Buscando la mesa' : i >= 0 ? escenarios[P.esc].n : P.fase === 'sala' && P.teams.length < 6 ? 'Entrando…' : P.fase === 'sala' ? 'La mesa está llena' : 'Hay una partida en curso'}</h1><p>${!P ? 'Revisen que el iPad esté abierto en Mesa y que el código sea el mismo.' : i >= 0 ? escenarios[P.esc].intro + ' Cuando la mesa reparta, aquí verán sus cartas. Que nadie más las vea.' : P.fase === 'sala' ? 'Pueden jugar hasta 6 equipos.' : 'Entrarán solos cuando empiece la próxima.'}</p></div>`);
    if (!H) return pone($('jugada'), '<div class="aviso"><h1>Repartiendo…</h1></div>');
    const T = P.teams, mio = P.turno === i, espera = enviado === P.seq ? 'disabled' : '', fresco = H.seq === P.seq;
    const elige = () => `${R.cartas(P).map((g, k) => `<h3>${grupos[k]}</h3><div class="g3">${g.map(c => carta(c, 'button', `data-sel="${c}" aria-pressed="${sel[k] === c}"`, notas[c] === 'x' ? 'x' : '')).join('')}</div>`).join('')}<div class="barra">${acuso || P.fase === 'visto' ? `<button class="go" data-a="acusa" ${sel.includes(-1) ? 'disabled' : espera}>Acusar</button><button data-a="noacusa">Volver</button>` : `<button class="claro" data-a="pregunta" ${sel.includes(-1) ? 'disabled' : espera}>Preguntar</button><button class="go" data-a="acusar" ${sel.includes(-1) ? 'disabled' : espera}>Acusar</button>`}</div>`;
    let h = '';
    if (P.fase === 'fin') h = `<div class="aviso"><h1>${P.gana === i ? '¡Resolvieron el caso!' : P.gana < 0 ? 'El ladrón se escapó' : `Ganó el equipo ${esc(T[P.gana].name)}`}</h1><p>${frase(P.sol)}.</p><div class="g3" style="margin-top:14px">${P.sol.map(c => carta(c)).join('')}</div></div>`;
    else if (P.fase === 'muestra' && P.resp === i && fresco) h = `<div class="aviso"><h1>Enseñen una carta</h1><p>Solo la verá el equipo ${esc(T[P.turno].name)}. Toquen cuál:</p><div class="g3" style="margin-top:14px">${H.opciones.map(c => carta(c, 'button', `data-muestra="${c}" ${espera}`)).join('')}</div></div>`;
    else if (mio && P.fase === 'turno') h = `<h1>¡Es su turno!</h1><p>Escojan una carta de cada grupo.</p>${elige()}`;
    else if (mio && P.fase === 'visto' && acuso) h = `<h1>¿A quién acusan?</h1><p>Si fallan, ya no podrán volver a acusar.</p>${elige()}`;
    else if (mio && P.fase === 'visto' && fresco) h = `<div class="aviso">${H.carta >= 0 ? `<h1>Carta del equipo ${esc(T[P.resp].name)}</h1><div class="una">${carta(H.carta)}</div><p>${P.modo === 'facil' ? 'Ya quedó tachada en su libreta: no es parte del misterio.' : 'No es parte del misterio. Márquenla en su libreta.'}</p>` : '<h1>Nadie enseñó nada</h1><p>Ningún otro equipo tiene esas cartas. ¿Las tienen ustedes, o son la solución?</p>'}<button class="claro" data-a="pasa" ${espera}>Terminar turno</button><button class="go" data-a="abreacusa">Quiero acusar</button></div>`;
    else if (mio) h = `<div class="aviso"><h1>Esperen un momento</h1><p>${P.resp >= 0 ? 'El equipo ' + esc(T[P.resp].name) + ' está escogiendo qué carta enseñarles.' : ''}</p></div>`;
    else h = `<div class="aviso"><h1>Turno de ${esc(T[P.turno].name)}</h1><p>${P.sus ? frase(P.sus) + '.' : 'Pongan atención a lo que pregunte.'}</p>${T[i].out ? '<p>Ustedes ya no pueden acusar, pero sigan enseñando cartas.</p>' : ''}</div>`;
    h += `<h3>Sus cartas secretas</h3>${tapa ? '' : `<div class="mano">${H.cards.map(c => carta(c)).join('')}</div>`}<button data-a="tapa" style="margin-top:10px">${tapa ? 'Ver mis cartas' : 'Ocultar mis cartas'}</button>${P.hist.length ? `<h3>Lo que han preguntado</h3><ul class="hist">${hist(P)}</ul>` : ''}`;
    pone($('jugada'), h);
    pone($('libreta'), `<h1>Libreta</h1><p>${P.modo === 'facil' ? 'Se tacha sola con las cartas que ven. ' : 'Solo sus cartas ya están tachadas. '}Toquen para poner ✕, ? o borrar.</p>${R.cartas(P).map((g, k) => `<h3>${grupos[k]}</h3><div class="g3">${g.map(c => carta(c, 'button', `data-nota="${c}"`, notas[c] === 'x' ? 'x' : '', notas[c] === 'x' ? '<i>✕</i>' : notas[c] === 'd' ? '<i class="d">?</i>' : '')).join('')}</div>`).join('')}`);
    const k = P.id + P.fase + P.turno + P.resp;
    if (k !== antes) { if (P.fase !== 'visto') acuso = false; if (P.fase === 'turno') sel = [-1, -1, -1]; if ((mio && P.fase === 'turno') || (P.fase === 'muestra' && P.resp === i)) { tab = 'jugada'; suena('turno'); try { navigator.vibrate?.(200); } catch (e) {} } antes = k; scrollTo(0, 0); $('conf').open && $('conf').close(); pinta(); }
  }
  $('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; scrollTo(0, 0); pinta(); } };
  $('libreta').onclick = e => {
    const b = e.target.closest('[data-nota]'); if (!b) return;
    const c = +b.dataset.nota;
    if (H.cards.includes(c)) return;
    notas[c] = notas[c] === 'x' ? 'd' : notas[c] === 'd' ? '' : 'x';
    guarda('tesoroNotas', { id: partida, n: notas }); pinta();
  };
  $('jugada').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.a;
    if (b.dataset.sel) { const c = +b.dataset.sel, g = Math.floor(c / 6); sel[g] = sel[g] === c ? -1 : c; }
    else if (b.dataset.muestra) return juega({ tipo: 'muestra', carta: +b.dataset.muestra });
    else if (a === 'pregunta') return juega({ tipo: 'pregunta', trio: sel });
    else if (a === 'pasa') return juega({ tipo: 'pasa' });
    else if (a === 'abreacusa') { acuso = true; sel = [-1, -1, -1]; scrollTo(0, 0); }
    else if (a === 'noacusa') { acuso = false; scrollTo(0, 0); }
    else if (a === 'acusar' || a === 'acusa') return pregunta('¿Seguros?', `${frase(sel)}. Si fallan, ya no podrán volver a acusar.`, sel, 'Sí, acusar', () => juega({ tipo: 'acusa', trio: sel }));
    else if (a === 'tapa') tapa = !tapa;
    pinta();
  };
  pinta();
};
}
