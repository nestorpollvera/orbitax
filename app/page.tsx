'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Product = {
  id: string
  name: string
  description: string
  image_url: string | null
  price: number
  stock: number
}

const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 2,
})

const placeholderImage =
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80'

export default function Home() {
  const supabase = createClient()

  const [products, setProducts] = useState<Product[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [adminEmail, setAdminEmail] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function loadProducts() {
      const { data, error: productsError } = await supabase
        .from('products')
        .select('id, name, description, image_url, price, stock')

      if (!mounted) {
        return
      }

      if (productsError) {
        setError(productsError.message)
      } else {
        setProducts((data || []).sort((a, b) => b.stock - a.stock))
      }

      setLoading(false)
    }

    async function loadSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!mounted) {
        return
      }

      setAdminEmail(session?.user.email ?? null)
    }

    loadProducts()
    loadSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) {
        return
      }

      setAdminEmail(session?.user.email ?? null)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [supabase])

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
          maxWidth: 1200,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 18,
            flexWrap: 'wrap',
          }}
        >
          <p
            style={{
              margin: 0,
              color: adminEmail ? '#24583f' : '#6d5846',
              fontFamily: 'Arial, Helvetica, sans-serif',
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            {adminEmail ? `Admin activo: ${adminEmail}` : 'Catalogo publico'}
          </p>

          <Link
            href={adminEmail ? '/admin/products' : '/admin'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 46,
              padding: '0 18px',
              borderRadius: 999,
              border: '1px solid rgba(88, 57, 21, 0.14)',
              background: 'rgba(255, 250, 244, 0.6)',
              color: '#20150d',
              fontFamily: 'Arial, Helvetica, sans-serif',
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textDecoration: 'none',
              textTransform: 'uppercase',
            }}
          >
            {adminEmail ? 'Panel admin' : 'Login admin'}
          </Link>
        </div>

        <div
          style={{
            display: 'grid',
            gap: 24,
            alignItems: 'end',
            gridTemplateColumns: 'minmax(0, 1.5fr) minmax(280px, 320px)',
            marginBottom: 32,
          }}
        >
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              padding: '36px clamp(24px, 4vw, 44px)',
              borderRadius: 36,
              background:
                'linear-gradient(135deg, rgba(32,21,13,0.96) 0%, rgba(74,41,20,0.92) 48%, rgba(182,84,45,0.76) 100%)',
              color: '#fffaf4',
              boxShadow: '0 28px 70px rgba(61, 34, 15, 0.18)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 'auto -10% -30% auto',
                width: 260,
                height: 260,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.08)',
                filter: 'blur(8px)',
              }}
            />
            <p
              style={{
                position: 'relative',
                margin: 0,
                color: 'rgba(255, 250, 244, 0.76)',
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
                position: 'relative',
                margin: '12px 0 14px',
                fontSize: 'clamp(3.2rem, 8vw, 6rem)',
                fontWeight: 500,
                letterSpacing: '-0.05em',
                lineHeight: 0.9,
              }}
            >
              Orbitax
            </h1>
            <p
              style={{
                position: 'relative',
                maxWidth: 620,
                margin: 0,
                color: 'rgba(255, 250, 244, 0.84)',
                fontFamily: 'Arial, Helvetica, sans-serif',
                fontSize: 17,
                lineHeight: 1.7,
              }}
            >
              Un catalogo publico con imagenes, descripciones reales y una
              presencia visual mas cercana a una tienda que a una demo.
            </p>

            <div
              style={{
                position: 'relative',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                marginTop: 24,
              }}
            >
              <a
                href="#catalogo"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 54,
                  padding: '0 22px',
                  borderRadius: 999,
                  background: '#fffaf4',
                  color: '#20150d',
                  fontFamily: 'Arial, Helvetica, sans-serif',
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textDecoration: 'none',
                  textTransform: 'uppercase',
                }}
              >
                Ver productos
              </a>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  minHeight: 54,
                  padding: '0 18px',
                  borderRadius: 999,
                  border: '1px solid rgba(255, 250, 244, 0.18)',
                  background: 'rgba(255, 250, 244, 0.08)',
                  color: 'rgba(255, 250, 244, 0.86)',
                  fontFamily: 'Arial, Helvetica, sans-serif',
                  fontSize: 14,
                }}
              >
                {adminEmail
                  ? 'La gestion vive en el panel admin'
                  : 'El acceso admin esta separado del catalogo'}
              </div>
            </div>
          </div>

          <div
            style={{
              justifySelf: 'end',
              width: '100%',
              maxWidth: 320,
              padding: 24,
              border: '1px solid rgba(88, 57, 21, 0.14)',
              borderRadius: 28,
              background: 'rgba(255, 250, 244, 0.7)',
              backdropFilter: 'blur(14px)',
              boxShadow: '0 24px 60px rgba(61, 34, 15, 0.14)',
              fontFamily: 'Arial, Helvetica, sans-serif',
            }}
          >
            <p
              style={{
                margin: 0,
                color: '#6d5846',
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: '0.16em',
              }}
            >
              Estado del catalogo
            </p>
            <p style={{ margin: '14px 0 6px', fontSize: 44, lineHeight: 1, fontWeight: 700 }}>
              {products.length}
            </p>
            <p style={{ margin: 0, color: '#6d5846', fontSize: 15 }}>
              productos visibles para el cliente
            </p>
            <div
              style={{
                display: 'grid',
                gap: 10,
                marginTop: 22,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  color: '#6d5846',
                  fontSize: 14,
                }}
              >
                <span>Con stock fuerte</span>
                <strong style={{ color: '#20150d' }}>
                  {products.filter((product) => product.stock > 10).length}
                </strong>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  color: '#6d5846',
                  fontSize: 14,
                }}
              >
                <span>Ultimas unidades</span>
                <strong style={{ color: '#20150d' }}>
                  {products.filter((product) => product.stock <= 10).length}
                </strong>
              </div>
            </div>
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
            id="catalogo"
            style={{
              display: 'grid',
              gap: 22,
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
            }}
          >
            {products.map((product) => (
              <article
                key={product.id}
                style={{
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 460,
                  borderRadius: 30,
                  background: 'rgba(255,250,244,0.86)',
                  border: '1px solid rgba(88, 57, 21, 0.14)',
                  boxShadow: '0 24px 60px rgba(61, 34, 15, 0.14)',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    minHeight: 250,
                    backgroundImage: `linear-gradient(180deg, rgba(32,21,13,0.06), rgba(32,21,13,0.3)), url(${product.image_url || placeholderImage})`,
                    backgroundPosition: 'center',
                    backgroundSize: 'cover',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      inset: 18,
                      display: 'flex',
                      alignItems: 'start',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        padding: '8px 12px',
                        borderRadius: 999,
                        background:
                          product.stock > 10
                            ? 'rgba(36, 88, 63, 0.88)'
                            : 'rgba(182, 84, 45, 0.88)',
                        color: '#fffaf4',
                        fontFamily: 'Arial, Helvetica, sans-serif',
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                      }}
                    >
                      {product.stock > 10 ? 'Disponible' : 'Ultimas unidades'}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        padding: '8px 12px',
                        borderRadius: 999,
                        background: 'rgba(255,250,244,0.88)',
                        color: '#20150d',
                        fontFamily: 'Arial, Helvetica, sans-serif',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {currencyFormatter.format(product.price)}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gap: 18,
                    padding: 24,
                    flex: 1,
                  }}
                >
                  <div style={{ display: 'grid', gap: 10 }}>
                    <h2
                      style={{
                        margin: 0,
                        fontSize: 30,
                        lineHeight: 0.98,
                        fontWeight: 500,
                      }}
                    >
                      {product.name}
                    </h2>
                    <p
                      style={{
                        margin: 0,
                        color: '#6d5846',
                        fontFamily: 'Arial, Helvetica, sans-serif',
                        fontSize: 15,
                        lineHeight: 1.7,
                      }}
                    >
                      {product.description || 'Producto sin descripcion cargada.'}
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      marginTop: 'auto',
                    }}
                  >
                    <div
                      style={{
                        display: 'grid',
                        gap: 4,
                        color: '#6d5846',
                        fontFamily: 'Arial, Helvetica, sans-serif',
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12,
                          letterSpacing: '0.14em',
                          textTransform: 'uppercase',
                        }}
                      >
                        Stock
                      </span>
                      <strong
                        style={{
                          color: '#24583f',
                          fontSize: 24,
                        }}
                      >
                        {product.stock}
                      </strong>
                    </div>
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
