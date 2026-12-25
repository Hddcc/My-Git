import { domToPng } from 'modern-screenshot'

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

export async function exportPoster(poster: HTMLElement, backgroundColor: string) {
  const isWarmGilded = poster.classList.contains('theme-gilded')
  const obsidianTheme = poster.classList.contains('theme-obsidian')
  const emeraldTheme = poster.classList.contains('theme-emerald')
  const sapphireTheme = poster.classList.contains('theme-sapphire')
  const captureByCard = obsidianTheme || emeraldTheme || sapphireTheme
  if (obsidianTheme) backgroundColor = '#0B0D12'
  if (emeraldTheme) backgroundColor = '#071311'
  if (sapphireTheme) backgroundColor = '#060B18'

  if (!captureByCard && !isWarmGilded) {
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
  const scale = 2
  const captureHost = document.createElement('div')
  const clone = poster.cloneNode(true) as HTMLElement
  if (emeraldTheme) clone.style.removeProperty('--emerald-preview')
  if (sapphireTheme) clone.style.removeProperty('--sapphire-preview')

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
    // Keep every card at the same raster origin as a standalone PNG.
    if (captureByCard && clone.classList.contains('lc-long-poster')) {
      const cards = Array.from(clone.children)
      const canvas = document.createElement('canvas')
      canvas.width = width * scale
      canvas.height = height * scale
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas unavailable')
      clone.classList.replace('lc-long-poster', 'flat-card-export')
      let y = 0
      for (const card of cards) {
        clone.replaceChildren(card)
        card.classList.replace('is-stacked', 'is-standalone')
        const image = new Image()
        image.src = await domToPng(clone, {
          width, height: clone.offsetHeight, scale, backgroundColor, font: false,
          filter: node => !(node instanceof HTMLImageElement) || node.naturalWidth > 0,
        })
        await image.decode()
        context.drawImage(image, 0, y)
        y += image.naturalHeight
      }
      if (y !== canvas.height) throw new Error('Unexpected PNG dimensions')
      return canvas.toDataURL('image/png')
    }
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
    if (image.naturalWidth !== width * scale || image.naturalHeight !== height * scale) {
      throw new Error('Unexpected PNG dimensions')
    }
    return png
  } finally {
    captureHost.remove()
  }
}
