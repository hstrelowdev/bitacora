@extends('layouts.app')
@section('titulo', 'Nueva solicitud')

@section('contenido')
<div class="nueva-solicitud">
    <x-cabecera titulo="Nueva solicitud" descripcion="Registra una solicitud de trabajo para asignarla y hacer su seguimiento." />
    @include('solicitudes._form')
</div>
@endsection
