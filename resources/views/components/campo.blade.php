@props(['nombre', 'etiqueta', 'tipo' => 'text', 'valor' => '', 'opciones' => [], 'ayuda' => null, 'ancho' => false])
@php
    $actual = old($nombre, $valor);
    $atributos = $attributes->merge([
        'id' => $nombre, 'name' => $nombre,
        'aria-invalid' => $errors->has($nombre) ? 'true' : null,
        'aria-describedby' => $nombre.'-nota',
    ]);
@endphp
<div @class(['campo', 'ancho' => $ancho])>
    <label for="{{ $nombre }}">{{ $etiqueta }}@if ($attributes->has('required'))<span aria-hidden="true"> *</span>@endif</label>
    @if ($tipo === 'select')
        <div class="con-icono">
            <select {{ $atributos }}>
                @foreach ($opciones as $id => $texto)
                    <option value="{{ $id }}" @selected((string) $actual === (string) $id)>{{ $texto }}</option>
                @endforeach
            </select>
            <x-icono nombre="ChevronDown" />
        </div>
    @elseif ($tipo === 'textarea')
        <textarea {{ $atributos }} rows="4">{{ $actual }}</textarea>
    @else
        <input type="{{ $tipo }}" {{ $atributos }} value="{{ $actual }}">
    @endif
    <small id="{{ $nombre }}-nota" class="nota">{{ $errors->first($nombre) ?: $ayuda }}</small>
</div>
