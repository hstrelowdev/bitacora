import { NotebookTabs } from 'lucide-react'
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs',
        className,
      )}
      aria-hidden="true"
    >
      <NotebookTabs className="size-4.5" strokeWidth={2.25} />
    </span>
  )
}

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark />
      <div className="flex min-w-0 flex-col leading-tight">
        <span className="text-sm font-semibold tracking-tight text-foreground">Bitácora</span>
        <span className="text-xs text-muted-foreground">Gestión de solicitudes</span>
      </div>
    </div>
  )
}
