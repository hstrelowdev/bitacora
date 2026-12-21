'use client'

import { useMemo, useState } from 'react'
import { Plus, Search, SearchX } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Pagination, paginate, Panel, Table, Td, Th, Tr } from '@/components/bitacora/data-table'
import { ConfirmationDialog, EmptyState, RowActions } from '@/components/bitacora/feedback'
import { Field, fieldA11y, Input, Select, Textarea } from '@/components/bitacora/form-controls'
import { PageHeader } from '@/components/bitacora/page-header'
import { cn } from '@/lib/utils'

type Values = Record<string, string | boolean>

export interface FieldDef {
  name: string
  label: string
  type?: 'text' | 'email' | 'textarea' | 'select' | 'switch'
  placeholder?: string
  hint?: string
  required?: boolean
  options?: { value: string; label: string }[]
  validate?: (value: string, all: Values) => string | undefined
}

export interface ColumnDef<T> {
  header: string
  cell: (item: T) => React.ReactNode
  className?: string
  /** Se muestra también en la vista móvil como texto secundario */
  secondary?: boolean
}

interface Props<T extends { id: string }> {
  title: string
  description: string
  singular: string
  plural: string
  genero?: 'm' | 'f'
  icon: LucideIcon
  items: T[]
  columns: ColumnDef<T>[]
  primary: (item: T) => string
  searchText: (item: T) => string
  fields: FieldDef[]
  empty: Values
  toValues: (item: T) => Values
  onCreate: (v: Values) => void
  onUpdate: (id: string, v: Values) => void
  onDelete: (item: T) => void
  canDelete?: (item: T) => string | undefined
}

function SwitchField({
  id,
  checked,
  onChange,
  label,
  hint,
}: {
  id: string
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  hint?: string
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-md border border-border px-3 py-3">
      <div className="flex flex-col gap-0.5">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none',
          checked ? 'bg-primary' : 'bg-slate-300',
        )}
      >
        <span
          className={cn(
            'size-4 rounded-full bg-card shadow-xs transition-transform duration-150',
            checked ? 'translate-x-4.5' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  )
}

