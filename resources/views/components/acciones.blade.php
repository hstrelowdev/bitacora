@props(['recurso', 'registro'])
<details class="acciones" name="acciones">
    <summary class="boton-icono" aria-label="Acciones para {{ $registro->titulo ?? $registro->nombre }}">
        <x-icono nombre="Ellipsis" />
    </summary>
    <div>
        <a class="boton" href="{{ route($recurso.'.edit', $registro) }}" @if($recurso !== 'solicitudes') data-panel @endif>
            <x-icono nombre="Pencil" /> Editar
        </a>
        <x-eliminar :recurso="$recurso" :registro="$registro" />
    </div>
</details>
