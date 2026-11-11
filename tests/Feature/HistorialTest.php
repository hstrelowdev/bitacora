<?php

namespace Tests\Feature;

use App\Models\Empleo;
use App\Models\Empresa;
use App\Models\Historial;
use App\Models\Rubro;
use App\Models\Solicitud;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HistorialTest extends TestCase
{
    use RefreshDatabase;

    public function test_crear_registra_una_fila_creada(): void
    {
        $admin = $this->admin();
        $empleo = $this->empleo();

        $this->actingAs($admin)->post(route('solicitudes.store'), $this->payload($empleo));

        $historial = Historial::all();

        $this->assertCount(1, $historial);
        $this->assertSame('creada', $historial->first()->campo);
        $this->assertSame($admin->id, $historial->first()->usuario_id);
    }

    public function test_editar_registra_una_fila_por_campo_modificado(): void
    {
        $admin = $this->admin();
        $empleo = $this->empleo();
        $solicitud = $this->solicitud($admin, $empleo);

        $this->actingAs($admin)->put(route('solicitudes.update', $solicitud), $this->payload($empleo, [
            'titulo' => 'Título nuevo',
            'estado' => 'en_proceso',
        ]));

        $cambios = Historial::where('campo', '!=', 'creada')->get();

        $this->assertCount(2, $cambios);
        $this->assertEqualsCanonicalizing(['titulo', 'estado'], $cambios->pluck('campo')->all());

        $titulo = $cambios->firstWhere('campo', 'titulo');
        $this->assertSame('Solicitud de prueba', $titulo->valor_anterior);
        $this->assertSame('Título nuevo', $titulo->valor_nuevo);
    }

    public function test_ignora_created_at_updated_at_y_fecha_cierre(): void
    {
        $admin = $this->admin();
        $empleo = $this->empleo();
        $solicitud = $this->solicitud($admin, $empleo, ['estado' => 'pendiente']);

        $this->actingAs($admin)->put(route('solicitudes.update', $solicitud), $this->payload($empleo, [
            'estado' => 'terminada',
        ]));

        $this->assertDatabaseMissing('historial', ['campo' => 'fecha_cierre']);
        $this->assertDatabaseMissing('historial', ['campo' => 'created_at']);
        $this->assertDatabaseMissing('historial', ['campo' => 'updated_at']);
        $this->assertCount(2, Historial::all());
    }

    public function test_borrar_la_solicitud_borra_su_historial(): void
    {
        $admin = $this->admin();
        $solicitud = $this->solicitud($admin, $this->empleo());

        $this->actingAs($admin)->delete(route('solicitudes.destroy', $solicitud));

        $this->assertDatabaseMissing('historial', ['solicitud_id' => $solicitud->id]);
        $this->assertSame(0, Historial::count());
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
