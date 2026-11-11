<?php

namespace Tests\Feature;

use App\Models\Empleo;
use App\Models\Empresa;
use App\Models\Rubro;
use App\Models\Solicitud;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EmpleoTest extends TestCase
{
    use RefreshDatabase;

    public function test_crea_un_empleo(): void
    {
        $rubro = Rubro::create(['nombre' => 'Salud']);
        $empresa = Empresa::create(['rubro_id' => $rubro->id, 'nombre' => 'Clínica']);

        $this->actingAs($this->admin())
            ->post(route('empleos.store'), [
                'empresa_id' => $empresa->id,
                'rubro_id' => $rubro->id,
                'nombre' => 'Médico',
                'descripcion' => 'Jornada completa',
            ])
            ->assertRedirect(route('empleos.index'));

        $this->assertDatabaseHas('empleos', [
            'empresa_id' => $empresa->id,
            'nombre' => 'Médico',
        ]);
    }

    public function test_edita_un_empleo(): void
    {
        $rubro = Rubro::create(['nombre' => 'Salud']);
        $empresa = Empresa::create(['rubro_id' => $rubro->id, 'nombre' => 'Clínica']);
        $empleo = Empleo::create([
            'empresa_id' => $empresa->id,
            'rubro_id' => $rubro->id,
            'nombre' => 'Médico',
        ]);

        $this->actingAs($this->admin())
            ->put(route('empleos.update', $empleo), [
                'empresa_id' => $empresa->id,
                'rubro_id' => $rubro->id,
                'nombre' => 'Enfermero',
            ])
            ->assertRedirect(route('empleos.index'));

        $this->assertDatabaseHas('empleos', ['id' => $empleo->id, 'nombre' => 'Enfermero']);
    }

    public function test_valida_la_empresa_y_el_rubro(): void
    {
        $this->actingAs($this->admin())
            ->post(route('empleos.store'), ['nombre' => 'Sin referencias'])
            ->assertSessionHasErrors(['empresa_id', 'rubro_id']);
    }

    public function test_no_elimina_un_empleo_con_solicitudes(): void
    {
        $admin = $this->admin();
        $rubro = Rubro::create(['nombre' => 'Salud']);
        $empresa = Empresa::create(['rubro_id' => $rubro->id, 'nombre' => 'Clínica']);
        $empleo = Empleo::create([
            'empresa_id' => $empresa->id,
            'rubro_id' => $rubro->id,
            'nombre' => 'Médico',
        ]);
        Solicitud::create([
            'empleo_id' => $empleo->id,
            'titulo' => 'Solicitud',
            'solicitante' => 'Cliente',
            'prioridad' => 'media',
            'estado' => 'pendiente',
            'fecha_solicitud' => '2026-11-10',
            'creado_por' => $admin->id,
        ]);

        $this->actingAs($admin)
            ->delete(route('empleos.destroy', $empleo))
            ->assertRedirect(route('empleos.index'))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('empleos', ['id' => $empleo->id]);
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
}
