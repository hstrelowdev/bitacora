@extends('layouts.app')
@section('titulo', 'Editar rubro')

@section('contenido')
<x-formulario-catalogo titulo="Editar rubro" recurso="rubros" :registro="$rubro">
    @include('rubros._form')
</x-formulario-catalogo>
@endsection
