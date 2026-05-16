import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import SEO from './SEO'

export default function AdminLogin() {
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAdmin } = useAuth()

  const from = location.state?.from?.pathname || '/admin/dashboard'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await login(credentials.email, credentials.password)
      if (data.user.role !== 'admin') {
        setError('Access denied. Admin credentials required.')
        return
      }
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (isAdmin) {
    navigate(from, { replace: true })
    return null
  }

  return (
    <div className="bg-[#121414] text-[#e3e2e2] min-h-screen flex flex-col">
      <SEO title="Admin Login | DEMONZ.LK" description="Authorized personnel only." noIndex />
      <div className="px-5 md:px-16 py-4 border-b border-[#3f484d]">
        <Link to="/" className="font-['Bebas_Neue'] text-[32px] leading-8 tracking-widest text-[#e3e2e2] hover:text-[#7bd1f9] transition-colors">
          DEMONZ.LK
        </Link>
      </div>

      <div className="flex-grow flex items-center justify-center px-5">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <span className="material-symbols-outlined text-6xl text-[#7bd1f9] mb-4">shield_person</span>
            <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] text-[#e3e2e2] uppercase">Admin Login</h1>
            <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mt-2">Authorized personnel only</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-[#111111] border border-[#333333] p-8 space-y-6">
            {error && (
              <div className="bg-[#93000a]/20 border border-[#ffb4ab] p-4">
                <p className="font-['Inter'] text-[14px] leading-5 text-[#ffb4ab] flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">error</span> {error}
                </p>
              </div>
            )}

            <div>
              <label className="font-['Bebas_Neue'] text-[13px] leading-4 tracking-[0.12em] uppercase block mb-2">Email</label>
              <input
                value={credentials.email}
                onChange={(e) => setCredentials((prev) => ({ ...prev, email: e.target.value }))}
                className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors"
                placeholder="admin@demonz.lk"
                type="email"
                required
              />
            </div>

            <div>
              <label className="font-['Bebas_Neue'] text-[13px] leading-4 tracking-[0.12em] uppercase block mb-2">Password</label>
              <input
                value={credentials.password}
                onChange={(e) => setCredentials((prev) => ({ ...prev, password: e.target.value }))}
                className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors"
                placeholder="••••••••"
                type="password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase py-4 flex items-center justify-center gap-2 transition-all duration-200 ${
                loading
                  ? 'bg-[#333333] text-[#666666] cursor-not-allowed'
                  : 'bg-[#0e7da1] text-[#f8fcff] hover:brightness-110'
              }`}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-[#666666] border-t-transparent rounded-full animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  Sign In <span className="material-symbols-outlined">login</span>
                </>
              )}
            </button>

            <div className="border-t border-[#333333] pt-6 text-center">
              <Link to="/" className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce] hover:text-[#7bd1f9] transition-colors">
                Back to Store
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
