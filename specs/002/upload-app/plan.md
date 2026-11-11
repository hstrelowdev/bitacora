# Plan — Despliegue de Bitácora en alwaysdata Free

## 1. Contexto

- Spec de referencia: `specs/002/upload-app/specs.md`.
- La aplicación es de uso personal; se busca un hosting gratuito que mantenga
  sitio y base de datos disponibles sin cambiar el stack.
- Netlify y Vercel no ejecutan PHP; GitHub Actions es CI/CD, no hosting.
- SQLite exige un disco persistente, lo que descarta Render, Railway, Fly.io y
  Koyeb en sus planes gratuitos.

## 2. Principios y restricciones

- Cumplir `AGENTS.md`.
- Mantener PHP 8.3+, Laravel 13, Blade, Bootstrap 5 por CDN, SQLite y el
  historial vía `SolicitudObserver`.
- Textos de interfaz, validaciones, mensajes y documentación en español.
- No tocar el `.env` local ni `database/database.sqlite`.
- No ejecutar `migrate:fresh`.
- No agregar dependencias ni hacer que la app dependa de Node/npm.
- No commitear `.env` ni la base de datos.

## 3. Estrategia por fases

| Fase | Objetivo | ¿Requiere decisión? | Responsable |
|------|----------|---------------------|-------------|
| 0 | Documentar decisiones y línea base | D-06 a D-11 | Agente |
| 1 | CI con GitHub Actions | D-09 | Agente |
| 2 | Documentar el despliegue en el README | D-06 a D-11 | Agente |
| 3 | Verificación local y cierre de la spec | — | Agente |
| 4 | Despliegue manual en alwaysdata | D-06 a D-11 | Usuario |

## 4. Fase 1 — CI con GitHub Actions

- **Archivo:** `.github/workflows/tests.yml`.
- **Disparadores:** `push` y `pull_request`.
- **Entorno:** `ubuntu-latest`, PHP 8.3 con `pdo_sqlite` y `sqlite3`.
- **Pasos:**
  1. `actions/checkout@v4`.
  2. `shivammathur/setup-php@v2` con las extensiones del proyecto.
  3. `composer install --prefer-dist --no-interaction --no-progress`.
  4. `cp .env.example .env` y `php artisan key:generate`.
  5. `php artisan test` (SQLite en memoria según `phpunit.xml`).
  6. `vendor/bin/pint --test`.
- **Sin Node/npm:** la aplicación no compila assets.
- **Verificación:** el workflow debe pasar en el primer push a GitHub.

## 5. Fase 2 — Documentación en el README

> **Diferida el 2026-11-10:** el usuario pidió no documentar el despliegue en el
> README hasta que esté implementado. La sección se añadirá al completar la
> fase 4. El README actual se centra en el proyecto como aprendizaje con
> OpenCode, LLM y SDD.

- Añadir una sección **“Despliegue en alwaysdata”** antes de “Problemas comunes”.
- Incluir:
  - Requisitos del plan Free y su condición de uso personal.
  - Creación del sitio con raíz en `public/` y SSL.
  - Clonado, `composer install --no-dev` y alternativa por SFTP.
  - Ejemplo de `.env` de producción **sin secretos reales**.
  - `migrate --seed --force`, cambio de contraseña y `php artisan optimize`.
  - Permisos de `database/`, `storage/` y `bootstrap/cache/`.
  - `Idle time = 0`, UptimeRobot y backups.
- Mencionar el workflow de CI en “Tests y formato”.
- Actualizar `MEMORY.md` con D-06 a D-11.

## 6. Fase 3 — Verificación local

1. `php artisan test` (47 tests).
2. `vendor/bin/pint --dirty`.
3. Revisar que el workflow sea YAML válido y no exponga secretos.
4. Revisar que el README no incluya claves ni contraseñas reales.
5. Actualizar `MEMORY.md` y cerrar las tareas de la spec.

## 7. Fase 4 — Despliegue manual en alwaysdata

1. Crear la cuenta gratuita y el usuario SSH.
2. Seleccionar PHP 8.3+ y comprobar `php -m | grep -i sqlite`; activar
   `pdo_sqlite.so` y `sqlite3.so` si faltan.
3. Crear un sitio PHP con raíz `~/www/bitacora/public` y activar SSL.
4. Por SSH:
   ```bash
   git clone <URL-del-repo> ~/www/bitacora
   cd ~/www/bitacora
   composer install --no-dev --optimize-autoloader
   ```
5. Crear `.env` de producción con `APP_ENV=production`, `APP_DEBUG=false`,
   `APP_URL=https://cuenta.alwaysdata.net`, `DB_CONNECTION=sqlite`,
   `DB_DATABASE` absoluto y `SESSION_SECURE_COOKIE=true`; luego
   `php artisan key:generate`.
6. `touch database/database.sqlite` y `php artisan migrate --seed --force`.
7. Cambiar la contraseña del administrador y ejecutar `php artisan optimize`.
8. Ajustar permisos de `database/`, `storage/` y `bootstrap/cache/`.
9. Configurar `Idle time = 0` y UptimeRobot cada 5 minutos.
10. Programar el backup diario con `sqlite3 database.sqlite ".backup ..."`.

## 8. Archivos que se tocan

| Archivo | Cambio |
|---------|--------|
| `.github/workflows/tests.yml` | Nuevo: tests y Pint en CI. |
| `README.md` | Diferido: se documentará el despliegue al implementarlo; por ahora describe el proyecto como aprendizaje con IA y SDD. |
| `specs/002/upload-app/specs.md` | Decisiones y criterios. |
| `specs/002/upload-app/plan.md` | Este plan. |
| `specs/002/upload-app/tasks.md` | Tareas por fase. |
| `MEMORY.md` | Decisión de despliegue y estado de la spec. |

## 9. Riesgos

- alwaysdata Free es solo para uso personal y sin fines de lucro.
- La disponibilidad de `pdo_sqlite` debe verificarse en la cuenta.
- Composer puede quedarse sin memoria; se mitiga subiendo `vendor/` por SFTP.
- El plan Free puede detener el proceso por inactividad; se mitiga con
  `Idle time = 0` y UptimeRobot.
- Los backups de alwaysdata duran 3 días; el cron diario cubre más ventana.
- El sitio no tendrá dominio propio.

## 10. Fuera de alcance

- Ejecutar el despliegue (lo hace el usuario).
- Deploy automático desde GitHub Actions.
- Cambios de código, esquema, rutas o datos.
- Agregar API, colas o servidor de base de datos.
- Migrar el frontend a Vite/Tailwind.
