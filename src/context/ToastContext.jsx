import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext()

let toastId = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = ++toastId
    setToasts((prev) => [...prev, { id, message, type }])
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, duration)
    }
    return id
  }, [])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = {
    success: (msg, dur) => addToast(msg, 'success', dur),
    error: (msg, dur) => addToast(msg, 'error', dur),
    info: (msg, dur) => addToast(msg, 'info', dur),
    warning: (msg, dur) => addToast(msg, 'warning', dur),
  }

  return (
    <ToastContext.Provider value={{ toast, addToast, removeToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-3 px-5 py-4 border shadow-2xl backdrop-blur-md animate-slide-up min-w-[320px] max-w-[420px] ${
              t.type === 'success' ? 'bg-[#4ade80]/10 border-[#4ade80]/40 text-[#4ade80]' :
              t.type === 'error' ? 'bg-[#ffb4ab]/10 border-[#ffb4ab]/40 text-[#ffb4ab]' :
              t.type === 'warning' ? 'bg-[#ffb871]/10 border-[#ffb871]/40 text-[#ffb871]' :
              'bg-[#7bd1f9]/10 border-[#7bd1f9]/40 text-[#7bd1f9]'
            }`}
          >
            <span className="material-symbols-outlined text-lg">
              {t.type === 'success' ? 'check_circle' :
               t.type === 'error' ? 'error' :
               t.type === 'warning' ? 'warning' : 'info'}
            </span>
            <p className="font-['Inter'] text-[14px] leading-5 flex-1">{t.message}</p>
            <button onClick={() => removeToast(t.id)} className="opacity-60 hover:opacity-100 transition-opacity">
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
