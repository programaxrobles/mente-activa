// Genera cada ejercicio según el nivel (1 a 10). Sin nada de pantalla: solo datos.
import {DIB,COMIDA,PUZLES,FORMAS,GENTE,MUJER,REFRANES,CATEG,INTRUSOS,CATNOM,HISTORIAS,PASOS,CALC,SERIES,CAMBIO,CONTRARIOS,CIFRAS,DIAS,ANIMALES,LEJOS} from './datos.js';
export const azar=n=>Math.floor(Math.random()*n);
export const mezcla=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=azar(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const toma=(a,n)=>mezcla(a).slice(0,n), uno=a=>a[azar(a.length)];
export const cap=s=>s[0].toUpperCase()+s.slice(1);
const corto=s=>cap(s.replace(/^(el|la|las|los) /,''));
const plural=k=>k=='uvas';
const dib=k=>({k,img:`dibujos/${k}.svg`,txt:corto(DIB[k])});
const todos=Object.keys(DIB), formas=Object.keys(FORMAS);
const forma=k=>({k,forma:k,txt:corto(FORMAS[k])});
const cara=p=>({k:p[0],cara:p});
// ventana de un banco según el nivel, sin repetir lo último que ha salido
const visto={};
function delBanco(id,lista,n,ancho){
  const ini=Math.round((lista.length-ancho)*(n-1)/9),v=visto[id]??=[];
  let op=lista.map((x,i)=>i).slice(ini,ini+ancho).filter(i=>!v.includes(id+n+':'+i));
  if(!op.length)op=lista.map((x,i)=>i).slice(ini,ini+ancho);
  const i=uno(op);v.push(id+n+':'+i);if(v.length>ancho*.6)v.shift();return lista[i];
}
const opciones=(bien,otras)=>{const l=mezcla([bien,...otras]);return{ops:l,ok:l.indexOf(bien)}};
const cerca=(x,pasos,min=0)=>{const s=new Set;for(const p of mezcla(pasos))if(x+p>=min&&s.size<2)s.add(x+p);let k=1;while(s.size<2){if(x+k!=x)s.add(x+k);k++}return[...s]};
const $=n=>a=>a[n-1];
const euros=x=>`${x} ${x==1?'euro':'euros'}`;

export const EJ={
 parejas:{nombre:'Parejas',desc:'Encuentra los dibujos iguales',icono:'conejo',gen(n){
  const p=toma(todos,$(n)([2,3,3,4,4,5,5,6,6,6]));
  return{tipo:'parejas',titulo:'Encuentra las parejas',pista:'Toca dos cartas para darles la vuelta.',decir:['Encuentra las parejas.','Toca dos cartas para darles la vuelta.'],cartas:mezcla([...p,...p]).map(dib)}}},
 donde:{nombre:'¿Dónde estaba?',desc:'Recuerda el sitio de cada dibujo',icono:'buho',gen(n){
  const N=$(n)([3,4,4,4,6,6,6,6,9,9]),q=$(n)([1,1,1,2,2,2,3,3,3,4]),c=toma(todos,N);
  return{tipo:'elige',cols:N<=4?2:3,estudio:{titulo:'Mira dónde está cada uno',items:c.map(dib),decir:['Mira dónde está cada uno. No hay prisa.',...c.map(k=>cap(DIB[k])+'.')]},
   preguntas:toma(c,q).map(k=>{const t=`¿Dónde ${plural(k)?'estaban':'estaba'} ${DIB[k]}?`;return{titulo:t,pista:'Toca su carta.',decir:[t,'Toca su carta.'],ops:c.map((x,i)=>({...dib(x),num:i+1})),ok:c.indexOf(k),sol:`${cap(DIB[k])} ${plural(k)?'estaban':'estaba'} en la carta ${c.indexOf(k)+1}.`}})}}},
 falta:{nombre:'¿Qué falta?',desc:'Uno se ha ido: ¿cuál era?',icono:'gato',gen(n){
  const N=$(n)([3,3,4,4,5,5,6,6,6,6]),m=toma(todos,N+2),c=m.slice(0,N),x=uno(c);
  const resto=n>6?mezcla(c):c;
  return{tipo:'elige',cols:3,estudio:{titulo:'Mira bien los dibujos',items:c.map(dib),decir:['Mira bien los dibujos. Luego uno se irá.',...c.map(k=>cap(DIB[k])+'.')]},
   preguntas:[{titulo:'¿Qué falta?',pista:'',decir:['¿Qué dibujo falta?'],vista:resto.map(k=>k==x?{hueco:1}:dib(k)),...opciones(dib(x),m.slice(N).map(dib)),sol:`${plural(x)?'Faltaban':'Faltaba'} ${DIB[x]}.`}]}}},
 formas:{nombre:'Formas',desc:'Memoriza las formas',icono:'sol',gen(n){
  const N=$(n)([1,2,2,3,3,3,4,4,5,5]),O=$(n)([4,4,6,6,6,9,9,9,9,9]),m=toma(formas,O),c=m.slice(0,N);
  return{tipo:'marca',cols:O<=4?2:3,estudio:{titulo:N==1?'Mira bien esta forma':'Mira bien estas formas',items:c.map(forma),decir:[N==1?'Mira bien esta forma.':'Mira bien estas formas.',...c.map(k=>cap(FORMAS[k])+'.')]},
   titulo:N==1?'¿Qué forma has visto?':`¿Qué ${N} formas has visto?`,pista:'Tócalas y pulsa «Listo».',decir:[N==1?'¿Qué forma has visto?':`¿Qué ${N} formas has visto?`,'Tócalas, y pulsa el botón Listo.'],ops:mezcla(m).map(forma),bien:c,sol:N==1?'Era esta.':'Eran estas.'}}},
 secuencia:{nombre:'Repite el orden',desc:'Mira el orden y repítelo',icono:'rana',gen(n){
  const c=toma(todos.filter(k=>k!='uvas'),n<6?4:6),L=$(n)([2,2,3,3,4,4,5,5,6,7]),s=[];
  while(s.length<L){const k=uno(c);if(k!=s.at(-1))s.push(k)}
  return{tipo:'secuencia',cols:n<6?2:3,titulo:'Mira el orden',pista:'',decir:['Fíjate en el orden. Después te toca a ti.'],cartas:c.map(dib),serie:s,voces:Object.fromEntries(c.map(k=>[k,cap(DIB[k])+'.'])),titulo2:'Ahora tú, en el mismo orden',decir2:['Ahora te toca a ti, en el mismo orden.'],sol:`El orden era: ${s.map(k=>corto(DIB[k]).toLowerCase()).join(', ')}.`,decirSol:['El orden era este.',...s.map(k=>cap(DIB[k])+'.')]}}},
 caras:{nombre:'Caras y nombres',desc:'Recuerda cómo se llama cada persona',icono:'fresa',gen(n){
  const N=$(n)([2,2,3,3,4,4,4,5,6,6]),q=$(n)([1,1,1,2,2,2,3,3,3,4]),c=toma(GENTE,N);
  const dice=p=>(MUJER.has(p[0])?'Ella es ':'Él es ')+p[0]+'.';
  return{tipo:'elige',cols:N<=4?2:3,estudio:{titulo:'Aprende sus nombres',items:c.map(p=>({...cara(p),txt:p[0]})),nombres:1,decir:['Aprende cómo se llaman.',...c.map(dice)]},
   preguntas:toma(c,q).map(p=>{const t=`¿Quién es ${p[0]}?`,o=mezcla(c);return{titulo:t,pista:'Toca su cara.',decir:[t,'Toca su cara.'],ops:o.map(cara),ok:o.indexOf(p),sol:dice(p)}})}}},
 calculo:{nombre:'Cálculo',desc:'Sumas, restas y multiplicaciones',icono:'gallina',gen(n){
  const x=delBanco('calc'+n,CALC[n-1],1,CALC[n-1].length),o={'+':'más','−':'menos','×':'por'}[x.s],t=`¿Cuánto es ${x.a} ${o} ${x.b}?`;
  return{tipo:'numero',titulo:'¿Cuánto es?',cuenta:x.k,decir:[t],res:x.res,sol:`${x.k} = ${x.res}`,decirSol:[`${x.a} ${o} ${x.b}, son ${x.res}.`]}}},
 series:{nombre:'Series de números',desc:'¿Qué número viene después?',icono:'reloj',gen(n){
  const x=delBanco('ser'+n,SERIES[n-1],1,SERIES[n-1].length),d=Math.abs(x.v.at(-1)-x.v.at(-2))||1;
  return{tipo:'elige',cols:3,preguntas:[{titulo:'¿Qué número sigue?',pista:'',numeros:x.v,decir:[x.k+'.','¿Qué número sigue?'],...opciones({txt:''+x.res,n:1},cerca(x.res,[1,-1,2,-2,d,-d].filter(Boolean)).map(v=>({txt:''+v,n:1}))),sol:`Sigue el ${x.res}.`,callaOps:1}]}}},
 patrones:{nombre:'Patrones',desc:'¿Qué figura continúa el dibujo?',icono:'oveja',gen(n){
  const p=$(n)(['AB','AB','AAB','ABB','ABC','AABB','ABAC','ABCB','AABC','ABCD']),u=[...new Set(p)],m=toma(formas,Math.max(3,u.length)),L=p.length<3?5:7,de=i=>m[u.indexOf(p[i%p.length])],v=Array.from({length:L},(_,i)=>de(i)),x=de(L);
  return{tipo:'elige',cols:3,preguntas:[{titulo:'¿Cuál va después?',pista:'',tira:1,decir:['Mira cómo se repiten las figuras.',...v.map(k=>cap(FORMAS[k])+'.'),'¿Cuál va después?'],vista:[...v.map(forma),{hueco:1}],...opciones(forma(x),toma(m.filter(k=>k!=x),2).map(forma)),sol:`Va ${FORMAS[x]}.`,callaOps:1}]}}},
 puzle:{nombre:'Puzles',desc:'Coloca cada pieza en su sitio',icono:'tortuga',gen(n){
  const [c,f]=$(n)([[2,2],[2,2],[2,3],[2,3],[3,3],[3,3],[3,4],[3,4],[4,4],[4,4]]);
  return{tipo:'puzle',titulo:'Ordena el puzle',pista:'Toca dos piezas para cambiarlas de sitio.',decir:['Ordena el puzle.','Toca dos piezas para cambiarlas de sitio.'],img:`dibujos/puz-${uno(PUZLES)}.svg`,c,f}}},
 cambio:{nombre:'El cambio',desc:'¿Cuánto te devuelven en la tienda?',icono:'queso',gen(n){
  const x=delBanco('cam'+n,CAMBIO[n-1],1,CAMBIO[n-1].length),d=x.cosas.map(([k,p])=>`${cap(DIB[k])} cuesta ${euros(p)}.`),t='¿Cuánto te devuelven?',e=v=>({txt:v+' €',n:1});
  return{tipo:'elige',cols:3,preguntas:[{titulo:t,pista:'',compra:x.cosas.map(([k,p])=>({...dib(k),precio:p+' €'})),paga:x.paga,decir:[...d,`Pagas con ${euros(x.paga)}.`,t],...opciones(e(x.res),cerca(x.res,[1,-1,2,-2,5,10],1).map(e)),sol:`Te ${x.res==1?'devuelven 1 euro':`devuelven ${x.res} euros`}.`,callaOps:1}]}}},
 compra:{nombre:'La compra',desc:'Recuerda la lista de la compra',icono:'pan',gen(n){
  const N=$(n)([2,3,3,4,4,4,5,5,6,6]),O=$(n)([4,6,6,6,8,8,8,8,8,8]),m=toma(COMIDA,O),c=m.slice(0,N);
  return{tipo:'marca',cols:2,fila:O>6,estudio:{titulo:'Tu lista de la compra',items:c.map(dib),decir:['Esta es tu lista de la compra.',...c.map(k=>cap(DIB[k])+'.')]},
   titulo:`¿Qué ${N} cosas hay que comprar?`,pista:'Tócalas y pulsa «Listo».',decir:[`¿Qué ${N} cosas hay que comprar?`,'Tócalas, y pulsa el botón Listo.'],ops:mezcla(m).map(dib),bien:c,sol:'La lista era esta.'}}},
 refranes:{nombre:'Refranes',desc:'Termina el refrán',icono:'perro',gen(n){
  const x=delBanco('ref',REFRANES,n,30),[a,b]=x,o=toma(REFRANES.filter(y=>y!=x),2).map(y=>y[1]);
  return{tipo:'elige',cols:1,preguntas:[{titulo:a+'…',pista:'¿Cómo termina el refrán?',decir:['Termina el refrán.',a+'…'],...opciones({txt:b,voz:b+'.'},o.map(t=>({txt:t,voz:t+'.'}))),sol:`${a} ${b}.`}]}}},
 intruso:{nombre:'El intruso',desc:'Una palabra no pega con las demás',icono:'pinguino',gen(n){
  const [g,i]=delBanco('int',INTRUSOS,n,10),b=uno(CATEG[i]),o=toma(CATEG[g].filter(x=>x!=b),3),w=t=>({txt:cap(t),voz:cap(t)+'.'});
  return{tipo:'elige',cols:n&&2,preguntas:[{titulo:'¿Qué palabra no pega?',pista:'Tres se parecen y una no.',decir:['¿Qué palabra no pega con las demás?'],...opciones(w(b),o.map(w)),sol:`${cap(b)}. Las demás ${CATNOM[g]}.`,decirSol:[cap(b)+'.',`Las demás ${CATNOM[g]}.`]}]}}},
 historia:{nombre:'Una historia',desc:'Escucha, lee y recuerda',icono:'cafetera',gen(n){
  const h=delBanco('his',HISTORIAS,n,12),q=$(n)([1,1,1,2,2,2,2,3,3,3]);
  return{tipo:'elige',cols:1,estudio:{titulo:'Lee o escucha esta historia',texto:h.f,decir:['Escucha esta historia.',...h.f]},
   preguntas:toma(h.q,q).map(([t,b,...o])=>({titulo:t,pista:'',decir:[t],...opciones({txt:b,voz:b+'.'},o.map(x=>({txt:x,voz:x+'.'}))),sol:b+'.'}))}}},
 pasos:{nombre:'Ordena los pasos',desc:'¿Qué se hace primero?',icono:'maceta',gen(n){
  const x=delBanco('pas',PASOS,n,12),p=x.p.slice(0,n<4?3:4),t=`${x.t}: ¿en qué orden?`;
  return{tipo:'orden',titulo:t,pista:'Toca primero lo primero que harías.',decir:[x.t+'.','Toca los pasos en orden. Empieza por lo primero que harías.'],pasos:p,ops:mezcla(p),sol:'El orden era este.'}}},
 contrarios:{nombre:'Contrarios',desc:'¿Qué palabra dice lo contrario?',icono:'paraguas',gen(n){
  const x=delBanco('con',CONTRARIOS,n,24),[a,b]=x,t=`¿Qué es lo contrario de «${a}»?`,w=v=>({txt:cap(v),voz:cap(v)+'.'});
  return{tipo:'elige',cols:1,preguntas:[{titulo:t,pista:'',decir:[t.replace(/[«»]/g,'')],...opciones(w(b),toma(CONTRARIOS.filter(y=>y!=x),2).map(y=>w(y[1]))),sol:`Lo contrario de «${a}» es «${b}».`,decirSol:[cap(b)+'.']}]}}},
 cifras:{nombre:'Recuerda el número',desc:'Mira un número y escríbelo de memoria',icono:'llave',gen(n){
  const x=delBanco('cif'+n,CIFRAS[n-1],1,CIFRAS[n-1].length),d=[...x].join(', ')+'.';
  return{tipo:'numero',titulo:'¿Qué número era?',cuenta:'',max:x.length,estudio:{titulo:'Recuerda este número',cifra:[...x].join(' '),decir:['Recuerda este número.',d]},decir:['¿Qué número era? Escríbelo.'],res:+x,sol:'Era el '+[...x].join(' ')+'.',decirSol:['Era el '+d]}}},
 dias:{nombre:'Días y meses',desc:'Piensa en el calendario',icono:'casa',gen(n){
  const x=delBanco('dia'+n,DIAS[n-1],1,DIAS[n-1].length),w=v=>({txt:cap(v),voz:cap(v)+'.'});
  return{tipo:'elige',cols:1,preguntas:[{titulo:x.t,pista:'',decir:[x.t],...opciones(w(x.b),x.o.map(w)),sol:`La respuesta es ${x.b}.`,decirSol:[cap(x.b)+'.']}]}}},
 pares:{nombre:'Van juntos',desc:'Recuerda qué dibujo iba con cuál',icono:'oso',gen(n){
  const N=$(n)([2,2,3,3,3,4,4,4,5,5]),q=$(n)([1,1,1,2,2,2,2,3,3,3]),c=toma(todos.filter(k=>k!='uvas'),N*2+1),iz=c.slice(0,N),de=c.slice(N,N*2),extra=c[N*2];
  return{tipo:'elige',cols:2,estudio:{titulo:'Cada dibujo va con el de su lado',items:iz.flatMap((k,i)=>[dib(k),dib(de[i])]),decir:['Aprende las parejas. Cada dibujo va con el de su lado.',...iz.flatMap((k,i)=>[cap(DIB[k])+'.',cap(DIB[de[i]])+'.'])]},
   preguntas:toma([...iz.keys()],q).map(i=>{const k=iz[i],t=`¿Qué iba con ${DIB[k]}?`,otros=toma(de.filter(x=>x!=de[i]),3);if(otros.length<2)otros.push(extra);
    return{titulo:t,pista:'Toca su pareja.',decir:[t,'Toca su pareja.'],...opciones(dib(de[i]),otros.map(dib)),sol:`${cap(DIB[k])} iba con ${DIB[de[i]]}.`,decirSol:[`Iba con ${DIB[de[i]]}.`]}})}}},
 animales:{nombre:'¿Cómo se llama?',desc:'Di el nombre de cada animal',icono:'gallina',gen(n){
  // 1-6: se ve el dibujo y se elige su nombre (2, 3 y 4 opciones; desde el 6, animales parecidos). 7-10: se ve un momento, se esconde y se recuerda
  const ks=Object.keys(ANIMALES),N=$(n)([2,2,3,3,4,4,3,4,4,4]),parecidos=n>=6,v=n>=9?2:1,c=toma(ks,v),nom=k=>corto(DIB[k]).toLowerCase(),w=t=>({txt:cap(t),voz:cap(t)+'.'});
  const ops=k=>{const ya=c.map(nom),pool=(parecidos?ANIMALES[k]:LEJOS).filter(x=>!ya.includes(x));return opciones(w(nom(k)),toma(pool,N-1).map(w))};
  const sol=k=>`Es ${DIB[k]}.`;
  if(n<7){const k=c[0],t='¿Cómo se llama este animal?';return{tipo:'elige',cols:N>3?2:1,preguntas:[{titulo:t,pista:'Toca su nombre.',decir:[t,'Toca su nombre.'],vista:[{k,img:`dibujos/${k}.svg`}],grande:1,...ops(k),sol:sol(k),decirSol:[sol(k)]}]}}
  const est={titulo:v>1?'Mira estos dos animales':'Mira bien este animal',items:c.map(k=>({k,img:`dibujos/${k}.svg`})),decir:[v>1?'Mira estos dos animales. Luego se esconderán.':'Mira bien este animal. Luego se esconderá.']};
  const pr=(k,i)=>{const t=v==1?'¿Qué animal era?':i?'¿Y cuál era el segundo?':'¿Cuál era el primero?',s=v==1?`Era ${DIB[k]}.`:`${i?'El segundo':'El primero'} era ${DIB[k]}.`;return{titulo:t,pista:'Toca su nombre.',decir:[t,'Toca su nombre.'],...ops(k),sol:s,decirSol:[s]}};
  return{tipo:'elige',cols:N>3?2:1,estudio:est,preguntas:(n==9?[c[0]]:c).map(pr)}}},
 rapido:{nombre:'Encuentra rápido',desc:'Busca el dibujo igual cuanto antes',icono:'reloj',gen(n){
  // se ve un dibujo y hay que encontrarlo entre otros; cuenta los segundos pero nunca falla por tiempo
  const O=$(n)([4,4,6,6,6,9,9,9,9,9]),m=toma(todos,O),x=m[0],t='¿Dónde está este dibujo?';
  return{tipo:'elige',cols:O<=4?2:3,crono:1,preguntas:[{titulo:t,pista:'Búscalo y tócalo cuanto antes.',decir:['Busca este dibujo y tócalo cuanto antes.'],callaOps:1,vista:[{k:x,img:`dibujos/${x}.svg`}],...opciones(dib(x),m.slice(1).map(dib)),sol:`Era ${DIB[x]}.`}]}}},
 vistazo:{nombre:'Vistazo rápido',desc:'Mira un momento y recuerda',icono:'barco',gen(n){
  // los dibujos salen solo unos segundos y se esconden solos; con el nivel salen más y menos tiempo
  const N=$(n)([1,1,1,2,2,2,2,3,3,3]),O=$(n)([3,4,4,4,6,6,6,6,6,6]),ms=$(n)([3000,2500,2000,3000,2500,2000,1800,3000,2500,2000]),m=toma(todos,O),c=m.slice(0,N);
  const est={titulo:N==1?'Mira bien este dibujo':'Mira bien estos dibujos',items:c.map(dib),ms,decir:['Prepárate. Los dibujos saldrán muy poco tiempo.','Pulsa Empezar cuando quieras.']};
  if(N==1)return{tipo:'elige',cols:O<=4?2:3,estudio:est,preguntas:[{titulo:'¿Qué dibujo has visto?',pista:'Tócalo.',decir:['¿Qué dibujo has visto?'],...opciones(dib(c[0]),m.slice(1).map(dib)),sol:`Era ${DIB[c[0]]}.`}]};
  return{tipo:'marca',cols:O<=4?2:3,estudio:est,titulo:`¿Qué ${N} dibujos has visto?`,pista:'Tócalos y pulsa «Listo».',decir:[`¿Qué ${N} dibujos has visto?`,'Tócalos, y pulsa el botón Listo.'],ops:mezcla(m).map(dib),bien:c,sol:'Eran estos.'}}},
};
export const ORDEN=['parejas','calculo','donde','refranes','patrones','compra','series','caras','puzle','intruso','falta','cambio','secuencia','historia','formas','pasos','contrarios','cifras','dias','pares','animales','rapido','vistazo'];
export const ANIMOS=['¡Muy bien, Mamá!','¡Estupendo!','¡Eso es, Mamá!','¡Qué buena memoria, Mamá!','¡Perfecto!'];
export const CASI=['Casi, casi.','No pasa nada, Mamá.','Por poco.'];
export const FIJAS=[...ANIMOS,...CASI,'Vamos a probar otra vez.','¡Lección terminada, Mamá!','Un día más entrenando la memoria.','¡Hola, Mamá! Vamos a entrenar la memoria.','¡Hora de hoy terminada!','Mamá, toca descansar un poco. Bebe agua y estira las piernas.','Ese va después.','¡Has subido un nivel! Ahora los ejercicios serán un poco más difíciles.','La voz está encendida.','Lo has encontrado.',...Array.from({length:60},(_,i)=>`Lo has encontrado en ${i+1} ${i?'segundos':'segundo'}.`)];
// todo lo que puede sonar en un ejercicio
export const tiempo=ms=>{const n=Math.max(1,Math.round(ms/1000));return n>60?'Lo has encontrado.':`Lo has encontrado en ${n} ${n>1?'segundos':'segundo'}.`};
export function voces(s){
  const l=[...(s.decir||[]),...(s.estudio?.decir||[]),...(s.decir2||[]),...Object.values(s.voces||{}),...(s.decirSol||[s.sol].filter(Boolean)),...(s.pasos||[]).map(p=>p+'.')];
  for(const p of s.preguntas||[])l.push(...p.decir,...vozOps(p),...(p.decirSol||[p.sol]));
  if(s.tipo=='secuencia')l.splice(l.indexOf(s.sol),l.includes(s.sol)?1:0);
  return l;
}
export const vozOps=p=>p.callaOps?[]:p.ops.filter(o=>o.voz||(o.img&&!o.num)).map(o=>o.voz||cap(DIB[o.k])+'.');
export const clave=t=>{let a=2166136261,b=5381;for(const c of t){const k=c.codePointAt(0);a=Math.imul(a^k,16777619);b=Math.imul(b,33)+k|0}return(a>>>0).toString(36)+(b>>>0).toString(36)};
