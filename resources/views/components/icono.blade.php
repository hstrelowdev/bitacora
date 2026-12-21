@props(['nombre'])
<svg {{ $attributes->class('icono') }} aria-hidden="true" width="16" height="16" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <use href="{{ asset('icons/lucide.svg') }}#{{ $nombre }}"></use>
</svg>
