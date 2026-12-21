@props(['recurso', 'icono'])
<a href="{{ route($recurso.'.index') }}" @if(request()->routeIs($recurso.'.*')) aria-current="page" @endif>
    <x-icono :nombre="$icono" /> {{ $slot }}
</a>
