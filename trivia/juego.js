{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const C=['Navidad y tradiciones','Guatemala','Cine y tele','Música','Animales','Ciencia','Deportes','Geografía','Historia','Comida'];
// D[juego de preguntas][tema] = cinco [pregunta, respuesta, dato extra], de fácil a difícil
const D=[[
[['¿Qué bebida caliente de frutas se sirve en Nochebuena en Guatemala?','El ponche'],
['¿Qué personaje se quema en Guatemala cada 7 de diciembre?','El diablo','La Quema del Diablo'],
['¿Cuántas noches duran las posadas?','Nueve','Del 16 al 24 de diciembre'],
['¿Qué santo montó el primer nacimiento, en Greccio, Italia, en 1223?','San Francisco de Asís'],
['¿Qué país le regala cada año a Londres el árbol de Navidad de Trafalgar Square?','Noruega','En agradecimiento por el apoyo en la Segunda Guerra Mundial']],
[['¿Cuál es el ave nacional de Guatemala?','El quetzal'],
['¿Qué lago está rodeado por los volcanes Tolimán, Atitlán y San Pedro?','El lago de Atitlán'],
['¿Cuál es la flor nacional de Guatemala?','La monja blanca','Es una orquídea'],
['¿Qué guatemalteco escribió «El señor presidente»?','Miguel Ángel Asturias'],
['¿Cuál es el volcán más alto de Centroamérica?','El Tajumulco','Mide unos 4,220 metros y está en San Marcos']],
[['¿Dentro de qué objeto se esconde El Chavo del 8?','Un barril'],
['¿Cómo se llama el vaquero de «Toy Story»?','Woody'],
['¿Qué película de 1997 sobre un barco ganó 11 premios Óscar?','Titanic'],
['¿Cuál era el nombre real de Cantinflas?','Mario Moreno'],
['¿Qué director mexicano ganó el Óscar por «La forma del agua»?','Guillermo del Toro']],
[['¿Cuál es el instrumento nacional de Guatemala?','La marimba'],
['¿Qué grupo formaron John, Paul, George y Ringo?','Los Beatles'],
['¿Qué cantautor guatemalteco lanzó el disco «Historias»?','Ricardo Arjona'],
['¿A qué cantante cubana se le conoce como la Reina de la Salsa?','Celia Cruz'],
['¿Quién compuso el vals «Luna de Xelajú»?','Paco Pérez']],
[['¿Cuántas patas tiene una araña?','Ocho'],
['¿Cuál es el animal terrestre más rápido?','El guepardo','También se le llama chita'],
['¿Cuál es el único mamífero que vuela de verdad?','El murciélago'],
['¿Cuántos corazones tiene un pulpo?','Tres'],
['¿Qué animal australiano tiene huellas dactilares muy parecidas a las humanas?','El koala']],
[['¿A qué planeta se le llama el planeta rojo?','Marte'],
['¿Qué sustancia tiene la fórmula H₂O?','El agua'],
['¿Qué gas toman las plantas del aire para hacer la fotosíntesis?','Dióxido de carbono','CO₂'],
['¿Cuál es el órgano más grande del cuerpo humano?','La piel'],
['¿Qué metal tiene el símbolo químico Au?','El oro','Del latín «aurum»']],
[['¿Cuántos jugadores de cada equipo hay en la cancha al empezar un partido de fútbol?','Once'],
['¿Cuántos aros tiene el símbolo olímpico?','Cinco'],
['¿Cada cuántos años se celebran los Juegos Olímpicos de verano?','Cada cuatro años'],
['¿Cuántos kilómetros tiene un maratón?','42 kilómetros','Exactamente 42.195'],
['¿En qué ciudad fueron los primeros Juegos Olímpicos modernos, en 1896?','Atenas']],
[['¿Cuál es la capital de Francia?','París'],
['¿Cuál es el océano más grande del mundo?','El Pacífico'],
['¿Cuál es el país más grande del mundo?','Rusia'],
['¿Cuál es el desierto cálido más grande del mundo?','El Sahara'],
['¿Cuál es la capital de Australia?','Canberra','No es Sídney']],
[['¿En qué año llegó Cristóbal Colón a América?','1492'],
['¿Qué civilización construyó el Coliseo?','Los romanos'],
['¿Quién fue la primera persona en pisar la Luna?','Neil Armstrong','En 1969'],
['¿En qué año se independizó Guatemala de España?','1821'],
['¿Qué muro cayó en 1989?','El Muro de Berlín']],
[['¿De qué país es originaria la pizza?','Italia'],
['¿Con qué fruta se hace el guacamol?','El aguacate'],
['¿De qué país es el sushi?','Japón'],
['¿De qué semilla se hace el chocolate?','El cacao'],
['¿Qué plato frío guatemalteco se come el 1 de noviembre?','El fiambre']]
],[
[['¿Qué tres regalos llevaron los Reyes Magos?','Oro, incienso y mirra'],
['¿Qué frutita amarilla y aromática se ensarta en collares para adornar en Navidad en Guatemala?','La manzanilla'],
['¿Qué ballet de Chaikovski ocurre en Nochebuena?','El cascanueces'],
['¿En qué país nació el villancico «Noche de paz»?','Austria','Se cantó por primera vez en 1818'],
['San Nicolás, que inspiró a Santa Claus, fue obispo en tierras que hoy son ¿de qué país?','Turquía','En la antigua ciudad de Myra']],
[['¿En qué ciudad maya de Petén está el Templo del Gran Jaguar?','Tikal'],
['¿Cómo se llama el libro sagrado de los mayas k’iche’?','Popol Vuh'],
['¿En qué año se firmaron los Acuerdos de Paz en Guatemala?','1996','El 29 de diciembre'],
['¿En qué deporte ganó Adriana Ruano el primer oro olímpico de Guatemala?','Tiro','Foso olímpico, en París 2024'],
['¿Quién compuso la música del Himno Nacional de Guatemala?','Rafael Álvarez Ovalle']],
[['¿En qué ciudad viven Los Simpson?','Springfield'],
['¿Qué película de Pixar trata sobre el Día de Muertos?','Coco'],
['¿Cuál fue el primer largometraje animado de Disney?','Blancanieves','Se estrenó en 1937'],
['¿Qué director guatemalteco hizo «Ixcanul» y «La Llorona»?','Jayro Bustamante'],
['¿Cuál fue la primera película en un idioma distinto del inglés que ganó el Óscar a mejor película?','Parásitos','De Corea del Sur, en 2020']],
[['¿De qué país es Shakira?','Colombia'],
['¿En qué banda cantaba Freddie Mercury?','Queen'],
['¿Cuántas teclas tiene un piano moderno?','88'],
['¿Quién compuso «Las cuatro estaciones»?','Antonio Vivaldi'],
['¿Qué cantautora guatemalteca coescribió el tema de la serie «Parks and Recreation»?','Gaby Moreno']],
[['¿Cuál es el animal más grande del planeta?','La ballena azul'],
['¿Cuál es el felino más grande de América?','El jaguar'],
['¿Qué ave puede volar hacia atrás?','El colibrí'],
['¿Qué mamífero tiene pico como de pato y pone huevos?','El ornitorrinco'],
['¿De qué color es la piel del oso polar debajo del pelo?','Negra']],
[['¿Cuál es el planeta más grande del sistema solar?','Júpiter'],
['¿Qué parte de la sangre transporta el oxígeno?','Los glóbulos rojos','Gracias a la hemoglobina'],
['¿Cuántos huesos tiene normalmente un adulto?','206'],
['¿Quién descubrió la penicilina en 1928?','Alexander Fleming'],
['¿Cuántos minutos tarda, más o menos, la luz del Sol en llegar a la Tierra?','Unos ocho minutos']],
[['¿De qué país era Pelé?','Brasil'],
['¿Qué deporte se juega en Wimbledon?','Tenis'],
['¿Qué atleta tiene el récord mundial de 100 metros, con 9.58 segundos?','Usain Bolt'],
['¿De qué color es la camiseta del líder del Tour de Francia?','Amarilla'],
['¿En qué país se jugó el primer Mundial de fútbol, en 1930?','Uruguay']],
[['¿En qué país están las pirámides de Guiza?','Egipto'],
['¿En qué país está Machu Picchu?','Perú'],
['¿Cuál es la montaña más alta del mundo sobre el nivel del mar?','El Everest'],
['¿Cuál es la capital de Canadá?','Ottawa'],
['¿Qué estrecho separa a España de Marruecos?','El estrecho de Gibraltar']],
[['¿Qué guerra terminó en 1945?','La Segunda Guerra Mundial'],
['¿Qué líder sudafricano pasó 27 años preso y luego fue presidente?','Nelson Mandela'],
['¿La tumba de qué faraón se encontró casi intacta en 1922?','Tutankamón'],
['¿En qué año empezó la Primera Guerra Mundial?','1914'],
['¿Qué famosa ciudad romana quedó sepultada por el Vesubio en el año 79?','Pompeya']],
[['¿De qué país es la paella?','España'],
['¿Con qué se hace el queso?','Con leche'],
['¿Con qué legumbre se hace el hummus?','Garbanzo'],
['¿Cuál es la especia más cara del mundo?','El azafrán'],
['¿Qué caldo de chompipe es típico de Cobán?','El kak’ik']]
],[
[['¿Qué se pone tradicionalmente en la punta del árbol de Navidad?','Una estrella'],
['¿Cómo se llama el reno de la nariz roja?','Rodolfo'],
['En la tradición española, ¿cuántas uvas se comen a medianoche en Año Nuevo?','Doce'],
['¿Cómo se llama la misa de medianoche de Nochebuena?','Misa del Gallo'],
['¿Quién escribió «Cuento de Navidad», la historia del señor Scrooge?','Charles Dickens']],
[['¿De qué colores es la bandera de Guatemala?','Celeste y blanco'],
['¿Cuál es el árbol nacional de Guatemala?','La ceiba'],
['¿Cuántos departamentos tiene Guatemala?','22'],
['¿En qué departamento está Semuc Champey?','Alta Verapaz'],
['¿Qué héroe nacional k’iche’ murió luchando contra Pedro de Alvarado?','Tecún Umán']],
[['¿De qué color son los Minions?','Amarillos'],
['¿Qué villano de «Star Wars» viste de negro y respira con una máscara?','Darth Vader'],
['¿A qué escuela de magia va Harry Potter?','Hogwarts'],
['¿Qué actor interpretó a Forrest Gump?','Tom Hanks'],
['¿Qué director hizo «Tiburón», «E.T.» y «Parque Jurásico»?','Steven Spielberg']],
[['¿Cuántas cuerdas tiene una guitarra clásica?','Seis'],
['¿De qué país es el mariachi?','México'],
['¿Quién canta «Despacito» junto a Daddy Yankee?','Luis Fonsi'],
['¿Qué compositor escribió su Novena Sinfonía estando casi sordo?','Beethoven'],
['¿A qué cantante le decían el Divo de Juárez?','Juan Gabriel']],
[['¿Qué animal tiene el cuello más largo?','La jirafa'],
['¿Qué planta comen casi todo el tiempo los osos panda?','Bambú'],
['¿Cuál es el ave más grande del mundo?','El avestruz'],
['¿Cuántos compartimentos tiene el estómago de una vaca?','Cuatro'],
['¿En qué animal marino es el macho el que lleva a las crías en el vientre?','El caballito de mar']],
[['¿Qué estrella está en el centro de nuestro sistema solar?','El Sol'],
['¿A cuántos grados centígrados hierve el agua al nivel del mar?','A 100 grados'],
['¿Quién propuso la teoría de la relatividad?','Albert Einstein'],
['¿Qué científica ganó el Nobel de Física y también el de Química?','Marie Curie'],
['¿Cuál es el gas más abundante en el aire que respiramos?','El nitrógeno','Es cerca del 78 %']],
[['¿En qué deporte se hizo famoso Michael Jordan?','Básquetbol'],
['¿De qué color es la tarjeta que expulsa a un jugador de fútbol?','Roja'],
['¿Cuántos jugadores de cada equipo hay en la cancha en un partido de básquetbol?','Cinco'],
['¿En qué país nació el judo?','Japón'],
['¿Quién ganó la primera medalla olímpica de Guatemala, en Londres 2012?','Erick Barrondo','Plata en marcha']],
[['¿Cuál es la capital de Italia?','Roma'],
['¿En qué continente está Egipto?','África'],
['¿Cuál es la capital de Japón?','Tokio'],
['¿Qué país de Centroamérica no tiene costa en el Caribe?','El Salvador'],
['¿Cuál es el país más pequeño del mundo?','El Vaticano']],
[['¿En qué civilización gobernaban los faraones?','La egipcia'],
['¿Qué barco famoso se hundió en 1912?','El Titanic'],
['¿Quién pintó la Mona Lisa?','Leonardo da Vinci'],
['¿Qué imperio tenía su capital en Tenochtitlan?','El azteca o mexica'],
['¿En qué año empezó la Revolución francesa?','1789']],
[['¿De qué grano se hacen las tortillas en Guatemala?','Maíz'],
['¿De qué fruta se hace el vino?','La uva'],
['¿Qué país sudamericano es famoso por su ceviche y su lomo saltado?','Perú'],
['¿Qué ingrediente hace que crezca la masa del pan?','La levadura'],
['¿Qué salsa italiana lleva albahaca, piñones, queso y aceite de oliva?','Pesto']]
],[
[['¿Qué día se celebra la Navidad?','El 25 de diciembre'],
['Según la Biblia, ¿en qué ciudad nació Jesús?','Belén'],
['¿Qué día se hacen bromas por los Santos Inocentes?','El 28 de diciembre'],
['¿Cómo se llaman los tres Reyes Magos?','Melchor, Gaspar y Baltasar'],
['¿De qué país viene la tradición del árbol de Navidad decorado?','Alemania']],
[['¿Cómo se llama la moneda de Guatemala?','Quetzal'],
['¿En qué ciudad está el Arco de Santa Catalina?','Antigua Guatemala'],
['¿A qué ciudad le decimos Xela?','Quetzaltenango'],
['¿Cuál es el lago más grande de Guatemala?','El lago de Izabal'],
['¿Qué municipio es famoso por su mercado y su iglesia de Santo Tomás?','Chichicastenango']],
[['¿Cómo se llama el pececito payaso que su papá busca por todo el océano?','Nemo'],
['¿Qué superhéroe es en secreto Bruce Wayne, o Bruno Díaz?','Batman'],
['¿De qué país es la telenovela «Yo soy Betty, la fea»?','Colombia'],
['¿Qué director hizo «Titanic» y «Avatar»?','James Cameron'],
['¿Qué actriz mexicana protagonizó «Roma», de 2018?','Yalitza Aparicio']],
[['¿A quién se le conoce como el Rey del Pop?','Michael Jackson'],
['¿Qué baile y música es típico de Buenos Aires?','El tango'],
['¿De qué país era Bob Marley?','Jamaica'],
['¿Qué grupo sueco canta «Dancing Queen»?','ABBA'],
['¿En qué ciudad nació Mozart?','Salzburgo','Hoy está en Austria']],
[['¿Qué insecto hace la miel?','La abeja'],
['¿Qué reptil es famoso por cambiar de color?','El camaleón'],
['¿El delfín es pez o mamífero?','Mamífero'],
['¿Qué anfibio mexicano puede regenerar sus patas?','El ajolote'],
['¿De qué color es la sangre del pulpo?','Azul']],
[['¿Cómo se llama el satélite natural de la Tierra?','La Luna'],
['¿Qué planeta es famoso por sus grandes anillos?','Saturno'],
['¿Cuántos planetas tiene el sistema solar?','Ocho'],
['¿Quién escribió «El origen de las especies»?','Charles Darwin'],
['¿Qué partícula del átomo tiene carga negativa?','El electrón']],
[['¿En qué deporte se hacen los jonrones?','Béisbol'],
['¿Cuántos puntos vale un triple en básquetbol?','Tres'],
['¿En qué deporte fue campeón Muhammad Ali?','Boxeo'],
['¿Qué nadador ganó 23 medallas de oro olímpicas?','Michael Phelps'],
['¿Qué gimnasta rumana sacó el primer 10 perfecto en unos Juegos Olímpicos?','Nadia Comaneci','En Montreal 1976']],
[['¿Cuál es la capital de España?','Madrid'],
['¿Qué país de Europa tiene forma de bota?','Italia'],
['¿En qué ciudad está la Estatua de la Libertad?','Nueva York'],
['¿Cuál es la capital de Honduras?','Tegucigalpa'],
['¿Qué cordillera separa a Chile de Argentina?','Los Andes']],
[['¿Con cuántos barcos hizo Colón su primer viaje a América?','Tres'],
['¿Quién fue el primer presidente de Estados Unidos?','George Washington'],
['¿Qué imperio construyó Machu Picchu?','El inca'],
['¿Qué conquistador español fundó la primera capital de Guatemala?','Pedro de Alvarado'],
['¿Quién desarrolló la imprenta de tipos móviles en Europa?','Johannes Gutenberg']],
[['¿De qué país son los tacos al pastor?','México'],
['¿De qué fruta se hace la masa de los rellenitos?','Plátano'],
['¿De qué fruto sale el aceite de oliva?','La aceituna'],
['¿De qué país es el kimchi?','Corea'],
['¿Qué especia le da el color amarillo al curry?','La cúrcuma']]
]];
// Finales: [tema, pregunta, respuesta, dato extra]
const FF=[['guatemaltecos famosos','Dos guatemaltecos han ganado el Premio Nobel. ¿Quiénes son?','Miguel Ángel Asturias y Rigoberta Menchú','Literatura en 1967 y Paz en 1992'],
['nuestros vecinos','¿Con qué cuatro países limita Guatemala?','México, Belice, Honduras y El Salvador',''],
['el espacio','¿Cuáles son los ocho planetas, en orden desde el Sol?','Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano y Neptuno',''],
['el planeta','¿Cuáles son los cinco océanos?','Pacífico, Atlántico, Índico, Ártico y Antártico',''],
['arte','¿Quién pintó el techo de la Capilla Sixtina?','Miguel Ángel','Entre 1508 y 1512'],
['historia de Centroamérica','¿Qué cinco países formaron la República Federal de Centroamérica?','Guatemala, El Salvador, Honduras, Nicaragua y Costa Rica','']];
const KEY='trivia-familiar-1',FIN=9,ALL=C.map((_,i)=>i);
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
/* S.g[ronda] = [{c: tema, q: [juego de preguntas usado en cada nivel]}]; S.seen = preguntas ya jugadas, también en partidas anteriores */
function deal(S,r){
  const G=S.g.filter((_,j)=>j!==r&&j<S.n),uses=c=>G.filter(g=>g.some(x=>x.c===c)).length;
  const cs=mix(S.cats).sort((a,b)=>uses(a)-uses(b)).slice(0,S.cnt[r]).sort((a,b)=>a-b);
  S.g[r]=cs.map(c=>({c,q:[0,1,2,3,4].map(i=>{
    const own=G.flatMap(g=>g.filter(x=>x.c===c).map(x=>x.q[i])),free=mix(D.map((_,q)=>q)).filter(q=>!own.includes(q));
    let ok=free.filter(q=>!S.seen.includes(`${c}-${i}-${q}`));
    if(!ok.length){S.seen=S.seen.filter(k=>!k.startsWith(`${c}-${i}-`));ok=free}
    return ok[0]??0})}));
  const ks=mix(cs.flatMap(c=>[1,2,3,4].map(i=>`${r}-${c}-${i}`)));
  S.dbl=S.dbl.filter(k=>+k.split('-')[0]!==r).concat(ks.slice(0,r?2:1));
}
function fresh(t,o){
  const S={r:1,n:o?.n||3,cnt:o?.cnt||[3,4,5,6],fin:o?.fin??true,cats:o?.cats||[...ALL],seen:o?.seen||[],g:[],used:{},dbl:[],
    teams:t||[{id:1,n:'Los Tamales',a:0},{id:2,n:'Los Ponches',a:0}],turn:(t||[{id:1}])[0].id,neg:o?.neg??true,bet:{},fj:{},fs:0,cur:null,show:false,tm:null,fx:null,fq:0};
  for(let r=0;r<S.n;r++)deal(S,r);
  let ok=mix(FF.map((_,i)=>i)).filter(i=>!S.seen.includes('f'+i));if(!ok.length){S.seen=S.seen.filter(k=>k[0]!=='f');ok=[0]}S.fq=ok[0];
  return S}
// Revisa un estado que viene de otro aparato o del guardado. Devuelve una copia limpia, o null si algo no cuadra.
const ent=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const equipos=l=>{const T=[];for(const t of Array.isArray(l)?l.slice(0,6):[])if(t&&ent(t.id,1,9999)&&!T.some(x=>x.id===t.id))T.push({id:t.id,n:(typeof t.n==='string'&&t.n.slice(0,20))||'Equipo',a:ent(t.a,-1e6,1e6)?t.a:0});return T};
function limpio(o){
  if(!o||typeof o!=='object'||!Array.isArray(o.g)||!ent(o.n,1,4)||!(ent(o.r,1,o.n)||o.r===FIN))return null;
  const teams=equipos(o.teams),g=o.g.slice(0,o.n);
  if(!teams.length||g.length<o.n||!g.every(G=>Array.isArray(G)&&G.length>0&&G.length<=6&&new Set(G.map(x=>x?.c)).size===G.length&&G.every(x=>x&&ent(x.c,0,C.length-1)&&Array.isArray(x.q)&&x.q.length===5&&x.q.every(q=>ent(q,0,D.length-1)))))return null;
  const hay=k=>{if(typeof k!=='string'||!/^\d-\d{1,2}-[0-4]$/.test(k))return false;const[r,c]=k.split('-').map(Number);return r<o.n&&g[r].some(x=>x.c===c)};
  const mapa=(m,f)=>{const s={};for(const t of teams){const v=m?.[t.id];if(f(v))s[t.id]=v}return s},signo=v=>v===1||v===-1;
  const used={};for(const k of Object.keys(o.used||{}))if(hay(k))used[k]=mapa(o.used[k],signo);
  const cats=ALL.filter(i=>Array.isArray(o.cats)&&o.cats.includes(i)),tm=o.tm,fx=o.fx;
  return{r:o.r,n:o.n,cnt:[3,4,5,6].map((d,i)=>ent(o.cnt?.[i],1,6)?o.cnt[i]:d),fin:o.fin!==false,neg:o.neg!==false,cats:cats.length?cats:[...ALL],
    seen:Array.isArray(o.seen)?o.seen.filter(k=>typeof k==='string'&&/^(\d{1,2}-\d-\d{1,2}|f\d{1,2})$/.test(k)).slice(0,2000):[],
    g:g.map(G=>G.map(x=>({c:x.c,q:[...x.q]}))),used,dbl:Array.isArray(o.dbl)?o.dbl.filter(hay):[],teams,turn:teams.some(t=>t.id===o.turn)?o.turn:teams[0].id,
    bet:mapa(o.bet,v=>ent(v,0,1e6)),fj:mapa(o.fj,signo),fs:ent(o.fs,0,3)?o.fs:0,cur:hay(o.cur)?o.cur:null,show:o.show===true,
    tm:tm&&Number.isFinite(tm.id)&&ent(tm.sec,1,600)&&Number.isFinite(tm.end)?{id:tm.id,sec:tm.sec,end:tm.end}:null,
    fx:fx&&['ok','no','open'].includes(fx.k)&&Number.isFinite(fx.id)?{k:fx.k,id:fx.id}:null,fq:ent(o.fq,0,FF.length-1)?o.fq:0};
}
const good=o=>{if(o?.g)return limpio(o);const t=equipos(o?.teams);return t.length?fresh(t.map(x=>({...x,a:0})),{neg:o.neg!==false}):null};
const began=r=>Object.keys(S.used).some(k=>+k.split('-')[0]===r);
const see=k=>{if(!S.seen.includes(k))S.seen.push(k)};
const ask=k=>{const[r,c,i]=k.split('-').map(Number);return D[S.g[r].find(x=>x.c===c).q[i]][c][i]};
let S=fresh(),mode='menu',room=null,ac,T=null,fxSeen=0,first=true,sending=0;
const scr=()=>mode==='pantalla',pre=()=>mode==='presentador';
const save=()=>{if(scr()||mode==='menu')return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}send()};
const val=k=>{const[r,,i]=k.split('-').map(Number);return(i+1)*100*(r+1)*(S.dbl.includes(k)?2:1)};
const pts=(v,j)=>j>0?v:j<0&&S.neg?-v:0;
const base=t=>t.a+Object.keys(S.used).reduce((s,k)=>s+pts(val(k),S.used[k][t.id]),0);
const cap=t=>Math.max(base(t),500);
const total=t=>{const w=S.fin?Math.min(S.bet[t.id]||0,cap(t)):0;return base(t)+(S.fj[t.id]>0?w:S.fj[t.id]<0?-w:0)};
const num=n=>(n<0?'−':'')+Math.abs(n).toLocaleString('en-US');

