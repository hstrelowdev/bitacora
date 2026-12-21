import type { Metadata } from 'next'
import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = { title: 'Iniciar sesión' }

export default function Page() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-12">
      <LoginForm />
    </main>
  )
}
