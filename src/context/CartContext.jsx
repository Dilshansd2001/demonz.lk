import { createContext, useContext, useReducer, useEffect } from 'react'
import { ordersAPI } from '../services/api'

const CartContext = createContext()

const STORAGE_KEY = 'demonz_cart'

function loadCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product, size, color, qty } = action.payload
      const key = `${product._id || product.id}-${size}-${color}`
      const existing = state.find(
        (item) => `${item._id || item.id}-${item.size}-${item.color}` === key
      )
      if (existing) {
        return state.map((item) =>
          `${item._id || item.id}-${item.size}-${item.color}` === key
            ? { ...item, qty: item.qty + qty }
            : item
        )
      }
      return [
        ...state,
        {
          _id: product._id,
          id: product.id,
          slug: product.slug,
          title: product.title,
          price: product.price,
          image: product.images?.[0] || product.image,
          size,
          color,
          qty,
        },
      ]
    }
    case 'UPDATE_QTY':
      return state.map((item) =>
        `${item._id || item.id}-${item.size}-${item.color}` ===
        `${action.payload.id}-${action.payload.size}-${action.payload.color}`
          ? { ...item, qty: Math.max(1, action.payload.qty) }
          : item
      )
    case 'REMOVE_ITEM':
      return state.filter(
        (item) =>
          `${item._id || item.id}-${item.size}-${item.color}` !==
          `${action.payload.id}-${action.payload.size}-${action.payload.color}`
      )
    case 'CLEAR_CART':
      return []
    case 'SET_CART':
      return action.payload
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, [], loadCart)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  const addItem = (product, size, color, qty = 1) =>
    dispatch({ type: 'ADD_ITEM', payload: { product, size, color, qty } })

  const updateQty = (id, size, color, qty) =>
    dispatch({ type: 'UPDATE_QTY', payload: { id, size, color, qty } })

  const removeItem = (id, size, color) =>
    dispatch({ type: 'REMOVE_ITEM', payload: { id, size, color } })

  const clearCart = () => dispatch({ type: 'CLEAR_CART' })

  const placeOrder = async (shippingAddress, paymentMethod) => {
    const items = cart.map((item) => ({
      product: item._id || item.id,
      size: item.size,
      color: item.color,
      qty: item.qty,
    }))
    const data = await ordersAPI.create({ items, shippingAddress, paymentMethod })
    dispatch({ type: 'CLEAR_CART' })
    return data
  }

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

  return (
    <CartContext.Provider
      value={{
        cart,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        placeOrder,
        totalItems,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