function draw(){
  save();
  $('tabs').innerHTML=[...Array(S.n).keys()].map(i=>[i+1,'Ronda '+(i+1)]).concat([[FIN,S.fin?'Final':'Ganador']]).map(([v,x])=>`<button data-r="${v}" aria-pressed="${v===S.r}">${x}</button>`).join('');
  $('scores').innerHTML=S.teams.map(t=>`<div class="${t.id===S.turn&&S.r<FIN?'on':''}"><span>${esc(t.n)}</span><b class="n">${num(total(t))}</b></div>`).join('');
  $('board').hidden=S.r===FIN;$('final').hidden=S.r!==FIN;
  const G=S.r<FIN?S.g[S.r-1]:[],done=G.length&&G.every(x=>[0,1,2,3,4].every(i=>S.used[`${S.r-1}-${x.c}-${i}`]));
  $('next').hidden=!done;if(done){$('nt').textContent=`Terminó la ronda ${S.r}`;$('nb').textContent=S.r<S.n?`Ir a la ronda ${S.r+1}`:S.fin?'Ir a la final':'Ver al ganador'}
  if(S.r<FIN)$('board').style.setProperty('--c',G.length),$('board').innerHTML=G.map(x=>[C[x.c],x.c]).map(([c,ci])=>`<div class="cat"><h2>${c}</h2>${[0,1,2,3,4].map(i=>{const k=`${S.r-1}-${ci}-${i}`,u=S.used[k],w=u&&S.teams.find(t=>u[t.id]>0),v=(i+1)*100*S.r;return`<button class="t ${u?'u':''}" data-k="${k}" aria-label="${c}, ${v}${u?', ya jugada':''}">${u?(w?esc(w.n.slice(0,12)):'Jugada'):v}</button>`}).join('')}</div>`).join('');
  else drawFinal();
  drawQ();
}
function drawFinal(){
  const s=S.fin?S.fs:3,T_=S.teams,F=FF[S.fq].slice(1);if(S.fin&&s>1)see('f'+S.fq);let h;
  if(s===0&&scr())h=`<h2>Pregunta final: ${FF[S.fq][0]}</h2><p>Decidan en secreto cuánto apuestan y díganselo al presentador. Se puede apostar todo lo ganado, o hasta 500 si van abajo.</p>`+T_.map(t=>`<div class="row"><b>${esc(t.n)}</b><span>Máximo ${num(cap(t))}</span></div>`).join('');
  else if(s===0)h=`<h2>Pregunta final: ${FF[S.fq][0]}</h2><p>Cada equipo decide en secreto cuánto apuesta y luego lo anota aquí. Se puede apostar todo lo ganado, o hasta 500 si van abajo.</p>`+T_.map(t=>`<div class="row"><b>${esc(t.n)}</b><label for="w${t.id}">Máximo ${num(cap(t))}</label><input id="w${t.id}" data-w="${t.id}" type="number" inputmode="numeric" min="0" max="${cap(t)}" placeholder="0" value="${S.bet[t.id]||''}"></div>`).join('')+`<div class="ctl"><button class="sun" data-fs="1">Ver la pregunta</button></div>`;
  else if(s<3)h=`<h2>${F[0]}</h2>`+(s===1?`<p>Escriban su respuesta en un papel, sin que los demás la vean.</p>${pre()?`<div class="n ans" style="align-self:start"><span class="hint">Solo tú la ves</span>${F[1]}</div>`:""}<div class="bar"><i class="fill"></i></div><div class="ctl"><button id="fgo">Iniciar 60 segundos</button><button class="sun" data-fs="2">${pre()?'Mostrar respuesta':'Ver respuesta'}</button></div>`
    :`<div class="n ans" style="align-self:start">${F[1]}${F[2]?`<small>${F[2]}</small>`:''}</div>`+T_.map(t=>`<div class="row"><b>${esc(t.n)}</b><span>Apostó ${num(Math.min(S.bet[t.id]||0,cap(t)))}</span>${scr()?(S.fj[t.id]?`<span class="n">${S.fj[t.id]>0?"Acertó":"Falló"}</span>`:""):`<button class="ok" data-f="${t.id}" data-j="1" aria-pressed="${S.fj[t.id]===1}">Acertó</button><button class="no" data-f="${t.id}" data-j="-1" aria-pressed="${S.fj[t.id]===-1}">Falló</button>`}</div>`).join('')+`<div class="ctl"><button class="sun" data-fs="3">Ver al ganador</button></div>`);
  else{const R=[...T_].sort((a,b)=>total(b)-total(a)),m=total(R[0]),W=R.filter(t=>total(t)===m);
    h=`<h2>${W.length>1?'¡Empate! '+W.map(t=>esc(t.n)).join(' y '):'¡Gana '+esc(W[0].n)+'!'}</h2>`+R.map(t=>`<div class="row ${total(t)===m?'win':''}"><b>${esc(t.n)}</b><span class="n">${num(total(t))}</span></div>`).join('')+`<div class="ctl">${S.fin?'<button data-fs="2">Corregir</button>':""}<button class="sun" id="again">Jugar otra vez</button></div>`}
  $('final').innerHTML=h;
}
function beep(f,d){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(d?.2:.0001,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+(d||.05));o.start();o.stop(ac.currentTime+(d||.05))}catch(e){}}
const fx=k=>{S.fx={k,id:Date.now()};play(k)};
const play=k=>{if(k==='ok'){beep(880,.2);setTimeout(()=>beep(1320,.4),130)}else if(k==='no')beep(130,.6);else if(k==='open')beep(560,.15)};
function stop(){T=S.tm=null;tick()}
function run(sec){beep(400,0);T=S.tm={id:Date.now(),sec,end:Date.now()+sec*1000};tick();save()}
function tick(){
  const l=T?Math.max(0,T.end-Date.now()):0,x=T?(l?Math.ceil(l/1000)+' segundos':'¡Tiempo!'):0;
  document.querySelectorAll('.fill').forEach(i=>i.style.width=T?l/T.sec/10+'%':'100%');
  if($('go'))$('go').textContent=x||'Iniciar 20 segundos';if($('fgo'))$('fgo').textContent=x||'Iniciar 60 segundos';
  if(T&&!l&&!T.done){T.done=1;beep(330,.9)}
}
setInterval(tick,200);
function openQ(k){S.cur=k;S.show=!!S.used[k];stop();fx('open');draw()}
function closeQ(){S.cur=null;stop();draw()}
function drawQ(){
  const d=$('q'),k=S.cur;
  if(!k||S.r===FIN||mode==='menu'||scr()&&!document.body.classList.contains('on')){if(d.open)d.close();return}
  const c=+k.split('-')[1],[q,a,x]=ask(k);
  $('qc').textContent=C[c]+', '+num(val(k))+' puntos';$('dbl').hidden=!S.dbl.includes(k);$('qt').textContent=q;
  $('qa').innerHTML=(pre()?`<span class="hint">${S.show?'Ya está en la pantalla':'Solo tú la ves'}</span>`:'')+a+(x?`<small>${x}</small>`:'');
  $('qa').hidden=!S.show&&!pre();$('see').hidden=$('go').hidden=S.show;$('see').textContent=pre()?'Mostrar respuesta':'Ver respuesta';
  judge();if(!d.open)d.showModal();
}
function reveal(){stop();S.show=true;use(S.cur)}
function use(k){const[r,c,i]=k.split('-').map(Number);see(`${c}-${i}-${S.g[r].find(x=>x.c===c).q[i]}`);return S.used[k]=S.used[k]||{}}
function judge(){const u=S.used[S.cur]||{},v=val(S.cur);$('judge').innerHTML=S.teams.map(t=>{const j=u[t.id];return`<div><b>${esc(t.n)}</b>${scr()?`<span class="n res ${j>0?'y':j<0?'x':''}">${j>0?'+'+v:j<0?(S.neg?'−'+v:'Falló'):num(total(t))}</span>`:`<button class="ok" data-t="${t.id}" data-j="1" aria-pressed="${j===1}">Acertó +${v}</button><button class="no" data-t="${t.id}" data-j="-1" aria-pressed="${j===-1}">Falló${S.neg?' −'+v:''}</button>`}</div>`}).join('')}
function drawT(){
  $('cl').innerHTML=C.map((c,i)=>{const on=S.cats.includes(i);return`<button data-c="${i}" aria-pressed="${on}" ${on&&S.cats.length<2?'disabled':''}>${c}</button>`}).join('');
  const step=(id,name,v,lo,hi,txt)=>`<div class="row"><b>${name}</b><button data-s="${id}" data-d="-1" ${v<=lo?'disabled':''} aria-label="${name}: menos">−</button><span>${txt}</span><button data-s="${id}" data-d="1" ${v>=hi?'disabled':''} aria-label="${name}: más">+</button></div>`;
  let last=1;for(let i=0;i<S.n;i++)if(began(i))last=i+1;last=Math.max(last,S.r<FIN?S.r:1);
  $('rl').innerHTML=step('n','Cantidad',S.n,last,4,S.n+(S.n>1?' rondas':' ronda'))+S.g.slice(0,S.n).map((g,i)=>{const v=g.length,b=began(i);return step(i,'Ronda '+(i+1),v,b?v:1,b?v:Math.min(6,S.cats.length),v+(v>1?' temas':' tema'))}).join('');
  $('rt').textContent=`En total son ${S.g.slice(0,S.n).reduce((a,g)=>a+g.length*5,0)} preguntas. Una ronda ya empezada no se puede cambiar.`;
  $('cfin').checked=S.fin;
  $('neg').checked=S.neg;$('add').disabled=S.teams.length>5;$('new').textContent='Juego nuevo';
  $('tl').innerHTML=S.teams.map(t=>`<div class="row"><input id="n${t.id}" data-n="${t.id}" maxlength="20" aria-label="Nombre del equipo" value="${esc(t.n)}"><button data-a="-100" data-i="${t.id}" aria-label="Quitar 100 puntos">−</button><span class="n">${num(total(t))}</span><button data-a="100" data-i="${t.id}" aria-label="Sumar 100 puntos">+</button><button data-del="${t.id}" ${S.teams.length<2?'disabled':''}>Quitar</button></div>`).join('');
}
const by=id=>S.teams.find(t=>t.id===+id);
function restart(){stop();S=fresh(S.teams.map(t=>({...t,a:0})),S);draw()}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){S.cur=null;stop();S.r=+b.dataset.r;draw()}};
$('board').onclick=e=>{const b=e.target.closest('.t');if(b)openQ(b.dataset.k)};
$('go').onclick=()=>run(20);
$('see').onclick=()=>{reveal();draw()};$('qx').onclick=closeQ;
$('q').oncancel=e=>{e.preventDefault();if(!scr())closeQ()};
$('judge').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  const c=S.cur,u=use(c),t=+b.dataset.t,j=+b.dataset.j;
  if(u[t]===j)delete u[t];else{if(j>0){for(const k in u)if(u[k]>0)delete u[k];S.turn=t;reveal();fx('ok')}else{stop();fx('no')}u[t]=j}
  draw()};
