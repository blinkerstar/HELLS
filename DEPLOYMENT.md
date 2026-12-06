# Publicación

## 1. Repositorio y GitHub Pages

1. Crea un repositorio público llamado `HELLS` en GitHub (GitHub Pages para repositorios privados depende del plan).
2. Sube el contenido de esta carpeta a la raíz del repositorio.
3. En Settings → Pages, elige “Deploy from a branch”, rama `main`, carpeta `/ (root)`, y guarda.
4. Espera a que GitHub Pages publique la URL `https://TU_USUARIO.github.io/HELLS/`.

## 2. Dominio personalizado

1. En Settings → Pages → Custom domain, escribe `hells666.xyz`.
2. En el proveedor DNS, crea los registros A de apex indicados por la documentación actual de GitHub Pages (actualmente los destinos publicados por GitHub) y un registro `CNAME` para `www` apuntando a `TU_USUARIO.github.io`.
3. No uses una IP tomada de un tutorial antiguo: confirma los destinos A/AAAA vigentes en la documentación de GitHub Pages.
4. Espera la propagación DNS, activa Enforce HTTPS cuando GitHub lo habilite.
5. Conserva el archivo `CNAME` que GitHub Pages genera en el repositorio. Si cambias de dominio, actualiza Pages y DNS.

## 3. Backend independiente

Necesitas un VPS o proveedor Node.js que mantenga proceso Node y PostgreSQL persistente. GitHub Pages no ejecuta backend ni base de datos.

1. Crea una base PostgreSQL y un usuario con privilegios mínimos.
2. Despliega la carpeta `backend/` en el servidor.
3. Configura variables de entorno usando `.env.example`; no subas `.env`.
4. Genera `JWT_SECRET` con `openssl rand -base64 48`.
5. Configura `DATABASE_URL`, `DATABASE_SSL`, `PORT`, `CORS_ORIGINS=https://hells666.xyz,https://www.hells666.xyz`.
6. Ejecuta `npm ci` (o `npm install` la primera vez) y `npm run migrate`.
7. Inicia con `npm start` y configura un supervisor (systemd/PM2 o el gestor del proveedor).
8. Pon Nginx/Caddy delante para terminar TLS y redirigir HTTP a HTTPS. Expón públicamente solo 443 (y 80 para redirección/certificado); mantén PostgreSQL privado.
9. Usa `api.hells666.xyz` como subdominio A/AAAA al servidor, o el hostname TLS que entregue tu proveedor. El certificado debe cubrir ese hostname.
10. En HELLS → Configuración → URL de API, introduce `https://api.hells666.xyz` y comprueba disponibilidad.

## 4. Puertos de perfiles

Los puertos 3101–3108 no se abren ni se declaran activos en este proyecto. Son identificadores solicitados para futuras integraciones legítimas. La API central usa un único puerto interno configurable (`PORT`, por defecto 8080), detrás de HTTPS estándar. Si en el futuro existieran servicios legítimos separados, cada listener requeriría proceso, configuración, firewall, monitorización y TLS/proxy propios. No abras puertos sin un servicio real y un caso de uso autorizado.

## 5. Actualizaciones

Sube cambios a `main`; GitHub Pages vuelve a publicar. El Service Worker usa caché versionada: incrementa `CACHE_NAME` en `sw.js` para forzar actualización del shell.
