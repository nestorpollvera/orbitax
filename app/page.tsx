'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Product = {
  id: string
  name: string
  price: number
  stock: number
}

const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 2,
})

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProducts() {
      try {
        const supabase = createClient()
        const { data, error } = await supabase
          .from('products')
          .select('id, name, price, stock')

        if (error) {
          setError(error.message)
          return
        }

        setProducts((data || []).sort((a, b) => b.stock - a.stock))
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'No se pudieron cargar los productos'
        )
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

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
        }}
      >
        <div
          style={{
            display: 'grid',
            gap: 24,
            alignItems: 'end',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            marginBottom: 32,
          }}
        >
          <div>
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
              Catalogo conectado con Supabase
            </p>
            <h1
              style={{
                margin: '10px 0 12px',
                fontSize: 'clamp(3rem, 8vw, 6rem)',
                fontWeight: 500,
                letterSpacing: '-0.05em',
                lineHeight: 0.94,
              }}
            >
              Orbitax
            </h1>
            <p
              style={{
                maxWidth: 560,
                margin: 0,
                color: '#6d5846',
                fontFamily: 'Arial, Helvetica, sans-serif',
                fontSize: 17,
                lineHeight: 1.6,
              }}
            >
              Prendas y accesorios con stock en tiempo real, servidos desde tu tabla
              <strong> products</strong> en Supabase.
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                marginTop: 24,
              }}
            >
              <Link
                href="/products/new"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 52,
                  padding: '0 20px',
                  borderRadius: 999,
                  background: '#20150d',
                  color: '#fffaf4',
                  fontFamily: 'Arial, Helvetica, sans-serif',
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textDecoration: 'none',
                  textTransform: 'uppercase',
                  boxShadow: '0 18px 30px rgba(32, 21, 13, 0.18)',
                }}
              >
                Cargar producto
              </Link>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  minHeight: 52,
                  padding: '0 18px',
                  borderRadius: 999,
                  border: '1px solid rgba(88, 57, 21, 0.14)',
                  background: 'rgba(255, 250, 244, 0.6)',
                  color: '#6d5846',
                  fontFamily: 'Arial, Helvetica, sans-serif',
                  fontSize: 14,
                }}
              >
                Alta manual desde el panel comercial
              </div>
            </div>
          </div>

          <div
            style={{
              justifySelf: 'end',
              width: '100%',
              maxWidth: 300,
              padding: 24,
              border: '1px solid rgba(88, 57, 21, 0.14)',
              borderRadius: 28,
              background: 'rgba(255, 250, 244, 0.7)',
              backdropFilter: 'blur(14px)',
              boxShadow: '0 24px 60px rgba(61, 34, 15, 0.14)',
              fontFamily: 'Arial, Helvetica, sans-serif',
            }}
          >
            <p style={{ margin: 0, color: '#6d5846', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.16em' }}>
              Estado del catalogo
            </p>
            <p style={{ margin: '14px 0 6px', fontSize: 44, lineHeight: 1, fontWeight: 700 }}>
              {products.length}
            </p>
            <p style={{ margin: 0, color: '#6d5846', fontSize: 15 }}>
              productos visibles para el cliente
            </p>
          </div>
        </div>

        {loading && (
          <div
            style={{
              padding: 24,
              borderRadius: 24,
              background: 'rgba(255, 250, 244, 0.72)',
              border: '1px solid rgba(88, 57, 21, 0.14)',
              fontFamily: 'Arial, Helvetica, sans-serif',
            }}
          >
            Cargando productos...
          </div>
        )}

        {error && (
          <div
            style={{
              padding: 24,
              borderRadius: 24,
              background: 'rgba(182, 84, 45, 0.08)',
              border: '1px solid rgba(182, 84, 45, 0.25)',
              color: '#7c3418',
              fontFamily: 'Arial, Helvetica, sans-serif',
            }}
          >
            Error: {error}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div
            style={{
              padding: 24,
              borderRadius: 24,
              background: 'rgba(255, 250, 244, 0.72)',
              border: '1px solid rgba(88, 57, 21, 0.14)',
              color: '#6d5846',
              fontFamily: 'Arial, Helvetica, sans-serif',
            }}
          >
            No hay productos cargados.
          </div>
        )}

        {!error && products.length > 0 && (
          <div
            style={{
              display: 'grid',
              gap: 18,
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            }}
          >
            {products.map((product) => (
              <article
                key={product.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: 240,
                  padding: 24,
                  borderRadius: 28,
                  background:
                    'linear-gradient(180deg, rgba(255,250,244,0.94) 0%, rgba(246,232,214,0.88) 100%)',
                  border: '1px solid rgba(88, 57, 21, 0.14)',
                  boxShadow: '0 24px 60px rgba(61, 34, 15, 0.14)',
                }}
              >
                <div>
                  <span
                    style={{
                      display: 'inline-flex',
                      padding: '6px 10px',
                      borderRadius: 999,
                      background: 'rgba(182, 84, 45, 0.12)',
                      color: '#7c3418',
                      fontFamily: 'Arial, Helvetica, sans-serif',
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {product.stock > 10 ? 'Disponible' : 'Ultimas unidades'}
                  </span>
                  <h2
                    style={{
                      margin: '18px 0 10px',
                      fontSize: 34,
                      lineHeight: 0.98,
                      fontWeight: 500,
                    }}
                  >
                    {product.name}
                  </h2>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'end',
                    gap: 16,
                  }}
                >
                  <div>
                    <p
                      style={{
                        margin: 0,
                        color: '#6d5846',
                        fontFamily: 'Arial, Helvetica, sans-serif',
                        fontSize: 12,
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                      }}
                    >
                      Precio
                    </p>
                    <p
                      style={{
                        margin: '8px 0 0',
                        fontFamily: 'Arial, Helvetica, sans-serif',
                        fontSize: 28,
                        fontWeight: 700,
                      }}
                    >
                      {currencyFormatter.format(product.price)}
                    </p>
                  </div>

                  <div
                    style={{
                      minWidth: 86,
                      padding: '12px 14px',
                      borderRadius: 18,
                      background: 'rgba(36, 88, 63, 0.1)',
                      textAlign: 'center',
                      fontFamily: 'Arial, Helvetica, sans-serif',
                    }}
                  >
                    <p
                      style={{
                        margin: 0,
                        color: '#24583f',
                        fontSize: 12,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                      }}
                    >
                      Stock
                    </p>
                    <p
                      style={{
                        margin: '6px 0 0',
                        color: '#24583f',
                        fontSize: 22,
                        fontWeight: 700,
                      }}
                    >
                      {product.stock}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
