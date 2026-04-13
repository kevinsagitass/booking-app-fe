import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { ArrowLeft, Calendar, Clock, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react'
import { format, addDays, isBefore, startOfDay, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns'
import Navbar from '../components/Navbar'
import { Spinner, formatCurrency, formatDate } from '../components/ui'
import { serviceAPI, bookingAPI } from '../lib/api'
import toast from 'react-hot-toast'

const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export default function BookingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [notes, setNotes] = useState('')
  const [calMonth, setCalMonth] = useState(new Date())

  const { data: serviceData, isLoading: serviceLoading } = useQuery({
    queryKey: ['service', id],
    queryFn: () => serviceAPI.getOne(id),
  })
  const service = serviceData?.data?.data?.service

  const { data: slotsData, isLoading: slotsLoading } = useQuery({
    queryKey: ['slots', id, selectedDate],
    queryFn: () => serviceAPI.getSlots(id, format(selectedDate, 'yyyy-MM-dd')),
    enabled: !!selectedDate,
  })
  const slots = slotsData?.data?.data?.slots || []

  const bookMutation = useMutation({
    mutationFn: (data) => bookingAPI.create(data),
    onSuccess: (res) => {
      const bookingId = res.data.data.booking.id
      toast.success('Booking created! Proceeding to payment...')
      navigate(`/bookings/${bookingId}`)
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Booking failed'),
  })

  const handleBook = () => {
    if (!selectedDate || !selectedSlot) return
    bookMutation.mutate({
      serviceId: id,
      slotId: selectedSlot.id,
      bookingDate: format(selectedDate, 'yyyy-MM-dd'),
      notes,
    })
  }

  // Calendar generation
  const monthStart = startOfMonth(calMonth)
  const monthEnd = endOfMonth(calMonth)
  const calDays = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startPadding = getDay(monthStart)
  const today = startOfDay(new Date())

  if (serviceLoading) return (
    <div className="min-h-screen bg-surface-50">
      <Navbar />
      <div className="flex items-center justify-center py-32"><Spinner size={32} /></div>
    </div>
  )

  return (
    <div className="min-h-screen bg-surface-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <Link to={`/services/${id}`} className="inline-flex items-center gap-2 text-sm text-surface-500 hover:text-surface-800 mb-6 transition-colors">
          <ArrowLeft size={15} /> Back to service
        </Link>

        <h1 className="text-2xl font-bold text-surface-900 mb-1">Book {service?.name}</h1>
        <p className="text-surface-500 text-sm mb-8">{formatCurrency(service?.price)} · {service?.duration} minutes</p>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Calendar & Slots */}
          <div className="lg:col-span-3 space-y-5">
            {/* Calendar */}
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-surface-900 flex items-center gap-2"><Calendar size={16} className="text-brand-600" /> Select a Date</h2>
                <div className="flex items-center gap-1">
                  <button onClick={() => setCalMonth(m => subMonths(m, 1))} className="p-1.5 rounded-lg hover:bg-surface-100 transition-colors"><ChevronLeft size={16} /></button>
                  <span className="text-sm font-semibold text-surface-700 w-32 text-center">{format(calMonth, 'MMMM yyyy')}</span>
                  <button onClick={() => setCalMonth(m => addMonths(m, 1))} className="p-1.5 rounded-lg hover:bg-surface-100 transition-colors"><ChevronRight size={16} /></button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {DAY_LABELS.map(d => <div key={d} className="text-center text-xs font-semibold text-surface-400 py-1">{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {[...Array(startPadding)].map((_, i) => <div key={`pad-${i}`} />)}
                {calDays.map(day => {
                  const isPast = isBefore(startOfDay(day), today)
                  const isSelected = selectedDate && format(day, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
                  return (
                    <button key={day.toString()} disabled={isPast} onClick={() => { setSelectedDate(day); setSelectedSlot(null) }}
                      className={`aspect-square rounded-xl text-sm font-medium transition-all flex items-center justify-center
                        ${isPast ? 'text-surface-300 cursor-not-allowed' : isSelected ? 'bg-brand-600 text-white shadow-sm' : 'hover:bg-brand-50 text-surface-700 hover:text-brand-700'}`}>
                      {format(day, 'd')}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Time Slots */}
            {selectedDate && (
              <div className="card p-5 animate-slide-up">
                <h2 className="font-semibold text-surface-900 flex items-center gap-2 mb-4">
                  <Clock size={16} className="text-brand-600" />
                  Available Times — {format(selectedDate, 'EEE, MMM d')}
                </h2>
                {slotsLoading ? (
                  <div className="flex justify-center py-8"><Spinner /></div>
                ) : slots.length === 0 ? (
                  <div className="text-center py-6 text-surface-400 text-sm">No time slots available for this date.</div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {slots.map(slot => (
                      <button key={slot.id} disabled={!slot.available}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-2.5 px-3 rounded-xl text-sm font-medium transition-all border
                          ${!slot.available ? 'border-surface-200 text-surface-300 bg-surface-50 cursor-not-allowed line-through'
                            : selectedSlot?.id === slot.id ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                            : 'border-surface-200 text-surface-700 hover:border-brand-400 hover:text-brand-700 bg-white'}`}>
                        {slot.startTime}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Notes */}
            {selectedSlot && (
              <div className="card p-5 animate-slide-up">
                <label className="block text-sm font-semibold text-surface-900 mb-2">Special requests (optional)</label>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                  placeholder="Any special requirements or notes for the service provider..."
                  className="input resize-none" />
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="lg:col-span-2">
            <div className="card p-6 sticky top-24">
              <h2 className="font-semibold text-surface-900 mb-4">Booking Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-surface-600">
                  <span>Service</span>
                  <span className="font-medium text-surface-800 text-right max-w-32 truncate">{service?.name}</span>
                </div>
                <div className="flex justify-between text-surface-600">
                  <span>Duration</span>
                  <span className="font-medium text-surface-800">{service?.duration} min</span>
                </div>
                {selectedDate && (
                  <div className="flex justify-between text-surface-600">
                    <span>Date</span>
                    <span className="font-medium text-surface-800">{format(selectedDate, 'MMM d, yyyy')}</span>
                  </div>
                )}
                {selectedSlot && (
                  <div className="flex justify-between text-surface-600">
                    <span>Time</span>
                    <span className="font-medium text-surface-800">{selectedSlot.startTime} – {selectedSlot.endTime}</span>
                  </div>
                )}
                <div className="border-t border-surface-100 pt-3 flex justify-between font-semibold text-surface-900">
                  <span>Total</span>
                  <span className="text-brand-700 text-base">{formatCurrency(service?.price)}</span>
                </div>
              </div>

              {!selectedDate || !selectedSlot ? (
                <div className="mt-4 flex items-start gap-2 text-xs text-surface-400 bg-surface-50 rounded-xl p-3">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  Please select a date and time to continue.
                </div>
              ) : (
                <button onClick={handleBook} disabled={bookMutation.isPending}
                  className="btn-primary w-full mt-4 flex items-center justify-center gap-2 py-3">
                  {bookMutation.isPending ? <><Spinner size={16} /> Creating booking...</> : 'Confirm & Pay'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
