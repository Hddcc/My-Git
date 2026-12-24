import { domToPng } from 'modern-screenshot'

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

export async function exportPoster(poster: HTMLElement, backgroundColor: string) {
  const isWarmGilded = poster.classList.contains('theme-gilded')
  const isDarkScore =
    (poster.classList.contains('theme-sapphire') ||
      poster.classList.contains('theme-emerald') ||
      poster.classList.contains('theme-obsidian')) &&
    !!poster.querySelector('.lc-card-score')

  if (!isWarmGilded && !isDarkScore) {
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
  const freezeStyle = isDarkScore ? document.createElement('style') : null
  if (freezeStyle) {
    freezeStyle.textContent = '.lc-card-score,.lc-card-score::before,.lc-card-score::after,.lc-card-score *,.lc-card-score *::before,.lc-card-score *::after{animation:none!important;transition:none!important;caret-color:transparent!important}'
  }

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
  if (freezeStyle) captureHost.appendChild(freezeStyle)
  captureHost.appendChild(clone)
  document.body.appendChild(captureHost)

  try {
    const images = Array.from(clone.querySelectorAll('img'))
    await Promise.allSettled(images.map(img => img.decode()))
    await nextFrame()
    await nextFrame()

    const height = clone.scrollHeight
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
