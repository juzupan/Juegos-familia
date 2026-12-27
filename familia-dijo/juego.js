{
const Q=[
["Algo que se come en Navidad en Guatemala",[["Tamales",38],["Ponche",22],["Pavo",14],["Manzanas y uvas",10],["Pan con pavo",9],["Buñuelos",7]]],
["Algo que llevas a la playa",[["Bloqueador",30],["Toalla",25],["Traje de baño",18],["Hielera",12],["Lentes de sol",9],["Pelota",6]]],
["Un lugar turístico de Guatemala",[["Antigua",35],["Lago de Atitlán",25],["Tikal",20],["Semuc Champey",10],["Río Dulce",6],["Chichicastenango",4]]],
["Algo que se truena o se quema en Navidad",[["Cohetes",35],["Bombas",20],["Estrellitas",18],["Ametralladoras",12],["Volcancitos",9],["Silbadores",6]]],
["Algo que se come de refacción",[["Pan con frijol",25],["Shuco",20],["Tostadas",18],["Rellenitos",14],["Chuchitos",13],["Galletas",10]]],
["Algo que hace la abuelita",[["Cocinar",35],["Rezar",20],["Tejer",15],["Regañar",12],["Ver la novela",10],["Dar consejos",8]]],
["Un animal de la granja",[["Vaca",30],["Gallina",25],["Cerdo",20],["Caballo",12],["Pato",8],["Oveja",5]]],
["Algo que lleva un shuco",[["Salchicha",30],["Guacamol",25],["Repollo",18],["Mayonesa",12],["Mostaza",9],["Chile",6]]],
["Algo que haces en la mañana",[["Bañarte",30],["Desayunar",25],["Lavarte los dientes",20],["Tomar café",12],["Vestirte",8],["Tender la cama",5]]],
["Una fruta que se come en Guatemala",[["Mango",30],["Banano",22],["Papaya",15],["Sandía",13],["Piña",12],["Jocote",8]]],
["Algo que compras en la tienda de la esquina",[["Pan",25],["Gaseosa",22],["Huevos",18],["Boquitas",15],["Leche",12],["Tortillas",8]]],
["Una excusa para llegar tarde",[["El tráfico",40],["Me quedé dormido",25],["No pasaba la camioneta",12],["Estaba lloviendo",10],["No hallaba las llaves",8],["Se arruinó el carro",5]]],
["Algo que hay en una fiesta de cumpleaños",[["Pastel",35],["Piñata",25],["Globos",15],["Dulces",12],["Música",8],["Regalos",5]]],
["Un deporte que se juega en familia",[["Fútbol",45],["Básquetbol",18],["Voleibol",15],["Natación",10],["Ping pong",7],["Bicicleta",5]]],
["Algo que haces cuando llueve",[["Dormir",28],["Ver tele",25],["Tomar café o chocolate",20],["Quedarte en casa",12],["Comer pan",9],["Jugar",6]]],
["Algo que le pones al café",[["Azúcar",45],["Leche",25],["Crema",12],["Canela",8],["Pan para chopear",6],["Nada",4]]],
["Una bebida típica chapina",[["Atol de elote",30],["Horchata",20],["Rosa de Jamaica",18],["Ponche",14],["Café",10],["Tiste",8]]],
["Algo que tiene un carro",[["Llantas",35],["Timón",25],["Puertas",15],["Motor",12],["Espejos",8],["Radio",5]]],
["Algo que siempre te dice tu mamá",[["Abrigate",25],["¿Ya comiste?",22],["Ordená tu cuarto",18],["Avisame cuando llegués",15],["No te lo voy a repetir",12],["Te quiero",8]]],
["Algo que ves en Semana Santa",[["Alfombras",35],["Procesiones",30],["Cucuruchos",12],["Torrejas",10],["Pescado seco",8],["Gente en la playa",5]]],
["Algo del Día de Todos los Santos",[["Fiambre",40],["Barriletes",30],["Ir al cementerio",15],["Ayote en dulce",8],["Flores",7]]],
["Algo que llevas en la mochila al colegio",[["Cuadernos",30],["Lapiceros",22],["Refacción",18],["Libros",15],["Botella de agua",10],["Calculadora",5]]],
["Algo que hay en la cocina",[["Estufa",30],["Refrigeradora",25],["Microondas",15],["Licuadora",12],["Comal",10],["Platos",8]]],
["Lo que un niño quiere ser de grande",[["Doctor",30],["Futbolista",22],["Policía",15],["Bombero",13],["Maestro",12],["Piloto",8]]],
["Algo que siempre se pierde en la casa",[["El control de la tele",35],["Las llaves",25],["El celular",15],["Calcetines",12],["Los lentes",8],["El cargador",5]]],
["Algo que haces en vacaciones",[["Dormir",25],["Viajar",25],["Ir a la playa",20],["Ver películas",15],["Visitar a la familia",10],["Ir a la piscina",5]]],
["Un animal que da miedo",[["Serpiente",35],["Araña",25],["Tiburón",15],["Cucaracha",12],["Murciélago",8],["León",5]]],
["Algo que lleva un desayuno chapín",[["Frijoles",30],["Huevos",25],["Plátanos",18],["Crema",12],["Queso",10],["Tortillas",5]]],
["Algo con lo que juegan los niños",[["Pelota",35],["Bicicleta",22],["Trompo",15],["Cincos",12],["Barrilete",10],["Yoyo",6]]],
["Algo que haces antes de dormir",[["Lavarte los dientes",30],["Ver el celular",25],["Rezar",18],["Ponerte la pijama",15],["Leer",7],["Apagar la luz",5]]],
["Algo que tiene un volcán",[["Lava",40],["Cráter",25],["Humo",15],["Ceniza",12],["Piedras",8]]],
["Algo que se regala en Navidad",[["Ropa",30],["Juguetes",25],["Perfume",15],["Celular",12],["Dinero",10],["Chocolates",8]]]
];
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
let mode='menu',room=null,S=null,fxSeen=0,jefe=null;

// Revisa un estado que viene de otro aparato o del guardado. Devuelve una copia limpia, o null si algo no cuadra.
const ent=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
function limpio(o){
  if(!o||typeof o!=='object'||!ent(o.q,0,Q.length-1)||!Array.isArray(o.s)||!Array.isArray(o.t)||!Array.isArray(o.rev))return null;
  const n=Q[o.q][1].length;
  if(o.rev.length!==n||!ent(o.x,0,3)||!ent(o.n,0,1e6)||!ent(o.given,-1,1)||![0,1].every(i=>ent(o.s[i],0,1e6)))return null;
  return{s:[o.s[0],o.s[1]],t:[0,1].map(i=>typeof o.t[i]==='string'?o.t[i].slice(0,20):''),used:Array.isArray(o.used)?[...new Set(o.used)].filter(i=>ent(i,0,Q.length-1)):[],
    q:o.q,n:o.n,rev:o.rev.map(v=>v===true),x:o.x,pot:ent(o.pot,0,1000)?o.pot:0,given:o.given,fx:['ding','buzz','win'].includes(o.fx)?o.fx:null,fxId:Number.isFinite(o.fxId)?o.fxId:0};
}

/* sonidos */
let ac;
const beep=(f,d,type='sine',v=.18)=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(ac.destination);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d)}catch(e){}};
const FX={ding:()=>{beep(880,.25);setTimeout(()=>beep(1320,.4),120)},buzz:()=>beep(110,.8,'sawtooth',.25),win:()=>{beep(660,.15);setTimeout(()=>beep(880,.15),150);setTimeout(()=>beep(1320,.4),300)}};

