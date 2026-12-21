@extends('layouts.app')
@section('titulo', 'Rubros')

@section('contenido')
<x-catalogo recurso="rubros" icono="Tags" nuevo="Nuevo rubro" :registros="$rubros"
    descripcion="Categorías que agrupan a las empresas según su actividad." :columnas="['Nombre', 'Estado']">
    @foreach ($rubros as $rubro)
        <tr>
            <td><strong>{{ $rubro->nombre }}</strong></td>
            <td><span class="etiqueta {{ $rubro->activo ? 'activo' : '' }}">{{ $rubro->activo ? 'Activo' : 'Inactivo' }}</span></td>
            <td><x-acciones recurso="rubros" :registro="$rubro" /></td>
        </tr>
    @endforeach
</x-catalogo>
@endsection
