import { useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react'
import { Canvas, FabricImage, IText, Group, Rect, Line, loadSVGFromString } from 'fabric'
import { designsAPI } from '../services/api'
import AiMockupPreview from './AiMockupPreview'
import TShirt3DPreview from './TShirt3DPreview'

const TSHIRT_COLORS = [
  { name: 'Black', hex: '#000000' }, { name: 'White', hex: '#ffffff' },
  { name: 'Onyx', hex: '#1a1a1a' }, { name: 'Charcoal', hex: '#2d2d2d' },
  { name: 'Crimson', hex: '#8b0000' }, { name: 'Phantom Grey', hex: '#6b7280' },
  { name: 'Navy', hex: '#1a2744' }, { name: 'Forest', hex: '#1b3a2d' },
  { name: 'Burgundy', hex: '#4a1525' }, { name: 'Sand', hex: '#c4a882' },
  { name: 'Steel', hex: '#4a5568' }, { name: 'Olive', hex: '#5c6b3f' },
]

const FONTS = [
  'Sora', 'Teko', 'Space Grotesk', 'Arial', 'Helvetica',
  'Georgia', 'Times New Roman', 'Courier New', 'Impact',
  'Anton', 'Oswald', 'Poppins', 'Montserrat',
]

function ToolbarIcon({ type, className = 'h-4 w-4' }) {
  const common = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  }

  switch (type) {
    case 'image':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.5" />
          <path d="M21 16l-5.5-5.5L7 19" />
        </svg>
      )
    case 'text':
      return (
        <svg {...common}>
          <path d="M4 6h16" />
          <path d="M12 6v12" />
          <path d="M8 18h8" />
        </svg>
      )
    case 'delete':
      return (
        <svg {...common}>
          <path d="M4 7h16" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
          <path d="M6 7l1 12h10l1-12" />
          <path d="M9 7V4h6v3" />
        </svg>
      )
    case 'reset':
      return (
        <svg {...common}>
          <path d="M3 12a9 9 0 101.9-5.5" />
          <path d="M3 4v5h5" />
        </svg>
      )
    case 'save':
      return (
        <svg {...common}>
          <path d="M5 4h11l3 3v13H5z" />
          <path d="M8 4v6h8V4" />
          <path d="M9 19v-5h6v5" />
        </svg>
      )
    case 'history':
      return (
        <svg {...common}>
          <path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.7L3 8" />
          <path d="M3 3v5h5" />
          <path d="M12 7v6l4 2" />
        </svg>
      )
    case 'guides':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M12 4v16M4 12h16" />
        </svg>
      )
    case 'preview':
      return (
        <svg {...common}>
          <path d="M12 3l2.2 4.5L19 8.2l-3.5 3.4.8 4.8L12 14l-4.3 2.4.8-4.8L5 8.2l4.8-.7z" />
        </svg>
      )
    case 'cube':
      return (
        <svg {...common}>
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
          <path d="M12 21v-9" />
          <path d="M20 7.5l-8 4.5-8-4.5" />
        </svg>
      )
    case 'download':
      return (
        <svg {...common}>
          <path d="M12 4v10" />
          <path d="M8 10l4 4 4-4" />
          <path d="M4 20h16" />
        </svg>
      )
    case 'drag':
      return (
        <svg {...common}>
          <path d="M12 3v18" />
          <path d="M3 12h18" />
          <path d="M12 3l-2 2" />
          <path d="M12 3l2 2" />
          <path d="M12 21l-2-2" />
          <path d="M12 21l2-2" />
          <path d="M3 12l2-2" />
          <path d="M3 12l2 2" />
          <path d="M21 12l-2-2" />
          <path d="M21 12l-2 2" />
        </svg>
      )
    case 'rotate':
      return (
        <svg {...common}>
          <path d="M20 11A8 8 0 106.3 6.3" />
          <path d="M20 4v7h-7" />
        </svg>
      )
    case 'tap':
      return (
        <svg {...common}>
          <path d="M12 4a2 2 0 012 2v6" />
          <path d="M9 10V8a2 2 0 114 0" />
          <path d="M12 20l-4-4V11a1.5 1.5 0 013 0v2-1a1.5 1.5 0 013 0v1a1.5 1.5 0 013 0v1a1.5 1.5 0 013 0v2l-4 4z" />
        </svg>
      )
    default:
      return null
  }
}

