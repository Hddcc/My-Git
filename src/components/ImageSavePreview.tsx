import { useEffect, useRef, useState } from 'react'

export function ImageSavePreview({ file, onClose }: { file: File; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const [shareError, setShareError] = useState(false)
  const canShare = typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })

  useEffect(() => {
    const modal = dialog.current!
    const url = URL.createObjectURL(file)
    image.current!.src = url
    const overflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    modal.showModal()
    return () => {
      modal.close()
      document.documentElement.style.overflow = overflow
      URL.revokeObjectURL(url)
    }
  }, [file])

  async function share() {
    try {
      await navigator.share({ files: [file] })
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setShareError(true)
    }
  }

  return (
    <dialog ref={dialog} className="image-save-preview" aria-label="高清图片预览" onCancel={onClose}>
      <header>长按图片保存到手机相册<button type="button" aria-label="关闭预览" onClick={onClose}>×</button></header>
      <div><img ref={image} alt="年度报告高清图片" /></div>
      {canShare && (shareError
        ? <p role="status">分享不可用，请长按图片保存。</p>
        : <button type="button" onClick={share}>系统分享 / 存相册</button>)}
    </dialog>
  )
}
