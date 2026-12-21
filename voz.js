import {clave} from './ejercicios.js';
const a=new Audio();let turno=0,activa=true;
export const voz={on:v=>{activa=v;if(!v)calla()},get activa(){return activa}};
export function calla(){turno++;a.pause();try{speechSynthesis.cancel()}catch{}}
const suena=(t)=>new Promise(ok=>{let hecho=false;const fin=v=>{if(hecho)return;hecho=true;a.onended=a.onerror=a.onpause=null;ok(v)};
  a.onended=()=>fin(true);a.onerror=()=>fin(false);a.src=`voz/${clave(t)}.m4a`;a.play().then(()=>{a.onpause=()=>{if(!a.ended)fin(true)}},e=>fin(e.name=='NotSupportedError'?false:true))});
// si falta una grabación, la dice la voz del aparato
const robot=t=>new Promise(ok=>{if(!('speechSynthesis' in window))return ok();const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';u.rate=.85;u.onend=u.onerror=()=>ok();setTimeout(ok,1500+t.length*110);speechSynthesis.speak(u)});
export async function di(lista,{minimo=0,al}={}){calla();const yo=turno;let i=0;
  for(const t of lista){if(yo!=turno)return false;al?.(i++);const pausa=new Promise(r=>setTimeout(r,minimo));if(activa&&!(await suena(t))&&yo==turno)await robot(t);await pausa}
  return yo==turno}
