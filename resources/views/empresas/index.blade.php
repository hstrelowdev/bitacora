@extends('layouts.app')
@section('titulo', 'Empresas')

@section('contenido')
<x-catalogo recurso="empresas" icono="Building2" nuevo="Nueva empresa" :registros="$empresas"
    descripcion="Empresas clientes y su rubro asociado." :columnas="['Nombre', 'Rubro', 'Descripción']">
    @foreach ($empresas as $empresa)
        <tr>
            <td><strong>{{ $empresa->nombre }}</strong></td>
            <td><span class="etiqueta">{{ $empresa->rubro->nombre }}</span></td>
            <td class="tenue">{{ Str::limit($empresa->descripcion, 60) ?: '—' }}</td>
            <td><x-acciones recurso="empresas" :registro="$empresa" /></td>
        </tr>
    @endforeach
</x-catalogo>
@endsection
