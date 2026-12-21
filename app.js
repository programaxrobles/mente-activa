import {CONFIG} from './config.js';
import {EJ,ORDEN,ANIMOS,CASI,vozOps,azar,mezcla,cap} from './ejercicios.js';
import {forma,cara} from './figuras.js';
import {di,voz,calla} from './voz.js';
import * as S from './estado.js';
import {hayNube,dentro,entrar,salir,sincroniza} from './nube.js';

const app=document.getElementById('app'),q=(s,e=app)=>e.querySelector(s),qq=(s,e=app)=>[...e.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const I={voz:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12v8h5l8 7V5l-8 7zM22 11q4 5 0 10M26 7q7 9 0 18"/></svg>',ok:'<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18l8 8L28 8"/></svg>',candado:'<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M7 15h20v14H7zM11 15v-4a6 6 0 0 1 12 0v4"/></svg>'};
const estrella=si=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.4 4.8 1.7 7.1L12 17.7 5.700 21.500l1.700-7.100L2 9.600 9 9z" fill="${si?'#FFB800':'none'}"/></svg>`;
const MUNDOS=[['El huerto','conejo'],['La cocina','cafetera'],['El mercado','queso'],['La biblioteca','buho'],['La feria','fresa'],['El puerto','barco'],['El río','rana'],['El corral','gallina'],['El jardín','maceta'],['La playa','sol'],['La fiesta','guitarra'],['El pueblo','casa']];
const espera=ms=>new Promise(r=>setTimeout(r,ms));

// ---- cosas comunes
let repite=()=>{};const OSC=matchMedia('(prefers-color-scheme:dark)');OSC.addEventListener('change',()=>letra());
const dice=(...a)=>{repite=()=>di(a.flat());return di(a.flat())};
function letra(){document.documentElement.style.setProperty('--k',[1,1.2,1.4][S.aj.letra]);document.documentElement.dataset.letra=S.aj.letra;document.documentElement.dataset.tema=S.aj.tema=='auto'?OSC.matches?'oscuro':'claro':S.aj.tema;document.querySelector('meta[name=theme-color]').content=document.documentElement.dataset.tema=='oscuro'?'#0D0D11':'#F2F2F5';qq('.mas').forEach(b=>{b.textContent=S.aj.letra==2?'A−':'A+';b.ariaLabel=S.aj.letra==2?'Volver a la letra normal':'Letra más grande'})}
app.addEventListener('click',e=>{if(e.target.closest('.mas')){S.aj.letra=(S.aj.letra+1)%3;S.guardaAj();letra()}if(e.target.closest('.oir')){const v=voz.activa;voz.on(true);repite();if(!v){S.aj.voz=true;S.guardaAj()}}});
const ayudas=`<button type="button" class="oir">${I.voz}Oír</button><button type="button" class="mas">A+</button>`;
function pinta(html){calla();app.innerHTML=html;letra();scrollTo(0,0);const h=q('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
function pregunta(titulo,si,no){const d=document.getElementById('duda');d.innerHTML=`<div><h2>${titulo}</h2><button class="gordo" value="1">${si}</button><button value="0">${no}</button></div>`;d.showModal();return new Promise(r=>{d.onclick=e=>{const b=e.target.closest('button');if(b){d.close(b.value)}};d.onclose=()=>{r(d.returnValue=='1');d.returnValue=''}})}

// ---- nube
let nubeMal=false;
async function sube(){if(!hayNube||!dentro())return;try{const m=await sincroniza(b=>S.une(S.E,b));if(m)S.recibe(m);nubeMal=false}catch(e){nubeMal=true;if(!dentro()&&!leccion)pantEntrar('Vuelve a entrar para guardar tu progreso.')}}
let pend=null;
const avisaNube=()=>{const e=q('#nube');if(e)e.textContent=!hayNube?'El progreso se guarda solo en este aparato.':nubeMal?'Sin conexión. Se guardará cuando vuelva internet.':'Tu progreso está guardado en la nube.'};
const guardaNube=()=>pend??=sube().finally(()=>{pend=null;avisaNube()});
addEventListener('online',guardaNube);
document.addEventListener('visibilitychange',()=>{if(document.hidden)calla();else if(dentro()&&!leccion)guardaNube().then(()=>{if(!leccion&&q('.casa.inicio'))inicio(1)})});

// ---- entrar
function pantEntrar(msg=''){
  pinta(`<main class="centro"><p class="logo">Mente<br>Activa</p><h1>${msg||'¡Hola! Vamos a entrar'}</h1><form><label>Usuario<input id="u" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required></label><label>Contraseña<input id="c" name="password" type="password" autocomplete="current-password" required></label><button type="button" class="suave" id="ver" aria-pressed="false">Ver la contraseña</button><p class="aviso" role="alert" hidden></p><button class="gordo">Entrar</button></form></main>`);
  q('#ver').onclick=e=>{const v=q('#c').type=='password';q('#c').type=v?'text':'password';e.target.textContent=v?'Ocultar la contraseña':'Ver la contraseña';e.target.ariaPressed=v};
  q('form').onsubmit=async e=>{e.preventDefault();const b=q('form .gordo'),a=q('.aviso');b.disabled=true;b.textContent='Entrando…';a.hidden=true;
    try{await entrar(q('#u').value,q('#c').value);await guardaNube();inicio()}
    catch(x){a.textContent=x.estado==400?'El usuario o la contraseña no coinciden. Prueba otra vez.':x.estado==429?'Demasiados intentos. Espera un minuto y prueba otra vez.':'No hay conexión. Mira si tienes internet.';a.hidden=false;b.disabled=false;b.textContent='Entrar'}};
}

// ---- pantallas principales
const ICO={inicio:'<circle cx="6" cy="19" r="2.6"/><circle cx="18" cy="5" r="2.6"/><path d="M8.600 19H16a3.500 3.500 0 0 0 0-7H8a3.500 3.500 0 0 1 0-7h7.400"/>',practicar:'<rect x="3" y="3" width="7.500" height="7.500" rx="2"/><rect x="13.500" y="3" width="7.500" height="7.500" rx="2"/><rect x="3" y="13.500" width="7.500" height="7.500" rx="2"/><rect x="13.500" y="13.500" width="7.500" height="7.500" rx="2"/>',progreso:'<path d="M5 20v-6M12 20V4M19 20v-10"/>'};
const barra=x=>`<nav aria-label="Secciones">${[['inicio','Camino'],['practicar','Practicar'],['progreso','Progreso']].map(([k,t])=>`<button type="button" data-ir="${k}" ${k==x?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>${t}</button>`).join('')}</nav>`;
const cabeza=`<header><span class="marca">Mente Activa</span>${ayudas}</header>`;
const IR={inicio:()=>inicio(),practicar,progreso};
app.addEventListener('click',e=>{const b=e.target.closest('[data-ir]');if(b)IR[b.dataset.ir]()});
const dias=n=>`${n==1?'día seguido':'días seguidos'}`;
function inicio(callado){
  leccion=null;const i=S.siguiente(),m=Math.floor(i/5),[nom,dib]=MUNDOS[m%12],r=S.racha(),tot=Object.keys(S.E.dias).length,h=new Date().getHours(),sal=h<6||h>20?'Buenas noches':h<14?'Buenos días':'Buenas tardes';
  const y=scrollY;
  pinta(`${cabeza}<main class="casa inicio"><section class="hola"><img src="dibujos/${dib}.svg" alt=""><h1>${sal}${CONFIG.nombre?', '+esc(CONFIG.nombre):''}</h1><p>${S.E.dias[S.hoy()]?'Hoy ya has entrenado. Puedes hacer otra.':'Hoy toca la lección '+(i+1)+'.'}</p></section>
  <button type="button" class="gordo" data-lec="${i}">Empezar</button>
  <section class="marcas"><div><b>${r||tot}</b>${r?dias(r):tot==1?'día entrenado':'días entrenados'}</div><div><b>${S.estrellas()}</b>estrellas</div></section>
  <section class="ancho">${semana()}</section>
  ${m?`<button type="button" class="suave" id="antes">Repetir lecciones pasadas</button>`:''}
  <section class="mundo"><header><img src="dibujos/${dib}.svg" alt=""><h2>${nom}</h2></header><ol class="senda">${[0,1,2,3,4].map(k=>paso(m*5+k,i)).join('')}</ol><p>Después viene: ${MUNDOS[(m+1)%12][0].replace(/^E/,'e').replace(/^L/,'l')}.</p></section></main>${barra('inicio')}`);
  if(q('#antes'))q('#antes').onclick=()=>pasadas(m);
  if(callado===1)scrollTo(0,y);
  repite=()=>di(['¡Hola! Vamos a entrenar la memoria.']);
}
const paso=(n,i)=>{const e=S.E.lecciones[n];return`<li><button type="button" class="paso ${n==i?'ahora':''}" data-lec="${n}" ${n>i?'disabled':''}><b>${e?I.ok:n>i?I.candado:n+1}</b><span>Lección ${n+1}${e?`<br><span class="estre" role="img" aria-label="${e} de 3 estrellas">${[1,2,3].map(x=>estrella(x<=e)).join('')}</span>`:''}</span></button></li>`};
function pasadas(m){pinta(`${cabeza}<main class="casa"><h1 class="solo">Lecciones pasadas</h1>${Array.from({length:m},(_,k)=>m-1-k).map(k=>`<section class="mundo" style="grid-column:auto;grid-row:auto"><header><img src="dibujos/${MUNDOS[k%12][1]}.svg" alt=""><h2>${MUNDOS[k%12][0]}</h2></header><ol class="senda">${[0,1,2,3,4].map(x=>paso(k*5+x,S.siguiente())).join('')}</ol></section>`).join('')}</main>${barra('inicio')}`);repite=()=>{}}
app.addEventListener('click',e=>{const b=e.target.closest('[data-lec]');if(b&&!b.disabled)empieza(+b.dataset.lec)});
function practicar(){leccion=null;pinta(`${cabeza}<main class="casa"><h1 class="solo">¿Qué quieres practicar?</h1><section class="lista-ej solo">${ORDEN.map(k=>`<button type="button" data-ej="${k}"><img src="dibujos/${EJ[k].icono}.svg" alt=""><strong>${EJ[k].nombre}</strong><small>${EJ[k].desc}</small></button>`).join('')}</section></main>${barra('practicar')}`);repite=()=>{};qq('[data-ej]').forEach(b=>b.onclick=()=>empieza(-1,b.dataset.ej))}
const semana=()=>{const lun=(new Date().getDay()+6)%7;return`<div class="semana">${['lunes','martes','miércoles','jueves','viernes','sábado','domingo'].map((d,i)=>{const f=S.hoy(i-lun),si=S.E.dias[f];return`<div role="img" class="${i==lun?'hoy':''}" aria-label="${d}${i==lun?', hoy':''}${si?', entrenado':''}"><small>${d=='miércoles'?'X':d[0].toUpperCase()}</small><b>${+f.slice(8)}</b><i class="${si?'si':''}">${si?I.ok:''}</i></div>`}).join('')}</div>`};
function progreso(){
  leccion=null;const nl=Object.keys(S.E.lecciones).length,nd=Object.keys(S.E.dias).length;
  pinta(`${cabeza}<main class="casa"><h1 class="solo">Tu progreso</h1>
  <section class="marcas solo"><div><b>${nl}</b>${nl==1?'lección hecha':'lecciones hechas'}</div><div><b>${nd}</b>${nd==1?'día entrenado':'días entrenados'}</div></section>
  <section class="solo"><h2>Esta semana</h2>${semana()}</section>
  <section class="solo"><h2 style="margin-bottom:14px">Tu nivel en cada ejercicio</h2><div class="barras">${ORDEN.map(k=>`<div><span>${EJ[k].nombre}<em style="font-style:normal">${S.nivel(k)} de 10</em></span><i style="--v:${S.nivel(k)}"></i></div>`).join('')}</div></section>
  <section class="ajustes solo"><h2>Ajustes</h2><div class="seg" role="group" aria-label="Color de la pantalla">${[['claro','Claro'],['oscuro','Oscuro'],['auto','Auto']].map(([k,t])=>`<button type="button" data-tema="${k}">${t}</button>`).join('')}</div><button type="button" class="blanco" id="voz"></button><p class="nota" id="nube"></p>${hayNube?'<button type="button" class="suave" id="salir">Salir de la cuenta</button>':''}<p class="citas">Voz: corpus Sharvard de Aubanel, García Lecumberri y Cooke, CC BY 3.0. Estos ejercicios son un pasatiempo y no sustituyen el consejo de un médico.</p></section></main>${barra('progreso')}`);
  const v=()=>q('#voz').textContent=S.aj.voz?'Voz encendida. Tocar para apagar':'Voz apagada. Tocar para encender';v();avisaNube();repite=()=>{};const t=()=>qq('.seg button').forEach(b=>b.ariaPressed=b.dataset.tema==S.aj.tema);t();qq('.seg button').forEach(b=>b.onclick=()=>{S.aj.tema=b.dataset.tema;S.guardaAj();letra();t()});
  q('#voz').onclick=()=>{S.aj.voz=!S.aj.voz;S.guardaAj();voz.on(S.aj.voz);v();if(S.aj.voz)di(['La voz está encendida.'])};
  if(hayNube)q('#salir').onclick=async()=>{if(await pregunta('¿Salir de la cuenta? Para volver hará falta la contraseña.','Quedarme','Salir'))return;await guardaNube();if(nubeMal&&await pregunta('No hay conexión y el último progreso no está guardado en la nube. Si sales, se pierde.','Quedarme','Salir igualmente'))return;salir();S.borraLocal();pantEntrar()};
}

// ---- lección
let leccion=null;
function empieza(i,solo){leccion={i,ids:solo?[solo]:S.leccion(i),k:0,fallos:0,intento:0,solo};ejercicio()}
async function dejar(){if(leccion.solo||!leccion.k&&!leccion.intento||!await pregunta('¿Quieres dejar la lección?','Seguir aquí','Dejarla'))return leccion?.solo?practicar():inicio()}
function marco(t,p=''){
  const L=leccion;pinta(`<header><div class="tramos" ${L.solo?'hidden':''} role="img" aria-label="${L.k} de ${L.ids.length} ejercicios hechos">${L.ids.map((_,j)=>`<i class="${j<L.k?'hecho':''}"></i>`).join('')}</div><button type="button" id="fuera">Salir</button>${ayudas}${L.solo?'':`<span class="cuenta ancho">Ejercicio ${L.k+1} de ${L.ids.length}</span>`}</header><main class="ejer"><div class="texto" aria-live="polite"><h1>${t}</h1><p id="pista">${p}</p></div><div class="juego"></div><div class="pie"></div></main>`);
  q('#fuera').onclick=dejar;
}
const titulo=(t,p='')=>{q('h1').innerHTML=t;q('#pista').innerHTML=p};
const boton=(t,f,c='gordo')=>{const b=document.createElement('button');b.type='button';b.className=c;b.textContent=t;b.onclick=f;q('.pie').append(b);return b};
const pie=()=>q('.pie').innerHTML='';
function ejercicio(){
  const L=leccion,id=L.ids[L.k],n=Math.max(1,S.nivel(id)-(L.intento&&!L.baja?1:0));L.baja=0;
  const s=EJ[id].gen(n),yo={};L.yo=yo;L.s=s;
  const fin=(ok,muestra)=>{if(leccion!==L||L.yo!==yo)return;L.yo=null;
    if(!L.intento)S.apunta(id,ok);if(!ok)L.fallos++;muestra?.();
    const t=ok?ANIMOS[azar(ANIMOS.length)]:CASI[azar(CASI.length)],sol=s.sol_??s.sol??'';
    titulo(t,ok?'':esc(sol));scrollTo(0,0);pie();
    if(ok){L.k++;qq('.tramos i').forEach((e,j)=>e.className=j<L.k?'hecho':'')}
    const otra=!ok&&!L.intento;if(!ok&&!otra)L.k++;
    boton(otra?'Probar otra vez':L.k==L.ids.length?'Terminar':'Siguiente',()=>{L.intento=otra?1:0;L.k==L.ids.length?final():ejercicio()}).focus({preventScroll:true});
    if(!ok&&L.k&&!otra)qq('.tramos i').forEach((e,j)=>e.className=j<L.k?'hecho':'');
    dice(ok?[t]:[t,...(s.decirSol_??s.decirSol??[s.sol].filter(Boolean))])};
  if(s.estudio)estudia(s,()=>TIPOS[s.tipo](s,fin));else TIPOS[s.tipo](s,fin);
}
function final(){
  const L=leccion;if(L.solo){L.k=0;L.intento=0;pinta(`<main class="centro"><img src="dibujos/${EJ[L.solo].icono}.svg" alt=""><h1>${EJ[L.solo].nombre}</h1><p>Vas por el nivel ${S.nivel(L.solo)} de 10.</p><button class="gordo" type="button" id="mas1">Hacer otro</button><button class="suave" type="button" data-ir="practicar">Elegir otro ejercicio</button></main>`);q('#mas1').onclick=()=>empieza(-1,L.solo);guardaNube();return}
  const e=L.fallos<2?3:L.fallos<4?2:1,[,d]=MUNDOS[Math.floor(L.i/5)%12];S.termina(L.i,e);guardaNube();const r=S.racha();
  pinta(`<main class="centro"><img src="dibujos/${d}.svg" alt=""><h1>¡Lección terminada!</h1><div class="fiesta" role="img" aria-label="${e} de 3 estrellas">${[1,2,3].map(x=>estrella(x<=e)).join('')}</div><p>Llevas ${r} ${dias(r)}.</p><button class="gordo" type="button" data-ir="inicio">Volver al camino</button></main>`);
  dice('¡Lección terminada!','Un día más entrenando la memoria.');
}

// ---- piezas del tablero
const dentroDe=o=>(o.img?`<img src="${o.img}" alt="${esc(o.txt||'')}">`:o.forma?forma(o.forma):o.cara?cara(o.cara):'');
function carta(o,{cols=2,fila,nombre=true,tag='button',i,clase='',tapada}={}){
  if(o.hueco)return'<div class="carta hueco" role="img" aria-label="Falta uno">?</div>';
  const graf=dentroDe(o),tx=o.txt&&(!graf||nombre&&cols<3)?`<span>${esc(cap(o.txt))}</span>`:'';
  return`<${tag} ${tag=='button'?'type="button"':''} class="carta ${clase} ${tapada?'tapada':''} ${fila?'fila':''} ${graf?'':o.n?'num':'texto'}" ${i!=null?`data-i="${i}"`:''} ${o.num?`data-n="${o.num}"`:''} aria-label="${esc(tapada?'Carta '+o.num:o.txt||(o.cara?'Persona '+(i+1):''))}" ${tag=='div'?'role="img"':''}>${graf}${tx}</${tag}>`}
const tablero=(ops,c,o={})=>`<div class="tablero ${o.fila||!dentroDe(ops[0])?'lista':''}" style="--c:${c};--filas:${Math.ceil(ops.length/c)}${c>2?';--min:104px;--alto:200px':''}">${ops.map((x,i)=>carta(x,{cols:c,i,...o})).join('')}</div>`;
const chapa=(e,h=I.ok,c='')=>e.insertAdjacentHTML('beforeend',`<span class="chapa ${c}">${h}</span>`);
const marca=e=>{e.classList.add('esta','salta');chapa(e)};
const quieto=()=>qq('.juego button').forEach(b=>b.disabled=true);

async function estudia(s,sigue){
  const e=s.estudio;marco(e.titulo,e.texto?'':'Sin prisa.');
  const c=s.cols==1?1:e.items?.length==1?1:e.nombres||e.items?.length<=4?2:3;
  q('.juego').innerHTML=e.texto?`<div class="relato">${e.texto.map(t=>`<p>${t}</p>`).join('')}</div>`:tablero(e.items,c,{tag:'div',nombre:true});
  boton('Ya está',sigue);
  if(e.texto){const p=qq('.relato p');repite=()=>di(e.decir,{al:i=>p.forEach((x,j)=>x.classList.toggle('suena',j==i-1))}).then(()=>p.forEach(x=>x.classList.remove('suena')));repite()}else dice(e.decir);
}
const TIPOS={
 elige(s,fin,k=0){
  const p=s.preguntas[k],c=s.cols;marco(esc(p.titulo),p.pista);
  let v='';if(p.vista)v=`<div class="vista ${p.tira?'tira':''}" style="--c:${p.tira?4:3}">${p.vista.map(x=>carta(x,{cols:3,tag:'div'})).join('')}</div>`;
  if(p.numeros)v=`<div class="numeros">${p.numeros.map(x=>`<span>${x}</span>`).join('')}<span class="hueco" role="img" aria-label="Falta uno">?</span></div>`;
  if(p.compra)v=`<div class="tienda">${p.compra.map(x=>`<div><img src="${x.img}" alt="">${x.txt}<b>${x.precio}</b></div>`).join('')}<div class="paga">Pagas con<b>${p.paga} €</b></div></div>`;
  q('.juego').innerHTML=v+tablero(p.ops,c,{tapada:!!p.ops[0].num,nombre:!p.ops[0].num});
  const b=qq('.tablero .carta');
  const acaba=i=>{calla();const ok=i===p.ok;quieto();
    if(ok&&k<s.preguntas.length-1){b[i].classList.remove('tapada');marca(b[i]);titulo(ANIMOS[0],'');pie();di([ANIMOS[0]]);const y=leccion?.yo;setTimeout(()=>{if(leccion?.yo===y&&y)TIPOS.elige(s,fin,k+1)},1500);return}
    s.sol_=p.sol;s.decirSol_=p.decirSol;fin(ok,()=>{b.forEach(x=>x.classList.remove('tapada'));marca(b[p.ok]);b.forEach((x,j)=>j!=p.ok&&x.classList.add('floja'));const h=q('.vista .hueco');if(h)h.outerHTML=carta(p.ops[p.ok],{cols:3,tag:'div',clase:'esta'});const u=q('.numeros .hueco');if(u){u.className='esta';u.textContent=p.ops[p.ok].txt}})};
  b.forEach((x,i)=>x.onclick=()=>acaba(i));
  boton('No me acuerdo',()=>acaba(-1),'suave').textContent=p.numeros||p.compra||p.tira||!s.estudio?'No lo sé':'No me acuerdo';
  dice(p.decir,vozOps(p));
 },
 marca(s,fin){
  marco(s.titulo,s.pista);q('.juego').innerHTML=tablero(s.ops,s.cols,{fila:s.fila});const b=qq('.tablero .carta'),el=new Set;
  b.forEach((x,i)=>{x.ariaPressed=false;x.onclick=()=>{const k=s.ops[i].k;if(el.has(k)){el.delete(k);q('.chapa',x)?.remove()}else{if(el.size==s.bien.length){titulo(s.titulo,`Solo ${s.bien.length==1?'es una':'son '+s.bien.length}. Toca una marcada para quitarla.`);return}el.add(k);chapa(x,I.ok,'sol')}x.classList.toggle('elegida',el.has(k));x.ariaPressed=el.has(k);l.disabled=el.size<s.bien.length;l.style.opacity=l.disabled?.6:1}});
  const acaba=()=>{calla();quieto();const ok=el.size==s.bien.length&&s.bien.every(k=>el.has(k));fin(ok,()=>b.forEach((x,i)=>{x.classList.remove('elegida');q('.chapa',x)?.remove();s.bien.includes(s.ops[i].k)?marca(x):x.classList.add('floja')}))};
  const l=boton('Listo',acaba);l.disabled=true;boton('No me acuerdo',()=>{el.clear();acaba()},'suave');dice(s.decir);
 },
 numero(s,fin){
  marco(s.titulo);q('.juego').innerHTML=`<div class="cuentaza"><span>${s.cuenta} =</span><output aria-live="polite"></output></div><div class="teclas">${[1,2,3,4,5,6,7,8,9].map(x=>`<button type="button">${x}</button>`).join('')}<button type="button" class="palabra">Borrar</button><button type="button">0</button><button type="button" class="palabra listo">Listo</button></div>`;
  let v='';const o=q('output'),pon=t=>{if(!o.isConnected||q('.teclas button').disabled)return;if(t=='Borrar')v=v.slice(0,-1);else if(t=='Listo'){if(v)acaba()}else if(v.length<4)v=v=='0'?t:v+t;if(o.isConnected&&t!='Listo')o.textContent=v};
  const acaba=()=>{calla();quieto();const ok=+v===s.res&&v!=='';fin(ok,()=>{o.textContent=s.res;o.classList.add('esta')})};
  qq('.teclas button').forEach(b=>b.onclick=()=>pon(b.textContent));
  tecla=e=>{if(/^\d$/.test(e.key))pon(e.key);else if(e.key=='Backspace')pon('Borrar');else if(e.key=='Enter'&&!document.activeElement?.matches('button')){e.preventDefault();pon('Listo')}};
  boton('No lo sé',()=>{v='';acaba()},'suave');dice(s.decir);
 },
 parejas(s,fin){
  marco(s.titulo,s.pista);const N=s.cartas.length,c=N>6?3:2;q('.juego').innerHTML=tablero(s.cartas.map((x,i)=>({...x,num:i+1})),c,{tapada:true,nombre:false});
  const b=qq('.tablero .carta');let a=[],mal=null,hechas=0,tiros=0;
  const tapa=()=>{if(mal){clearTimeout(mal.t);mal.l.forEach(i=>{b[i].classList.add('tapada');b[i].ariaLabel='Carta '+(i+1)});mal=null}};
  b.forEach((x,i)=>x.onclick=()=>{if(!x.classList.contains('tapada'))return;tapa();x.classList.remove('tapada');x.ariaLabel=s.cartas[i].txt;a.push(i);if(a.length<2)return;
    const [p,r]=a;a=[];tiros++;if(s.cartas[p].k==s.cartas[r].k){[p,r].forEach(j=>{marca(b[j]);b[j].disabled=true});if(++hechas==N/2){const y=leccion?.yo;setTimeout(()=>{if(leccion?.yo===y)fin(true)},900)}}else mal={l:[p,r],t:setTimeout(tapa,2600)}});
  dice(s.decir);
 },
 puzle(s,fin){
  marco(s.titulo,s.pista);const N=s.c*s.f;let o;do o=mezcla([...Array(N).keys()]);while(o.some((x,i)=>x==i)&&N>1);
  q('.juego').innerHTML=`<img class="modelo" src="${s.img}" alt="Así tiene que quedar"><div class="puz" style="grid-template:repeat(${s.f},1fr)/repeat(${s.c},1fr)">${o.map((_,i)=>`<button type="button" data-i="${i}"></button>`).join('')}</div>`;
  const b=qq('.puz button'),pon=()=>b.forEach((x,i)=>{const p=o[i];x.style.background=`url(${s.img}) ${s.c>1?p%s.c/(s.c-1)*100:0}% ${s.f>1?Math.floor(p/s.c)/(s.f-1)*100:0}%/${s.c*100}% ${s.f*100}%`;x.ariaLabel=`Sitio ${i+1}, pieza ${p+1}${p==i?', bien puesta':''}`});pon();let a=null;
  b.forEach((x,i)=>x.onclick=()=>{if(a===null){a=i;x.classList.add('elegida');return}b[a].classList.remove('elegida');if(a!=i){[o[a],o[i]]=[o[i],o[a]];pon()}a=null;if(o.every((p,j)=>p==j)){quieto();q('.puz').classList.add('hecho');fin(true)}});
  dice(s.decir);
 },
 async secuencia(s,fin){
  marco(s.titulo);q('.juego').innerHTML=tablero(s.cartas,s.cols);const b=qq('.tablero .carta'),de=k=>b[s.cartas.findIndex(x=>x.k==k)],y=leccion.yo;let j=0,listo=false;
  const enciende=k=>b.forEach(x=>{x.classList.toggle('floja',k!=null&&x!==de(k));x.classList.toggle('elegida',k!=null&&x===de(k))});
  const muestra=async()=>{listo=false;j=0;qq('.chapa').forEach(x=>x.remove());pie();titulo('Mira el orden');b.forEach(x=>x.disabled=true);
    if(!await di([s.decir[0]],{minimo:900})||leccion?.yo!==y)return;await espera(300);
    if(!await di(s.serie.map(k=>s.voces[k]),{minimo:1300,al:i=>enciende(s.serie[i])})||leccion?.yo!==y)return;
    enciende(null);titulo(s.titulo2,`Son ${s.serie.length} dibujos.`);b.forEach(x=>x.disabled=false);listo=true;boton('Verlo otra vez',muestra,'suave');di(s.decir2)};
  b.forEach((x,i)=>x.onclick=()=>{if(!listo)return;calla();const k=s.cartas[i].k;
    if(k==s.serie[j]){j++;q('.chapa',x)?.remove();chapa(x,j);x.classList.remove('salta');void x.offsetWidth;x.classList.add('salta');if(j==s.serie.length){listo=false;quieto();fin(true)}}
    else{listo=false;quieto();fin(false,()=>qq('.chapa').forEach(z=>z.remove()))}});
  repite=()=>{if(leccion?.yo===y)muestra()};muestra();
 },
 orden(s,fin){
  marco(s.titulo,s.pista);q('.juego').innerHTML=tablero(s.ops.map(t=>({txt:t})),1);const b=qq('.tablero .carta');let j=0,err=0;
  b.forEach((x,i)=>x.onclick=()=>{if(s.ops[i]==s.pasos[j]){j++;x.disabled=true;x.classList.add('esta');chapa(x,j);di([s.pasos[j-1]+'.']);titulo(s.titulo,j<s.pasos.length?'¿Y después?':'');
      if(j==s.pasos.length){const y=leccion?.yo;setTimeout(()=>{if(leccion?.yo===y)fin(err<2,ordena)},1400)}}
    else{err++;x.classList.remove('no');void x.offsetWidth;x.classList.add('no');titulo(s.titulo,'Ese va después. Prueba con otro.');di(['Ese va después.'])}});
  const ordena=()=>{const t=q('.tablero');s.pasos.forEach((p,n)=>{const x=b[s.ops.indexOf(p)];x.disabled=true;x.classList.add('esta');if(!q('.chapa',x))chapa(x,n+1);t.append(x)})};
  boton('No lo sé',()=>{calla();fin(false,ordena)},'suave');dice(s.decir);
 }};
let tecla=null;addEventListener('keydown',e=>{if(q('.teclas'))tecla?.(e)});

// ---- arranque
voz.on(S.aj.voz);
addEventListener('storage',()=>{try{S.recibe(JSON.parse(localStorage.getItem('nuez-progreso')))}catch{}});
if(dentro()){inicio();guardaNube().then(()=>{if(!leccion&&q('.casa.inicio'))inicio(1)})}else pantEntrar();
try{if('serviceWorker'in navigator&&!/[?&]sinsw/.test(location.search))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch{}
if(/^(localhost|127)/.test(location.hostname))window.__nuez={S,empieza,EJ,ver:(id,n)=>{S.E.niv[id]={n,r:0,t:1};empieza(-1,id)},L:()=>leccion};
