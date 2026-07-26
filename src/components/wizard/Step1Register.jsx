import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { CATEGORIES, VOICE_TRANSCRIPTIONS } from '../../data/mockData'
import { IconUpload, IconZap, IconInfo } from '../ui/Icons'

function MicIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  )
}

export default function Step1Register() {
  const { addProduct, updateProduct, currentProduct, setWizardStep } = useApp()

  const [form, setForm] = useState({
    name: currentProduct?.name || '',
    category: currentProduct?.category || '',
    description: currentProduct?.description || '',
    quantity: currentProduct?.quantity || '',
    price: currentProduct?.price || '',
    origin: currentProduct?.origin || '',
    image: currentProduct?.image || null,
  })
  const [imagePreview, setImagePreview] = useState(null)
  const [errors, setErrors] = useState({})

  // Voice input state
  const [voiceState, setVoiceState] = useState('idle') // idle | listening | transcribing | done
  const [transcribedLang, setTranscribedLang] = useState(null)

  const set = (field, val) => {
    setForm(f => ({ ...f, [field]: val }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Product name is required'
    if (!form.category) e.category = 'Please select a category'
    if (!form.description.trim()) e.description = 'Description is required'
    if (!form.quantity.trim()) e.quantity = 'Quantity / unit is required'
    if (!form.price.trim()) e.price = 'Price is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = ev => setImagePreview(ev.target.result)
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = ev => setImagePreview(ev.target.result)
      reader.readAsDataURL(file)
    }
  }

  const handleVoiceInput = () => {
    if (voiceState !== 'idle') return
    setVoiceState('listening')
    setTimeout(() => {
      setVoiceState('transcribing')
      setTimeout(() => {
        const cat = form.category || 'Other'
        const mockData = VOICE_TRANSCRIPTIONS[cat] || VOICE_TRANSCRIPTIONS['Other']
        set('description', mockData.text)
        setTranscribedLang(mockData.lang)
        setVoiceState('done')
        setTimeout(() => setVoiceState('idle'), 3000)
      }, 1200)
    }, 2000)
  }

  const handleSubmit = () => {
    if (!validate()) return
    const productData = { ...form, image: imagePreview }
    if (currentProduct) {
      updateProduct(currentProduct.id, productData)
    } else {
      addProduct(productData)
    }
    setWizardStep(2)
  }

  const QUICK_FILL = [
    { name: 'Handwoven Cotton Sarees', category: 'Textiles & Garments', origin: 'Tamil Nadu', description: 'Traditional handloom cotton sarees in vibrant South Indian patterns, pure 100% organic cotton, hand-dyed with natural colours. Available in 6-yard and 9-yard variants.', quantity: '500 Pieces', price: '₹2,800 per piece' },
    { name: 'Organic Turmeric Powder', category: 'Food Processing & Spices', origin: 'Kerala', description: 'Cold-pressed, sun-dried organic turmeric powder with high curcumin content (≥5%). Certified organic by APEDA. Packed in food-grade HDPE bags.', quantity: '2,000 kg', price: '₹320 per kg' },
    { name: 'Brass Dhokra Figurines', category: 'Handicrafts', origin: 'Uttar Pradesh', description: 'Handcrafted brass figurines and décor using the ancient Dhokra lost-wax casting technique. Each piece is unique and comes with GI tag certification.', quantity: '300 Pieces', price: '₹1,200 per piece' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900 mb-1">Register Your Product</h1>
        <p className="text-slate-500">Tell us about your product and our AI will handle the rest — HS codes, documents, and market matching.</p>
      </div>

      {/* Quick fill */}
      <div className="card bg-navy-50 border-navy-100 p-4">
        <p className="text-xs font-semibold text-navy-700 mb-2 flex items-center gap-1.5">
          <IconZap className="w-3.5 h-3.5 text-saffron-500" />
          Quick Fill — Try a sample product
        </p>
        <div className="flex flex-wrap gap-2">
          {QUICK_FILL.map(q => (
            <button
              key={q.name}
              onClick={() => { setForm({ ...form, ...q }); setErrors({}) }}
              className="px-3 py-1.5 rounded-lg bg-white border border-navy-200 text-navy-700 text-xs font-medium hover:bg-navy-100 transition-colors"
            >
              {q.name}
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      <div className="card space-y-5">
        {/* Product Name */}
        <div>
          <label className="form-label">Product Name <span className="text-saffron-500">*</span></label>
          <input type="text" className="form-input" placeholder="e.g. Handwoven Cotton Sarees – Tamil Nadu" value={form.name} onChange={e => set('name', e.target.value)} />
          {errors.name && <p className="text-rose-500 text-xs mt-1">{errors.name}</p>}
        </div>

        {/* Category + Origin */}
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="form-label">Category <span className="text-saffron-500">*</span></label>
            <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)}>
              <option value="">Select a category...</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.category && <p className="text-rose-500 text-xs mt-1">{errors.category}</p>}
          </div>
          <div>
            <label className="form-label">State / Origin <span className="text-slate-400 font-normal text-xs">(optional)</span></label>
            <input type="text" className="form-input" placeholder="e.g. Tamil Nadu, Kerala, UP..." value={form.origin} onChange={e => set('origin', e.target.value)} />
          </div>
        </div>

        {/* Description with voice input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="form-label mb-0 flex items-center gap-1.5">
              Product Description <span className="text-saffron-500">*</span>
              <span className="relative group cursor-help">
                <IconInfo className="w-3.5 h-3.5 text-slate-400" />
                <span className="absolute left-5 -top-1 w-56 p-2 bg-navy-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                  Be descriptive — material, technique, certifications. This directly improves AI accuracy.
                </span>
              </span>
            </label>

            {/* Voice button */}
            <button
              type="button"
              onClick={handleVoiceInput}
              disabled={voiceState === 'listening' || voiceState === 'transcribing'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                voiceState === 'listening'
                  ? 'bg-rose-100 border-rose-300 text-rose-700 animate-pulse cursor-default'
                  : voiceState === 'transcribing'
                  ? 'bg-saffron-100 border-saffron-300 text-saffron-700 cursor-default'
                  : voiceState === 'done'
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-navy-50 hover:border-navy-300 hover:text-navy-700'
              }`}
            >
              <MicIcon className="w-3.5 h-3.5" />
              {voiceState === 'listening'    ? '🔴 Listening...' :
               voiceState === 'transcribing' ? '✨ Translating...' :
               voiceState === 'done'         ? '✓ Transcribed' :
               'Describe in your language'}
            </button>
          </div>

          <textarea
            className={`form-input resize-none transition-all ${voiceState === 'done' ? 'border-emerald-400 bg-emerald-50' : ''}`}
            rows={4}
            placeholder="Describe your product in detail — materials, manufacturing process, special features, certifications..."
            value={form.description}
            onChange={e => set('description', e.target.value)}
          />

          {/* Transcription badge */}
          {voiceState === 'done' && transcribedLang && (
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <p className="text-xs text-emerald-600 font-medium">
                Transcribed from {transcribedLang} · Translated to English by AI
              </p>
            </div>
          )}
          {errors.description && <p className="text-rose-500 text-xs mt-1">{errors.description}</p>}
        </div>

        {/* Quantity + Price */}
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="form-label">Available Quantity / Unit <span className="text-saffron-500">*</span></label>
            <input type="text" className="form-input" placeholder="e.g. 500 Pieces, 2000 kg, 100 Dozen" value={form.quantity} onChange={e => set('quantity', e.target.value)} />
            {errors.quantity && <p className="text-rose-500 text-xs mt-1">{errors.quantity}</p>}
          </div>
          <div>
            <label className="form-label">Price (FOB / per unit) <span className="text-saffron-500">*</span></label>
            <input type="text" className="form-input" placeholder="e.g. ₹2,800 per piece / $34 per kg" value={form.price} onChange={e => set('price', e.target.value)} />
            {errors.price && <p className="text-rose-500 text-xs mt-1">{errors.price}</p>}
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <label className="form-label">Product Image</label>
          <div
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
            className="relative border-2 border-dashed border-slate-200 hover:border-navy-400 rounded-xl p-6 text-center transition-colors cursor-pointer group"
            onClick={() => document.getElementById('img-upload').click()}
          >
            <input id="img-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            {imagePreview ? (
              <div className="flex items-center gap-4">
                <img src={imagePreview} alt="preview" className="w-20 h-20 object-cover rounded-xl border border-slate-200" />
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-700">Image uploaded ✓</p>
                  <p className="text-xs text-slate-400 mt-0.5">Click to change</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-slate-100 group-hover:bg-navy-100 flex items-center justify-center transition-colors">
                  <IconUpload className="w-5 h-5 text-slate-400 group-hover:text-navy-600" />
                </div>
                <p className="text-sm font-medium text-slate-600">Click or drag & drop to upload</p>
                <p className="text-xs text-slate-400">PNG, JPG, WEBP — max 5MB</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        className="w-full py-4 bg-navy-700 hover:bg-navy-800 text-white font-bold rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-base"
      >
        <IconZap className="w-5 h-5 text-saffron-300" />
        Analyze with AI
      </button>

      <p className="text-center text-xs text-slate-400">
        By continuing, you agree to our Terms of Service. Your data is encrypted and never shared.
      </p>
    </div>
  )
}
