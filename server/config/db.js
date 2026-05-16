import mongoose from 'mongoose'

mongoose.set('bufferCommands', false)

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/demonz')
    console.log(`MongoDB connected: ${conn.connection.host}`)
    return conn
  } catch (err) {
    console.error(`MongoDB error: ${err.message}`)
    return null
  }
}

export default connectDB
