import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { productsAPI, ordersAPI, customRequestsAPI } from '../services/api'
import SEO from './SEO'

function StatCard({ icon, label, value, color, loading }) {
  return (
    <div className="bg-[#111111] border border-[#333333] p-6">
      <div className="flex items-center justify-between mb-4">
        <span className={`material-symbols-outlined text-3xl ${color}`}>{icon}</span>
      </div>
      {loading ? (
        <div className="h-9 bg-[#1f2020] w-24 animate-pulse mb-1" />
      ) : (
        <p className="font-['Bebas_Neue'] text-[36px] leading-9 text-[#e3e2e2]">{value}</p>
      )}
      <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce] mt-1">{label}</p>
    </div>
  )
}

function StatusBadge({ status }) {
  const colors = {
    'Processing': 'bg-[#0e7da1]/20 text-[#7bd1f9] border-[#0e7da1]/40',
    'Shipped': 'bg-[#ffb871]/20 text-[#ffb871] border-[#ffb871]/40',
    'Delivered': 'bg-[#4ade80]/20 text-[#4ade80] border-[#4ade80]/40',
    'Pending': 'bg-[#bec8ce]/20 text-[#bec8ce] border-[#bec8ce]/40',
    'Cancelled': 'bg-[#ffb4ab]/20 text-[#ffb4ab] border-[#ffb4ab]/40',
    'New': 'bg-[#7bd1f9]/20 text-[#7bd1f9] border-[#7bd1f9]/40',
    'In Review': 'bg-[#ffb871]/20 text-[#ffb871] border-[#ffb871]/40',
    'Mockup Ready': 'bg-[#4ade80]/20 text-[#4ade80] border-[#4ade80]/40',
    'Approved': 'bg-[#4ade80]/20 text-[#4ade80] border-[#4ade80]/40',
    'In Production': 'bg-[#7bd1f9]/20 text-[#7bd1f9] border-[#7bd1f9]/40',
    'Completed': 'bg-[#4ade80]/20 text-[#4ade80] border-[#4ade80]/40',
    'Declined': 'bg-[#ffb4ab]/20 text-[#ffb4ab] border-[#ffb4ab]/40',
    'In Stock': 'bg-[#4ade80]/20 text-[#4ade80] border-[#4ade80]/40',
    'Low Stock': 'bg-[#ffb871]/20 text-[#ffb871] border-[#ffb871]/40',
    'Out of Stock': 'bg-[#ffb4ab]/20 text-[#ffb4ab] border-[#ffb4ab]/40',
  }
  const c = colors[status] || 'bg-[#333333]/20 text-[#bec8ce] border-[#333333]'
  return (
    <span className={`font-['Bebas_Neue'] text-[10px] leading-3 tracking-[0.12em] uppercase px-2 py-1 border ${c}`}>
      {status}
    </span>
  )
}

function SectionLoading() {
  return (
    <div className="bg-[#111111] border border-[#333333] p-6">
      <div className="h-5 bg-[#1f2020] w-48 animate-pulse mb-6" />
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-12 bg-[#1f2020] animate-pulse" />
        ))}
      </div>
    </div>
  )
}

