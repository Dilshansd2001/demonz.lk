import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { paymentsAPI } from '../services/api'
import SEO from './SEO'

export default function Checkout() {
  const { cart, subtotal, placeOrder } = useCart()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [paymentMethod, setPaymentMethod] = useState('payhere')
  const [submitting, setSubmitting] = useState(false)
  const [payHereForm, setPayHereForm] = useState(null)
  const formRef = useRef(null)
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', apt: '', city: '', postalCode: '', country: 'LK',
  })

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      if (paymentMethod === 'payhere') {
        const items = cart.map((item) => ({
          product: item._id || item.id,
          size: item.size,
          color: item.color,
          qty: item.qty,
        }))
        const data = await paymentsAPI.init({
          items,
          shippingAddress: form,
          paymentMethod: 'PayHere',
        })
        setPayHereForm(data.formData)
        setTimeout(() => {
          if (formRef.current) {
            formRef.current.submit()
          }
        }, 500)
      } else {
        const paymentMethodLabel = paymentMethod === 'cc' ? 'Card' : 'Wallet'
        const data = await placeOrder(form, paymentMethodLabel)
        toast.success('Order placed successfully!')
        navigate(`/order/${data.order._id}`)
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process payment. Please try again.')
      setSubmitting(false)
    }
  }

  if (cart.length === 0 && !payHereForm) {
    return (
      <div className="px-5 md:px-16 py-20 text-center min-h-screen">
        <span className="material-symbols-outlined text-6xl text-[#3f484d] mb-4">shopping_cart</span>
        <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] text-[#e3e2e2] uppercase mb-4">Nothing to checkout</h1>
        <Link to="/shop" className="inline-block bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:brightness-110 transition-all">
          Continue Shopping
        </Link>
      </div>
    )
  }

  if (payHereForm) {
    return (
      <div className="px-5 md:px-16 py-20 text-center min-h-screen flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-[#7bd1f9] border-t-transparent rounded-full animate-spin mb-8" />
        <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] text-[#e3e2e2] uppercase mb-4">Redirecting to PayHere</h1>
        <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] max-w-md mb-8">
          You are being redirected to the secure PayHere payment gateway. Please do not close or refresh this page.
        </p>
        <form ref={formRef} action={payHereForm.checkout_url} method="POST" acceptCharset="UTF-8">
          {Object.entries(payHereForm).map(([key, val]) => {
            if (key === 'checkout_url') return null
            return <input key={key} type="hidden" name={key} value={String(val)} />
          })}
          <button type="submit" className="bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:brightness-110 transition-all">
            Click here if not redirected automatically
          </button>
        </form>
        <div className="mt-10 flex items-center gap-2 text-[#899298]">
          <span className="material-symbols-outlined text-sm">lock</span>
          <span className="font-['Inter'] text-[10px] leading-3 tracking-[0.08em] font-semibold uppercase">Secured by PayHere</span>
        </div>
      </div>
    )
  }

  const shipping = subtotal >= 10000 ? 0 : 1500
  const total = subtotal + shipping

  return (
    <div className="px-5 md:px-16 py-10 max-w-[1440px] mx-auto min-h-screen">
      <SEO title="Checkout | DEMONZ.LK" description="Complete your purchase securely." noIndex />

      <div className="mb-8">
        <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] md:text-[64px] md:leading-[60px] tracking-[0.03em] uppercase text-[#e3e2e2]">Checkout</h1>
        <Link to="/cart" className="font-['Bebas_Neue'] text-[13px] leading-4 tracking-[0.12em] uppercase text-[#7bd1f9] hover:brightness-125 transition-all flex items-center gap-1 mt-2">
          <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Cart
        </Link>
      </div>

      <form onSubmit={handlePlaceOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-[#111111] p-6 lg:p-10 border border-[#333333]">
              <h2 className="font-['Bebas_Neue'] text-[32px] leading-8 text-[#e3e2e2] mb-6">Contact Information</h2>
              <div className="space-y-4">
                <input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#888888]"
                  placeholder="Email" type="email" required
                />
              </div>
            </section>

            <section className="bg-[#111111] p-6 lg:p-10 border border-[#333333]">
              <h2 className="font-['Bebas_Neue'] text-[32px] leading-8 text-[#e3e2e2] mb-6">Shipping Address</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-1 md:col-span-2">
                  <select
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors appearance-none"
                  >
                    <option className="bg-[#121414]" value="LK">Sri Lanka</option>
                    <option className="bg-[#121414]" value="US">United States</option>
                    <option className="bg-[#121414]" value="UK">United Kingdom</option>
                  </select>
                </div>
                <input
                  name="firstName" value={form.firstName} onChange={handleChange}
                  className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#888888]"
                  placeholder="First name" required type="text"
                />
                <input
                  name="lastName" value={form.lastName} onChange={handleChange}
                  className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#888888]"
                  placeholder="Last name" required type="text"
                />
                <div className="col-span-1 md:col-span-2">
                  <input
                    name="address" value={form.address} onChange={handleChange}
                    className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#888888]"
                    placeholder="Address" required type="text"
                  />
                </div>
                <div className="col-span-1 md:col-span-2">
                  <input
                    name="apt" value={form.apt} onChange={handleChange}
                    className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#888888]"
                    placeholder="Apartment, suite, etc. (optional)" type="text"
                  />
                </div>
                <input
                  name="city" value={form.city} onChange={handleChange}
                  className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#888888]"
                  placeholder="City" required type="text"
                />
                <input
                  name="postalCode" value={form.postalCode} onChange={handleChange}
                  className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#888888]"
                  placeholder="Postal code" required type="text"
                />
                <div className="col-span-1 md:col-span-2">
                  <input
                    name="phone" value={form.phone} onChange={handleChange}
                    className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#888888]"
                    placeholder="Phone" required type="tel"
                  />
                </div>
              </div>
            </section>

            <section className="bg-[#111111] p-6 lg:p-10 border border-[#333333]">
              <h2 className="font-['Bebas_Neue'] text-[32px] leading-8 text-[#e3e2e2] mb-6">Payment Method</h2>
              <div className="border border-[#333333] overflow-hidden">
                <div className={`p-4 border-b border-[#333333] flex items-center justify-between cursor-pointer ${paymentMethod === 'payhere' ? 'bg-[#1f2020]' : ''}`} onClick={() => setPaymentMethod('payhere')}>
                  <div className="flex items-center gap-3">
                    <input checked={paymentMethod === 'payhere'} className="w-4 h-4 bg-transparent border-[#333333] text-[#7bd1f9] focus:ring-[#7bd1f9]" name="payment" type="radio" readOnly />
                    <label className="font-['Inter'] text-[16px] leading-6 text-[#e3e2e2] font-semibold cursor-pointer">Pay via PayHere</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#bec8ce] font-['Bebas_Neue'] text-[10px] leading-3 tracking-[0.12em] uppercase border border-[#3f484d] px-2 py-0.5">Visa</span>
                    <span className="text-[#bec8ce] font-['Bebas_Neue'] text-[10px] leading-3 tracking-[0.12em] uppercase border border-[#3f484d] px-2 py-0.5">MC</span>
                    <span className="material-symbols-outlined text-[#bec8ce]">payments</span>
                  </div>
                </div>
                <div className={`p-4 border-b border-[#333333] flex items-center justify-between cursor-pointer ${paymentMethod === 'cc' ? 'bg-[#1f2020]' : ''}`} onClick={() => setPaymentMethod('cc')}>
                  <div className="flex items-center gap-3">
                    <input checked={paymentMethod === 'cc'} className="w-4 h-4 bg-transparent border-[#333333] text-[#7bd1f9] focus:ring-[#7bd1f9]" name="payment" type="radio" readOnly />
                    <label className="font-['Inter'] text-[16px] leading-6 text-[#e3e2e2] font-semibold cursor-pointer">Credit card</label>
                  </div>
                  <span className="material-symbols-outlined text-[#bec8ce]">credit_card</span>
                </div>
                <div className={`p-4 flex items-center justify-between cursor-pointer ${paymentMethod === 'wallet' ? 'bg-[#1f2020]' : ''}`} onClick={() => setPaymentMethod('wallet')}>
                  <div className="flex items-center gap-3">
                    <input checked={paymentMethod === 'wallet'} className="w-4 h-4 bg-transparent border-[#333333] text-[#7bd1f9] focus:ring-[#7bd1f9]" name="payment" type="radio" readOnly />
                    <label className="font-['Inter'] text-[16px] leading-6 text-[#e3e2e2] font-semibold cursor-pointer">Digital Wallet</label>
                  </div>
                  <span className="material-symbols-outlined text-[#bec8ce]">account_balance_wallet</span>
                </div>
              </div>

              {paymentMethod === 'payhere' && (
                <div className="mt-6 bg-[#0e7da1]/5 border border-[#0e7da1]/20 p-4 flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#7bd1f9] text-sm mt-0.5">lock</span>
                  <div>
                    <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">
                      You will be redirected to the secure PayHere payment page to complete your transaction. Your payment information is securely handled by PayHere.
                    </p>
                    <p className="font-['Inter'] text-[12px] leading-4 text-[#899298] mt-2">
                      Supported: Visa, Mastercard, UnionPay, Genie, ezCash, mCash, FriMi, Bank Transfer
                    </p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={`w-full mt-8 font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase py-4 px-8 flex items-center justify-center gap-2 transition-all duration-200 ${
                  submitting
                    ? 'bg-[#333333] text-[#666666] cursor-not-allowed'
                    : 'bg-[#0e7da1] text-white hover:brightness-110'
                }`}
              >
                {submitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-[#666666] border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </>
                ) : paymentMethod === 'payhere' ? (
                  <>
                    Pay with PayHere <span className="material-symbols-outlined">lock</span>
                  </>
                ) : (
                  <>
                    Place Order <span className="material-symbols-outlined">arrow_forward</span>
                  </>
                )}
              </button>
            </section>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="sticky top-[100px] bg-[#111111] p-6 lg:p-10 border border-[#333333]">
              <h2 className="font-['Bebas_Neue'] text-[32px] leading-8 text-[#e3e2e2] mb-8">Order Summary</h2>
              <div className="space-y-6 mb-8">
                {cart.map((item) => (
                  <div key={`${item.id}-${item.size}-${item.color}`} className="flex gap-4 items-center">
                    <div className="w-20 h-20 bg-[#121414] border border-[#333333] overflow-hidden relative flex-shrink-0 group">
                      <img alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" src={item.image} />
                      <span className="absolute top-0 right-0 bg-[#333333] text-[#e3e2e2] font-['Bebas_Neue'] text-[10px] leading-3 w-5 h-5 flex items-center justify-center">{item.qty}</span>
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.05em] uppercase text-[#e3e2e2]">{item.title}</h3>
                      <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce] mt-1">Size: {item.size} / Color: {item.color}</p>
                    </div>
                    <div className="font-['Inter'] text-[16px] leading-6 text-[#e3e2e2]">LKR {(item.price * item.qty).toLocaleString()}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 font-['Inter'] text-[16px] leading-6 border-t border-[#333333] pt-6">
                <div className="flex justify-between text-[#bec8ce]">
                  <span>Subtotal</span>
                  <span>LKR {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#bec8ce]">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `LKR ${shipping.toLocaleString()}`}</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-[#333333] mt-4">
                  <span className="font-['Bebas_Neue'] text-[32px] leading-8 text-[#e3e2e2]">Total</span>
                  <span className="font-['Bebas_Neue'] text-[24px] text-[#e3e2e2]">
                    <span className="text-[#bec8ce] text-sm mr-1 font-['Inter']">LKR</span> {total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
