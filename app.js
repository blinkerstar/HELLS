import { api } from "./api.js";
import { storage } from "./storage.js";
import { initNavigation } from "./navigation.js";
import { renderCatalog } from "./profiles.js";
import { setupSettings,renderAccount,renderLicense,renderServer } from "./settings.js";
const $=s=>document.querySelector(s);
let account=null,installPrompt=null,registerMode=false;
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600);}
function setTheme(theme){document.documentElement.dataset.theme=theme;storage.set("theme",theme);}
function openAuth(){registerMode=false;updateAuthMode();$("#auth-dialog").showModal();}
function updateAuthMode(){ $("#auth-title").textContent=registerMode?"Crear cuenta":"Iniciar sesión";$("#auth-email").hidden=!registerMode;$("#auth-email").required=registerMode;$("#auth-password").autocomplete=registerMode?"new-password":"current-password";$("#auth-submit").textContent=registerMode?"Registrarme":"Iniciar sesión";$("#auth-mode").textContent=registerMode?"¿Ya tienes cuenta? Inicia sesión":"¿No tienes cuenta? Regístrate";}
async function loadAccount(){if(!api.token()){renderAccount();renderLicense();return;}try{const data=await api.me();account=data.account;renderAccount(account);renderLicense(data.license);}catch{storage.remove("accessToken");renderAccount();renderLicense();}}
async function authSubmit(event){event.preventDefault();const username=$("#auth-username").value.trim(),email=$("#auth-email").value.trim(),password=$("#auth-password").value;$("#auth-error").textContent="";try{const result=registerMode?await api.register(username,email,password):await api.login(username,password);storage.set("accessToken",result.token);account=result.account;renderAccount(account);renderLicense(result.license||null);$("#auth-dialog").close();toast(registerMode?"Cuenta creada":"Sesión iniciada");}catch(e){$("#auth-error").textContent=e.message;}}
async function init(){setTheme(storage.get("theme","dark"));$("#theme-toggle").addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));$("#theme-setting").addEventListener("click",()=>$("#theme-toggle").click());initNavigation();$("#account-shortcut").addEventListener("click",()=>{
    if(!api.token()) openAuth();
    else document.querySelector('[data-view="configuracion"]').click();
  });
  await renderCatalog();setupSettings({toast,onAccountChange:()=>{account=null;}});await loadAccount();
  $("#auth-form").addEventListener("submit",authSubmit);$("#auth-mode").addEventListener("click",()=>{registerMode=!registerMode;updateAuthMode();});
  $("#account-shortcut").addEventListener("dblclick",openAuth);
  $("#store-link").href=storage.get("storeUrl","https://hells666.xyz");
  try{await api.health();$("#api-indicator").classList.add("online");$("#api-indicator").textContent="API disponible";renderServer("Disponible");}catch{$("#api-indicator").textContent="API sin configurar";renderServer("Sin verificar");}
  if("serviceWorker" in navigator && location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(()=>{});
  window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();installPrompt=event;const btn=$("#install-button");btn.disabled=false;btn.textContent="Instalar HELLS";});
  $("#install-button").addEventListener("click",async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("#install-button").disabled=true;$("#install-button").textContent="Instalación gestionada";});
  $("#auth-mode").addEventListener("keydown",()=>{});
  $("#activate-license").addEventListener("click",()=>{if(!api.token())setTimeout(openAuth,100);});
}
init().catch(e=>toast(e.message));