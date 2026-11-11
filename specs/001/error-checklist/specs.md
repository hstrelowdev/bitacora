# error-checklist — Verificación del flujo crítico

## Estado
Cerrada (2026-11-10). Los hallazgos C-01, A-01, A-02, M-01, M-02, B-01 y B-02
quedaron corregidos y verificados.

## Artefactos
- `specs.md`: diagnóstico y checklist de errores.
- `plan.md`: plan de corrección y decisiones.
- `tasks.md`: tareas ordenadas por fase.

## Objetivo
Registrar los errores detectados al ejecutar el checklist de
`.opencode/commands/probar-flujo.md` sobre el estado actual de Bitácora,
para priorizar su corrección sin alterar código ni datos.

## Alcance
- Este documento registra el diagnóstico; la corrección se ejecuta según `plan.md` y `tasks.md`.
- El diagnóstico se hizo sin cambios de código, esquema ni datos.
- Verificación con `php artisan test` (SQLite en memoria) y peticiones HTTP sin sesión.
- No se ejecutó `migrate:fresh` ni ninguna operación destructiva.

## Decisiones

- **D-01 — Acceso a `/solicitudes` (confirmada 2026-11-10).**
  El recurso es privado: se mueve al grupo `middleware('auth')`.
  Sin sesión, todas sus rutas responden `302` a `/login`.
  No hay API, rutas públicas ni consumidores anónimos que dependan del acceso actual.
  Implementación: T-020. Pruebas: T-021.

- **D-02 — Alcance de los roles (confirmada 2026-11-10).**
  `admin` puede todo. `gestor` puede todo excepto eliminar: las rutas `destroy`
  de rubros, empresas, empleos y solicitudes responden `403`.
  Implementación: T-022/T-023. Pruebas: T-024.

- **D-03 — Filtros y conteos (confirmada 2026-11-10).**
  Filtros por estado (coincidencia exacta), rango de `fecha_solicitud`
  (`desde`/`hasta`) y responsable (usuario o "Sin asignar"), combinados con AND.
  Los conteos son por estado y respetan los filtros de fecha y responsable,
  pero no el de estado. Sin filtros, el listado por defecto no cambia.
  Implementación: T-030 a T-033. Pruebas: T-034.

- **D-04 — `ExampleTest` (confirmada 2026-11-10).**
  El test pasa a esperar `302` hacia `/login`, que es el comportamiento real
  de `/` sin sesión. La cobertura de autenticación queda en T-040.

- **D-05 — `fecha_cierre` (confirmada 2026-11-10).**
  Se muestra como columna "Cierre" en el listado (con `—` si es `null`) y como
  dato de solo lectura en la edición. El README aclara que es automática.
  Implementación: T-016.

## Línea base (2026-11-10)

- `php artisan test`: 2 tests, 1 pasa, 1 falla de forma preexistente
  (`ExampleTest`: espera `200` en `/` y recibe `302`).
- `php artisan route:list --except-vendor`: 28 rutas; `solicitudes.*` aparece
  fuera del grupo `auth`.
- Peticiones HTTP sin sesión contra `php artisan serve` (puerto 8123):

  | Método y ruta | Código |
  |---|---|
  | `GET /` | 302 |
  | `GET /login` | 200 |
  | `GET /rubros` | 302 |
  | `GET /empresas` | 302 |
  | `GET /empleos` | 302 |
  | `GET /solicitudes` | 500 |
  | `GET /solicitudes/create` | 500 |
  | `PUT /solicitudes/999999` (con CSRF) | 404 |
  | `DELETE /solicitudes/999999` (con CSRF) | 404 |
  | `POST /solicitudes` (con CSRF, sin datos) | 302 |

  Los `404` de `PUT`/`DELETE` confirman que la petición anónima atraviesa el
  route model binding, es decir, que el resource no está protegido por `auth`.

## Contexto verificado
- Fecha: 2026-11-09.
- App: `http://localhost:8000`.
- Datos actuales: 1 usuario, 6 rubros, 12 empresas, 12 empleos,
  11 solicitudes y 15 filas de historial.
- `php artisan test`: 1 test pasa y 1 falla de forma preexistente (`ExampleTest`).

## Checklist de errores

### Críticos
- [x] **C-01 — `/solicitudes` está fuera de `auth` y falla sin sesión.**
  - Evidencia: `routes/web.php:26-28` registra el resource fuera del grupo `auth`.
  - `GET /solicitudes` y `GET /solicitudes/create` responden `500` sin sesión.
  - Causa: `layouts/app.blade.php:18` renderiza `<x-sidebar />` y
    `sidebar.blade.php:16` usa `auth()->user()->nombre`.
  - Riesgo adicional: `DELETE` y `PUT/PATCH` quedan accesibles sin autenticación;
    `POST /solicitudes` falla en `SolicitudController.php:31` (`$request->user()->id`).
  - Decisión: D-01 confirmada — privado, redirección a `/login` (302).

