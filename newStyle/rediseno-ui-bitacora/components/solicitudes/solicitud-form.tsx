'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Lock, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import { Panel } from '@/components/bitacora/data-table'
import { Alert, ConfirmationDialog } from '@/components/bitacora/feedback'
import {
  DateInput,
  Field,
  fieldA11y,
  Input,
  Select,
  Textarea,
} from '@/components/bitacora/form-controls'
import { ESTADOS, formatFecha, HOY, PRIORIDADES } from '@/lib/format'
import { useStore, type SolicitudInput } from '@/lib/store'
import type { Estado, Prioridad, Solicitud } from '@/lib/types'

type Errores = Partial<Record<keyof SolicitudInput, string>>

function validar(d: SolicitudInput): Errores {
  const e: Errores = {}
  if (!d.titulo.trim()) e.titulo = 'Ingresa un título para la solicitud.'
  else if (d.titulo.trim().length < 5) e.titulo = 'El título debe tener al menos 5 caracteres.'
  if (!d.descripcion.trim()) e.descripcion = 'Describe el trabajo solicitado.'
  if (!d.fecha) e.fecha = 'Selecciona la fecha de la solicitud.'
  else if (d.fecha > HOY) e.fecha = 'La fecha no puede ser posterior a hoy.'
  if (!d.solicitante.trim()) e.solicitante = 'Indica quién realiza la solicitud.'
  if (!d.empleoId) e.empleoId = 'Selecciona el empleo asociado.'
  if (d.estado !== 'pendiente' && !d.asignadoId)
    e.asignadoId = 'Asigna un responsable para cambiar el estado.'
  return e
}

function Section({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <Panel>
      <div className="border-b border-border px-5 py-4">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="grid gap-5 p-5 md:grid-cols-2">{children}</div>
    </Panel>
  )
}

