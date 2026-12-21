# Tareas — spec 001

Leyenda:

- `[ ]` pendiente
- `[x]` hecha
- **Bloqueada por:** decisión que debe aprobarse antes de empezar

Referencias: `specs/001/error-checklist/specs.md` (diagnóstico) y
`specs/001/error-checklist/plan.md` (plan de corrección).

## Fase 0 — Decisiones y línea base

- [x] **T-001 — Confirmar D-01: acceso a `/solicitudes`.**
  - Decidir si el recurso debe ser privado y qué respuesta se espera sin sesión.
  - Criterio: decisión registrada en `specs.md` o en `MEMORY.md`.

- [x] **T-002 — Confirmar D-02: alcance de los roles.**
  - Decidir qué puede hacer `gestor` y qué `admin`, o retirar la promesa del README.
  - Criterio: matriz de permisos aprobada.

- [x] **T-003 — Confirmar D-03: filtros y conteos.**
  - Definir campos, operadores, combinación, ubicación y si los conteos respetan filtros.
  - Criterio: semántica aprobada.

- [x] **T-004 — Confirmar D-04: `ExampleTest`.**
  - Decidir si se corrige para esperar `302` o se reemplaza por tests de autenticación.
  - Criterio: decisión registrada.

- [x] **T-005 — Confirmar D-05: `fecha_cierre` en el listado.**
  - Decidir si se muestra o se mantiene solo como dato calculado.
  - Criterio: decisión registrada.

- [x] **T-006 — Registrar línea base.**
  - Ejecutar `php artisan test`, `php artisan route:list` y las comprobaciones HTTP sin sesión.
  - Guardar evidencia en `specs.md`.
  - Criterio: resultados reproducibles y fallos preexistentes identificados.

## Fase 1 — Correcciones de bajo riesgo

- [x] **T-010 — Corregir `data-confirmar` en rubros.**
  - Archivo: `resources/views/rubros/index.blade.php`.
  - Criterio: un solo atributo válido y mensaje “¿Eliminar este rubro?”.
  - Verificación: HTML válido y confirmación correcta.

- [x] **T-011 — Corregir `data-confirmar` en empresas.**
  - Archivo: `resources/views/empresas/index.blade.php`.
  - Criterio: mensaje “¿Eliminar esta empresa?”.
  - Verificación: HTML válido y confirmación correcta.

- [x] **T-012 — Corregir `data-confirmar` en empleos.**
  - Archivo: `resources/views/empleos/index.blade.php`.
  - Criterio: mensaje “¿Eliminar este empleo?”.
  - Verificación: HTML válido y confirmación correcta.

- [x] **T-013 — Configurar la paginación con Bootstrap 5.**
  - Archivo: `app/Providers/AppServiceProvider.php`.
  - Criterio: `Paginator::useBootstrapFive()` en `boot()`.
  - Verificación: empresas, empleos y solicitudes muestran paginación con clases de Bootstrap.

- [x] **T-014 — Corregir el ejemplo de usuario en el README.**
  - Archivo: `README.md`.
  - Criterio: usar `nombre` en lugar de `name` y agregar `rol => 'admin'`.
  - Verificación: el ejemplo funciona en Tinker.

- [x] **T-015 — Actualizar el checklist de `probar-flujo.md`.**
  - Archivo: `.opencode/commands/probar-flujo.md`.
  - Criterio: el punto 7 exige sesión en `/solicitudes` (302 a `/login`) en lugar de preguntar si es público.
  - Verificación: el checklist coincide con D-01.

- [x] **T-016 — Mostrar `fecha_cierre` en el listado y la edición.**
  - Archivos: `resources/views/solicitudes/index.blade.php`, `resources/views/solicitudes/edit.blade.php`, `README.md`.
  - Criterio: columna "Cierre" con `—` cuando es `null`, dato de solo lectura en la edición y README que la describe como automática.
  - Verificación: prueba manual y tests de T-043.

## Fase 2 — Seguridad y autorización

- [x] **T-020 — Mover el resource de solicitudes al grupo `auth`.**
  - Archivo: `routes/web.php`.
  - **Bloqueada por:** D-01.
  - Criterio: sin sesión redirige a `/login` o devuelve el código acordado.
  - Verificación: GET/POST/PUT/DELETE sin sesión y con sesión.

- [x] **T-021 — Agregar tests de acceso a solicitudes.**
  - Archivo: `tests/Feature/SolicitudAccesoTest.php`.
  - **Bloqueada por:** D-01.
  - Criterio: cubre los métodos del resource sin sesión y con sesión.
  - Verificación: `php artisan test`.

- [x] **T-022 — Definir la matriz de permisos.**
  - Archivos: `app/Models/User.php`, `app/Providers/AppServiceProvider.php` o middleware.
  - **Bloqueada por:** D-02.
  - Criterio: reglas explícitas para `admin` y `gestor`.
  - Verificación: pruebas por rol.

