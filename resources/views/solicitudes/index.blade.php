@extends('layouts.app')

@section('contenido')
<div class="d-flex justify-content-between align-items-center mb-3">
    <h1 class="h3 mb-0">Solicitudes</h1>
    <a href="{{ route('solicitudes.create') }}" class="btn btn-primary">Nueva solicitud</a>
</div>

<form method="GET" action="{{ route('solicitudes.index') }}" class="row g-2 align-items-end mb-3">
    <div class="col-sm-6 col-md-2">
        <label class="form-label" for="estado">Estado</label>
        <select id="estado" name="estado" class="form-select">
            <option value="">Todos</option>
            @foreach (\App\Models\Solicitud::ESTADOS as $valor => $etiqueta)
                <option value="{{ $valor }}" @selected(request('estado') === $valor)>{{ $etiqueta }}</option>
            @endforeach
        </select>
    </div>
    <div class="col-sm-6 col-md-2">
        <label class="form-label" for="desde">Desde</label>
        <input id="desde" type="date" name="desde" class="form-control" value="{{ request('desde') }}">
    </div>
    <div class="col-sm-6 col-md-2">
        <label class="form-label" for="hasta">Hasta</label>
        <input id="hasta" type="date" name="hasta" class="form-control" value="{{ request('hasta') }}">
    </div>
    <div class="col-sm-6 col-md-3">
        <label class="form-label" for="responsable">Responsable</label>
        <select id="responsable" name="responsable" class="form-select">
            <option value="">Todos</option>
            <option value="sin_asignar" @selected(request('responsable') === 'sin_asignar')>Sin asignar</option>
            @foreach ($responsables as $responsable)
                <option value="{{ $responsable->id }}" @selected((string) request('responsable') === (string) $responsable->id)>
                    {{ $responsable->nombre }}
                </option>
            @endforeach
        </select>
    </div>
    <div class="col-sm-6 col-md-3">
        <button class="btn btn-primary">Filtrar</button>
        <a href="{{ route('solicitudes.index') }}" class="btn btn-link">Limpiar</a>
    </div>
</form>

<div class="d-flex flex-wrap align-items-center gap-2 mb-3">
    @foreach (\App\Models\Solicitud::ESTADOS as $valor => $etiqueta)
        <a href="{{ route('solicitudes.index', array_filter(['estado' => $valor, 'desde' => request('desde'), 'hasta' => request('hasta'), 'responsable' => request('responsable')])) }}"
           class="btn btn-sm {{ request('estado') === $valor ? 'btn-primary' : 'btn-outline-secondary' }}">
            {{ $etiqueta }} <span class="badge {{ request('estado') === $valor ? 'bg-light text-dark' : 'bg-secondary' }}">{{ $conteos[$valor] }}</span>
        </a>
    @endforeach
    <span class="text-muted small ms-auto">Total filtrado: {{ $solicitudes->total() }}</span>
</div>

<div class="table-responsive">
    <table class="table table-striped align-middle">
        <thead>
            <tr>
                <th>Fecha</th><th>Título</th><th>Empleo</th><th>Solicitante</th>
                <th>Prioridad</th><th>Estado</th><th>Cierre</th><th>Asignado a</th>
                <th class="text-end">Acciones</th>
            </tr>
        </thead>
        <tbody>
        @forelse ($solicitudes as $solicitud)
            <tr>
                <td>{{ $solicitud->fecha_solicitud->format('d-m-Y') }}</td>
                <td>{{ $solicitud->titulo }}</td>
                <td>
                    {{ $solicitud->empleo->nombre }}
                    <div class="small text-muted">{{ $solicitud->empleo->empresa->nombre }}</div>
                </td>
                <td>{{ $solicitud->solicitante }}</td>
                <td><x-prioridad-badge :prioridad="$solicitud->prioridad" /></td>
                <td><x-estado-badge :estado="$solicitud->estado" /></td>
                <td>{{ $solicitud->fecha_cierre?->format('d-m-Y') ?? '—' }}</td>
                <td>{{ $solicitud->asignado?->nombre ?? 'Sin asignar' }}</td>
                <td class="text-end text-nowrap">
                    <a href="{{ route('solicitudes.edit', $solicitud) }}" class="btn btn-sm btn-outline-secondary">Editar</a>
                    @can('eliminar')
                    <form method="POST" action="{{ route('solicitudes.destroy', $solicitud) }}" class="d-inline"
                          data-confirmar="¿Eliminar esta solicitud y su historial?">
                        @csrf
                        @method('DELETE')
                        <button class="btn btn-sm btn-outline-danger">Eliminar</button>
                    </form>
                    @endcan
                </td>
            </tr>
        @empty
            <tr><td colspan="9">{{ $filtrosActivos ? 'No hay solicitudes que coincidan con los filtros.' : 'No hay solicitudes todavía.' }}</td></tr>
        @endforelse
        </tbody>
    </table>
</div>

{{ $solicitudes->links() }}
@endsection