export function SolicitudForm({ solicitud }: { solicitud?: Solicitud }) {
  const router = useRouter()
  const { crearSolicitud, actualizarSolicitud, eliminarSolicitud, usuarios, empleos, empresas } =
    useStore()
  const [data, setData] = useState<SolicitudInput>(() => ({
    fecha: solicitud?.fecha ?? HOY,
    titulo: solicitud?.titulo ?? '',
    descripcion: solicitud?.descripcion ?? '',
    empleoId: solicitud?.empleoId ?? '',
    solicitante: solicitud?.solicitante ?? '',
    prioridad: solicitud?.prioridad ?? 'media',
    estado: solicitud?.estado ?? 'pendiente',
    asignadoId: solicitud?.asignadoId,
  }))
  const [errores, setErrores] = useState<Errores>({})
  const [enviado, setEnviado] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [confirmar, setConfirmar] = useState(false)

  const set = <K extends keyof SolicitudInput>(k: K, v: SolicitudInput[K]) => {
    const next = { ...data, [k]: v }
    setData(next)
    if (enviado) setErrores(validar(next))
  }

  const fechaCierre =
    data.estado === 'terminada' ? (solicitud?.fechaCierre ?? HOY) : undefined
  const totalErrores = Object.keys(errores).length

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setEnviado(true)
    const errs = validar(data)
    setErrores(errs)
    if (Object.keys(errs).length) {
      const primero = Object.keys(errs)[0]
      document.getElementById(primero)?.focus()
      return
    }
    setGuardando(true)
    const limpio = { ...data, titulo: data.titulo.trim(), solicitante: data.solicitante.trim() }
    window.setTimeout(() => {
      if (solicitud) {
        actualizarSolicitud(solicitud.id, limpio)
        toast.success('Cambios guardados', { description: limpio.titulo })
      } else {
        crearSolicitud(limpio)
        toast.success('Solicitud creada', { description: limpio.titulo })
      }
      router.push('/')
    }, 350)
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {totalErrores > 0 && (
        <Alert variant="error" title="No se pudo guardar la solicitud">
          Revisa {totalErrores === 1 ? 'el campo marcado' : `los ${totalErrores} campos marcados`}{' '}
          antes de continuar.
        </Alert>
      )}

      <Section
        title="Información general"
        description="Describe el trabajo solicitado y a qué empleo corresponde."
      >
        <Field label="Título" htmlFor="titulo" required error={errores.titulo} className="md:col-span-2">
          <Input
            {...fieldA11y('titulo', errores.titulo)}
            value={data.titulo}
            maxLength={120}
            placeholder="Ej. Reparación de equipo de climatización"
            onChange={(e) => set('titulo', e.target.value)}
          />
        </Field>
        <Field
          label="Descripción"
          htmlFor="descripcion"
          required
          error={errores.descripcion}
          className="md:col-span-2"
        >
          <Textarea
            {...fieldA11y('descripcion', errores.descripcion)}
            value={data.descripcion}
            maxLength={1000}
            placeholder="Detalla el problema, la ubicación y cualquier información relevante para el equipo."
            onChange={(e) => set('descripcion', e.target.value)}
          />
        </Field>
        <Field label="Fecha de solicitud" htmlFor="fecha" required error={errores.fecha}>
          <DateInput
            {...fieldA11y('fecha', errores.fecha)}
            value={data.fecha}
            max={HOY}
            onChange={(e) => set('fecha', e.target.value)}
          />
        </Field>
        <Field label="Solicitante" htmlFor="solicitante" required error={errores.solicitante}>
          <Input
            {...fieldA11y('solicitante', errores.solicitante)}
            value={data.solicitante}
            autoComplete="name"
            placeholder="Nombre de quien solicita"
            onChange={(e) => set('solicitante', e.target.value)}
          />
        </Field>
        <Field
          label="Empleo asociado"
          htmlFor="empleoId"
          required
          error={errores.empleoId}
          hint="El empleo determina la empresa y el rubro de la solicitud."
          className="md:col-span-2"
        >
          <Select
            {...fieldA11y('empleoId', errores.empleoId)}
            value={data.empleoId}
            onChange={(e) => set('empleoId', e.target.value)}
          >
            <option value="">Selecciona un empleo</option>
            {empresas.items.map((emp) => {
              const lista = empleos.items.filter((j) => j.empresaId === emp.id)
              if (!lista.length) return null
              return (
                <optgroup key={emp.id} label={emp.nombre}>
                  {lista.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.nombre}
                    </option>
                  ))}
                </optgroup>
              )
            })}
          </Select>
        </Field>
      </Section>

      <Section
        title="Clasificación y seguimiento"
        description="Define la prioridad, el estado actual y la persona responsable."
      >
        <Field label="Prioridad" htmlFor="prioridad" required>
          <Select
            {...fieldA11y('prioridad')}
            value={data.prioridad}
            onChange={(e) => set('prioridad', e.target.value as Prioridad)}
          >
            {PRIORIDADES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Estado" htmlFor="estado" required>
          <Select
            {...fieldA11y('estado')}
            value={data.estado}
            onChange={(e) => set('estado', e.target.value as Estado)}
          >
            {ESTADOS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Asignado a" htmlFor="asignadoId" error={errores.asignadoId}>
          <Select
            {...fieldA11y('asignadoId', errores.asignadoId)}
            value={data.asignadoId ?? ''}
            onChange={(e) => set('asignadoId', e.target.value || undefined)}
          >
            <option value="">Sin asignar</option>
            {usuarios.items
              .filter((u) => u.activo || u.id === data.asignadoId)
              .map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nombre}
                </option>
              ))}
          </Select>
        </Field>
        <Field
          label="Fecha de cierre"
          htmlFor="fechaCierre"
          hint="Se registra automáticamente al marcar la solicitud como terminada."
        >
          <div className="relative">
            <Input
              id="fechaCierre"
              readOnly
              value={fechaCierre ? formatFecha(fechaCierre) : ''}
              placeholder="Sin cerrar"
              aria-describedby="fechaCierre-hint"
              className="pr-8 tabular-nums"
            />
            <Lock
              className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        </Field>
      </Section>

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        {solicitud ? (
          <Button
            type="button"
            variant="ghost"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive-strong sm:-ml-2.5"
            onClick={() => setConfirmar(true)}
          >
            <Trash2 aria-hidden="true" />
            Eliminar solicitud
          </Button>
        ) : (
          <span className="hidden sm:block" />
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Link href="/" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            Cancelar
          </Link>
          <Button type="submit" size="lg" disabled={guardando}>
            {guardando ? 'Guardando…' : solicitud ? 'Guardar cambios' : 'Guardar solicitud'}
          </Button>
        </div>
      </div>

      {solicitud && (
        <ConfirmationDialog
          open={confirmar}
          onOpenChange={setConfirmar}
          title="¿Eliminar solicitud?"
          description={
            <>
              Se eliminará <span className="font-medium text-foreground">{solicitud.titulo}</span> y
              su historial dejará de estar disponible desde esta vista. Esta acción no se puede deshacer.
            </>
          }
          confirmLabel="Eliminar solicitud"
          onConfirm={() => {
            eliminarSolicitud(solicitud.id)
            toast.success('Solicitud eliminada', { description: solicitud.titulo })
            router.push('/')
          }}
        />
      )}
    </form>
  )
}
