'use client'

import { useMemo, useState } from 'react'
import { History, Search, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Panel } from '@/components/bitacora/data-table'
import { EmptyState } from '@/components/bitacora/feedback'
import { Input, Select } from '@/components/bitacora/form-controls'
import { PageHeader } from '@/components/bitacora/page-header'
import { Timeline } from '@/components/bitacora/timeline'
import { codigoSolicitud, formatFecha, HOY, sumarDias } from '@/lib/format'
import { useStore } from '@/lib/store'
import type { EventoHistorial } from '@/lib/types'

const ACCIONES = [
  { value: '', label: 'Todas las acciones' },
  { value: 'creo', label: 'Creación' },
  { value: 'estado', label: 'Cambio de estado' },
  { value: 'prioridad', label: 'Cambio de prioridad' },
  { value: 'asignadoId', label: 'Cambio de responsable' },
  { value: 'otros', label: 'Otros cambios' },
  { value: 'elimino', label: 'Eliminación' },
]

function coincideAccion(e: EventoHistorial, a: string) {
  if (!a) return true
  if (a === 'creo' || a === 'elimino') return e.accion === a
  if (a === 'otros')
    return e.accion === 'cambio' && !['estado', 'prioridad', 'asignadoId'].includes(e.campo ?? '')
  return e.campo === a
}

function etiquetaDia(dia: string) {
  if (dia === HOY) return 'Hoy'
  if (dia === sumarDias(HOY, -1)) return 'Ayer'
  return formatFecha(dia)
}

const POR_PAGINA = 40

export function HistorialView() {
  const { historial, usuarios } = useStore()
  const [usuario, setUsuario] = useState('')
  const [accion, setAccion] = useState('')
  const [q, setQ] = useState('')
  const [limite, setLimite] = useState(POR_PAGINA)

  const filtrados = useMemo(() => {
    const t = q.trim().toLowerCase()
    return [...historial]
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .filter((e) => (!usuario || e.usuarioId === usuario) && coincideAccion(e, accion))
      .filter(
        (e) =>
          !t ||
          e.solicitudTitulo.toLowerCase().includes(t) ||
          codigoSolicitud(e.solicitudId).toLowerCase().includes(t),
      )
  }, [historial, usuario, accion, q])

  const visibles = filtrados.slice(0, limite)
  const grupos = useMemo(() => {
    const map = new Map<string, EventoHistorial[]>()
    for (const e of visibles) {
      const dia = e.fecha.slice(0, 10)
      map.set(dia, [...(map.get(dia) ?? []), e])
    }
    return [...map.entries()]
  }, [visibles])

  const hayFiltros = usuario || accion || q
  const limpiar = () => {
    setUsuario('')
    setAccion('')
    setQ('')
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Historial"
        description="Registro de todos los cambios realizados en las solicitudes."
      />

      <Panel>
        <div className="grid gap-3 border-b border-border p-3 sm:grid-cols-3 sm:p-4">
          <div className="relative">
            <label htmlFor="h-buscar" className="sr-only">
              Buscar por solicitud
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="h-buscar"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por título o código…"
              className="pl-8"
            />
          </div>
          <div>
            <label htmlFor="h-usuario" className="sr-only">
              Filtrar por usuario
            </label>
            <Select id="h-usuario" value={usuario} onChange={(e) => setUsuario(e.target.value)}>
              <option value="">Todos los usuarios</option>
              {usuarios.items.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nombre}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="h-accion" className="sr-only">
              Filtrar por acción
            </label>
            <Select id="h-accion" value={accion} onChange={(e) => setAccion(e.target.value)}>
              {ACCIONES.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {filtrados.length === 0 ? (
          <EmptyState
            icon={hayFiltros ? SearchX : History}
            title={hayFiltros ? 'No hay movimientos con estos filtros' : 'Aún no hay movimientos'}
            description={
              hayFiltros
                ? 'Prueba con otro usuario, acción o término de búsqueda.'
                : 'Los cambios realizados en las solicitudes aparecerán aquí.'
            }
            action={
              hayFiltros ? (
                <Button variant="outline" onClick={limpiar}>
                  Limpiar filtros
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="flex flex-col">
            {grupos.map(([dia, eventos]) => (
              <section key={dia} aria-labelledby={`dia-${dia}`} className="border-b border-border last:border-b-0">
                <h2
                  id={`dia-${dia}`}
                  className="sticky top-14 z-10 border-b border-border bg-background/95 px-4 py-2 text-xs font-medium text-muted-foreground sm:px-5"
                >
                  {etiquetaDia(dia)}
                  <span className="ml-2 tabular-nums text-muted-foreground/70">
                    {eventos.length} {eventos.length === 1 ? 'movimiento' : 'movimientos'}
                  </span>
                </h2>
                <div className="px-4 py-5 sm:px-5">
                  <Timeline eventos={eventos} showSolicitud />
                </div>
              </section>
            ))}
            {filtrados.length > limite && (
              <div className="flex justify-center border-t border-border p-4">
                <Button variant="outline" onClick={() => setLimite((l) => l + POR_PAGINA)}>
                  Cargar más movimientos
                </Button>
              </div>
            )}
          </div>
        )}
      </Panel>
    </div>
  )
}
