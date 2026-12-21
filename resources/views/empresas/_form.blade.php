<x-campo nombre="nombre" etiqueta="Nombre" :valor="$empresa->nombre ?? ''" placeholder="Razón social" maxlength="255" required />
<x-campo nombre="rubro_id" etiqueta="Rubro" tipo="select" :valor="$empresa->rubro_id ?? ''"
    :opciones="['' => 'Selecciona un rubro'] + $rubros->pluck('nombre', 'id')->all()" required />
<x-campo nombre="descripcion" etiqueta="Descripción" tipo="textarea" :valor="$empresa->descripcion ?? ''"
    placeholder="¿A qué se dedica la empresa?" />
