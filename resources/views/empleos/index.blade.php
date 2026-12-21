@extends('layouts.app')
@section('titulo', 'Empleos')

@section('contenido')
<x-catalogo recurso="empleos" icono="Briefcase" nuevo="Nuevo empleo" :registros="$empleos"
    descripcion="Faenas, obras o sedes donde se ejecutan los trabajos solicitados." :columnas="['Empleo', 'Empresa', 'Rubro', 'Creado']">
    @foreach ($empleos as $empleo)
        <tr>
            <td><strong>{{ $empleo->nombre }}</strong></td>
            <td>{{ $empleo->empresa->nombre }}</td>
            <td><span class="etiqueta">{{ $empleo->rubro->nombre }}</span></td>
            <td class="tenue">{{ $empleo->created_at->format('d-m-Y') }}</td>
            <td><x-acciones recurso="empleos" :registro="$empleo" /></td>
        </tr>
    @endforeach
</x-catalogo>
@endsection
