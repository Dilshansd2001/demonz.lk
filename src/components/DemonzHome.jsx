import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { productsAPI } from '../services/api'
import SEO from './SEO'
import Magnetic from './Magnetic'
import Reveal from './Reveal'
import TiltCard from './TiltCard'

function ArrowRightIcon({ className = 'h-4 w-4' }) {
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
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  )
}

function HeroSection() {
  return (
    <section className="relative h-[600px] md:h-[819px] w-full flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          alt="DEMONZ.LK Hero — Wear Your Identity"
          className="w-full h-full object-cover opacity-60"
          loading="eager" fetchpriority="high"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuC8Cj-s-jE-5W_WaWmkDwFsnD81JDKR7BuagR9BlgIi4Yc5bHgzNenr4JaK9lCUcP9r8sdxjnZ6NJDEterP9Nq4aUv9z2cKWCkwE-az6f8sIepLhbwSj26T_editgFRL02NmSNiVa-fVNnkgxLQlDgGNLfJVX0RHSM-0dw9KdNwu6nKCh7jugSpy3nPR-wSRTiOT1hnn6YAg3dhk6CKhm85rrHlf-wMSpgpY7oYVgdwTDXLr60VbcfMvmhwbRlKy8yerr_UFLyqq3Q"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121414] via-[#121414]/20 to-transparent" />
      </div>
      <Reveal className="relative z-10 text-center px-5 flex flex-col items-center max-w-4xl mx-auto">
        <p className="font-['Bebas_Neue'] text-[18px] leading-5 md:text-[24px] md:leading-6 tracking-[0.28em] text-[#7bd1f9] mb-4 uppercase">
          Wear Your Identity
        </p>
        <h1 className="font-['Bebas_Neue'] text-[88px] leading-[0.82] md:text-[152px] md:leading-[0.8] tracking-[0.04em] text-[#e3e2e2] mb-3 uppercase">
          Wear Your<br />Identity
        </h1>
        <p className="font-['Inter'] text-[18px] leading-7 text-[#bec8ce] max-w-xl mx-auto mb-10 md:mb-12">
          Streetwear and custom apparel built to turn your identity into something you can wear.
        </p>
        <Magnetic>
          <Link
            to="/shop"
            className="inline-flex items-center justify-center bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.12em] font-semibold uppercase px-10 py-4 hover:brightness-110 transition-all duration-200 border border-transparent hover:border-white uppercase shadow-[0_0_30px_rgba(14,125,161,0.18)]"
          >
            Shop the Drop
          </Link>
        </Magnetic>
      </Reveal>
    </section>
  )
}

function ProductCard({ product }) {
  const { addItem } = useCart()
  const { toast } = useToast()

  return (
    <TiltCard className="group cursor-pointer relative" glare>
      <Link to={`/product/${product.slug}`}>
        <div className="relative aspect-[3/4] bg-[#1b1c1c] overflow-hidden border border-[#3f484d] transition-colors duration-200 group-hover:border-[#0e7da1] mb-4">
          {product.badge && (
            <div className="absolute top-4 left-4 z-10 bg-[#0e7da1] px-3 py-1 text-[#f8fcff] font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase shadow-lg">
              {product.badge}
            </div>
          )}
          <img
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            src={product.images[0]}
          />
        </div>
      </Link>
      <div className="flex justify-between items-start">
        <div>
          <Link to={`/product/${product.slug}`}>
            <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.05em] uppercase text-[#e3e2e2] mb-1 hover:text-[#7bd1f9] transition-colors">
              {product.title}
            </h3>
          </Link>
          <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce]">LKR {product.price.toLocaleString()}</p>
        </div>
        <button
          onClick={() => { addItem(product, product.sizes[0], product.colors[0]); toast.success(`${product.title} added to cart`) }}
          className="text-[#7bd1f9] hover:text-[#0e7da1] transition-colors p-2"
          title="Quick Add"
        >
          <span className="material-symbols-outlined">add_shopping_cart</span>
        </button>
      </div>
    </TiltCard>
  )
}

function TrendingTees() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productsAPI.getAll({ sort: 'rating' })
      .then((data) => setProducts(data.products.slice(0, 3)))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <Reveal className="px-5 md:px-16 py-20 max-w-[1600px] mx-auto" id="shop">
      <div className="mb-6 flex justify-between items-end border-b border-[#3f484d] pb-4">
        <h2 className="font-['Bebas_Neue'] text-[40px] leading-[38px] md:text-[64px] md:leading-[60px] tracking-[0.03em] text-[#e3e2e2] uppercase">
          Trending Tees
        </h2>
        <Link
          to="/shop"
          className="font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase text-[#7bd1f9] hover:brightness-125 transition-all flex items-center gap-1"
        >
          View All
          <ArrowRightIcon />
        </Link>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] bg-[#1f2020] mb-4" />
              <div className="h-4 bg-[#1f2020] w-3/4 mb-2" />
              <div className="h-4 bg-[#1f2020] w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </Reveal>
  )
}