function TableSkeleton({ rows = 5, cols = 6 }) {
  return (
    <div className="bg-[#111111] border border-[#333333] overflow-x-auto">
      <div className="p-6 space-y-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex gap-6">
            {Array.from({ length: cols }).map((_, j) => (
              <div key={j} className="h-5 bg-[#1f2020] animate-pulse flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  const { toast } = useToast()

  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)

  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [customRequests, setCustomRequests] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [productsLoading, setProductsLoading] = useState(true)
  const [requestsLoading, setRequestsLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [prodData, orderData, reqData] = await Promise.all([
        productsAPI.getAll({}),
        ordersAPI.getAll(),
        customRequestsAPI.getAll(),
      ])
      setProducts(prodData.products)
      setOrders(orderData.orders)
      setCustomRequests(reqData.requests)
    } catch {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
      setOrdersLoading(false)
      setProductsLoading(false)
      setRequestsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/admin')
  }

  const totalRevenue = orders.filter((o) => o.status !== 'Cancelled').reduce((sum, o) => sum + o.total, 0)
  const pendingOrders = orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length
  const stockAlerts = products.filter((p) => p.stock <= 10)

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'dashboard' },
    { id: 'orders', label: `Orders (${orders.length})`, icon: 'receipt_long' },
    { id: 'products', label: `Products (${products.length})`, icon: 'inventory_2' },
    { id: 'requests', label: `Custom Requests (${customRequests.length})`, icon: 'brush' },
    { id: 'alerts', label: `Stock Alerts (${stockAlerts.length})`, icon: 'warning' },
  ]

  return (
    <div className="bg-[#121414] text-[#e3e2e2] min-h-screen flex flex-col">
      <SEO title="Admin Dashboard | DEMONZ.LK" description="Admin panel for managing products, orders, and custom requests." noIndex />
      <header className="bg-[#0d0e0f] border-b border-[#3f484d] px-5 md:px-16 py-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined text-[#7bd1f9]">shield</span>
          <h1 className="font-['Bebas_Neue'] text-[28px] leading-8 text-[#e3e2e2] tracking-widest uppercase">Admin Panel</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{user?.email || 'admin@demonz.lk'}</span>
          <button onClick={handleLogout} className="text-[#7bd1f9] hover:brightness-125 transition-all font-['Inter'] text-[12px] leading-4 tracking-[0.08em] font-semibold uppercase flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">logout</span> Logout
          </button>
        </div>
      </header>

      <div className="border-b border-[#3f484d] px-5 md:px-16 overflow-x-auto">
        <nav className="flex gap-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 lg:px-6 py-4 font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase border-b-2 transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-[#7bd1f9] text-[#7bd1f9]'
                  : 'border-transparent text-[#bec8ce] hover:text-[#e3e2e2] hover:border-[#3f484d]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex-grow px-5 md:px-16 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon="trending_up" label="Total Revenue" value={`LKR ${totalRevenue.toLocaleString()}`} color="text-[#4ade80]" loading={loading} />
              <StatCard icon="receipt_long" label="Total Orders" value={orders.length.toString()} color="text-[#7bd1f9]" loading={loading} />
              <StatCard icon="hourglass_top" label="Pending Orders" value={pendingOrders.toString()} color="text-[#ffb871]" loading={loading} />
              <StatCard icon="inventory" label="Products" value={products.length.toString()} color="text-[#ffb4ab]" loading={loading} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {ordersLoading ? (
                <SectionLoading />
              ) : (
                <div className="bg-[#111111] border border-[#333333] p-6">
                  <h2 className="font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.12em] uppercase mb-4">Recent Orders</h2>
                  {orders.length === 0 ? (
                    <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">No orders yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {orders.slice(0, 3).map((order) => (
                        <div key={order._id} className="flex justify-between items-center py-2 border-b border-[#333333] last:border-b-0">
                          <div>
                            <p className="font-['Inter'] text-[14px] leading-5 text-[#e3e2e2]">{order._id.slice(-8).toUpperCase()}</p>
                            <p className="font-['Inter'] text-[12px] leading-4 text-[#bec8ce]">{order.items?.length || 0} items</p>
                          </div>
                          <div className="text-right">
                            <p className="font-['Inter'] text-[14px] leading-5 text-[#e3e2e2]">LKR {order.total.toLocaleString()}</p>
                            <StatusBadge status={order.status} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="bg-[#111111] border border-[#333333] p-6">
                <h2 className="font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.12em] uppercase mb-4">Stock Alerts</h2>
                {productsLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-10 bg-[#1f2020] animate-pulse" />
                    ))}
                  </div>
                ) : stockAlerts.length === 0 ? (
                  <p className="font-['Inter'] text-[14px] leading-5 text-[#4ade80]">All products are well-stocked.</p>
                ) : (
                  <div className="space-y-3">
                    {stockAlerts.slice(0, 5).map((p) => (
                      <div key={p._id} className="flex justify-between items-center py-2 border-b border-[#333333] last:border-b-0">
                        <div>
                          <p className="font-['Inter'] text-[14px] leading-5 text-[#e3e2e2]">{p.title}</p>
                          <p className="font-['Inter'] text-[12px] leading-4 text-[#bec8ce] capitalize">{p.category}</p>
                        </div>
                        <span className={`font-['Bebas_Neue'] text-[13px] leading-4 tracking-[0.08em] ${p.stock <= 5 ? 'text-[#ffb4ab]' : 'text-[#ffb871]'}`}>
                          {p.stock} left
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-[#111111] border border-[#333333] p-6">
              <h2 className="font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.12em] uppercase mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link to="/shop" className="border border-[#333333] p-4 text-center hover:border-[#0e7da1] transition-colors">
                  <span className="material-symbols-outlined text-[#7bd1f9] text-3xl mb-2">visibility</span>
                  <p className="font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase">View Store</p>
                </Link>
                <Link to="/customize" className="border border-[#333333] p-4 text-center hover:border-[#0e7da1] transition-colors">
                  <span className="material-symbols-outlined text-[#ffb871] text-3xl mb-2">brush</span>
                  <p className="font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase">New Custom Order</p>
                </Link>
                <button className="border border-[#333333] p-4 text-center hover:border-[#0e7da1] transition-colors">
                  <span className="material-symbols-outlined text-[#4ade80] text-3xl mb-2">download</span>
                  <p className="font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase">Export Report</p>
                </button>
                <button className="border border-[#333333] p-4 text-center hover:border-[#0e7da1] transition-colors">
                  <span className="material-symbols-outlined text-[#ffb4ab] text-3xl mb-2">add_box</span>
                  <p className="font-['Bebas_Neue'] text-[11px] leading-3 tracking-[0.12em] uppercase">Add Product</p>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          ordersLoading ? <TableSkeleton rows={5} cols={7} /> : (
            <div className="bg-[#111111] border border-[#333333] overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#333333]">
                    {['Order ID', 'Items', 'Total', 'Status', 'Date', 'Payment'].map((h) => (
                      <th key={h} className="text-left px-6 py-4 font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-10 text-center font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">No orders found.</td></tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order._id} className="border-b border-[#333333] hover:bg-[#1a1a1a] transition-colors">
                        <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#e3e2e2]">{order._id.slice(-8).toUpperCase()}</td>
                        <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{order.items?.length || 0} items</td>
                        <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#e3e2e2]">LKR {order.total.toLocaleString()}</td>
                        <td className="px-6 py-4"><StatusBadge status={order.status} /></td>
                        <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{order.paymentMethod}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )
        )}

        {activeTab === 'products' && (
          productsLoading ? <TableSkeleton rows={5} cols={6} /> : (
            <div className="bg-[#111111] border border-[#333333] overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#333333]">
                    {['Product', 'Category', 'Price', 'Stock', 'Rating', 'Status'].map((h) => (
                      <th key={h} className="text-left px-6 py-4 font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-10 text-center font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">No products found.</td></tr>
                  ) : (
                    products.map((p) => (
                      <tr key={p._id} className="border-b border-[#333333] hover:bg-[#1a1a1a] transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#0d0e0f] overflow-hidden flex-shrink-0">
                              <img alt="" loading="lazy" className="w-full h-full object-cover" src={p.images[0]} />
                            </div>
                            <span className="font-['Inter'] text-[14px] leading-5 text-[#e3e2e2]">{p.title}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#bec8ce] capitalize">{p.category}</td>
                        <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#e3e2e2]">LKR {p.price.toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <span className={`font-['Inter'] text-[14px] leading-5 ${p.stock <= 5 ? 'text-[#ffb4ab]' : p.stock <= 10 ? 'text-[#ffb871]' : 'text-[#4ade80]'}`}>
                            {p.stock}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{p.rating}</td>
                        <td className="px-6 py-4">
                          <StatusBadge status={p.stock === 0 ? 'Out of Stock' : p.stock <= 5 ? 'Low Stock' : 'In Stock'} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )
        )}

        {activeTab === 'requests' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Requests', value: customRequests.length, icon: 'brush', color: 'text-[#7bd1f9]' },
                { label: 'New', value: customRequests.filter((r) => r.status === 'New').length, icon: 'fiber_new', color: 'text-[#ffb871]' },
                { label: 'In Review', value: customRequests.filter((r) => r.status === 'In Review').length, icon: 'rate_review', color: 'text-[#ffb871]' },
                { label: 'Completed', value: customRequests.filter((r) => r.status === 'Completed' || r.status === 'Mockup Ready').length, icon: 'check_circle', color: 'text-[#4ade80]' },
              ].map((stat) => (
                <div key={stat.label} className="bg-[#111111] border border-[#333333] p-4">
                  <div className="flex items-center gap-3">
                    <span className={`material-symbols-outlined ${stat.color}`}>{stat.icon}</span>
                    <div>
                      <p className="font-['Bebas_Neue'] text-[28px] leading-8 text-[#e3e2e2]">{stat.value}</p>
                      <p className="font-['Inter'] text-[12px] leading-4 text-[#bec8ce]">{stat.label}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {requestsLoading ? <TableSkeleton rows={4} cols={9} /> : (
              <div className="bg-[#111111] border border-[#333333] overflow-x-auto">
                <table className="w-full min-w-[800px]">
                  <thead>
                    <tr className="border-b border-[#333333]">
                      {['ID', 'Customer', 'Design', 'Size', 'Color', 'Qty', 'Status', 'Date', 'Action'].map((h) => (
                        <th key={h} className="text-left px-6 py-4 font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {customRequests.length === 0 ? (
                      <tr><td colSpan={9} className="px-6 py-10 text-center font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">No custom requests yet.</td></tr>
                    ) : (
                      customRequests.map((req) => (
                        <tr key={req._id} className="border-b border-[#333333] hover:bg-[#1a1a1a] transition-colors">
                          <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#e3e2e2]">{req._id.slice(-8).toUpperCase()}</td>
                          <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{req.name}</td>
                          <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#bec8ce] max-w-[200px] truncate">{req.description || req.designType}</td>
                          <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{req.size}</td>
                          <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{req.color}</td>
                          <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{req.quantity}</td>
                          <td className="px-6 py-4"><StatusBadge status={req.status} /></td>
                          <td className="px-6 py-4 font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">{new Date(req.createdAt).toLocaleDateString()}</td>
                          <td className="px-6 py-4">
                            <button className="text-[#7bd1f9] hover:brightness-125 font-['Inter'] text-[11px] leading-3 tracking-[0.08em] font-semibold uppercase">View</button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'alerts' && (
          productsLoading ? <SectionLoading /> : (
            <div className="space-y-4">
              {stockAlerts.length === 0 ? (
                <div className="bg-[#111111] border border-[#333333] p-10 text-center">
                  <span className="material-symbols-outlined text-5xl text-[#4ade80] mb-4">check_circle</span>
                  <p className="font-['Inter'] text-[16px] leading-6 text-[#4ade80]">All products are well-stocked.</p>
                </div>
              ) : (
                stockAlerts.map((p) => (
                  <div key={p._id} className="bg-[#111111] border border-[#333333] p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-[#0d0e0f] overflow-hidden flex-shrink-0">
                        <img alt="" loading="lazy" className="w-full h-full object-cover" src={p.images[0]} />
                      </div>
                      <div>
                        <h3 className="font-['Inter'] text-[16px] leading-6 text-[#e3e2e2]">{p.title}</h3>
                        <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce] capitalize">{p.category} — LKR {p.price.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className={`font-['Bebas_Neue'] text-[24px] leading-7 font-bold tracking-[0.08em] ${p.stock <= 5 ? 'text-[#ffb4ab]' : 'text-[#ffb871]'}`}>
                        {p.stock}
                      </p>
                      <p className="font-['Inter'] text-[12px] leading-4 text-[#bec8ce]">units left</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )
        )}
      </div>
    </div>
  )
}
