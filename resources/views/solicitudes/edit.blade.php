@extends('layouts.app')
@section('titulo', 'Editar solicitud')
@section('ruta', sprintf('SOL-%04d', $solicitud->id))
@push('estilos')
    <link href="{{ asset('css/historial.css') }}" rel="stylesheet">
@endpush

@section('contenido')
<x-cabecera titulo="Editar solicitud" :descripcion="sprintf('SOL-%04d · Creada el %s', $solicitud->id, $solicitud->created_at->format('d-m-Y'))">
    <x-estado-badge :estado="$solicitud->estado" />
</x-cabecera>
<div class="edicion">
    @include('solicitudes._form')
    <aside class="panel historial" aria-labelledby="titulo-historial">
        <header class="encabezado-panel">
            <h2 id="titulo-historial">Historial de cambios</h2>
            <small>{{ $solicitud->historial->count() }} {{ $solicitud->historial->count() === 1 ? 'evento' : 'eventos' }}</small>
        </header>
        <ol>
            @forelse ($solicitud->historial->reverse() as $item)
                <x-historial-item :item="$item" />
            @empty
                <li class="tenue">Sin cambios registrados.</li>
            @endforelse
        </ol>
    </aside>
</div>
@endsection
