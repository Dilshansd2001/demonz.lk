import crypto from 'crypto'
import Order from '../models/Order.js'
import Payment from '../models/Payment.js'
import Product from '../models/Product.js'
import { payhereConfig, generatePayHereHash, verifyPayHereNotification } from '../config/payhere.js'

export const initPayment = async (req, res) => {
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
      paymentMethod: 'PayHere',
      paymentStatus: 'Pending',
      status: 'Pending',
      shippingAddress,
    })

    const payment = await Payment.create({
      order: order._id,
      amount: total,
      currency: 'LKR',
      status: 'Pending',
      merchantId: payhereConfig.merchantId,
    })

    const orderId = order._id.toString()
    const hash = generatePayHereHash(orderId, total, 'LKR', 0)

    const itemNames = orderItems.map((i) => i.title).join(', ').slice(0, 100)

    const formData = {
      merchant_id: payhereConfig.merchantId,
      return_url: `${payhereConfig.returnUrl}?order_id=${orderId}`,
      cancel_url: `${payhereConfig.cancelUrl}?order_id=${orderId}`,
      notify_url: payhereConfig.notifyUrl,
      order_id: orderId,
      items: itemNames || 'DEMONZ Apparel',
      currency: 'LKR',
      amount: total.toFixed(2),
      hash,
      first_name: shippingAddress?.firstName || 'Customer',
      last_name: shippingAddress?.lastName || '',
      email: shippingAddress?.email || '',
      phone: shippingAddress?.phone || '',
      address: shippingAddress?.address || '',
      city: shippingAddress?.city || '',
      country: shippingAddress?.country || 'LK',
      checkout_url: payhereConfig.checkoutUrl,
    }

    res.json({ order, payment, formData })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const paymentNotify = async (req, res) => {
  try {
    console.log('PayHere notify received:', JSON.stringify(req.body))
    const notification = req.body

    if (!verifyPayHereNotification(notification)) {
      console.error('PayHere signature verification failed')
      return res.status(200).send('VERIFICATION FAILED')
    }

    const { order_id, payment_id, payhere_amount, status_code, method } = notification

    const order = await Order.findById(order_id)
    if (!order) {
      console.error(`Order not found: ${order_id}`)
      return res.status(200).send('ORDER NOT FOUND')
    }

    let payment = await Payment.findOne({ order: order_id })
    if (!payment) {
      payment = await Payment.create({
        order: order_id,
        amount: parseFloat(payhere_amount),
        currency: 'LKR',
        status: 'Pending',
        method: 'PayHere',
      })
    }

    const statusCode = Number(status_code)
    const transactionId = payment_id || `PH_${order_id.slice(-8)}_${Date.now()}`

    payment.paymentId = payment_id
    payment.transactionId = transactionId
    payment.method = method || 'PayHere'
    payment.rawResponse = notification

    if (statusCode === 2) {
      payment.status = 'Successful'
      payment.paidAt = new Date()
      order.status = 'Processing'
      order.paymentStatus = 'Paid'
      order.paymentId = transactionId

      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.qty } })
      }
    } else if (statusCode === -1 || statusCode === -2) {
      payment.status = statusCode === -1 ? 'Cancelled' : 'Failed'
      order.status = 'Cancelled'
      order.paymentStatus = 'Failed'
    } else if (statusCode === 0) {
      payment.status = 'Pending'
    }

    await payment.save()
    await order.save()

    res.status(200).send('OK')
  } catch (err) {
    console.error('PayHere notify error:', err)
    res.status(200).send('ERROR')
  }
}

export const verifyPayment = async (req, res) => {
  try {
    const { order_id } = req.query
    const payment = await Payment.findOne({ order: order_id }).populate('order')
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' })
    }
    res.json({ payment })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
