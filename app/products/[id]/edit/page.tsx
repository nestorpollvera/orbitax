'use client'

import Link from 'next/link'
import { ChangeEvent, FormEvent, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { uploadProductImage } from '@/lib/supabase/storage'

const fallbackPreview =
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80'

export default function EditProductPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const supabase = createClient()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loadingProduct, setLoadingProduct] = useState(true)
  const [localPreview, setLocalPreview] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function loadSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!mounted) {
        return
      }

      setIsAuthenticated(Boolean(session))
      setCheckingSession(false)
    }

    loadSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) {
        return
      }

      setIsAuthenticated(Boolean(session))
      setCheckingSession(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [supabase])

  useEffect(() => {
    let mounted = true

    async function loadProduct() {
      const { data, error: productError } = await supabase
        .from('products')
        .select('name, description, image_url, price, stock')
        .eq('id', params.id)
        .single()

      if (!mounted) {
        return
      }

      if (productError) {
        setError(productError.message)
        setLoadingProduct(false)
        return
      }

      setName(data.name)
      setDescription(data.description || '')
      setImageUrl(data.image_url || '')
      setPrice(String(data.price))
      setStock(String(data.stock))
      setLoadingProduct(false)
    }

    if (params.id) {
      loadProduct()
    }

    return () => {
      mounted = false
    }
  }, [params.id, supabase])

  useEffect(() => {
    if (!imageFile) {
      setLocalPreview(null)
      return
    }

    const nextPreview = URL.createObjectURL(imageFile)
    setLocalPreview(nextPreview)

    return () => {
      URL.revokeObjectURL(nextPreview)
    }
  }, [imageFile])

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] || null
    setImageFile(nextFile)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      let resolvedImageUrl = imageUrl.trim() || null

      if (imageFile) {
        resolvedImageUrl = await uploadProductImage(supabase, imageFile)
      }

      const { error: updateError } = await supabase
        .from('products')
        .update({
          name: name.trim(),
          description: description.trim(),
          image_url: resolvedImageUrl,
          price: Number(price),
          stock: Number(stock),
        })
        .eq('id', params.id)

      if (updateError) {
        throw updateError
      }

      router.push('/')
      router.refresh()
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'No se pudieron guardar los cambios'
      )
      setLoading(false)
    }
  }

  if (checkingSession || loadingProduct) {
    return (
      <main style={{ minHeight: '100vh', padding: '48px 20px 72px' }}>
        <section style={{ margin: '0 auto', maxWidth: 1120 }}>
          <div style={statusCardStyle}>Cargando editor...</div>
        </section>
      </main>
    )
  }

  if (!isAuthenticated) {
    return (
      <main style={{ minHeight: '100vh', padding: '48px 20px 72px' }}>
        <section style={{ margin: '0 auto', maxWidth: 1120 }}>
          <div style={lockedCardStyle}>
            <p style={eyebrowStyle}>Acceso restringido</p>
            <h1 style={lockedTitleStyle}>Necesitas iniciar sesion</h1>
            <p style={lockedTextStyle}>
              La edicion de productos esta reservada para usuarios autenticados en
              Supabase Auth.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link href="/admin" style={primaryLinkStyle}>
                Ir al login admin
              </Link>
              <Link href="/" style={secondaryLinkStyle}>
                Volver al catalogo
              </Link>
            </div>
          </div>
        </section>
      </main>
    )
  }

  const previewImage = localPreview || imageUrl || fallbackPreview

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
            display: 'grid',
            gap: 24,
          }}
        >
          <div style={heroCardStyle}>
            <Link href="/" style={backLinkStyle}>
              ← Volver al catalogo
            </Link>

            <p style={eyebrowStyle}>Editor comercial</p>
            <h1 style={heroTitleStyle}>Editar producto</h1>
            <p style={heroTextStyle}>
              Reemplaza imagen, ajusta texto y actualiza el producto sin salir del
              panel.
            </p>
          </div>

          <div
            style={{
              overflow: 'hidden',
              borderRadius: 32,
              border: '1px solid rgba(88, 57, 21, 0.14)',
              background: '#fffaf4',
              boxShadow: '0 24px 60px rgba(61, 34, 15, 0.14)',
            }}
          >
            <div
              style={{
                minHeight: 300,
                backgroundImage: `linear-gradient(180deg, rgba(32,21,13,0.08), rgba(32,21,13,0.3)), url(${previewImage})`,
                backgroundPosition: 'center',
                backgroundSize: 'cover',
              }}
            />
            <div style={{ padding: 24 }}>
              <p style={previewCaptionStyle}>Previsualizacion</p>
              <h2 style={{ margin: '10px 0 8px', fontSize: 30, lineHeight: 1 }}>
                {name || 'Nombre del producto'}
              </h2>
              <p style={previewTextStyle}>
                {description || 'La descripcion aparecera aqui cuando completes el formulario.'}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={formCardStyle}>
          <label style={labelStyle}>
            <span style={labelTitleStyle}>Nombre</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              style={inputStyle}
            />
          </label>

          <label style={labelStyle}>
            <span style={labelTitleStyle}>Descripcion</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              required
              style={textareaStyle}
            />
          </label>

          <label style={labelStyle}>
            <span style={labelTitleStyle}>Subir imagen</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={fileInputStyle}
            />
            <span style={helperTextStyle}>
              Si eliges un archivo, reemplazara la URL actual al guardar.
            </span>
          </label>

          <label style={labelStyle}>
            <span style={labelTitleStyle}>Imagen URL</span>
            <input
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              style={inputStyle}
            />
            <span style={helperTextStyle}>
              Puedes mantener una URL externa o limpiar este campo.
            </span>
          </label>

          <label style={labelStyle}>
            <span style={labelTitleStyle}>Precio</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              required
              style={inputStyle}
            />
          </label>

          <label style={labelStyle}>
            <span style={labelTitleStyle}>Stock</span>
            <input
              type="number"
              min="0"
              value={stock}
              onChange={(event) => setStock(event.target.value)}
              required
              style={inputStyle}
            />
          </label>

          <button type="submit" disabled={loading} style={submitButtonStyle(loading)}>
            {loading ? 'Guardando...' : 'Guardar cambios'}
          </button>

          {error && <p style={errorStyle}>Error: {error}</p>}
        </form>
      </section>
    </main>
  )
}

