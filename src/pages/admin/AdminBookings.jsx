import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Filter } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { Spinner, StatusBadge, EmptyState, formatCurrency } from '../../components/ui'
import { adminAPI } from '../../lib/api'
import { CalendarDays } from 'lucide-react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const STATUSES = ['', 'WAITING_PAYMENT', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']
const STATUS_LABELS = { '': 'All', WAITING_PAYMENT: 'Waiting Payment', PENDING: 'Pending', CONFIRMED: 'Confirmed', COMPLETED: 'Completed', CANCELLED: 'Cancelled' }
const NEXT_STATUSES = { WAITING_PAYMENT: ['PENDING', 'CANCELLED'], PENDING: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['COMPLETED', 'CANCELLED'], COMPLETED: [], CANCELLED: [] }

export default function AdminBookings() {
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-bookings', status, search, page],
    queryFn: () => adminAPI.getBookings({ status: status || undefined, search: search || undefined, page, limit: 15 }),
  })

  const bookings = data?.data?.data?.bookings || []
  const pagination = data?.data?.data?.pagination

  const updateMutation = useMutation({
    mutationFn: ({ id, newStatus }) => adminAPI.updateBookingStatus(id, newStatus),
    onSuccess: () => { toast.success('Status updated'); queryClient.invalidateQueries(['admin-bookings']) },
    onError: () => toast.error('Update failed'),
  })

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900">Bookings</h1>
        <p className="text-surface-500 text-sm mt-1">Manage all customer bookings</p>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-5 flex flex-col sm:flex-row gap-3">
        <form onSubmit={e => { e.preventDefault(); setSearch(searchInput); setPage(1) }} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
            <input value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder="Search by customer or service..."
              className="input pl-9 text-sm" />
          </div>
          <button type="submit" className="btn-primary px-4 py-2 text-sm">Search</button>
        </form>
        <div className="flex items-center gap-2">
          <Filter size={15} className="text-surface-400 shrink-0" />
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}
            className="input text-sm py-2 w-44">
            {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : bookings.length === 0 ? (
          <EmptyState icon={CalendarDays} title="No bookings found" description="Try adjusting your filters." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-surface-50 border-b border-surface-100">
                    {['Customer', 'Service', 'Date & Time', 'Amount', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100">
                  {bookings.map(b => (
                    <tr key={b.id} className="hover:bg-surface-50 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-medium text-surface-900">{b.user.name}</p>
                        <p className="text-xs text-surface-400">{b.user.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-surface-800 font-medium">{b.service.name}</p>
                        <p className="text-xs text-surface-400">{b.service.category?.name}</p>
                      </td>
                      <td className="px-5 py-4 text-surface-600 whitespace-nowrap">
                        <p>{format(new Date(b.bookingDate), 'MMM d, yyyy')}</p>
                        <p className="text-xs text-surface-400">{b.slot.startTime} – {b.slot.endTime}</p>
                      </td>
                      <td className="px-5 py-4 font-semibold text-surface-900 whitespace-nowrap">{formatCurrency(b.totalAmount)}</td>
                      <td className="px-5 py-4"><StatusBadge status={b.status} /></td>
                      <td className="px-5 py-4">
                        {NEXT_STATUSES[b.status]?.length > 0 ? (
                          <select
                            defaultValue=""
                            onChange={e => { if (e.target.value) updateMutation.mutate({ id: b.id, newStatus: e.target.value }) }}
                            className="input py-1.5 text-xs w-36">
                            <option value="" disabled>Change status</option>
                            {NEXT_STATUSES[b.status].map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                          </select>
                        ) : (
                          <span className="text-xs text-surface-400 italic">No actions</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pagination && pagination.totalPages > 1 && (
              <div className="px-5 py-3 border-t border-surface-100 flex items-center justify-between text-sm text-surface-500">
                <span>Showing {(page - 1) * 15 + 1}–{Math.min(page * 15, pagination.total)} of {pagination.total}</span>
                <div className="flex gap-2">
                  <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40">← Prev</button>
                  <button disabled={page === pagination.totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40">Next →</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  )
}
