import type { Metadata } from 'next'
import { EmpresasView } from '@/components/admin/admin-views'

export const metadata: Metadata = { title: 'Empresas' }

export default function Page() {
  return <EmpresasView />
}
