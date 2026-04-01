'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Product = {
  id: string
  name: string
  description: string
  image_url: string | null
  price: number
  stock: number
}

type StockFilter = 'all' | 'available' | 'low'

const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 2,
})

const placeholderImage =
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80'

export default function AdminProductsPage() {
  const router = useRouter()
  const supabase = createClient()

  const [products, setProducts] = useState<Product[]>([])
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [checkingSession, setCheckingSession] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [stockFilter, setStockFilter] = useState<StockFilter>('all')

  useEffect(() => {
    let mounted = true

    async function loadSessionAndProducts() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!mounted) {
        return
      }

      if (!session) {
        router.push('/admin')
        return
      }

      setUserEmail(session.user.email ?? null)
      setCheckingSession(false)

      const { data, error: productsError } = await supabase
        .from('products')
        .select('id, name, description, image_url, price, stock')
        .order('created_at', { ascending: false })

      if (!mounted) {
        return
      }

      if (productsError) {
        setError(productsError.message)
      } else {
        setProducts(data || [])
      }

      setLoading(false)
    }

    loadSessionAndProducts()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) {
        return
      }

      if (!session) {
        router.push('/admin')
        return
      }

      setUserEmail(session.user.email ?? null)
      setCheckingSession(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [router, supabase])

  async function handleDelete(productId: string) {
    const confirmed = window.confirm('Vas a eliminar este producto. Quieres seguir?')

    if (!confirmed) {
      return
    }

    setDeleteId(productId)
    setError(null)
    setNotice(null)

    const deletedProduct = products.find((product) => product.id === productId)

    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .eq('id', productId)

    if (deleteError) {
      setError(deleteError.message)
      setDeleteId(null)
      return
    }

    setProducts((currentProducts) =>
      currentProducts.filter((product) => product.id !== productId)
    )
    setNotice(
      deletedProduct
        ? `Producto eliminado: ${deletedProduct.name}`
        : 'Producto eliminado correctamente'
    )
    setDeleteId(null)
  }

  async function handleSignOut() {
    setError(null)
    setNotice(null)

    const { error: signOutError } = await supabase.auth.signOut()

    if (signOutError) {
      setError(signOutError.message)
      return
    }

    router.push('/admin')
    router.refresh()
  }

  const normalizedSearch = search.trim().toLowerCase()

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      normalizedSearch.length === 0 ||
      product.name.toLowerCase().includes(normalizedSearch) ||
      product.description.toLowerCase().includes(normalizedSearch)

    const matchesStock =
      stockFilter === 'all' ||
      (stockFilter === 'available' && product.stock > 10) ||
      (stockFilter === 'low' && product.stock <= 10)

    return matchesSearch && matchesStock
  })

  if (checkingSession) {
    return (
      <main style={{ minHeight: '100vh', padding: '48px 20px 72px' }}>
        <section style={{ margin: '0 auto', maxWidth: 1200 }}>
          <div style={statusCardStyle}>Verificando sesion...</div>
        </section>
      </main>
    )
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
          maxWidth: 1200,
        }}
      >
        <div
          style={{
            display: 'grid',
            gap: 24,
            gridTemplateColumns: 'minmax(0, 1.5fr) minmax(280px, 320px)',
            marginBottom: 28,
          }}
        >
          <div style={heroCardStyle}>
            <Link href="/" style={backLinkStyle}>
              ← Ver catalogo publico
            </Link>

            <p style={eyebrowStyle}>Panel admin</p>
            <h1 style={heroTitleStyle}>Gestion de productos</h1>
            <p style={heroTextStyle}>
              Crea, edita y elimina productos desde un panel separado del catalogo
              publico.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
              <Link href="/products/new" style={primaryLinkStyle}>
                Nuevo producto
              </Link>
              <button type="button" onClick={handleSignOut} style={secondaryButtonStyle}>
                Cerrar sesion
              </button>
            </div>
          </div>

          <div style={summaryCardStyle}>
            <p style={summaryLabelStyle}>Sesion admin</p>
            <p style={summaryValueStyle}>{userEmail || 'Sin email'}</p>
            <p style={summaryTextStyle}>{products.length} productos cargados</p>
            <p style={{ ...summaryTextStyle, marginTop: 10 }}>
              {filteredProducts.length} visibles con el filtro actual
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gap: 16,
            gridTemplateColumns: 'minmax(0, 1fr) auto',
            alignItems: 'end',
            marginBottom: 20,
          }}
        >
          <label style={filterLabelStyle}>
            <span style={filterTitleStyle}>Buscar</span>
            <input
              type="search"
              placeholder="Busca por nombre o descripcion"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              style={filterInputStyle}
            />
          </label>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setStockFilter('all')}
              style={filterChipStyle(stockFilter === 'all')}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setStockFilter('available')}
              style={filterChipStyle(stockFilter === 'available')}
            >
              Stock fuerte
            </button>
            <button
              type="button"
              onClick={() => setStockFilter('low')}
              style={filterChipStyle(stockFilter === 'low')}
            >
              Ultimas unidades
            </button>
          </div>
        </div>

        {loading && <div style={statusCardStyle}>Cargando productos...</div>}

        {notice && <div style={noticeStyle}>{notice}</div>}

        {error && <div style={errorStyle}>Error: {error}</div>}

        {!loading && !error && products.length === 0 && (
          <div style={statusCardStyle}>No hay productos cargados.</div>
        )}

        {!loading && !error && products.length > 0 && filteredProducts.length === 0 && (
          <div style={statusCardStyle}>
            No hay resultados para esa busqueda o filtro.
          </div>
        )}

        {!error && filteredProducts.length > 0 && (
          <div
            style={{
              display: 'grid',
              gap: 18,
            }}
          >
            {filteredProducts.map((product) => (
              <article key={product.id} style={tableCardStyle}>
                <div
                  style={{
                    width: 120,
                    minWidth: 120,
                    aspectRatio: '1 / 1',
                    borderRadius: 24,
                    backgroundImage: `url(${product.image_url || placeholderImage})`,
                    backgroundPosition: 'center',
                    backgroundSize: 'cover',
                  }}
                />

                <div
                  style={{
                    display: 'grid',
                    gap: 8,
                    minWidth: 0,
                  }}
                >
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                    <h2 style={{ margin: 0, fontSize: 28, lineHeight: 1 }}>{product.name}</h2>
                    <span style={stockPillStyle(product.stock)}>
                      {product.stock > 10 ? 'Disponible' : 'Ultimas unidades'}
                    </span>
                  </div>

                  <p style={descriptionStyle}>{product.description}</p>

                  <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                    <p style={metaStyle}>
                      Precio
                      <strong style={metaStrongStyle}>
                        {currencyFormatter.format(product.price)}
                      </strong>
                    </p>
                    <p style={metaStyle}>
                      Stock
                      <strong style={metaStrongStyle}>{product.stock}</strong>
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    flexWrap: 'wrap',
                    justifyContent: 'end',
                  }}
                >
                  <Link href={`/products/${product.id}/edit`} style={primaryActionStyle}>
                    Editar
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(product.id)}
                    disabled={deleteId === product.id}
                    style={dangerButtonStyle(deleteId === product.id)}
                  >
                    {deleteId === product.id ? 'Borrando...' : 'Eliminar'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

const heroCardStyle = {
  padding: 32,
  borderRadius: 32,
  background:
    'linear-gradient(135deg, rgba(32,21,13,0.96) 0%, rgba(74,41,20,0.92) 48%, rgba(182,84,45,0.76) 100%)',
  color: '#fffaf4',
  boxShadow: '0 28px 70px rgba(61, 34, 15, 0.18)',
}

const summaryCardStyle = {
  padding: 24,
  border: '1px solid rgba(88, 57, 21, 0.14)',
  borderRadius: 28,
  background: 'rgba(255, 250, 244, 0.7)',
  backdropFilter: 'blur(14px)',
  boxShadow: '0 24px 60px rgba(61, 34, 15, 0.14)',
  fontFamily: 'Arial, Helvetica, sans-serif',
}

const statusCardStyle = {
  padding: 24,
  borderRadius: 24,
  background: 'rgba(255, 250, 244, 0.72)',
  border: '1px solid rgba(88, 57, 21, 0.14)',
  fontFamily: 'Arial, Helvetica, sans-serif',
}

const tableCardStyle = {
  display: 'grid',
  gap: 20,
  gridTemplateColumns: '120px minmax(0, 1fr) auto',
  alignItems: 'center',
  padding: 20,
  borderRadius: 28,
  background: 'rgba(255,250,244,0.86)',
  border: '1px solid rgba(88, 57, 21, 0.14)',
  boxShadow: '0 24px 60px rgba(61, 34, 15, 0.14)',
}

const backLinkStyle = {
  display: 'inline-flex',
  marginBottom: 28,
  color: 'rgba(255, 250, 244, 0.8)',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 14,
  textDecoration: 'none',
}

const eyebrowStyle = {
  margin: 0,
  color: 'rgba(255, 250, 244, 0.76)',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.22em',
  textTransform: 'uppercase' as const,
}

const heroTitleStyle = {
  margin: '12px 0 16px',
  fontSize: 'clamp(2.8rem, 7vw, 5rem)',
  lineHeight: 0.95,
  fontWeight: 500,
  letterSpacing: '-0.05em',
}

const heroTextStyle = {
  margin: 0,
  maxWidth: 540,
  color: 'rgba(255, 250, 244, 0.84)',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 17,
  lineHeight: 1.6,
}

const primaryLinkStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 52,
  padding: '0 20px',
  borderRadius: 999,
  background: '#fffaf4',
  color: '#20150d',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 14,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textDecoration: 'none',
  textTransform: 'uppercase' as const,
}

const secondaryButtonStyle = {
  minHeight: 52,
  padding: '0 20px',
  borderRadius: 999,
  border: '1px solid rgba(255, 250, 244, 0.2)',
  background: 'rgba(255, 250, 244, 0.08)',
  color: '#fffaf4',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 14,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase' as const,
  cursor: 'pointer',
}

const summaryLabelStyle = {
  margin: 0,
  color: '#6d5846',
  fontSize: 12,
  textTransform: 'uppercase' as const,
  letterSpacing: '0.16em',
}

const summaryValueStyle = {
  margin: '14px 0 6px',
  fontSize: 26,
  lineHeight: 1.1,
  fontWeight: 700,
}

const summaryTextStyle = {
  margin: 0,
  color: '#6d5846',
  fontSize: 15,
}

const filterLabelStyle = {
  display: 'grid',
  gap: 8,
  fontFamily: 'Arial, Helvetica, sans-serif',
}

const filterTitleStyle = {
  color: '#6d5846',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase' as const,
}

const filterInputStyle = {
  minHeight: 54,
  padding: '0 16px',
  borderRadius: 18,
  border: '1px solid rgba(88, 57, 21, 0.14)',
  background: '#fffaf4',
  color: '#20150d',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 16,
}

const descriptionStyle = {
  margin: 0,
  color: '#6d5846',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 15,
  lineHeight: 1.7,
}

const metaStyle = {
  display: 'grid',
  gap: 4,
  margin: 0,
  color: '#6d5846',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 12,
  letterSpacing: '0.14em',
  textTransform: 'uppercase' as const,
}

const metaStrongStyle = {
  color: '#20150d',
  fontSize: 18,
  letterSpacing: 'normal',
  textTransform: 'none' as const,
}

const primaryActionStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 42,
  padding: '0 16px',
  borderRadius: 999,
  background: '#20150d',
  color: '#fffaf4',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textDecoration: 'none',
  textTransform: 'uppercase' as const,
}

const noticeStyle = {
  padding: 20,
  marginBottom: 16,
  borderRadius: 20,
  background: 'rgba(36, 88, 63, 0.1)',
  border: '1px solid rgba(36, 88, 63, 0.2)',
  color: '#24583f',
  fontFamily: 'Arial, Helvetica, sans-serif',
}

const errorStyle = {
  padding: 24,
  marginBottom: 16,
  borderRadius: 24,
  background: 'rgba(182, 84, 45, 0.08)',
  border: '1px solid rgba(182, 84, 45, 0.25)',
  color: '#7c3418',
  fontFamily: 'Arial, Helvetica, sans-serif',
}

function stockPillStyle(stock: number) {
  return {
    display: 'inline-flex',
    padding: '6px 10px',
    borderRadius: 999,
    background: stock > 10 ? 'rgba(36, 88, 63, 0.12)' : 'rgba(182, 84, 45, 0.12)',
    color: stock > 10 ? '#24583f' : '#7c3418',
    fontFamily: 'Arial, Helvetica, sans-serif',
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  }
}

function filterChipStyle(active: boolean) {
  return {
    minHeight: 44,
    padding: '0 16px',
    borderRadius: 999,
    border: active ? '1px solid transparent' : '1px solid rgba(88, 57, 21, 0.14)',
    background: active ? '#20150d' : 'rgba(255, 250, 244, 0.72)',
    color: active ? '#fffaf4' : '#20150d',
    fontFamily: 'Arial, Helvetica, sans-serif',
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    cursor: 'pointer',
  }
}

function dangerButtonStyle(loading: boolean) {
  return {
    minHeight: 42,
    padding: '0 16px',
    borderRadius: 999,
    border: '1px solid rgba(182, 84, 45, 0.25)',
    background: 'rgba(182, 84, 45, 0.08)',
    color: '#7c3418',
    fontFamily: 'Arial, Helvetica, sans-serif',
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    cursor: loading ? 'wait' : 'pointer',
  }
}
