'use client'

import { Briefcase, Building2, Tags, Users } from 'lucide-react'
import { Avatar } from '@/components/bitacora/badges'
import { useLookups, useStore } from '@/lib/store'
import type { Empleo, Empresa, Rol, Rubro, Usuario } from '@/lib/types'
import { cn } from '@/lib/utils'
import { EntityManager } from './entity-manager'

const RUT_RE = /^\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]$/

function Pill({ children, tone = 'muted' }: { children: React.ReactNode; tone?: 'muted' | 'primary' | 'success' }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full px-2 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        tone === 'muted' && 'bg-muted text-muted-foreground ring-border',
        tone === 'primary' && 'bg-primary-soft text-primary-hover ring-primary/15',
        tone === 'success' && 'bg-success/10 text-success-strong ring-success/20',
      )}
    >
      {children}
    </span>
  )
}

export function RubrosView() {
  const { rubros, empresas } = useStore()
  const contar = (r: Rubro) => empresas.items.filter((e) => e.rubroId === r.id).length
  return (
    <EntityManager<Rubro>
      title="Rubros"
      description="Categorías que agrupan a las empresas según su actividad."
      singular="Rubro"
      plural="Rubros"
      icon={Tags}
      items={rubros.items}
      primary={(r) => r.nombre}
      searchText={(r) => `${r.nombre} ${r.descripcion}`}
      columns={[
        { header: 'Nombre', cell: (r) => <span className="font-medium text-foreground">{r.nombre}</span>, className: 'w-48' },
        { header: 'Descripción', cell: (r) => <span className="text-muted-foreground">{r.descripcion}</span>, secondary: true },
        {
          header: 'Empresas',
          cell: (r) => <span className="text-foreground tabular-nums">{contar(r)}</span>,
          className: 'w-28',
        },
      ]}
      fields={[
        { name: 'nombre', label: 'Nombre', required: true, placeholder: 'Ej. Minería' },
        { name: 'descripcion', label: 'Descripción', type: 'textarea', placeholder: 'Describe brevemente el rubro' },
      ]}
      empty={{ nombre: '', descripcion: '' }}
      toValues={(r) => ({ nombre: r.nombre, descripcion: r.descripcion })}
      onCreate={(v) => rubros.crear(v as Omit<Rubro, 'id'>)}
      onUpdate={(id, v) => rubros.actualizar(id, v as Omit<Rubro, 'id'>)}
      onDelete={(r) => rubros.eliminar(r.id)}
      canDelete={(r) =>
        contar(r) ? `Tiene ${contar(r)} empresa(s) asociada(s). Reasígnalas antes de eliminarlo.` : undefined
      }
    />
  )
}

export function EmpresasView() {
  const { empresas, rubros, empleos } = useStore()
  const { rubro } = useLookups()
  const contar = (e: Empresa) => empleos.items.filter((j) => j.empresaId === e.id).length
  return (
    <EntityManager<Empresa>
      title="Empresas"
      description="Empresas clientes y su rubro asociado."
      singular="Empresa"
      plural="Empresas"
      genero="f"
      icon={Building2}
      items={empresas.items}
      primary={(e) => e.nombre}
      searchText={(e) => `${e.nombre} ${e.rut} ${rubro(e.rubroId)?.nombre ?? ''}`}
      columns={[
        { header: 'Nombre', cell: (e) => <span className="font-medium text-foreground">{e.nombre}</span> },
        {
          header: 'RUT',
          cell: (e) => <span className="font-mono text-xs text-muted-foreground">{e.rut}</span>,
          className: 'w-36',
          secondary: true,
        },
        { header: 'Rubro', cell: (e) => <Pill>{rubro(e.rubroId)?.nombre ?? 'Sin rubro'}</Pill>, className: 'w-40' },
        { header: 'Empleos', cell: (e) => <span className="tabular-nums">{contar(e)}</span>, className: 'w-24' },
      ]}
      fields={[
        { name: 'nombre', label: 'Nombre', required: true, placeholder: 'Razón social' },
        {
          name: 'rut',
          label: 'RUT',
          required: true,
          placeholder: '76.123.456-7',
          hint: 'Formato chileno, con guion y dígito verificador.',
          validate: (v) => (RUT_RE.test(v) ? undefined : 'Ingresa un RUT válido, por ejemplo 76.123.456-7.'),
        },
        {
          name: 'rubroId',
          label: 'Rubro',
          type: 'select',
          required: true,
          options: rubros.items.map((r) => ({ value: r.id, label: r.nombre })),
        },
      ]}
      empty={{ nombre: '', rut: '', rubroId: '' }}
      toValues={(e) => ({ nombre: e.nombre, rut: e.rut, rubroId: e.rubroId })}
      onCreate={(v) => empresas.crear(v as Omit<Empresa, 'id'>)}
      onUpdate={(id, v) => empresas.actualizar(id, v as Omit<Empresa, 'id'>)}
      onDelete={(e) => empresas.eliminar(e.id)}
      canDelete={(e) =>
        contar(e) ? `Tiene ${contar(e)} empleo(s) asociado(s). Elimínalos o reasígnalos primero.` : undefined
      }
    />
  )
}

