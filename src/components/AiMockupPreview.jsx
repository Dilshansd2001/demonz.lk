import { useMemo, useState } from 'react'
import { aiAPI } from '../services/api'

const SHIRT_COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Onyx', hex: '#1a1a1a' },
  { name: 'Charcoal', hex: '#2d2d2d' },
  { name: 'Crimson', hex: '#8b0000' },
  { name: 'Phantom Grey', hex: '#6b7280' },
]

function Icon({ children, className = 'h-4 w-4' }) {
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
      {children}
    </svg>
  )
}

function CloseIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </Icon>
  )
}

function SparklesIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z" />
      <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
      <path d="M5 14l.7 1.6L7.3 16l-1.6.7L5 18.3l-.7-1.6L2.7 16l1.6-.4L5 14z" />
    </Icon>
  )
}

function RefreshIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M3 12a9 9 0 101.9-5.5" />
      <path d="M3 4v5h5" />
    </Icon>
  )
}

function DownloadIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M12 4v10" />
      <path d="M8 10l4 4 4-4" />
      <path d="M4 20h16" />
    </Icon>
  )
}

function hexToColorName(hex) {
  const normalized = (hex || '').toLowerCase()
  return SHIRT_COLORS.find((color) => color.hex.toLowerCase() === normalized)?.name || 'Black'
}

function makeSvgDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function downloadImage(url, filename) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function getReferenceModelSvg({ modelType, side, shirtColor, fit }) {
  const color = shirtColor || '#000000'
  const isMale = modelType === 'male'
  const fitIsOversized = fit === 'oversized'
  const skin = '#c9966e'
  const hair = isMale ? '#0e1013' : '#141519'
  const pants = isMale ? '#1d1f24' : '#17181c'
  const shoulderWidth = fitIsOversized ? 332 : 304
  const shirtTop = fitIsOversized ? 214 : 222
  const leftX = 480 - (shoulderWidth / 2)
  const rightX = 480 + (shoulderWidth / 2)

  const torsoFront = `M${leftX} ${shirtTop} C${leftX} 228 ${leftX + 20} 205 395 205 H565 C${rightX - 20} 205 ${rightX} 228 ${rightX} ${shirtTop} V606 C${rightX} 648 610 676 570 676 H390 C350 676 ${leftX} 648 ${leftX} 606 Z`
  const torsoBack = `M${leftX} ${shirtTop} C${leftX} 228 ${leftX + 18} 206 398 206 H562 C${rightX - 18} 206 ${rightX} 228 ${rightX} ${shirtTop} V606 C${rightX} 648 610 676 570 676 H390 C350 676 ${leftX} 648 ${leftX} 606 Z`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 1280">
<defs>
  <linearGradient id="bg" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#161b20"/>
    <stop offset="100%" stop-color="#090a0d"/>
  </linearGradient>
  <linearGradient id="shirtGrad" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="${color}"/>
    <stop offset="100%" stop-color="${color}"/>
  </linearGradient>
</defs>
<rect width="960" height="1280" fill="url(#bg)"/>
<circle cx="788" cy="130" r="120" fill="rgba(123,209,249,0.05)"/>
<circle cx="140" cy="1110" r="170" fill="rgba(14,125,161,0.05)"/>
<path d="M480 152 C444 152 418 176 418 214 V232 H542 V214 C542 176 516 152 480 152 Z" fill="${hair}"/>
<ellipse cx="480" cy="274" rx="62" ry="74" fill="#c9966e"/>
<path d="M422 208 C436 174 454 160 480 160 C506 160 524 174 538 208 V232 H422 Z" fill="${hair}"/>
<path d="M356 320 L282 366 L264 668 L280 676 L368 530 Z" fill="${skin}"/>
<path d="M604 320 L678 366 L696 668 L680 676 L592 530 Z" fill="${skin}"/>
<path d="${side === 'front' ? torsoFront : torsoBack}" fill="url(#shirtGrad)"/>
<path d="M${leftX} ${shirtTop} L304 360 L332 568 L392 520 Z" fill="${color}"/>
<path d="M${rightX} ${shirtTop} L656 360 L628 568 L568 520 Z" fill="${color}"/>
${side === 'front'
    ? `<path d="M414 210 C432 244 454 256 480 256 C506 256 528 244 546 210" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="5" stroke-linecap="round"/>
       <path d="M430 224 C446 240 462 246 480 246 C498 246 514 240 530 224" fill="none" stroke="rgba(0,0,0,0.14)" stroke-width="10" stroke-linecap="round"/>`
    : `<rect x="468" y="226" width="24" height="390" rx="12" fill="rgba(255,255,255,0.05)"/>
       <path d="M432 224 C446 234 462 240 480 240 C498 240 514 234 528 224" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="5" stroke-linecap="round"/>`}
<path d="M392 746 L380 1120 H448 L456 748 Z" fill="${pants}"/>
<path d="M568 746 L580 1120 H512 L504 748 Z" fill="${pants}"/>
<rect x="380" y="1110" width="68" height="16" rx="8" fill="#101115"/>
<rect x="512" y="1110" width="68" height="16" rx="8" fill="#101115"/>
<path d="M366 474 C356 566 356 626 370 702" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="10" stroke-linecap="round"/>
<path d="M594 474 C604 566 604 626 590 702" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="10" stroke-linecap="round"/>
<text x="70" y="94" font-family="Bebas Neue" font-size="82" fill="rgba(123,209,249,0.12)" letter-spacing="5">DEMONZ</text>
</svg>`
}

async function svgToPngDataUrl(svg) {
  const image = await new Promise((resolve, reject) => {
    const nextImage = new window.Image()
    nextImage.onload = () => resolve(nextImage)
    nextImage.onerror = reject
    nextImage.src = makeSvgDataUrl(svg)
  })

  const canvas = document.createElement('canvas')
  canvas.width = 960
  canvas.height = 1280
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}

export default function AiMockupPreview({
  shirtColor,
  artworkImage,
  artworkPlacement,
  currentView = 'front',
  initialMockups = [],
  onGenerated,
  onClose,
}) {
  const [modelType, setModelType] = useState('male')
  const [side, setSide] = useState(currentView || 'front')
  const [fit, setFit] = useState('oversized')
  const [selectedColor, setSelectedColor] = useState(hexToColorName(shirtColor))
  const [mockups, setMockups] = useState(initialMockups)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')

  const selectedColorHex = useMemo(
    () => SHIRT_COLORS.find((color) => color.name === selectedColor)?.hex || '#000000',
    [selectedColor]
  )

  const handleGenerate = async () => {
    if (!artworkImage) {
      setError('Add artwork to the 2D designer before generating AI previews.')
      return
    }

    setLoading(true)
    setError('')
    setErrorCode('')

    try {
      const sides = side === 'both' ? ['front', 'back'] : [side]
      const baseModelImages = {}

      for (const currentSide of sides) {
        const svg = getReferenceModelSvg({
          modelType,
          side: currentSide,
          shirtColor: selectedColorHex,
          fit,
        })
        baseModelImages[currentSide] = await svgToPngDataUrl(svg)
      }

      const placement = side === 'both'
        ? { front: artworkPlacement, back: artworkPlacement }
        : artworkPlacement

      const data = await aiAPI.generateGeminiMockup({
        designImage: artworkImage,
        baseModelImages,
        shirtColor: selectedColor,
        side,
        modelType,
        fit,
        placement,
      })

      const nextMockups = data.mockups || []
      setMockups(nextMockups)
      onGenerated?.(nextMockups)
    } catch (err) {
      setErrorCode(err.response?.data?.code || '')
      setError(err.response?.data?.message || 'Failed to generate AI model preview. Please retry.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="max-h-[92vh] w-full max-w-6xl overflow-y-auto border border-[#333333] bg-[#0d0e0f]">
        <div className="flex items-center justify-between border-b border-[#333333] px-6 py-4">
          <div>
            <h2 className="font-['Bebas_Neue'] text-[32px] leading-8 uppercase text-[#e3e2e2]">AI Model Preview</h2>
            <p className="font-['Inter'] text-[12px] leading-5 text-[#899298]">
              Visual preview only. Final print file stays the original Fabric transparent PNG.
            </p>
          </div>
          <button onClick={onClose} className="text-[#bec8ce] transition-colors hover:text-[#e3e2e2]">
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-[320px_1fr]">
          <div className="space-y-5">
            <div className="border border-[#333333] bg-[#111111] p-5">
              <h3 className="mb-4 font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2]">Controls</h3>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce]">Model</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setModelType('male')} className={`border px-3 py-3 font-['Inter'] text-[11px] font-semibold uppercase tracking-[0.08em] transition-all ${modelType === 'male' ? 'border-[#0e7da1] bg-[#0e7da1]/10 text-[#7bd1f9]' : 'border-[#3f484d] text-[#bec8ce] hover:border-[#bec8ce]'}`}>Male</button>
                    <button type="button" onClick={() => setModelType('female')} className={`border px-3 py-3 font-['Inter'] text-[11px] font-semibold uppercase tracking-[0.08em] transition-all ${modelType === 'female' ? 'border-[#0e7da1] bg-[#0e7da1]/10 text-[#7bd1f9]' : 'border-[#3f484d] text-[#bec8ce] hover:border-[#bec8ce]'}`}>Female</button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce]">Side</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['front', 'back', 'both'].map((value) => (
                      <button key={value} type="button" onClick={() => setSide(value)} className={`border px-3 py-3 font-['Inter'] text-[11px] font-semibold uppercase tracking-[0.08em] transition-all ${side === value ? 'border-[#0e7da1] bg-[#0e7da1]/10 text-[#7bd1f9]' : 'border-[#3f484d] text-[#bec8ce] hover:border-[#bec8ce]'}`}>{value}</button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce]">Fit</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setFit('oversized')} className={`border px-3 py-3 font-['Inter'] text-[11px] font-semibold uppercase tracking-[0.08em] transition-all ${fit === 'oversized' ? 'border-[#0e7da1] bg-[#0e7da1]/10 text-[#7bd1f9]' : 'border-[#3f484d] text-[#bec8ce] hover:border-[#bec8ce]'}`}>Oversized</button>
                    <button type="button" onClick={() => setFit('regular')} className={`border px-3 py-3 font-['Inter'] text-[11px] font-semibold uppercase tracking-[0.08em] transition-all ${fit === 'regular' ? 'border-[#0e7da1] bg-[#0e7da1]/10 text-[#7bd1f9]' : 'border-[#3f484d] text-[#bec8ce] hover:border-[#bec8ce]'}`}>Regular</button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce]">T-Shirt Color</label>
                  <div className="grid grid-cols-3 gap-2">
                    {SHIRT_COLORS.map((color) => (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color.name)}
                        className={`flex flex-col items-center gap-2 border px-2 py-3 transition-all ${selectedColor === color.name ? 'border-[#7bd1f9] bg-[#7bd1f9]/10' : 'border-[#3f484d] hover:border-[#bec8ce]'}`}
                      >
                        <span className="h-7 w-7 rounded-full border border-[#3f484d]" style={{ backgroundColor: color.hex }} />
                        <span className="font-['Inter'] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#bec8ce]">{color.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-[#333333] pt-5">
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={loading}
                  className={`flex w-full items-center justify-center gap-2 py-3 font-['Inter'] text-[12px] font-semibold uppercase tracking-[0.08em] transition-all ${loading ? 'cursor-not-allowed bg-[#333333] text-[#666666]' : 'bg-[#0e7da1] text-[#f8fcff] hover:brightness-110'}`}
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#666666] border-t-transparent" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <SparklesIcon className="h-[18px] w-[18px]" />
                      Generate AI Model Preview
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 border border-[#3f484d] bg-[#1b1c1c] py-3 font-['Inter'] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#bec8ce] transition-all hover:border-[#bec8ce] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshIcon className="h-[18px] w-[18px]" />
                  Retry
                </button>
              </div>
            </div>

            <div className="border border-[#333333] bg-[#111111] p-5">
              <h3 className="mb-3 font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2]">Source Artwork</h3>
              <div className="border border-[#333333] bg-[#0d0e0f] p-3">
                <img src={artworkImage} alt="Artwork preview" className="mx-auto max-h-56 w-auto object-contain" />
              </div>
              <p className="mt-3 font-['Inter'] text-[12px] leading-5 text-[#899298]">
                The uploaded artwork is sent as the print reference. The AI preview is visual only and does not replace the production file.
              </p>
            </div>
          </div>

          <div className="border border-[#333333] bg-[#111111] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-['Bebas_Neue'] text-[18px] leading-5 tracking-[0.08em] uppercase text-[#e3e2e2]">Generated Mockups</h3>
                <p className="font-['Inter'] text-[12px] leading-5 text-[#899298]">
                  Gemini-backed realistic previews saved to Cloudinary and attached to the custom request.
                </p>
              </div>
              {mockups.length > 0 && (
                <button type="button" onClick={() => mockups.forEach((mockup) => downloadImage(mockup.url, `demonz-ai-${mockup.side}.png`))} className="flex items-center gap-2 bg-[#1b1c1c] px-3 py-2 font-['Inter'] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#bec8ce] transition-all hover:bg-[#222425]">
                  <DownloadIcon className="h-[18px] w-[18px]" />
                  Download
                </button>
              )}
            </div>

            {loading && (
              <div className="flex min-h-[520px] items-center justify-center border border-dashed border-[#3f484d] bg-[#0d0e0f]">
                <div className="flex flex-col items-center gap-4 text-center">
                  <span className="h-10 w-10 animate-spin rounded-full border-2 border-[#7bd1f9] border-t-transparent" />
                  <div>
                    <p className="font-['Bebas_Neue'] text-[22px] uppercase tracking-[0.08em] text-[#e3e2e2]">Building Studio Mockups</p>
                    <p className="font-['Inter'] text-[13px] leading-5 text-[#899298]">
                      Sending your transparent artwork and blank model references to Gemini.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {!loading && mockups.length === 0 && (
              <div className="flex min-h-[520px] items-center justify-center border border-dashed border-[#3f484d] bg-[#0d0e0f] p-8 text-center">
                <div>
                  <p className="font-['Bebas_Neue'] text-[26px] uppercase tracking-[0.08em] text-[#e3e2e2]">No AI Preview Yet</p>
                  <p className="mx-auto mt-2 max-w-md font-['Inter'] text-[13px] leading-6 text-[#899298]">
                    Pick the model, side, fit, and shirt color, then generate a realistic DEMONZ streetwear model shot.
                  </p>
                </div>
              </div>
            )}

            {!loading && mockups.length > 0 && (
              <div className={`grid gap-4 ${mockups.length === 1 ? 'grid-cols-1' : 'grid-cols-1 xl:grid-cols-2'}`}>
                {mockups.map((mockup) => (
                  <div key={`${mockup.side}-${mockup.url}`} className="overflow-hidden border border-[#333333] bg-[#0d0e0f]">
                    <img src={mockup.url} alt={`${mockup.side} mockup`} className="h-[520px] w-full object-cover" />
                    <div className="flex items-center justify-between border-t border-[#333333] px-4 py-3">
                      <div>
                        <p className="font-['Bebas_Neue'] text-[15px] uppercase tracking-[0.08em] text-[#e3e2e2]">{mockup.side} view</p>
                        <p className="font-['Inter'] text-[11px] leading-4 text-[#899298]">{mockup.modelType} model • {mockup.fit} fit • {mockup.shirtColor}</p>
                      </div>
                      <button type="button" onClick={() => downloadImage(mockup.url, `demonz-ai-${mockup.side}.png`)} className="flex items-center gap-2 bg-[#1b1c1c] px-3 py-2 font-['Inter'] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#bec8ce] transition-all hover:bg-[#222425]">
                        <DownloadIcon className="h-[18px] w-[18px]" />
                        Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="mt-4 border border-[#5a2b2b] bg-[#241313] px-4 py-3">
                <p className="font-['Inter'] text-[13px] leading-5 text-[#ffb4ab]">{error}</p>
                {errorCode === 'GEMINI_QUOTA_EXCEEDED' && (
                  <p className="mt-2 font-['Inter'] text-[12px] leading-5 text-[#d7b7b7]">
                    Temporary workaround: use the nearby `Mockup Preview` button for the local 2.5D preview, or add Gemini billing/quota and retry.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
