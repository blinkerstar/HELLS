# HELLS — Web / PWA

HELLS es una aplicación web estática instalable (PWA) con API independiente. El catálogo de perfiles es informativo: los interruptores guardan preferencias locales y no interactúan con juegos.

## Estructura

- `index.html`, `css/`, `js/`, `data/`, `assets/`: frontend estático.
- `manifest.webmanifest`, `sw.js`: instalación y caché PWA.
- `backend/`: API Node.js + PostgreSQL.
- `docs/`: despliegue, instalación y contrato de API.

## Desarrollo local

Sirve la carpeta raíz mediante un servidor estático, por ejemplo `python -m http.server 8000`, y abre `http://localhost:8000`. Los módulos JavaScript y Service Worker no funcionan correctamente al abrir `index.html` como `file://`.

Para conectar una API local, abre Configuración y coloca la URL del backend, por ejemplo `http://localhost:8080`. El backend debe permitir ese origen en `CORS_ORIGINS`. En producción usa HTTPS.

## Personalización

- Cambia el logo en `assets/logo/` y `assets/icons/`.
- Edita `data/profiles.json`, `data/matches.json` y `data/textures.json`.
- Cambia el enlace de tienda mediante `storeUrl` en `js/app.js` o el valor por defecto.
- Cambia el dominio de API por la URL de tu despliegue en Configuración.
- Para usar un dominio distinto, actualiza `CORS_ORIGINS`, GitHub Pages y DNS.

## Importante

GitHub Pages solo sirve archivos estáticos. No ejecuta Node.js, no aloja PostgreSQL y no guarda secretos. El backend debe desplegarse en un servidor/hosting compatible separado. No se incluyen credenciales reales ni se afirma que el dominio o API estén activos.
