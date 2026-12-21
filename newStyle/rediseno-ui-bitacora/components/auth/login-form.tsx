'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/bitacora/feedback'
import { Field, fieldA11y, Input } from '@/components/bitacora/form-controls'
import { LogoMark } from '@/components/bitacora/logo'

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('carlos.gonzalez@bitacora.cl')
  const [password, setPassword] = useState('')
  const [ver, setVer] = useState(false)
  const [errores, setErrores] = useState<{ email?: string; password?: string }>({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [cargando, setCargando] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: typeof errores = {}
    if (!email.trim()) errs.email = 'Ingresa tu correo electrónico.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Ingresa un correo válido.'
    if (!password) errs.password = 'Ingresa tu contraseña.'
    setErrores(errs)
    setErrorGeneral('')
    if (Object.keys(errs).length) return
    setCargando(true)
    window.setTimeout(() => {
      if (password.length < 6) {
        setCargando(false)
        setErrorGeneral('El correo o la contraseña no son correctos. Inténtalo nuevamente.')
        return
      }
      toast.success('Bienvenido de vuelta, Carlos')
      router.push('/')
    }, 600)
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <div className="flex flex-col items-center gap-4 text-center">
        <LogoMark className="size-10" />
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Inicia sesión en Bitácora</h1>
          <p className="text-sm text-muted-foreground">Gestión y seguimiento de solicitudes de trabajo</p>
        </div>
      </div>

      <form
        onSubmit={submit}
        noValidate
        className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6 shadow-xs"
      >
        {errorGeneral && <Alert variant="error">{errorGeneral}</Alert>}
        <Field label="Correo electrónico" htmlFor="email" error={errores.email}>
          <Input
            {...fieldA11y('email', errores.email)}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nombre@empresa.cl"
          />
        </Field>
        <Field label="Contraseña" htmlFor="password" error={errores.password}>
          <div className="relative">
            <Input
              {...fieldA11y('password', errores.password)}
              type={ver ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-9"
            />
            <button
              type="button"
              onClick={() => setVer((v) => !v)}
              className="absolute top-1/2 right-1 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none"
              aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {ver ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </Field>
        <Button type="submit" size="lg" disabled={cargando} className="w-full">
          {cargando && <Loader2 className="animate-spin" aria-hidden="true" />}
          {cargando ? 'Ingresando…' : 'Iniciar sesión'}
        </Button>
      </form>

      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Prototipo de interfaz: usa cualquier contraseña de 6 o más caracteres.
      </p>
    </div>
  )
}