export function EntityManager<T extends { id: string }>(props: Props<T>) {
  const {
    title,
    description,
    singular,
    plural,
    genero = 'm',
    icon,
    items,
    columns,
    primary,
    searchText,
    fields,
    empty,
    toValues,
    onCreate,
    onUpdate,
    onDelete,
    canDelete,
  } = props
  const nuevo = genero === 'f' ? 'Nueva' : 'Nuevo'
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState<T | 'new' | null>(null)
  const [values, setValues] = useState<Values>(empty)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [porEliminar, setPorEliminar] = useState<T | null>(null)

  const filtrados = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? items.filter((i) => searchText(i).toLowerCase().includes(q)) : items
  }, [items, query, searchText])
  const totalPages = Math.max(1, Math.ceil(filtrados.length / 10))
  const current = Math.min(page, totalPages)
  const pagina = paginate(filtrados, current)

  const abrir = (item: T | 'new') => {
    setEditing(item)
    setValues(item === 'new' ? empty : toValues(item))
    setErrors({})
  }

  const validar = (v: Values) => {
    const errs: Record<string, string> = {}
    for (const f of fields) {
      const val = typeof v[f.name] === 'string' ? (v[f.name] as string).trim() : ''
      if (f.type === 'switch') continue
      if (f.required && !val) errs[f.name] = `${f.label} es obligatorio.`
      else if (f.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val))
        errs[f.name] = 'Ingresa un correo electrónico válido.'
      else if (f.validate) {
        const msg = f.validate(val, v)
        if (msg) errs[f.name] = msg
      }
    }
    return errs
  }

  const guardar = (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validar(values)
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.getElementById(`ent-${Object.keys(errs)[0]}`)?.focus()
      return
    }
    const limpio = Object.fromEntries(
      Object.entries(values).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]),
    )
    if (editing === 'new') {
      onCreate(limpio)
      toast.success(`${singular} ${genero === 'f' ? 'creada' : 'creado'}`, {
        description: String(limpio[fields[0].name]),
      })
    } else if (editing) {
      onUpdate(editing.id, limpio)
      toast.success('Cambios guardados', { description: String(limpio[fields[0].name]) })
    }
    setEditing(null)
  }

  const pedirEliminar = (item: T) => {
    const bloqueo = canDelete?.(item)
    if (bloqueo) {
      toast.error(`No se puede eliminar ${primary(item)}`, { description: bloqueo })
      return
    }
    setPorEliminar(item)
  }

  const setVal = (name: string, v: string | boolean) => {
    const next = { ...values, [name]: v }
    setValues(next)
    if (errors[name]) setErrors(validar(next))
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={title}
        description={description}
        actions={
          <Button size="lg" onClick={() => abrir('new')}>
            <Plus aria-hidden="true" />
            {nuevo} {singular.toLowerCase()}
          </Button>
        }
      />

      <Panel>
        <div className="flex flex-col gap-3 border-b border-border p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="relative w-full sm:max-w-xs">
            <label htmlFor="buscar" className="sr-only">
              Buscar {plural.toLowerCase()}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="buscar"
              type="search"
              value={query}
              placeholder={`Buscar ${plural.toLowerCase()}…`}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
              className="pl-8"
            />
          </div>
          <p className="text-sm text-muted-foreground tabular-nums">
            {items.length} {items.length === 1 ? singular.toLowerCase() : plural.toLowerCase()}{' '}
            registrad{genero === 'f' ? 'a' : 'o'}
            {items.length === 1 ? '' : 's'}
          </p>
        </div>

        {filtrados.length === 0 ? (
          items.length === 0 ? (
            <EmptyState
              icon={icon}
              title={`Aún no hay ${plural.toLowerCase()}`}
              description={`Crea ${genero === 'f' ? 'la primera' : 'el primer'} ${singular.toLowerCase()} para comenzar.`}
              action={
                <Button onClick={() => abrir('new')}>
                  <Plus aria-hidden="true" />
                  {nuevo} {singular.toLowerCase()}
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={SearchX}
              title="Sin resultados"
              description={`No encontramos ${plural.toLowerCase()} que coincidan con “${query}”.`}
              action={
                <Button variant="outline" onClick={() => setQuery('')}>
                  Limpiar búsqueda
                </Button>
              }
            />
          )
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <thead>
                  <tr>
                    {columns.map((c) => (
                      <Th key={c.header} className={c.className}>
                        {c.header}
                      </Th>
                    ))}
                    <Th className="w-12">
                      <span className="sr-only">Acciones</span>
                    </Th>
                  </tr>
                </thead>
                <tbody>
                  {pagina.map((item) => (
                    <Tr key={item.id}>
                      {columns.map((c) => (
                        <Td key={c.header} className={c.className}>
                          {c.cell(item)}
                        </Td>
                      ))}
                      <Td className="text-right">
                        <RowActions
                          label={primary(item)}
                          onEdit={() => abrir(item)}
                          onDelete={() => pedirEliminar(item)}
                        />
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <ul className="divide-y divide-border md:hidden">
              {pagina.map((item) => (
                <li key={item.id} className="flex items-start gap-3 px-4 py-3">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="text-sm">{columns[0].cell(item)}</div>
                    {columns
                      .slice(1)
                      .filter((c) => c.secondary)
                      .map((c) => (
                        <div key={c.header} className="text-xs text-muted-foreground">
                          {c.cell(item)}
                        </div>
                      ))}
                  </div>
                  <div className="-mt-1 -mr-1.5">
                    <RowActions
                      label={primary(item)}
                      onEdit={() => abrir(item)}
                      onDelete={() => pedirEliminar(item)}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <Pagination
              page={current}
              total={filtrados.length}
              onPageChange={setPage}
              noun={plural.toLowerCase()}
            />
          </>
        )}
      </Panel>

      <Sheet open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
          <form onSubmit={guardar} noValidate className="flex h-full flex-col">
            <SheetHeader className="border-b border-border px-5 py-4">
              <SheetTitle>
                {editing === 'new' ? `${nuevo} ${singular.toLowerCase()}` : `Editar ${singular.toLowerCase()}`}
              </SheetTitle>
              <SheetDescription>
                {editing === 'new'
                  ? 'Completa los datos y guarda para agregarlo al registro.'
                  : 'Actualiza los datos y guarda los cambios.'}
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
              {fields.map((f) => {
                const id = `ent-${f.name}`
                if (f.type === 'switch')
                  return (
                    <SwitchField
                      key={f.name}
                      id={id}
                      label={f.label}
                      hint={f.hint}
                      checked={Boolean(values[f.name])}
                      onChange={(v) => setVal(f.name, v)}
                    />
                  )
                const err = errors[f.name]
                const common = {
                  ...fieldA11y(id, err),
                  value: String(values[f.name] ?? ''),
                }
                return (
                  <Field
                    key={f.name}
                    label={f.label}
                    htmlFor={id}
                    required={f.required}
                    error={err}
                    hint={f.hint}
                  >
                    {f.type === 'textarea' ? (
                      <Textarea
                        {...common}
                        placeholder={f.placeholder}
                        onChange={(e) => setVal(f.name, e.target.value)}
                      />
                    ) : f.type === 'select' ? (
                      <Select {...common} onChange={(e) => setVal(f.name, e.target.value)}>
                        <option value="">Selecciona una opción</option>
                        {f.options?.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <Input
                        {...common}
                        type={f.type ?? 'text'}
                        placeholder={f.placeholder}
                        onChange={(e) => setVal(f.name, e.target.value)}
                      />
                    )}
                  </Field>
                )
              })}
            </div>
            <SheetFooter className="flex-row justify-end gap-2 border-t border-border px-5 py-4">
              <Button type="button" variant="outline" size="lg" onClick={() => setEditing(null)}>
                Cancelar
              </Button>
              <Button type="submit" size="lg">
                Guardar
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <ConfirmationDialog
        open={porEliminar !== null}
        onOpenChange={(o) => !o && setPorEliminar(null)}
        title={`¿Eliminar ${singular.toLowerCase()}?`}
        description={
          porEliminar && (
            <>
              Se eliminará <span className="font-medium text-foreground">{primary(porEliminar)}</span>.
              Esta acción no se puede deshacer.
            </>
          )
        }
        confirmLabel={`Eliminar ${singular.toLowerCase()}`}
        onConfirm={() => {
          if (!porEliminar) return
          onDelete(porEliminar)
          toast.success(`${singular} ${genero === 'f' ? 'eliminada' : 'eliminado'}`, {
            description: primary(porEliminar),
          })
        }}
      />
    </div>
  )
}
