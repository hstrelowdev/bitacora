@if ($paginator->total())
    <nav class="paginacion" aria-label="Paginación">
        @php($recurso = Str::before(request()->route()->getName(), '.'))
        <p>
            @if ($paginator->total() === 1)
                <strong>1</strong> {{ $recurso === 'solicitudes' ? 'solicitud' : Str::singular($recurso) }}
            @else
                Mostrando <strong>{{ $paginator->firstItem() ?? 0 }}</strong> a <strong>{{ $paginator->lastItem() ?? 0 }}</strong>
                de <strong>{{ $paginator->total() }}</strong> {{ $recurso }}
            @endif
        </p>
        <div>
            <a @if($paginator->onFirstPage()) aria-disabled="true" @else href="{{ $paginator->previousPageUrl() }}" rel="prev" @endif
                aria-label="Página anterior"><x-icono nombre="ChevronLeft" /></a>
            @foreach ($elements as $elemento)
                @if (is_string($elemento))
                    <span>…</span>
                @else
                    @foreach ($elemento as $pagina => $url)
                        <a href="{{ $url }}" aria-label="Página {{ $pagina }}"
                            @if($pagina === $paginator->currentPage()) aria-current="page" @endif>{{ $pagina }}</a>
                    @endforeach
                @endif
            @endforeach
            <a @if($paginator->hasMorePages()) href="{{ $paginator->nextPageUrl() }}" rel="next" @else aria-disabled="true" @endif
                aria-label="Página siguiente"><x-icono nombre="ChevronRight" /></a>
        </div>
    </nav>
@endif
