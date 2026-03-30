'use client'

import Link from 'next/link'
import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function NewProductPage() {
  const router = useRouter()
  const supabase = createClient()

  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.from('products').insert([
      {
        name,
        price: Number(price),
        stock: Number(stock)
      }
    ])

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/')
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
            Alta comercial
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
            Nuevo producto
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
            Carga una nueva prenda o accesorio y publicalo directo en la tabla
            <strong> products</strong> de Supabase.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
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
              Nombre
            </span>
            <input
              type="text"
              placeholder="Ej. Campera Solar"
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              Precio
            </span>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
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
              Stock
            </span>
            <input
              type="number"
              placeholder="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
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
            {loading ? 'Guardando...' : 'Guardar producto'}
          </button>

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
        </form>
      </section>
    </main>
  )
}
