@props(['item'])
@php
    $autor = $item->usuario->nombre ?? 'Sistema';
    $icono = match ($item->campo) {
        'creada' => 'Plus',
        'estado' => 'CircleDot',
        'prioridad' => 'Flag',
        'asignado_a' => 'UserRound',
        default => 'Pencil',
    };
@endphp
<li>
    <div class="autor"><x-avatar :nombre="$autor" /><x-icono :nombre="$icono" /></div>
    <div>
        <p><strong>{{ $autor }}</strong>
            @if ($item->campo === 'creada')
                creó la solicitud
            @elseif ($item->campo === 'asignado_a')
                cambió el responsable
            @else
                cambió {{ in_array($item->campo, ['descripcion', 'prioridad', 'fecha_solicitud']) ? 'la' : 'el' }} {{ $item->etiquetaCampo() }}
            @endif
        </p>
        @if ($item->campo !== 'creada')
            <div class="cambio">
                @foreach ([$item->valor_anterior, $item->valor_nuevo] as $valor)
                    @if (!$loop->first)
                        <x-icono nombre="ArrowRight" /><span class="solo-lectura">a</span>
                    @endif
                    @if ($item->campo === 'estado' && $valor)
                        <x-estado-badge :estado="$valor" />
                    @elseif ($item->campo === 'prioridad' && $valor)
                        <x-prioridad-badge :prioridad="$valor" />
                    @else
                        <span class="valor">{{ $item->campo === 'asignado_a' && !$valor ? 'Sin asignar' : $item->valorLegible($valor) }}</span>
                    @endif
                @endforeach
            </div>
        @endif
        <time datetime="{{ $item->created_at->toIso8601String() }}">{{ $item->created_at->format('d-m-Y') }} a las {{ $item->created_at->format('H:i') }}</time>
    </div>
</li>
