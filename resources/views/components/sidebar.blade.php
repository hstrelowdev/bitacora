<aside class="barra-lateral" id="barra-lateral">
    <div class="marca">
        <a href="{{ route('solicitudes.index') }}" aria-label="Bitácora, ir a solicitudes">
            <span class="logo"><x-icono nombre="NotebookTabs" /></span>
            <span>Bitácora<small>Gestión de solicitudes</small></span>
        </a>
        <button type="button" class="solo-movil boton-icono" data-cerrar aria-label="Cerrar menú"><x-icono nombre="X" /></button>
    </div>
    <nav aria-label="Navegación principal">
        <x-sidebar-link recurso="solicitudes" icono="ClipboardList">Solicitudes</x-sidebar-link>
        <h2>Administración</h2>
        <x-sidebar-link recurso="rubros" icono="Tags">Rubros</x-sidebar-link>
        <x-sidebar-link recurso="empresas" icono="Building2">Empresas</x-sidebar-link>
        <x-sidebar-link recurso="empleos" icono="Briefcase">Empleos</x-sidebar-link>
    </nav>
    <div class="perfil">
        <x-avatar :nombre="auth()->user()->nombre" />
        <div>
            <span class="recorte">{{ auth()->user()->nombre }}</span>
            <small>{{ auth()->user()->esAdmin() ? 'Administrador' : 'Gestor' }}</small>
        </div>
        <form method="POST" action="{{ route('logout') }}">
            @csrf
            <button class="boton-icono" aria-label="Cerrar sesión" title="Cerrar sesión"><x-icono nombre="LogOut" /></button>
        </form>
    </div>
</aside>
