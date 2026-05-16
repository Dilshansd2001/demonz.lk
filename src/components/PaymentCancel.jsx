import { useSearchParams, useNavigate } from 'react-router-dom'
import SEO from './SEO'

export default function PaymentCancel() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const orderId = searchParams.get('order_id')

  return (
    <div className="px-5 md:px-16 py-20 text-center min-h-screen flex flex-col items-center justify-center">
      <SEO title="Payment Cancelled | DEMONZ.LK" description="You have cancelled the payment. No charges have been made." noIndex />
      <div className="w-20 h-20 rounded-full bg-[#ffb871]/10 border border-[#ffb871]/40 flex items-center justify-center mx-auto mb-6">
        <span className="material-symbols-outlined text-5xl text-[#ffb871]">payment</span>
      </div>
      <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] md:text-[60px] md:leading-[56px] tracking-[0.03em] text-[#e3e2e2] uppercase">Payment Cancelled</h1>
      <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mt-3 max-w-md mb-8">
        You have cancelled the payment. No charges have been made. You can try again or return to your cart.
      </p>
      {orderId && (
        <div className="bg-[#111111] border border-[#333333] p-6 mb-8 max-w-md w-full text-left">
          <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">
            <span className="text-[#e3e2e2]">Order ID:</span> {orderId.slice(-8).toUpperCase()}
          </p>
          <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce] mt-1">
            This order is on hold. You can retry payment from your cart.
          </p>
        </div>
      )}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => navigate('/checkout')}
          className="bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:brightness-110 transition-all"
        >
          Try Again
        </button>
        <button
          onClick={() => navigate('/cart')}
          className="border border-[#3f484d] text-[#e3e2e2] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:bg-[#e3e2e2] hover:text-[#121414] transition-all"
        >
          Back to Cart
        </button>
        <button
          onClick={() => navigate('/shop')}
          className="font-['Bebas_Neue'] text-[13px] leading-4 tracking-[0.12em] uppercase text-[#7bd1f9] hover:brightness-125 transition-all"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  )
}