- [x] **T-023 — Aplicar los permisos en rutas y vistas.**
  - Archivos: `routes/web.php`, vistas afectadas.
  - **Bloqueada por:** D-02.
  - Criterio: cada rol solo ve y ejecuta lo permitido.
  - Verificación: matriz de accesos.

- [x] **T-024 — Agregar tests de permisos.**
  - Archivo: `tests/Feature/PermisosTest.php`.
  - **Bloqueada por:** D-02.
  - Criterio: cubre permitido y denegado para cada rol.
  - Verificación: `php artisan test`.

## Fase 3 — Filtros y conteos

- [x] **T-030 — Definir la semántica de filtros y conteos.**
  - **Bloqueada por:** D-03.
  - Criterio: campos, operadores, combinación, ubicación y relación con los conteos.
  - Verificación: semántica aprobada por el usuario.

- [x] **T-031 — Implementar los filtros en el controlador.**
  - Archivo: `app/Http/Controllers/SolicitudController.php`.
  - **Bloqueada por:** D-03.
  - Criterio: filtros individuales y combinados; el listado por defecto no cambia.
  - Verificación: pruebas de filtros.

- [x] **T-032 — Implementar los conteos.**
  - Archivo: `app/Http/Controllers/SolicitudController.php`.
  - **Bloqueada por:** D-03.
  - Criterio: conteos coherentes con los filtros activos.
  - Verificación: pruebas de conteos.

- [x] **T-033 — Agregar el formulario de filtros y los contadores a la vista.**
  - Archivo: `resources/views/solicitudes/index.blade.php`.
  - **Bloqueada por:** D-03.
  - Criterio: filtros accesibles y paginación que conserva el query string.
  - Verificación: prueba manual y HTML válido.

- [x] **T-034 — Agregar tests de filtros y conteos.**
  - Archivo: `tests/Feature/SolicitudFiltrosTest.php`.
  - **Bloqueada por:** D-03.
  - Criterio: cubre cada filtro y las combinaciones.
  - Verificación: `php artisan test`.

## Fase 4 — Pruebas y verificación final

- [x] **T-040 — Agregar tests de autenticación.**
  - Archivo: `tests/Feature/AutenticacionTest.php`.
  - Criterio: login correcto, login incorrecto, logout y ruta protegida sin sesión.
  - Verificación: `php artisan test`.

- [x] **T-041 — Agregar tests de rubros, empresas y empleos.**
  - Archivos: `tests/Feature/RubroTest.php`, `EmpresaTest.php`, `EmpleoTest.php`.
  - Criterio: crear, editar, validaciones y bloqueo de borrado con dependencias.
  - Verificación: `php artisan test`.

- [x] **T-042 — Agregar tests de solicitudes e historial.**
  - Archivos: `tests/Feature/SolicitudTest.php`, `HistorialTest.php`.
  - Criterio: crear, editar, listar, borrar; fila `creada`; una fila por campo modificado; ignora `created_at`, `updated_at` y `fecha_cierre`.
  - Verificación: `php artisan test`.

- [x] **T-043 — Agregar tests de `fecha_cierre`.**
  - Archivo: `tests/Feature/SolicitudTest.php`.
  - Criterio: se setea al pasar a `terminada` y se limpia en cualquier otro estado.
  - Verificación: `php artisan test`.

- [x] **T-044 — Resolver `ExampleTest`.**
  - Archivo: `tests/Feature/ExampleTest.php`.
  - **Bloqueada por:** D-04.
  - Criterio: la suite queda verde sin ocultar fallos.
  - Verificación: `php artisan test`.

- [x] **T-045 — Ejecutar la suite completa.**
  - Comando: `php artisan test`.
  - Criterio: sin fallos nuevos; los preexistentes quedan documentados.
  - Verificación: salida de la suite.

- [x] **T-046 — Ejecutar el formateador.**
  - Comando: `vendor/bin/pint --dirty`.
  - Criterio: sin cambios pendientes.
  - Verificación: salida de Pint.

- [x] **T-047 — Prueba manual del flujo crítico.**
  - Comando: `php artisan serve`.
  - Usuario: `test@bitacora.test` / `admin1234`.
  - Criterio: login, CRUD, borrado con dependencias, historial y paginación.
  - Verificación: checklist de `.opencode/commands/probar-flujo.md`.

- [x] **T-048 — Cerrar la spec.**
  - Archivos: `specs/001/error-checklist/specs.md`, `MEMORY.md`.
  - Criterio: hallazgos corregidos o marcados como pendientes; decisiones registradas; `Estado` de la spec en "Cerrada" y C-01, A-01, A-02, M-01, M-02, B-01 y B-02 marcados.
  - Verificación: revisión final con el usuario.
