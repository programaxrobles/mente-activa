// Entrada con usuario y contraseña, sin nube. El progreso se guarda en cada aparato.
// En config.js solo está la huella de la contraseña (PBKDF2), nunca la contraseña.
import {CONFIG as C} from './config.js';
export const hayNube=false;
const K='nuez-dentro',hay=!!C.huella;
export const dentro=()=>!hay||localStorage.getItem(K)===C.huella;
export async function huella(usuario,clave){
  const t=new TextEncoder(),k=await crypto.subtle.importKey('raw',t.encode(clave),'PBKDF2',false,['deriveBits']);
  const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:t.encode('mente-activa:'+usuario.trim().toLowerCase()),iterations:300000},k,256);
  return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
export async function entrar(usuario,clave){const h=await huella(usuario,clave);if(h!==C.huella)throw Object.assign(Error('no coincide'),{estado:400});localStorage.setItem(K,h)}
export function salir(){localStorage.removeItem(K)}
export async function sincroniza(){return null}
