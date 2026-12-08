# Kalahari Family

Aplicación web privada para la gestión integral del hogar y sus operaciones cotidianas: tareas, eventos, personas, equipos, ubicaciones, bandeja de entrada, finanzas y **Kalahari Coach** asistido por IA.

![Vista previa de Kalahari Family](src/assets/preview.png)

## Funcionalidades principales
- **Inicio y Centro de acciones:** resumen diario, prioridades, calendario y aprobaciones pendientes.
- **Kalahari Coach (IA):** creación guiada con confirmación previa de tareas y eventos, briefing diario, búsqueda autorizada y carga de adjuntos privados.
- **Gestión operativa:** tareas, proyectos, eventos, incidencias y mantenimiento.
- **Personas, equipos y ubicaciones:** directorio con permisos por rol (RBAC), departamentos y jerarquía de ubicaciones.
- **Finanzas y recursos:** solicitudes de fondos con flujo de aprobación, documentos, activos e inventario.
- **Bandeja de entrada y notificaciones:** captura rápida accesible desde el panel de notificaciones, con conversión directa a tareas o eventos.
- **Multidioma:** soporte integrado para Español (`ES`), Portugués (`PT`) e Inglés (`EN`).

## Stack tecnológico
- **Frontend:** React 18, Vite 8, Lucide React, Anime.js
- **Backend API:** Node.js HTTP (`/api/v1/*`)
- **Autenticación y datos:** Firebase Authentication, Cloud Firestore (Firebase Admin SDK) y SQLite para pruebas locales
- **IA:** Gemini (clave únicamente en servidor) con respaldo determinista seguro

## Requisitos previos
- Node.js 20+
- Proyecto de Firebase con Authentication y Cloud Firestore habilitados

## Configuración rápida
1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Copia `.env.example` a `.env` y completa tus variables locales (nunca subas `.env` ni la clave JSON de Firebase al repositorio):
   - Credenciales web de Firebase (`VITE_FIREBASE_*`)
   - Credenciales de servidor (`FIREBASE_ADMIN_PROJECT_ID`, `GOOGLE_APPLICATION_CREDENTIALS`)
   - Secreto de firma (`KALAHARI_SIGNING_SECRET`) y opcionalmente `GEMINI_API_KEY`

## Scripts disponibles
```bash
# Iniciar el servidor API (puerto 3001 por defecto)
npm run api

# Iniciar el frontend en desarrollo (Vite en http://localhost:5173)
npm run dev

# Ejecutar las pruebas de aceptación y regresión de Fase 1
npm run test:phase1
```

## Estructura principal
- `src/` — Interfaz React, vistas del dashboard, cliente API y diccionarios `i18n` (`es`, `pt`, `en`)
- `server/` — API REST Fase 1, RBAC, motor de flujos de Coach, almacenamiento privado y adaptadores Firestore/SQLite
- `tests/` — Suite automatizada de aceptación (`phase1.acceptance.test.mjs`)