/* ---------- presentador ---------- */
const fresh=()=>({s:[0,0],t:["Equipo 1","Equipo 2"],used:[],q:-1,n:0,rev:[],x:0,pot:0,given:-1,fx:null,fxId:0});
const save=()=>{try{localStorage.setItem('familiaDijo2',JSON.stringify(S))}catch(e){}};
const send=()=>{if(room)room.emit('st',S).catch(()=>{})};
function fx(k){S.fx=k;S.fxId=Date.now()}
function pick(){
  if(S.used.length>=Q.length)S.used=[];
  let i;do{i=Math.floor(Math.random()*Q.length)}while(S.used.includes(i));
  S.used.push(i);S.q=i;S.n++;S.rev=Q[i][1].map(()=>false);S.x=0;S.pot=0;S.given=-1;S.fx=null;
}
function drawP(){
  const [qt,ans]=Q[S.q];
  $('qn').textContent='Pregunta '+S.n;$('qt').textContent=qt;
  $('al').innerHTML=ans.map((a,k)=>`<button class="ab${S.rev[k]?' on':''}" data-k="${k}"><span class="k">${k+1}</span><span class="t">${esc(a[0])}</span><span class="e">${S.rev[k]?'en pantalla':''}</span><span class="v">${a[1]}</span></button>`).join('');
  [0,1].forEach(t=>{$('s'+t).textContent=S.s[t];if(document.activeElement!==$('n'+t))$('n'+t).value=S.t[t];$('g'+t).textContent='Puntos a '+(S.t[t]||'Equipo '+(t+1));$('g'+t).disabled=S.given>=0||!S.pot});
  $('pot').textContent=S.pot;
  [...$('px').children].forEach((el,k)=>el.classList.toggle('on',k<S.x));
  $('bx').disabled=S.x>=3;
  $('msg').textContent=S.given>=0?'¡Puntos entregados! Destapa las que faltan o pasa a la siguiente.':S.x>=3?'¡3 X! El otro equipo puede robar.':'';
  save();
}
const act=f=>{f();drawP();send()};
$('al').addEventListener('click',e=>{
  const b=e.target.closest('.ab');if(!b)return;
  act(()=>{const k=+b.dataset.k,p=Q[S.q][1][k][1];
    if(S.rev[k]){S.rev[k]=false;if(S.given<0)S.pot-=p;S.fx=null}
    else{S.rev[k]=true;if(S.given<0)S.pot+=p;fx('ding');FX.ding()}});
});
$('bx').onclick=()=>act(()=>{if(S.x<3){S.x++;fx('buzz');FX.buzz()}});
[0,1].forEach(t=>{
  $('g'+t).onclick=()=>act(()=>{if(S.given<0&&S.pot){S.s[t]+=S.pot;S.given=t;fx('win');FX.win()}});
  $('n'+t).oninput=e=>{S.t[t]=e.target.value;S.fx=null;$('g'+t).textContent='Puntos a '+(e.target.value||'Equipo '+(t+1));save();send()};
});
$('all').onclick=()=>act(()=>{S.rev=S.rev.map(()=>true);S.fx=null});
$('nx').onclick=()=>act(pick);
let armed=false;
$('reset').onclick=()=>{
  if(!armed){armed=true;$('reset').textContent='¿Seguro? Toca otra vez';setTimeout(()=>{armed=false;$('reset').textContent='Reiniciar juego'},3000);return}
  armed=false;$('reset').textContent='Reiniciar juego';act(()=>{const t=S.t;S=fresh();S.t=t;pick()});
};

