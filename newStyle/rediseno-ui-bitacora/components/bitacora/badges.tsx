import { estadoLabel, iniciales, prioridadLabel } from '@/lib/format'
import type { Estado, Prioridad } from '@/lib/types'
import { cn } from '@/lib/utils'

const estadoStyles: Record<Estado, { chip: string; dot: string }> = {
  pendiente: { chip: 'bg-warning/10 text-warning-strong ring-warning/20', dot: 'bg-warning' },
  en_proceso: { chip: 'bg-info/10 text-info-strong ring-info/20', dot: 'bg-info' },
  terminada: { chip: 'bg-success/10 text-success-strong ring-success/20', dot: 'bg-success' },
}

export function StatusBadge({ estado, className }: { estado: Estado; className?: string }) {
  const s = estadoStyles[estado]
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        s.chip,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', s.dot)} aria-hidden="true" />
      {estadoLabel(estado)}
    </span>
  )
}

const prioridadStyles: Record<Prioridad, { bars: number; color: string; text: string }> = {
  alta: { bars: 3, color: 'fill-destructive', text: 'text-destructive-strong' },
  media: { bars: 2, color: 'fill-warning', text: 'text-warning-strong' },
  baja: { bars: 1, color: 'fill-muted-foreground', text: 'text-muted-foreground' },
}

export function PriorityIcon({ prioridad, className }: { prioridad: Prioridad; className?: string }) {
  const s = prioridadStyles[prioridad]
  return (
    <svg viewBox="0 0 14 14" className={cn('size-3.5 shrink-0', className)} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={1 + i * 4.5}
          y={9 - i * 3.5}
          width="3"
          height={4 + i * 3.5}
          rx="1"
          className={i < s.bars ? s.color : 'fill-border'}
        />
      ))}
    </svg>
  )
}

export function PriorityBadge({ prioridad, className }: { prioridad: Prioridad; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap',
        prioridadStyles[prioridad].text,
        className,
      )}
    >
      <PriorityIcon prioridad={prioridad} />
      {prioridadLabel(prioridad)}
    </span>
  )
}

const avatarTones = [
  'bg-primary-soft text-primary-hover',
  'bg-success/10 text-success-strong',
  'bg-warning/10 text-warning-strong',
  'bg-info/10 text-info-strong',
  'bg-muted text-foreground',
]

function toneFor(nombre: string) {
  let h = 0
  for (const c of nombre) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return avatarTones[h % avatarTones.length]
}

export function Avatar({
  nombre,
  size = 'sm',
  className,
}: {
  nombre: string
  size?: 'xs' | 'sm' | 'md'
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none',
        size === 'xs' && 'size-5 text-[10px]',
        size === 'sm' && 'size-6 text-[11px]',
        size === 'md' && 'size-8 text-xs',
        toneFor(nombre),
        className,
      )}
    >
      {iniciales(nombre)}
    </span>
  )
}

export function Assignee({ nombre }: { nombre?: string }) {
  if (!nombre) {
    return (
      <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <span
          className="size-6 shrink-0 rounded-full border border-dashed border-slate-300"
          aria-hidden="true"
        />
        Sin asignar
      </span>
    )
  }
  return (
    <span className="inline-flex min-w-0 items-center gap-2 text-sm text-foreground">
      <Avatar nombre={nombre} />
      <span className="truncate">{nombre}</span>
    </span>
  )
}
