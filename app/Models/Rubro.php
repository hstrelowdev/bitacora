<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['nombre', 'activo'])]
class Rubro extends Model
{
    protected $casts = ['activo' => 'boolean'];

    public function empresas()
    {
        return $this->hasMany(Empresa::class);
    }

    public function empleos()
    {
        return $this->hasMany(Empleo::class);
    }
}
