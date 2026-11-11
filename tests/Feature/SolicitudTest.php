<?php

namespace Tests\Feature;

use App\Models\Empleo;
use App\Models\Empresa;
use App\Models\Rubro;
use App\Models\Solicitud;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class SolicitudTest extends TestCase
{
    use RefreshDatabase;

    public function test_crea_una_solicitud(): void
    {
        $admin = $this->admin();
        $empleo = $this->empleo();

        $this->actingAs($admin)
            ->post(route('solicitudes.store'), $this->payload($empleo))
            ->assertRedirect(route('solicitudes.index'));

        $this->assertDatabaseHas('solicitudes', [
            'titulo' => 'Solicitud de prueba',
            'creado_por' => $admin->id,
            'fecha_cierre' => null,
        ]);
    }

    public function test_edita_una_solicitud(): void
    {
        $admin = $this->admin();
        $empleo = $this->empleo();
        $solicitud = $this->solicitud($admin, $empleo);

        $this->actingAs($admin)
            ->put(route('solicitudes.update', $solicitud), $this->payload($empleo, ['titulo' => 'Actualizada']))
            ->assertRedirect(route('solicitudes.index'));

        $this->assertDatabaseHas('solicitudes', [
            'id' => $solicitud->id,
            'titulo' => 'Actualizada',
        ]);
    }

    public function test_lista_las_solicitudes(): void
    {
        $admin = $this->admin();
        $solicitud = $this->solicitud($admin, $this->empleo(), ['titulo' => 'Visible en el listado']);

        $this->actingAs($admin)
            ->get(route('solicitudes.index'))
            ->assertOk()
            ->assertSee('Visible en el listado');
    }

    public function test_elimina_una_solicitud(): void
    {
        $admin = $this->admin();
        $solicitud = $this->solicitud($admin, $this->empleo());

        $this->actingAs($admin)
            ->delete(route('solicitudes.destroy', $solicitud))
            ->assertRedirect(route('solicitudes.index'));

        $this->assertDatabaseMissing('solicitudes', ['id' => $solicitud->id]);
    }

    public function test_valida_los_campos_obligatorios(): void
    {
        $this->actingAs($this->admin())
            ->post(route('solicitudes.store'), [])
            ->assertSessionHasErrors([
                'empleo_id',
                'titulo',
                'solicitante',
                'prioridad',
                'estado',
                'fecha_solicitud',
            ]);
    }

    public function test_fecha_cierre_se_establece_al_pasar_a_terminada(): void
    {
        Carbon::setTestNow('2026-11-10 12:00:00');

        $admin = $this->admin();
        $empleo = $this->empleo();
        $solicitud = $this->solicitud($admin, $empleo, ['estado' => 'pendiente']);

        $this->actingAs($admin)
            ->put(route('solicitudes.update', $solicitud), $this->payload($empleo, ['estado' => 'terminada']));

        $this->assertSame('2026-11-10', $solicitud->fresh()->fecha_cierre->toDateString());
    }

    public function test_fecha_cierre_se_limpia_al_reabrir(): void
    {
        $admin = $this->admin();
        $empleo = $this->empleo();
        $solicitud = $this->solicitud($admin, $empleo, [
            'estado' => 'terminada',
            'fecha_cierre' => '2026-11-05',
        ]);

        $this->actingAs($admin)
            ->put(route('solicitudes.update', $solicitud), $this->payload($empleo, ['estado' => 'en_proceso']));

        $this->assertNull($solicitud->fresh()->fecha_cierre);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function admin(): User
    {
        return User::create([
            'nombre' => 'Admin',
            'email' => 'admin@bitacora.test',
            'password' => 'secreto123',
            'rol' => 'admin',
        ]);
    }

    private function empleo(): Empleo
    {
        $rubro = Rubro::create(['nombre' => 'Salud']);
        $empresa = Empresa::create(['rubro_id' => $rubro->id, 'nombre' => 'Clínica']);

        return Empleo::create([
            'empresa_id' => $empresa->id,
            'rubro_id' => $rubro->id,
            'nombre' => 'Médico',
        ]);
    }

    private function solicitud(User $creador, Empleo $empleo, array $datos = []): Solicitud
    {
        return Solicitud::create(array_merge([
            'empleo_id' => $empleo->id,
            'titulo' => 'Solicitud de prueba',
            'descripcion' => 'Descripción',
            'solicitante' => 'Cliente',
            'prioridad' => 'media',
            'estado' => 'pendiente',
            'fecha_solicitud' => '2026-11-01',
            'creado_por' => $creador->id,
            'asignado_a' => null,
        ], $datos));
    }

    private function payload(Empleo $empleo, array $datos = []): array
    {
        return array_merge([
            'empleo_id' => $empleo->id,
            'titulo' => 'Solicitud de prueba',
            'descripcion' => 'Descripción',
            'solicitante' => 'Cliente',
            'prioridad' => 'media',
            'estado' => 'pendiente',
            'fecha_solicitud' => '2026-11-01',
            'asignado_a' => null,
        ], $datos);
    }
}
