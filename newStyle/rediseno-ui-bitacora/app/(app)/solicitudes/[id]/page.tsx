import type { Metadata } from 'next'
import { EditarSolicitudView } from '@/components/solicitudes/editar-solicitud-view'

export const metadata: Metadata = { title: 'Editar solicitud' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <EditarSolicitudView id={Number(id)} />
}
