<?php

namespace Tests\Feature;

use App\Models\Empleo;
use App\Models\Empresa;
use App\Models\Rubro;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EmpresaTest extends TestCase
{
    use RefreshDatabase;

    public function test_crea_una_empresa(): void
    {
        $rubro = Rubro::create(['nombre' => 'Salud']);

        $this->actingAs($this->admin())
            ->post(route('empresas.store'), [
                'rubro_id' => $rubro->id,
                'nombre' => 'Clínica Norte',
                'descripcion' => 'Centro médico',
            ])
            ->assertRedirect(route('empresas.index'));

        $this->assertDatabaseHas('empresas', [
            'rubro_id' => $rubro->id,
            'nombre' => 'Clínica Norte',
        ]);
    }

    public function test_edita_una_empresa(): void
    {
        $rubro = Rubro::create(['nombre' => 'Salud']);
        $empresa = Empresa::create(['rubro_id' => $rubro->id, 'nombre' => 'Clínica Norte']);

        $this->actingAs($this->admin())
            ->put(route('empresas.update', $empresa), [
                'rubro_id' => $rubro->id,
                'nombre' => 'Clínica Sur',
            ])
            ->assertRedirect(route('empresas.index'));

        $this->assertDatabaseHas('empresas', ['id' => $empresa->id, 'nombre' => 'Clínica Sur']);
    }

    public function test_valida_el_rubro_y_el_nombre_unico(): void
    {
        $rubro = Rubro::create(['nombre' => 'Salud']);
        Empresa::create(['rubro_id' => $rubro->id, 'nombre' => 'Clínica Norte']);
        $admin = $this->admin();

        $this->actingAs($admin)
            ->post(route('empresas.store'), ['nombre' => 'Sin rubro'])
            ->assertSessionHasErrors('rubro_id');

        $this->actingAs($admin)
            ->post(route('empresas.store'), [
                'rubro_id' => $rubro->id,
                'nombre' => 'Clínica Norte',
            ])
            ->assertSessionHasErrors('nombre');
    }

    public function test_no_elimina_una_empresa_con_empleos(): void
    {
        $rubro = Rubro::create(['nombre' => 'Salud']);
        $empresa = Empresa::create(['rubro_id' => $rubro->id, 'nombre' => 'Clínica Norte']);
        Empleo::create([
            'empresa_id' => $empresa->id,
            'rubro_id' => $rubro->id,
            'nombre' => 'Médico',
        ]);

        $this->actingAs($this->admin())
            ->delete(route('empresas.destroy', $empresa))
            ->assertRedirect(route('empresas.index'))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('empresas', ['id' => $empresa->id]);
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
