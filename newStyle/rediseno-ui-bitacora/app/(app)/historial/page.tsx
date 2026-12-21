import type { Metadata } from 'next'
import { HistorialView } from '@/components/historial/historial-view'

export const metadata: Metadata = { title: 'Historial' }

export default function Page() {
  return <HistorialView />
}
