@extends('layouts.app')
@section('titulo', 'Nuevo empleo')

@section('contenido')
<x-formulario-catalogo titulo="Nuevo empleo" recurso="empleos">
    @include('empleos._form')
</x-formulario-catalogo>
@endsection
