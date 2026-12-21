// Cuenta y copia en la nube (Supabase). Sin configurar, todo queda en el aparato.
import {CONFIG as C} from './config.js';
export const hayNube=!!(C.supabaseUrl&&C.supabaseClave);
const K='nuez-sesion';let s=null;try{s=JSON.parse(localStorage.getItem(K))}catch{}
const guarda=x=>{s=x;x?localStorage.setItem(K,JSON.stringify(x)):localStorage.removeItem(K)};
export const dentro=()=>!hayNube||!!s;
async function pide(ruta,op={},token){const r=await fetch(C.supabaseUrl.replace(/\/$/,'')+ruta,{...op,headers:{apikey:C.supabaseClave,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...op.headers},signal:AbortSignal.timeout(15000)});
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch{}if(!r.ok)throw Object.assign(Error(j?.msg||j?.message||'error '+r.status),{estado:r.status});return j}
const sesion=j=>guarda({token:j.access_token,ref:j.refresh_token,cad:Date.now()+j.expires_in*1000,uid:j.user.id});
export async function entrar(usuario,clave){const u=usuario.trim().toLowerCase();sesion(await pide('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:u.includes('@')?u:`${u}@${C.dominio}`,password:clave})}))}
export function salir(){const t=s?.token;guarda(null);if(t)pide('/auth/v1/logout?scope=local',{method:'POST'},t).catch(()=>{})}
let ren=null;
async function token(){if(s.cad-Date.now()>60000)return s.token;
  ren??=pide('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:s.ref})}).then(sesion).catch(e=>{if(e.estado==400||e.estado==401||e.estado==403)guarda(null);throw e}).finally(()=>ren=null);
  await ren;return s.token}
// la base de datos reordena las claves: se compara con orden fijo
const canon=x=>x&&typeof x=='object'?'{'+Object.keys(x).sort().map(k=>k+':'+canon(x[k])).join()+'}':JSON.stringify(x);
// trae lo de la nube, lo mezcla con lo de aquí y sube el resultado
export async function sincroniza(mezcla){if(!hayNube||!s)return null;try{return await sube(mezcla)}catch(e){if(e.estado!=401||!s)throw e;s.cad=0;return sube(mezcla)}}
async function sube(mezcla){const t=await token(),uid=s.uid;
  const f=await pide(`/rest/v1/progreso?select=datos&usuario=eq.${uid}`,{},t),m=mezcla(f[0]?.datos),pon={method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'}};
  if(canon(m)!=canon(f[0]?.datos)){
    await pide('/rest/v1/progreso',{...pon,body:JSON.stringify({usuario:uid,datos:m,cambiado:new Date().toISOString()})},t);
    await pide('/rest/v1/historial',{...pon,body:JSON.stringify({usuario:uid,dia:new Date().toLocaleDateString('sv'),datos:m})},t)}
  return m}
