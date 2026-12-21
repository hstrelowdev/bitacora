@extends('layouts.app')
@section('titulo', 'Nuevo rubro')

@section('contenido')
<x-formulario-catalogo titulo="Nuevo rubro" recurso="rubros">
    @include('rubros._form')
</x-formulario-catalogo>
@endsection
