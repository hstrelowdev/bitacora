# Tareas — spec 002

Leyenda:

- `[ ]` pendiente
- `[x]` hecha

Referencias: `specs/002/upload-app/specs.md` (decisiones) y
`specs/002/upload-app/plan.md` (fases del despliegue).

## Fase 0 — Documentación

- [x] **T-049 — Crear `specs.md`.**
  - Archivo: `specs/002/upload-app/specs.md`.
  - Criterio: objetivo, alcance, D-06 a D-11, riesgos y criterios de aceptación en español.

- [x] **T-050 — Crear `plan.md`.**
  - Archivo: `specs/002/upload-app/plan.md`.
  - Criterio: fases del despliegue y pasos manuales en alwaysdata.

- [x] **T-051 — Crear `tasks.md`.**
  - Archivo: `specs/002/upload-app/tasks.md`.
  - Criterio: tareas ordenadas por fase, con criterio de verificación.

## Fase 1 — CI con GitHub Actions

- [x] **T-052 — Crear el workflow de tests y Pint.**
  - Archivo: `.github/workflows/tests.yml`.
  - Criterio: PHP 8.3 con `pdo_sqlite` y `sqlite3`, `composer install`,
    `key:generate`, `php artisan test` y `vendor/bin/pint --test` en cada
    `push` y `pull_request`. Sin Node/npm.
  - Verificación: YAML válido y sin secretos.

- [x] **T-053 — Verificar el workflow en local.**
  - Comandos: `php artisan test` y `vendor/bin/pint --test`.
  - Criterio: ambos pasan con el mismo PHP y extensiones que usa el workflow.
  - Verificación: salida de los comandos.

## Fase 2 — Documentación

- [ ] **T-054 — Documentar el despliegue en el README.**
  - Archivo: `README.md`.
  - **Diferida:** el README no debe documentar el despliegue hasta que esté
    implementado. Se retoma al completar la fase 4.
  - Criterio: sección “Despliegue en alwaysdata” con sitio, `.env` de
    producción sin secretos, migraciones, permisos, disponibilidad y backups.
  - Verificación: revisión manual del texto.

- [x] **T-055 — Actualizar `MEMORY.md`.**
  - Archivo: `MEMORY.md`.
  - Criterio: D-06 a D-11 registradas y spec 002 referenciada.
  - Verificación: revisión del archivo.

## Fase 3 — Verificación y cierre

- [x] **T-056 — Ejecutar la suite completa.**
  - Comando: `php artisan test`.
  - Criterio: 47 tests en verde.
  - Verificación: salida de la suite.

- [x] **T-057 — Ejecutar el formateador.**
  - Comando: `vendor/bin/pint --dirty`.
  - Criterio: sin cambios pendientes.
  - Verificación: salida de Pint.

- [x] **T-058 — Cerrar las tareas de repositorio de la spec 002.**
  - Archivos: `specs/002/upload-app/specs.md`, `specs/002/upload-app/tasks.md`.
  - Criterio: tareas de CI y documentación base marcadas; README de despliegue
    y despliegue manual pendientes.
  - Verificación: revisión final con el usuario.

## Fase 4 — Despliegue manual (usuario)

- [ ] **T-059 — Crear la cuenta gratuita de alwaysdata.**
  - Criterio: cuenta activa y usuario SSH disponible.

- [ ] **T-060 — Configurar PHP 8.3+ y SQLite.**
  - Criterio: `php -m | grep -i sqlite` muestra `pdo_sqlite` y `sqlite3`.

- [ ] **T-061 — Crear el sitio con SSL.**
  - Criterio: raíz en `~/www/bitacora/public` y HTTPS activo.

- [ ] **T-062 — Clonar el repositorio e instalar dependencias.**
  - Criterio: `composer install --no-dev --optimize-autoloader` sin errores o
    `vendor/` subido por SFTP.

- [ ] **T-063 — Crear el `.env` de producción.**
  - Criterio: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL` correcta,
    `DB_DATABASE` absoluto, `SESSION_SECURE_COOKIE=true` y `APP_KEY` generada.

- [ ] **T-064 — Crear la base y cargar el seeder.**
  - Comandos: `touch database/database.sqlite` y
    `php artisan migrate --seed --force`.
  - Criterio: seis rubros y usuario administrador creados.

- [ ] **T-065 — Ajustar permisos y cachés.**
  - Criterio: escritura en `database/`, `storage/` y `bootstrap/cache/`;
    `php artisan optimize` sin errores.

- [ ] **T-066 — Configurar disponibilidad.**
  - Criterio: `Idle time = 0` y UptimeRobot cada 5 minutos.

- [ ] **T-067 — Programar backups.**
  - Criterio: cron diario con `sqlite3 database.sqlite ".backup ..."` y copia
    externa periódica.

- [ ] **T-068 — Verificar el flujo crítico en producción.**
  - Criterio: login, CRUD, filtros, `fecha_cierre` e historial funcionando en
    `https://cuenta.alwaysdata.net`, y contraseña del admin cambiada.