/* ---------- pantalla ---------- */
let L=null,bigT;
function drawS(st){
  st=limpio(st);if(!st)return;
  const first=!L;L=st;
  $('scr').classList.remove('idle');
  const [qt,ans]=Q[st.q];
  $('QN').textContent='Pregunta '+st.n;$('QT').textContent=qt;
  const cells=[];for(let k=0;k<6;k++){const a=ans[k];
    cells.push(a?`<div class="st${st.rev[k]?' on':''}"><span class="n">${k+1}</span><span class="a">${esc(a[0])}</span><span class="p">${a[1]}</span></div>`:'<div class="st no"></div>')}
  const h=cells.join('');if(h!==$('SB').dataset.h){$('SB').dataset.h=h;$('SB').innerHTML=h}
  [0,1].forEach(t=>{$('N'+t).textContent=st.t[t]||'Equipo '+(t+1);$('S'+t).textContent=st.s[t];$('T'+t).classList.toggle('win',st.given===t)});
  $('P').textContent=st.pot;
  [...document.querySelectorAll('.sx i')].forEach((el,k)=>el.classList.toggle('on',k<st.x));
  if(st.fx&&st.fxId!==fxSeen){fxSeen=st.fxId;if(!first){FX[st.fx]?.();
    if(st.fx==='buzz'){$('bigx').textContent='✕'.repeat(st.x);$('big').classList.add('show');clearTimeout(bigT);bigT=setTimeout(()=>$('big').classList.remove('show'),1300)}}}
}
$('go').onclick=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}beep(440,.05,'sine',.01);
  const el=document.documentElement;try{(el.requestFullscreen||el.webkitRequestFullscreen)?.call(el)?.catch?.(()=>{})}catch(e){}
  $('tap').style.display='none'};

