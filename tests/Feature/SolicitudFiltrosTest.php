<?php

namespace Tests\Feature;

use App\Models\Empleo;
use App\Models\Empresa;
use App\Models\Rubro;
use App\Models\Solicitud;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SolicitudFiltrosTest extends TestCase
{
    use RefreshDatabase;

    public function test_sin_filtros_muestra_todas_las_solicitudes(): void
    {
        $datos = $this->escenario();

        $this->actingAs($datos['admin'])
            ->get(route('solicitudes.index'))
            ->assertOk()
            ->assertSee('Pendiente A')
            ->assertSee('Pendiente B')
            ->assertSee('En proceso A')
            ->assertSee('Terminada sin asignar')
            ->assertSee('Terminada B');
    }

    public function test_filtra_por_estado(): void
    {
        $datos = $this->escenario();

        $this->actingAs($datos['admin'])
            ->get(route('solicitudes.index', ['estado' => 'pendiente']))
            ->assertOk()
            ->assertSee('Pendiente A')
            ->assertSee('Pendiente B')
            ->assertDontSee('En proceso A')
            ->assertDontSee('Terminada sin asignar')
            ->assertDontSee('Terminada B');
    }

    public function test_filtra_por_rango_de_fechas(): void
    {
        $datos = $this->escenario();

        $this->actingAs($datos['admin'])
            ->get(route('solicitudes.index', ['desde' => '2026-11-05', 'hasta' => '2026-11-15']))
            ->assertOk()
            ->assertSee('Pendiente B')
            ->assertSee('En proceso A')
            ->assertSee('Terminada sin asignar')
            ->assertDontSee('Pendiente A')
            ->assertDontSee('Terminada B');
    }

    public function test_filtra_por_responsable(): void
    {
        $datos = $this->escenario();

        $this->actingAs($datos['admin'])
            ->get(route('solicitudes.index', ['responsable' => $datos['admin']->id]))
            ->assertOk()
            ->assertSee('Pendiente A')
            ->assertSee('En proceso A')
            ->assertDontSee('Pendiente B')
            ->assertDontSee('Terminada sin asignar')
            ->assertDontSee('Terminada B');
    }

    public function test_filtra_por_sin_asignar(): void
    {
        $datos = $this->escenario();

        $this->actingAs($datos['admin'])
            ->get(route('solicitudes.index', ['responsable' => 'sin_asignar']))
            ->assertOk()
            ->assertSee('Terminada sin asignar')
            ->assertDontSee('Pendiente A')
            ->assertDontSee('Pendiente B')
            ->assertDontSee('En proceso A')
            ->assertDontSee('Terminada B');
    }

    public function test_combina_filtros(): void
    {
        $datos = $this->escenario();

        $this->actingAs($datos['admin'])
            ->get(route('solicitudes.index', [
                'estado' => 'pendiente',
                'responsable' => $datos['admin']->id,
            ]))
            ->assertOk()
            ->assertSee('Pendiente A')
            ->assertDontSee('Pendiente B')
            ->assertDontSee('En proceso A')
            ->assertDontSee('Terminada sin asignar')
            ->assertDontSee('Terminada B');
    }

    public function test_los_conteos_respetan_fecha_y_responsable_pero_no_estado(): void
    {
        $datos = $this->escenario();

        $respuesta = $this->actingAs($datos['admin'])
            ->get(route('solicitudes.index', [
                'desde' => '2026-11-01',
                'hasta' => '2026-11-30',
                'responsable' => $datos['admin']->id,
                'estado' => 'pendiente',
            ]))
            ->assertOk()
            ->assertSee('Pendiente A')
            ->assertDontSee('En proceso A');

        $conteos = $respuesta->viewData('conteos');

        $this->assertSame(1, $conteos['pendiente']);
        $this->assertSame(1, $conteos['en_proceso']);
        $this->assertSame(0, $conteos['terminada']);
    }

    public function test_la_paginacion_conserva_los_filtros(): void
    {
        $admin = $this->usuario('admin', 'admin@bitacora.test');
        $empleo = $this->empleo();

        foreach (range(1, 11) as $numero) {
            $this->solicitud($admin, $empleo, [
                'titulo' => "Pendiente {$numero}",
                'estado' => 'pendiente',
            ]);
        }

        $this->actingAs($admin)
            ->get(route('solicitudes.index', ['estado' => 'pendiente']))
            ->assertOk()
            ->assertSee('?estado=pendiente', false)
            ->assertSee('page=2', false);
    }

    private function escenario(): array
    {
        $admin = $this->usuario('admin', 'admin@bitacora.test');
        $otro = $this->usuario('gestor', 'gestor@bitacora.test');
        $empleo = $this->empleo();

        $this->solicitud($admin, $empleo, [
            'titulo' => 'Pendiente A',
            'estado' => 'pendiente',
            'fecha_solicitud' => '2026-11-01',
            'asignado_a' => $admin->id,
        ]);

        $this->solicitud($admin, $empleo, [
            'titulo' => 'Pendiente B',
            'estado' => 'pendiente',
            'fecha_solicitud' => '2026-11-05',
            'asignado_a' => $otro->id,
        ]);

        $this->solicitud($admin, $empleo, [
            'titulo' => 'En proceso A',
            'estado' => 'en_proceso',
            'fecha_solicitud' => '2026-11-10',
            'asignado_a' => $admin->id,
        ]);

        $this->solicitud($admin, $empleo, [
            'titulo' => 'Terminada sin asignar',
            'estado' => 'terminada',
            'fecha_solicitud' => '2026-11-15',
            'asignado_a' => null,
        ]);

        $this->solicitud($admin, $empleo, [
            'titulo' => 'Terminada B',
            'estado' => 'terminada',
            'fecha_solicitud' => '2026-12-01',
            'asignado_a' => $otro->id,
        ]);

        return compact('admin', 'otro', 'empleo');
    }

    private function usuario(string $rol, string $email): User
    {
        return User::create([
            'nombre' => ucfirst($rol),
            'email' => $email,
            'password' => 'password',
            'rol' => $rol,
        ]);
    }

    private function empleo(): Empleo
    {
        $rubro = Rubro::create(['nombre' => 'Rubro filtros']);
        $empresa = Empresa::create(['rubro_id' => $rubro->id, 'nombre' => 'Empresa filtros']);

        return Empleo::create([
            'empresa_id' => $empresa->id,
            'rubro_id' => $rubro->id,
            'nombre' => 'Empleo filtros',
        ]);
    }

    private function solicitud(User $creador, Empleo $empleo, array $datos): Solicitud
    {
        return Solicitud::create(array_merge([
            'empleo_id' => $empleo->id,
            'titulo' => 'Solicitud',
            'solicitante' => 'Cliente',
            'prioridad' => 'media',
            'estado' => 'pendiente',
            'fecha_solicitud' => '2026-11-01',
            'creado_por' => $creador->id,
        ], $datos));
    }
}