$('final').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='fgo')return run(60);if(b.id==='again')return restart();
  if(b.dataset.fs){stop();S.fs=+b.dataset.fs;draw()}
  if(b.dataset.f){const j=+b.dataset.j,t=b.dataset.f;S.fj[t]=S.fj[t]===j?0:j;if(S.fj[t])fx(j>0?'ok':'no');draw()}};
$('final').oninput=e=>{const w=e.target.dataset.w;if(w){S.bet[w]=Math.max(0,Math.min(Math.floor(+e.target.value)||0,cap(by(w))));save()}};
$('final').onchange=e=>{const w=e.target.dataset.w;if(w)e.target.value=S.bet[w]||''};
$('bTeams').onclick=()=>{drawT();$('tm').showModal()};$('tx').onclick=()=>$('tm').close();$('tm').onclose=draw;
$('tl').oninput=e=>{by(e.target.dataset.n).n=e.target.value||'Equipo';save()};
$('tl').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.a)by(b.dataset.i).a+=+b.dataset.a;
  if(b.dataset.del){S.teams=S.teams.filter(t=>t.id!==+b.dataset.del);if(!by(S.turn))S.turn=S.teams[0].id}
  save();drawT()};
$('cl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.c;
  S.cats=S.cats.includes(i)?S.cats.filter(x=>x!==i):[...S.cats,i];
  for(let r=0;r<S.n;r++)if(!began(r))deal(S,r);save();drawT()};
