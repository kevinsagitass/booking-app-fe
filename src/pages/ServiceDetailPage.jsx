import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Star, MapPin, Clock, Calendar, Shield, ArrowRight } from 'lucide-react'
import Navbar from '../components/Navbar'
import { Spinner, formatCurrency } from '../components/ui'
import { serviceAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'

const SERVICE_IMAGES = {
  Sports: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800&q=80',
  Beauty: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&q=80',
  Wellness: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80',
  Fitness: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80',
}

export default function ServiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()

  const { data, isLoading } = useQuery({
    queryKey: ['service', id],
    queryFn: () => serviceAPI.getOne(id),
  })

  const service = data?.data?.data?.service

  const handleBook = () => {
    if (!isAuthenticated) { navigate('/login'); return }
    navigate(`/services/${id}/book`)
  }

  if (isLoading) return (
    <div className="min-h-screen bg-surface-50">
      <Navbar />
      <div className="flex items-center justify-center py-32"><Spinner size={32} /></div>
    </div>
  )

  if (!service) return (
    <div className="min-h-screen bg-surface-50">
      <Navbar />
      <div className="text-center py-32"><p className="text-surface-500">Service not found.</p></div>
    </div>
  )

  const imgUrl = SERVICE_IMAGES[service.category?.name] || 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80'

  return (
    <div className="min-h-screen bg-surface-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <Link to="/services" className="inline-flex items-center gap-2 text-sm text-surface-500 hover:text-surface-800 mb-6 transition-colors">
          <ArrowLeft size={15} /> Back to services
        </Link>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left */}
          <div className="lg:col-span-3 space-y-6">
            <div className="card overflow-hidden">
              <img src={imgUrl} alt={service.name} className="w-full h-64 sm:h-80 object-cover" />
              <div className="p-6">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h1 className="text-2xl font-bold text-surface-900">{service.name}</h1>
                  {service.rating && (
                    <div className="flex items-center gap-1 shrink-0">
                      <Star size={16} className="text-yellow-500 fill-yellow-500" />
                      <span className="font-bold text-surface-800">{Number(service.rating).toFixed(1)}</span>
                      <span className="text-xs text-surface-400">({service.totalReviews})</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 text-sm text-surface-500 mb-5">
                  {service.location && (
                    <span className="flex items-center gap-1.5"><MapPin size={14} className="text-brand-500" />{service.location}</span>
                  )}
                  <span className="flex items-center gap-1.5"><Clock size={14} className="text-brand-500" />{service.duration} minutes</span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded-full bg-brand-100 flex items-center justify-center text-xs">{service.category?.icon}</span>
                    {service.category?.name}
                  </span>
                </div>

                <p className="text-surface-600 leading-relaxed">{service.description}</p>
              </div>
            </div>

            {/* Features */}
            <div className="card p-6">
              <h2 className="font-semibold text-surface-900 mb-4">What's included</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {['Professional staff', 'Clean environment', 'Easy booking', 'Flexible scheduling'].map(item => (
                  <div key={item} className="flex items-center gap-2.5 text-sm text-surface-600">
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right — booking card */}
          <div className="lg:col-span-2">
            <div className="card p-6 sticky top-24">
              <div className="mb-4">
                <p className="text-sm text-surface-400">Starting from</p>
                <p className="text-3xl font-bold text-brand-700">{formatCurrency(service.price)}</p>
                <p className="text-xs text-surface-400">/ {service.duration} min session</p>
              </div>

              <button onClick={handleBook} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mb-4">
                <Calendar size={16} /> Book Now <ArrowRight size={14} />
              </button>

              <div className="space-y-3 border-t border-surface-100 pt-4 mt-4">
                <div className="flex items-center gap-2.5 text-sm text-surface-500">
                  <Shield size={14} className="text-green-500 shrink-0" />
                  Secure payment via Xendit
                </div>
                <div className="flex items-center gap-2.5 text-sm text-surface-500">
                  <Clock size={14} className="text-brand-500 shrink-0" />
                  Free cancellation before session
                </div>
                <div className="flex items-center gap-2.5 text-sm text-surface-500">
                  <Calendar size={14} className="text-brand-500 shrink-0" />
                  Instant booking confirmation
                </div>
              </div>

              {!isAuthenticated && (
                <p className="text-xs text-center text-surface-400 mt-4">
                  <Link to="/login" className="text-brand-600 font-medium hover:underline">Sign in</Link> to book this service
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
