import crypto from 'crypto'

const PAYHERE_MERCHANT_ID = process.env.PAYHERE_MERCHANT_ID || '1213927'
const PAYHERE_SECRET = process.env.PAYHERE_SECRET || '4SkD6kMihcVPRiFK07TTPkVE0Mq3BC1DNZv5FNPiXIAw'
const PAYHERE_SANDBOX = process.env.PAYHERE_SANDBOX !== 'false'
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'

export const payhereConfig = {
  merchantId: PAYHERE_MERCHANT_ID,
  secret: PAYHERE_SECRET,
  isSandbox: PAYHERE_SANDBOX,
  get checkoutUrl() {
    return this.isSandbox
      ? 'https://sandbox.payhere.lk/pay/checkout'
      : 'https://www.payhere.lk/pay/checkout'
  },
  returnUrl: `${CLIENT_URL}/payment/return`,
  cancelUrl: `${CLIENT_URL}/payment/cancel`,
  notifyUrl: `${process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`}/api/payments/notify`,
}

export function generatePayHereHash(orderId, amount, currency = 'LKR', statusCode = 0) {
  const md5 = (str) => crypto.createHash('md5').update(String(str)).digest('hex').toUpperCase()
  const secretHash = md5(PAYHERE_SECRET)
  const amountStr = Number(amount).toFixed(2)
  const hashString = PAYHERE_MERCHANT_ID + String(orderId) + amountStr + currency + String(statusCode) + secretHash
  return md5(hashString)
}

export function verifyPayHereNotification(params) {
  const { merchant_id, order_id, payhere_amount, payhere_currency, status_code, md5sig } = params
  if (merchant_id !== PAYHERE_MERCHANT_ID) return false
  const expected = generatePayHereHash(order_id, payhere_amount, payhere_currency, status_code)
  return expected === md5sig
}
