'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Briefcase, Building2, ClipboardList, History, LogOut, Tags, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Avatar } from './badges'
import { Logo } from './logo'

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  match: (path: string) => boolean
}

export const NAV_PRINCIPAL: NavItem[] = [
  {
    href: '/',
    label: 'Solicitudes',
    icon: ClipboardList,
    match: (p) => p === '/' || p.startsWith('/solicitudes'),
  },
  { href: '/historial', label: 'Historial', icon: History, match: (p) => p.startsWith('/historial') },
]

export const NAV_ADMIN: NavItem[] = [
  { href: '/rubros', label: 'Rubros', icon: Tags, match: (p) => p.startsWith('/rubros') },
  { href: '/empresas', label: 'Empresas', icon: Building2, match: (p) => p.startsWith('/empresas') },
  { href: '/empleos', label: 'Empleos', icon: Briefcase, match: (p) => p.startsWith('/empleos') },
  { href: '/usuarios', label: 'Usuarios', icon: Users, match: (p) => p.startsWith('/usuarios') },
]

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const pathname = usePathname()
  const active = item.match(pathname)
  const Icon = item.icon
  return (
    <li>
      <Link
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'group relative flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none',
          active
            ? 'bg-sidebar-accent text-sidebar-accent-foreground'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )}
      >
        {active && (
          <span
            className="absolute top-1/2 -left-3 h-4 w-0.5 -translate-y-1/2 rounded-r-full bg-primary"
            aria-hidden="true"
          />
        )}
        <Icon
          className={cn(
            'size-4 shrink-0',
            active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground',
          )}
          aria-hidden="true"
        />
        {item.label}
      </Link>
    </li>
  )
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { usuarioActual } = useStore()
  const router = useRouter()

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="flex h-14 shrink-0 items-center px-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="rounded-md focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none"
          aria-label="Bitácora, ir a solicitudes"
        >
          <Logo />
        </Link>
      </div>

      <nav aria-label="Navegación principal" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4">
        <ul className="flex flex-col gap-0.5">
          {NAV_PRINCIPAL.map((item) => (
            <NavLink key={item.href} item={item} onNavigate={onNavigate} />
          ))}
        </ul>
        <div className="flex flex-col gap-1.5">
          <h2 className="px-2.5 text-[11px] font-medium tracking-wider text-muted-foreground/80 uppercase">
            Administración
          </h2>
          <ul className="flex flex-col gap-0.5">
            {NAV_ADMIN.map((item) => (
              <NavLink key={item.href} item={item} onNavigate={onNavigate} />
            ))}
          </ul>
        </div>
      </nav>

      <div className="flex shrink-0 items-center gap-2.5 border-t border-sidebar-border px-3 py-3">
        <Avatar nombre={usuarioActual.nombre} size="md" />
        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="truncate text-sm font-medium text-foreground">{usuarioActual.nombre}</span>
          <span className="truncate text-xs text-muted-foreground">{usuarioActual.rol}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            onNavigate?.()
            toast.success('Sesión cerrada correctamente')
            router.push('/login')
          }}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none"
        >
          <LogOut className="size-4" aria-hidden="true" />
          <span className="sr-only">Cerrar sesión</span>
        </button>
      </div>
    </div>
  )
}
