export type Estado = 'pendiente' | 'en_proceso' | 'terminada'
export type Prioridad = 'alta' | 'media' | 'baja'
export type Rol = 'Administrador' | 'Gestor'

export interface Rubro {
  id: string
  nombre: string
  descripcion: string
}

export interface Empresa {
  id: string
  nombre: string
  rut: string
  rubroId: string
}

export interface Empleo {
  id: string
  nombre: string
  empresaId: string
}

export interface Usuario {
  id: string
  nombre: string
  email: string
  rol: Rol
  activo: boolean
}

export interface Solicitud {
  id: number
  /** Fecha ISO (AAAA-MM-DD) */
  fecha: string
  titulo: string
  descripcion: string
  empleoId: string
  solicitante: string
  prioridad: Prioridad
  estado: Estado
  fechaCierre?: string
  asignadoId?: string
}

export type CampoHistorial =
  | 'estado'
  | 'prioridad'
  | 'asignadoId'
  | 'titulo'
  | 'descripcion'
  | 'fecha'
  | 'empleoId'
  | 'solicitante'

export interface EventoHistorial {
  id: string
  solicitudId: number
  solicitudTitulo: string
  usuarioId: string
  /** Fecha y hora ISO local (AAAA-MM-DDTHH:mm) */
  fecha: string
  accion: 'creo' | 'cambio' | 'elimino'
  campo?: CampoHistorial
  anterior?: string
  nuevo?: string
}
