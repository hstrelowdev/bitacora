<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Iniciar sesión · Bitácora</title>
    <link href="{{ asset('css/app.css') }}" rel="stylesheet">
    <link href="{{ asset('css/login.css') }}" rel="stylesheet">
    <script src="{{ asset('js/login.js') }}" defer></script>
</head>
<body>
    <main class="acceso">
        <span class="logo"><x-icono nombre="NotebookTabs" /></span>
        <h1>Inicia sesión en Bitácora</h1>
        <p>Gestión y seguimiento de solicitudes de trabajo</p>
        <form class="panel" method="POST" action="{{ route('login') }}" novalidate>
            @csrf
            @if ($errors->any())
                <div class="alerta" role="alert"><x-icono nombre="CircleAlert" /> {{ $errors->first() }}</div>
            @endif
            <div class="campo">
                <label for="email">Correo electrónico</label>
                <input id="email" type="email" name="email" value="{{ old('email') }}" placeholder="nombre@empresa.cl"
                    autocomplete="email" required autofocus>
            </div>
            <div class="campo">
                <label for="password">Contraseña</label>
                <div class="con-icono">
                    <input id="password" type="password" name="password" autocomplete="current-password" required>
                    <button type="button" class="boton-icono" aria-label="Mostrar contraseña" hidden>
                        <x-icono nombre="Eye" /><x-icono nombre="EyeOff" />
                    </button>
                </div>
            </div>
            <label class="casilla">
                <input type="checkbox" name="recordar" value="1" @checked(old('recordar'))> Mantener sesión iniciada
            </label>
            <button class="boton">Iniciar sesión</button>
        </form>
    </main>
</body>
</html>
