import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import SEO from './SEO'
import Magnetic from './Magnetic'
import Reveal from './Reveal'

export default function CartPage() {
  const { cart, updateQty, removeItem, clearCart, totalItems, subtotal } = useCart()

  return (
    <div className="px-5 md:px-16 py-10 max-w-[1440px] mx-auto w-full min-h-screen">
      <Reveal className="mb-10 border-b border-[#3f484d] pb-4">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] md:text-[64px] md:leading-[60px] tracking-[0.03em] uppercase text-[#e3e2e2]">Your Cart</h1>
            <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mt-2">{totalItems} items selected.</p>
          </div>
          {cart.length > 0 && (
            <button onClick={clearCart} className="text-[#ffb4ab] font-['Bebas_Neue'] text-[13px] leading-4 tracking-[0.12em] uppercase hover:text-[#ffdad6] transition-colors">
              Clear All
            </button>
          )}
        </div>
      </Reveal>

      <SEO title="Your Cart | DEMONZ.LK" description="Review your selected items before checkout." />

      {cart.length === 0 ? (
        <div className="text-center py-20">
          <span className="material-symbols-outlined text-6xl text-[#3f484d] mb-4">shopping_cart</span>
          <h2 className="font-['Bebas_Neue'] text-[32px] leading-8 text-[#e3e2e2] uppercase mb-4">Your cart is empty</h2>
          <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mb-8">Add some pieces to your collection.</p>
          <Link
            to="/shop"
            className="inline-block bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:brightness-110 transition-all"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 flex flex-col space-y-6">
            {cart.map((item) => (
              <div key={`${item.id}-${item.size}-${item.color}`} className="flex flex-col sm:flex-row gap-6 p-4 bg-[#1b1c1c] border border-[#3f484d] hover:border-[#7bd1f9] transition-colors duration-200 group">
                <Link to={`/product/${item.slug}`} className="w-full sm:w-40 aspect-[3/4] relative overflow-hidden bg-[#343535] flex-shrink-0">
                  <img alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" src={item.image} />
                </Link>
                <div className="flex-grow flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <Link to={`/product/${item.slug}`}>
                        <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.05em] uppercase text-[#e3e2e2] hover:text-[#7bd1f9] transition-colors">{item.title}</h3>
                      </Link>
                      <button onClick={() => removeItem(item.id, item.size, item.color)} className="text-[#bec8ce] hover:text-[#ffb4ab] transition-colors p-1">
                        <span className="material-symbols-outlined">close</span>
                      </button>
                    </div>
                    <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mt-1">Size: {item.size} | Color: {item.color}</p>
                  </div>
                  <div className="flex justify-between items-end mt-6 sm:mt-0">
                    <div className="flex items-center border border-[#3f484d] bg-[#121414]">
                      <button
                        onClick={() => updateQty(item.id, item.size, item.color, item.qty - 1)}
                        className="px-3 py-1 text-[#e3e2e2] hover:text-[#7bd1f9] transition-colors"
                      >
                        -
                      </button>
                      <span className="px-4 font-['Inter'] text-[16px] leading-6 border-x border-[#3f484d] min-w-[40px] text-center">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.id, item.size, item.color, item.qty + 1)}
                        className="px-3 py-1 text-[#e3e2e2] hover:text-[#7bd1f9] transition-colors"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-['Inter'] text-[16px] leading-6 text-[#e3e2e2] font-semibold">LKR {(item.price * item.qty).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 mt-10 lg:mt-0">
            <div className="bg-[#1b1c1c] border border-[#3f484d] p-6 sticky top-32">
              <h2 className="font-['Bebas_Neue'] text-[32px] leading-8 text-[#e3e2e2] uppercase mb-6">Summary</h2>
              <div className="space-y-4 mb-8">
                <div className="flex justify-between font-['Inter'] text-[16px] leading-6 text-[#bec8ce]">
                  <span>Subtotal</span>
                  <span className="text-[#e3e2e2]">LKR {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-['Inter'] text-[16px] leading-6 text-[#bec8ce]">
                  <span>Shipping</span>
                  <span className="text-[#e3e2e2]">Calculated at next step</span>
                </div>
                <div className="border-t border-[#3f484d] pt-4 mt-4 flex justify-between">
                  <span className="font-['Inter'] text-[18px] leading-7 text-[#e3e2e2]">Total</span>
                  <span className="font-semibold text-[#7bd1f9] font-['Inter'] text-[18px] leading-7">LKR {subtotal.toLocaleString()}</span>
                </div>
              </div>
              <Magnetic>
                <Link
                  to="/checkout"
                  className="w-full bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase py-4 px-6 hover:brightness-110 hover:border-2 hover:border-white border-2 border-transparent transition-all duration-200 flex justify-center items-center gap-2 shadow-[0_0_26px_rgba(14,125,161,0.2)]"
                >
                  <span>Proceed to Checkout</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
              </Magnetic>
              <div className="mt-6 flex items-center justify-center space-x-2 text-[#bec8ce]">
                <span className="material-symbols-outlined text-sm">lock</span>
                <span className="font-['Inter'] text-[10px] leading-4 tracking-[0.08em] font-semibold uppercase">Secure Encrypted Checkout</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
