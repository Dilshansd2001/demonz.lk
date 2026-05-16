import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ordersAPI, paymentsAPI } from '../services/api'
import SEO from './SEO'

export default function OrderSuccess() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [payment, setPayment] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    const loadOrder = async () => {
      try {
        const [orderData, paymentData] = await Promise.allSettled([
          ordersAPI.getById(id),
          paymentsAPI.verify(id),
        ])
        if (orderData.status === 'fulfilled') setOrder(orderData.value.order)
        if (paymentData.status === 'fulfilled') setPayment(paymentData.value.payment)
      } catch {}
      setLoading(false)
    }
    loadOrder()
  }, [id])

  const paymentStatus = payment?.status || order?.paymentStatus
  const isPaid = paymentStatus === 'Successful' || paymentStatus === 'Paid'
  const isPending = paymentStatus === 'Pending'
  const isFailed = paymentStatus === 'Failed' || paymentStatus === 'Cancelled'
  const transactionId = payment?.transactionId || order?.paymentId

  return (
    <div className="px-5 md:px-16 py-10 md:py-20 min-h-screen max-w-[800px] mx-auto">
      <SEO
        title={isPaid ? 'Order Confirmed | DEMONZ.LK' : isPending ? 'Payment Pending | DEMONZ.LK' : 'Payment Failed | DEMONZ.LK'}
        description={isPaid ? 'Your order has been confirmed and payment was successful.' : isPending ? 'Your payment is being processed.' : 'Your payment could not be processed.'}
        noIndex
      />
      {isPaid ? (
        <div className="text-center mb-10">
          <div className="w-20 h-20 rounded-full bg-[#4ade80]/10 border border-[#4ade80]/40 flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-5xl text-[#4ade80]">check_circle</span>
          </div>
          <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] md:text-[60px] md:leading-[56px] tracking-[0.03em] text-[#e3e2e2] uppercase">Order Confirmed</h1>
          <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mt-3 max-w-md mx-auto">
            Payment successful. Your order is now being processed. You will receive a confirmation email shortly.
          </p>
          {transactionId && (
            <div className="mt-4 inline-flex items-center gap-2 bg-[#1f2020] border border-[#3f484d] px-4 py-2">
              <span className="material-symbols-outlined text-sm text-[#7bd1f9]">receipt</span>
              <span className="font-['Inter'] text-[12px] leading-4 text-[#bec8ce]">TXN: {transactionId}</span>
            </div>
          )}
        </div>
      ) : isPending ? (
        <div className="text-center mb-10">
          <div className="w-20 h-20 rounded-full bg-[#ffb871]/10 border border-[#ffb871]/40 flex items-center justify-center mx-auto mb-6">
            <div className="w-10 h-10 border-2 border-[#ffb871] border-t-transparent rounded-full animate-spin" />
          </div>
          <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] text-[#e3e2e2] uppercase mb-4">Payment Pending</h1>
          <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] max-w-md mx-auto">
            Your payment is being processed. Your order will be confirmed once the payment clears.
          </p>
        </div>
      ) : (
        <div className="text-center mb-10">
          <div className="w-20 h-20 rounded-full bg-[#ffb4ab]/10 border border-[#ffb4ab]/40 flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-5xl text-[#ffb4ab]">cancel</span>
          </div>
          <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] text-[#e3e2e2] uppercase mb-4">Payment Failed</h1>
          <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] max-w-md mx-auto mb-6">
            Your payment could not be processed. Please try again.
          </p>
          <Link to="/checkout" className="inline-block bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:brightness-110 transition-all">
            Try Again
          </Link>
        </div>
      )}

      {loading ? (
        <div className="bg-[#111111] border border-[#333333] p-8 animate-pulse">
          <div className="h-6 bg-[#1f2020] w-48 mb-6" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 bg-[#1f2020]" />
            ))}
          </div>
        </div>
      ) : order ? (
        <div className="bg-[#111111] border border-[#333333] p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-6 border-b border-[#333333]">
            <div>
              <p className="font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase text-[#bec8ce]">Order ID</p>
              <p className="font-['Inter'] text-[18px] leading-7 text-[#e3e2e2] font-semibold">{order._id.slice(-8).toUpperCase()}</p>
            </div>
            <div className="text-right">
              <p className="font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase text-[#bec8ce]">Status</p>
              <span className={`inline-block mt-1 font-['Bebas_Neue'] text-[10px] leading-3 tracking-[0.12em] uppercase px-2 py-1 border ${
                isPaid ? 'bg-[#4ade80]/20 text-[#4ade80] border-[#4ade80]/40' :
                isPending ? 'bg-[#ffb871]/20 text-[#ffb871] border-[#ffb871]/40' :
                'bg-[#ffb4ab]/20 text-[#ffb4ab] border-[#ffb4ab]/40'
              }`}>
                {isPaid ? 'Paid' : isPending ? 'Pending' : 'Failed'}
              </span>
            </div>
          </div>

          {payment && (
            <div className="bg-[#0d0e0f] border border-[#333333] p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="font-['Bebas_Neue'] text-[10px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce]">Payment Method</p>
                <p className="font-['Inter'] text-[14px] leading-5 text-[#e3e2e2] mt-1">{payment.method || 'PayHere'}</p>
              </div>
              <div>
                <p className="font-['Bebas_Neue'] text-[10px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce]">Transaction ID</p>
                <p className="font-['Inter'] text-[14px] leading-5 text-[#7bd1f9] mt-1">{payment.transactionId || payment.paymentId || '—'}</p>
              </div>
              <div>
                <p className="font-['Bebas_Neue'] text-[10px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce]">Amount</p>
                <p className="font-['Inter'] text-[14px] leading-5 text-[#e3e2e2] mt-1">LKR {Number(payment.amount).toLocaleString()}</p>
              </div>
              <div>
                <p className="font-['Bebas_Neue'] text-[10px] leading-3 tracking-[0.12em] uppercase text-[#bec8ce]">Paid At</p>
                <p className="font-['Inter'] text-[14px] leading-5 text-[#e3e2e2] mt-1">
                  {payment.paidAt ? new Date(payment.paidAt).toLocaleString() : '—'}
                </p>
              </div>
            </div>
          )}

          <div>
            <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#bec8ce] mb-4">Items</h3>
            <div className="space-y-3">
              {order.items.map((item, i) => (
                <div key={i} className="flex gap-4 items-center py-3 border-b border-[#333333] last:border-b-0">
                  <div className="w-16 h-16 bg-[#0d0e0f] overflow-hidden flex-shrink-0">
                    <img alt="" loading="lazy" className="w-full h-full object-cover" src={item.image} />
                  </div>
                  <div className="flex-1">
                    <p className="font-['Inter'] text-[14px] leading-5 text-[#e3e2e2]">{item.title}</p>
                    <p className="font-['Inter'] text-[12px] leading-4 text-[#bec8ce]">{item.size} / {item.color} x {item.qty}</p>
                  </div>
                  <p className="font-['Inter'] text-[14px] leading-5 text-[#e3e2e2]">LKR {(item.price * item.qty).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#333333] pt-6 space-y-2">
            <div className="flex justify-between font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">
              <span>Subtotal</span>
              <span>LKR {order.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">
              <span>Shipping</span>
              <span>{order.shipping === 0 ? 'Free' : `LKR ${order.shipping.toLocaleString()}`}</span>
            </div>
            <div className="flex justify-between font-['Inter'] text-[18px] leading-7 text-[#e3e2e2] font-semibold pt-4 border-t border-[#333333]">
              <span>Total</span>
              <span className="text-[#7bd1f9]">LKR {order.total.toLocaleString()}</span>
            </div>
          </div>

          {order.shippingAddress && (
            <div className="border-t border-[#333333] pt-6">
              <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#bec8ce] mb-3">Shipping To</h3>
              <p className="font-['Inter'] text-[14px] leading-5 text-[#e3e2e2]">
                {order.shippingAddress.firstName} {order.shippingAddress.lastName}
              </p>
              <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{order.shippingAddress.address}</p>
              {order.shippingAddress.apt && (
                <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{order.shippingAddress.apt}</p>
              )}
              <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#111111] border border-[#333333] p-8 text-center">
          <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mb-6">Your order has been placed. Check your email for details.</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
        <Link
          to="/shop"
          className="bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:brightness-110 transition-all text-center"
        >
          Continue Shopping
        </Link>
        <Link
          to="/"
          className="border border-[#3f484d] text-[#e3e2e2] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:bg-[#e3e2e2] hover:text-[#121414] transition-all text-center"
        >
          Back to Home
        </Link>
      </div>
    </div>
  )
}
