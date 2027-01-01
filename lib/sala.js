// Sala: conecta dos o más aparatos que escriben el mismo código.
// Usa PeerJS (WebRTC). El primero en entrar es el anfitrión y reparte los mensajes a los demás.
// Uso: <script src="../lib/sala.js" data-juego="nombre" data-max="4"></script> y luego: const room = await Sala.abrir()
//   Sala.abrir({rol:'anfitrion'}) siempre es el centro: los invitados solo hablan con él y no se ven entre ellos
//   Sala.abrir({rol:'invitado'}) nunca es el centro; {recuerda:true} conserva la identidad aunque se cierre la página
//   room.yo                      mi identidad; room.codigo, el código escrito; room.motivo, 'lleno' | 'ocupado' | ''
//   room.emit(tema, datos)       manda un mensaje a los demás
//   room.emit(tema, datos, id)   solo a ese aparato (nada más el anfitrión puede)
//   room.on(tema, fn)            fn({data, peer, anfitrion, sameTab:false})
//   room.presence(cambios)       actualiza mi estado, que todos ven
//   room.peers()                 [{peer, sameTab, presence}], me incluye a mí
//   room.onPeers(fn)             fn({peers, joined}) cuando algo cambia
//   room.onConnection(fn)        fn(true|false)
//
// Seguridad (todo lo que llega de otro aparato puede venir de un extraño):
//   - La identidad es la huella SHA-256 de una llave secreta. Solo el anfitrión ve la llave y la comprueba,
//     así que `peer` es de fiar: nadie puede hablar en nombre de otro.
//   - `data` NO es de fiar: cada juego la revisa antes de usarla.
//   - Hay tope de aparatos, de tamaño y de mensajes por segundo.
{
const yoScript = document.currentScript, juego = yoScript.dataset.juego, esperaModo = 'esperaModo' in yoScript.dataset;
const MAX = +yoScript.dataset.max || 6;                           // aparatos por sala, contando al anfitrión
const LARGO = 17000, VENTANA = 4000, POR_VENTANA = 120, SIN_NOMBRE = 4; // límites por conexión
const VIVO = 12000;   // sin noticias de un aparato en este tiempo, se da por caído
const SOLO = 25000;   // anfitrión sin nadie: vuelve a anotarse en el servidor por si el servidor ya lo olvidó
const REFRESCA = 45000; // anfitrión con gente: renueva su anotación, sin soltar a nadie, para que siempre lo encuentren
const opciones = {}; // servidor público de PeerJS
// Errores del servidor de PeerJS. Ese servidor solo sirve para encontrarse: los aparatos ya conectados hablan directo
// y no deben cortarse cuando él se cae o cierra el canal, cosa que pasa seguido.
const DEL_SERVIDOR = ['network', 'socket-error', 'socket-closed', 'server-error', 'disconnected', 'unavailable-id'];
const CODIGO = 'juegosFamiliaCodigo';
const limpia = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const bytes = s => new TextEncoder().encode(s);
const azar = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const plano = d => d && typeof d === 'object' && !Array.isArray(d) ? d : {};

const PALABRAS = ['tamal', 'ponche', 'barrilete', 'marimba', 'quetzal', 'jocote', 'atol', 'chuchito', 'rellenito', 'trompo', 'hamaca', 'volcan', 'tortilla', 'elote', 'champurrada', 'shuco', 'cohete', 'capirucho', 'yoyo', 'comal', 'guitarra', 'tostada', 'mango', 'nance', 'piloy', 'pepian', 'tejado', 'farol', 'canoa', 'colibri'];
const facil = c => {
  const n = c.replace(/\D/g, '');
  return c.replace(/\d/g, '').length < 3 || n.length < 3 || /^(\d)\1+$/.test(n) || '01234567890'.includes(n) || '09876543210'.includes(n) || /^20[23]\d$/.test(n);
};
const inventa = () => { let c; do c = PALABRAS[azar(PALABRAS.length)] + String(azar(10000)).padStart(4, '0'); while (facil(c)); return c; };

function pideCodigo() {
  return new Promise(listo => {
    const d = document.createElement('dialog');
    d.innerHTML = `<style>
#sala{border:0;border-radius:24px;padding:24px 20px;width:min(92vw,420px);background:#fff;color:#1b1b2b;font:600 17px/1.4 system-ui,sans-serif;text-align:center}
#sala::backdrop{background:#000b}#sala h2{margin:0 0 6px;font-size:26px;line-height:1.15}#sala p{margin:0 0 14px}
#sala input{width:100%;font:800 28px system-ui,sans-serif;text-align:center;padding:12px;border:3px solid #1b1b2b;border-radius:16px;background:#fff;color:#1b1b2b}
#sala button{width:100%;min-height:56px;margin-top:10px;border:0;border-radius:16px;font:800 20px system-ui,sans-serif;background:#1b1b2b;color:#fff;cursor:pointer}
#sala button[type=button]{background:none;color:#1b1b2b;font-size:16px;min-height:44px}#sala #salaInventa{box-shadow:inset 0 0 0 2px #1b1b2b}#sala .mal{color:#b3140f;min-height:1.4em;margin:6px 0 0}
</style><form><h2>Código de la sala</h2><p>Una palabra con 3 números o más. Escriban la misma en todos los aparatos.</p>
<input id="salaCodigo" aria-label="Código de la sala" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false">
<p class="mal" role="alert"></p><button type="button" id="salaInventa">Inventar uno</button><button>Conectar</button><button type="button" id="salaNo">Ahora no</button></form>`;
    d.id = 'sala';
    document.body.append(d);
    const i = d.querySelector('input'), mal = t => { d.querySelector('.mal').textContent = t; };
    try { i.value = localStorage.getItem(CODIGO) || ''; } catch (e) {}
    const fin = v => { d.close(); d.remove(); listo(v); };
    d.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const c = limpia(i.value);
      if (facil(c)) return mal('Falta una palabra con 3 números o más. No valen fáciles como 123, 111 o el año.');
      try { localStorage.setItem(CODIGO, c); } catch (e) {}
      fin(c);
    };
    d.querySelector('#salaInventa').onclick = () => { i.value = inventa(); mal(''); };
    d.querySelector('#salaNo').onclick = () => fin(null);
    d.oncancel = e => { e.preventDefault(); fin(null); };
    d.showModal();
  });
}