$('rl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=+b.dataset.d,k=b.dataset.s;
  if(k==='n'){S.n+=d;S.g.length=Math.min(S.g.length,S.n);S.dbl=S.dbl.filter(x=>+x.split('-')[0]<S.n);if(d>0)deal(S,S.n-1)}
  else{S.cnt[k]=S.g[k].length+d;deal(S,+k)}
  save();drawT()};
$('cfin').onchange=e=>{S.fin=e.target.checked;save()};
$('nb').onclick=()=>{S.cur=null;stop();S.r=S.r<S.n?S.r+1:FIN;draw();scrollTo(0,0)};
$('neg').onchange=e=>{S.neg=e.target.checked;save();drawT()};
$('add').onclick=()=>{const id=Math.max(...S.teams.map(t=>t.id))+1;S.teams.push({id,n:'Equipo '+(S.teams.length+1),a:0});save();drawT()};
$('new').onclick=e=>{if(e.target.textContent==='Juego nuevo')e.target.textContent='¿Borrar puntos y empezar?';else{restart();$('tm').close()}};

/* conexión: el presentador manda el estado completo; la pantalla solo lo dibuja */
const label=(a,b,ok)=>{$('conn').textContent=a;$('conn').classList.toggle('ok',!!ok);$('stat').textContent=b};
function emit(){if(!room||!pre())return;const m={...S,seen:[],left:S.tm?Math.max(0,S.tm.end-Date.now()):0};
  try{room.emit('st',m)?.catch?.(e=>label('No se pudo enviar: '+(e?.code||'error'),''))}catch(e){}}
