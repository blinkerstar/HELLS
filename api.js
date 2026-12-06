import { storage } from "./storage.js";
const DEFAULT_API = "https://api.hells666.xyz";
export const api = {
  base() { return (storage.get("apiUrl", DEFAULT_API) || DEFAULT_API).replace(/\/+$/, ""); },
  token() { return storage.get("accessToken", ""); },
  async request(path, options = {}) {
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (this.token()) headers.Authorization = `Bearer ${this.token()}`;
    let response;
    try { response = await fetch(this.base() + path, { ...options, headers, cache: "no-store" }); }
    catch { throw new Error("No se pudo conectar con la API. Comprueba la URL y la conexión."); }
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || `Error del servidor (${response.status})`);
    return body;
  },
  async health() { return this.request("/api/health"); },
  async register(username, email, password) { return this.request("/api/auth/register", { method:"POST", body:JSON.stringify({username,email,password}) }); },
  async login(username, password) { return this.request("/api/auth/login", { method:"POST", body:JSON.stringify({username,password}) }); },
  async me() { return this.request("/api/account/me"); },
  async activateLicense(key, device) { return this.request("/api/licenses/activate", { method:"POST", body:JSON.stringify({key,device}) }); },
  async logout() { try { await this.request("/api/auth/logout", {method:"POST"}); } finally { storage.remove("accessToken"); } }
};