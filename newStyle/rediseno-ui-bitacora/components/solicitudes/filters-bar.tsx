'use client'

import { useState } from 'react'
import { Filter, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DateInput, Select } from '@/components/bitacora/form-controls'
import { ESTADOS } from '@/lib/format'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import type { TabValue } from './status-tabs'

export interface Filtros {
  desde: string
  hasta: string
  responsable: string
}

export const FILTROS_VACIOS: Filtros = { desde: '', hasta: '', responsable: '' }

const labelCls = 'text-xs font-medium text-muted-foreground'

export function FiltersBar({
  estado,
  aplicados,
  hayFiltros,
  onApply,
  onClear,
}: {
  estado: TabValue
  aplicados: Filtros
  hayFiltros: boolean
  onApply: (f: Filtros, estado: TabValue) => void
  onClear: () => void
}) {
  const { usuarios } = useStore()
  const [draft, setDraft] = useState(aplicados)
  const [draftEstado, setDraftEstado] = useState<TabValue>(estado)
  const [error, setError] = useState('')
  const [abierto, setAbierto] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (draft.desde && draft.hasta && draft.desde > draft.hasta) {
      setError('La fecha desde no puede ser posterior a la fecha hasta.')
      return
    }
    setError('')
    onApply(draft, draftEstado)
  }

  const activos = [estado !== 'todas', aplicados.desde, aplicados.hasta, aplicados.responsable].filter(
    Boolean,
  ).length

  return (
    <form onSubmit={submit} className="border-b border-border p-3 sm:p-4" aria-label="Filtros de solicitudes">
      <div className="flex items-center justify-between md:hidden">
        <Button
          type="button"
          variant="outline"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          aria-controls="filtros-campos"
        >
          <SlidersHorizontal aria-hidden="true" />
          Filtros
          {activos > 0 && (
            <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-soft px-1.5 text-xs text-primary-hover tabular-nums">
              {activos}
            </span>
          )}
        </Button>
        {hayFiltros && (
          <Button type="button" variant="ghost" onClick={onClear} className="text-muted-foreground">
            <X aria-hidden="true" />
            Limpiar filtros
          </Button>
        )}
      </div>

      <div
        id="filtros-campos"
        className={cn(
          'grid-cols-2 gap-3 pt-3 md:grid md:grid-cols-[repeat(4,minmax(0,1fr))_auto] md:items-end md:pt-0',
          abierto ? 'grid' : 'hidden',
        )}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-estado" className={labelCls}>
            Estado
          </label>
          <Select
            id="f-estado"
            value={draftEstado}
            onChange={(e) => setDraftEstado(e.target.value as TabValue)}
          >
            <option value="todas">Todos los estados</option>
            {ESTADOS.map((e) => (
              <option key={e.value} value={e.value}>
                {e.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-responsable" className={labelCls}>
            Responsable
          </label>
          <Select
            id="f-responsable"
            value={draft.responsable}
            onChange={(e) => setDraft({ ...draft, responsable: e.target.value })}
          >
            <option value="">Todos</option>
            <option value="sin_asignar">Sin asignar</option>
            {usuarios.items.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nombre}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-desde" className={labelCls}>
            Fecha desde
          </label>
          <DateInput
            id="f-desde"
            value={draft.desde}
            max={draft.hasta || undefined}
            aria-invalid={error ? true : undefined}
            onChange={(e) => setDraft({ ...draft, desde: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-hasta" className={labelCls}>
            Fecha hasta
          </label>
          <DateInput
            id="f-hasta"
            value={draft.hasta}
            min={draft.desde || undefined}
            aria-invalid={error ? true : undefined}
            onChange={(e) => setDraft({ ...draft, hasta: e.target.value })}
          />
        </div>
        <div className="col-span-2 flex items-center gap-2 md:col-span-1">
          <Button type="submit" variant="outline" size="lg" className="flex-1 md:flex-none">
            <Filter aria-hidden="true" />
            Filtrar
          </Button>
          {hayFiltros && (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={onClear}
              className="hidden text-muted-foreground md:inline-flex"
            >
              Limpiar filtros
            </Button>
          )}
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-destructive-strong">
          {error}
        </p>
      )}
    </form>
  )
}
