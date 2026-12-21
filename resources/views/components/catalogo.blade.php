@props(['recurso', 'descripcion', 'nuevo', 'registros', 'columnas', 'icono'])
<x-cabecera :titulo="ucfirst($recurso)" :descripcion="$descripcion">
    <a class="boton" href="{{ route($recurso.'.create') }}" data-panel><x-icono nombre="Plus" /> {{ $nuevo }}</a>
</x-cabecera>
<section class="panel" aria-label="Listado de {{ $recurso }}">
    @if ($registros->isEmpty())
        <div class="vacio">
            <x-icono :nombre="$icono" />
            <h2>Aún no hay {{ $recurso }}</h2>
            <a class="boton" href="{{ route($recurso.'.create') }}" data-panel><x-icono nombre="Plus" /> {{ $nuevo }}</a>
        </div>
    @else
        <table class="catalogo">
            <thead>
                <tr>
                    @foreach ($columnas as $columna)
                        <th scope="col">{{ $columna }}</th>
                    @endforeach
                    <th scope="col" class="col-acciones"><span class="solo-lectura">Acciones</span></th>
                </tr>
            </thead>
            <tbody>{{ $slot }}</tbody>
        </table>
    @endif
    {{ $registros->onEachSide(1)->links() }}
</section>
<dialog id="panel-catalogo" class="lateral" aria-labelledby="titulo-catalogo"></dialog>
<script src="{{ asset('js/catalogos.js') }}" defer></script>
