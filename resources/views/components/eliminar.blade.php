@props(['recurso', 'registro', 'texto' => 'Eliminar'])
@can('eliminar')
    @php
        $solicitud = $recurso === 'solicitudes';
        $nombre = $solicitud ? $registro->titulo : $registro->nombre;
    @endphp
    <form method="POST" action="{{ route($recurso.'.destroy', $registro) }}"
        data-confirmar="¿Eliminar {{ $solicitud ? 'solicitud' : Str::singular($recurso) }}?"
        data-advertencia="Se eliminará «{{ $nombre }}»{{ $solicitud ? ' y todo su historial' : '' }}. Esta acción no se puede deshacer.">
        @csrf
        @method('DELETE')
        <button class="boton eliminar"><x-icono nombre="Trash2" /> {{ $texto }}</button>
    </form>
@endcan
