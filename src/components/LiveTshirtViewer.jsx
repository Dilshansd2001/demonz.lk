import { useEffect, useRef, useState } from 'react'

function CloseIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </svg>
  )
}

function DownloadIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 4v10" />
      <path d="M8 10l4 4 4-4" />
      <path d="M4 20h16" />
    </svg>
  )
}

function ResetViewIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 101.9-5.5" />
      <path d="M3 4v5h5" />
    </svg>
  )
}

function DebugTextureCard({ designTexture }) {
  return (
    <div className="bg-[#111111] border border-[#333333] p-5">
      <h3 className="font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] mb-3">Debug Texture</h3>
      {designTexture ? (
        <div className="space-y-3">
          <div className="border border-[#333333] bg-[#0d0e0f] p-3">
            <img src={designTexture} alt="Exported design texture" className="mx-auto max-h-52 w-auto object-contain" />
          </div>
          <p className="font-['Inter'] text-[12px] leading-5 text-[#899298]">
            This is the artwork PNG exported directly from the 2D Fabric canvas.
          </p>
        </div>
      ) : (
        <p className="font-['Inter'] text-[12px] leading-5 text-[#ffb871]">
          No design texture was exported. Add artwork or text in the 2D editor first.
        </p>
      )}
    </div>
  )
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      resolve(null)
      return
    }

    const img = new window.Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function makeSvgDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function getFlatMockupLayers(side, shirtColor) {
  const color = shirtColor || '#000000'
  const printArea = side === 'front'
    ? { x: 338, y: 208, w: 246, h: 208 }
    : { x: 338, y: 186, w: 246, h: 230 }

  const baseSvg = side === 'front'
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760">
<defs>
  <radialGradient id="bg" cx="50%" cy="18%" r="75%">
    <stop offset="0%" stop-color="#1a2127"/>
    <stop offset="100%" stop-color="#0c0d0f"/>
  </radialGradient>
  <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="${color}"/>
    <stop offset="52%" stop-color="${color}"/>
    <stop offset="100%" stop-color="${color}"/>
  </linearGradient>
  <linearGradient id="edgeShade" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" stop-color="rgba(255,255,255,0.08)"/>
    <stop offset="14%" stop-color="rgba(255,255,255,0)"/>
    <stop offset="86%" stop-color="rgba(0,0,0,0)"/>
    <stop offset="100%" stop-color="rgba(0,0,0,0.2)"/>
  </linearGradient>
</defs>
<rect width="960" height="760" fill="url(#bg)"/>
<ellipse cx="480" cy="672" rx="220" ry="30" fill="rgba(0,0,0,0.35)"/>
<g>
  <path d="M345 168C321 150 298 138 266 126L210 108L154 250C146 270 156 283 181 290L242 307V606C242 649 275 680 318 680H642C685 680 718 649 718 606V307L779 290C804 283 814 270 806 250L750 108L694 126C662 138 639 150 615 168L551 147C534 167 509 177 480 177C451 177 426 167 409 147L345 168Z" fill="url(#bodyGrad)"/>
  <path d="M242 307H718V606C718 649 685 680 642 680H318C275 680 242 649 242 606Z" fill="url(#edgeShade)"/>
  <path d="M398 172C422 189 448 197 480 197C512 197 538 189 562 172" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="4" stroke-linecap="round"/>
  <path d="M409 160C427 180 451 192 480 192C509 192 533 180 551 160L539 145C523 158 503 165 480 165C457 165 437 158 421 145Z" fill="${color}" stroke="rgba(255,255,255,0.06)" stroke-width="2"/>
  <path d="M274 182L204 273L242 286L307 194Z" fill="rgba(255,255,255,0.04)"/>
  <path d="M686 182L756 273L718 286L653 194Z" fill="rgba(255,255,255,0.04)"/>
</g>
</svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760">
<defs>
  <radialGradient id="bg" cx="50%" cy="18%" r="75%">
    <stop offset="0%" stop-color="#1a2127"/>
    <stop offset="100%" stop-color="#0c0d0f"/>
  </radialGradient>
  <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="${color}"/>
    <stop offset="55%" stop-color="${color}"/>
    <stop offset="100%" stop-color="${color}"/>
  </linearGradient>
  <linearGradient id="backSpine" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" stop-color="rgba(255,255,255,0)"/>
    <stop offset="50%" stop-color="rgba(255,255,255,0.08)"/>
    <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
  </linearGradient>
</defs>
<rect width="960" height="760" fill="url(#bg)"/>
<ellipse cx="480" cy="672" rx="220" ry="30" fill="rgba(0,0,0,0.35)"/>
<g>
  <path d="M345 168C321 150 298 138 266 126L210 108L154 250C146 270 156 283 181 290L242 307V606C242 649 275 680 318 680H642C685 680 718 649 718 606V307L779 290C804 283 814 270 806 250L750 108L694 126C662 138 639 150 615 168L552 161C533 174 509 181 480 181C451 181 427 174 408 161L345 168Z" fill="url(#bodyGrad)"/>
  <rect x="457" y="172" width="46" height="494" rx="23" fill="url(#backSpine)"/>
  <path d="M421 160C438 171 458 177 480 177C502 177 522 171 539 160L533 149C518 158 500 163 480 163C460 163 442 158 427 149Z" fill="${color}" stroke="rgba(255,255,255,0.06)" stroke-width="2"/>
  <path d="M280 183C293 217 303 260 302 330" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="6" stroke-linecap="round"/>
  <path d="M680 183C667 217 657 260 658 330" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="6" stroke-linecap="round"/>
</g>
</svg>`

  const shadowSvg = side === 'front'
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760">
<rect width="960" height="760" fill="transparent"/>
<path d="M358 196C332 216 314 254 308 313" fill="none" stroke="rgba(0,0,0,0.18)" stroke-width="12" stroke-linecap="round"/>
<path d="M602 196C628 216 646 254 652 313" fill="none" stroke="rgba(0,0,0,0.18)" stroke-width="12" stroke-linecap="round"/>
<path d="M401 207C415 285 418 372 404 456" fill="none" stroke="rgba(0,0,0,0.15)" stroke-width="6" stroke-linecap="round"/>
<path d="M560 207C546 285 543 372 557 456" fill="none" stroke="rgba(0,0,0,0.15)" stroke-width="6" stroke-linecap="round"/>
<path d="M480 183C480 262 480 390 480 653" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="10" stroke-linecap="round"/>
</svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760">
<rect width="960" height="760" fill="transparent"/>
<path d="M336 194C365 242 375 301 373 404" fill="none" stroke="rgba(0,0,0,0.14)" stroke-width="8" stroke-linecap="round"/>
<path d="M624 194C595 242 585 301 587 404" fill="none" stroke="rgba(0,0,0,0.14)" stroke-width="8" stroke-linecap="round"/>
<path d="M480 175C480 252 480 388 480 658" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="8" stroke-linecap="round"/>
</svg>`

  const highlightSvg = side === 'front'
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760">
<rect width="960" height="760" fill="transparent"/>
<path d="M393 206C420 214 447 218 480 218C513 218 540 214 567 206" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="5" stroke-linecap="round"/>
<path d="M360 204C344 230 335 252 330 282" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10" stroke-linecap="round"/>
<path d="M600 204C616 230 625 252 630 282" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10" stroke-linecap="round"/>
<rect x="463" y="190" width="34" height="420" rx="17" fill="rgba(255,255,255,0.06)"/>
</svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760">
<rect width="960" height="760" fill="transparent"/>
<path d="M390 204C417 212 446 216 480 216C514 216 543 212 570 204" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
<rect x="469" y="174" width="22" height="440" rx="11" fill="rgba(255,255,255,0.05)"/>
</svg>`

  return {
    width: 960,
    height: 760,
    printArea,
    baseSvg,
    shadowSvg,
    highlightSvg,
  }
}

function getModelMockupLayers(side, shirtColor) {
  const color = shirtColor || '#000000'
  const printArea = side === 'front'
    ? { x: 368, y: 214, w: 222, h: 214 }
    : { x: 370, y: 204, w: 220, h: 226 }

  const baseSvg = side === 'front'
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760">
<defs>
  <linearGradient id="bg" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#181d22"/>
    <stop offset="100%" stop-color="#0b0c0f"/>
  </linearGradient>
  <linearGradient id="armShade" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" stop-color="rgba(0,0,0,0.12)"/>
    <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
  </linearGradient>
</defs>
<rect width="960" height="760" fill="url(#bg)"/>
<circle cx="790" cy="86" r="90" fill="rgba(123,209,249,0.06)"/>
<circle cx="160" cy="650" r="140" fill="rgba(14,125,161,0.05)"/>
<path d="M480 101C446 101 422 123 422 158V176H538V158C538 123 514 101 480 101Z" fill="#0f1114"/>
<ellipse cx="480" cy="199" rx="57" ry="67" fill="#c9966e"/>
<path d="M424 156C436 128 454 113 480 113C506 113 524 128 536 156V178H424Z" fill="#14171b"/>
<path d="M347 242L266 286L254 515L266 522L357 437Z" fill="#c9966e"/>
<path d="M613 242L694 286L706 515L694 522L603 437Z" fill="#c9966e"/>
<path d="M338 247C338 228 356 214 384 214H576C604 214 622 228 622 247V614C622 644 597 668 567 668H393C363 668 338 644 338 614Z" fill="${color}"/>
<path d="M338 247C338 228 356 214 384 214H576C604 214 622 228 622 247V614C622 644 597 668 567 668H393C363 668 338 644 338 614Z" fill="url(#armShade)"/>
<path d="M338 247L288 284L306 430L355 396Z" fill="${color}"/>
<path d="M622 247L672 284L654 430L605 396Z" fill="${color}"/>
<path d="M414 214C427 235 451 246 480 246C509 246 533 235 546 214" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="4" stroke-linecap="round"/>
<path d="M430 220C443 234 460 241 480 241C500 241 517 234 530 220" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="8" stroke-linecap="round"/>
</svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760">
<defs>
  <linearGradient id="bg" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#181d22"/>
    <stop offset="100%" stop-color="#0b0c0f"/>
  </linearGradient>
</defs>
<rect width="960" height="760" fill="url(#bg)"/>
<circle cx="820" cy="86" r="84" fill="rgba(123,209,249,0.05)"/>
<circle cx="120" cy="650" r="150" fill="rgba(14,125,161,0.05)"/>
<path d="M480 101C446 101 422 123 422 158V176H538V158C538 123 514 101 480 101Z" fill="#0f1114"/>
<ellipse cx="480" cy="199" rx="57" ry="67" fill="#c9966e"/>
<path d="M424 156C436 128 454 113 480 113C506 113 524 128 536 156V178H424Z" fill="#14171b"/>
<path d="M347 242L266 286L254 515L266 522L357 437Z" fill="#c9966e"/>
<path d="M613 242L694 286L706 515L694 522L603 437Z" fill="#c9966e"/>
<path d="M338 247C338 228 356 214 384 214H576C604 214 622 228 622 247V614C622 644 597 668 567 668H393C363 668 338 644 338 614Z" fill="${color}"/>
<path d="M338 247L288 284L306 430L355 396Z" fill="${color}"/>
<path d="M622 247L672 284L654 430L605 396Z" fill="${color}"/>
<rect x="466" y="220" width="28" height="366" rx="14" fill="rgba(255,255,255,0.05)"/>
<path d="M430 220C443 228 460 233 480 233C500 233 517 228 530 220" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="4" stroke-linecap="round"/>
</svg>`

  const shadowSvg = side === 'front'
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760">
<path d="M369 254C352 295 346 350 347 446" fill="none" stroke="rgba(0,0,0,0.16)" stroke-width="10" stroke-linecap="round"/>
<path d="M591 254C608 295 614 350 613 446" fill="none" stroke="rgba(0,0,0,0.16)" stroke-width="10" stroke-linecap="round"/>
<path d="M480 246C480 315 480 430 480 612" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="8" stroke-linecap="round"/>
</svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760">
<path d="M392 253C383 312 381 381 388 488" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="8" stroke-linecap="round"/>
<path d="M568 253C577 312 579 381 572 488" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="8" stroke-linecap="round"/>
<path d="M480 232C480 310 480 430 480 598" fill="none" stroke="rgba(0,0,0,0.1)" stroke-width="8" stroke-linecap="round"/>
</svg>`

  const highlightSvg = side === 'front'
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760">
<path d="M414 222C430 232 452 238 480 238C508 238 530 232 546 222" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="4" stroke-linecap="round"/>
<rect x="470" y="230" width="20" height="338" rx="10" fill="rgba(255,255,255,0.05)"/>
</svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760">
<path d="M422 224C438 232 457 236 480 236C503 236 522 232 538 224" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="3.5" stroke-linecap="round"/>
<rect x="472" y="232" width="16" height="320" rx="8" fill="rgba(255,255,255,0.04)"/>
</svg>`

  return {
    width: 960,
    height: 760,
    printArea,
    baseSvg,
    shadowSvg,
    highlightSvg,
  }
}

