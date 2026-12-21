<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AutenticacionTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_correcto_redirige_al_inicio(): void
    {
        $usuario = $this->usuario();

        $respuesta = $this->post('/login', [
            'email' => $usuario->email,
            'password' => 'secreto123',
        ]);

        $respuesta->assertRedirect('/');
        $this->assertAuthenticatedAs($usuario);
    }

    public function test_login_incorrecto_vuelve_con_error(): void
    {
        $usuario = $this->usuario();

        $respuesta = $this->from('/login')->post('/login', [
            'email' => $usuario->email,
            'password' => 'incorrecta',
        ]);

        $respuesta->assertRedirect('/login');
        $respuesta->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_logout_cierra_la_sesion(): void
    {
        $usuario = $this->usuario();

        $respuesta = $this->actingAs($usuario)->post('/logout');

        $respuesta->assertRedirect(route('login'));
        $this->assertGuest();
    }

    public function test_una_ruta_protegida_redirige_al_login_sin_sesion(): void
    {
        $this->get('/rubros')->assertRedirect(route('login'));
    }

    private function usuario(): User
    {
        return User::create([
            'nombre' => 'Admin',
            'email' => 'admin@bitacora.test',
            'password' => 'secreto123',
            'rol' => 'admin',
        ]);
    }
}
