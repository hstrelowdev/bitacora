'use client'

import { useRef } from 'react'
import type { Estado } from '@/lib/types'
import { cn } from '@/lib/utils'

export type TabValue = 'todas' | Estado

const TABS: { value: TabValue; label: string }[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'pendiente', label: 'Pendientes' },
  { value: 'en_proceso', label: 'En proceso' },
  { value: 'terminada', label: 'Terminadas' },
]

export function StatusTabs({
  value,
  onChange,
  counts,
}: {
  value: TabValue
  onChange: (v: TabValue) => void
  counts: Record<TabValue, number>
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const next = (index + dir + TABS.length) % TABS.length
    refs.current[next]?.focus()
    onChange(TABS[next].value)
  }

  return (
    <div className="-mx-4 overflow-x-auto border-b border-border px-4 sm:mx-0 sm:px-0">
      <div role="tablist" aria-label="Filtrar por estado" className="flex min-w-max gap-5">
        {TABS.map((t, i) => {
          const active = value === t.value
          return (
            <button
              key={t.value}
              ref={(el) => {
                refs.current[i] = el
              }}
              role="tab"
              type="button"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(t.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                'relative -mb-px inline-flex h-10 items-center gap-2 border-b-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:after:absolute focus-visible:after:inset-x-0 focus-visible:after:inset-y-1.5 focus-visible:after:rounded-md focus-visible:after:ring-3 focus-visible:after:ring-primary/20',
                active
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:border-slate-300 hover:text-foreground',
              )}
            >
              {t.label}
              <span
                className={cn(
                  'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-medium tabular-nums',
                  active ? 'bg-primary-soft text-primary-hover' : 'bg-muted text-muted-foreground',
                )}
              >
                {counts[t.value]}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
