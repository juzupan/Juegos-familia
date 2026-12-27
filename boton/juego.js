{
const $=i=>document.getElementById(i),b=$('boton');
let ac,out,sel='Bocina';
function init(){
  if(ac)return;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  ac=new (window.AudioContext||window.webkitAudioContext)();
  out=ac.createDynamicsCompressor();out.connect(ac.destination);
}
// tono: forma, frecuencia inicial y final, inicio, duración, volumen
function tono(f,a,z,t,d,v){
  const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;
  o.type=f;o.frequency.setValueAtTime(a,s);o.frequency.exponentialRampToValueAtTime(z,s+d);
  g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+.01);
  g.gain.setValueAtTime(v,s+d*.6);g.gain.exponentialRampToValueAtTime(.0001,s+d);
  o.connect(g).connect(out);o.start(s);o.stop(s+d+.02);
}
function campana(){
  [[1,.5],[2.76,.3],[5.4,.15]].forEach(([m,v])=>{
    const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime;
    o.frequency.value=880*m;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+1.6/Math.sqrt(m));
    o.connect(g).connect(out);o.start(s);o.stop(s+1.7);
  });
}
const S={
  'Bocina':()=>[311,392,466].forEach(f=>tono('sawtooth',f,f,0,.7,.25)),
  'Error':()=>[110,116].forEach(f=>tono('square',f,f,0,.8,.3)),
  'Campana':campana,
  'Robot':()=>[600,900,500,1100,700].forEach((f,i)=>tono('square',f,f*1.3,i*.1,.09,.2)),
  'Pedo':()=>{for(let i=0;i<16;i++)tono('sawtooth',130-i*4+Math.random()*30,60,i*.04,.045,.5)},
  'Sorpresa':()=>{const k=Object.keys(S).slice(0,5);S[k[Math.floor(Math.random()*5)]]()}
};
function suena(){init();const p=()=>S[sel]();ac.state==='running'?p():ac.resume().then(p).catch(()=>{})}
function baja(){b.classList.add('on');setTimeout(()=>b.classList.remove('on'),160);try{navigator.vibrate?.(60)}catch(e){}}
b.addEventListener('click',()=>{baja();suena()});
function pinta(){for(const x of $('sonidos').children)x.setAttribute('aria-pressed',x.textContent===sel)}
$('sonidos').innerHTML=Object.keys(S).map(k=>`<button>${k}</button>`).join('');
$('sonidos').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;sel=x.textContent;pinta();baja();suena()});
pinta();

// ---------- Vs: el primero que presiona anula al otro ----------
let modo='solo',gana=-1,activo=false,msg='';   // gana: -1 nadie, 0 u 1 el lado ganador, 2 confirmando
function ver(){
  $('duelo').className=modo;
  $('j0').hidden=modo==='dos';
  for(const i of[0,1]){
    const l=$('j'+i),pierde=!activo||(gana>=0&&gana<2&&gana!==i);
    l.classList.toggle('pierde',pierde);l.classList.toggle('gana',gana===i);
    l.textContent=gana===2?'…':gana===i?'¡Primero!':gana>=0?'Bloqueado':modo==='uno'?(i?'Rojo':'Azul'):activo?'¡Presiona!':'Espera';
  }
  $('msg').textContent=gana===2?'':gana>=0?(modo==='uno'?'Presionó antes: '+(gana?'rojo':'azul'):gana?'Presionaste antes que tu rival':'Tu rival presionó antes'):msg;
  $('reinicia').disabled=gana<0||gana===2;
}
function presiona(i){
  if(!activo||gana!==-1)return;
  if(modo==='dos')return toca();
  gana=i;ver();baja();suena();
}
for(const i of[0,1]){
  $('j'+i).addEventListener('pointerdown',e=>{e.preventDefault();presiona(i)});
  $('j'+i).addEventListener('keydown',e=>{if(!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();presiona(i)}});
}
$('reinicia').addEventListener('click',()=>{
  if(modo==='dos'){ronda(vuelta+1);sync()}else{gana=-1;ver()}
});

