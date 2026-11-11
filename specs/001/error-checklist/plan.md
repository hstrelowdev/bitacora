# Plan — Corrección de hallazgos de la spec 001

## 1. Contexto

- Spec de referencia: `specs/001/error-checklist/specs.md`.
- La spec documenta el diagnóstico y declara que la corrección queda fuera de su alcance.
- Este plan define la fase posterior: **cómo** y en qué orden corregir los hallazgos, sin implementar todavía.
- Las fases 2 y 3 no deben empezar hasta que se aprueben las decisiones pendientes (sección 6).

## 2. Principios y restricciones

- Cumplir `docs/constitution/constitution.md` y `AGENTS.md`.
- No agregar dependencias ni infraestructura.
- Mantener SQLite, Blade, Bootstrap 5 por CDN y los assets de `public/`.
- El historial se escribe solo mediante `SolicitudObserver`.
- Textos de interfaz, validaciones, mensajes y documentación en español.
- Cualquier cambio de esquema se hace con una migración nueva.
- No ejecutar `migrate:fresh` sobre la base actual.
- Tests con PHPUnit, `php artisan test` y SQLite en memoria.
- Formato con `vendor/bin/pint --dirty`.
- No tocar autenticación, permisos ni reglas de negocio sin aprobación explícita.

## 3. Estrategia por fases

| Fase | Objetivo | Hallazgos | ¿Requiere decisión? |
|------|----------|-----------|---------------------|
| 0 | Cerrar decisiones y fijar línea base | D-01 a D-05 | Sí |
| 1 | Correcciones de bajo riesgo | M-01, M-02, B-01 | No |
| 2 | Seguridad y autorización | C-01, A-01 | Sí (D-01, D-02) |
| 3 | Funcionalidad faltante | A-02 | Sí (D-03) |
| 4 | Pruebas y verificación | B-02 y regresiones | No |

## 4. Detalle por hallazgo

### C-01 — `/solicitudes` fuera de `auth`

- **Objetivo:** que las rutas de solicitudes exijan sesión y que las peticiones sin sesión tengan la respuesta que se acuerde en D-01.
- **Archivos candidatos:**
  - `routes/web.php`: mover `Route::resource('solicitudes', ...)` al grupo `auth`.
  - `tests/Feature/SolicitudAccesoTest.php`: nuevo.
- **Depende de:** D-01.
- **Riesgo:** si hoy existe un consumidor público, dejaría de funcionar. No hay API ni rutas públicas documentadas.
- **Verificación:** GET/POST/PUT/DELETE sin sesión → redirección o código acordado; con sesión → comportamiento actual.

### A-01 — Roles sin aplicar

- **Objetivo:** definir y aplicar la regla de roles, o retirar la promesa del README.
- **Archivos candidatos:**
  - `app/Models/User.php`: helpers de rol.
  - `app/Providers/AppServiceProvider.php`: `Gate` o política.
  - `routes/web.php`: middleware.
  - Vistas: ocultar acciones no permitidas.
  - Tests de permisos.
- **Depende de:** D-02.
- **Riesgo:** bloquear usuarios `gestor` o al último `admin`.
- **Verificación:** matriz de permisos probada por rol.

### A-02 — Filtros y conteos

- **Objetivo:** implementar los filtros y conteos que anuncia el README, con la semántica que se defina en D-03.
- **Archivos candidatos:**
  - `app/Http/Controllers/SolicitudController.php`.
  - `app/Models/Solicitud.php`: scopes si aplica.
  - `resources/views/solicitudes/index.blade.php`.
  - Tests de filtros y conteos.
- **Depende de:** D-03.
- **Riesgo:** cambiar el listado por defecto o afectar el rendimiento con muchas filas.
- **Verificación:** filtros individuales y combinados; conteos coherentes con el listado; paginación conserva el query string.

### M-01 — `data-confirmar`

- **Objetivo:** dejar un solo atributo válido por formulario y con el mensaje correcto.
- **Archivos:**
  - `resources/views/rubros/index.blade.php`.
  - `resources/views/empresas/index.blade.php`.
  - `resources/views/empleos/index.blade.php`.
