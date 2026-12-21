@extends('layouts.app')
@section('titulo', 'Editar empresa')

@section('contenido')
<x-formulario-catalogo titulo="Editar empresa" recurso="empresas" :registro="$empresa">
    @include('empresas._form')
</x-formulario-catalogo>
@endsection
