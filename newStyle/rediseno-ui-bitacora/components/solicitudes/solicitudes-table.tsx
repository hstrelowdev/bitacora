'use client'

import Link from 'next/link'
import { Assignee, Avatar, PriorityBadge, PriorityIcon, StatusBadge } from '@/components/bitacora/badges'
import { Table, Td, Th, Tr } from '@/components/bitacora/data-table'
import { RowActions } from '@/components/bitacora/feedback'
import { codigoSolicitud, formatFecha, prioridadLabel } from '@/lib/format'
import { useLookups } from '@/lib/store'
import type { Solicitud } from '@/lib/types'

interface Props {
  items: Solicitud[]
  onEdit: (s: Solicitud) => void
  onDelete: (s: Solicitud) => void
}

const linkCls =
  'rounded-sm focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none'

export function SolicitudesTable({ items, onEdit, onDelete }: Props) {
  const { usuario, empleo, empresa } = useLookups()

  return (
    <div className="hidden xl:block">
      <Table className="table-fixed">
        <colgroup>
          <col className="w-28" />
          <col />
          <col className="w-52" />
          <col className="hidden w-40 min-[1400px]:table-column" />
          <col className="w-24" />
          <col className="w-32" />
          <col className="hidden w-28 min-[1400px]:table-column" />
          <col className="w-40" />
          <col className="w-12" />
        </colgroup>
        <thead>
          <tr>
            <Th>Fecha</Th>
            <Th>Título</Th>
            <Th>Empleo y empresa</Th>
            <Th className="hidden min-[1400px]:table-cell">Solicitante</Th>
            <Th>Prioridad</Th>
            <Th>Estado</Th>
            <Th className="hidden min-[1400px]:table-cell">Fecha de cierre</Th>
            <Th>Asignado a</Th>
            <Th>
              <span className="sr-only">Acciones</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {items.map((s) => {
            const job = empleo(s.empleoId)
            const company = empresa(job?.empresaId)
            return (
              <Tr key={s.id}>
                <Td className="text-muted-foreground tabular-nums">{formatFecha(s.fecha)}</Td>
                <Td>
                  <div className="flex min-w-0 flex-col">
                    <Link
                      href={`/solicitudes/${s.id}`}
                      className={`truncate font-medium text-foreground hover:text-primary ${linkCls}`}
                    >
                      {s.titulo}
                    </Link>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {codigoSolicitud(s.id)}
                    </span>
                  </div>
                </Td>
                <Td>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-foreground">{job?.nombre ?? '—'}</span>
                    <span className="truncate text-xs text-muted-foreground">{company?.nombre}</span>
                  </div>
                </Td>
                <Td className="hidden truncate text-foreground min-[1400px]:table-cell">
                  {s.solicitante}
                </Td>
                <Td>
                  <PriorityBadge prioridad={s.prioridad} />
                </Td>
                <Td>
                  <StatusBadge estado={s.estado} />
                </Td>
                <Td className="hidden text-muted-foreground tabular-nums min-[1400px]:table-cell">
                  {s.fechaCierre ? formatFecha(s.fechaCierre) : <span aria-label="Sin fecha">—</span>}
                </Td>
                <Td>
                  <Assignee nombre={usuario(s.asignadoId)?.nombre} />
                </Td>
                <Td className="text-right">
                  <RowActions
                    label={s.titulo}
                    onEdit={() => onEdit(s)}
                    onDelete={() => onDelete(s)}
                  />
                </Td>
              </Tr>
            )
          })}
        </tbody>
      </Table>
    </div>
  )
}

export function SolicitudesList({ items, onEdit, onDelete }: Props) {
  const { usuario, empleo, empresa } = useLookups()

  return (
    <ul className="divide-y divide-border xl:hidden">
      {items.map((s) => {
        const job = empleo(s.empleoId)
        const company = empresa(job?.empresaId)
        const responsable = usuario(s.asignadoId)?.nombre
        return (
          <li
            key={s.id}
            className="relative flex gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-background"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-start justify-between gap-3">
                <Link
                  href={`/solicitudes/${s.id}`}
                  className={`min-w-0 text-sm font-medium text-pretty text-foreground after:absolute after:inset-0 hover:text-primary ${linkCls}`}
                >
                  {s.titulo}
                </Link>
                <StatusBadge estado={s.estado} className="shrink-0" />
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {job?.nombre} · {company?.nombre}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <PriorityIcon prioridad={s.prioridad} />
                  <span className="sr-only">Prioridad</span>
                  {prioridadLabel(s.prioridad)}
                </span>
                <span className="font-mono">{codigoSolicitud(s.id)}</span>
                <span className="tabular-nums">{formatFecha(s.fecha)}</span>
                <span className="hidden sm:inline">Solicita {s.solicitante}</span>
                {s.fechaCierre && (
                  <span className="tabular-nums">Cierre {formatFecha(s.fechaCierre)}</span>
                )}
                <span className="ml-auto inline-flex items-center gap-1.5">
                  {responsable ? (
                    <>
                      <Avatar nombre={responsable} size="xs" />
                      <span className="text-foreground">{responsable}</span>
                    </>
                  ) : (
                    'Sin asignar'
                  )}
                </span>
              </div>
            </div>
            <div className="relative z-10 -mr-1.5 -mt-1">
              <RowActions label={s.titulo} onEdit={() => onEdit(s)} onDelete={() => onDelete(s)} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
