'use client'

import Link from 'next/link'
import { ArrowRight, CircleDot, Flag, PenLine, Plus, Trash2, UserRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { codigoSolicitud, formatFecha, formatFechaHora } from '@/lib/format'
import { useLookups } from '@/lib/store'
import type { CampoHistorial, Estado, EventoHistorial, Prioridad } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Avatar, PriorityBadge, StatusBadge } from './badges'

const CAMPO_LABEL: Record<CampoHistorial, string> = {
  estado: 'el estado',
  prioridad: 'la prioridad',
  asignadoId: 'el responsable',
  titulo: 'el título',
  descripcion: 'la descripción',
  fecha: 'la fecha de solicitud',
  empleoId: 'el empleo asociado',
  solicitante: 'el solicitante',
}

function iconFor(e: EventoHistorial): LucideIcon {
  if (e.accion === 'creo') return Plus
  if (e.accion === 'elimino') return Trash2
  if (e.campo === 'estado') return CircleDot
  if (e.campo === 'prioridad') return Flag
  if (e.campo === 'asignadoId') return UserRound
  return PenLine
}

function ValueChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-6 max-w-56 items-center truncate rounded-md border border-border bg-background px-2 text-xs text-foreground">
      {children}
    </span>
  )
}

function Valor({ campo, valor }: { campo: CampoHistorial; valor?: string }) {
  const { usuario, empleo } = useLookups()
  if (campo === 'estado' && valor) return <StatusBadge estado={valor as Estado} />
  if (campo === 'prioridad' && valor)
    return (
      <span className="inline-flex h-6 items-center rounded-md border border-border bg-card px-2">
        <PriorityBadge prioridad={valor as Prioridad} />
      </span>
    )
  if (campo === 'asignadoId')
    return <ValueChip>{valor ? (usuario(valor)?.nombre ?? 'Usuario eliminado') : 'Sin asignar'}</ValueChip>
  if (campo === 'empleoId') return <ValueChip>{empleo(valor)?.nombre ?? '—'}</ValueChip>
  if (campo === 'fecha') return <ValueChip>{formatFecha(valor)}</ValueChip>
  return <ValueChip>{valor || '—'}</ValueChip>
}

function describir(e: EventoHistorial) {
  if (e.accion === 'creo') return 'creó la solicitud'
  if (e.accion === 'elimino') return 'eliminó la solicitud'
  return `cambió ${e.campo ? CAMPO_LABEL[e.campo] : 'la solicitud'}`
}

export function Timeline({
  eventos,
  showSolicitud = false,
}: {
  eventos: EventoHistorial[]
  showSolicitud?: boolean
}) {
  const { usuario } = useLookups()

  return (
    <ol className="relative flex flex-col">
      {eventos.map((e, i) => {
        const Icon = iconFor(e)
        const autor = usuario(e.usuarioId)?.nombre ?? 'Usuario eliminado'
        const last = i === eventos.length - 1
        const muestraValores =
          e.accion === 'cambio' && e.campo && e.campo !== 'descripcion'
        return (
          <li key={e.id} className="relative flex gap-3 pb-6 last:pb-0">
            {!last && (
              <span
                className="absolute top-8 bottom-1 left-3 w-px -translate-x-1/2 bg-border"
                aria-hidden="true"
              />
            )}
            <div className="relative shrink-0">
              <Avatar nombre={autor} />
              <span
                className={cn(
                  'absolute -right-1 -bottom-1 flex size-3.5 items-center justify-center rounded-full border border-card bg-card text-muted-foreground',
                  e.accion === 'elimino' && 'text-destructive',
                  e.accion === 'creo' && 'text-primary',
                )}
                aria-hidden="true"
              >
                <Icon className="size-2.5" strokeWidth={2.5} />
              </span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
              <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
                <span className="font-medium text-foreground">{autor}</span> {describir(e)}
                {showSolicitud && (
                  <>
                    {' '}
                    {e.accion === 'elimino' ? (
                      <span className="text-foreground">{e.solicitudTitulo}</span>
                    ) : (
                      <Link
                        href={`/solicitudes/${e.solicitudId}`}
                        className="rounded text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:decoration-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none"
                      >
                        {e.solicitudTitulo}
                      </Link>
                    )}{' '}
                    <span className="font-mono text-xs text-muted-foreground">
                      {codigoSolicitud(e.solicitudId)}
                    </span>
                  </>
                )}
              </p>
              {muestraValores && e.campo && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <Valor campo={e.campo} valor={e.anterior} />
                  <ArrowRight className="size-3.5 text-muted-foreground" aria-label="a" />
                  <Valor campo={e.campo} valor={e.nuevo} />
                </div>
              )}
              <time dateTime={e.fecha} className="text-xs text-muted-foreground tabular-nums">
                {formatFechaHora(e.fecha)}
              </time>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
