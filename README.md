# 📒 Bitácora de Solicitudes de Trabajo

Aplicación interna para registrar, asignar y dar seguimiento a solicitudes de trabajo.
Organiza las solicitudes por rubro, empresa y empleo, permite filtrarlas por estado,
fecha y responsable, y guarda un **historial automático** de cada cambio.

---

## 🎯 Sobre este proyecto

Este proyecto nació como un **ejercicio de aprendizaje**. La aplicación es real y
funcional, pero el objetivo principal fue practicar cómo construir software con
ayuda de inteligencia artificial:

- **OpenCode** como agente de código en la terminal.
- **LLM** para generar, revisar y refactorizar código, y para detectar errores.
- **SDD (Spec-Driven Development)**: primero la especificación, después el plan y
  las tareas, y recién entonces la implementación. Las specs viven en `specs/`.
- **PHP y Laravel**: retomar el framework con un caso completo (CRUD,
  autenticación, roles, filtros, historial automático y tests).

La idea fue comprobar que, con una buena especificación y revisión humana, la IA
permite avanzar más rápido y volver a aprender el stack sin perder el control del
código.

---

## 📸 Capturas

![Listado de rubros](public/img/rubro.png)

![Listado de solicitudes](public/img/solicitudes.png)

---

## ✨ Funcionalidades

- **Autenticación**: inicio y cierre de sesión. Todas las rutas de la aplicación
  requieren sesión; sin ella se redirige a `/login`.
- **Roles**:
  - `admin`: puede crear, editar y eliminar.
  - `gestor`: puede crear y editar, pero no eliminar. Las rutas de borrado
    responden `403` y los botones "Eliminar" no se muestran.
- **Catálogos**:
  - Rubros (activos/inactivos).
  - Empresas, asociadas a un rubro.
  - Empleos, asociados a una empresa y a un rubro.
- **Solicitudes** con título, descripción, solicitante, prioridad, estado,
  empleo, responsable asignado, fecha de solicitud y fecha de cierre automática.
- **Estados**: pendiente, en proceso y terminada.
- **Prioridades**: baja, media y alta.
- **Filtros** por estado, rango de fecha de solicitud (`desde` / `hasta`) y
  responsable (incluye "Sin asignar"), combinables entre sí.
- **Conteos por estado** que respetan los filtros de fecha y responsable.
- **Historial automático**: una fila por cada campo modificado, con valor
  anterior y valor nuevo.
- **Protección de borrado**: no se puede eliminar un rubro, empresa o empleo que
  tenga registros dependientes.
- **Paginación** de 10 registros por página con una plantilla Blade propia.
- **Paneles laterales** para crear y editar rubros, empresas y empleos. Los enlaces
  directos siguen abriendo el mismo formulario en una página completa.
- **Vista móvil** con menú lateral, filtros desplegables y solicitudes en tarjetas.

## 🧱 Stack

| Capa | Tecnología |
|------|------------|
| Backend | PHP 8.3+ y Laravel 13 |
| Frontend | Vistas y componentes Blade, CSS propio y JavaScript nativo |
| Base de datos | SQLite (un archivo local, sin servidor) |
| Assets | Estilos, scripts, fuentes e iconos locales en `public/` |
| Tests | PHPUnit con SQLite en memoria |
| Control de versiones | Git + GitHub |

> La aplicación **no necesita Node, npm ni `npm run build`**. Vite y Tailwind solo
> forman parte del scaffold de Laravel y no se usan en las vistas de la aplicación.

---

## 🗂️ Modelo de datos

La jerarquía de catálogos es:

```text
Rubro → Empresa → Empleo → Solicitud → Historial
```

| Tabla | Descripción |
|-------|-------------|
| `usuarios` | Usuarios con `nombre`, `email`, `password` y `rol`. |
| `rubros` | Rubros con `nombre` único y `activo`. |
| `empresas` | Empresas con `rubro_id` y `nombre` único. |
| `empleos` | Empleos con `empresa_id`, `rubro_id` y `nombre`. |
| `solicitudes` | Solicitudes con su empleo, estado, prioridad, fechas y responsables. |
| `historial` | Cambios de cada solicitud (tabla en singular). |

Reglas de borrado:

- Un **rubro** no se elimina si tiene empresas o empleos asociados; se recomienda
  desactivarlo.
- Una **empresa** no se elimina si tiene empleos.
- Un **empleo** no se elimina si tiene solicitudes.
- Al eliminar una **solicitud** se elimina también su historial (`cascade`).
- Si se elimina el usuario que hizo un cambio, el historial se conserva con
  `usuario_id` en `null`.

---

## 📋 Requisitos previos

Instala lo siguiente **antes** de empezar. No hace falta Node, npm ni un servidor
de base de datos:

| Herramienta | Versión recomendada | Para qué sirve |
|-------------|--------------------|----------------|
| PHP | 8.3 o superior | Ejecutar Laravel |
| Composer | 2.x | Instalar dependencias PHP |
| Git | cualquiera reciente | Clonar el repositorio |

