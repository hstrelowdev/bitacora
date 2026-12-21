<x-campo nombre="nombre" etiqueta="Nombre del empleo" :valor="$empleo->nombre ?? ''" placeholder="Ej. Faena Sierra Gorda" maxlength="255" required />
<x-campo nombre="empresa_id" etiqueta="Empresa" tipo="select" :valor="$empleo->empresa_id ?? ''"
    :opciones="['' => 'Selecciona una empresa'] + $empresas->pluck('nombre', 'id')->all()" required />
<x-campo nombre="rubro_id" etiqueta="Rubro / área de cargo" tipo="select" :valor="$empleo->rubro_id ?? ''"
    :opciones="['' => 'Selecciona un rubro'] + $rubros->pluck('nombre', 'id')->all()" required />
<x-campo nombre="descripcion" etiqueta="Descripción" tipo="textarea" :valor="$empleo->descripcion ?? ''" />