const huella = async llave => hex(await crypto.subtle.digest('SHA-256', bytes(llave))).slice(0, 24);
// El servidor de PeerJS nunca ve el código, solo esta derivación lenta.
async function nombreSala(codigo) {
  const k = await crypto.subtle.importKey('raw', bytes(codigo), 'PBKDF2', false, ['deriveBits']);
  return 'jf2-' + juego + '-' + hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes('juegos-familia/' + juego), iterations: 200000 }, k, 128));
}

async function conecta(codigo, rol, recuerda) {
  const idSala = await nombreSala(codigo), estrella = rol === 'anfitrion';
  const caja = recuerda ? 'localStorage' : 'sessionStorage', nombreLlave = 'juegosFamiliaLlave-' + juego;
  let llave = null, yo;
  try { llave = window[caja].getItem(nombreLlave); } catch (e) {}
  const nuevaLlave = async () => { llave = hex(crypto.getRandomValues(new Uint8Array(24))); try { window[caja].setItem(nombreLlave, llave); } catch (e) {} yo = await huella(llave); };
  if (/^[0-9a-f]{48}$/.test(llave || '')) yo = await huella(llave); else await nuevaLlave();

  let miEstado = {}, otros = new Map(), temas = new Map(), alCambiar = [], alConectar = [];
  let peer = null, soyAnfitrion = false, enlaces = new Map(), porAbrir = new Set(), conectado = false, motivo = '', ocupado = 0, reintento = 0, vigila = 0, turno = 0;
  let fallos = 0, solo = 0, tic = Date.now(), reanota = 0, anotado = 0;

  // Un mensaje mal hecho no debe tumbar el juego.
  const prueba = (f, x) => { try { f(x); } catch (e) { console.warn('Sala: mensaje descartado.', e); } };
  const lista = () => [{ peer: yo, sameTab: true, presence: miEstado }, ...[...otros].map(([id, p]) => ({ peer: id, sameTab: false, presence: p }))];
  const avisa = (joined = []) => alCambiar.forEach(f => prueba(f, { peers: lista(), joined }));
  const estado = ok => { if (ok) { motivo = ''; fallos = 0; } if (ok !== conectado) { conectado = ok; alConectar.forEach(f => prueba(f, ok)); } };
  const envia = (c, m) => { if (c.open) try { c.send(m); } catch (e) {} };
  const manda = (m, menos) => { for (const [c, e] of enlaces) if (c !== menos && e.id) envia(c, m); };
  const entrega = (t, data, de, anfitrion) => (temas.get(t) || []).forEach(f => prueba(f, { data, peer: de, anfitrion, sameTab: false }));

  function recibe(m, c) {
    const e = enlaces.get(c), ahora = Date.now();
    if (!e || !m || typeof m !== 'object') return;
    if (soyAnfitrion) {
      if (ahora - e.desde > VENTANA) { e.desde = ahora; e.cuenta = 0; }
      if (++e.cuenta > POR_VENTANA) return suelta(c);
    }
    if (m.k !== 'h' && JSON.stringify(m).length > LARGO) return suelta(c);
    e.visto = ahora;
    if (m.k === 'h') return;
    if (!soyAnfitrion) return deAnfitrion(m, e);
    if (!e.id) return presenta(m, c, e);
    // El anfitrión pone la identidad comprobada; ignora la que diga el mensaje.
    if (m.k === 'p') { const d = plano(m.d); otros.set(e.id, d); if (!estrella) manda({ k: 'p', id: e.id, d }, c); avisa(); }
    else if (m.k === 'e' && typeof m.t === 'string' && m.t.length <= 20) { if (!estrella) manda({ k: 'e', id: e.id, t: m.t, d: m.d }, c); entrega(m.t, m.d, e.id, false); }
  }
  async function presenta(m, c, e) {
    if (e.revisa || m.k !== 'p' || typeof m.s !== 'string' || m.s.length > 100) return;
    e.revisa = true;
    const id = await huella(m.s);
    if (enlaces.get(c) !== e) return;
    if (id === yo) return envia(c, { k: 'r' }); // pestaña duplicada: que saque otra llave
    if ([...enlaces.values()].filter(x => x.id).length >= MAX - 1) {
      const viejo = [...enlaces].find(([, x]) => x.id === id);
      if (!viejo) { envia(c, { k: 'l' }); setTimeout(() => suelta(c), 500); return; }
      suelta(viejo[0]);
    }
    e.id = id;
    const nuevo = !otros.has(id), d = plano(m.d);
    envia(c, { k: 'p', id: yo, d: miEstado });
    if (!estrella) { for (const [x, y] of otros) if (x !== id) envia(c, { k: 'p', id: x, d: y }); manda({ k: 'p', id, d }, c); }
    otros.set(id, d);
    avisa(nuevo ? [id] : []);
  }
  function deAnfitrion(m, e) {
    if (m.k === 'l') { motivo = 'lleno'; return avisa(); }
    if (m.k === 'r') return void nuevaLlave().then(() => reinicia(100));
    if (typeof m.id !== 'string' || m.id.length > 40 || m.id === yo) return;
    if (!e.id) { // el primer saludo es del anfitrión: ya me aceptó
      if (m.k !== 'p') return;
      e.id = m.id; otros.set(m.id, plano(m.d));
      manda({ k: 'p', d: miEstado });
      estado(true); return avisa([m.id]);
    }
    if (m.k === 'p') { const nuevo = !otros.has(m.id); if (nuevo && otros.size >= 50) return; otros.set(m.id, plano(m.d)); avisa(nuevo ? [m.id] : []); }
    else if (m.k === 'e' && typeof m.t === 'string') entrega(m.t, m.d, m.id, m.id === e.id);
    else if (m.k === 'x' && otros.delete(m.id)) avisa();
  }
  function suelta(c) {
    porAbrir.delete(c);
    const e = enlaces.get(c);
    if (e) enlaces.delete(c);
    try { c.close(); } catch (x) {}
    if (!e) return;
    if (!soyAnfitrion) return reinicia(motivo === 'lleno' ? 5000 : undefined);
    if (e.id && ![...enlaces.values()].some(x => x.id === e.id) && otros.delete(e.id)) { if (!estrella) manda({ k: 'x', id: e.id }); avisa(); }
  }
  function enlaza(c) {
    const abre = () => {
      porAbrir.delete(c);
      const t = Date.now();
      enlaces.set(c, { visto: t, abierto: t, desde: t, cuenta: 0 });
      if (!soyAnfitrion) envia(c, { k: 'p', s: llave, d: miEstado }); // la llave viaja cifrada y solo al anfitrión
    };
    c.on('data', m => recibe(m, c));
    c.on('close', () => suelta(c));
    c.on('error', () => suelta(c));
    c.open ? abre() : c.on('open', abre);
  }
  function llega(c) {
    const sinNombre = porAbrir.size + [...enlaces.values()].filter(e => !e.id).length;
    if (c.serialization !== 'json' || sinNombre >= SIN_NOMBRE) return c.close();
    porAbrir.add(c);
    setTimeout(() => porAbrir.has(c) && suelta(c), 10000);
    enlaza(c);
  }
  // Vuelve a empezar la conexión. Cada intento fallido espera un poco más (hasta unos 10 segundos)
  // para no saturar el servidor; al conectar se reinicia la cuenta.
  // callado: el anfitrión que se vuelve a anotar sin que nadie lo note.
  function reinicia(ms, callado) {
    if (ms === undefined) ms = Math.min(9000, 1200 * 1.6 ** fallos++) + Math.random() * 1000;
    turno++;
    const viejo = peer; peer = null; enlaces.clear(); porAbrir.clear(); soyAnfitrion = false; solo = 0;
    try { viejo?.destroy(); } catch (e) {}
    if (otros.size) { otros.clear(); avisa(); }
    if (!callado) estado(false);
    clearTimeout(reintento); clearTimeout(vigila); clearTimeout(reanota);
    reintento = setTimeout(entra, ms);
  }
  const conGente = () => enlaces.size > 0 || porAbrir.size > 0;
  // El anfitrión perdió el servidor de PeerJS. Los aparatos ya conectados siguen hablando directo,
  // así que no se cortan: solo se reintenta anotarse cada pocos segundos.
  function reanotar(p, vale) {
    clearTimeout(reanota);
    reanota = setTimeout(() => {
      if (!vale() || p.destroyed || !p.disconnected) return;
      if (!conGente()) return reinicia();
      try { p.reconnect(); } catch (e) {}
      reanotar(p, vale);
    }, 4000);
  }
  function entra() {
    if (rol === 'invitado') return invitado();
    const t = ++turno, p = peer = new Peer(idSala, opciones), vale = () => t === turno;
    clearTimeout(vigila); vigila = setTimeout(() => vale() && !soyAnfitrion && reinicia(), 12000);
    p.on('open', () => { if (vale()) { soyAnfitrion = true; ocupado = 0; anotado = Date.now(); clearTimeout(reanota); estado(true); } });
    p.on('connection', c => vale() ? llega(c) : c.close());
    p.on('call', c => c.close());
    p.on('disconnected', () => {
      if (!vale() || !soyAnfitrion) return;
      if (!conGente()) return reinicia(1000);
      setTimeout(() => { if (vale() && p.disconnected && !p.destroyed) try { p.reconnect(); } catch (e) {} }, 1000);
      reanotar(p, vale);
    });
    p.on('error', e => {
      if (!vale()) return;
      if (soyAnfitrion && conGente() && DEL_SERVIDOR.includes(e.type)) return reanotar(p, vale); // falla el servidor, no los aparatos
      if (e.type !== 'unavailable-id' || soyAnfitrion) return reinicia();
      if (!estrella) { estado(false); return invitado(); }
      if (++ocupado > 3) motivo = 'ocupado';
      reinicia(); avisa();
    });
  }
  function invitado() { // ya hay anfitrión: me uno a él
    const t = ++turno, viejo = peer, p = peer = new Peer(opciones), vale = () => t === turno;
    try { viejo?.destroy(); } catch (e) {}
    clearTimeout(vigila); vigila = setTimeout(() => vale() && !conectado && reinicia(), 12000);
    p.on('open', () => vale() && !enlaces.size && enlaza(p.connect(idSala, { reliable: true, serialization: 'json' })));
    p.on('connection', c => c.close());
    p.on('call', c => c.close());
    p.on('error', e => { if (vale() && !(conectado && enlaces.size && DEL_SERVIDOR.includes(e.type))) reinicia(); });
  }
  const late = () => { for (const c of enlaces.keys()) envia(c, { k: 'h' }); };
  // La página estuvo congelada (celular bloqueado, otra app, pestaña dormida): los demás ya la soltaron.
  const dormida = () => Date.now() - tic > VIVO;
  setInterval(() => {
    const ahora = Date.now();
    if (dormida()) { tic = ahora; fallos = 0; return reinicia(100); }
    tic = ahora;
    for (const [c, e] of [...enlaces]) {
      if (ahora - e.visto > VIVO || (!e.id && ahora - e.abierto > 6000)) suelta(c);
      else envia(c, { k: 'h' });
    }
    // Un anfitrión solo puede quedar «fantasma»: cree que está anotado, pero el servidor ya lo borró
    // (pasa al bloquear el celular o al cambiar de red) y nadie lo encuentra. Si lleva rato solo, se vuelve a anotar.
    if (soyAnfitrion && !conGente()) { if (!solo) solo = ahora; else if (ahora - solo > SOLO + Math.random() * 5000) reinicia(100, true); }
    else solo = 0;
    // Con gente conectada no puede reiniciarse, pero el servidor igual pudo olvidarlo: el que se duerma y vuelva
    // no lo encontraría. Se desanota y se anota otra vez; los enlaces directos siguen abiertos mientras tanto.
    if (soyAnfitrion && conGente() && peer && !peer.disconnected && ahora - anotado > REFRESCA + Math.random() * 10000) {
      anotado = ahora; try { peer.disconnect(); peer.reconnect(); } catch (e) {}
    }
  }, 2000);
  addEventListener('pagehide', () => { try { peer?.destroy(); } catch (e) {} });
  addEventListener('pageshow', e => { if (e.persisted) reinicia(100); });
  // Al volver a la página (celular desbloqueado, otra app): si estuvo dormida tanto que los demás ya la soltaron,
  // reconecta de una vez en vez de esperar a que venzan los tiempos.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    if (!conectado || dormida()) { tic = Date.now(); fallos = 0; reinicia(100); } else late();
  });
  // Volvió el internet o cambió de red.
  addEventListener('online', () => { fallos = 0; if (!conectado || !enlaces.size) reinicia(100); else late(); });
  entra();

  return {
    codigo,
    get yo() { return yo; },
    get motivo() { return motivo; },
    emit: async (t, d, para) => {
      const m = { k: 'e', id: yo, t, d };
      if (para === undefined) return manda(m);
      if (soyAnfitrion) for (const [c, e] of enlaces) if (e.id === para) envia(c, m);
    },
    on: (t, f) => { temas.has(t) ? temas.get(t).push(f) : temas.set(t, [f]); },
    presence: async cambios => { miEstado = { ...miEstado, ...cambios }; manda({ k: 'p', id: yo, d: miEstado }); },
    peers: lista,
    onPeers: f => { alCambiar.push(f); f({ peers: lista(), joined: [] }); },
    onConnection: f => { alConectar.push(f); f(conectado); }
  };
}

window.Sala = {
  async abrir({ rol, recuerda } = {}) {
    if (esperaModo && !location.hash.slice(1)) await new Promise(r => addEventListener('hashchange', r, { once: true }));
    const c = await pideCodigo();
    return c ? conecta(c, rol, recuerda) : null;
  }
};
}