function getShirtSVG(color, view) {
  const c = color || '#000000'
  if (view === 'front') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 460"><defs><linearGradient id="teeBodyFront" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c}"/><stop offset="100%" stop-color="${c}"/></linearGradient><linearGradient id="leftShade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="rgba(0,0,0,0.15)"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/></linearGradient><linearGradient id="rightShade" x1="1" y1="0" x2="0" y2="0"><stop offset="0%" stop-color="rgba(0,0,0,0.15)"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/></linearGradient><linearGradient id="centerLight" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="rgba(255,255,255,0)"/><stop offset="0.5" stop-color="rgba(255,255,255,0.12)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="hemFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(255,255,255,0)"/><stop offset="100%" stop-color="rgba(0,0,0,0.1)"/></linearGradient><filter id="drop" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="rgba(0,0,0,0.18)"/></filter></defs><g filter="url(#drop)"><path d="M141 83C133 75 123 65 109 59L80 47L45 140C41 151 48 159 61 162L92 169V410C92 430 107 444 127 444H273C293 444 308 430 308 410V169L339 162C352 159 359 151 355 140L320 47L291 59C277 65 267 75 259 83L232 70C224 82 213 88 200 88C187 88 176 82 168 70L141 83Z" fill="url(#teeBodyFront)"/><path d="M92 169L114 178V406C114 422 123 432 138 432" fill="none" stroke="rgba(0,0,0,0.08)" stroke-width="2"/><path d="M308 169L286 178V406C286 422 277 432 262 432" fill="none" stroke="rgba(0,0,0,0.08)" stroke-width="2"/><path d="M90 60L55 144L70 148L104 70Z" fill="rgba(0,0,0,0.08)"/><path d="M310 60L345 144L330 148L296 70Z" fill="rgba(0,0,0,0.08)"/><rect x="92" y="168" width="33" height="276" fill="url(#leftShade)"/><rect x="275" y="168" width="33" height="276" fill="url(#rightShade)"/><rect x="185" y="98" width="30" height="346" rx="15" fill="url(#centerLight)"/><rect x="126" y="430" width="148" height="14" rx="7" fill="url(#hemFront)"/><path d="M158 74C169 87 184 94 200 94C216 94 231 87 242 74" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="2.2" stroke-linecap="round"/><path d="M152 82C164 96 236 96 248 82L241 70C230 79 216 84 200 84C184 84 170 79 159 70Z" fill="${c}" stroke="rgba(0,0,0,0.08)" stroke-width="1.2"/><path d="M134 95C119 110 109 123 102 144" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="5" stroke-linecap="round"/><path d="M266 95C281 110 291 123 298 144" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="5" stroke-linecap="round"/><path d="M128 188C133 220 135 252 129 327" fill="none" stroke="rgba(0,0,0,0.07)" stroke-width="2.1" stroke-linecap="round"/><path d="M272 188C267 220 265 252 271 327" fill="none" stroke="rgba(0,0,0,0.07)" stroke-width="2.1" stroke-linecap="round"/></g></svg>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 460"><defs><linearGradient id="teeBodyBack" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c}"/><stop offset="100%" stop-color="${c}"/></linearGradient><linearGradient id="leftShadeBack" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="rgba(0,0,0,0.14)"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/></linearGradient><linearGradient id="rightShadeBack" x1="1" y1="0" x2="0" y2="0"><stop offset="0%" stop-color="rgba(0,0,0,0.14)"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/></linearGradient><linearGradient id="spineLight" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="rgba(255,255,255,0)"/><stop offset="50%" stop-color="rgba(255,255,255,0.08)"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/></linearGradient><linearGradient id="hemBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(255,255,255,0)"/><stop offset="100%" stop-color="rgba(0,0,0,0.1)"/></linearGradient><filter id="dropBack" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="rgba(0,0,0,0.18)"/></filter></defs><g filter="url(#dropBack)"><path d="M141 83C133 75 123 65 109 59L80 47L45 140C41 151 48 159 61 162L92 169V410C92 430 107 444 127 444H273C293 444 308 430 308 410V169L339 162C352 159 359 151 355 140L320 47L291 59C277 65 267 75 259 83L232 77C223 84 212 88 200 88C188 88 177 84 168 77L141 83Z" fill="url(#teeBodyBack)"/><path d="M90 60L55 144L70 148L104 70Z" fill="rgba(0,0,0,0.08)"/><path d="M310 60L345 144L330 148L296 70Z" fill="rgba(0,0,0,0.08)"/><rect x="92" y="168" width="33" height="276" fill="url(#leftShadeBack)"/><rect x="275" y="168" width="33" height="276" fill="url(#rightShadeBack)"/><rect x="190" y="92" width="20" height="352" rx="10" fill="url(#spineLight)"/><rect x="126" y="430" width="148" height="14" rx="7" fill="url(#hemBack)"/><path d="M171 72C179 76 189 79 200 79C211 79 221 76 229 72" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.8" stroke-linecap="round"/><path d="M173 78C182 84 218 84 227 78L224 71C217 75 209 77 200 77C191 77 183 75 176 71Z" fill="${c}" stroke="rgba(0,0,0,0.08)" stroke-width="1.1"/><path d="M128 188C134 232 134 284 127 335" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="2" stroke-linecap="round"/><path d="M272 188C266 232 266 284 273 335" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="2" stroke-linecap="round"/></g></svg>`
}

const PRINT_AREA = {
  safe: { left: 105, top: 170, width: 190, height: 165 },
  max: { left: 90, top: 155, width: 220, height: 195 },
  center: { x: 200, y: 250 },
}
const SNAP_THRESHOLD = 6

const LOCAL_DRAFT_KEY = 'demonz_design_draft'

