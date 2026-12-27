// Sala: conecta dos o más aparatos que escriben el mismo código.
// Usa PeerJS (WebRTC). El primero en entrar es el anfitrión y reparte los mensajes a los demás.
// Uso: <script src="../lib/sala.js" data-juego="nombre"></script> y luego: const room = await Sala.abrir()
//   Sala.abrir({rol:'anfitrion'}) siempre reparte los mensajes; {rol:'invitado'} nunca lo hace (útil si los celulares se duermen)
//   room.emit(tema, datos)   manda un mensaje a los demás
//   room.on(tema, fn)        fn({data, peer, sameTab:false})
//   room.presence(cambios)   actualiza mi estado, que todos ven
//   room.peers()             [{peer, sameTab, presence}], me incluye a mí
//   room.onPeers(fn)         fn({peers, joined}) cuando algo cambia
//   room.onConnection(fn)    fn(true|false)
{
const yoScript = document.currentScript, juego = yoScript.dataset.juego, esperaModo = 'esperaModo' in yoScript.dataset;
const opciones = window.SALA_SERVIDOR || {}; // vacío: servidor público de PeerJS
const LLAVE = 'juegosFamiliaCodigo';
const limpia = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

function pideCodigo() {
  return new Promise(listo => {
    const d = document.createElement('dialog');
    d.innerHTML = `<style>
#sala{border:0;border-radius:24px;padding:24px 20px;width:min(92vw,420px);background:#fff;color:#1b1b2b;font:600 17px/1.4 system-ui,sans-serif;text-align:center}
#sala::backdrop{background:#000b}#sala h2{margin:0 0 6px;font-size:26px;line-height:1.15}#sala p{margin:0 0 14px}
#sala input{width:100%;font:800 28px system-ui,sans-serif;text-align:center;padding:12px;border:3px solid #1b1b2b;border-radius:16px;background:#fff;color:#1b1b2b}
#sala button{width:100%;min-height:56px;margin-top:10px;border:0;border-radius:16px;font:800 20px system-ui,sans-serif;background:#1b1b2b;color:#fff;cursor:pointer}
#sala button[type=button]{background:none;color:#1b1b2b;font-size:16px;min-height:44px}#sala .mal{color:#b3140f;min-height:1.4em;margin:6px 0 0}
</style><form><h2>Código de la sala</h2><p>Inventen una palabra y escriban la misma en todos los aparatos.</p>
<input id="salaCodigo" aria-label="Código de la sala" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="tamalito">
<p class="mal" role="alert"></p><button>Conectar</button><button type="button">Ahora no</button></form>`;
    d.id = 'sala';
    document.body.append(d);
    const i = d.querySelector('input');
    try { i.value = localStorage.getItem(LLAVE) || ''; } catch (e) {}
    const fin = v => { d.close(); d.remove(); listo(v); };
    d.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const c = limpia(i.value);
      if (c.length < 4) { d.querySelector('.mal').textContent = 'Usen al menos 4 letras o números.'; return; }
      try { localStorage.setItem(LLAVE, c); } catch (e) {}
      fin(c);
    };
    d.querySelector('[type=button]').onclick = () => fin(null);
    d.oncancel = e => { e.preventDefault(); fin(null); };
    d.showModal();
  });
}

