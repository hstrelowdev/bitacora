<?php

namespace Tests\Feature;

use App\Models\Empresa;
use App\Models\Rubro;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RubroTest extends TestCase
{
    use RefreshDatabase;

    public function test_crea_un_rubro(): void
    {
        $this->actingAs($this->admin())
            ->post(route('rubros.store'), ['nombre' => 'Salud', 'activo' => '1'])
            ->assertRedirect(route('rubros.index'));

        $this->assertDatabaseHas('rubros', ['nombre' => 'Salud', 'activo' => 1]);
    }

    public function test_edita_un_rubro(): void
    {
        $rubro = Rubro::create(['nombre' => 'Salud']);

        $this->actingAs($this->admin())
            ->put(route('rubros.update', $rubro), ['nombre' => 'Salud y bienestar'])
            ->assertRedirect(route('rubros.index'));

        $this->assertDatabaseHas('rubros', [
            'id' => $rubro->id,
            'nombre' => 'Salud y bienestar',
            'activo' => 0,
        ]);
    }

    public function test_valida_el_nombre_obligatorio_y_unico(): void
    {
        Rubro::create(['nombre' => 'Salud']);
        $admin = $this->admin();

        $this->actingAs($admin)
            ->post(route('rubros.store'), ['nombre' => ''])
            ->assertSessionHasErrors('nombre');

        $this->actingAs($admin)
            ->post(route('rubros.store'), ['nombre' => 'Salud'])
            ->assertSessionHasErrors('nombre');
    }

    public function test_no_elimina_un_rubro_con_empresas(): void
    {
        $rubro = Rubro::create(['nombre' => 'Salud']);
        Empresa::create(['rubro_id' => $rubro->id, 'nombre' => 'Empresa']);

        $this->actingAs($this->admin())
            ->delete(route('rubros.destroy', $rubro))
            ->assertRedirect(route('rubros.index'))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('rubros', ['id' => $rubro->id]);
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
