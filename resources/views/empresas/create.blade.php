@extends('layouts.app')
@section('titulo', 'Nueva empresa')

@section('contenido')
<x-formulario-catalogo titulo="Nueva empresa" recurso="empresas">
    @include('empresas._form')
</x-formulario-catalogo>
@endsection
