{
const $=i=>document.getElementById(i), root=document.documentElement;
const TEMAS={
'Fáciles':['Animales','Colores','Frutas','Verduras','Cosas de la cocina','Juguetes','Partes del cuerpo','Ropa','Cosas de la escuela','Sabores de helado','Cosas redondas','Cosas que vuelan','Animales del mar','Cosas de color rojo','Animales de la granja','Cosas que hay en el baño'],
'Para todos':['Cosas que venden en la tienda','Lo que lleva un shuco','Comida chapina','Cosas que siempre dice una mamá','Cosas que se llevan a la playa','Excusas para llegar tarde','Lo que se oye en una camioneta','Juegos de cuando éramos niños','Cosas que venden en el mercado','Cosas que venden en el semáforo','Caricaturas','Apodos cariñosos','Cosas que dan miedo','Dulces y golosinas','Cosas que hay en una bolsa de mujer','Cosas que se pierden en la casa','Lo que hay en una piñata','Cosas que hacen ruido'],
'Difíciles':['Departamentos de Guatemala','Países de América','Marcas de carros','Cantantes famosos','Capitales del mundo','Instrumentos musicales','Volcanes y lagos de Guatemala','Palabras que empiezan con «tra»','Películas','Equipos de fútbol','Palabras que riman con «papa»','Apellidos que empiezan con M','Trabajos que empiezan con P','Animales que empiezan con C','Deportes que no son fútbol','Palabras que terminan en «ón»'],
'Navidad':['Comida de Navidad','Cosas que hay en un nacimiento','Lo que lleva el ponche','Canciones de Navidad','Cosas que se queman a medianoche','Adornos del árbol','Regalos que todos quieren','Lo que lleva un tamal','Cosas que se hacen en Nochebuena','Propósitos de Año Nuevo']};
const RETOS={
'Trabalenguas':['Tres tristes tigres tragaban trigo en un trigal','Pablito clavó un clavito. ¿Qué clavito clavó Pablito?','Pepe Pecas pica papas con un pico. Con un pico pica papas Pepe Pecas','El cielo está enladrillado. ¿Quién lo desenladrillará?','Compadre, cómpreme un coco. Compadre, coco no compro','Erre con erre, guitarra; erre con erre, barril','Como poco coco como, poco coco compro','Di tres veces rápido: «Tres platos de trigo para tres tigres»'],
'Bailes':['Baila la gallina|10','Baila como robot|10','Baila marimba con la persona de tu derecha|15','Baila sin mover los pies|10','Baila como abuelito en boda|10','Inventa un paso y que todos lo repitan','Baila en cámara lenta|10','Baila con un cojín como si fuera tu pareja|15'],
'Actuación':['Imita a alguien de la familia hasta que adivinen quién es','Haz como mono|10','Camina como pingüino por la sala','Actúa como si vendieras shucos en la calle|15','Llora como en una telenovela|10','Haz tu mejor cara chistosa hasta que alguien se ría','Quédate como estatua mientras te hacen reír|20','Narra lo que pasa aquí como partido de fútbol|15','Haz como ayudante de camioneta gritando la ruta|10','Pon cara de que te dieron un regalo feo'],
'Voz y canto':['Canta el coro de un villancico','Canta tu canción favorita con la boca cerrada para que la adivinen','Habla como bebé hasta tu próximo turno','Di tu nombre completo como locutor de radio','Canta «Las Mañanitas» como cantante de ópera|10','Haz el sonido de cinco animales seguidos','Cuenta un chiste, aunque sea malo','Ríete como bruja|5'],
'Cariño':['Dile algo bonito a la persona de tu izquierda','Dale un abrazo a la persona más grande de la familia','Cuenta tu mejor recuerdo de una Navidad','Échale porras a la persona que tú escojas','Di tres cosas que te gustan de tu familia']};
const TIEMPO={'Corto':[15,30],'Normal':[20,60],'Largo':[40,90]}, SON=['Reloj','Corazón','Tambor'];
let A={temas:Object.keys(TEMAS),retos:Object.keys(RETOS),tiempo:'Normal',son:'Reloj',voz:'Sí'};
// Los ajustes guardados se revisan: uno dañado no debe dejar el juego sin abrir.
try{
  const g=JSON.parse(localStorage.getItem('papa'))||{},hay=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
  for(const [k,o] of [['temas',TEMAS],['retos',RETOS]]){const l=Array.isArray(g[k])?[...new Set(g[k])].filter(x=>hay(o,x)):[];if(l.length)A[k]=l}
  if(hay(TIEMPO,g.tiempo))A.tiempo=g.tiempo;
  if(SON.includes(g.son))A.son=g.son;
  if(['Sí','No'].includes(g.voz))A.voz=g.voz;
}catch(e){}
const usados={};
function saca(src,cats,k){
  let l=cats.flatMap(c=>src[c].map(t=>[c,t]));
  const u=usados[k]??=new Set();
  let q=l.filter(x=>!u.has(x[1]));
  if(!q.length){l.forEach(x=>u.delete(x[1]));q=l}
  const r=q[Math.random()*q.length|0];u.add(r[1]);return r;
}
// ---- sonido
let ac,out,ruido;
function audio(){
  try{
    if(!ac){
      try{navigator.audioSession.type='playback'}catch(e){}
      ac=new (window.AudioContext||window.webkitAudioContext)();
      out=ac.createDynamicsCompressor();const g=ac.createGain();g.gain.value=1.5;out.connect(g).connect(ac.destination);
      ruido=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }
    ac.resume()?.catch(()=>{});
  }catch(e){}
}
function tono(f,f2,dur,vol,tipo='sine',en=0){
  if(!ac)return;const t=ac.currentTime+en,o=ac.createOscillator(),g=ac.createGain();
  o.type=tipo;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g).connect(out);o.start(t);o.stop(t+dur);
}
function soplo(dur,vol,f,f2){
  if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();
  s.buffer=ruido;l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(l).connect(g).connect(out);s.start(t);s.stop(t+dur);
}
function tic(n,h){
  if(A.son==='Corazón'){tono(95,45,.16,1);tono(80,40,.18,.8,'sine',.13);tono(190,90,.09,.4,'triangle')}
  else if(A.son==='Tambor'){tono(n%2?170:230,70,.17,1,'triangle');soplo(.05,.35,3000,600)}
  else tono((n%2?1000:1500)*(1+h*.35),700,.055,.8,'square');
  if(h>.7)tono(420+h*200,440+h*200,.07,.25,'sawtooth');
}
function boom(){soplo(1.8,1.3,5000,60);tono(170,28,1.3,1.3);tono(420,40,.4,.6,'sawtooth')}
function hablar(t){
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='es-MX';const v=speechSynthesis.getVoices();u.voice=v.find(x=>/es[-_](MX|US|419)/.test(x.lang))||v.find(x=>x.lang.startsWith('es'))||null;speechSynthesis.speak(u)}catch(e){}
}
const callar=()=>{try{speechSynthesis.cancel()}catch(e){}};
// ---- juego
let fase='listo',tema='',reto=['',''],timer,t2,cuenta,luz,inicio,dura,tope,n;
const quieto=matchMedia('(prefers-reduced-motion:reduce)');
function calor(h){root.style.setProperty('--h',h.toFixed(3));$('papa').classList.toggle('asustada',h>.45)}
function ponTema(t){tema=t;document.querySelectorAll('.t').forEach(e=>e.textContent=t)}
function nuevoTema(){ponTema(saca(TEMAS,A.temas,'t')[1])}
function ver(f){
  fase=f;const j=f==='jugando';
  $('juego').classList.toggle('jugando',j);$('listos').hidden=j;$('corriendo').hidden=!j;
  $('pum').hidden=f!=='pum';$('reto').hidden=f!=='reto';$('juego').inert=f==='pum'||f==='reto';
}
function alto(){clearTimeout(timer);clearTimeout(t2);clearInterval(cuenta);try{luz?.release()}catch(e){}luz=null}
function empezar(){
  alto();audio();if(A.voz==='Sí')hablar(tema);
  try{navigator.wakeLock?.request('screen').then(l=>{if(fase==='jugando')luz=l;else l.release()}).catch(()=>{})}catch(e){}
  const [a,b]=TIEMPO[A.tiempo];dura=(a+Math.random()*(b-a))*1000;
  tope=dura*(.6+Math.random()*.4); // la tensión máxima llega en un punto sorpresa
  inicio=performance.now();n=0;ver('jugando');late();
}
function late(){
  const e=performance.now()-inicio;if(e>=dura)return explota();
  const h=Math.min(1,e/tope);calor(h);tic(n++,h);
  if(!quieto.matches){const r=2+h*9,s=1+.03+h*.07;$('cuerpo').style.transformOrigin='160px 150px';
    $('cuerpo').animate([{transform:'none'},{transform:`scale(${s}) rotate(${n%2?r:-r}deg)`},{transform:'none'}],{duration:Math.min(260,1000-820*h)})}
  timer=setTimeout(late,Math.min(950-800*Math.pow(h,.8),dura-e));
}
function explota(){alto();callar();boom();try{navigator.vibrate?.([400,80,400])}catch(e){}ver('pum');t2=setTimeout(()=>{nuevoReto();ver('reto')},1900)}
function pintaReto(){
  const [c,x]=reto,[t,s]=x.split('|');$('tipo').textContent=c==='Trabalenguas'?'Di este trabalenguas sin trabarte':c;
  document.querySelectorAll('.r').forEach(e=>e.textContent=t);$('crono').hidden=!s;$('crono').textContent=`Contar ${s} segundos`;$('crono').disabled=false;
}
function nuevoReto(){clearInterval(cuenta);reto=saca(RETOS,A.retos,'r');pintaReto();callar();if(A.voz==='Sí')leeReto()}
function leeReto(){hablar((reto[0]==='Trabalenguas'?'Di este trabalenguas. ':'Tu reto es: ')+reto[1].split('|')[0])}
$('empezar').onclick=empezar;
$('cambiar').onclick=nuevoTema;
$('parar').onclick=()=>{alto();callar();calor(0);ver('listo')};
$('otro').onclick=()=>{audio();nuevoReto()};
$('oir').onclick=leeReto;
$('sigue').onclick=()=>{alto();callar();calor(0);nuevoTema();ver('listo');$('empezar').focus({preventScroll:true})};
$('crono').onclick=()=>{
  audio();let s=+reto[1].split('|')[1];$('crono').disabled=true;$('crono').textContent=s;tono(900,800,.08,.6,'square');
  cuenta=setInterval(()=>{s--;$('crono').textContent=s||'¡Tiempo!';if(s)tono(900,800,.08,.6,'square');else{clearInterval(cuenta);[520,660,880].forEach((f,i)=>tono(f,f,.25,.6,'triangle',i*.13));setTimeout(()=>{if($('crono').textContent==='¡Tiempo!')pintaReto()},2000)}},1000);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&fase==='jugando')$('parar').click()});
