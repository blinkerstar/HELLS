# API REST

Base URL: `https://api.hells666.xyz` (ejemplo, debe desplegarse).

Todas las respuestas JSON. En rutas protegidas usa `Authorization: Bearer <JWT>`.

| Método | Ruta | Auth | Descripción |
|---|---|---:|---|
| GET | `/api/health` | No | Estado de API y conexión DB |
| POST | `/api/auth/register` | No | `{username,email,password}` |
| POST | `/api/auth/login` | No | `{username,password}` |
| GET | `/api/auth/me` | Sí | Cuenta y resumen de licencia |
| POST | `/api/auth/logout` | Sí | Confirmación de descarte de token cliente |
| POST | `/api/licenses/activate` | Sí | `{key,device:{os,browser}}` |

El backend nunca devuelve el hash de contraseña ni el hash de licencia. El token JWT se guarda en localStorage en esta versión por simplicidad de frontend estático; para una instalación con mayor nivel de seguridad, migra a cookies HttpOnly + Secure + SameSite y protección CSRF. No almacenes claves de licencia en localStorage.
