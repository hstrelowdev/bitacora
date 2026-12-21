'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { ClipboardList, Plus, SearchX } from 'lucide-react'
import { toast } from 'sonner'
import { buttonVariants, Button } from '@/components/ui/button'
import { Pagination, paginate, Panel } from '@/components/bitacora/data-table'
import { ConfirmationDialog, EmptyState } from '@/components/bitacora/feedback'
import { PageHeader } from '@/components/bitacora/page-header'
import { codigoSolicitud } from '@/lib/format'
import { useStore } from '@/lib/store'
import type { Solicitud } from '@/lib/types'
import { FiltersBar, FILTROS_VACIOS, type Filtros } from './filters-bar'
import { SolicitudesList, SolicitudesTable } from './solicitudes-table'
import { StatusTabs, type TabValue } from './status-tabs'

function aplicarFiltros(items: Solicitud[], f: Filtros) {
  return items.filter((s) => {
    if (f.desde && s.fecha < f.desde) return false
    if (f.hasta && s.fecha > f.hasta) return false
    if (f.responsable === 'sin_asignar' && s.asignadoId) return false
    if (f.responsable && f.responsable !== 'sin_asignar' && s.asignadoId !== f.responsable)
      return false
    return true
  })
}

export function SolicitudesView() {
  const router = useRouter()
  const { solicitudes, eliminarSolicitud } = useStore()
  const [tab, setTab] = useState<TabValue>('todas')
  const [aplicados, setAplicados] = useState<Filtros>(FILTROS_VACIOS)
  const [page, setPage] = useState(1)
  const [porEliminar, setPorEliminar] = useState<Solicitud | null>(null)

  const ordenadas = useMemo(
    () => [...solicitudes].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id),
    [solicitudes],
  )
  const base = useMemo(() => aplicarFiltros(ordenadas, aplicados), [ordenadas, aplicados])
  const conteos = useMemo(
    () => ({
      todas: base.length,
      pendiente: base.filter((s) => s.estado === 'pendiente').length,
      en_proceso: base.filter((s) => s.estado === 'en_proceso').length,
      terminada: base.filter((s) => s.estado === 'terminada').length,
    }),
    [base],
  )
  const visibles = tab === 'todas' ? base : base.filter((s) => s.estado === tab)
  const totalPages = Math.max(1, Math.ceil(visibles.length / 10))
  const currentPage = Math.min(page, totalPages)
  const pagina = paginate(visibles, currentPage)
  const hayFiltros =
    tab !== 'todas' || Object.values(aplicados).some(Boolean)

  const cambiarTab = (t: TabValue) => {
    setTab(t)
    setPage(1)
  }
  const limpiar = () => {
    setAplicados(FILTROS_VACIOS)
    setTab('todas')
    setPage(1)
  }
  const editar = (s: Solicitud) => router.push(`/solicitudes/${s.id}`)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Solicitudes"
        description="Administra y realiza seguimiento a las solicitudes de trabajo."
        actions={
          <Link href="/solicitudes/nueva" className={buttonVariants({ size: 'lg' })}>
            <Plus aria-hidden="true" />
            Nueva solicitud
          </Link>
        }
      />

      <div className="flex flex-col gap-4">
        <StatusTabs value={tab} onChange={cambiarTab} counts={conteos} />

        <Panel>
          <FiltersBar
            key={`${tab}-${JSON.stringify(aplicados)}`}
            estado={tab}
            aplicados={aplicados}
            hayFiltros={hayFiltros}
            onApply={(f, estado) => {
              setAplicados(f)
              setTab(estado)
              setPage(1)
              toast.success('Filtros aplicados')
            }}
            onClear={limpiar}
          />

          {visibles.length === 0 ? (
            solicitudes.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="Aún no hay solicitudes"
                description="Crea la primera solicitud de trabajo para comenzar a registrar su seguimiento."
                action={
                  <Link href="/solicitudes/nueva" className={buttonVariants()}>
                    <Plus aria-hidden="true" />
                    Nueva solicitud
                  </Link>
                }
              />
            ) : (
              <EmptyState
                icon={SearchX}
                title="No se encontraron solicitudes"
                description="No hay solicitudes que coincidan con los filtros seleccionados. Prueba ajustando el rango de fechas o el responsable."
                action={
                  <Button variant="outline" onClick={limpiar}>
                    Limpiar filtros
                  </Button>
                }
              />
            )
          ) : (
            <>
              <SolicitudesTable items={pagina} onEdit={editar} onDelete={setPorEliminar} />
              <SolicitudesList items={pagina} onEdit={editar} onDelete={setPorEliminar} />
              <Pagination
                page={currentPage}
                total={visibles.length}
                onPageChange={setPage}
                noun="solicitudes"
              />
            </>
          )}
        </Panel>
      </div>

      <ConfirmationDialog
        open={porEliminar !== null}
        onOpenChange={(o) => !o && setPorEliminar(null)}
        title="¿Eliminar solicitud?"
        description={
          porEliminar && (
            <>
              Se eliminará <span className="font-medium text-foreground">{porEliminar.titulo}</span> (
              {codigoSolicitud(porEliminar.id)}). Esta acción no se puede deshacer.
            </>
          )
        }
        confirmLabel="Eliminar solicitud"
        onConfirm={() => {
          if (!porEliminar) return
          eliminarSolicitud(porEliminar.id)
          toast.success('Solicitud eliminada', { description: porEliminar.titulo })
        }}
      />
    </div>
  )
}
