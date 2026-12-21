'use client'

import Link from 'next/link'
import { FileQuestion, History } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { StatusBadge } from '@/components/bitacora/badges'
import { Panel } from '@/components/bitacora/data-table'
import { EmptyState } from '@/components/bitacora/feedback'
import { PageHeader } from '@/components/bitacora/page-header'
import { Timeline } from '@/components/bitacora/timeline'
import { codigoSolicitud, formatFecha } from '@/lib/format'
import { useStore } from '@/lib/store'
import { SolicitudForm } from './solicitud-form'

export function EditarSolicitudView({ id }: { id: number }) {
  const { solicitudes, historial } = useStore()
  const solicitud = solicitudes.find((s) => s.id === id)

  if (!solicitud) {
    return (
      <Panel>
        <EmptyState
          icon={FileQuestion}
          title="Solicitud no encontrada"
          description="La solicitud que buscas no existe o fue eliminada."
          action={
            <Link href="/" className={buttonVariants({ variant: 'outline' })}>
              Volver a solicitudes
            </Link>
          }
        />
      </Panel>
    )
  }

  const eventos = historial
    .filter((e) => e.solicitudId === id)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Editar solicitud"
        description={`${codigoSolicitud(solicitud.id)} · Creada el ${formatFecha(solicitud.fecha)}`}
        actions={<StatusBadge estado={solicitud.estado} />}
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <SolicitudForm key={solicitud.id} solicitud={solicitud} />
        <aside aria-labelledby="historial-titulo" className="xl:sticky xl:top-20">
          <Panel>
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 id="historial-titulo" className="text-sm font-semibold text-foreground">
                Historial de cambios
              </h2>
              <span className="text-xs text-muted-foreground tabular-nums">
                {eventos.length} {eventos.length === 1 ? 'evento' : 'eventos'}
              </span>
            </div>
            <div className="max-h-[calc(100dvh-12rem)] overflow-y-auto px-5 py-5">
              {eventos.length ? (
                <Timeline eventos={eventos} />
              ) : (
                <EmptyState
                  icon={History}
                  title="Sin cambios registrados"
                  description="Las modificaciones a esta solicitud aparecerán aquí."
                  className="py-6"
                />
              )}
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  )
}
