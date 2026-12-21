'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { ahoraISO, HOY } from './format'
import {
  empleosIniciales,
  empresasIniciales,
  historialInicial,
  rubrosIniciales,
  solicitudesIniciales,
  USUARIO_ACTUAL_ID,
  usuariosIniciales,
} from './mock-data'
import type {
  CampoHistorial,
  Empleo,
  Empresa,
  EventoHistorial,
  Rubro,
  Solicitud,
  Usuario,
} from './types'

export type SolicitudInput = Omit<Solicitud, 'id' | 'fechaCierre'>

type Coleccion<T> = {
  items: T[]
  crear: (data: Omit<T, 'id'>) => void
  actualizar: (id: string, data: Omit<T, 'id'>) => void
  eliminar: (id: string) => void
}

interface StoreValue {
  usuarioActual: Usuario
  solicitudes: Solicitud[]
  historial: EventoHistorial[]
  crearSolicitud: (data: SolicitudInput) => Solicitud
  actualizarSolicitud: (id: number, data: SolicitudInput) => void
  eliminarSolicitud: (id: number) => void
  rubros: Coleccion<Rubro>
  empresas: Coleccion<Empresa>
  empleos: Coleccion<Empleo>
  usuarios: Coleccion<Usuario>
}

const StoreContext = createContext<StoreValue | null>(null)

const CAMPOS_AUDITADOS: CampoHistorial[] = [
  'titulo',
  'descripcion',
  'fecha',
  'solicitante',
  'empleoId',
  'prioridad',
  'estado',
  'asignadoId',
]

function useColeccion<T extends { id: string }>(iniciales: T[], prefijo: string): Coleccion<T> {
  const [items, setItems] = useState(iniciales)
  const crear = useCallback(
    (data: Omit<T, 'id'>) =>
      setItems((prev) => [{ ...(data as T), id: `${prefijo}${Date.now()}` }, ...prev]),
    [prefijo],
  )
  const actualizar = useCallback(
    (id: string, data: Omit<T, 'id'>) =>
      setItems((prev) => prev.map((it) => (it.id === id ? { ...(data as T), id } : it))),
    [],
  )
  const eliminar = useCallback(
    (id: string) => setItems((prev) => prev.filter((it) => it.id !== id)),
    [],
  )
  return useMemo(() => ({ items, crear, actualizar, eliminar }), [items, crear, actualizar, eliminar])
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [solicitudes, setSolicitudes] = useState(solicitudesIniciales)
  const [historial, setHistorial] = useState(historialInicial)
  const rubros = useColeccion(rubrosIniciales, 'r')
  const empresas = useColeccion(empresasIniciales, 'e')
  const empleos = useColeccion(empleosIniciales, 'j')
  const usuarios = useColeccion(usuariosIniciales, 'u')

  const usuarioActual =
    usuarios.items.find((u) => u.id === USUARIO_ACTUAL_ID) ?? usuariosIniciales[0]

  const registrar = useCallback((eventos: Omit<EventoHistorial, 'id' | 'usuarioId' | 'fecha'>[]) => {
    const fecha = ahoraISO()
    setHistorial((prev) => [
      ...prev,
      ...eventos.map((e, i) => ({
        ...e,
        id: `h${Date.now()}-${i}`,
        usuarioId: USUARIO_ACTUAL_ID,
        fecha,
      })),
    ])
  }, [])

  const crearSolicitud = useCallback(
    (data: SolicitudInput) => {
      const id = Math.max(0, ...solicitudes.map((s) => s.id)) + 1
      const nueva: Solicitud = {
        ...data,
        id,
        fechaCierre: data.estado === 'terminada' ? HOY : undefined,
      }
      setSolicitudes((prev) => [nueva, ...prev])
      registrar([{ solicitudId: id, solicitudTitulo: data.titulo, accion: 'creo' }])
      return nueva
    },
    [solicitudes, registrar],
  )

  const actualizarSolicitud = useCallback(
    (id: number, data: SolicitudInput) => {
      const actual = solicitudes.find((s) => s.id === id)
      if (!actual) return
      const fechaCierre =
        data.estado === 'terminada' ? (actual.fechaCierre ?? HOY) : undefined
      const cambios = CAMPOS_AUDITADOS.filter(
        (campo) => (actual[campo] ?? '') !== (data[campo] ?? ''),
      ).map((campo) => ({
        solicitudId: id,
        solicitudTitulo: data.titulo,
        accion: 'cambio' as const,
        campo,
        anterior: String(actual[campo] ?? ''),
        nuevo: String(data[campo] ?? ''),
      }))
      setSolicitudes((prev) => prev.map((s) => (s.id === id ? { ...data, id, fechaCierre } : s)))
      if (cambios.length) registrar(cambios)
    },
    [solicitudes, registrar],
  )

  const eliminarSolicitud = useCallback(
    (id: number) => {
      const actual = solicitudes.find((s) => s.id === id)
      setSolicitudes((prev) => prev.filter((s) => s.id !== id))
      if (actual) registrar([{ solicitudId: id, solicitudTitulo: actual.titulo, accion: 'elimino' }])
    },
    [solicitudes, registrar],
  )

  const value: StoreValue = {
    usuarioActual,
    solicitudes,
    historial,
    crearSolicitud,
    actualizarSolicitud,
    eliminarSolicitud,
    rubros,
    empresas,
    empleos,
    usuarios,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore debe usarse dentro de StoreProvider')
  return ctx
}

export function useLookups() {
  const { usuarios, empleos, empresas, rubros } = useStore()
  return useMemo(() => {
    const usuario = (id?: string) => usuarios.items.find((u) => u.id === id)
    const empleo = (id?: string) => empleos.items.find((e) => e.id === id)
    const empresa = (id?: string) => empresas.items.find((e) => e.id === id)
    const rubro = (id?: string) => rubros.items.find((r) => r.id === id)
    return { usuario, empleo, empresa, rubro }
  }, [usuarios.items, empleos.items, empresas.items, rubros.items])
}