const TShirtDesigner = forwardRef(function TShirtDesigner({ onDesignChange, onAiMockupsChange, email, formState }, ref) {
  const canvasEl = useRef(null)
  const canvasRef = useRef(null)
  const fileInputRef = useRef(null)
  const dirtyRef = useRef(false)
  const autoSaveRef = useRef(null)

  const [view, setView] = useState('front')
  const [shirtColor, setShirtColor] = useState('#000000')
  const [activeFont, setActiveFont] = useState('Sora')
  const [activeFontSize, setActiveFontSize] = useState(28)
  const [activeColor, setActiveColor] = useState('#ffffff')
  const [activeBold, setActiveBold] = useState(false)
  const [activeItalic, setActiveItalic] = useState(false)
  const [selected, setSelected] = useState(null)
  const [isText, setIsText] = useState(false)

  const [designs, setDesigns] = useState([])
  const [currentDesignId, setCurrentDesignId] = useState(null)
  const [designName, setDesignName] = useState('Untitled Design')
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState(null)
  const [showHistory, setShowHistory] = useState(false)
  const [loadingDesign, setLoadingDesign] = useState(false)
  const [showMockup, setShowMockup] = useState(false)
  const [show3DPreview, setShow3DPreview] = useState(false)
  const [showGuides, setShowGuides] = useState(true)
  const [printWarnings, setPrintWarnings] = useState([])
  const [hasDesignElements, setHasDesignElements] = useState(false)
  const [artworkTextureUrl, setArtworkTextureUrl] = useState('')
  const [artworkPlacement, setArtworkPlacement] = useState(null)
  const [artworkSync, setArtworkSync] = useState(null)
  const [generatedAiMockups, setGeneratedAiMockups] = useState([])
  const latestDesignURL = useRef(null)
  const showGuidesRef = useRef(true)
  const show3DPreviewRef = useRef(false)

  const markDirty = useCallback(() => { dirtyRef.current = true }, [])

  const getDesignState = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const full = canvas.toJSON()
    return {
      ...full,
      objects: (full.objects || []).filter((o) => !o._isShirt && !o._isGuide),
    }
  }, [])

  const getThumbnail = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return ''
    return canvas.toDataURL({ multiplier: 0.4, format: 'png' })
  }, [])

  const getArtworkSnapshot = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return { url: '', placement: null, sync: null }

    const activeObject = canvas.getActiveObject()
    if (activeObject) {
      canvas.discardActiveObject()
    }

    const designObjects = canvas.getObjects().filter((obj) => !obj._isShirt && !obj._isGuide)
    if (designObjects.length === 0) {
      if (activeObject) canvas.setActiveObject(activeObject)
      canvas.renderAll()
      return { url: '', placement: null, sync: null }
    }

    const bounds = designObjects.reduce((acc, obj) => {
      const rect = obj.getBoundingRect()
      return {
        left: Math.min(acc.left, rect.left),
        top: Math.min(acc.top, rect.top),
        right: Math.max(acc.right, rect.left + rect.width),
        bottom: Math.max(acc.bottom, rect.top + rect.height),
      }
    }, {
      left: Number.POSITIVE_INFINITY,
      top: Number.POSITIVE_INFINITY,
      right: Number.NEGATIVE_INFINITY,
      bottom: Number.NEGATIVE_INFINITY,
    })

    const padding = 12
    const cropLeft = Math.max(0, bounds.left - padding)
    const cropTop = Math.max(0, bounds.top - padding)
    const cropWidth = Math.min(canvas.getWidth() - cropLeft, (bounds.right - bounds.left) + (padding * 2))
    const cropHeight = Math.min(canvas.getHeight() - cropTop, (bounds.bottom - bounds.top) + (padding * 2))

    const hiddenObjects = []
    canvas.getObjects().forEach((obj) => {
      if (obj._isShirt || obj._isGuide) {
        hiddenObjects.push({ obj, visible: obj.visible })
        obj.set('visible', false)
      }
    })

    canvas.renderAll()
    const artworkUrl = canvas.toDataURL({
      multiplier: 2,
      format: 'png',
      left: cropLeft,
      top: cropTop,
      width: cropWidth,
      height: cropHeight,
    })

    hiddenObjects.forEach(({ obj, visible }) => obj.set('visible', visible))
    if (activeObject) {
      canvas.setActiveObject(activeObject)
    }
    canvas.renderAll()

    const { safe } = PRINT_AREA
    const designCenterX = cropLeft + (cropWidth / 2)
    const designCenterY = cropTop + (cropHeight / 2)
    const primaryObject = activeObject && !activeObject._isShirt && !activeObject._isGuide
      ? activeObject
      : designObjects[designObjects.length - 1]
    const primaryRect = primaryObject.getBoundingRect()
    const placement = {
      x: (designCenterX - (safe.left + (safe.width / 2))) / safe.width,
      y: (designCenterY - (safe.top + (safe.height / 2))) / safe.height,
      widthRatio: cropWidth / safe.width,
      heightRatio: cropHeight / safe.height,
      aspectRatio: cropWidth / Math.max(cropHeight, 1),
      rotation: designObjects.length === 1 ? ((designObjects[0].angle || 0) * Math.PI) / 180 : 0,
    }

    const sync = {
      object: {
        left: primaryObject.left || 0,
        top: primaryObject.top || 0,
        scaleX: primaryObject.scaleX || 1,
        scaleY: primaryObject.scaleY || 1,
        angle: primaryObject.angle || 0,
        width: primaryObject.width || primaryRect.width || 0,
        height: primaryObject.height || primaryRect.height || 0,
      },
      bounds: {
        left: cropLeft,
        top: cropTop,
        width: cropWidth,
        height: cropHeight,
      },
      normalized: {
        centerX: placement.x,
        centerY: placement.y,
        widthRatio: placement.widthRatio,
        heightRatio: placement.heightRatio,
        aspectRatio: placement.aspectRatio,
        angle: placement.rotation,
        left: (primaryRect.left - safe.left) / safe.width,
        top: (primaryRect.top - safe.top) / safe.height,
      },
      printArea: { ...safe },
      side: view,
      source: designObjects.length === 1 ? 'active-object' : 'combined-bounds',
      updatedAt: Date.now(),
    }

    return { url: artworkUrl, placement, sync }
  }, [view])

  const sync3DPreview = useCallback(() => {
    const snapshot = getArtworkSnapshot()
    setArtworkTextureUrl(snapshot.url)
    setArtworkPlacement(snapshot.placement)
    setArtworkSync(snapshot.sync)
  }, [getArtworkSnapshot])

  const notify = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const hasObjects = canvas.getObjects().some((obj) => !obj._isShirt && !obj._isGuide)
    setHasDesignElements(hasObjects)
    if (show3DPreviewRef.current) {
      sync3DPreview()
    }
    if (onDesignChange) {
      const url = canvas.toDataURL({ multiplier: 2 })
      latestDesignURL.current = url
      onDesignChange(url)
    }
  }, [onDesignChange, sync3DPreview])

  const normalizeCanvasStack = useCallback((canvas) => {
    if (!canvas) return

    canvas.getObjects().forEach((obj) => {
      if (obj._isShirt) {
        canvas.sendObjectToBack(obj)
      }
    })

    canvas.getObjects().forEach((obj) => {
      if (obj._isGuide) {
        canvas.bringObjectToFront(obj)
      }
    })
  }, [])

  const drawShirt = useCallback((canvas, color, v) => {
    const toRemove = []
    canvas.forEachObject((obj) => { if (obj._isShirt) toRemove.push(obj) })
    toRemove.forEach((obj) => canvas.remove(obj))

    const svg = getShirtSVG(color, v)
    return loadSVGFromString(svg).then(({ objects }) => {
      const group = new Group(objects, {
        selectable: false, evented: false, _isShirt: true,
      })
      canvas.add(group)
      normalizeCanvasStack(canvas)
      canvas.renderAll()
      notify()
    })
  }, [normalizeCanvasStack, notify])

  const drawGuides = useCallback((canvas) => {
    if (!canvas) return
    const toRemove = []
    canvas.forEachObject((obj) => { if (obj._isGuide) toRemove.push(obj) })
    toRemove.forEach((obj) => canvas.remove(obj))

    if (!showGuidesRef.current) {
      canvas.renderAll()
      return
    }

    const { safe, max, center } = PRINT_AREA

    const safeRect = new Rect({
      left: safe.left, top: safe.top, width: safe.width, height: safe.height,
      fill: 'transparent', stroke: '#22c55e', strokeWidth: 1,
      strokeDashArray: [5, 3],
      selectable: false, evented: false, _isGuide: true,
    })
    canvas.add(safeRect)

    const maxRect = new Rect({
      left: max.left, top: max.top, width: max.width, height: max.height,
      fill: 'transparent', stroke: '#f59e0b', strokeWidth: 1,
      strokeDashArray: [3, 3],
      selectable: false, evented: false, _isGuide: true,
    })
    canvas.add(maxRect)

    const vLine = new Line([center.x, safe.top, center.x, safe.top + safe.height], {
      stroke: '#22d3ee', strokeWidth: 1, strokeDashArray: [4, 4],
      selectable: false, evented: false, _isGuide: true,
    })
    canvas.add(vLine)

    const hLine = new Line([safe.left, center.y, safe.left + safe.width, center.y], {
      stroke: '#22d3ee', strokeWidth: 1, strokeDashArray: [4, 4],
      selectable: false, evented: false, _isGuide: true,
    })
    canvas.add(hLine)

    normalizeCanvasStack(canvas)
    canvas.renderAll()
  }, [normalizeCanvasStack])

  const saveToServer = useCallback(async (name) => {
    const canvas = canvasRef.current
    if (!canvas || !email) return null

    const state = getDesignState()
    const thumb = getThumbnail()
    const payload = {
      email,
      name: name || designName,
      canvasState: JSON.stringify(state),
      thumbnail: thumb,
      shirtColor,
      view,
      formState: formState || {},
    }

    try {
      let result
      if (currentDesignId) {
        result = await designsAPI.update(currentDesignId, payload)
      } else {
        result = await designsAPI.create(payload)
        setCurrentDesignId(result.design._id)
      }
      setLastSaved(new Date())
      dirtyRef.current = false
      return result
    } catch {
      return null
    }
  }, [email, designName, currentDesignId, shirtColor, view, formState, getDesignState, getThumbnail])

  const saveToLocal = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const state = getDesignState()
    const thumb = getThumbnail()
    try {
      localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify({
        canvasState: state,
        thumbnail: thumb,
        shirtColor,
        view,
        designName,
        savedAt: new Date().toISOString(),
      }))
      setLastSaved(new Date())
      dirtyRef.current = false
    } catch {}
  }, [getDesignState, getThumbnail, shirtColor, view, designName])

  const handleSave = useCallback(async () => {
    setSaving(true)
    if (email) {
      await saveToServer(designName)
    } else {
      saveToLocal()
    }
    setSaving(false)
  }, [email, designName, saveToServer, saveToLocal])

  const loadFromServer = useCallback(async (id) => {
    const canvas = canvasRef.current
    if (!canvas) return
    setLoadingDesign(true)
    try {
      const { design } = await designsAPI.get(id)
      const state = JSON.parse(design.canvasState)

      const toRemove = []
      canvas.forEachObject((obj) => { if (!obj._isShirt) toRemove.push(obj) })
      toRemove.forEach((obj) => canvas.remove(obj))

      const objects = state.objects || []
      if (objects.length > 0) {
        const temp = { ...state, objects }
        canvas.loadFromJSON(temp).then(() => {
          normalizeCanvasStack(canvas)
          canvas.renderAll()
          notify()
        })
      } else {
        normalizeCanvasStack(canvas)
        canvas.renderAll()
        notify()
      }

      if (design.shirtColor) setShirtColor(design.shirtColor)
      if (design.view) setView(design.view)
      if (design.name) setDesignName(design.name)
      setCurrentDesignId(design._id)
      dirtyRef.current = false
      setLastSaved(new Date(design.updatedAt))
    } catch {}
    setLoadingDesign(false)
  }, [normalizeCanvasStack, notify])

  const loadFromLocal = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      const raw = localStorage.getItem(LOCAL_DRAFT_KEY)
      if (!raw) return
      const draft = JSON.parse(raw)
      const state = draft.canvasState

      const toRemove = []
      canvas.forEachObject((obj) => { if (!obj._isShirt) toRemove.push(obj) })
      toRemove.forEach((obj) => canvas.remove(obj))

      const objects = state.objects || []
      if (objects.length > 0) {
        const temp = { ...state, objects }
        canvas.loadFromJSON(temp).then(() => {
          normalizeCanvasStack(canvas)
          canvas.renderAll()
          notify()
        })
      } else {
        normalizeCanvasStack(canvas)
        canvas.renderAll()
        notify()
      }

      if (draft.shirtColor) setShirtColor(draft.shirtColor)
      if (draft.view) setView(draft.view)
      if (draft.designName) setDesignName(draft.designName)
      setCurrentDesignId(null)
      setLastSaved(new Date(draft.savedAt))
      dirtyRef.current = false
    } catch {}
  }, [normalizeCanvasStack, notify])

  const loadDesign = useCallback((id) => {
    if (id) loadFromServer(id)
  }, [loadFromServer])

  const fetchDesigns = useCallback(async () => {
    if (!email) {
      setDesigns([])
      return
    }
    try {
      const { designs: list } = await designsAPI.list(email)
      setDesigns(list || [])
    } catch {}
  }, [email])

  const deleteDesign = useCallback(async (id, e) => {
    e.stopPropagation()
    try {
      await designsAPI.delete(id)
      setDesigns((prev) => prev.filter((d) => d._id !== id))
      if (currentDesignId === id) {
        setCurrentDesignId(null)
        setDesignName('Untitled Design')
      }
    } catch {}
  }, [currentDesignId])

  const newDesign = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const toRemove = []
    canvas.forEachObject((obj) => { if (!obj._isShirt && !obj._isGuide) toRemove.push(obj) })
    toRemove.forEach((obj) => canvas.remove(obj))
    canvas.discardActiveObject()
    canvas.renderAll()
    setCurrentDesignId(null)
    setDesignName('Untitled Design')
    setShirtColor('#000000')
    setView('front')
    setPrintWarnings([])
    setHasDesignElements(false)
    setArtworkTextureUrl('')
    setArtworkPlacement(null)
    setArtworkSync(null)
    setGeneratedAiMockups([])
    onAiMockupsChange?.([])
    dirtyRef.current = true
    notify()
  }, [notify, onAiMockupsChange])

  // ---- Canvas Init ----
  useEffect(() => {
    const canvas = new Canvas(canvasEl.current, {
      width: 400, height: 460, backgroundColor: 'transparent',
      preserveObjectStacking: true,
    })
    canvasRef.current = canvas
    drawShirt(canvas, shirtColor, view).then(() => drawGuides(canvas))

    const selChanged = (e) => {
      const obj = e.selected ? e.selected[0] : null
      setSelected(obj)
      setIsText(obj && (obj.isType === 'i-text' || obj.type === 'i-text'))
    }

    canvas.on('selection:created', selChanged)
    canvas.on('selection:updated', selChanged)
    canvas.on('selection:cleared', () => { setSelected(null); setIsText(false) })
    canvas.on('object:modified', () => { markDirty(); notify() })
    canvas.on('object:added', () => { markDirty() })

    canvas.on('object:moving', (e) => {
      const obj = e.target
      if (obj._isShirt || obj._isGuide) return

      const { safe, center } = PRINT_AREA
      const w = obj.getScaledWidth()
      const h = obj.getScaledHeight()
      const objCenter = obj.getCenterPoint()

      let snapped = false

      if (Math.abs(objCenter.x - center.x) < SNAP_THRESHOLD) {
        obj.set({ left: center.x - w / 2 })
        snapped = true
      }

      if (Math.abs(objCenter.y - center.y) < SNAP_THRESHOLD) {
        obj.set({ top: center.y - h / 2 })
        snapped = true
      }

      if (Math.abs(obj.left - safe.left) < SNAP_THRESHOLD) {
        obj.set({ left: safe.left })
        snapped = true
      }

      const rightEdge = obj.left + w
      const safeRight = safe.left + safe.width
      if (Math.abs(rightEdge - safeRight) < SNAP_THRESHOLD) {
        obj.set({ left: safeRight - w })
        snapped = true
      }

      if (Math.abs(obj.top - safe.top) < SNAP_THRESHOLD) {
        obj.set({ top: safe.top })
        snapped = true
      }

      const bottomEdge = obj.top + h
      const safeBottom = safe.top + safe.height
      if (Math.abs(bottomEdge - safeBottom) < SNAP_THRESHOLD) {
        obj.set({ top: safeBottom - h })
        snapped = true
      }

      if (snapped) canvas.renderAll()
    })

    const localDraft = localStorage.getItem(LOCAL_DRAFT_KEY)
    if (localDraft) {
      try {
        const draft = JSON.parse(localDraft)
        if (draft.designName) setDesignName(draft.designName)
        if (draft.shirtColor) setShirtColor(draft.shirtColor)
        if (draft.view) setView(draft.view)
      } catch {}
    }

    return () => canvas.dispose()
  }, [])

  // ---- Fetch designs when email changes ----
  useEffect(() => {
    if (email) {
      fetchDesigns()
    }
  }, [email, fetchDesigns])

  // ---- Redraw shirt on color/view change ----
  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current
      drawShirt(canvas, shirtColor, view).then(() => drawGuides(canvas))
    }
  }, [shirtColor, view, drawShirt, drawGuides])

  // ---- Auto-save every 30 seconds ----
  useEffect(() => {
    autoSaveRef.current = setInterval(() => {
      if (!dirtyRef.current) return
      if (email) {
        saveToServer(designName)
      } else {
        saveToLocal()
      }
    }, 30000)

    return () => {
      if (autoSaveRef.current) clearInterval(autoSaveRef.current)
    }
  }, [email, designName, saveToServer, saveToLocal])

  useEffect(() => { showGuidesRef.current = showGuides }, [showGuides])
  useEffect(() => { show3DPreviewRef.current = show3DPreview }, [show3DPreview])

  useEffect(() => {
    if (canvasRef.current) {
      drawGuides(canvasRef.current)
    }
  }, [showGuides, drawGuides])

  useImperativeHandle(ref, () => ({
    getDesignDataURL: () => canvasRef.current?.toDataURL({ multiplier: 2, format: 'png' }) || null,
    exportDesignBlob: () => new Promise((resolve) => {
      if (canvasRef.current) {
        canvasRef.current.toBlob((blob) => resolve(blob), 'image/png', 1)
      } else resolve(null)
    }),
    saveDesign: handleSave,
  }), [handleSave])

  const handleImageUpload = useCallback((e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      FabricImage.fromURL(ev.target.result, { crossOrigin: 'anonymous' }).then((img) => {
        const scale = Math.min(200 / img.width, 200 / img.height, 1)
        img.set({
          left: 100, top: 130, scaleX: scale, scaleY: scale,
          cornerColor: '#7bd1f9', cornerSize: 8, transparentCorners: false,
          borderColor: '#0e7da1', borderScaleFactor: 2,
        })

        const warnings = []
        if (img.width < 500 || img.height < 500) {
          warnings.push({
            type: 'dpi',
            message: `Low resolution image (${img.width}\u00d7${img.height}). For best print quality, use images at least 500\u00d7500 pixels.`,
            severity: img.width < 200 || img.height < 200 ? 'error' : 'warning',
          })
        }
        setPrintWarnings(warnings)

        canvasRef.current.add(img)
        normalizeCanvasStack(canvasRef.current)
        canvasRef.current.setActiveObject(img)
        canvasRef.current.renderAll()
        markDirty()
        notify()
      })
    }
    reader.readAsDataURL(file)
    if (e.target) e.target.value = ''
  }, [normalizeCanvasStack, notify, markDirty])

  const addText = useCallback(() => {
    const text = new IText('DEMONZ', {
      left: 100, top: 150,
      fontFamily: activeFont, fontSize: activeFontSize, fill: activeColor,
      fontWeight: activeBold ? 'bold' : 'normal',
      fontStyle: activeItalic ? 'italic' : 'normal',
      cornerColor: '#7bd1f9', cornerSize: 8, transparentCorners: false,
      borderColor: '#0e7da1', borderScaleFactor: 2,
    })
    canvasRef.current.add(text)
    normalizeCanvasStack(canvasRef.current)
    canvasRef.current.setActiveObject(text)
    canvasRef.current.renderAll()
    markDirty()
    notify()
  }, [activeFont, activeFontSize, activeColor, activeBold, activeItalic, normalizeCanvasStack, notify, markDirty])

  const deleteSelected = useCallback(() => {
    const active = canvasRef.current.getActiveObject()
    if (!active || active._isShirt || active._isGuide) return
    canvasRef.current.remove(active)
    canvasRef.current.discardActiveObject()
    canvasRef.current.renderAll()
    setSelected(null)
    setIsText(false)
    markDirty()
    notify()
  }, [notify, markDirty])

  const clearDesigns = useCallback(() => {
    const toRemove = []
    canvasRef.current.forEachObject((obj) => { if (!obj._isShirt && !obj._isGuide) toRemove.push(obj) })
    toRemove.forEach((obj) => canvasRef.current.remove(obj))
    canvasRef.current.discardActiveObject()
    canvasRef.current.renderAll()
    setSelected(null)
    setIsText(false)
    setPrintWarnings([])
    setGeneratedAiMockups([])
    onAiMockupsChange?.([])
    markDirty()
    notify()
  }, [notify, markDirty, onAiMockupsChange])

  const downloadDesign = useCallback(() => {
    const dataURL = canvasRef.current.toDataURL({ multiplier: 2, format: 'png' })
    const link = document.createElement('a')
    link.download = 'demonz-custom-tee.png'
    link.href = dataURL
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [])

  const openAiPreview = useCallback(() => {
    const snapshot = hasDesignElements ? getArtworkSnapshot() : { url: '', placement: null, sync: null }
    if (!snapshot.url) return
    setArtworkTextureUrl(snapshot.url)
    setArtworkPlacement(snapshot.placement)
    setShowMockup(true)
  }, [getArtworkSnapshot, hasDesignElements])

  const open3DPreview = useCallback(() => {
    const snapshot = hasDesignElements ? getArtworkSnapshot() : { url: '', placement: null, sync: null }
    setArtworkTextureUrl(snapshot.url)
    setArtworkPlacement(snapshot.placement)
    setArtworkSync(snapshot.sync)
    setShow3DPreview(true)
  }, [getArtworkSnapshot, hasDesignElements])

  const updateTextProp = useCallback((prop, value) => {
    const active = canvasRef.current.getActiveObject()
    if (active && (active.isType === 'i-text' || active.type === 'i-text')) {
      active.set(prop, value)
      canvasRef.current.renderAll()
      markDirty()
      notify()
    }
  }, [notify, markDirty])

  const handleTextFont = useCallback((e) => {
    const font = e.target.value
    setActiveFont(font)
    updateTextProp('fontFamily', font)
  }, [updateTextProp])

  const handleTextSize = useCallback((e) => {
    const size = parseInt(e.target.value, 10)
    setActiveFontSize(size)
    updateTextProp('fontSize', size)
  }, [updateTextProp])

  const handleTextColor = useCallback((e) => {
    const color = e.target.value
    setActiveColor(color)
    updateTextProp('fill', color)
  }, [updateTextProp])

  const handleBold = useCallback(() => {
    const next = !activeBold
    setActiveBold(next)
    updateTextProp('fontWeight', next ? 'bold' : 'normal')
  }, [activeBold, updateTextProp])

  const handleItalic = useCallback(() => {
    const next = !activeItalic
    setActiveItalic(next)
    updateTextProp('fontStyle', next ? 'italic' : 'normal')
  }, [activeItalic, updateTextProp])

  const handleShirtColor = useCallback((hex) => {
    setShirtColor(hex)
    const textColor = hex === '#ffffff' || hex === '#c4a882' ? '#000000' : '#ffffff'
    setActiveColor(textColor)
    markDirty()
  }, [markDirty])

  const toggleView = useCallback((v) => {
    if (v !== view) { setView(v); markDirty() }
  }, [view, markDirty])

  const timeAgo = (date) => {
    if (!date) return ''
    const now = new Date()
    const diff = Math.floor((now - new Date(date)) / 1000)
    if (diff < 60) return 'just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return `${Math.floor(diff / 86400)}d ago`
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="lg:flex-1 space-y-4">
        <div className="bg-[#0d0e0f] border border-[#333333] p-4">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#333333] mb-4">
            <button
              type="button" onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 bg-[#1f2020] hover:bg-[#2a2b2b] border border-[#3f484d] px-3 py-2 text-[#e3e2e2] font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase transition-all"
              title="Upload Image"
            >
              <ToolbarIcon type="image" /> Add Image
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

            <button
              type="button" onClick={addText}
              className="flex items-center gap-1.5 bg-[#1f2020] hover:bg-[#2a2b2b] border border-[#3f484d] px-3 py-2 text-[#e3e2e2] font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase transition-all"
              title="Add Text"
            >
              <ToolbarIcon type="text" /> Add Text
            </button>

            <span className="w-px h-6 bg-[#3f484d]" />

            {selected && (
              <button type="button" onClick={deleteSelected}
                className="flex items-center gap-1.5 bg-[#1f2020] hover:bg-[#ffb4ab]/20 border border-[#3f484d] px-3 py-2 text-[#ffb4ab] font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase transition-all"
                title="Delete"><ToolbarIcon type="delete" /> Remove</button>
            )}

            <button type="button" onClick={clearDesigns}
              className="flex items-center gap-1.5 bg-[#1f2020] hover:bg-[#2a2b2b] border border-[#3f484d] px-3 py-2 text-[#bec8ce] font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase transition-all"
              title="Clear All"><ToolbarIcon type="reset" /> Reset</button>

            <span className="w-px h-6 bg-[#3f484d]" />

            {/* Save */}
            <button type="button" onClick={handleSave} disabled={saving}
              className={`flex items-center gap-1.5 px-3 py-2 font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase transition-all ${saving ? 'bg-[#333333] text-[#666666] cursor-not-allowed' : 'bg-[#0e7da1] hover:brightness-110 text-[#f8fcff]'}`}
              title="Save Design">
              <ToolbarIcon type="save" />
              {saving ? 'Saving...' : 'Save'}
            </button>

            {/* Load / History */}
            <button type="button" onClick={() => { if (email) fetchDesigns(); setShowHistory(!showHistory) }}
              className={`flex items-center gap-1.5 px-3 py-2 font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase transition-all border ${showHistory ? 'bg-[#7bd1f9] text-[#121414] border-[#7bd1f9]' : 'bg-[#1f2020] text-[#bec8ce] border-[#3f484d] hover:border-[#bec8ce]'}`}
              title="Design History">
              <ToolbarIcon type="history" />
              {designs.length > 0 ? `History (${designs.length})` : 'History'}
            </button>

            <span className="w-px h-6 bg-[#3f484d]" />

            <button type="button" onClick={() => setShowGuides(!showGuides)}
              className={`flex items-center gap-1.5 px-3 py-2 font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase transition-all ${showGuides ? 'bg-[#7bd1f9] text-[#121414]' : 'bg-[#1f2020] text-[#bec8ce] border border-[#3f484d] hover:border-[#bec8ce]'}`}
              title="Toggle Print Guides"><ToolbarIcon type="guides" /> Guides</button>

            <button type="button" onClick={openAiPreview}
              className="flex items-center gap-1.5 bg-[#7bd1f9] hover:brightness-110 px-3 py-2 text-[#121414] font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase transition-all"
              title="Generate AI Model Preview"><ToolbarIcon type="preview" /> Generate AI Model Preview</button>

            <button type="button" onClick={open3DPreview}
              className="flex items-center gap-1.5 bg-[#1f2020] hover:bg-[#2a2b2b] border border-[#3f484d] px-3 py-2 text-[#e3e2e2] font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase transition-all"
              title="Mockup Preview"><ToolbarIcon type="cube" /> Mockup Preview</button>

            <button type="button" onClick={downloadDesign}
              className="flex items-center gap-1.5 bg-[#0e7da1] hover:brightness-110 px-3 py-2 text-[#f8fcff] font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase transition-all"
              title="Download"><ToolbarIcon type="download" /> Download</button>
          </div>

          {/* Canvas */}
          <div className="relative flex justify-center">
            <canvas ref={canvasEl} className="max-w-full" style={{ maxWidth: '100%', height: 'auto' }} />
            {!hasDesignElements && !loadingDesign && (
              <div className="absolute left-6 top-6 max-w-[220px] border border-[#3f484d] bg-[#121414]/90 p-4 backdrop-blur-sm">
                <p className="font-['Bebas_Neue'] text-[18px] leading-5 tracking-[0.08em] uppercase text-[#e3e2e2] mb-2">Start Here</p>
                <p className="font-['Inter'] text-[13px] leading-5 text-[#bec8ce]">
                  Add an image or drop in bold text, then keep your artwork inside the guide box for the best print result.
                </p>
              </div>
            )}
            {loadingDesign && (
              <div className="absolute inset-0 bg-[#121414]/80 flex items-center justify-center z-10">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-2 border-[#7bd1f9] border-t-transparent rounded-full animate-spin" />
                  <span className="font-['Inter'] text-[11px] tracking-[0.08em] font-semibold uppercase text-[#bec8ce]">Loading Design...</span>
                </div>
              </div>
            )}
          </div>

          {/* Bottom bar: view toggle + save status */}
          <div className="flex items-center justify-between pt-4 border-t border-[#333333] mt-4">
            <div className="flex items-center gap-1 bg-[#1f2020] border border-[#3f484d] p-1">
              <button type="button" onClick={() => toggleView('front')}
                className={`px-4 py-2 font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase transition-all ${view === 'front' ? 'bg-[#0e7da1] text-[#f8fcff]' : 'text-[#bec8ce] hover:text-[#e3e2e2]'}`}>Front</button>
              <button type="button" onClick={() => toggleView('back')}
                className={`px-4 py-2 font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase transition-all ${view === 'back' ? 'bg-[#0e7da1] text-[#f8fcff]' : 'text-[#bec8ce] hover:text-[#e3e2e2]'}`}>Back</button>
            </div>

            {lastSaved && (
              <span className="font-['Inter'] text-[11px] text-[#899298]">
                Saved {timeAgo(lastSaved)}
                {dirtyRef.current && <span className="text-[#ffb871] ml-1">• unsaved</span>}
              </span>
            )}
            {!lastSaved && dirtyRef.current && (
              <span className="font-['Inter'] text-[11px] text-[#ffb871]">Unsaved changes</span>
            )}
          </div>
        </div>
      </div>

      {/* Right sidebar */}
      <div className="lg:w-80 space-y-6">
        {/* Design name + color */}
        <div className="bg-[#111111] border border-[#333333] p-6">
          <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] mb-4">Design</h3>
          <div className="space-y-4">
            <div>
              <label className="font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce] block mb-1">Name</label>
              <input
                value={designName} onChange={(e) => setDesignName(e.target.value)}
                className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] px-3 py-2 text-[13px] focus:border-[#7bd1f9] focus:outline-none"
                placeholder="Design name"
              />
            </div>
            <div>
              <label className="font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce] block mb-2">Shirt Color</label>
              <div className="flex gap-2 flex-wrap">
                {TSHIRT_COLORS.map((tc) => (
                  <button key={tc.hex} type="button" onClick={() => handleShirtColor(tc.hex)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${shirtColor === tc.hex ? 'border-[#7bd1f9] scale-110' : 'border-[#3f484d] hover:border-[#bec8ce]'}`}
                    title={tc.name}>
                    <span className="w-[22px] h-[22px] rounded-full block" style={{ backgroundColor: tc.hex }} />
                  </button>
                ))}
              </div>
            </div>
            <div className="border-t border-[#333333] pt-4">
              <p className="font-['Inter'] text-[12px] leading-5 text-[#899298]">
                Build flow: choose a base, add artwork or text, preview it, then submit your request.
              </p>
            </div>
          </div>
        </div>

        {isText && (
          <div className="bg-[#111111] border border-[#333333] p-6">
            <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] mb-4">Text Controls</h3>
            <div className="space-y-4">
              <div>
                <label className="font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce] block mb-2">Font</label>
                <select
                  value={activeFont}
                  onChange={handleTextFont}
                  className="w-full bg-[#1f2020] border border-[#3f484d] text-[#e3e2e2] px-3 py-3 text-[12px] font-['Inter'] tracking-[0.08em] font-semibold uppercase focus:outline-none focus:border-[#7bd1f9]"
                >
                  {FONTS.map((f) => (<option key={f} value={f} className="bg-[#121414]">{f}</option>))}
                </select>
              </div>
              <div className="grid grid-cols-[1fr_auto] gap-3 items-end">
                <div>
                  <label className="font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce] block mb-2">Size</label>
                  <input
                    type="number"
                    value={activeFontSize}
                    onChange={handleTextSize}
                    min={8}
                    max={200}
                    className="w-full bg-[#1f2020] border border-[#3f484d] text-[#e3e2e2] px-3 py-3 text-[12px] focus:outline-none focus:border-[#7bd1f9]"
                  />
                </div>
                <div>
                  <label className="font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce] block mb-2">Color</label>
                  <input type="color" value={activeColor} onChange={handleTextColor} className="h-[46px] w-14 border border-[#3f484d] bg-transparent p-1 cursor-pointer" />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={handleBold}
                  className={`flex-1 border px-3 py-3 text-[13px] font-bold transition-all ${activeBold ? 'bg-[#7bd1f9] text-[#121414] border-[#7bd1f9]' : 'bg-[#1f2020] text-[#e3e2e2] border-[#3f484d] hover:border-[#bec8ce]'}`}>Bold</button>
                <button type="button" onClick={handleItalic}
                  className={`flex-1 border px-3 py-3 text-[13px] italic transition-all ${activeItalic ? 'bg-[#7bd1f9] text-[#121414] border-[#7bd1f9]' : 'bg-[#1f2020] text-[#e3e2e2] border-[#3f484d] hover:border-[#bec8ce]'}`}>Italic</button>
              </div>
            </div>
          </div>
        )}

        {/* Print Warnings */}
        {printWarnings.length > 0 && (
          <div className="bg-[#111111] border border-[#333333] p-6">
            <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] mb-3">Print Warnings</h3>
            <div className="space-y-2">
              {printWarnings.map((w, i) => (
                <div key={i} className={`flex items-start gap-2 ${w.severity === 'error' ? 'text-[#ffb4ab]' : 'text-[#ffb871]'}`}>
                  <span className="material-symbols-outlined text-sm mt-0.5">{w.severity === 'error' ? 'error' : 'warning'}</span>
                  <span className="font-['Inter'] text-[13px] leading-5">{w.message}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="bg-[#111111] border border-[#333333] p-6">
          <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] mb-3">Tips</h3>
          <ul className="space-y-2 font-['Inter'] text-[13px] leading-5 text-[#bec8ce]">
            <li className="flex items-start gap-2"><span className="text-[#7bd1f9] mt-0.5"><ToolbarIcon type="drag" /></span> Drag to move, handles to resize</li>
            <li className="flex items-start gap-2"><span className="text-[#7bd1f9] mt-0.5"><ToolbarIcon type="rotate" /></span> Drag top handle to rotate</li>
            <li className="flex items-start gap-2"><span className="text-[#7bd1f9] mt-0.5"><ToolbarIcon type="tap" /></span> Double-click text to edit</li>
            <li className="flex items-start gap-2"><span className="text-[#7bd1f9] mt-0.5"><ToolbarIcon type="delete" /></span> Select an object then press Delete</li>
            <li className="flex items-start gap-2"><span className="text-[#7bd1f9] mt-0.5"><ToolbarIcon type="save" /></span> Auto-saves every 30 seconds</li>
          </ul>
        </div>
      </div>

      {/* History Panel Overlay */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-start justify-end">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowHistory(false)} />
          <div className="relative bg-[#111111] border-l border-[#333333] w-full max-w-md h-full overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-[#111111] border-b border-[#333333] px-6 py-4 flex items-center justify-between z-10">
              <h2 className="font-['Bebas_Neue'] text-[28px] leading-7 text-[#e3e2e2] uppercase">Saved Designs</h2>
              <button onClick={() => setShowHistory(false)}
                className="text-[#bec8ce] hover:text-[#e3e2e2] transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-4">
              {!email ? (
                <div className="text-center py-10 px-4">
                  <span className="material-symbols-outlined text-4xl text-[#3f484d] mb-3">mail</span>
                  <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">Enter your email in the form to save and load designs from the cloud.</p>
                </div>
              ) : designs.length === 0 ? (
                <div className="text-center py-10 px-4">
                  <span className="material-symbols-outlined text-4xl text-[#3f484d] mb-3">palette</span>
                  <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce] mb-2">No saved designs yet.</p>
                  <p className="font-['Inter'] text-[12px] leading-4 text-[#899298]">Designs are auto-saved every 30 seconds.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {designs.map((d) => (
                    <div key={d._id}
                      className={`bg-[#0d0e0f] border p-3 cursor-pointer transition-all hover:border-[#7bd1f9] ${currentDesignId === d._id ? 'border-[#7bd1f9]' : 'border-[#333333]'}`}
                      onClick={() => { loadDesign(d._id); setShowHistory(false) }}
                    >
                      <div className="flex gap-3">
                        <div className="w-16 h-20 bg-[#121414] border border-[#333333] flex-shrink-0 overflow-hidden">
                          {d.thumbnail ? (
                            <img src={d.thumbnail} alt={d.name} className="w-full h-full object-contain" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="material-symbols-outlined text-[#3f484d]">image</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.05em] uppercase text-[#e3e2e2] truncate">{d.name}</h4>
                            <button onClick={(e) => deleteDesign(d._id, e)}
                              className="text-[#ffb4ab] hover:text-[#ffdad6] flex-shrink-0 transition-colors"
                              title="Delete">
                              <span className="material-symbols-outlined text-sm">delete</span>
                            </button>
                          </div>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="w-3 h-3 rounded-full border border-[#333333] block" style={{ backgroundColor: d.shirtColor || '#000' }} />
                            <span className="font-['Inter'] text-[11px] leading-3 text-[#bec8ce] capitalize">{d.view || 'front'}</span>
                            <span className="font-['Inter'] text-[11px] leading-3 text-[#899298]">{timeAgo(d.updatedAt)}</span>
                          </div>
                          {d.formState?.size && (
                            <p className="font-['Inter'] text-[11px] leading-3 text-[#899298] mt-1">
                              Size {d.formState.size} &middot; Qty {d.formState.quantity}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {email && designs.length > 0 && (
              <div className="sticky bottom-0 bg-[#111111] border-t border-[#333333] px-6 py-3 text-center">
                <button type="button" onClick={newDesign}
                  className="font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase text-[#7bd1f9] hover:brightness-125 transition-all">
                  + New Design
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {showMockup && artworkTextureUrl && (
        <AiMockupPreview
          shirtColor={shirtColor}
          artworkImage={artworkTextureUrl}
          artworkPlacement={artworkPlacement}
          currentView={view}
          initialMockups={generatedAiMockups}
          onGenerated={(mockups) => {
            setGeneratedAiMockups(mockups)
            onAiMockupsChange?.(mockups)
          }}
          onClose={() => setShowMockup(false)}
        />
      )}

      {show3DPreview && (
        <TShirt3DPreview
          shirtColor={shirtColor}
          designTexture={artworkTextureUrl}
          artworkPlacement={artworkPlacement}
          artworkSync={artworkSync}
          currentView={view}
          onClose={() => setShow3DPreview(false)}
        />
      )}
    </div>
  )
})

export default TShirtDesigner
