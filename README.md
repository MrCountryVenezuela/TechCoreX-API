# TechCoreX-API

API REST gratuita, rápida y sin base de datos externa para alimentar la app Android **TechCore X** con lanzamientos reales y fichas técnicas completas de las **38 marcas obligatorias** de smartphones.

Construida con **Node.js + TypeScript + Hono + Axios + Cheerio + node-cache**, alineada 100% con los DTOs de Retrofit de TechCore X (`ApiEnvelope<T>`, `BrandDto` y los 56 campos de `DeviceDto`).

## Compatibilidad con TechCore X (Retrofit)

La API monta exactamente el mismo router en **`/api/v1`** y **`/v1`** para coincidir tanto con `API_BASE_URL` en `build.gradle.kts` (`/v1/`) como con la convención `/api/v1/`:

| Endpoint | Descripción | Parámetros | Caché (Memoria + CDN) |
| --- | --- | --- | --- |
| `GET /api/v1/brands` | 38 marcas ordenadas alfabéticamente (`BrandDto[]`) | — | 6 h (`s-maxage=21600`) |
| `GET /api/v1/brands/:slug` | Teléfonos paginados del más reciente al más antiguo | `page=1`, `country=US` | 6 h (`s-maxage=21600`) |
| `GET /api/v1/latest` | Últimos lanzamientos filtrados a las 38 marcas (incluye `timestamp` y `timestamp_ms`) | `country=US` | 6 h (`s-maxage=21600`) |
| `GET /api/v1/search` | Búsqueda por modelo o procesador | `query=...` o `q=...`, `page=1` | 1 h (`s-maxage=3600`) |
| `GET /api/v1/devices/:slug` | Ficha técnica completa normalizada (56 campos) | `country=US` | 24 h (`s-maxage=86400`) |
| `GET /health` | Estado del servicio y estadísticas de caché | — | Sin caché |

> Todos los endpoints anteriores también están disponibles bajo `/v1/*` (ej. `/v1/brands`, `/v1/latest`, `/v1/search?query=snapdragon`).

## Normalización de submarcas

Al consultar una submarca, la API consulta su marca matriz y filtra automáticamente los modelos correspondientes. Al consultar la marca matriz, se excluyen sus submarcas para evitar duplicados dentro del catálogo de 38 marcas:

- **Redmi** y **POCO** → matriz **Xiaomi** (Black Shark y HMD están excluidas del catálogo)
- **iQOO** → matriz **vivo**
- **nubia** y **RedMagic** → matriz **ZTE**

## Caché multinivel y anti-bloqueo

- **Memoria (`node-cache`):** 6 horas para `/brands`, `/brands/:slug` y `/latest`; 1 hora para `/search`; 24 horas para `/devices/:slug`.
- **Single-flight:** las peticiones concurrentes a la misma clave comparten una única consulta upstream.
- **Fallback *stale*:** si la fuente devuelve `429`/`5xx`, se sirve el último dato en caché (`X-Cache: STALE`) si existe.
- **Enriquecimiento acotado:** `/latest` y `/brands/:slug` enriquecen fichas individuales en lotes concurrentes pequeños reutilizando la caché de 24 h y respetando un presupuesto máximo de **9 s** para no superar el `readTimeout = 15s` de OkHttp en Android ni sobrescribir datos ricos en Room.
- **Búsqueda sin Turnstile:** los endpoints de búsqueda web de GSMArena (`res.php3`/`results.php3`) están protegidos por Cloudflare Turnstile, por lo que `/search` nunca los invoca ni intenta eludirlos; en su lugar consulta un índice en memoria sobre las fichas cacheadas (24 h) y los listados públicos por marca (6 h), calentando automáticamente la marca o familias implicadas (ej. `iphone` → Apple, `snapdragon` → Samsung/Xiaomi/OnePlus).
- **CDN (`Cache-Control`):** encabezados `public, s-maxage=..., stale-while-revalidate=...` listos para Vercel Edge Network.

## Ejecutar en local

```bash
npm install
npm run dev
```

Compilar y ejecutar en modo producción:

```bash
npm run typecheck
npm run build
npm start
```

Probar endpoints localmente:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/api/v1/brands
curl "http://localhost:3000/api/v1/brands/redmi?page=1"
curl "http://localhost:3000/api/v1/latest?country=ES"
curl "http://localhost:3000/api/v1/search?query=snapdragon"
curl "http://localhost:3000/api/v1/devices/samsung-galaxy-s25-ultra-13322"
```

Para apuntar el **emulador de Android Studio** a tu API local, configura en **Ajustes → API Base URL**:

```text
http://10.0.2.2:3000/v1/
```

## Despliegue gratuito en Vercel

1. Sube esta carpeta a un repositorio en GitHub.
2. En [vercel.com](https://vercel.com), crea un nuevo proyecto importando ese repositorio.
3. Vercel detectará `vercel.json` automáticamente y ejecutará `api/index.js` (bundle ESM autocontenido generado desde `src/vercel.ts` en `npm run build`).
4. Copia la URL asignada (ej. `https://tu-proyecto.vercel.app/v1/` o `/api/v1/`) en TechCore X.

O desde CLI:

```bash
npx vercel --prod
```

## Despliegue gratuito en Render

1. Sube esta carpeta a GitHub.
2. En [render.com](https://render.com), selecciona **New → Web Service** (o **Blueprint** para usar `render.yaml` automáticamente).
3. Configuración manual (si no usas Blueprint):
   - **Runtime:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
4. Usa `https://tu-servicio.onrender.com/v1/` (o `/api/v1/`) en TechCore X.
