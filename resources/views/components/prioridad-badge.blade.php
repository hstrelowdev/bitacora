@props(['prioridad'])
<span class="prioridad {{ $prioridad }}">
    <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
        <rect x="1" y="9" width="3" height="4" rx="1" />
        <rect x="5.5" y="5.5" width="3" height="7.5" rx="1" />
        <rect x="10" y="2" width="3" height="11" rx="1" />
    </svg>
    {{ \App\Models\Solicitud::PRIORIDADES[$prioridad] ?? $prioridad }}
</span>
