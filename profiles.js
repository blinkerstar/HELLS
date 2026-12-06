import { storage } from "./storage.js";
async function readJson(path) { const response = await fetch(path); if (!response.ok) throw new Error(`No se pudo leer ${path}`); return response.json(); }
function card(item, enabled, onToggle) {
  const el = document.createElement("article"); el.className = "profile-card";
  const top = document.createElement("div"); top.className = "profile-top";
  const symbol = document.createElement("div"); symbol.className = "profile-symbol"; symbol.textContent = "✳";
  const toggle = document.createElement("input"); toggle.type = "checkbox"; toggle.className = "switch"; toggle.checked = enabled; toggle.setAttribute("aria-label", `Preferencia ${item.name}`);
  toggle.addEventListener("change", () => onToggle(item.id, toggle.checked));
  top.append(symbol,toggle);
  const title = document.createElement("h3"); title.textContent = item.name;
  const desc = document.createElement("p"); desc.textContent = item.description;
  const meta = document.createElement("div"); meta.className = "profile-meta";
  const id = document.createElement("span"); id.className = "profile-id"; id.textContent = item.id;
  const state = document.createElement("span"); state.className = "state-label"; state.textContent = enabled ? "PREFERENCIA ACTIVA" : "PREFERENCIA INACTIVA";
  toggle.addEventListener("change", () => state.textContent = toggle.checked ? "PREFERENCIA ACTIVA" : "PREFERENCIA INACTIVA");
  meta.append(id,state); el.append(top,title,desc,meta); return el;
}
export async function renderCatalog() {
  const [profiles,matches,textures] = await Promise.all([readJson("./data/profiles.json"),readJson("./data/matches.json"),readJson("./data/textures.json")]);
  const prefs = storage.get("profilePrefs", {});
  const render = (items,target) => {
    const root = document.querySelector(target); root.replaceChildren();
    items.forEach(item => root.append(card(item,!!prefs[item.id],(id,value)=>{const next=storage.get("profilePrefs",{});next[id]=value;storage.set("profilePrefs",next);})));
  };
  render(profiles,"#profiles-grid"); render(matches,"#matches-grid");
  const textureRoot = document.querySelector("#textures-list"); textureRoot.replaceChildren();
  textures.forEach(item => {
    const el=document.createElement("article");el.className="texture-card";
    const thumb=document.createElement("div");thumb.className="texture-thumb";thumb.textContent="▧";
    const body=document.createElement("div");const title=document.createElement("h3");title.textContent=item.name;
    const desc=document.createElement("p");desc.textContent=item.description;body.append(title,desc);
    const tag=document.createElement("span");tag.className="tag";tag.textContent=item.compatibility;
    el.append(thumb,body,tag);textureRoot.append(el);
  });
}