import Order from '../models/Order.js'
import Product from '../models/Product.js'

export const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body

    if (!items?.length) {
      return res.status(400).json({ message: 'No items in order' })
    }

    let subtotal = 0
    const orderItems = []

    for (const item of items) {
      const product = await Product.findById(item.product)
      if (!product) {
        return res.status(404).json({ message: `Product ${item.product} not found` })
      }
      if (product.stock < item.qty) {
        return res.status(400).json({ message: `Insufficient stock for ${product.title}` })
      }
      subtotal += product.price * item.qty
      orderItems.push({
        product: product._id,
        title: product.title,
        price: product.price,
        image: product.images[0] || '',
        size: item.size,
        color: item.color,
        qty: item.qty,
      })
    }

    const shipping = subtotal >= 10000 ? 0 : 1500
    const total = subtotal + shipping

    const order = await Order.create({
      user: req.user?._id,
      guestId: req.user ? undefined : `guest_${Date.now()}`,
      items: orderItems,
      subtotal,
      shipping,
      total,
      paymentMethod: paymentMethod || 'Card',
      shippingAddress,
    })

    // decrement stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.qty } })
    }

    res.status(201).json({ order })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const getOrders = async (req, res) => {
  try {
    const filter = req.user?.role === 'admin' ? {} : { user: req.user?._id }
    const orders = await Order.find(filter).sort({ createdAt: -1 }).populate('items.product', 'title slug images')
    res.json({ orders })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product', 'title slug images')
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }
    if (req.user?.role !== 'admin' && order.user?.toString() !== req.user?._id?.toString()) {
      return res.status(403).json({ message: 'Not authorized' })
    }
    res.json({ order })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true })
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }
    res.json({ order })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