- **Depende de:** ninguna.
- **Verificación:** HTML válido y mensaje correcto para cada entidad.

### M-02 — Paginación

- **Objetivo:** que la paginación use el estilo de Bootstrap 5.
- **Archivos:**
  - `app/Providers/AppServiceProvider.php`.
- **Depende de:** ninguna.
- **Verificación:** empresas, empleos y solicitudes muestran la paginación con clases de Bootstrap.

### B-01 — README

- **Objetivo:** que el ejemplo de creación de usuario use `nombre` y no `name`.
- **Archivos:**
  - `README.md`.
- **Depende de:** ninguna.
- **Verificación:** el ejemplo funciona en Tinker.

### B-02 — Pruebas

- **Objetivo:** cubrir los flujos críticos y dejar una línea base verde.
- **Archivos:**
  - `tests/Feature/ExampleTest.php`.
  - Nuevos tests de autenticación, rubros, empresas, empleos, solicitudes, historial y `fecha_cierre`.
- **Depende de:** D-04.
- **Verificación:** `php artisan test` sin fallos y `vendor/bin/pint --dirty` sin cambios pendientes.

## 5. Archivos que se tocarían

| Archivo | Hallazgos |
|---------|-----------|
| `routes/web.php` | C-01, A-01 |
| `app/Providers/AppServiceProvider.php` | M-02, A-01 |
| `app/Models/User.php` | A-01 |
| `app/Http/Controllers/SolicitudController.php` | A-02 |
| `app/Models/Solicitud.php` | A-02 (solo si se usan scopes) |
| `resources/views/solicitudes/index.blade.php` | A-02 |
| `resources/views/rubros/index.blade.php` | M-01 |
| `resources/views/empresas/index.blade.php` | M-01 |
| `resources/views/empleos/index.blade.php` | M-01 |
| `README.md` | B-01 |
| `tests/Feature/*` | B-02 y pruebas de C-01, A-01, A-02 |
| `MEMORY.md` | Cierre de la spec |

## 6. Decisiones pendientes

- **D-01:** ¿`/solicitudes` debe ser privado? ¿Qué respuesta se espera sin sesión: redirección a `/login`, `403` o `404`?
- **D-02:** ¿Qué puede hacer `gestor` y qué `admin`? ¿O se retira la promesa de roles del README?
- **D-03:** ¿Qué filtros y conteos exactos? Campos, operadores, combinación, ubicación y si los conteos respetan los filtros activos.
- **D-04:** ¿Se corrige `ExampleTest` para esperar `302` o se reemplaza por tests de autenticación?
- **D-05:** ¿Se muestra `fecha_cierre` en el listado o se mantiene solo como dato calculado?

Ninguna tarea de las fases 2 y 3 debe empezar hasta que la decisión correspondiente esté aprobada.

## 7. Riesgos

- Cambiar autenticación puede alterar el acceso actual.
- Aplicar roles puede dejar sin acceso a usuarios existentes.
- Los filtros pueden cambiar el comportamiento del listado.
- Las pruebas con SQLite en memoria no replican exactamente la base local.
- No hay factories: los tests deben crear datos con `Model::create`.
- Cualquier cambio de esquema requiere migración nueva y compatibilidad con datos existentes.

## 8. Verificación final

1. `php artisan test`.
2. `vendor/bin/pint --dirty`.
3. Prueba manual con `php artisan serve` y `test@bitacora.test` / `admin1234`.
4. Matriz de accesos por rol y por estado de sesión.
5. Revisar que el historial no se escriba a mano y que `fecha_cierre` siga las reglas.
6. Actualizar `MEMORY.md` y la spec si cambian requisitos.

## 9. Fuera de alcance

- Funcionalidades no listadas en la spec.
- Cambios de esquema no justificados.
- Migrar el frontend a Vite/Tailwind.
- Agregar API, colas o servidor de base de datos.
- Refactorizaciones ajenas a los hallazgos.
