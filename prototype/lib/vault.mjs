// Encrypted data vault. The pack data ships as AES-GCM ciphertext; the key is
// derived from the sign-in passphrase with PBKDF2-SHA256. Works in browsers and Node 20+.
export const KDF_ITERATIONS=600000;
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=buf=>typeof Buffer!=='undefined'?Buffer.from(buf).toString('base64'):btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64=s=>typeof Buffer!=='undefined'?new Uint8Array(Buffer.from(s,'base64')):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function key(pass,salt,usage){
 const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:KDF_ITERATIONS,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,[usage]);
}
export async function seal(obj,pass){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pass,salt,'encrypt'),enc.encode(JSON.stringify(obj)));
 return {v:1,kdf:'PBKDF2-SHA256',iterations:KDF_ITERATIONS,salt:b64(salt),iv:b64(iv),data:b64(ct)};
}
export async function open(box,pass){
 if(!box||!box.data)throw new Error('No data');
 const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(box.iv)},await key(pass,unb64(box.salt),'decrypt'),unb64(box.data));
 return JSON.parse(dec.decode(pt));
}
