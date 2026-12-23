import { domToPng } from 'modern-screenshot'

export async function exportPoster(poster: HTMLElement, backgroundColor: string) {
  const images = Array.from(poster.querySelectorAll('img'))
  // A failed avatar already has a visible initial underneath it in the preview.
  await Promise.all([document.fonts.ready, Promise.allSettled(images.map(img => img.decode()))])
  const width = poster.offsetWidth
  const height = poster.scrollHeight
  const scale = 2
  const png = await domToPng(poster, {
    width, height, scale, backgroundColor,
    font: false, // Only installed system fonts are used.
    filter: node => !(node instanceof HTMLImageElement) || node.naturalWidth > 0,
  })
  const image = new Image()
  image.src = png
  await image.decode()
  console.info(`[海报] 预览 ${width} × ${height} CSS px，PNG ${image.naturalWidth} × ${image.naturalHeight} px`)
  if (image.naturalWidth !== width * scale || image.naturalHeight !== height * scale) {
    throw new Error('Unexpected PNG dimensions')
  }
  return png
}
