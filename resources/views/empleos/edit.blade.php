@extends('layouts.app')
@section('titulo', 'Editar empleo')

@section('contenido')
<x-formulario-catalogo titulo="Editar empleo" recurso="empleos" :registro="$empleo">
    @include('empleos._form')
</x-formulario-catalogo>
@endsection
