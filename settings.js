import { api } from "./api.js";
import { storage } from "./storage.js";
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? "—").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function line(label,value){return `<div class="data-line"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;}
export function detectDevice() {
  const ua=navigator.userAgent;
  let os="No identificado";
  if(/iPhone|iPad|iPod/.test(ua))os="iOS / iPadOS";
  else if(/Android/.test(ua))os="Android";
  else if(/Windows/.test(ua))os="Windows";
  else if(/Mac OS/.test(ua))os="macOS";
  else if(/Linux/.test(ua))os="Linux";
  let browser="Navegador no identificado";
  if(/Edg\//.test(ua))browser="Microsoft Edge";else if(/Chrome\//.test(ua))browser="Google Chrome";else if(/Safari\//.test(ua))browser="Safari";else if(/Firefox\//.test(ua))browser="Firefox";
  return {os,browser,model:/iPhone/.test(ua)?"iPhone (modelo exacto no disponible)":/iPad/.test(ua)?"iPad (modelo exacto no disponible)":/Android/.test(ua)?"Android (modelo no expuesto por el navegador)":"No disponible"};
}
export function renderDevice() {
  const d=detectDevice();
  $("#device-content").innerHTML=line("Sistema operativo",d.os)+line("Navegador",d.browser)+line("Modelo",d.model)+line("Plataforma","HELLS Web / 1.0.0")+line("Compatibilidad","Funciones web estándar");
}
export function renderServer(status="Sin comprobar") {
  $("#server-content").innerHTML=line("Dominio",location.hostname || "Local")+line("Puerto API","Gestionado por la URL configurada")+line("Conexión",status)+line("HTTPS",location.protocol==="https:"?"Activo":"No activo");
}
export function renderAccount(account=null) {
  if(!account){$("#account-content").innerHTML=line("Estado","Sin iniciar sesión")+line("Usuario","—");$("#welcome-state").textContent="Sesión local";return;}
  $("#account-content").innerHTML=line("Usuario",account.username)+line("Correo",account.email)+line("Cuenta creada",new Date(account.createdAt).toLocaleDateString())+line("Estado","Autenticada");
  $("#display-name").value=storage.get("displayName",account.username);$("#welcome-state").textContent=`Conectado como ${account.username}`;
}
export function renderLicense(license=null) {
  if(!license){$("#license-content").innerHTML='<p class="muted tiny">No hay una licencia activa asociada a esta cuenta.</p>';return;}
  $("#license-content").innerHTML=line("Estado",license.status)+line("Vencimiento",license.expiresAt?new Date(license.expiresAt).toLocaleString():"Sin vencimiento")+line("Tiempo restante",license.remaining||"No disponible")+line("Dispositivo",license.deviceBound?"Asociado":"No asociado");
}
export function setupSettings({toast,onAccountChange}) {
  renderDevice(); renderServer(); $("#api-url").value=storage.get("apiUrl","https://api.hells666.xyz");
  $("#save-api").addEventListener("click",async()=>{const value=$("#api-url").value.trim();try{const url=new URL(value);if(!["https:","http:"].includes(url.protocol))throw new Error();storage.set("apiUrl",url.origin);await api.health();renderServer("Disponible");$("#api-indicator").classList.add("online");$("#api-indicator").lastChild.textContent=" API disponible";toast("URL guardada y API disponible");}catch{renderServer("No disponible");toast("No se pudo verificar la API. Revisa la URL.");}});
  $("#toggle-license").addEventListener("click",()=>{const input=$("#license-key");input.type=input.type==="password"?"text":"password";$("#toggle-license").textContent=input.type==="password"?"Mostrar":"Ocultar";});
  $("#activate-license").addEventListener("click",async()=>{const key=$("#license-key").value.trim();if(!key)return toast("Introduce una clave de licencia");try{const result=await api.activateLicense(key,{os:detectDevice().os,browser:detectDevice().browser});renderLicense(result.license);$("#license-key").value="";toast("Licencia validada por el servidor");}catch(e){toast(e.message);}});
  $("#save-name").addEventListener("click",()=>{const name=$("#display-name").value.trim();if(!name||name.length>32)return toast("Introduce un nombre válido");storage.set("displayName",name);toast("Nombre guardado en este dispositivo");});
  $("#logout-button").addEventListener("click",async()=>{if(!api.token())return toast("No hay una sesión iniciada");try{await api.logout();renderAccount();renderLicense();onAccountChange(null);toast("Sesión cerrada");}catch(e){toast(e.message);}});
}