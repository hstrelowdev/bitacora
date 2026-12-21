@props(['estado'])
<span class="etiqueta estado {{ $estado }}">{{ \App\Models\Solicitud::ESTADOS[$estado] ?? $estado }}</span>
