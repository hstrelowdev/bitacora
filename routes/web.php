<?php

use App\Http\Controllers\EmpleoController;
use App\Http\Controllers\EmpresaController;
use App\Http\Controllers\LoginController;
use App\Http\Controllers\RubroController;
use App\Http\Controllers\SolicitudController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'show'])->name('login');
    Route::post('/login', [LoginController::class, 'login']);
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [LoginController::class, 'logout'])->name('logout');

    Route::redirect('/', '/rubros');

    Route::resource('rubros', RubroController::class)->except(['show', 'destroy']);
    Route::resource('empresas', EmpresaController::class)->except(['show', 'destroy']);
    Route::resource('empleos', EmpleoController::class)->except(['show', 'destroy']);
    Route::resource('solicitudes', SolicitudController::class)
        ->parameters(['solicitudes' => 'solicitud'])
        ->except(['show', 'destroy']);

    Route::middleware('can:eliminar')->group(function () {
        Route::delete('rubros/{rubro}', [RubroController::class, 'destroy'])->name('rubros.destroy');
        Route::delete('empresas/{empresa}', [EmpresaController::class, 'destroy'])->name('empresas.destroy');
        Route::delete('empleos/{empleo}', [EmpleoController::class, 'destroy'])->name('empleos.destroy');
        Route::delete('solicitudes/{solicitud}', [SolicitudController::class, 'destroy'])->name('solicitudes.destroy');
    });
});
