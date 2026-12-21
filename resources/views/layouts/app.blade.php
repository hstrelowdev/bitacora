<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('titulo') · Bitácora</title>
    <link href="{{ asset('css/app.css') }}" rel="stylesheet">
    <link href="{{ asset('css/sidebar.css') }}" rel="stylesheet">
    <script src="{{ asset('js/app.js') }}" defer></script>
    @stack('estilos')
</head>
<body>
    <x-sidebar />
    <dialog id="menu-movil" class="lateral" aria-label="Menú de navegación"></dialog>
    <div class="contenido">
        @php($recurso = Str::before(request()->route()->getName(), '.'))
        <header class="barra-superior">
            <button class="solo-movil boton-icono" id="abrir-menu" aria-label="Abrir menú" aria-haspopup="dialog">
                <x-icono nombre="Menu" />
            </button>
            <nav aria-label="Ruta de navegación">
                @if ($recurso !== 'solicitudes')
                    Administración <x-icono nombre="ChevronRight" />
                @endif
                @unless (request()->routeIs('*.index'))
                    <a href="{{ route($recurso.'.index') }}">{{ ucfirst($recurso) }}</a>
                    <x-icono nombre="ChevronRight" />
                @endunless
                <span aria-current="page">@yield('ruta', View::getSection('titulo'))</span>
            </nav>
        </header>
        <main>
            @yield('contenido')
        </main>
    </div>

    @if (session('ok') || session('error'))
        <div class="aviso {{ session('error') ? 'error' : 'exito' }}" role="{{ session('error') ? 'alert' : 'status' }}">
            <x-icono :nombre="session('error') ? 'CircleAlert' : 'CircleCheck'" />
            <span>{{ session('error') ?? session('ok') }}</span>
            <button type="button" class="boton-icono" aria-label="Cerrar aviso" data-cerrar><x-icono nombre="X" /></button>
        </div>
    @endif

    @can('eliminar')
        <script src="{{ asset('js/confirmar.js') }}" defer></script>
        <dialog id="confirmacion" aria-labelledby="pregunta" aria-describedby="advertencia">
            <form method="dialog">
                <h2 id="pregunta"></h2>
                <p id="advertencia"></p>
                <div class="botonera">
                    <button class="boton secundario" value="cancelar" autofocus>Cancelar</button>
                    <button class="boton peligro" value="eliminar">Eliminar</button>
                </div>
            </form>
        </dialog>
    @endcan
</body>
</html>
