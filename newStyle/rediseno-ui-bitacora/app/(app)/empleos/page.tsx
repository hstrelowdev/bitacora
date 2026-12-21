import type { Metadata } from 'next'
import { EmpleosView } from '@/components/admin/admin-views'

export const metadata: Metadata = { title: 'Empleos' }

export default function Page() {
  return <EmpleosView />
}