const heroCardStyle = {
  padding: 32,
  borderRadius: 32,
  background:
    'linear-gradient(180deg, rgba(255,250,244,0.92) 0%, rgba(246,232,214,0.82) 100%)',
  border: '1px solid rgba(88, 57, 21, 0.14)',
  boxShadow: '0 24px 60px rgba(61, 34, 15, 0.14)',
}

const formCardStyle = {
  display: 'grid',
  gap: 18,
  padding: 32,
  borderRadius: 32,
  background: 'rgba(255, 250, 244, 0.76)',
  border: '1px solid rgba(88, 57, 21, 0.14)',
  backdropFilter: 'blur(14px)',
  boxShadow: '0 24px 60px rgba(61, 34, 15, 0.14)',
}

const statusCardStyle = {
  padding: 24,
  borderRadius: 24,
  background: 'rgba(255, 250, 244, 0.72)',
  border: '1px solid rgba(88, 57, 21, 0.14)',
  fontFamily: 'Arial, Helvetica, sans-serif',
}

const lockedCardStyle = {
  display: 'grid',
  gap: 18,
  padding: 32,
  borderRadius: 32,
  background:
    'linear-gradient(180deg, rgba(255,250,244,0.92) 0%, rgba(246,232,214,0.82) 100%)',
  border: '1px solid rgba(88, 57, 21, 0.14)',
  boxShadow: '0 24px 60px rgba(61, 34, 15, 0.14)',
}

const eyebrowStyle = {
  margin: 0,
  color: '#7c3418',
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

const lockedTitleStyle = {
  margin: 0,
  fontSize: 'clamp(2.6rem, 7vw, 4.6rem)',
  lineHeight: 0.95,
  fontWeight: 500,
  letterSpacing: '-0.05em',
}

const heroTextStyle = {
  margin: 0,
  maxWidth: 480,
  color: '#6d5846',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 17,
  lineHeight: 1.6,
}

const lockedTextStyle = {
  margin: 0,
  maxWidth: 520,
  color: '#6d5846',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 17,
  lineHeight: 1.6,
}

const backLinkStyle = {
  display: 'inline-flex',
  marginBottom: 28,
  color: '#6d5846',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 14,
  textDecoration: 'none',
}

const labelStyle = {
  display: 'grid',
  gap: 8,
  fontFamily: 'Arial, Helvetica, sans-serif',
}

const labelTitleStyle = {
  color: '#6d5846',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase' as const,
}

const inputStyle = {
  minHeight: 56,
  padding: '0 16px',
  borderRadius: 18,
  border: '1px solid rgba(88, 57, 21, 0.14)',
  background: '#fffaf4',
  color: '#20150d',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 16,
}

const textareaStyle = {
  minHeight: 120,
  padding: '14px 16px',
  borderRadius: 18,
  border: '1px solid rgba(88, 57, 21, 0.14)',
  background: '#fffaf4',
  color: '#20150d',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 16,
  resize: 'vertical' as const,
}

const fileInputStyle = {
  ...inputStyle,
  padding: '14px 16px',
}

const helperTextStyle = {
  color: '#6d5846',
  fontSize: 13,
  lineHeight: 1.5,
}

const previewCaptionStyle = {
  margin: 0,
  color: '#6d5846',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase' as const,
}

const previewTextStyle = {
  margin: 0,
  color: '#6d5846',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 15,
  lineHeight: 1.7,
}

const primaryLinkStyle = {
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
  textTransform: 'uppercase' as const,
}

const secondaryLinkStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 52,
  padding: '0 20px',
  borderRadius: 999,
  border: '1px solid rgba(88, 57, 21, 0.14)',
  background: '#fffaf4',
  color: '#20150d',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 14,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textDecoration: 'none',
  textTransform: 'uppercase' as const,
}

const errorStyle = {
  margin: 0,
  padding: 16,
  borderRadius: 18,
  background: 'rgba(182, 84, 45, 0.08)',
  border: '1px solid rgba(182, 84, 45, 0.25)',
  color: '#7c3418',
  fontFamily: 'Arial, Helvetica, sans-serif',
}

function submitButtonStyle(loading: boolean) {
  return {
    minHeight: 58,
    border: 0,
    borderRadius: 999,
    background: loading ? '#8d7766' : '#20150d',
    color: '#fffaf4',
    fontFamily: 'Arial, Helvetica, sans-serif',
    fontSize: 14,
    fontWeight: 700,
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    cursor: loading ? 'wait' : 'pointer',
  }
}