function send(){if(pre()&&!sending)sending=setTimeout(()=>{sending=0;emit()},60)}
function receive(m){
  const s=scr()&&limpio(m);if(!s)return;
  const o=T,left=Number.isFinite(m.left)?Math.max(0,Math.min(m.left,6e5)):0;S=s;
  T=S.tm?(o&&o.id===S.tm.id?o:{...S.tm,end:Date.now()+left,done:left<=0}):null;
  document.body.classList.remove('idle');
  if(S.fx&&S.fx.id!==fxSeen){fxSeen=S.fx.id;if(!first)play(S.fx.k)}
  first=false;draw();tick();
}
const role=p=>p?.presence?.role;let jefe=null;
function peers(l){const a=(Array.isArray(l)?l:[]).filter(p=>!p.sameTab),pan=a.some(p=>role(p)==='pantalla'),pres=a.filter(p=>role(p)==='presentador'),otro='¡Hay otro presentador! Cambien el código';
  // La pantalla obedece al primer presentador que llegó, y a nadie más mientras siga conectado.
  if(!pres.some(p=>p.peer===jefe))jefe=pres[0]?.peer??null;
  const cod=' Código: '+(room?.codigo||''),lleno=room?.motivo==='lleno'&&'Sala llena: usen otro código';
  label(pres.length?otro:pan?'Pantalla conectada':lleno||'Buscando pantalla…'+cod,pres.length>1?otro:pres.length?'Conectado':lleno||'Sin presentador.'+cod,pan&&!pres.length)}