function NewArrivals() {
  const [featured, setFeatured] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productsAPI.getAll({ sort: 'price_desc' })
      .then((data) => setFeatured(data.products[0]))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <Reveal className="px-5 md:px-16 py-20 max-w-[1600px] mx-auto">
      <h2 className="font-['Bebas_Neue'] text-[40px] leading-[38px] md:text-[64px] md:leading-[60px] tracking-[0.03em] text-[#e3e2e2] uppercase mb-6 text-center">
        New Arrivals
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-4 auto-rows-auto gap-4">
        <div className="md:col-span-2 md:row-span-2 relative group overflow-hidden border border-[#3f484d] hover:border-[#0e7da1] transition-colors duration-200 min-h-[400px]">
          {loading ? (
            <div className="absolute inset-0 bg-[#1f2020] animate-pulse" />
          ) : (
            <>
              <img
                alt="DEMONZ.LK Featured Product"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
                src={featured?.images?.[0] || 'https://lh3.googleusercontent.com/aida-public/AB6AXuDrz3MQynNFilA0yzWLwWCx6-ry35i2RR95RZ8vgjbVPAiKpFP7TE-KNAf63coV8jxNN0IMVyxg-N1oe6jGRCDLXp-wSjQu1wCq_9k1GadeEkvgprpLHEngOuxUwbesUYlV8Z3U0VZ4VJXxdCBEORIJyPBnX91Y1eSJ_V_nSxQhR7pSpRZlQ3c7_7D1CUvVSbfzj2xZ8gcO7IMsfl8hpr6eZJw9f_aSJZrCnqkvs4swb2-U65j-OvXsqlXLDSRZgHQ4w79X0neupxY'}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <span className="inline-block bg-[#0e7da1] text-[#f8fcff] font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] px-2 py-1 mb-2">{featured?.badge || 'Drop 004'}</span>
                <h3 className="font-['Bebas_Neue'] text-[32px] leading-8 text-[#e3e2e2] uppercase">{featured?.title || 'Heavyweight Armor'}</h3>
                <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mt-2">The ultimate oversized silhouette. Limited stock.</p>
                <Link
                  to={featured ? `/product/${featured.slug}` : '/shop'}
                  className="inline-block mt-4 border border-[#3f484d] text-[#e3e2e2] hover:bg-[#0e7da1] hover:border-[#0e7da1] hover:text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-6 py-2 transition-all"
                >
                  Shop Now
                </Link>
              </div>
            </>
          )}
        </div>

        <div className="md:col-span-2 relative group overflow-hidden border border-[#3f484d] hover:border-[#0e7da1] transition-colors duration-200 min-h-[300px] bg-[#1b1c1c] flex items-center justify-center p-8">
          <div className="text-center z-10 relative">
            <span className="material-symbols-outlined text-[#0e7da1] text-6xl mb-4">bolt</span>
            <h3 className="font-['Bebas_Neue'] text-[32px] leading-8 text-[#e3e2e2] uppercase">Flash Sale</h3>
            <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] max-w-sm mx-auto mt-2">Selected graphics up to 40% off for the next 24 hours.</p>
            <Link
              to="/shop"
              className="inline-block mt-6 font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#7bd1f9] border-b border-[#7bd1f9] hover:brightness-125 transition-all pb-1"
            >
              Enter Sale
            </Link>
          </div>
        </div>

        <div className="md:col-span-1 relative group overflow-hidden border border-[#3f484d] hover:border-[#0e7da1] transition-colors duration-200 min-h-[300px]">
          <img
            alt="DEMONZ Hardware Collection"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCKGmaTtPkzpvxVMBoKslfCa1ozJGVB9CTNaPjGJBE1RMxIsAhylVh_TUQ35huojKHuDOEmtz_kjDVweTknbz-gd7wv1bbWtZsQrqBcVEGO7BgIW-I4phIxnGhS6WJq-R9hlBQuM8LtKCDNCmWPgLgc7ojJc6SmOAYlP-i8njoanJSLEJo8dZV0H_mZH8UkwATplvXHL06ckX-4xabdRHJLaYm_b1Jc0nKk0NACIdieYtPA5kJSXh3UrPpzX8wqkudvV0dswiQNJT8"
          />
          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all duration-500" />
          <div className="absolute bottom-4 left-4">
            <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2]">Hardware</h3>
          </div>
        </div>

        <div className="md:col-span-1 relative group overflow-hidden border border-[#3f484d] hover:border-[#0e7da1] transition-colors duration-200 min-h-[300px]">
          <img
            alt="DEMONZ Headwear Collection"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuA264RxrMm2ctmYvTiNompemrt7xrOzfJnAd675GvpgxD2cEc71hQhSfwQiQSM3sF_vejtP-y1VBk9bQyTzd-RuTTql879NhoMAKcHtQ_qB53J38mIEENZeCxzgbs8T_XjmAItUgrZ5YnHR-q8BgjhS0xGmzlOtxpGpK8khaKeqYqpgoBx_9PvbbU5hOipFzOSYolGu87KlDWjTyyKrgPaZblW77LoP9IFvGRxRFdPngn60TkNBNQAyZO0Zpws7B1tE_3i1SWt9T-w"
          />
          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all duration-500" />
          <div className="absolute bottom-4 left-4">
            <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2]">Headwear</h3>
          </div>
        </div>
      </div>
    </Reveal>
  )
}

export default function DemonzHome() {
  return (
    <>
      <SEO title="Wear Your Identity" description="WEAR YOUR IDENTITY with premium streetwear and custom apparel from Sri Lanka." />
      <HeroSection />
      <TrendingTees />
      <NewArrivals />
    </>
  )
}
