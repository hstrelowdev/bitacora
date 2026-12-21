import type { Metadata } from 'next'
import { RubrosView } from '@/components/admin/admin-views'

export const metadata: Metadata = { title: 'Rubros' }

export default function Page() {
  return <RubrosView />
}