// ---------- Dos celulares (lib/sala.js) ----------
// Las horas de ambos toques se comparan en el reloj del primer celular;
// el segundo calcula la diferencia de relojes, así el internet no decide quién gana.
let room=null,buscando=false,falla=false,rival,yo={},vuelta=1,lider=true,dif=0,mejor=Infinity,espera=0;
function manda(p){Object.assign(yo,p);room?.presence(p).catch(()=>{})}
function ronda(n){vuelta=n;gana=-1;clearTimeout(espera);manda({r:n,toque:null})}
function toca(){
  manda({toque:Date.now()+(lider?0:dif)});
  gana=2;ver();baja();suena();
  // margen corto por si el rival presionó un instante antes y su aviso viene en camino
  clearTimeout(espera);espera=setTimeout(()=>{if(gana===2){gana=1;ver()}},350);
}
function nadie(m){activo=false;gana=-1;clearTimeout(espera);msg=m;ver()}
function sync(){
  if(modo!=='dos')return;
  if(falla)return nadie('Falta el código. Toquen «Solo» y otra vez «Vs en 2 celulares», o jueguen en 1 celular.');
  const todos=room?room.peers():[],mio=todos.find(p=>p.sameTab);
  if(!mio)return nadie('Conectando…');
  const js=todos.filter(p=>p.sameTab||p.presence.play)
    .map(p=>({id:p.peer,t:p.sameTab?yo.t:Number(p.presence.t)||0,d:p.presence}))
    .sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1));
  const k=js.findIndex(j=>j.id===mio.peer),op=k<2?js[1-k]:null,id=op?op.id:null;
  if(id!==rival){
    rival=id;lider=k===0;dif=0;mejor=Infinity;
    manda({vs:id,ping:null,pong:null});ronda(1);
  }
  if(!op)return nadie(k>1?'Ya hay dos jugando. Espera tu turno.':'Abre esta página en el otro celular, elige este modo y escribe el código: '+room.codigo);
  activo=true;msg='¡Rival conectado!';
  const o=op.d.vs===mio.peer?op.d:{};
  // medir diferencia de relojes
  if(lider&&o.ping&&yo.pong?.s!==o.ping)manda({pong:{s:o.ping,a:Date.now()}});
  if(!lider&&o.pong&&o.pong.s===yo.ping&&!yo.visto){
    const ida=Date.now()-yo.ping;yo.visto=true;
    if(ida<mejor){mejor=ida;dif=Number(o.pong.a)-(yo.ping+ida/2)||0}
  }
  if(Number.isSafeInteger(o.r)&&o.r>vuelta)ronda(o.r);
  if(o.r===vuelta&&typeof o.toque==='number'){
    const mia=typeof yo.toque==='number'&&(yo.toque<o.toque||(yo.toque===o.toque&&lider));
    clearTimeout(espera);gana=mia?1:0;
  }
  ver();
}
setInterval(()=>{if(modo==='dos'&&room&&rival&&!lider){yo.visto=false;manda({ping:Date.now()})}},1000);
async function conecta(){
  if(room||buscando)return;buscando=true;falla=false;
  try{room=await Sala.abrir()}catch(e){room=null}
  buscando=false;
  if(!room){falla=true;return sync()}
  if(modo==='dos')entra();
  room.onPeers(sync);
}
function entra(){rival=undefined;yo={};manda({play:true,t:Date.now()});sync()}
function cambia(m){
  if(modo==='dos'&&m!=='dos'&&room)manda({play:null});
  const antes=modo;modo=m;clearTimeout(espera);
  for(const x of $('modos').children)x.setAttribute('aria-pressed',x.dataset.m===m);
  $('solo').hidden=m!=='solo';$('duelo').hidden=m==='solo';
  if(m===antes)return;
  gana=-1;
  if(m==='uno'){activo=true;msg='Gana quien presione primero';ver()}
  if(m==='dos'){if(room&&!falla)entra();else{conecta();sync()}}
}
$('modos').addEventListener('click',e=>{
  const x=e.target.closest('button');if(!x)return;
  init();ac.resume().catch(()=>{});
  if(x.dataset.m!==modo)cambia(x.dataset.m);
});
cambia('solo');
}
