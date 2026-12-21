@props(['titulo', 'descripcion'])
<header class="cabecera">
    <div>
        <h1>{{ $titulo }}</h1>
        <p>{{ $descripcion }}</p>
    </div>
    {{ $slot }}
</header>
