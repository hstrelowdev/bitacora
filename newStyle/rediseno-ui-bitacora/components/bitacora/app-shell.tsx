'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ChevronRight, Menu } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { codigoSolicitud } from '@/lib/format'
import { SidebarContent } from './sidebar'

interface Crumb {
  label: string
  href?: string
}

const ADMIN_LABELS: Record<string, string> = {
  rubros: 'Rubros',
  empresas: 'Empresas',
  empleos: 'Empleos',
  usuarios: 'Usuarios',
}

function crumbsFor(pathname: string): Crumb[] {
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length === 0) return [{ label: 'Solicitudes' }]
  const [first, second] = parts
  if (first === 'solicitudes') {
    const base = { label: 'Solicitudes', href: '/' }
    if (second === 'nueva') return [base, { label: 'Nueva solicitud' }]
    if (second) return [base, { label: codigoSolicitud(Number(second)) }]
    return [{ label: 'Solicitudes' }]
  }
  if (first === 'historial') return [{ label: 'Historial' }]
  if (ADMIN_LABELS[first]) return [{ label: 'Administración' }, { label: ADMIN_LABELS[first] }]
  return [{ label: first }]
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Ruta de navegación" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-1.5 text-sm">
        {items.map((c, i) => {
          const last = i === items.length - 1
          return (
            <li key={`${c.label}-${i}`} className="flex min-w-0 items-center gap-1.5">
              {c.href && !last ? (
                <Link
                  href={c.href}
                  className="truncate rounded text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none"
                >
                  {c.label}
                </Link>
              ) : (
                <span
                  className={last ? 'truncate font-medium text-foreground' : 'truncate text-muted-foreground'}
                  aria-current={last ? 'page' : undefined}
                >
                  {c.label}
                </span>
              )}
              {!last && (
                <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/60" aria-hidden="true" />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-dvh bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-sidebar-border lg:block">
        <SidebarContent />
      </aside>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 max-w-[85vw] gap-0 p-0 sm:max-w-72">
          <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
          <SheetDescription className="sr-only">Secciones de Bitácora</SheetDescription>
          <SidebarContent onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-h-dvh flex-col lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="-ml-1.5 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none lg:hidden"
            aria-label="Abrir menú"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <Breadcrumbs items={crumbsFor(pathname)} />
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