function conecta(codigo, rol) {
  const idSala = 'juzupan-juegos-familia-' + juego + '-' + codigo;
  const yo = Math.random().toString(36).slice(2) + Date.now().toString(36);
  let miEstado = {}, otros = new Map(), temas = {}, alCambiar = [], alConectar = [];
  let peer = null, soyAnfitrion = false, enlaces = new Map(), conectado = false, reintento = 0, vigila = 0, turno = 0;

  const lista = () => [{ peer: yo, sameTab: true, presence: miEstado }, ...[...otros].map(([id, p]) => ({ peer: id, sameTab: false, presence: p }))];
  const avisa = (joined = []) => alCambiar.forEach(f => f({ peers: lista(), joined }));
  const estado = ok => { if (ok !== conectado) { conectado = ok; alConectar.forEach(f => f(ok)); } };
  const manda = (m, menos) => { for (const c of enlaces.keys()) if (c !== menos && c.open) try { c.send(m); } catch (e) {} };

  function recibe(m, c) {
    const enlace = enlaces.get(c);
    if (!enlace || !m || typeof m !== 'object') return;
    enlace.visto = Date.now();
    if (m.k === 'h') return;
    if (typeof m.id !== 'string' || m.id === yo) return;
    if (soyAnfitrion) { if (m.k !== 'x') enlace.id = m.id; manda(m, c); }
    if (m.k === 'p') { const nuevo = !otros.has(m.id); otros.set(m.id, m.d && typeof m.d === 'object' ? m.d : {}); avisa(nuevo ? [m.id] : []); }
    else if (m.k === 'e') (temas[m.t] || []).forEach(f => f({ data: m.d, peer: m.id, sameTab: false }));
    else if (m.k === 'x' && otros.delete(m.id)) avisa();
  }
  function suelta(c) {
    const enlace = enlaces.get(c);
    if (!enlace) return;
    enlaces.delete(c);
    try { c.close(); } catch (e) {}
    if (!soyAnfitrion) return reinicia();
    if (enlace.id && ![...enlaces.values()].some(e => e.id === enlace.id) && otros.delete(enlace.id)) { manda({ k: 'x', id: enlace.id }); avisa(); }
  }
  function enlaza(c) {
    const abre = () => {
      enlaces.set(c, { visto: Date.now() });
      c.send({ k: 'p', id: yo, d: miEstado });
      if (soyAnfitrion) for (const [id, d] of otros) c.send({ k: 'p', id, d });
      else estado(true);
    };
    c.on('data', m => recibe(m, c));
    c.on('close', () => suelta(c));
    c.on('error', () => suelta(c));
    c.open ? abre() : c.on('open', abre);
  }
  function reinicia(ms = 1500 + Math.random() * 1000) {
    turno++;
    const viejo = peer; peer = null; enlaces.clear(); soyAnfitrion = false;
    try { viejo?.destroy(); } catch (e) {}
    if (otros.size) { otros.clear(); avisa(); }
    estado(false);
    clearTimeout(reintento); clearTimeout(vigila);
    reintento = setTimeout(entra, ms);
  }
  function entra() {
    if (rol === 'invitado') return invitado();
    const t = ++turno, p = peer = new Peer(idSala, opciones), vale = () => t === turno;
    clearTimeout(vigila); vigila = setTimeout(() => vale() && !conectado && reinicia(), 12000);
    p.on('open', () => { if (vale()) { soyAnfitrion = true; estado(true); } });
    p.on('connection', c => vale() && enlaza(c));
    p.on('disconnected', () => { if (vale() && soyAnfitrion) setTimeout(() => { if (vale() && p.disconnected && !p.destroyed) p.reconnect(); }, 1000); });
    p.on('error', e => { if (!vale()) return; e.type === 'unavailable-id' && !soyAnfitrion && rol !== 'anfitrion' ? invitado() : reinicia(); });
  }
  function invitado() { // ya hay anfitrión: me uno a él
    const t = ++turno, viejo = peer, p = peer = new Peer(opciones), vale = () => t === turno;
    try { viejo?.destroy(); } catch (e) {}
    clearTimeout(vigila); vigila = setTimeout(() => vale() && !conectado && reinicia(), 12000);
    p.on('open', () => vale() && !enlaces.size && enlaza(p.connect(idSala, { reliable: true, serialization: 'json' })));
    p.on('error', () => vale() && reinicia());
  }
  setInterval(() => {
    manda({ k: 'h' });
    for (const [c, e] of [...enlaces]) if (Date.now() - e.visto > 9000) suelta(c);
  }, 2000);
  addEventListener('pagehide', () => { try { peer?.destroy(); } catch (e) {} });
  addEventListener('pageshow', e => { if (e.persisted) reinicia(100); });
  entra();

  return {
    emit: async (t, d) => manda({ k: 'e', id: yo, t, d }),
    on: (t, f) => { (temas[t] ??= []).push(f); },
    presence: async cambios => { miEstado = { ...miEstado, ...cambios }; manda({ k: 'p', id: yo, d: miEstado }); },
    peers: lista,
    onPeers: f => { alCambiar.push(f); f({ peers: lista(), joined: [] }); },
    onConnection: f => { alConectar.push(f); f(conectado); }
  };
}

window.Sala = {
  async abrir({ rol } = {}) {
    if (esperaModo && !location.hash.slice(1)) await new Promise(r => addEventListener('hashchange', r, { once: true }));
    const c = await pideCodigo();
    return c ? conecta(c, rol) : null;
  }
};
}
