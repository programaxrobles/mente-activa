import {ORDEN} from './ejercicios.js';
export const META=60,DIAS=260;
const K='nuez-progreso',A='nuez-ajustes';
const lee=(k,d)=>{try{return{...d,...JSON.parse(localStorage.getItem(k))}}catch{return d}};
const vacio=()=>({v:1,lecciones:{},dias:{},niv:{},repaso:{},min:{}});
export let E=lee(K,vacio());export const aj=lee(A,{letra:0,voz:true,tema:'claro'});
const pon=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
export const guardaAj=()=>pon(A,aj),guarda=()=>pon(K,E);
export const borraLocal=()=>{E=vacio();guarda()};
export const hoy=(d=0)=>{const x=new Date;x.setDate(x.getDate()+d);return x.toLocaleDateString('sv')};
// une dos progresos sin perder nada: lo mejor de cada lección y lo último de cada nivel
export function une(a,b){b={...vacio(),...(b||{})};a={...vacio(),...(a||{})};const j=(x,y,f)=>Object.fromEntries([...new Set([...Object.keys(x),...Object.keys(y)])].sort().map(k=>[k,!(k in x)?y[k]:!(k in y)?x[k]:f(x[k],y[k])])),ult=(p,q)=>(q.t||0)>(p.t||0)?q:p;
  return{v:1,lecciones:j(a.lecciones,b.lecciones,(p,q)=>Math.max(p,q)),dias:j(a.dias,b.dias,(p,q)=>Math.max(p,q)),niv:j(a.niv,b.niv,ult),repaso:j(a.repaso,b.repaso,ult),min:j(a.min,b.min,(p,q)=>Math.max(p,q))}}
export const recibe=b=>{E=une(E,b);guarda();return E};
export const nivel=id=>Math.min(E.niv[id]?.n||1,techo());
export const siguiente=()=>{let i=0;while(E.lecciones[i])i++;return i};
export const estrellas=()=>Object.values(E.lecciones).reduce((a,b)=>a+b,0);
export function racha(){let d=E.dias[hoy()]?0:-1,n=0;while(E.dias[hoy(d)]){n++;d--}return n}
export function apunta(id,bien){const x=E.niv[id]||{n:1,r:0};let{n,r}=x;
  if(bien){r++;if(r>=2&&n<techo()){n++;r=0}}else{n=Math.max(1,n-1);r=0}
  E.niv[id]={n,r,t:Date.now()};
  const p=E.repaso[id]; // repaso espaciado: 1, 3 y 7 días
  if(!bien)E.repaso[id]={p:1,dia:hoy(1),t:Date.now()};else if(p?.dia&&p.dia<=hoy())E.repaso[id]=p.p<3?{p:p.p+1,dia:hoy([0,3,7][p.p]),t:Date.now()}:{p:0,dia:'',t:Date.now()};
  guarda()}
// ---- el plan de un año: 260 días de una hora, cinco por semana
export const minHoy=()=>E.min[hoy()]||0;
export function suma(ms){E.min[hoy()]=Math.round((minHoy()+ms/60000)*1000)/1000;guarda()}
export const hechos=()=>Object.keys(E.min).filter(d=>E.min[d]>=META).length;
export const diaPlan=()=>hechos()+(minHoy()>=META?0:1);
export const semanaPlan=()=>Math.ceil(diaPlan()/5);
export const mes=()=>Math.min(12,Math.floor((semanaPlan()-1)*12/52)+1);
// el nivel más alto al que pueden llegar los ejercicios: empieza en 3 y sube uno cada PASO estrellas, hasta el 10.
// Cada ejercicio solo sube tras dos aciertos seguidos y baja uno al fallar, así nunca se atasca.
export const PASO=180;
export const techo=(e=estrellas())=>Math.min(10,3+Math.floor(e/PASO));
export const faltan=()=>techo()>=10?0:PASO-estrellas()%PASO;
export function estaSemana(){const lun=(new Date().getDay()+6)%7;let n=0;for(let i=0;i<7;i++)if((E.min[hoy(i-lun)]||0)>=META)n++;return n}
export const FOCOS=[['Mirar y recordar',['parejas','donde','falta','animales','formas','pares','puzle']],['Números',['calculo','series','cambio','cifras','compra']],['Palabras',['refranes','animales','intruso','historia','contrarios','caras']],['Orden y atención',['secuencia','patrones','pasos','dias','puzle','rapido','vistazo']],['Un poco de todo',ORDEN]];
export const foco=(d=diaPlan())=>FOCOS[(d-1)%5];
// cada lección: tres ejercicios del tema del día y dos de otros, más lo que toque repasar
export function leccion(i){const f=foco()[1],o=ORDEN.filter(k=>!f.includes(k));
  const l=o.length?[f[i*3%f.length],o[i*2%o.length],f[(i*3+1)%f.length],o[(i*2+1)%o.length],f[(i*3+2)%f.length]]:Array.from({length:5},(_,k)=>f[(i*5+k)%f.length]);
  const pend=Object.entries(E.repaso).filter(([k,v])=>v.dia&&v.dia<=hoy()&&!l.includes(k)).map(x=>x[0]);
  if(pend[0])l[1]=pend[0];if(pend[1])l[3]=pend[1];return l}
export function termina(i,e){E.lecciones[i]=Math.max(E.lecciones[i]||0,e);E.dias[hoy()]=(E.dias[hoy()]||0)+1;guarda()}