function getMockupConfig(mode, side, shirtColor) {
  return mode === 'model'
    ? getModelMockupLayers(side, shirtColor)
    : getFlatMockupLayers(side, shirtColor)
}

function roundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function drawDesignLayer(ctx, designImage, placement, printArea) {
  if (!designImage || !placement) return

  const centerX = printArea.x + (printArea.w / 2) + ((placement.x || 0) * printArea.w)
  const centerY = printArea.y + (printArea.h / 2) + ((placement.y || 0) * printArea.h)
  const drawWidth = Math.max(24, printArea.w * (placement.widthRatio || 0.35))
  const drawHeight = Math.max(24, printArea.h * (placement.heightRatio || 0.35))

  ctx.save()
  roundedRectPath(ctx, printArea.x, printArea.y, printArea.w, printArea.h, 18)
  ctx.clip()

  ctx.translate(centerX, centerY)
  ctx.rotate(placement.rotation || 0)
  ctx.transform(1, -0.04, 0.05, 1, 0, 0)
  ctx.drawImage(designImage, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight)
  ctx.restore()
}

export default function LiveTshirtViewer({ shirtColor, designTexture, artworkPlacement, artworkSync, currentView = 'front', onClose }) {
  const canvasRef = useRef(null)
  const viewportRef = useRef(null)
  const dragRef = useRef({ active: false, startX: 0, startY: 0, panX: 0, panY: 0 })

  const [side, setSide] = useState(currentView)
  const [mode, setMode] = useState('flat')
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [status, setStatus] = useState('Waiting for 2D design sync.')
  const [renderError, setRenderError] = useState('')

  useEffect(() => {
    setSide(currentView)
  }, [currentView])

  useEffect(() => {
    let cancelled = false

    async function renderMockup() {
      const canvas = canvasRef.current
      if (!canvas) return

      const cfg = getMockupConfig(mode, side, shirtColor)
      const ctx = canvas.getContext('2d')
      canvas.width = cfg.width
      canvas.height = cfg.height

      ctx.clearRect(0, 0, cfg.width, cfg.height)
      setRenderError('')
      setStatus(designTexture ? 'Rendering synchronized 2.5D mockup from the 2D designer.' : 'No design texture found. Showing shirt-only mockup.')

      try {
        const [baseImg, shadowImg, highlightImg, designImg] = await Promise.all([
          loadImage(makeSvgDataUrl(cfg.baseSvg)),
          loadImage(makeSvgDataUrl(cfg.shadowSvg)),
          loadImage(makeSvgDataUrl(cfg.highlightSvg)),
          loadImage(designTexture),
        ])

        if (cancelled) return

        if (baseImg) {
          ctx.drawImage(baseImg, 0, 0, cfg.width, cfg.height)
        }

        drawDesignLayer(ctx, designImg, artworkPlacement, cfg.printArea)

        if (shadowImg) {
          ctx.save()
          ctx.globalCompositeOperation = 'multiply'
          ctx.drawImage(shadowImg, 0, 0, cfg.width, cfg.height)
          ctx.restore()
        }

        if (highlightImg) {
          ctx.save()
          ctx.globalCompositeOperation = 'screen'
          ctx.drawImage(highlightImg, 0, 0, cfg.width, cfg.height)
          ctx.restore()
        }

        if (designTexture && !artworkPlacement) {
          setStatus('Artwork texture loaded, but no placement data came from the 2D designer.')
        } else if (designTexture && artworkPlacement) {
          setStatus('2D artwork synced. Size, placement, colors, and rotation are coming from the Fabric canvas.')
        }
      } catch (error) {
        if (cancelled) return
        setRenderError('Mockup render failed. Try another design or reopen the preview.')
        setStatus('Canvas render failed.')
      }
    }

    renderMockup()
    return () => {
      cancelled = true
    }
  }, [artworkPlacement, designTexture, mode, shirtColor, side])

  const resetViewport = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  const handleWheel = (event) => {
    event.preventDefault()
    const nextZoom = Math.min(2.4, Math.max(0.8, zoom + (event.deltaY > 0 ? -0.12 : 0.12)))
    setZoom(Number(nextZoom.toFixed(2)))
  }

  const handlePointerDown = (event) => {
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      panX: pan.x,
      panY: pan.y,
    }
  }

  const handlePointerMove = (event) => {
    if (!dragRef.current.active) return
    const dx = event.clientX - dragRef.current.startX
    const dy = event.clientY - dragRef.current.startY
    setPan({
      x: dragRef.current.panX + dx,
      y: dragRef.current.panY + dy,
    })
  }

  const handlePointerUp = () => {
    dragRef.current.active = false
  }

  const downloadPreview = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `demonz-${mode}-${side}-mockup.png`
    link.href = canvas.toDataURL('image/png')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
      <div className="bg-[#0d0e0f] border border-[#333333] w-full max-w-6xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#333333]">
          <div>
            <p className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.18em] uppercase text-[#7bd1f9] mb-1">2.5D Preview</p>
            <h2 className="font-['Bebas_Neue'] text-[32px] leading-8 text-[#e3e2e2] uppercase">Live Mockup Viewer</h2>
          </div>
          <button onClick={onClose} className="text-[#bec8ce] hover:text-[#e3e2e2] transition-colors">
            <CloseIcon />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-0">
          <div className="min-h-[620px] bg-[radial-gradient(circle_at_top,_rgba(123,209,249,0.14),_transparent_28%),linear-gradient(180deg,#16191b_0%,#0d0e0f_100%)]">
            <div className="flex items-center justify-between gap-3 border-b border-[#333333] px-5 py-3">
              <p className="font-['Inter'] text-[11px] leading-4 tracking-[0.08em] font-semibold uppercase text-[#899298]">
                Scroll to zoom. Drag to pan.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetViewport}
                  className="inline-flex items-center gap-2 border border-[#3f484d] bg-[#111111] px-3 py-2 font-['Inter'] text-[11px] leading-4 tracking-[0.08em] font-semibold uppercase text-[#bec8ce] transition-all hover:border-[#bec8ce]"
                >
                  <ResetViewIcon />
                  Reset View
                </button>
                <button
                  type="button"
                  onClick={downloadPreview}
                  className="inline-flex items-center gap-2 bg-[#0e7da1] px-3 py-2 font-['Inter'] text-[11px] leading-4 tracking-[0.08em] font-semibold uppercase text-[#f8fcff] transition-all hover:brightness-110"
                >
                  <DownloadIcon />
                  Export PNG
                </button>
              </div>
            </div>

            <div
              ref={viewportRef}
              className="relative flex min-h-[620px] items-center justify-center overflow-hidden"
              onWheel={handleWheel}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              <div
                className="cursor-grab active:cursor-grabbing select-none"
                onPointerDown={handlePointerDown}
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                  transition: dragRef.current.active ? 'none' : 'transform 180ms ease-out',
                }}
              >
                <canvas
                  ref={canvasRef}
                  className="block max-h-[70vh] w-full max-w-[960px] rounded-[2px] border border-[#222628] bg-[#121418] shadow-[0_30px_80px_rgba(0,0,0,0.38)]"
                />
              </div>
            </div>
          </div>

          <div className="border-l border-[#333333] p-6 space-y-6">
            <div className="bg-[#111111] border border-[#333333] p-5">
              <h3 className="font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] mb-4">Preview Type</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMode('flat')}
                  className={`py-3 border font-['Inter'] text-[12px] leading-4 tracking-[0.08em] font-semibold uppercase transition-all ${mode === 'flat' ? 'border-[#0e7da1] bg-[#0e7da1]/10 text-[#7bd1f9]' : 'border-[#3f484d] text-[#bec8ce] hover:border-[#bec8ce]'}`}
                >
                  Flat Mockup
                </button>
                <button
                  type="button"
                  onClick={() => setMode('model')}
                  className={`py-3 border font-['Inter'] text-[12px] leading-4 tracking-[0.08em] font-semibold uppercase transition-all ${mode === 'model' ? 'border-[#0e7da1] bg-[#0e7da1]/10 text-[#7bd1f9]' : 'border-[#3f484d] text-[#bec8ce] hover:border-[#bec8ce]'}`}
                >
                  Model Wear
                </button>
              </div>
            </div>

            <div className="bg-[#111111] border border-[#333333] p-5">
              <h3 className="font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] mb-4">View Side</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSide('front')}
                  className={`py-3 border font-['Inter'] text-[12px] leading-4 tracking-[0.08em] font-semibold uppercase transition-all ${side === 'front' ? 'border-[#0e7da1] bg-[#0e7da1]/10 text-[#7bd1f9]' : 'border-[#3f484d] text-[#bec8ce] hover:border-[#bec8ce]'}`}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => setSide('back')}
                  className={`py-3 border font-['Inter'] text-[12px] leading-4 tracking-[0.08em] font-semibold uppercase transition-all ${side === 'back' ? 'border-[#0e7da1] bg-[#0e7da1]/10 text-[#7bd1f9]' : 'border-[#3f484d] text-[#bec8ce] hover:border-[#bec8ce]'}`}
                >
                  Back
                </button>
              </div>
            </div>

            <div className="bg-[#111111] border border-[#333333] p-5">
              <h3 className="font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] mb-3">What You Are Seeing</h3>
              <p className="font-['Inter'] text-[13px] leading-6 text-[#bec8ce]">
                This preview uses layered 2.5D mockups: base shirt, your exact Fabric artwork, then shadow and highlight overlays for a realistic print feel.
              </p>
            </div>

            <DebugTextureCard designTexture={designTexture} />

            <div className="bg-[#111111] border border-[#333333] p-5">
              <h3 className="font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] mb-3">Debug Status</h3>
              <p className={`font-['Inter'] text-[12px] leading-5 ${renderError ? 'text-[#ffb4ab]' : 'text-[#899298]'}`}>
                {renderError || status}
              </p>
              <div className="mt-3 border-t border-[#333333] pt-3 space-y-1">
                <p className="font-['Inter'] text-[11px] leading-5 text-[#899298] uppercase tracking-[0.08em] mb-2">2D Sync</p>
                <p className="font-['Inter'] text-[11px] leading-4 text-[#bec8ce]">Status: {artworkSync ? 'Live synchronized' : 'No active design data'}</p>
                <p className="font-['Inter'] text-[11px] leading-4 text-[#bec8ce]">Source: {artworkSync?.source || 'n/a'}</p>
                <p className="font-['Inter'] text-[11px] leading-4 text-[#bec8ce]">Normalized center: {artworkSync ? `${artworkSync.normalized.centerX.toFixed(3)}, ${artworkSync.normalized.centerY.toFixed(3)}` : 'n/a'}</p>
                <p className="font-['Inter'] text-[11px] leading-4 text-[#bec8ce]">Normalized size: {artworkSync ? `${artworkSync.normalized.widthRatio.toFixed(3)} x ${artworkSync.normalized.heightRatio.toFixed(3)}` : 'n/a'}</p>
                <p className="font-['Inter'] text-[11px] leading-4 text-[#bec8ce]">Rotation: {artworkSync ? `${artworkSync.object.angle.toFixed(1)} deg` : 'n/a'}</p>
                <p className="font-['Inter'] text-[11px] leading-4 text-[#bec8ce]">Zoom / Pan: {zoom.toFixed(2)}x, {Math.round(pan.x)} / {Math.round(pan.y)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
