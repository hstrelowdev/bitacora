@use('App\Models\Solicitud')
@push('estilos')
    <link href="{{ asset('css/solicitudes.css') }}" rel="stylesheet">
@endpush
@php
    $opciones = $empleos->mapWithKeys(fn ($empleo) => [$empleo->id => $empleo->nombre.' — '.$empleo->empresa->nombre]);
    $cierre = ($solicitud->fecha_cierre ?? now())->format('d-m-Y');
@endphp
<div>
    <form id="formulario-solicitud" method="POST" novalidate
        action="{{ isset($solicitud) ? route('solicitudes.update', $solicitud) : route('solicitudes.store') }}">
        @csrf
        @isset($solicitud)
            @method('PUT')
        @endisset
        @if ($errors->any())
            <div class="alerta" role="alert"><x-icono nombre="CircleAlert" /> Revisa los campos marcados antes de guardar.</div>
        @endif
        <section class="panel">
            <header class="encabezado-panel">
                <h2>Información general</h2>
                <p>Describe el trabajo solicitado y a qué empleo corresponde.</p>
            </header>
            <div class="campos">
                <x-campo nombre="titulo" etiqueta="Título" :valor="$solicitud->titulo ?? ''" maxlength="255"
                    placeholder="Ej. Reparación de equipo de climatización" required ancho />
                <x-campo tipo="textarea" nombre="descripcion" etiqueta="Descripción" :valor="$solicitud->descripcion ?? ''"
                    placeholder="Detalla el problema, la ubicación y cualquier información relevante para el equipo." ancho />
                <x-campo tipo="date" nombre="fecha_solicitud" etiqueta="Fecha de solicitud"
                    :valor="($solicitud->fecha_solicitud ?? now())->toDateString()" required />
                <x-campo nombre="solicitante" etiqueta="Solicitante" :valor="$solicitud->solicitante ?? ''"
                    placeholder="Nombre de quien solicita" maxlength="255" required />
                <x-campo tipo="select" nombre="empleo_id" etiqueta="Empleo asociado" :valor="$solicitud->empleo_id ?? ''"
                    :opciones="['' => 'Selecciona un empleo'] + $opciones->all()"
                    ayuda="El empleo determina la empresa y el rubro de la solicitud." required ancho />
            </div>
        </section>
        <section class="panel">
            <header class="encabezado-panel">
                <h2>Clasificación y seguimiento</h2>
                <p>Define la prioridad, el estado actual y la persona responsable.</p>
            </header>
            <div class="campos">
                <x-campo tipo="select" nombre="prioridad" etiqueta="Prioridad" :valor="$solicitud->prioridad ?? 'media'"
                    :opciones="Solicitud::PRIORIDADES" required />
                <x-campo tipo="select" nombre="estado" etiqueta="Estado" :valor="$solicitud->estado ?? 'pendiente'"
                    :opciones="Solicitud::ESTADOS" required />
                <x-campo tipo="select" nombre="asignado_a" etiqueta="Asignado a" :valor="$solicitud->asignado_a ?? ''"
                    :opciones="['' => 'Sin asignar'] + $usuarios->pluck('nombre', 'id')->all()" />
                <div class="campo">
                    <label for="fecha_cierre">Fecha de cierre</label>
                    <div class="con-icono">
                        <input id="fecha_cierre" readonly placeholder="Sin cerrar" data-fecha="{{ $cierre }}"
                            value="{{ isset($solicitud->fecha_cierre) ? $cierre : '' }}" aria-describedby="nota-cierre">
                        <x-icono nombre="Lock" />
                    </div>
                    <small id="nota-cierre">Se registra automáticamente al marcar la solicitud como terminada.</small>
                </div>
            </div>
        </section>
    </form>
    <footer class="pie-solicitud">
        @isset($solicitud)
            <x-eliminar recurso="solicitudes" :registro="$solicitud" texto="Eliminar solicitud" />
        @endisset
        <div class="botonera">
            <a href="{{ route('solicitudes.index') }}" class="boton secundario">Cancelar</a>
            <button form="formulario-solicitud" class="boton">{{ isset($solicitud) ? 'Guardar cambios' : 'Guardar solicitud' }}</button>
        </div>
    </footer>
</div>