/* ---------- conexión (lib/sala.js) ---------- */
function peers(list){
  const arr=(Array.isArray(list)?list:[]).filter(p=>!p.sameTab);
  const scr=arr.filter(p=>p.presence?.role==='pantalla').length,pres=arr.filter(p=>p.presence?.role==='presentador');
  // La pantalla obedece al primer presentador que llegó, y a nadie más mientras siga conectado.
  if(!pres.some(p=>p.peer===jefe))jefe=pres[0]?.peer??null;
  if(mode==='presentador'){$('conn').textContent=pres.length?'¡Hay otro presentador! Cambien el código':scr?'Pantalla conectada':room?.motivo==='lleno'?'Sala llena: usen otro código':'Buscando pantalla… Código: '+(room?.codigo||'');$('conn').classList.toggle('ok',!!scr&&!pres.length)}
  if(mode==='pantalla')$('scst').textContent=pres.length>1?'¡Hay otro presentador! Cambien el código':pres.length?'Presentador conectado':'Sin presentador';
}
function setRole(){if(!room)return;room.presence({role:mode}).catch(()=>{});if(mode==='pantalla')room.emit('need',1).catch(()=>{})}
(async()=>{
  try{room=await Sala.abrir()}catch(e){room=null}
  if(!room){$('conn').textContent='Sin conexión: solo este aparato';$('scst').textContent='Sin conexión';return}
  $('cod').textContent=room.codigo;
  room.on('st',m=>{if(mode==='pantalla'&&m.peer===jefe)drawS(m.data)});
  room.on('need',m=>{if(mode==='presentador'&&S&&!m.sameTab)resend()});
  room.onPeers(c=>{peers(c.peers);if(c.joined?.length&&mode==='presentador')resend()});
  room.onConnection(ok=>{if(!ok){$('conn').textContent='Conectando…';$('conn').classList.remove('ok');$('scst').textContent='Conectando…'}else{setRole();peers(room.peers())}});
  setRole();
})();
function resend(){if(!S||!room)return;room.emit('st',{...S,fx:null}).catch(()=>{})}
setInterval(()=>{if(mode==='presentador')resend()},2500);

/* ---------- modos ---------- */
function route(){
  const h=location.hash.slice(1);
  mode=h==='presentador'||h==='pantalla'?h:'menu';
  document.body.dataset.v=mode;
  if(mode==='presentador'){
    if(!S){try{S=limpio(JSON.parse(localStorage.getItem('familiaDijo2')))}catch(e){}}
    if(!S){S=fresh();pick()}
    drawP();send();
  }
  setRole();if(room)peers(room.peers());
}
addEventListener('hashchange',route);
route();
}
