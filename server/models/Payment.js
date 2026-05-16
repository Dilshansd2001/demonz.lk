import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  transactionId: { type: String, unique: true, sparse: true },
  paymentId: String,
  amount: { type: Number, required: true },
  currency: { type: String, default: 'LKR' },
  status: {
    type: String,
    enum: ['Pending', 'Successful', 'Failed', 'Cancelled', 'Refunded'],
    default: 'Pending',
  },
  method: { type: String, default: 'PayHere' },
  merchantId: String,
  rawResponse: mongoose.Schema.Types.Mixed,
  paidAt: Date,
},
  { timestamps: true }
)

export default mongoose.model('Payment', paymentSchema)
