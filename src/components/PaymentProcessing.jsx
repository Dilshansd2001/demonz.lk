import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { paymentsAPI } from '../services/api'
import SEO from './SEO'

export default function PaymentProcessing() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('redirecting')
  const formRef = useRef(null)
  const submitted = useRef(false)

  const orderId = searchParams.get('order_id')
  const payhereStatus = searchParams.get('status')

  useEffect(() => {
    if (orderId && payhereStatus === '1') {
      setStatus('verifying')
      paymentsAPI.verify(orderId)
        .then((data) => {
          const payment = data.payment
          if (payment?.status === 'Successful') {
            setStatus('success')
          } else if (payment?.status === 'Pending') {
            setStatus('pending')
          } else {
            setStatus('failed')
          }
        })
        .catch(() => setStatus('failed'))
      return
    }

    if (orderId) {
      setStatus('verifying')
      paymentsAPI.verify(orderId)
        .then((data) => {
          setStatus(data.payment?.status === 'Successful' ? 'success' : 'pending')
        })
        .catch(() => setStatus('failed'))
      return
    }

    const timeout = setTimeout(() => {
      if (!submitted.current) {
        setStatus('error')
      }
    }, 5000)

    if (formRef.current && !submitted.current) {
      submitted.current = true
      formRef.current.submit()
    }

    return () => clearTimeout(timeout)
  }, [])

  const handleRedirect = (path) => {
    navigate(path)
  }

  if (status === 'redirecting') {
    return (
      <div className="px-5 md:px-16 py-20 text-center min-h-screen flex flex-col items-center justify-center">
        <SEO title="Redirecting to PayHere | DEMONZ.LK" description="You are being redirected to the secure PayHere payment gateway." noIndex />
        <div className="w-16 h-16 border-4 border-[#7bd1f9] border-t-transparent rounded-full animate-spin mb-8" />
        <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] text-[#e3e2e2] uppercase mb-4">Redirecting to PayHere</h1>
        <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] max-w-md">
          You are being redirected to the secure PayHere payment gateway. Please do not close or refresh this page.
        </p>
        <div className="mt-10 flex items-center gap-2 text-[#899298]">
          <span className="material-symbols-outlined text-sm">lock</span>
          <span className="font-['Inter'] text-[10px] leading-3 tracking-[0.08em] font-semibold uppercase">Secured by PayHere</span>
        </div>
      </div>
    )
  }

  if (status === 'verifying' || status === 'pending') {
    return (
      <div className="px-5 md:px-16 py-20 text-center min-h-screen flex flex-col items-center justify-center">
        <SEO title="Verifying Payment | DEMONZ.LK" description="Please wait while we confirm your payment." noIndex />
        <div className="w-16 h-16 border-4 border-[#ffb871] border-t-transparent rounded-full animate-spin mb-8" />
        <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] text-[#e3e2e2] uppercase mb-4">Verifying Payment</h1>
        <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] max-w-md">
          Please wait while we confirm your payment. This may take a few moments.
        </p>
        {status === 'pending' && (
          <div className="mt-8 bg-[#111111] border border-[#333333] p-6 max-w-md w-full text-left">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-[#ffb871]">info</span>
              <div>
                <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">
                  Your payment is being processed. The order will be confirmed once the payment clears. You can check the status on the order page.
                </p>
                <button
                  onClick={() => handleRedirect(orderId ? `/order/${orderId}` : '/shop')}
                  className="mt-4 inline-block bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[12px] leading-4 tracking-[0.08em] font-semibold uppercase px-6 py-2 hover:brightness-110 transition-all"
                >
                  View Order
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="px-5 md:px-16 py-20 text-center min-h-screen flex flex-col items-center justify-center">
        <SEO title="Payment Successful | DEMONZ.LK" description="Your payment has been confirmed. Your order is now being processed." noIndex />
        <div className="w-20 h-20 rounded-full bg-[#4ade80]/10 border border-[#4ade80]/40 flex items-center justify-center mx-auto mb-6">
          <span className="material-symbols-outlined text-5xl text-[#4ade80]">check_circle</span>
        </div>
        <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] md:text-[60px] md:leading-[56px] tracking-[0.03em] text-[#e3e2e2] uppercase">Payment Successful</h1>
        <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mt-3 max-w-md mb-10">
          Your payment has been confirmed. Your order is now being processed.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => handleRedirect(orderId ? `/order/${orderId}` : '/shop')}
            className="bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:brightness-110 transition-all"
          >
            View Order Details
          </button>
          <button
            onClick={() => handleRedirect('/shop')}
            className="border border-[#3f484d] text-[#e3e2e2] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:bg-[#e3e2e2] hover:text-[#121414] transition-all"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    )
  }

  if (status === 'failed') {
    return (
      <div className="px-5 md:px-16 py-20 text-center min-h-screen flex flex-col items-center justify-center">
        <SEO title="Payment Failed | DEMONZ.LK" description="Your payment could not be processed. Please try again." noIndex />
        <div className="w-20 h-20 rounded-full bg-[#ffb4ab]/10 border border-[#ffb4ab]/40 flex items-center justify-center mx-auto mb-6">
          <span className="material-symbols-outlined text-5xl text-[#ffb4ab]">cancel</span>
        </div>
        <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] text-[#e3e2e2] uppercase mb-4">Payment Failed</h1>
        <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] max-w-md mb-10">
          Your payment could not be processed. Please try again or use a different payment method.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => handleRedirect('/checkout')}
            className="bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:brightness-110 transition-all"
          >
            Try Again
          </button>
          <button
            onClick={() => handleRedirect('/shop')}
            className="border border-[#3f484d] text-[#e3e2e2] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:bg-[#e3e2e2] hover:text-[#121414] transition-all"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="px-5 md:px-16 py-20 text-center min-h-screen flex flex-col items-center justify-center">
      <SEO title="Payment Error | DEMONZ.LK" description="We encountered an issue processing your payment." noIndex />
      <span className="material-symbols-outlined text-6xl text-[#ffb4ab] mb-4">error</span>
      <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] text-[#e3e2e2] uppercase mb-4">Something Went Wrong</h1>
      <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] max-w-md mb-10">
        We encountered an issue processing your payment. Please try again.
      </p>
      <button
        onClick={() => handleRedirect('/checkout')}
        className="bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:brightness-110 transition-all"
      >
        Return to Checkout
      </button>
    </div>
  )
}

export function PayHereForm({ formData, children }) {
  const formRef = useRef(null)
  const submitted = useRef(false)

  useEffect(() => {
    if (formRef.current && !submitted.current) {
      submitted.current = true
      formRef.current.submit()
    }
  }, [])

  return (
    <form ref={formRef} action={formData.checkout_url} method="POST" acceptCharset="UTF-8">
      {Object.entries(formData).map(([key, val]) => {
        if (key === 'checkout_url') return null
        return <input key={key} type="hidden" name={key} value={String(val)} />
      })}
      {children}
    </form>
  )
}
