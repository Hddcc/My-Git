import { domToPng } from 'modern-screenshot'
import { isMobileExport, pngBytes } from './utils/exportEnvironment'

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

export async function renderPosterToPngBytes(poster: HTMLElement, backgroundColor: string, name: string) {
  const png = await exportPoster(poster, backgroundColor)
  return { name, data: pngBytes(png) }
}

// Shared renderer for individual downloads and ZIP entries.
export async function exportPoster(poster: HTMLElement, backgroundColor: string) {
  const isWarmGilded = poster.classList.contains('theme-gilded')
  const obsidianTheme = poster.classList.contains('theme-obsidian')
  const emeraldTheme = poster.classList.contains('theme-emerald')
  const sapphireTheme = poster.classList.contains('theme-sapphire')
  const isLongPoster = poster.classList.contains('lc-long-poster')
  if (isLongPoster && isWarmGilded) backgroundColor = '#F6F2EA'
  if (obsidianTheme) backgroundColor = '#0B0D12'
  if (emeraldTheme) backgroundColor = '#071311'
  if (sapphireTheme) backgroundColor = '#060B18'

  if (!isLongPoster && !obsidianTheme && !emeraldTheme && !sapphireTheme && !isWarmGilded) {
    const images = Array.from(poster.querySelectorAll('img'))
    await Promise.all([document.fonts.ready, Promise.allSettled(images.map(img => img.decode()))])
    const width = poster.offsetWidth
    const height = poster.scrollHeight
    const scale = 2
    const png = await domToPng(poster, {
      width,
      height,
      scale,
      backgroundColor,
      font: false,
      filter: node => !(node instanceof HTMLImageElement) || node.naturalWidth > 0,
    })
    const image = new Image()
    image.src = png
    await image.decode()
    if (image.naturalWidth !== width * scale || image.naturalHeight !== height * scale) {
      throw new Error('Unexpected PNG dimensions')
    }
    return png
  }

  await document.fonts.ready
  await nextFrame()
  await nextFrame()

  const width = poster.offsetWidth
  const captureHost = document.createElement('div')
  const clone = poster.cloneNode(true) as HTMLElement
  // Capture the live sections and continuous background, never the preview overlay.
  if (isLongPoster) clone.style.removeProperty('--poster-preview')

  captureHost.setAttribute('aria-hidden', 'true')
  Object.assign(captureHost.style, {
    position: 'fixed',
    left: '0',
    top: '0',
    width: `${width}px`,
    pointerEvents: 'none',
    zIndex: '-2147483647',
    background: backgroundColor,
  })
  Object.assign(clone.style, {
    width: `${width}px`,
    maxWidth: 'none',
    margin: '0',
    transform: 'none',
    perspective: 'none',
    filter: 'none',
  })
  captureHost.appendChild(clone)
  document.body.appendChild(captureHost)

  try {
    const images = Array.from(clone.querySelectorAll('img'))
    await Promise.allSettled(images.map(img => img.decode()))
    await nextFrame()
    await nextFrame()

    const height = clone.scrollHeight
    const scale = isLongPoster && isMobileExport() && height * 2 > 4096
      ? Math.min(1.5, 4096 / height)
      : 2
    const png = await domToPng(clone, {
      width,
      height,
      scale,
      backgroundColor,
      font: false,
      filter: node => !(node instanceof HTMLImageElement) || node.naturalWidth > 0,
    })
    const image = new Image()
    image.src = png
    await image.decode()
    console.info(`[海报] 预览 ${width} × ${height} CSS px，PNG ${image.naturalWidth} × ${image.naturalHeight} px`)
    // modern-screenshot floors fractional canvas dimensions.
    if (image.naturalWidth !== Math.floor(width * scale) || image.naturalHeight !== Math.floor(height * scale)) {
      throw new Error('Unexpected PNG dimensions')
    }
    return png
  } finally {
    captureHost.remove()
  }
}
