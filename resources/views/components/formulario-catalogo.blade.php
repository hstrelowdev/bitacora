@props(['titulo', 'recurso', 'registro' => null])
<form class="panel formulario-catalogo" method="POST" novalidate
    action="{{ $registro ? route($recurso.'.update', $registro) : route($recurso.'.store') }}">
    @csrf
    @if ($registro)
        @method('PUT')
    @endif
    <header class="encabezado-panel">
        <h1 id="titulo-catalogo">{{ $titulo }}</h1>
        <p>{{ $registro ? 'Actualiza los datos y guarda los cambios.' : 'Completa los datos para crear el registro.' }}</p>
        <button type="button" class="boton-icono" data-cerrar aria-label="Cerrar panel"><x-icono nombre="X" /></button>
    </header>
    <div class="campos">
        <p class="alerta" role="alert" hidden></p>
        {{ $slot }}
    </div>
    <footer class="botonera">
        <a class="boton secundario" data-cerrar href="{{ route($recurso.'.index') }}">Cancelar</a>
        <button class="boton">Guardar</button>
    </footer>
</form>
