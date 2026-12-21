@props(['nombre'])
@php
    $iniciales = collect(explode(' ', trim($nombre)))->filter()->take(2)
        ->map(fn ($parte) => mb_strtoupper(mb_substr($parte, 0, 1)))->implode('');
@endphp
<span class="avatar tono-{{ crc32($nombre) % 5 }}" aria-hidden="true">{{ $iniciales }}</span>
