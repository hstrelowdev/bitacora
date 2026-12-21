import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Panel({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('overflow-hidden rounded-lg border border-border bg-card shadow-xs', className)}
      {...props}
    />
  )
}

export function Table({ className, ...props }: React.ComponentProps<'table'>) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn('w-full border-collapse text-left text-sm', className)} {...props} />
    </div>
  )
}

export function Th({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      scope="col"
      className={cn(
        'h-9 border-b border-border bg-background/60 px-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-4 last:pr-4',
        className,
      )}
      {...props}
    />
  )
}

export function Tr({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      className={cn(
        'border-b border-border transition-colors duration-150 last:border-b-0 hover:bg-background',
        className,
      )}
      {...props}
    />
  )
}

export function Td({ className, ...props }: React.ComponentProps<'td'>) {
  return <td className={cn('px-3 py-2.5 align-middle first:pl-4 last:pr-4', className)} {...props} />
}

export const PAGE_SIZE = 10

export function paginate<T>(items: T[], page: number, size = PAGE_SIZE) {
  return items.slice((page - 1) * size, page * size)
}

export function Pagination({
  page,
  total,
  onPageChange,
  noun,
  size = PAGE_SIZE,
}: {
  page: number
  total: number
  onPageChange: (page: number) => void
  noun: string
  size?: number
}) {
  const pages = Math.max(1, Math.ceil(total / size))
  const from = total === 0 ? 0 : (page - 1) * size + 1
  const to = Math.min(page * size, total)

  return (
    <nav
      aria-label="Paginación"
      className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Mostrando <span className="font-medium text-foreground tabular-nums">{from}</span> a{' '}
        <span className="font-medium text-foreground tabular-nums">{to}</span> de{' '}
        <span className="font-medium text-foreground tabular-nums">{total}</span> {noun}
      </p>
      <div className="flex items-center gap-1">
        <PageButton
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Página anterior"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </PageButton>
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
          <PageButton
            key={p}
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
            aria-label={`Página ${p}`}
            className={cn(
              p === page &&
                'border-primary/30 bg-primary-soft text-primary-hover hover:bg-primary-soft',
            )}
          >
            {p}
          </PageButton>
        ))}
        <PageButton
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
          aria-label="Página siguiente"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </PageButton>
      </div>
    </nav>
  )
}

function PageButton({ className, ...props }: React.ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex size-8 items-center justify-center rounded-md border border-transparent text-sm font-medium text-muted-foreground tabular-nums transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40',
        className,
      )}
      {...props}
    />
  )
}
