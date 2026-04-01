const PRODUCT_IMAGES_BUCKET = 'product-images'

export async function uploadProductImage(supabase: any, file: File) {
  const fileExtension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const filePath = `products/${crypto.randomUUID()}.${fileExtension}`

  const { error: uploadError } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (uploadError) {
    throw uploadError
  }

  const { data } = supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(filePath)

  return data.publicUrl
}

export { PRODUCT_IMAGES_BUCKET }
