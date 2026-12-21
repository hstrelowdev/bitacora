<?php

namespace Tests\Feature;

use App\Models\Empleo;
use App\Models\Empresa;
use App\Models\Rubro;
use App\Models\Solicitud;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PermisosTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_puede_eliminar_un_rubro_sin_dependencias(): void
    {
        $admin = $this->usuario('admin');
        $rubro = Rubro::create(['nombre' => 'Rubro solo']);

        $this->actingAs($admin)
            ->delete(route('rubros.destroy', $rubro))
            ->assertRedirect(route('rubros.index'));

        $this->assertDatabaseMissing('rubros', ['id' => $rubro->id]);
    }

    public function test_admin_puede_eliminar_una_empresa_sin_empleos(): void
    {
        $admin = $this->usuario('admin');
        $rubro = Rubro::create(['nombre' => 'Rubro empresa']);
        $empresa = Empresa::create(['rubro_id' => $rubro->id, 'nombre' => 'Empresa sola']);

        $this->actingAs($admin)
            ->delete(route('empresas.destroy', $empresa))
            ->assertRedirect(route('empresas.index'));

        $this->assertDatabaseMissing('empresas', ['id' => $empresa->id]);
    }

    public function test_admin_puede_eliminar_un_empleo_sin_solicitudes(): void
    {
        $admin = $this->usuario('admin');
        $empleo = $this->empleo('Empleo solo');

        $this->actingAs($admin)
            ->delete(route('empleos.destroy', $empleo))
            ->assertRedirect(route('empleos.index'));

        $this->assertDatabaseMissing('empleos', ['id' => $empleo->id]);
    }

    public function test_admin_puede_eliminar_una_solicitud(): void
    {
        $admin = $this->usuario('admin');
        $solicitud = $this->solicitud($admin, $this->empleo('Empleo solicitud'));

        $this->actingAs($admin)
            ->delete(route('solicitudes.destroy', $solicitud))
            ->assertRedirect(route('solicitudes.index'));

        $this->assertDatabaseMissing('solicitudes', ['id' => $solicitud->id]);
    }

    public function test_gestor_no_puede_eliminar_catalogos_ni_solicitudes(): void
    {
        $gestor = $this->usuario('gestor');
        $rubro = Rubro::create(['nombre' => 'Rubro gestor']);
        $empresa = Empresa::create(['rubro_id' => $rubro->id, 'nombre' => 'Empresa gestor']);
        $empleo = Empleo::create([
            'empresa_id' => $empresa->id,
            'rubro_id' => $rubro->id,
            'nombre' => 'Empleo gestor',
        ]);
        $solicitud = $this->solicitud($gestor, $empleo);

        $this->actingAs($gestor)->delete(route('rubros.destroy', $rubro))->assertForbidden();
        $this->actingAs($gestor)->delete(route('empresas.destroy', $empresa))->assertForbidden();
        $this->actingAs($gestor)->delete(route('empleos.destroy', $empleo))->assertForbidden();
        $this->actingAs($gestor)->delete(route('solicitudes.destroy', $solicitud))->assertForbidden();

        $this->assertDatabaseHas('rubros', ['id' => $rubro->id]);
        $this->assertDatabaseHas('empresas', ['id' => $empresa->id]);
        $this->assertDatabaseHas('empleos', ['id' => $empleo->id]);
        $this->assertDatabaseHas('solicitudes', ['id' => $solicitud->id]);
    }

    public function test_gestor_puede_crear_y_editar(): void
    {
        $gestor = $this->usuario('gestor');

        $this->actingAs($gestor)
            ->post(route('rubros.store'), ['nombre' => 'Rubro nuevo', 'activo' => '1'])
            ->assertRedirect(route('rubros.index'));

        $this->assertDatabaseHas('rubros', ['nombre' => 'Rubro nuevo']);

        $rubro = Rubro::where('nombre', 'Rubro nuevo')->firstOrFail();

        $this->actingAs($gestor)
            ->put(route('rubros.update', $rubro), ['nombre' => 'Rubro editado'])
            ->assertRedirect(route('rubros.index'));

        $this->assertDatabaseHas('rubros', ['id' => $rubro->id, 'nombre' => 'Rubro editado']);

        $empleo = $this->empleo('Empleo gestor');

        $this->actingAs($gestor)
            ->post(route('solicitudes.store'), [
                'empleo_id' => $empleo->id,
                'titulo' => 'Solicitud del gestor',
                'solicitante' => 'Cliente',
                'prioridad' => 'media',
                'estado' => 'pendiente',
                'fecha_solicitud' => '2026-11-10',
            ])
            ->assertRedirect(route('solicitudes.index'));

        $this->assertDatabaseHas('solicitudes', ['titulo' => 'Solicitud del gestor']);
    }

    public function test_gestor_no_ve_los_botones_de_eliminar_y_admin_si(): void
    {
        $gestor = $this->usuario('gestor');
        $admin = $this->usuario('admin');
        Rubro::create(['nombre' => 'Rubro visible']);

        $this->actingAs($gestor)
            ->get(route('rubros.index'))
            ->assertOk()
            ->assertDontSee('Eliminar');

        $this->actingAs($admin)
            ->get(route('rubros.index'))
            ->assertOk()
            ->assertSee('Eliminar');
    }

    private function usuario(string $rol): User
    {
        return User::create([
            'nombre' => ucfirst($rol),
            'email' => "{$rol}@bitacora.test",
            'password' => 'password',
            'rol' => $rol,
        ]);
    }

    private function empleo(string $nombre): Empleo
    {
        $rubro = Rubro::create(['nombre' => "Rubro {$nombre}"]);
        $empresa = Empresa::create(['rubro_id' => $rubro->id, 'nombre' => "Empresa {$nombre}"]);

        return Empleo::create([
            'empresa_id' => $empresa->id,
            'rubro_id' => $rubro->id,
            'nombre' => $nombre,
        ]);
    }

    private function solicitud(User $usuario, Empleo $empleo): Solicitud
    {
        return Solicitud::create([
            'empleo_id' => $empleo->id,
            'titulo' => 'Solicitud',
            'solicitante' => 'Cliente',
            'prioridad' => 'media',
            'estado' => 'pendiente',
            'fecha_solicitud' => '2026-11-10',
            'creado_por' => $usuario->id,
        ]);
    }
}
