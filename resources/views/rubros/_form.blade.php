<x-campo nombre="nombre" etiqueta="Nombre" :valor="$rubro->nombre ?? ''" placeholder="Ej. Minería" maxlength="100" required />
<label class="casilla">
    <input type="hidden" name="activo" value="0">
    <input type="checkbox" name="activo" value="1" @checked(old('activo', $rubro->activo ?? true))>
    Activo (disponible al crear empresas y empleos)
</label>
