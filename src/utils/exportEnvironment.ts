export function isEmbeddedBrowser() {
  return /MicroMessenger|\bQQ\/|QQTheme|XiaoHongShu|\bXHS\/|Weibo|; wv\)/i.test(navigator.userAgent)
}

export function isMobileExport() {
  return isEmbeddedBrowser() || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
    || (navigator.maxTouchPoints > 0 && (window.innerWidth <= 1024 || /Macintosh/.test(navigator.userAgent)))
}

export function pngBytes(png: string) {
  const binary = atob(png.slice(png.indexOf(',') + 1))
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}
