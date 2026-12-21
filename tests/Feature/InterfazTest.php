<?php

namespace Tests\Feature;

use App\Models\Empleo;
use App\Models\Empresa;
use App\Models\Rubro;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InterfazTest extends TestCase
{
    use RefreshDatabase;

    public function test_el_login_y_los_listados_cargan_estilos_locales(): void
    {
        $this->get(route('login'))
            ->assertOk()
            ->assertSee(asset('css/app.css'))
            ->assertDontSee('bootstrap');

        $this->actingAs($this->gestor());
        foreach (['rubros', 'empresas', 'empleos', 'solicitudes'] as $recurso) {
            $this->get(route($recurso.'.index'))
                ->assertOk()
                ->assertSee(asset('css/app.css'))
                ->assertDontSee('bootstrap')
                ->assertSee(route($recurso.'.create'));
        }
    }

    public function test_los_paneles_conservan_los_enlaces_y_formularios_de_cada_catalogo(): void
    {
        $this->actingAs($this->gestor());
        $rubro = Rubro::create(['nombre' => 'Salud', 'activo' => true]);
        $empresa = Empresa::create(['nombre' => 'Clínica Norte', 'rubro_id' => $rubro->id]);
        $empleo = Empleo::create(['nombre' => 'Recepción', 'empresa_id' => $empresa->id, 'rubro_id' => $rubro->id]);

        foreach (['rubros' => $rubro, 'empresas' => $empresa, 'empleos' => $empleo] as $recurso => $modelo) {
            $this->get(route($recurso.'.index'))
                ->assertOk()
                ->assertSee('id="panel-catalogo"', false)
                ->assertSee(route($recurso.'.edit', $modelo))
                ->assertDontSee('Eliminar');

            $this->get(route($recurso.'.create'))
                ->assertOk()
                ->assertSee('action="'.route($recurso.'.store').'"', false);

            $this->get(route($recurso.'.edit', $modelo))
                ->assertOk()
                ->assertSee('action="'.route($recurso.'.update', $modelo).'"', false)
                ->assertSee('value="'.$modelo->nombre.'"', false)
                ->assertSee('value="PUT"', false);
        }
    }

    public function test_el_panel_recibe_errores_en_espanol_y_el_guardado_redirige_con_aviso(): void
    {
        $this->actingAs($this->gestor())->withHeader('Accept', 'application/json');

        $this->post(route('rubros.store'), ['nombre' => ''])
            ->assertUnprocessable()
            ->assertJsonPath('errors.nombre.0', 'Completa este campo.');

        $this->post(route('rubros.store'), ['nombre' => 'Salud'])
            ->assertRedirect(route('rubros.index'))
            ->assertSessionHas('ok');

        $this->post(route('rubros.store'), ['nombre' => 'Salud'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.nombre.0', 'Ya existe un registro con este nombre.');
    }

    private function gestor(): User
    {
        return User::create([
            'nombre' => 'Gestor',
            'email' => 'gestor@bitacora.test',
            'password' => 'prueba1234',
            'rol' => 'gestor',
        ]);
    }
}
