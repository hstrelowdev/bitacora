@use('App\Models\Solicitud')
@php($filtros = array_filter(request()->only('desde', 'hasta', 'responsable')))
<nav class="estados" aria-label="Filtrar por estado">
    <a href="{{ route('solicitudes.index', $filtros) }}" @if(!request('estado')) aria-current="page" @endif>
        Todas <span>{{ $conteos->sum() }}</span>
    </a>
    @foreach (Solicitud::ESTADOS as $valor => $etiqueta)
        <a href="{{ route('solicitudes.index', ['estado' => $valor] + $filtros) }}"
            @if(request('estado') === $valor) aria-current="page" @endif>
            {{ $valor === 'en_proceso' ? $etiqueta : $etiqueta.'s' }} <span>{{ $conteos[$valor] }}</span>
        </a>
    @endforeach
</nav>
