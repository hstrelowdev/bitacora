import type { Metadata } from 'next'
import { PageHeader } from '@/components/bitacora/page-header'
import { SolicitudForm } from '@/components/solicitudes/solicitud-form'

export const metadata: Metadata = { title: 'Nueva solicitud' }

export default function Page() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        title="Nueva solicitud"
        description="Registra una solicitud de trabajo para asignarla y hacer su seguimiento."
      />
      <SolicitudForm />
    </div>
  )
}
