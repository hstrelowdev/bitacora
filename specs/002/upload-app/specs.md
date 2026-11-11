# upload-app — Despliegue en alwaysdata Free

## Estado
En curso (2026-11-10). El workflow de CI está listo; el despliegue manual en
alwaysdata queda pendiente y lo ejecuta el usuario. La documentación del
despliegue en el README quedó diferida hasta que se implemente.

## Artefactos
- `specs.md`: objetivo, decisiones y criterios de aceptación.
- `plan.md`: fases del despliegue y justificación de la plataforma.
- `tasks.md`: tareas ordenadas por fase.

## Objetivo
Publicar Bitácora en una plataforma gratuita que mantenga el sitio y la base de
datos disponibles para uso personal, sin cambiar el stack ni el modelo de datos.

## Alcance
- Documentar la decisión de plataforma y las condiciones del plan gratuito.
- Crear un workflow de GitHub Actions que ejecute tests y Pint en cada push.
- Documentar el despliegue en `README.md`.
- El despliegue manual (cuenta, sitio, `.env`, base y backups) lo ejecuta el
  usuario en alwaysdata siguiendo `plan.md`.
- No se modifica código de la aplicación, esquema, rutas ni datos.
- No se agregan dependencias ni Node/npm.

## Contexto verificado (2026-11-10)
- Stack: PHP 8.3+, Laravel 13, Blade, Bootstrap 5 por CDN y SQLite.
- La base es un archivo local (`database/database.sqlite`, ~148 KB) y requiere
  un disco persistente.
- `php artisan test`: 47 tests, 194 assertions, todos en verde.
- El proyecto pesa ~73 MB con `vendor` de desarrollo; con
  `composer install --no-dev` ocupa bastante menos y entra en el 1 GB del plan
  gratuito.
- Netlify y Vercel no ejecutan PHP/Laravel y no ofrecen SQLite persistente.
- GitHub Actions es CI/CD, no hosting: no mantiene el sitio online.

## Decisiones

- **D-06 — Plataforma (confirmada 2026-11-10).**
  Se usa **alwaysdata Free**: plan gratuito sin límite de tiempo, sin tarjeta,
  con 1 GB SSD, 256 MB de RAM, 1/4 de CPU, PHP 8.3–8.5, SSH, Composer, SSL y
  backups de 3 días. Es válido porque la aplicación es de uso personal y sin
  fines de lucro.

- **D-07 — Datos iniciales (confirmada 2026-11-10).**
  Producción arranca vacía con `php artisan migrate --seed --force`, que crea
  los seis rubros y el usuario `test@bitacora.test` / `admin1234`.
  No se migra `database/database.sqlite` local; la base local no se toca.

- **D-08 — URL y dominio (confirmada 2026-11-10).**
  El sitio queda en `https://cuenta.alwaysdata.net` con SSL de Let's Encrypt.
  No se compra ni se configura un dominio propio.

- **D-09 — CI/CD (confirmada 2026-11-10).**
  GitHub Actions solo ejecuta tests y Pint en cada push y pull request.
  El deploy es manual por SSH; no hay deploy automático.

- **D-10 — Entorno de producción (confirmada 2026-11-10).**
  El `.env` se crea en el servidor, nunca se commitea, con:
  `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://cuenta.alwaysdata.net`,
  `DB_CONNECTION=sqlite`, `DB_DATABASE` con ruta absoluta y
  `SESSION_SECURE_COOKIE=true`.

- **D-11 — Disponibilidad y backups (confirmada 2026-11-10).**
  Se configura `Idle time = 0` para evitar que el proceso se detenga por
  inactividad y se usa UptimeRobot cada 5 minutos como vigilancia externa.
  Backups: los 3 días de alwaysdata más un cron diario con
  `sqlite3 database.sqlite ".backup ..."`.

## Opciones evaluadas

| Opción | Gratis | Siempre online | SQLite persistente | Tarjeta | Veredicto |
|---|---|---|---|---|---|
| alwaysdata Free | Sí | Sí, con `Idle time = 0` | Sí | No | **Elegida** |
| GCP e2-micro Always Free | Sí | Sí | Sí | Sí | Alternativa con dominio propio |
| Oracle Always Free | Sí | Sí, riesgo de reclamo por inactividad | Sí | Sí | Descartada por riesgo |
| Render Free | Sí | No, duerme a los 15 min | No, disco efímero | Sí | Descartada |
| Railway / Fly.io / Koyeb | Trial o créditos | No garantizado | Volumen de pago | Sí | Descartadas |
| Netlify / Vercel | Sí | Solo estático | No | No | Descartadas: no ejecutan PHP |
| GitHub Actions | Sí | No es hosting | — | No | Solo CI/CD |

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| `pdo_sqlite` no disponible | Verificar `php -m`; activar `pdo_sqlite.so` y `sqlite3.so` en `php.ini`. Si no existiera, evaluar MySQL/PostgreSQL con aprobación. |
| 256 MB de RAM insuficientes para Composer | Subir `vendor/` por SFTP tras `composer install --no-dev` en local. |
| El proceso se detiene por inactividad | `Idle time = 0` + UptimeRobot cada 5 min. |
| Pérdida de datos | Backups de 3 días de alwaysdata + cron diario con `sqlite3 .backup`. |
| El plan Free es solo personal | Uso personal confirmado. Si cambiara, migrar a Plus o GCP. |
| Sin dominio propio | Aceptado: `cuenta.alwaysdata.net`. |

## Criterios de aceptación
- [x] Existe `specs/002/upload-app/` con `specs.md`, `plan.md` y `tasks.md` en español.
- [x] D-06 a D-11 están registradas con su justificación.
- [x] Existe `.github/workflows/tests.yml` y ejecuta tests y Pint.
- [ ] El `README.md` documentará el despliegue cuando se implemente (diferido el 2026-11-10 por decisión del usuario).
- [x] `MEMORY.md` refleja la decisión.
- [x] `php artisan test` sigue en 47/47 y Pint queda limpio.
- [ ] El sitio responde en `https://cuenta.alwaysdata.net` con el flujo crítico OK.
- [x] Sin commit.

## Fuera de alcance
- Ejecutar el despliegue en alwaysdata (lo hace el usuario).
- Cambiar el esquema, los datos, las rutas o la autenticación.
- Agregar API, colas, servidor de base de datos o dependencias.
- Migrar el frontend a Vite/Tailwind.
- Comprar o configurar un dominio propio.
