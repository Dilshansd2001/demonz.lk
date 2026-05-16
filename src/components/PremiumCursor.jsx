import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

export default function PremiumCursor() {
  const dotRef = useRef(null)
  const glowRef = useRef(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(pointer: fine)')
    setEnabled(media.matches)
    const listener = (event) => setEnabled(event.matches)
    media.addEventListener('change', listener)
    return () => media.removeEventListener('change', listener)
  }, [])

  useEffect(() => {
    if (!enabled) return undefined

    const dot = dotRef.current
    const glow = glowRef.current
    if (!dot || !glow) return undefined

    const move = (event) => {
      gsap.to(dot, {
        x: event.clientX,
        y: event.clientY,
        duration: 0.12,
        ease: 'power2.out',
      })
      gsap.to(glow, {
        x: event.clientX,
        y: event.clientY,
        duration: 0.35,
        ease: 'power3.out',
      })
    }

    const press = () => gsap.to(glow, { scale: 0.8, duration: 0.2 })
    const release = () => gsap.to(glow, { scale: 1, duration: 0.25 })

    window.addEventListener('mousemove', move)
    window.addEventListener('mousedown', press)
    window.addEventListener('mouseup', release)

    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mousedown', press)
      window.removeEventListener('mouseup', release)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <div ref={glowRef} className="pointer-events-none fixed left-0 top-0 z-[120] h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7bd1f9]/15 blur-2xl" />
      <div ref={dotRef} className="pointer-events-none fixed left-0 top-0 z-[121] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#bfe9ff]" />
    </>
  )
}