// ---- ajustes
const GR=[['temas','Temas que salen',Object.keys(TEMAS),1],['retos','Tipos de reto',Object.keys(RETOS),1],['tiempo','Cuánto tarda en explotar',Object.keys(TIEMPO)],['son','Sonido de la cuenta',SON],['voz','Leer en voz alta el tema y el reto',['Sí','No']]];
const on=(k,o)=>Array.isArray(A[k])?A[k].includes(o):A[k]===o;
$('ops').innerHTML=GR.map(([k,t,os])=>`<fieldset><legend>${t}</legend><div class="ops">${os.map(o=>`<button data-k="${k}" data-o="${o}">${o}${k==='tiempo'?` (${TIEMPO[o].join(' a ')} s)`:''}</button>`).join('')}</div></fieldset>`).join('');
const pinta=()=>$('ops').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',on(b.dataset.k,b.dataset.o)));
$('ops').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const {k,o}=b.dataset;
  if(Array.isArray(A[k])){const l=on(k,o)?A[k].filter(x=>x!==o):[...A[k],o];if(l.length)A[k]=l;if(k==='temas')nuevoTema()}
  else A[k]=o;
  if(k==='son'){audio();[0,1,2].forEach(i=>setTimeout(()=>tic(i,.2),i*350))}
  pinta();try{localStorage.setItem('papa',JSON.stringify(A))}catch(e){}
};
$('ajustes').onclick=()=>{pinta();$('panel').showModal()};
$('cerrar').onclick=()=>$('panel').close();
// ---- pantalla completa (donde el aparato lo permite)
const D=document,pide=root.requestFullscreen||root.webkitRequestFullscreen;
$('llena').hidden=!pide||!(D.fullscreenEnabled||D.webkitFullscreenEnabled)||matchMedia('(display-mode:standalone)').matches;
$('llena').onclick=()=>{try{if(D.fullscreenElement||D.webkitFullscreenElement)(D.exitFullscreen||D.webkitExitFullscreen).call(D);else pide.call(root)?.catch?.(()=>{})}catch(e){}};
D.addEventListener('fullscreenchange',()=>$('llena').textContent=D.fullscreenElement?'Salir de pantalla completa':'Pantalla completa');
// ---- dibujo de la explosión
const est=(p,r,q,f)=>`<polygon fill="${f}" points="${Array.from({length:p*2},(_,i)=>{const a=i*Math.PI/p,d=(i%2?q:r)*(i%4?1:.9);return (200+Math.cos(a)*d).toFixed(1)+','+(200+Math.sin(a)*d).toFixed(1)}).join(' ')}"/>`;
$('rayos').innerHTML=est(14,198,138,'#ee3a1c')+est(14,166,112,'#ff8a1f')+est(12,130,88,'#ffc21a');
// ---- arranque
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({tema,reto,enReto:fase==='reto'||fase==='pum'}));
const arranca=d=>{if(d?.tema)ponTema(d.tema);else nuevoTema();if(d?.enReto&&d.reto?.[1]){reto=d.reto;pintaReto();ver('reto')}else ver('listo')};
hot?.ready?hot.ready(arranca):arranca(hot?.data);
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
