<?php

namespace Tests\Feature;

use App\Models\Empleo;
use App\Models\Empresa;
use App\Models\Rubro;
use App\Models\Solicitud;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SolicitudAccesoTest extends TestCase
{
    use RefreshDatabase;

    public function test_las_rutas_de_solicitudes_redirigen_al_login_sin_sesion(): void
    {
        $datos = $this->datos();

        $this->get(route('solicitudes.index'))->assertRedirect(route('login'));
        $this->get(route('solicitudes.create'))->assertRedirect(route('login'));
        $this->post(route('solicitudes.store'), [])->assertRedirect(route('login'));
        $this->get(route('solicitudes.edit', $datos['solicitud']))->assertRedirect(route('login'));
        $this->put(route('solicitudes.update', $datos['solicitud']), [])->assertRedirect(route('login'));
        $this->delete(route('solicitudes.destroy', $datos['solicitud']))->assertRedirect(route('login'));
    }

    public function test_un_usuario_autenticado_puede_ver_el_listado_y_los_formularios(): void
    {
        $datos = $this->datos();

        $this->actingAs($datos['usuario'])->get(route('solicitudes.index'))->assertOk();
        $this->actingAs($datos['usuario'])->get(route('solicitudes.create'))->assertOk();
        $this->actingAs($datos['usuario'])->get(route('solicitudes.edit', $datos['solicitud']))->assertOk();
    }

    public function test_un_usuario_autenticado_puede_crear_actualizar_y_eliminar(): void
    {
        $datos = $this->datos();

        $this->actingAs($datos['usuario'])
            ->post(route('solicitudes.store'), [
                'empleo_id' => $datos['empleo']->id,
                'titulo' => 'Nueva solicitud',
                'solicitante' => 'Cliente',
                'prioridad' => 'alta',
                'estado' => 'pendiente',
                'fecha_solicitud' => '2026-11-10',
            ])
            ->assertRedirect(route('solicitudes.index'));

        $this->assertDatabaseHas('solicitudes', ['titulo' => 'Nueva solicitud']);

        $this->actingAs($datos['usuario'])
            ->put(route('solicitudes.update', $datos['solicitud']), [
                'empleo_id' => $datos['empleo']->id,
                'titulo' => 'Solicitud actualizada',
                'solicitante' => 'Cliente',
                'prioridad' => 'media',
                'estado' => 'pendiente',
                'fecha_solicitud' => '2026-11-10',
            ])
            ->assertRedirect(route('solicitudes.index'));

        $this->assertDatabaseHas('solicitudes', [
            'id' => $datos['solicitud']->id,
            'titulo' => 'Solicitud actualizada',
        ]);

        $this->actingAs($datos['usuario'])
            ->delete(route('solicitudes.destroy', $datos['solicitud']))
            ->assertRedirect(route('solicitudes.index'));

        $this->assertDatabaseMissing('solicitudes', ['id' => $datos['solicitud']->id]);
    }

    private function datos(): array
    {
        $usuario = User::create([
            'nombre' => 'Admin',
            'email' => 'admin@bitacora.test',
            'password' => 'admin1234',
            'rol' => 'admin',
        ]);

        $rubro = Rubro::create(['nombre' => 'Salud', 'activo' => true]);
        $empresa = Empresa::create(['rubro_id' => $rubro->id, 'nombre' => 'Empresa']);
        $empleo = Empleo::create([
            'empresa_id' => $empresa->id,
            'rubro_id' => $rubro->id,
            'nombre' => 'Empleo',
        ]);

        $solicitud = Solicitud::create([
            'empleo_id' => $empleo->id,
            'titulo' => 'Solicitud',
            'solicitante' => 'Cliente',
            'prioridad' => 'media',
            'estado' => 'pendiente',
            'fecha_solicitud' => '2026-11-10',
            'creado_por' => $usuario->id,
        ]);

        return compact('usuario', 'empleo', 'solicitud');
    }
}