### Altos
- [x] **A-01 — Los roles `admin` y `gestor` no se aplican.**
  - `rol` existe en `database/migrations/0001_01_01_000000_create_users_table.php:19`
    y en `app/Models/User.php:10`, pero ningún controlador, middleware o vista lo consulta.
  - `README.md:21` anuncia "Autenticación y roles de usuario".
  - Decisión: D-02 confirmada — `admin` todo; `gestor` todo excepto eliminar (403).

- [x] **A-02 — Faltan filtros y conteos por estado, fecha y responsable.**
  - `README.md:3` y `README.md:20` los anuncian.
  - `SolicitudController@index` (`app/Http/Controllers/SolicitudController.php:13-21`)
    solo ordena y pagina; no recibe filtros ni calcula conteos.
  - `resources/views/solicitudes/index.blade.php` no tiene formulario de filtros
    ni contadores.

### Medios
- [x] **M-01 — Atributos `data-confirmar` mal formados y con mensaje incorrecto.**
  - `resources/views/rubros/index.blade.php:30-31`: markup inválido; el mensaje
    correcto queda fuera del atributo.
  - `resources/views/empresas/index.blade.php:26-27`: el valor efectivo dice
    "¿Eliminar este rubro?" al borrar una empresa.
  - `resources/views/empleos/index.blade.php:28-29`: el valor efectivo dice
    "¿Eliminar este rubro?" al borrar un empleo.
  - `public/js/confirmar.js:2` lee `dataset.confirmar`, así que el usuario ve
    el mensaje equivocado.

- [x] **M-02 — La paginación usa estilos de Tailwind, no de Bootstrap 5.**
  - Las cuatro tablas llaman a `$paginador->links()`:
    `rubros/index.blade.php:46`, `empresas/index.blade.php:42`,
    `empleos/index.blade.php:44` y `solicitudes/index.blade.php:48`.
  - `app/Providers/AppServiceProvider.php:20-23` no configura el paginador, por lo que
    Laravel usa su vista por defecto `pagination::tailwind`
    (`AbstractPaginator::$defaultView`).
  - Esa vista genera clases `flex`, `text-sm`, `rounded-md`, `dark:...`, etc. que
    Bootstrap 5 no interpreta; el resultado se ve como texto suelto o desalineado.
  - Se nota en empresas (12), empleos (12) y solicitudes (11) porque superan los 10
    registros por página; rubros (6) no muestra paginación.
  - Corrección sugerida: llamar a `Paginator::useBootstrapFive()` en
    `AppServiceProvider::boot()` o publicar la vista `pagination::bootstrap-5`.

### Bajos / documentación
- [x] **B-01 — El README crea usuarios con `name` en lugar de `nombre`.**
  - `README.md:170-176` usa `'name' => 'Admin'`; la columna es `nombre` (`NOT NULL`)
    y el modelo es fillable con `nombre`.
  - Seguir el ejemplo falla o ignora el campo.

- [x] **B-02 — No hay tests de feature y el único test falla por un motivo preexistente.**
  - Solo existe `tests/Feature/ExampleTest.php`, que espera `200` en `/` y recibe
    `302` (redirección a `/login`).
  - No hay pruebas de autenticación, CRUD, bloqueo de borrado, historial ni `fecha_cierre`.

## Observaciones (no son errores confirmados)
- `fecha_cierre` se calcula automáticamente (`SolicitudController.php:81-88`); D-05
  confirmó mostrarla en el listado y en la edición como dato de solo lectura.
- El historial se genera correctamente vía `SolicitudObserver`: fila `creada` al crear,
  una fila por campo modificado e ignora `created_at`, `updated_at` y `fecha_cierre`.

## Fuera de alcance
- Corregir los hallazgos.
- Cambiar el esquema, los datos o las reglas de autenticación.
- Agregar dependencias.

## Criterios de aceptación
- [x] `specs/001/error-checklist/specs.md` existe y está en español.
- [x] Cada error tiene evidencia verificable (archivo:línea o respuesta HTTP).
- [x] Los fallos preexistentes están separados de los nuevos.
- [x] Las decisiones que afectan autenticación o alcance quedan marcadas para el usuario.

## Cierre y verificación (2026-11-10)

- `php artisan test`: **47 tests, 47 pasan, 194 assertions** (incluye `ExampleTest`,
  que ahora espera `302` a `/login`).
- `vendor/bin/pint --dirty`: sin cambios pendientes.
- Prueba manual con `php artisan serve` (puerto 8123) y `test@bitacora.test` / `admin1234`:
  login correcto/incorrecto, logout, rutas protegidas, CRUD de rubros, empresas,
  empleos y solicitudes, bloqueo de borrado con dependencias, historial
  (`creada`, una fila por campo, sin `fecha_cierre`), `fecha_cierre` al terminar
  y al reabrir, filtros/conteos y paginación con filtros. Todos los casos OK.
- Los registros creados para la prueba manual se borraron; la base quedó con
  los mismos conteos iniciales (1 usuario, 6 rubros, 12 empresas, 12 empleos,
  11 solicitudes y 15 filas de historial).
- Sin cambios de esquema ni de datos permanentes. No se hizo commit.
