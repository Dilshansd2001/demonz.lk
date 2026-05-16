import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { productsAPI } from '../services/api'
import { CATEGORIES, SIZES } from '../data/products'
import SEO from './SEO'
import Reveal from './Reveal'
import TiltCard from './TiltCard'

function ProductCard({ product }) {
  const { addItem } = useCart()
  const [imgIndex, setImgIndex] = useState(0)

  return (
    <TiltCard className="group flex flex-col gap-4 cursor-pointer relative"
      onMouseEnter={() => setImgIndex(1)}
      onMouseLeave={() => setImgIndex(0)}
    >
      <Link to={`/product/${product.slug}`}>
        <div className="relative aspect-[3/4] overflow-hidden bg-[#121414] border border-[#3f484d] group-hover:border-[#0e7da1] transition-colors duration-300">
          {product.badge && (
            <div className="absolute top-0 left-0 bg-[#0e7da1] px-3 py-1 z-30">
              <span className="font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] text-[#f8fcff] uppercase">{product.badge}</span>
            </div>
          )}
          <img
            alt=""
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-[600ms] z-10"
            style={{ opacity: imgIndex === 0 ? 1 : 0 }}
            loading="lazy"
            src={product.images[0]}
          />
          {product.images[1] && (
            <img
              alt=""
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-[600ms] z-0"
              style={{ opacity: imgIndex === 1 ? 1 : 0 }}
              src={product.images[1]}
            />
          )}
          <div
            className="absolute bottom-0 left-0 w-full p-4 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-[400ms] ease-in-out z-20"
            onClick={(e) => { e.preventDefault(); addItem(product, product.sizes[0], product.colors[0]) }}
          >
            <button className="w-full bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase py-3 hover:brightness-110 transition-all">
              Quick Add
            </button>
          </div>
        </div>
      </Link>
      <Link to={`/product/${product.slug}`}>
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.05em] text-[#e3e2e2] uppercase hover:text-[#7bd1f9] transition-colors">{product.title}</h3>
            <div className="flex gap-3 mt-1 items-center">
              <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce]">LKR {product.price.toLocaleString()}</p>
              {product.originalPrice && (
                <p className="font-['Inter'] text-[16px] leading-6 text-[#899298] line-through">LKR {product.originalPrice.toLocaleString()}</p>
              )}
              {product.stock <= 10 && (
                <span className="text-[#ffb4ab] font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase">Only {product.stock} left</span>
              )}
            </div>
          </div>
          <button
            onClick={(e) => { e.preventDefault(); addItem(product, product.sizes[0], product.colors[0]) }}
            className="text-[#7bd1f9] hover:text-[#0e7da1] transition-colors p-1"
            title="Add to cart"
          >
            <span className="material-symbols-outlined">add_shopping_cart</span>
          </button>
        </div>
      </Link>
    </TiltCard>
  )
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-10">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[3/4] bg-[#1f2020] mb-4" />
          <div className="h-4 bg-[#1f2020] w-3/4 mb-2" />
          <div className="h-4 bg-[#1f2020] w-1/2" />
        </div>
      ))}
    </div>
  )
}

export default function ShopAll() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('t-shirts')
  const [sortBy, setSortBy] = useState('newest')

  useEffect(() => {
    setLoading(true)
    const params = { category: selectedCategory }
    if (selectedSize) params.size = selectedSize
    if (sortBy !== 'newest') params.sort = sortBy
    productsAPI.getAll(params)
      .then((data) => setProducts(data.products))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [selectedCategory, selectedSize, sortBy])

  return (
    <div className="px-5 md:px-16 py-10 min-h-screen">
      <SEO title="Catalog" description="Browse the full DEMONZ.LK collection. Heavyweight tees, hoodies, cargos, and accessories." />
      <Reveal className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div>
          <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] md:text-[64px] md:leading-[60px] tracking-[0.03em] text-[#e3e2e2] uppercase m-0 p-0">Catalog</h1>
          <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mt-2">{loading ? 'Loading...' : `${products.length} products available.`}</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <span className="font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase text-[#bec8ce] hidden sm:block">Sort By</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#1f2020] border border-[#3f484d] text-[#e3e2e2] font-['Inter'] text-[16px] leading-6 py-2 px-4 focus:ring-0 focus:border-[#0e7da1] transition-colors w-full md:w-48 appearance-none rounded-none outline-none cursor-pointer"
          >
            <option value="newest">Latest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </Reveal>

      <div className="flex flex-col lg:flex-row gap-6 relative">
        <aside className="w-full lg:w-[240px] shrink-0 sticky top-28 h-fit hidden lg:block">
          <div className="border-t border-[#3f484d] py-6">
            <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] mb-4">Category</h3>
            <ul className="flex flex-col gap-3">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`w-full text-left font-['Inter'] text-[16px] leading-6 transition-colors ${
                      selectedCategory === cat.id ? 'text-[#7bd1f9]' : 'text-[#bec8ce] hover:text-[#e3e2e2]'
                    }`}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-[#3f484d] py-6">
            <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase text-[#e3e2e2] mb-4">Size</h3>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(selectedSize === size ? null : size)}
                  className={`w-10 h-10 border flex items-center justify-center font-['Bebas_Neue'] text-[13px] leading-4 tracking-[0.08em] transition-colors ${
                    selectedSize === size
                      ? 'border-[#0e7da1] bg-[#0e7da1]/10 text-[#0e7da1]'
                      : 'border-[#3f484d] text-[#bec8ce] hover:border-[#0e7da1] hover:text-[#0e7da1]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <div className="w-full flex-1">
          {loading ? (
            <LoadingSkeleton />
          ) : (
            <Reveal className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-10">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </Reveal>
          )}
          {!loading && products.length === 0 && (
            <div className="text-center py-20">
              <span className="material-symbols-outlined text-6xl text-[#3f484d] mb-4">search_off</span>
              <p className="font-['Inter'] text-[18px] leading-7 text-[#bec8ce]">No products match your filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