Extensiones de PHP necesarias: `mbstring`, `xml`, `curl`, `zip`, `bcmath`,
`fileinfo`, `openssl`, `tokenizer`, `ctype`, **`pdo_sqlite`** y **`sqlite3`**.

Comprueba tus versiones y que SQLite esté activo:

```bash
php -v
composer -V
git --version
php -m | grep -i sqlite    # debe mostrar pdo_sqlite y sqlite3
```

<details>
<summary><b>Instalar requisitos según tu sistema</b></summary>

**Arch / CachyOS / Manjaro**
```bash
sudo pacman -S php composer git
sudo pacman -S php-sqlite
```
Luego abre `/etc/php/php.ini` y descomenta (quita el `;` de) estas líneas:
```ini
extension=pdo_sqlite
extension=sqlite3
```

**Ubuntu / Debian**
```bash
sudo apt update
sudo apt install php php-cli php-mbstring php-xml php-curl php-zip php-bcmath php-sqlite3 composer git
```

**macOS (Homebrew)**
```bash
brew install php composer git
```
(PHP de Homebrew ya incluye SQLite.)

**Windows**
Lo más simple es usar [Laragon](https://laragon.org/), que trae PHP y Composer ya
configurados. Si usas PHP a mano, activa `pdo_sqlite` y `sqlite3` en `php.ini`.
</details>

---

## 🚀 Instalación paso a paso

### 1. Clonar el repositorio

Desde la página del repositorio en GitHub, copia la URL (botón verde **Code**) y ejecuta:

```bash
git clone <URL-del-repositorio>
cd bitacora
```

### 2. Instalar dependencias de PHP

```bash
composer install
```

### 3. Crear el archivo de entorno

```bash
cp .env.example .env
```

En Windows (CMD): `copy .env.example .env`

### 4. Generar la clave de la aplicación

```bash
php artisan key:generate
```

### 5. Crear la base de datos SQLite

SQLite guarda toda la base en un solo archivo, así que no hay que instalar ni
configurar ningún servidor. Solo crea el archivo vacío:

```bash
touch database/database.sqlite
```

En Windows (CMD): `type nul > database\database.sqlite`

Revisa que tu `.env` apunte a SQLite (es lo que trae `.env.example` por defecto):

```env
DB_CONNECTION=sqlite
```

> Si en tu `.env` aparecen otras líneas `DB_HOST`, `DB_DATABASE`, `DB_USERNAME` o
> `DB_PASSWORD`, puedes ignorarlas o borrarlas: SQLite no las usa.

### 6. Ejecutar migraciones y seeders

```bash
php artisan migrate --seed
```

Esto crea las tablas del sistema y carga los datos iniciales:

- Seis rubros: Salud, IT, Leyes, Comunicaciones, Educación y Finanzas.
- Un usuario administrador:
  - **Correo**: `test@bitacora.test`
  - **Contraseña**: `admin1234`

> Si solo ejecutas `php artisan migrate`, las tablas se crean pero no habrá usuario
> para entrar. En ese caso crea uno con Tinker (ver más abajo).
>
> Si no creaste el archivo en el paso anterior, Laravel te preguntará si quieres
> crearlo. Responde **yes**.

### 7. Levantar el servidor

```bash
php artisan serve
```

Abre http://localhost:8000 en tu navegador e inicia sesión con las credenciales
del seeder. 🎉

> Cambia la contraseña del usuario de prueba en cuanto la aplicación se use fuera
> de un entorno local.

---

## 👤 Usuarios y roles

### Crear un usuario manualmente

Si no ejecutaste los seeders, crea un usuario desde Tinker:

```bash
php artisan tinker
```

```php
\App\Models\User::create([
    'nombre' => 'Admin',
    'email' => 'admin@example.com',
    'password' => 'password123',
    'rol' => 'admin',
]);
```

El modelo aplica el hash de la contraseña automáticamente. Para crear un usuario
con permisos limitados usa `'rol' => 'gestor'`.

### Matriz de permisos

| Acción | `admin` | `gestor` |
|--------|:-------:|:--------:|
| Iniciar sesión | ✅ | ✅ |
| Ver listados y formularios | ✅ | ✅ |
| Crear y editar registros | ✅ | ✅ |
| Eliminar registros | ✅ | ❌ (`403`) |

Los botones de eliminar se ocultan para los usuarios que no son `admin`, pero la
restricción real se aplica en las rutas con el Gate `eliminar`.

---

## 🖥️ Uso de la aplicación

- `/` redirige a `/rubros`.
- `/login` es la única ruta pública; el resto requiere sesión.
- Recursos disponibles: **rubros**, **empresas**, **empleos** y **solicitudes**.
- Cada listado pagina de 10 en 10.
- Las vistas no tienen pantalla de detalle: se edita directamente desde el listado.

### Filtros de solicitudes

En `/solicitudes` puedes combinar:

| Filtro | Valores |
|--------|---------|
| Estado | pendiente, en proceso, terminada |
| Desde | fecha mínima de `fecha_solicitud` |
| Hasta | fecha máxima de `fecha_solicitud` |
| Responsable | cualquier usuario o "Sin asignar" |

Los filtros se combinan con **AND**. Los contadores por estado respetan los
filtros de fecha y responsable, pero no el de estado: sirven para ver el desglose
completo del conjunto filtrado. La paginación conserva los filtros aplicados.

### Fecha de cierre

`fecha_cierre` es automática y no se edita a mano:

- Al pasar una solicitud a **terminada** se guarda la fecha actual.
- Al reabrirla (cualquier otro estado) se limpia.
- Se muestra como columna **Cierre** en el listado y como dato de solo lectura en
  la edición.
- No genera filas en el historial.

---

## 📜 Cómo funciona el historial automático

El historial se genera con un **Observer de Eloquent** (`SolicitudObserver`),
registrado con el atributo `#[ObservedBy]` en el modelo `Solicitud`. No hay que
llamarlo desde los controladores ni desde las vistas.

- Al **crear** una solicitud se registra una fila de tipo `creada`.
- Al **editar**, se registra **una fila por cada campo modificado**, con valor
  anterior y valor nuevo.
- Se **ignoran** los campos `created_at`, `updated_at` y `fecha_cierre`.
- Los valores de `empleo_id` y `asignado_a` se guardan como nombres legibles.
- Si el usuario que hizo el cambio se elimina, el registro se conserva
  (`usuario_id` pasa a `null`).

> No insertes filas en `historial` a mano: el observer es la única fuente del
> historial.

---

## 🧪 Tests y formato

La suite usa SQLite en memoria y no toca `database/database.sqlite`:

```bash
php artisan test
```

Cobertura actual:

- Autenticación: login correcto/incorrecto, logout y rutas protegidas.
- Acceso a solicitudes con y sin sesión.
- Permisos de `admin` y `gestor`.
- CRUD y validaciones de rubros, empresas, empleos y solicitudes.
- Bloqueo de borrado con dependencias.
- Historial automático y borrado en cascada.
- Filtros, conteos facetados y paginación con filtros.
- `fecha_cierre` al terminar y al reabrir.

Para revisar el formato del código:

```bash
vendor/bin/pint --dirty
```

---

## 🛠️ Comandos útiles

```bash
php artisan migrate --seed           # Crea las tablas y carga datos iniciales
php artisan migrate:fresh --seed     # Reinicia la BD desde cero (borra todos los datos)
php artisan optimize:clear           # Limpia cachés de configuración, rutas y vistas
php artisan route:list               # Lista todas las rutas
php artisan tinker                   # Consola interactiva
php artisan test                     # Ejecuta la suite de tests
vendor/bin/pint --dirty              # Formatea solo los archivos modificados
```

> `migrate:fresh` es destructivo: elimina todas las tablas y datos. Úsalo solo en
> desarrollo.

Para empezar de cero también puedes borrar `database/database.sqlite`, crearlo de
nuevo y ejecutar `php artisan migrate --seed`.

---

## 📁 Estructura del proyecto

```text
app/
├── Http/Controllers/     # Login, rubros, empresas, empleos y solicitudes
├── Models/               # User, Rubro, Empresa, Empleo, Solicitud, Historial
└── Observers/            # SolicitudObserver (historial automático)
database/
├── migrations/           # Esquema de las tablas
├── seeders/              # Rubros iniciales y usuario administrador
└── database.sqlite       # Base local (ignorada por Git)
resources/views/          # Vistas Blade por recurso y componentes
routes/web.php            # Rutas de la aplicación
public/css y public/js    # Estilos y scripts cargados con asset()
public/fonts              # Geist y Geist Mono con licencia SIL OFL
public/icons              # Iconos SVG de Lucide y licencias
tests/Feature/            # Tests de la aplicación
specs/                    # Especificaciones, planes y tareas (SDD)
```

---

## 🧯 Problemas comunes

| Problema | Solución |
|----------|----------|
| `could not find driver` | Falta la extensión `pdo_sqlite`. Instálala y actívala en `php.ini`. |
| `Database file ... does not exist` | Crea el archivo: `touch database/database.sqlite`. |
| `unable to open database file` | La ruta es incorrecta o faltan permisos sobre la carpeta `database/`. Prueba `chmod -R 775 database`. |
| `attempt to write a readonly database` | El archivo o la carpeta `database/` no tienen permiso de escritura para tu usuario. |
| `No application encryption key has been specified` | Ejecuta `php artisan key:generate`. |
| No puedo entrar con `test@bitacora.test` | Ejecuta `php artisan migrate --seed` o crea el usuario con Tinker. |
| Un `gestor` recibe `403` al eliminar | Es el comportamiento esperado: solo `admin` puede eliminar. |
| Cambios del `.env` no se aplican | Ejecuta `php artisan optimize:clear`. |
| Estilos rotos o sin cargar | Comprueba que el servidor apunte a `public/` y que `/css/app.css` se cargue correctamente. |
| Error de permisos en `storage/` | `chmod -R 775 storage bootstrap/cache` |

---

## 📄 Licencia

MIT
