import {ORDEN} from './ejercicios.js';
const K='nuez-progreso',A='nuez-ajustes';
const lee=(k,d)=>{try{return{...d,...JSON.parse(localStorage.getItem(k))}}catch{return d}};
const vacio=()=>({v:1,lecciones:{},dias:{},niv:{},repaso:{}});
export let E=lee(K,vacio());export const aj=lee(A,{letra:0,voz:true,tema:'claro'});
const pon=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
export const guardaAj=()=>pon(A,aj),guarda=()=>pon(K,E);
export const borraLocal=()=>{E=vacio();guarda()};
export const hoy=(d=0)=>{const x=new Date;x.setDate(x.getDate()+d);return x.toLocaleDateString('sv')};
// une dos progresos sin perder nada: lo mejor de cada lección y lo último de cada nivel
export function une(a,b){b={...vacio(),...(b||{})};a={...vacio(),...(a||{})};const j=(x,y,f)=>Object.fromEntries([...new Set([...Object.keys(x),...Object.keys(y)])].sort().map(k=>[k,!(k in x)?y[k]:!(k in y)?x[k]:f(x[k],y[k])])),ult=(p,q)=>(q.t||0)>(p.t||0)?q:p;
  return{v:1,lecciones:j(a.lecciones,b.lecciones,(p,q)=>Math.max(p,q)),dias:j(a.dias,b.dias,(p,q)=>Math.max(p,q)),niv:j(a.niv,b.niv,ult),repaso:j(a.repaso,b.repaso,ult)}}
export const recibe=b=>{E=une(E,b);guarda();return E};
export const nivel=id=>E.niv[id]?.n||1;
export const siguiente=()=>{let i=0;while(E.lecciones[i])i++;return i};
export const estrellas=()=>Object.values(E.lecciones).reduce((a,b)=>a+b,0);
export function racha(){let d=E.dias[hoy()]?0:-1,n=0;while(E.dias[hoy(d)]){n++;d--}return n}
export function apunta(id,bien){const x=E.niv[id]||{n:1,r:0};let{n,r}=x;
  if(bien){r++;if(r>=2&&n<10){n++;r=0}}else{n=Math.max(1,n-1);r=0}
  E.niv[id]={n,r,t:Date.now()};
  const p=E.repaso[id]; // repaso espaciado: 1, 3 y 7 días
  if(!bien)E.repaso[id]={p:1,dia:hoy(1),t:Date.now()};else if(p?.dia&&p.dia<=hoy())E.repaso[id]=p.p<3?{p:p.p+1,dia:hoy([0,3,7][p.p]),t:Date.now()}:{p:0,dia:'',t:Date.now()};
  guarda()}
export function leccion(i){const l=Array.from({length:5},(_,k)=>ORDEN[(i*5+k)%ORDEN.length]),pend=Object.entries(E.repaso).filter(([k,v])=>v.dia&&v.dia<=hoy()&&!l.includes(k)).map(x=>x[0]);
  if(pend[0])l[2]=pend[0];if(pend[1])l[4]=pend[1];return l}
export function termina(i,e){E.lecciones[i]=Math.max(E.lecciones[i]||0,e);E.dias[hoy()]=(E.dias[hoy()]||0)+1;guarda()}