function hello(){if(!room)return;try{room.presence({role:mode})?.catch?.(()=>{});if(scr())room.emit('need',1)?.catch?.(()=>{})}catch(e){}emit()}
(async()=>{
  label('Conectando…','Conectando…');
  await 0; // espera a que route() lea el modo, para que al recargar también pida el código
  while(!scr()&&!pre())await new Promise(r=>addEventListener('hashchange',()=>setTimeout(r),{once:true}));
  try{room=await Sala.abrir()}catch(e){}
  if(!room)return label('Sin conexión: recarga para poner el código','Sin conexión: recarga para poner el código');
  room.on('st',m=>{if(m.peer===jefe)receive(m.data)});
  room.on('need',m=>{if(!m.sameTab)emit()});
  room.onPeers(c=>{peers(c.peers);emit()});
  room.onConnection(ok=>{if(ok){hello();peers(room.peers())}else label('Conectando…','Conectando…')},e=>label('Sin conexión: '+e.code,'Sin conexión: '+e.code));
  hello();
})();
setInterval(emit,2500);
$('begin').onclick=()=>{beep(440,0);document.body.classList.add('on');
  const el=document.documentElement;try{(el.requestFullscreen||el.webkitRequestFullscreen)?.call(el)?.catch?.(()=>{})}catch(e){}
  try{navigator.wakeLock?.request('screen').catch(()=>{})}catch(e){}
  if(!document.body.classList.contains('idle'))draw()};

function route(){
  const h=location.hash.slice(1);mode=['pantalla','presentador','solo'].includes(h)?h:'menu';
  document.body.dataset.v=mode;document.body.classList.toggle('idle',scr());
  if($('tm').open)$('tm').close();
  if(!scr()){try{const o=good(JSON.parse(localStorage.getItem(KEY)));if(o)S=o}catch(e){}T=S.tm=null}else first=true;
  draw();hello();
}
addEventListener('hashchange',route);
route();
}
