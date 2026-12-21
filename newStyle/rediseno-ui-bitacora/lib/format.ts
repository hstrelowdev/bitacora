import type { Estado, Prioridad } from './types'

export const HOY = '2026-12-20'

export const ESTADOS: { value: Estado; label: string }[] = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_proceso', label: 'En proceso' },
  { value: 'terminada', label: 'Terminada' },
]

export const PRIORIDADES: { value: Prioridad; label: string }[] = [
  { value: 'alta', label: 'Alta' },
  { value: 'media', label: 'Media' },
  { value: 'baja', label: 'Baja' },
]

export const estadoLabel = (e: Estado) => ESTADOS.find((x) => x.value === e)?.label ?? e
export const prioridadLabel = (p: Prioridad) =>
  PRIORIDADES.find((x) => x.value === p)?.label ?? p

/** AAAA-MM-DD → DD-MM-AAAA */
export function formatFecha(iso?: string) {
  if (!iso) return ''
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}-${m}-${y}`
}

/** AAAA-MM-DDTHH:mm → DD-MM-AAAA a las HH:mm */
export function formatFechaHora(iso: string) {
  const hora = iso.slice(11, 16)
  return `${formatFecha(iso)} a las ${hora}`
}

export function codigoSolicitud(id: number) {
  return `SOL-${String(id).padStart(4, '0')}`
}

export function iniciales(nombre: string) {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export function ahoraISO() {
  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return `${HOY}T${hh}:${mm}`
}

export function sumarDias(iso: string, dias: number) {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d + dias))
  return date.toISOString().slice(0, 10)
}
