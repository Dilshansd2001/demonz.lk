import { useState, useRef } from 'react'
import { SIZES } from '../data/products'
import { customRequestsAPI } from '../services/api'
import { useToast } from '../context/ToastContext'
import SEO from './SEO'
import TShirtDesigner from './TShirtDesigner'

const TSHIRT_COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Onyx', hex: '#1a1a1a' },
  { name: 'Charcoal', hex: '#2d2d2d' },
  { name: 'Crimson', hex: '#8b0000' },
  { name: 'Phantom Grey', hex: '#6b7280' },
]

const BUILD_STEPS = [
  { title: 'Choose the base', copy: 'Pick your tee color, size, and quantity first.' },
  { title: 'Build the graphic', copy: 'Add artwork or text and place it inside the print zone.' },
  { title: 'Send it for review', copy: 'Share your details and we will return a polished mockup.' },
]

export default function CustomizeTShirt() {
  const { toast } = useToast()
  const designerRef = useRef(null)
  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    size: 'L', color: 'Black', quantity: 1,
    description: '', agreeTerms: false,
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitResult, setSubmitResult] = useState(null)
  const [designPreview, setDesignPreview] = useState(null)
  const [aiMockups, setAiMockups] = useState([])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleDesignChange = (dataURL) => {
    setDesignPreview(dataURL)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const designBlob = await designerRef.current?.exportDesignBlob()
      const payload = new FormData()
      payload.append('name', form.name)
      payload.append('email', form.email)
      payload.append('phone', form.phone)
      payload.append('size', form.size)
      payload.append('color', form.color)
      payload.append('quantity', form.quantity.toString())
      payload.append('designType', 'upload')
      payload.append('description', form.description || 'Designed using DEMONZ Customizer')

      if (designBlob) {
        payload.append('designImage', designBlob, 'demonz-design.png')
      }

      if (aiMockups.length > 0) {
        payload.append('aiMockups', JSON.stringify(aiMockups))
      }

      const data = await customRequestsAPI.create(payload)
      setSubmitResult(data.request)
      setSubmitted(true)
      toast.success('Custom request submitted successfully!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setForm({
      name: '', email: '', phone: '', size: 'L', color: 'Black',
      quantity: 1, description: '', agreeTerms: false,
    })
    setDesignPreview(null)
    setAiMockups([])
    setSubmitted(false)
    setSubmitResult(null)
  }

  if (submitted) {
    const r = submitResult
    return (
      <div className="px-5 md:px-16 py-20 text-center min-h-screen flex flex-col items-center justify-center">
        <SEO title="Custom Request Submitted | DEMONZ.LK" description="Thank you for your custom design request. Our team will review it within 24-48 hours." noIndex />
        <span className="material-symbols-outlined text-8xl text-[#4ade80] mb-4">check_circle</span>
        <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] text-[#e3e2e2] uppercase mb-4">Request Submitted!</h1>
        <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] max-w-md mb-8">
          Thank you, {form.name}! Our team will review your custom design and get back to you within 24-48 hours.
          {r && <><br />Reference: <span className="text-[#7bd1f9]">{r._id.slice(-8).toUpperCase()}</span></>}
        </p>
        <div className="bg-[#1b1c1c] border border-[#3f484d] p-6 mb-8 max-w-md text-left w-full">
          <h3 className="font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.12em] uppercase mb-4">Request Summary</h3>
          <div className="space-y-2 font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">
            <p><span className="text-[#e3e2e2]">Size:</span> {form.size}</p>
            <p><span className="text-[#e3e2e2]">Color:</span> {form.color}</p>
            <p><span className="text-[#e3e2e2]">Quantity:</span> {form.quantity}</p>
            {designPreview && (
              <div className="pt-2">
                <p className="text-[#e3e2e2] mb-2">Design Preview:</p>
                <img src={designPreview} alt="Design" className="w-32 h-36 object-contain border border-[#333333] mx-auto" />
              </div>
            )}
            {aiMockups.length > 0 && (
              <div className="pt-3">
                <p className="text-[#e3e2e2] mb-2">AI Model Previews:</p>
                <div className="grid grid-cols-2 gap-2">
                  {aiMockups.map((mockup) => (
                    <img
                      key={`${mockup.side}-${mockup.url}`}
                      src={mockup.url}
                      alt={`${mockup.side} AI mockup`}
                      className="h-28 w-full object-cover border border-[#333333]"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <button onClick={resetForm} className="bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase px-8 py-4 hover:brightness-110 transition-all">
          Submit Another Request
        </button>
      </div>
    )
  }

  return (
    <div className="px-5 md:px-16 py-10 max-w-[1400px] mx-auto min-h-screen">
      <SEO title="Customize Your T-Shirt | DEMONZ.LK" description="Design your own custom t-shirt with our live designer. Upload images, add text, and create your perfect piece." />

      <div className="mb-8 md:mb-10">
        <p className="font-['Bebas_Neue'] text-[18px] leading-5 tracking-[0.22em] uppercase text-[#7bd1f9] mb-3">Wear Your Identity</p>
        <h1 className="font-['Bebas_Neue'] text-[40px] leading-[38px] md:text-[64px] md:leading-[60px] tracking-[0.03em] uppercase text-[#e3e2e2]">Customize Your Identity</h1>
        <p className="font-['Inter'] text-[16px] leading-6 text-[#bec8ce] mt-3 max-w-2xl">
          Build a one-off piece with our live designer. Upload artwork, add text, preview the layout, and send the concept to our team for production review.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {BUILD_STEPS.map((step, index) => (
          <div key={step.title} className="border border-[#333333] bg-[#111111] px-5 py-5">
            <div className="flex items-center gap-3 mb-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0e7da1] text-[#f8fcff] font-['Inter'] text-[12px] font-semibold">
                {index + 1}
              </span>
              <h2 className="font-['Bebas_Neue'] text-[22px] leading-6 tracking-[0.05em] uppercase text-[#e3e2e2]">{step.title}</h2>
            </div>
            <p className="font-['Inter'] text-[14px] leading-6 text-[#bec8ce]">{step.copy}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <TShirtDesigner
          ref={designerRef}
          onDesignChange={handleDesignChange}
          onAiMockupsChange={setAiMockups}
          email={form.email}
          formState={{ size: form.size, color: form.color, quantity: form.quantity, description: form.description }}
        />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-10">
          <div className="lg:col-span-3 space-y-6">
            <section className="bg-[#111111] p-6 lg:p-8 border border-[#333333]">
              <h2 className="font-['Bebas_Neue'] text-[28px] leading-8 text-[#e3e2e2] mb-6">Specifications</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <span className="font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase block mb-2">Size</span>
                  <div className="flex gap-2 flex-wrap">
                    {SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, size }))}
                        className={`w-12 h-12 border font-['Bebas_Neue'] text-[15px] leading-4 tracking-[0.08em] transition-all ${
                          form.size === size
                            ? 'border-[#0e7da1] bg-[#0e7da1] text-[#f8fcff]'
                            : 'border-[#3f484d] text-[#e3e2e2] hover:border-[#0e7da1]'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase block mb-2">Color</span>
                  <div className="flex gap-2 flex-wrap">
                    {TSHIRT_COLORS.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, color: c.name }))}
                        className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                          form.color === c.name ? 'border-[#7bd1f9] scale-110' : 'border-[#3f484d] hover:border-[#bec8ce]'
                        }`}
                        title={c.name}
                      >
                        <span className="w-7 h-7 rounded-full block" style={{ backgroundColor: c.hex }} />
                      </button>
                    ))}
                  </div>
                  <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce] mt-2">{form.color}</p>
                </div>

                <div>
                  <label className="font-['Bebas_Neue'] text-[12px] leading-4 tracking-[0.12em] uppercase block mb-2">Quantity</label>
                  <div className="flex items-center border border-[#3f484d] bg-[#121414] w-fit">
                    <button type="button" onClick={() => setForm((prev) => ({ ...prev, quantity: Math.max(1, prev.quantity - 1) }))} className="px-4 py-2 text-[#e3e2e2] hover:text-[#7bd1f9] transition-colors">-</button>
                    <span className="px-6 py-2 font-['Inter'] text-[16px] leading-6 border-x border-[#3f484d] min-w-[50px] text-center">{form.quantity}</span>
                    <button type="button" onClick={() => setForm((prev) => ({ ...prev, quantity: prev.quantity + 1 }))} className="px-4 py-2 text-[#e3e2e2] hover:text-[#7bd1f9] transition-colors">+</button>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-[#111111] p-6 lg:p-8 border border-[#333333]">
              <h2 className="font-['Bebas_Neue'] text-[28px] leading-8 text-[#e3e2e2] mb-6">Design Notes</h2>
              <div>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#888888]"
                  placeholder="Add any notes about your design — placement, sizing, special instructions..."
                />
              </div>
            </section>
          </div>

          <div className="lg:col-span-2">
            <section className="bg-[#111111] p-6 lg:p-8 border border-[#333333] sticky top-[100px]">
              <h2 className="font-['Bebas_Neue'] text-[28px] leading-8 text-[#e3e2e2] mb-6">Your Details</h2>
              <div className="space-y-4">
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#888888]"
                  placeholder="Full name" required
                />
                <input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#888888]"
                  placeholder="Email address" required type="email"
                />
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full bg-transparent border border-[#333333] text-[#e3e2e2] p-4 focus:border-[#7bd1f9] focus:outline-none focus:ring-0 transition-colors placeholder:text-[#888888]"
                  placeholder="Phone number" required type="tel"
                />

                <div className="flex items-start gap-3 pt-4">
                  <input
                    name="agreeTerms"
                    checked={form.agreeTerms}
                    onChange={handleChange}
                    className="w-4 h-4 bg-transparent border-[#333333] text-[#7bd1f9] focus:ring-[#7bd1f9] mt-1"
                    required type="checkbox"
                  />
                  <label className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce] cursor-pointer">
                    I agree to the terms and conditions. Custom orders are non-refundable once production begins.
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!form.agreeTerms || submitting}
                  className={`w-full font-['Inter'] text-[14px] leading-5 tracking-[0.08em] font-semibold uppercase py-4 transition-all duration-300 flex justify-center items-center gap-2 ${
                    form.agreeTerms && !submitting
                      ? 'bg-[#0e7da1] text-[#f8fcff] hover:brightness-110 cursor-pointer'
                      : 'bg-[#333333] text-[#666666] cursor-not-allowed'
                  }`}
                >
                  {submitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-[#666666] border-t-transparent rounded-full animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Request
                      <span className="material-symbols-outlined text-[20px]">send</span>
                    </>
                  )}
                </button>

                <div className="border-t border-[#333333] pt-6 mt-6">
                  <h3 className="font-['Bebas_Neue'] text-[14px] leading-4 tracking-[0.12em] uppercase mb-3">What happens next?</h3>
                  <ol className="space-y-3 font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">
                    <li className="flex items-start gap-2">
                      <span className="text-[#7bd1f9] font-bold">1.</span>
                      Our team reviews your design within 24-48 hrs
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#7bd1f9] font-bold">2.</span>
                      We share a digital mockup for approval
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#7bd1f9] font-bold">3.</span>
                      Production begins after confirmation
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#7bd1f9] font-bold">4.</span>
                      Delivered to your doorstep within 7-10 days
                    </li>
                  </ol>
                </div>
              </div>
            </section>
          </div>
        </div>
      </form>
    </div>
  )
}
