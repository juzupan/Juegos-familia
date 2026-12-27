{
const W={
 "Animales":["Chucho","Gato","Gallina","Vaca","Caballo","Mono","Quetzal","Tortuga","Culebra","Pato","Marrano","Conejo","Elefante","León","Tiburón","Zancudo","Cangrejo","Mariposa","Rana","Burro","Oveja","Ardilla","Murciélago","Araña","Cocodrilo","Pájaro carpintero","Gallo","Pez","Jirafa","Pingüino"],
 "Comida chapina":["Tamal","Chuchito","Tortilla","Frijoles","Shuco","Elote","Atol","Pan dulce","Champurrada","Rellenitos","Tostada","Pepián","Chicharrón","Plátanos fritos","Huevos estrellados","Café","Aguacate","Sandía","Piña","Mango","Helado","Pollo frito","Pizza","Hamburguesa","Licuado","Garnachas","Paches","Ponche","Buñuelos","Churrasco","Hot dog","Mosh"],
 "Acciones":["Bailar","Nadar","Cocinar","Dormir","Manejar","Barrer","Trapear","Lavar trastes","Echar tortillas","Jugar fútbol","Tomarse una selfie","Bostezar","Estornudar","Llorar","Reírse","Pescar","Cantar","Correr","Andar en bici","Planchar","Lavarse los dientes","Bañarse","Peinarse","Quebrar una piñata","Echar cohetes","Hacer cola","Subirse a la camioneta","Regatear en el mercado","Volar barrilete","Rezar","Aplaudir","Silbar"],
 "Cosas":["Celular","Sombrilla","Escoba","Comal","Hamaca","Machete","Piñata","Llave","Televisión","Guitarra","Marimba","Pelota","Mochila","Sombrero","Lentes","Reloj","Tijeras","Martillo","Cuchara","Licuadora","Refrigeradora","Silla","Vela","Barrilete","Trompo","Tenis","Bicicleta","Moto","Tuc tuc","Camioneta","Avión","Cohetillos","Yoyo","Capirucho"],
 "Personas y oficios":["Doctor","Enfermera","Policía","Bombero","Maestro","Mecánico","Albañil","Panadero","Chofer de camioneta","Ayudante de camioneta","Mesero","Barbero","Futbolista","Payaso","Bebé","Abuelito","Heladero","Lustrador","Tortillera","Agente de tránsito","Cocinero","Agricultor","Pescador","Guardia de seguridad","Marimbista","Fotógrafo","Dentista","Boxeador","Cantante","Piloto de avión"],
 "Lugares y tradiciones":["Mercado","Iglesia","Playa","Volcán","Lago","Feria","Tienda de barrio","Parque","Estadio","Hospital","Escuela","Cine","Semana Santa","Alfombra de aserrín","Procesión","Quema del diablo","Nacimiento","Posada","Navidad","Año Nuevo","Cumpleaños","Boda","Graduación","Barriletes gigantes","Día de la Independencia","Antorcha","Piscina","Gasolinera","Peluquería","Zoológico"]
};
const CATS=Object.keys(W),PRE=[30,60,90,120];
const $=i=>document.getElementById(i);
let S={dur:60,left:60,run:false,word:"",cat:"",on:CATS.slice(),used:[],pts:0,hid:false,over:false};
let end=0,timer=null,ac=null,lastTick=-1;

function fmt(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}

function render(){
  $("pts").textContent=S.pts;
  $("t").textContent=fmt(S.left);
  $("fill").style.width=(S.dur?Math.max(0,S.left/S.dur*100):0)+"%";
  $("clock").classList.toggle("low",S.run&&S.left<=10);
  $("play").textContent=S.run?"⏸ Pausar":(S.left<S.dur&&S.left>0?"▶ Seguir":"▶ Iniciar");
  $("play").classList.toggle("run",S.run);
  $("draw").textContent=S.word?"🔄 Cambiar palabra":"🎲 Sortear palabra";
  $("cat").textContent=S.word?S.cat:"¿Listos?";
  $("word").textContent=S.word||"Toca «Sortear»";
  $("card").classList.toggle("hid",S.hid&&!!S.word);
  $("presets").innerHTML=PRE.map(p=>`<button data-p="${p}" class="${p===S.dur?"on":""}">${({30:"30 s",60:"1 min",90:"1½ min",120:"2 min"})[p]}</button>`).join("");
  $("chips").innerHTML=CATS.map(c=>`<button data-c="${c}" class="${S.on.includes(c)?"on":""}" aria-pressed="${S.on.includes(c)}">${c}</button>`).join("");
  $("over").classList.toggle("show",S.over);
  $("overMsg").textContent=S.pts===1?"Llevan 1 acierto":"Llevan "+S.pts+" aciertos";
}

function beep(f,d,v){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type="square";g.gain.value=v||.08;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.stop(ac.currentTime+d)}catch(e){}}
function unlock(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}}

function draw(){
  const pool=[];S.on.forEach(c=>W[c].forEach(w=>pool.push([c,w])));
  if(!pool.length){S.word="";S.cat="Elijan al menos un tema";render();return}
  let free=pool.filter(p=>!S.used.includes(p[1])&&p[1]!==S.word);
  if(!free.length){S.used=[];free=pool.filter(p=>p[1]!==S.word)}
  const [c,w]=free[Math.floor(Math.random()*free.length)];
  S.cat=c;S.word=w;S.used.push(w);
  const card=$("card");card.classList.remove("pop");void card.offsetWidth;card.classList.add("pop");
  render();
}

function tick(){
  S.left=(end-performance.now())/1000;
  const s=Math.ceil(S.left);
  if(s<=5&&s>0&&s!==lastTick){beep(880,.12);lastTick=s}
  if(S.left<=0){S.left=0;stop();S.over=true;beep(440,.9,.15);setTimeout(()=>beep(330,.9,.15),250);try{navigator.vibrate?.([300,120,300])}catch(e){}}
  render();
}
function start(){
  if(S.left<=0)S.left=S.dur;
  if(!S.word)draw();
  S.run=true;end=performance.now()+S.left*1000;lastTick=-1;
  clearInterval(timer);timer=setInterval(tick,200);render();
}
function stop(){S.run=false;clearInterval(timer);render()}
function setDur(d){d=Math.min(600,Math.max(10,d));const wasRun=S.run;if(wasRun){S.left=Math.max(1,S.left+(d-S.dur));end=performance.now()+S.left*1000}else S.left=d;S.dur=d;render()}

$("draw").addEventListener("click",()=>{unlock();draw()});
$("play").addEventListener("click",()=>{unlock();S.run?stop():start()});
$("hit").addEventListener("click",()=>{unlock();if(!S.word)return draw();S.pts++;beep(1200,.15);draw()});
$("reset").addEventListener("click",()=>{stop();S.left=S.dur;S.pts=0;S.word="";S.cat="";S.over=false;render()});
$("again").addEventListener("click",()=>{unlock();S.over=false;S.left=S.dur;S.word="";render()});
$("card").addEventListener("click",()=>{if(!S.word)return;S.hid=!S.hid;render()});
$("minus").addEventListener("click",()=>setDur(S.dur-10));
$("plus").addEventListener("click",()=>setDur(S.dur+10));
$("presets").addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(b){if(S.run)stop();S.dur=+b.dataset.p;S.left=S.dur;render()}});
$("chips").addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;const c=b.dataset.c;S.on=S.on.includes(c)?S.on.filter(x=>x!==c):[...S.on,c];render()});
render();
}
