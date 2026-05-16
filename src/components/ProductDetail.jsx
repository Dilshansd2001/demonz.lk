import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { productsAPI } from '../services/api'
import SEO from './SEO'
import { ProductSchema, BreadcrumbSchema } from './StructuredData'
import Magnetic from './Magnetic'
import Reveal from './Reveal'
import TiltCard from './TiltCard'

const colorMap = [
  { name: 'Black', hex: '#000000' }, { name: 'Onyx', hex: '#1a1a1a' },
  { name: 'Charcoal', hex: '#2d2d2d' }, { name: 'Crimson', hex: '#8b0000' },
  { name: 'White', hex: '#ffffff' }, { name: 'Phantom Grey', hex: '#6b7280' },
  { name: 'Silver', hex: '#c0c0c0' },
]

function LoadingSkeleton() {
  return (
    <div className="py-10 max-w-[1600px] mx-auto min-h-screen">
      <div className="px-5 md:px-16 mb-6">
        <div className="h-4 bg-[#1f2020] w-32 animate-pulse" />
      </div>
      <section className="px-5 md:px-16 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10">
        <div className="md:col-span-7">
          <div className="w-full aspect-[3/4] md:h-[700px] bg-[#1f2020] animate-pulse" />
        </div>
        <div className="md:col-span-5">
          <div className="space-y-6">
            <div className="h-8 bg-[#1f2020] w-3/4 animate-pulse" />
            <div className="h-6 bg-[#1f2020] w-1/4 animate-pulse" />
            <div className="space-y-3">
              <div className="h-4 bg-[#1f2020] w-full animate-pulse" />
              <div className="h-4 bg-[#1f2020] w-5/6 animate-pulse" />
              <div className="h-4 bg-[#1f2020] w-2/3 animate-pulse" />
            </div>
            <div className="flex gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="w-14 h-14 bg-[#1f2020] animate-pulse" />
              ))}
            </div>
            <div className="h-14 bg-[#1f2020] animate-pulse" />
            <div className="h-14 bg-[#1f2020] animate-pulse" />
          </div>
        </div>
      </section>
    </div>
  )
}

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { addItem } = useCart()
  const { toast } = useToast()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedColor, setSelectedColor] = useState(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [activeImg, setActiveImg] = useState(0)

  useEffect(() => {
    setLoading(true)
    setError(null)
    productsAPI.getBySlug(slug)
      .then((data) => {
        setProduct(data.product)
        setSelectedSize(data.product.sizes[1] || data.product.sizes[0])
        setSelectedColor(data.product.colors[0])
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Product not found')
      })
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return <LoadingSkeleton />

  if (error || !product) {
    return (
      <div className="px-5 md:px-16 py-20 text-center min-h-screen">
        <span className="material-symbols-outlined text-6xl text-[#3f484d] mb-4">block</span>
        <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] text-[#e3e2e2] uppercase mb-4">Product Not Found</h1>
        <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mb-6">{error || 'The product you\'re looking for doesn\'t exist.'}</p>
        <Link to="/shop" className="text-[#7bd1f9] font-['Bebas_Neue'] text-[13px] leading-4 tracking-[0.12em] uppercase hover:brightness-125">
          Back to Shop
        </Link>
      </div>
    )
  }

  const handleAddToCart = () => {
    addItem(product, selectedSize, selectedColor, qty)
    setAdded(true)
    toast.success(`${product.title} added to cart`)
    setTimeout(() => setAdded(false), 2000)
  }

  const handleBuyNow = () => {
    addItem(product, selectedSize, selectedColor, qty)
    navigate('/checkout')
  }

  return (
    <div className="py-10 max-w-[1600px] mx-auto min-h-screen">
      <SEO
        title={product.title}
        description={product.description?.slice(0, 160)}
        ogImage={product.images?.[0]}
        ogType="product"
      />
      <BreadcrumbSchema items={[
        { name: 'Home', url: 'https://demonz.lk' },
        { name: 'Shop', url: 'https://demonz.lk/shop' },
        { name: product.title, url: `https://demonz.lk/product/${product.slug}` },
      ]} />
      <ProductSchema product={product} url={`https://demonz.lk${location.pathname}`} />

      <Reveal className="px-5 md:px-16 mb-6">
        <Link to="/shop" className="font-['Bebas_Neue'] text-[13px] leading-4 tracking-[0.12em] uppercase text-[#7bd1f9] hover:brightness-125 transition-all flex items-center gap-1">
          <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Shop
        </Link>
      </Reveal>

      <section className="px-5 md:px-16 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10">
        <div className="md:col-span-7 flex flex-col gap-1">
          <div className="w-full aspect-[3/4] md:aspect-auto md:h-[700px] bg-[#0d0e0f] overflow-hidden">
            <img alt="" loading="lazy" className="w-full h-full object-cover transition-opacity duration-300" src={product.images[activeImg]} />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-1 mt-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`aspect-square bg-[#0d0e0f] overflow-hidden border-2 transition-colors ${
                    activeImg === i ? 'border-[#0e7da1]' : 'border-transparent'
                  }`}
                >
                  <img alt="" loading="lazy" className="w-full h-full object-cover" src={img} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-5 relative mt-6 md:mt-0">
          <div className="md:sticky md:top-[120px] flex flex-col gap-6">
            <div>
              {product.badge && (
                <span className="inline-block bg-[#0e7da1] text-[#f8fcff] font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] px-2 py-1 mb-3 uppercase">{product.badge}</span>
              )}
              <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] md:text-[64px] md:leading-[60px] tracking-[0.03em] text-[#e3e2e2] uppercase">{product.title}</h1>
              <div className="flex items-center gap-4 mt-2">
                <p className="font-['Bebas_Neue'] text-[32px] leading-8 text-[#7bd1f9]">LKR {product.price.toLocaleString()}</p>
                {product.originalPrice && (
                  <p className="font-['Inter'] text-[16px] leading-6 text-[#899298] line-through">LKR {product.originalPrice.toLocaleString()}</p>
                )}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex text-[#ffb871]">
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i} className="material-symbols-outlined text-sm">{i < Math.floor(product.rating) ? 'star' : 'star_border'}</span>
                  ))}
                </div>
                <span className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{product.rating}</span>
                {product.stock <= 10 && (
                  <span className="text-[#ffb4ab] font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase ml-2">Only {product.stock} left</span>
                )}
              </div>
            </div>

            <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce]">{product.description}</p>

            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase text-[#bec8ce]">Color: {selectedColor}</span>
              </div>
              <div className="flex gap-3 flex-wrap">
                {product.colors.map((color) => {
                  const c = colorMap.find((c) => c.name === color)
                  return (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${selectedColor === color ? 'border-[#7bd1f9] scale-110' : 'border-[#3f484d] hover:border-[#bec8ce]'}`}
                      title={color}
                    >
                      <span className="w-7 h-7 rounded-full block" style={{ backgroundColor: c?.hex || '#000' }} />
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <span className="font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase text-[#bec8ce] block mb-3">Select Size</span>
              <div className="flex gap-3 flex-wrap">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-14 h-14 border font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.08em] transition-all duration-200 focus:outline-none ${
                      selectedSize === size
                        ? 'border-[#0e7da1] bg-[#0e7da1] text-[#f8fcff] shadow-[0_0_15px_rgba(14,125,161,0.3)]'
                        : 'border-[#3f484d] bg-transparent text-[#e3e2e2] hover:border-[#0e7da1]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase text-[#bec8ce] block mb-3">Quantity</span>
              <div className="flex items-center border border-[#3f484d] bg-[#121414] w-fit">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-2 text-[#e3e2e2] hover:text-[#7bd1f9] transition-colors">-</button>
                <span className="px-6 py-2 font-['Inter'] text-[16px] leading-6 border-x border-[#3f484d] min-w-[50px] text-center">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="px-4 py-2 text-[#e3e2e2] hover:text-[#7bd1f9] transition-colors">+</button>
              </div>
            </div>

            <div className="flex gap-4 mt-2">
              <Magnetic className="flex-1">
                <button
                  onClick={handleAddToCart}
                  className={`w-full font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase py-4 transition-all duration-300 flex justify-center items-center gap-2 ${
                    added
                      ? 'bg-[#4ade80] text-black'
                      : 'bg-[#0e7da1] text-[#f8fcff] hover:brightness-110 hover:shadow-[0_0_20px_rgba(14,125,161,0.4)]'
                  }`}
                >
                  <span>{added ? 'Added!' : 'Add to Cart'}</span>
                  {!added && <span className="material-symbols-outlined text-[20px]">shopping_bag</span>}
                </button>
              </Magnetic>
              <Magnetic className="flex-1">
                <button
                  onClick={handleBuyNow}
                  className="w-full border border-[#3f484d] text-[#e3e2e2] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase py-4 hover:bg-[#e3e2e2] hover:text-[#121414] transition-all duration-300"
                >
                  Buy It Now
                </button>
              </Magnetic>
            </div>

            <div className="flex flex-col border-t border-[#3f484d] mt-4">
              <details className="group border-b border-[#3f484d]" open>
                <summary className="flex justify-between items-center py-5 cursor-pointer list-none font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] hover:text-[#7bd1f9] transition-colors">
                  <span>Product Details</span>
                  <span className="material-symbols-outlined text-[#bec8ce] group-open:-rotate-180 transition-transform duration-300">expand_more</span>
                </summary>
                <div className="pb-5 font-['Inter'] text-[16px] leading-6 text-[#bec8ce] flex flex-col gap-4">
                  <p>{product.description}</p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Premium heavyweight fabric</li>
                    <li>Oversized fit</li>
                    {product.sizes.length >= 4 && <li>Available in sizes S-XXL</li>}
                    <li>Made in Sri Lanka</li>
                  </ul>
                </div>
              </details>
              <details className="group border-b border-[#3f484d]">
                <summary className="flex justify-between items-center py-5 cursor-pointer list-none font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] hover:text-[#7bd1f9] transition-colors">
                  <span>Shipping &amp; Returns</span>
                  <span className="material-symbols-outlined text-[#bec8ce] group-open:-rotate-180 transition-transform duration-300">expand_more</span>
                </summary>
                <div className="pb-5 font-['Inter'] text-[16px] leading-6 text-[#bec8ce] space-y-2">
                  <p>Free shipping on orders over LKR 10,000.</p>
                  <p>Delivery within 3-5 business days.</p>
                  <p>14-day return window for unworn items.</p>
                </div>
              </details>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 md:px-16 mt-[100px]">
        <Reveal className="border-t border-[#3f484d] pt-10 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-10">
          <h2 className="font-['Bebas_Neue'] text-[32px] leading-8 text-[#e3e2e2] uppercase">Complete The Look</h2>
          <Link to="/shop" className="font-['Bebas_Neue'] text-[13px] leading-4 tracking-[0.12em] uppercase text-[#7bd1f9] hover:text-[#e3e2e2] transition-colors flex items-center gap-1">
            View All <span className="material-symbols-outlined text-[16px]">arrow_outward</span>
          </Link>
        </Reveal>
        <Recommendations category={product.category} currentSlug={product.slug} />
      </section>
    </div>
  )
}

function Recommendations({ category, currentSlug }) {
  const [recs, setRecs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productsAPI.getAll({ category, sort: 'rating' })
      .then((data) => {
        setRecs(data.products.filter((p) => p.slug !== currentSlug).slice(0, 4))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [category, currentSlug])

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="animate-pulse bg-[#0d0e0f] p-2">
            <div className="aspect-[3/4] bg-[#1f2020] mb-4" />
            <div className="h-4 bg-[#1f2020] w-3/4 mb-2" />
            <div className="h-4 bg-[#1f2020] w-1/2" />
          </div>
        ))}
      </div>
    )
  }

  if (recs.length === 0) return null

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
      {recs.map((rec) => (
        <TiltCard key={rec._id} className="group block border border-transparent hover:border-[#0e7da1] p-2 transition-all duration-300 bg-[#0d0e0f] relative" glare>
          <Link to={`/product/${rec.slug}`}>
          <div className="w-full aspect-[3/4] overflow-hidden bg-[#121414] mb-4 relative">
            {rec.badge && (
              <div className="absolute top-0 left-0 bg-[#0e7da1] px-3 py-1 z-10">
                <span className="font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase text-[#f8fcff]">{rec.badge}</span>
              </div>
            )}
            <img alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" src={rec.images[0]} />
          </div>
          <div className="flex flex-col gap-1 px-1 pb-2">
            <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.05em] uppercase text-[#e3e2e2] truncate">{rec.title}</h3>
            <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce]">LKR {rec.price.toLocaleString()}</p>
          </div>
          </Link>
        </TiltCard>
      ))}
    </div>
  )
}
