export async function compressImage(file: File, maxBytes = 200 * 1024): Promise<File> {
  const image = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  let scale = Math.min(1, 1280 / Math.max(image.width, image.height))
  let quality = 0.8
  let blob: Blob

  do {
    canvas.width = Math.round(image.width * scale)
    canvas.height = Math.round(image.height * scale)
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)

    blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Compression failed'))), 'image/jpeg', quality),
    )

    // still too big? lower the quality first, then the size
    if (quality > 0.5) quality -= 0.1
    else scale *= 0.8
  } while (blob.size > maxBytes)

  image.close()
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
}