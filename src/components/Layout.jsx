import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useCart } from '../context/CartContext'
import Magnetic from './Magnetic'

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Shop', path: '/shop' },
  { label: 'Customize', path: '/customize' },
]

function BrandLogo({ logoSrc, mobileLogoSrc }) {
  return (
    <>
      <img
        alt="DEMONZ.LK"
        className="block md:hidden h-10 w-auto object-contain"
        src={mobileLogoSrc}
      />
      <img
        alt="DEMONZ.LK"
        className="hidden md:block h-12 w-auto object-contain"
        src={logoSrc}
      />
    </>
  )
}

function CartIcon({ className = 'h-6 w-6' }) {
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
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
      <path d="M3 4h2.5l2.1 10.2a1 1 0 001 .8h8.8a1 1 0 001-.8L21 8H7" />
    </svg>
  )
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { totalItems } = useCart()
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')
  const logoSrc = '/logo.png'
  const mobileLogoSrc = '/logo-mobile.png'

  if (isAdmin) return <Outlet />

  return (
    <div className="bg-[#121414] text-[#e3e2e2] min-h-screen flex flex-col font-['Inter'] antialiased">
      <nav className="fixed top-0 w-full z-50 bg-[#121414]/80 backdrop-blur-md border-b border-[#3f484d]">
        <div className="flex justify-between items-center px-5 md:px-16 py-4 w-full">
          <Magnetic className="shrink-0">
            <Link to="/" className="shrink-0 block">
              <BrandLogo logoSrc={logoSrc} mobileLogoSrc={mobileLogoSrc} />
            </Link>
          </Magnetic>

          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.path
              return (
                <Link
                  key={link.label}
                  to={link.path}
                  className={`font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase pb-1 transition-colors duration-200 ${
                    isActive
                      ? 'text-[#7bd1f9] border-b-2 border-[#7bd1f9]'
                      : 'text-[#e3e2e2] hover:text-[#7bd1f9]'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>

          <div className="flex items-center gap-4">
            <Magnetic>
              <motion.div
                animate={totalItems > 0 ? { y: [0, -4, 0] } : { y: 0 }}
                transition={{ duration: 2.6, repeat: totalItems > 0 ? Number.POSITIVE_INFINITY : 0, ease: 'easeInOut' }}
              >
                <Link
                  to="/cart"
                  className="text-[#e3e2e2] hover:text-[#7bd1f9] transition-colors duration-200 relative block"
                >
                  <motion.span
                    key={totalItems}
                    initial={false}
                    animate={totalItems > 0 ? { scale: [1, 1.2, 1], rotate: [0, -10, 10, 0] } : { scale: 1, rotate: 0 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="block"
                  >
                    <CartIcon />
                  </motion.span>
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2 bg-[#8b0000] text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-[0_0_18px_rgba(139,0,0,0.45)]">
                      {totalItems > 99 ? '99+' : totalItems}
                    </span>
                  )}
                </Link>
              </motion.div>
            </Magnetic>
            <button
              className="md:hidden text-[#e3e2e2] hover:text-[#7bd1f9]"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <span className="material-symbols-outlined">{mobileOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-[#121414] border-t border-[#3f484d] px-5 py-4 space-y-4">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.path
              return (
                <Link
                  key={link.label}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  className={`block font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase ${
                    isActive ? 'text-[#7bd1f9]' : 'text-[#e3e2e2]'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className="block font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2]"
            >
              Cart ({totalItems})
            </Link>
          </div>
        )}
      </nav>

      <main className="flex-grow pt-[80px]">
        <Outlet />
      </main>

      <footer className="bg-[#0d0e0f] w-full border-t border-[#3f484d]">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between items-start px-5 md:px-16 py-10 gap-8 md:gap-0">
          <div className="max-w-sm">
            <Link to="/" className="inline-block">
              <img
                alt="DEMONZ.LK"
                className="h-12 md:h-14 w-auto object-contain"
                src={logoSrc}
              />
            </Link>
            <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mt-4 mb-6">
              WEAR YOUR IDENTITY.
              <br />
              Premium streetwear and custom apparel built for bold self-expression.
            </p>
            <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <input
                className="bg-transparent border-b border-[#3f484d] text-[#e3e2e2] font-['Inter'] text-[16px] leading-6 focus:outline-none focus:border-[#0e7da1] w-full px-0 py-2 placeholder:text-[#899298] transition-colors"
                placeholder="EMAIL ADDRESS"
                type="email"
              />
              <Magnetic>
                <button
                  className="font-['Inter'] text-[12px] leading-4 tracking-[0.08em] font-semibold uppercase text-[#7bd1f9] hover:text-white transition-colors uppercase whitespace-nowrap px-4 border border-[#3f484d] hover:border-[#0e7da1] hover:bg-[#0e7da1]"
                  type="submit"
                >
                  Subscribe
                </button>
              </Magnetic>
            </form>
          </div>
          <div className="flex flex-col space-y-4 md:items-end">
            <nav className="flex flex-col md:flex-row md:space-x-8 space-y-4 md:space-y-0 text-left md:text-right">
              {[
                { label: 'Privacy Policy', path: '#' },
                { label: 'Terms of Service', path: '#' },
                { label: 'Shipping Info', path: '#' },
                { label: 'Instagram', path: '#' },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.path}
                  className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] hover:text-[#7bd1f9] transition-all duration-200"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <p className="font-['Inter'] text-[16px] leading-6 text-[#899298] mt-8 md:mt-4">
              &copy; 2025 DEMONZ.LK ALL RIGHTS RESERVED
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
