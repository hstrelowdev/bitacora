import type { Metadata } from 'next'
import { UsuariosView } from '@/components/admin/admin-views'

export const metadata: Metadata = { title: 'Usuarios' }

export default function Page() {
  return <UsuariosView />
}