export function EmpleosView() {
  const { empleos, empresas, solicitudes } = useStore()
  const { empresa, rubro } = useLookups()
  const contar = (j: Empleo) => solicitudes.filter((s) => s.empleoId === j.id).length
  return (
    <EntityManager<Empleo>
      title="Empleos"
      description="Faenas, obras o sedes donde se ejecutan los trabajos solicitados."
      singular="Empleo"
      plural="Empleos"
      icon={Briefcase}
      items={empleos.items}
      primary={(j) => j.nombre}
      searchText={(j) => `${j.nombre} ${empresa(j.empresaId)?.nombre ?? ''}`}
      columns={[
        { header: 'Nombre', cell: (j) => <span className="font-medium text-foreground">{j.nombre}</span> },
        { header: 'Empresa', cell: (j) => empresa(j.empresaId)?.nombre ?? '—', secondary: true },
        {
          header: 'Rubro',
          cell: (j) => <Pill>{rubro(empresa(j.empresaId)?.rubroId)?.nombre ?? '—'}</Pill>,
          className: 'w-40',
        },
        { header: 'Solicitudes', cell: (j) => <span className="tabular-nums">{contar(j)}</span>, className: 'w-28' },
      ]}
      fields={[
        { name: 'nombre', label: 'Nombre', required: true, placeholder: 'Ej. Faena Sierra Gorda' },
        {
          name: 'empresaId',
          label: 'Empresa',
          type: 'select',
          required: true,
          options: empresas.items.map((e) => ({ value: e.id, label: e.nombre })),
        },
      ]}
      empty={{ nombre: '', empresaId: '' }}
      toValues={(j) => ({ nombre: j.nombre, empresaId: j.empresaId })}
      onCreate={(v) => empleos.crear(v as Omit<Empleo, 'id'>)}
      onUpdate={(id, v) => empleos.actualizar(id, v as Omit<Empleo, 'id'>)}
      onDelete={(j) => empleos.eliminar(j.id)}
      canDelete={(j) =>
        contar(j) ? `Tiene ${contar(j)} solicitud(es) asociada(s).` : undefined
      }
    />
  )
}

export function UsuariosView() {
  const { usuarios, solicitudes, usuarioActual } = useStore()
  const roles: Rol[] = ['Administrador', 'Gestor']
  return (
    <EntityManager<Usuario>
      title="Usuarios"
      description="Personas con acceso a Bitácora y su rol en el sistema."
      singular="Usuario"
      plural="Usuarios"
      icon={Users}
      items={usuarios.items}
      primary={(u) => u.nombre}
      searchText={(u) => `${u.nombre} ${u.email} ${u.rol}`}
      columns={[
        {
          header: 'Nombre',
          cell: (u) => (
            <span className="inline-flex min-w-0 items-center gap-2.5">
              <Avatar nombre={u.nombre} />
              <span className="truncate font-medium text-foreground">{u.nombre}</span>
            </span>
          ),
        },
        { header: 'Correo', cell: (u) => <span className="text-muted-foreground">{u.email}</span>, secondary: true },
        {
          header: 'Rol',
          cell: (u) => <Pill tone={u.rol === 'Administrador' ? 'primary' : 'muted'}>{u.rol}</Pill>,
          className: 'w-36',
        },
        {
          header: 'Estado',
          cell: (u) => (
            <Pill tone={u.activo ? 'success' : 'muted'}>{u.activo ? 'Activo' : 'Inactivo'}</Pill>
          ),
          className: 'w-28',
        },
      ]}
      fields={[
        { name: 'nombre', label: 'Nombre completo', required: true, placeholder: 'Ej. Camila Rojas' },
        { name: 'email', label: 'Correo electrónico', type: 'email', required: true, placeholder: 'nombre@empresa.cl' },
        {
          name: 'rol',
          label: 'Rol',
          type: 'select',
          required: true,
          options: roles.map((r) => ({ value: r, label: r })),
          hint: 'Los administradores pueden gestionar rubros, empresas, empleos y usuarios.',
        },
        { name: 'activo', label: 'Usuario activo', type: 'switch', hint: 'Los usuarios inactivos no pueden iniciar sesión ni recibir asignaciones.' },
      ]}
      empty={{ nombre: '', email: '', rol: 'Gestor', activo: true }}
      toValues={(u) => ({ nombre: u.nombre, email: u.email, rol: u.rol, activo: u.activo })}
      onCreate={(v) => usuarios.crear(v as unknown as Omit<Usuario, 'id'>)}
      onUpdate={(id, v) => usuarios.actualizar(id, v as unknown as Omit<Usuario, 'id'>)}
      onDelete={(u) => usuarios.eliminar(u.id)}
      canDelete={(u) => {
        if (u.id === usuarioActual.id) return 'No puedes eliminar tu propio usuario.'
        const n = solicitudes.filter((s) => s.asignadoId === u.id).length
        return n ? `Tiene ${n} solicitud(es) asignada(s). Reasígnalas o desactiva el usuario.` : undefined
      }}
    />
  )
}
