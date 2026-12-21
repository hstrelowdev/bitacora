@extends('layouts.app')
@section('titulo', 'Solicitudes')
@push('estilos')
    <link href="{{ asset('css/solicitudes.css') }}" rel="stylesheet">
@endpush

@section('contenido')
<x-cabecera titulo="Solicitudes" descripcion="Administra y realiza seguimiento a las solicitudes de trabajo.">
    <a class="boton" href="{{ route('solicitudes.create') }}"><x-icono nombre="Plus" /> Nueva solicitud</a>
</x-cabecera>

@include('solicitudes._estados')
<section class="panel" aria-label="Listado de solicitudes">
    <form class="filtros" method="GET" action="{{ route('solicitudes.index') }}" aria-label="Filtros de solicitudes">
        <button class="boton secundario" id="ver-filtros" type="button" aria-expanded="{{ $errors->any() ? 'true' : 'false' }}" aria-controls="filtros-campos">
            <x-icono nombre="SlidersHorizontal" /> Filtros
            @if ($filtrosActivos)
                <span>{{ count(array_filter(request()->only('estado', 'desde', 'hasta', 'responsable'))) }}</span>
            @endif
        </button>
        <div id="filtros-campos">
            <x-campo tipo="select" nombre="estado" etiqueta="Estado" :valor="request('estado')"
                :opciones="['' => 'Todos los estados'] + \App\Models\Solicitud::ESTADOS" />
            <x-campo tipo="select" nombre="responsable" etiqueta="Responsable" :valor="request('responsable')"
                :opciones="['' => 'Todos', 'sin_asignar' => 'Sin asignar'] + $responsables->pluck('nombre', 'id')->all()" />
            <x-campo tipo="date" nombre="desde" etiqueta="Fecha desde" :valor="request('desde')" />
            <x-campo tipo="date" nombre="hasta" etiqueta="Fecha hasta" :valor="request('hasta')" />
            <button class="boton secundario"><x-icono nombre="Funnel" /> Filtrar</button>
        </div>
        @if ($filtrosActivos)
            <a class="limpiar" href="{{ route('solicitudes.index') }}">Limpiar filtros</a>
        @endif
    </form>

    @if ($solicitudes->isEmpty())
        <div class="vacio">
            @if ($filtrosActivos)
                <x-icono nombre="SearchX" />
                <h2>No se encontraron solicitudes</h2>
                <p>No hay solicitudes que coincidan con los filtros seleccionados.</p>
                <a class="boton secundario" href="{{ route('solicitudes.index') }}">Limpiar filtros</a>
            @else
                <x-icono nombre="ClipboardList" />
                <h2>Aún no hay solicitudes</h2>
                <p>Crea la primera solicitud de trabajo para comenzar a registrar su seguimiento.</p>
                <a class="boton" href="{{ route('solicitudes.create') }}"><x-icono nombre="Plus" /> Nueva solicitud</a>
            @endif
        </div>
    @else
        <table class="solicitudes">
            <thead>
                <tr>
                    <th scope="col" class="fecha">Fecha</th>
                    <th scope="col">Título</th>
                    <th scope="col" class="empleo">Empleo y empresa</th>
                    <th scope="col" class="solicitante">Solicitante</th>
                    <th scope="col" class="nivel">Prioridad</th>
                    <th scope="col" class="situacion">Estado</th>
                    <th scope="col" class="cierre">Fecha de cierre</th>
                    <th scope="col" class="responsable">Asignado a</th>
                    <th scope="col" class="col-acciones"><span class="solo-lectura">Acciones</span></th>
                </tr>
            </thead>
            <tbody>
                @foreach ($solicitudes as $solicitud)
                    <tr>
                        <td class="fecha tenue">{{ $solicitud->fecha_solicitud->format('d-m-Y') }}</td>
                        <td class="titulo">
                            <a class="recorte" href="{{ route('solicitudes.edit', $solicitud) }}" title="{{ $solicitud->titulo }}">{{ $solicitud->titulo }}</a>
                            <code>{{ sprintf('SOL-%04d', $solicitud->id) }}</code>
                        </td>
                        <td class="empleo">
                            <span class="recorte">{{ $solicitud->empleo->nombre }}</span>
                            <small class="recorte">{{ $solicitud->empleo->empresa->nombre }}</small>
                        </td>
                        <td class="solicitante"><span class="recorte">{{ $solicitud->solicitante }}</span></td>
                        <td class="nivel"><x-prioridad-badge :prioridad="$solicitud->prioridad" /></td>
                        <td class="situacion"><x-estado-badge :estado="$solicitud->estado" /></td>
                        <td @class(['cierre', 'tenue', 'sin-cierre' => !$solicitud->fecha_cierre])>{{ $solicitud->fecha_cierre?->format('d-m-Y') ?? '—' }}</td>
                        <td class="responsable">
                            <div>
                                @if ($solicitud->asignado)
                                    <x-avatar :nombre="$solicitud->asignado->nombre" />
                                    <span class="recorte">{{ $solicitud->asignado->nombre }}</span>
                                @else
                                    <span class="avatar sin-asignar" aria-hidden="true"></span>
                                    <span class="tenue">Sin asignar</span>
                                @endif
                            </div>
                        </td>
                        <td class="col-acciones"><x-acciones recurso="solicitudes" :registro="$solicitud" /></td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif
    {{ $solicitudes->onEachSide(1)->links() }}
</section>
@endsection
