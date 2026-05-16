import { motion, useMotionValue, useSpring } from 'framer-motion'

export default function TiltCard({ children, className = '', glare = false, ...props }) {
  const rotateX = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 })
  const rotateY = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 })

  const handleMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    rotateX.set((0.5 - py) * 10)
    rotateY.set((px - 0.5) * 10)
  }

  const reset = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <motion.div
      className={className}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      onBlur={reset}
      whileHover={{ scale: 1.015 }}
      transition={{ type: 'spring', stiffness: 220, damping: 18 }}
      {...props}
    >
      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: 'linear-gradient(135deg, rgba(123,209,249,0.14), transparent 40%, rgba(255,255,255,0.06))' }}
        />
      )}
      {children}
    </motion.div>
  )
}
