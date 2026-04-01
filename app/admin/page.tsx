'use client'

import Link from 'next/link'
import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function AdminPage() {
  const router = useRouter()
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    let mounted = true

    async function loadSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!mounted) {
        return
      }

      if (session) {
        router.push('/admin/products')
        return
      }

      setUserEmail(null)
      setCheckingSession(false)
    }

    loadSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) {
        return
      }

      if (session) {
        router.push('/admin/products')
        return
      }

      setUserEmail(null)
      setCheckingSession(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [supabase])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    router.push('/admin/products')
    router.refresh()
  }

  async function handleSignOut() {
    setLoading(true)
    setError(null)

    const { error: signOutError } = await supabase.auth.signOut()

    if (signOutError) {
      setError(signOutError.message)
      setLoading(false)
      return
    }

    setLoading(false)
    router.refresh()
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        padding: '48px 20px 72px',
      }}
    >
      <section
        style={{
          margin: '0 auto',
          maxWidth: 1120,
          display: 'grid',
          gap: 24,
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          alignItems: 'start',
        }}
      >
        <div
          style={{
            padding: 32,
            borderRadius: 32,
            background:
              'linear-gradient(180deg, rgba(255,250,244,0.92) 0%, rgba(246,232,214,0.82) 100%)',
            border: '1px solid rgba(88, 57, 21, 0.14)',
            boxShadow: '0 24px 60px rgba(61, 34, 15, 0.14)',
          }}
        >
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              marginBottom: 28,
              color: '#6d5846',
              fontFamily: 'Arial, Helvetica, sans-serif',
              fontSize: 14,
              textDecoration: 'none',
            }}
          >
            ← Volver al catalogo
          </Link>

          <p
            style={{
              margin: 0,
              color: '#7c3418',
              fontFamily: 'Arial, Helvetica, sans-serif',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
            }}
          >
            Panel admin
          </p>
          <h1
            style={{
              margin: '12px 0 16px',
              fontSize: 'clamp(2.8rem, 7vw, 5rem)',
              lineHeight: 0.95,
              fontWeight: 500,
              letterSpacing: '-0.05em',
            }}
          >
            Acceso comercial
          </h1>
          <p
            style={{
              margin: 0,
              maxWidth: 480,
              color: '#6d5846',
              fontFamily: 'Arial, Helvetica, sans-serif',
              fontSize: 17,
              lineHeight: 1.6,
            }}
          >
            Inicia sesion con un usuario de Supabase Auth para habilitar altas,
            edicion y borrado de productos.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gap: 18,
            padding: 32,
            borderRadius: 32,
            background: 'rgba(255, 250, 244, 0.76)',
            border: '1px solid rgba(88, 57, 21, 0.14)',
            backdropFilter: 'blur(14px)',
            boxShadow: '0 24px 60px rgba(61, 34, 15, 0.14)',
          }}
        >
          {checkingSession ? (
            <p
              style={{
                margin: 0,
                color: '#6d5846',
                fontFamily: 'Arial, Helvetica, sans-serif',
              }}
            >
              Verificando sesion...
            </p>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 18 }}>
              <label
                style={{
                  display: 'grid',
                  gap: 8,
                  fontFamily: 'Arial, Helvetica, sans-serif',
                }}
              >
                <span
                  style={{
                    color: '#6d5846',
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                  }}
                >
                  Email
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  style={{
                    minHeight: 56,
                    padding: '0 16px',
                    borderRadius: 18,
                    border: '1px solid rgba(88, 57, 21, 0.14)',
                    background: '#fffaf4',
                    color: '#20150d',
                    fontFamily: 'Arial, Helvetica, sans-serif',
                    fontSize: 16,
                  }}
                />
              </label>

              <label
                style={{
                  display: 'grid',
                  gap: 8,
                  fontFamily: 'Arial, Helvetica, sans-serif',
                }}
              >
                <span
                  style={{
                    color: '#6d5846',
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                  }}
                >
                  Password
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  style={{
                    minHeight: 56,
                    padding: '0 16px',
                    borderRadius: 18,
                    border: '1px solid rgba(88, 57, 21, 0.14)',
                    background: '#fffaf4',
                    color: '#20150d',
                    fontFamily: 'Arial, Helvetica, sans-serif',
                    fontSize: 16,
                  }}
                />
              </label>

              <button
                type="submit"
                disabled={loading}
                style={{
                  minHeight: 58,
                  border: 0,
                  borderRadius: 999,
                  background: loading ? '#8d7766' : '#20150d',
                  color: '#fffaf4',
                  fontFamily: 'Arial, Helvetica, sans-serif',
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: loading ? 'wait' : 'pointer',
                }}
              >
                {loading ? 'Ingresando...' : 'Iniciar sesion'}
              </button>
            </form>
          )}

          {error && (
            <p
              style={{
                margin: 0,
                padding: 16,
                borderRadius: 18,
                background: 'rgba(182, 84, 45, 0.08)',
                border: '1px solid rgba(182, 84, 45, 0.25)',
                color: '#7c3418',
                fontFamily: 'Arial, Helvetica, sans-serif',
              }}
            >
              Error: {error}
            </p>
          )}
        </div>
      </section>
    </main>
  )
}
