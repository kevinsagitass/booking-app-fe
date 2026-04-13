import { Loader2 } from 'lucide-react'

export const Spinner = ({ size = 20, className = '' }) => (
  <Loader2 size={size} className={`animate-spin text-brand-500 ${className}`} />
)

export const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-surface-50">
    <div className="text-center">
      <Spinner size={36} />
      <p className="mt-3 text-sm text-surface-400 font-medium">Loading...</p>
    </div>
  </div>
)

export const StatusBadge = ({ status }) => {
  const map = {
    WAITING_PAYMENT: { label: 'Waiting Payment', cls: 'bg-yellow-100 text-yellow-700' },
    PENDING: { label: 'Pending', cls: 'bg-blue-100 text-blue-700' },
    CONFIRMED: { label: 'Confirmed', cls: 'bg-green-100 text-green-700' },
    COMPLETED: { label: 'Completed', cls: 'bg-surface-100 text-surface-600' },
    CANCELLED: { label: 'Cancelled', cls: 'bg-red-100 text-red-600' },
    UNPAID: { label: 'Unpaid', cls: 'bg-yellow-100 text-yellow-700' },
    PAID: { label: 'Paid', cls: 'bg-green-100 text-green-700' },
    EXPIRED: { label: 'Expired', cls: 'bg-red-100 text-red-600' },
  }
  const { label, cls } = map[status] || { label: status, cls: 'bg-surface-100 text-surface-600' }
  return <span className={`badge ${cls}`}>{label}</span>
}

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="text-center py-16 px-6">
    <div className="w-16 h-16 bg-surface-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
      {Icon && <Icon size={28} className="text-surface-400" />}
    </div>
    <h3 className="text-lg font-semibold text-surface-700 mb-1">{title}</h3>
    {description && <p className="text-sm text-surface-400 mb-6 max-w-sm mx-auto">{description}</p>}
    {action}
  </div>
)

export const SkeletonCard = () => (
  <div className="card p-5 space-y-3 overflow-hidden">
    <div className="shimmer h-44 rounded-xl" />
    <div className="shimmer h-4 rounded-full w-3/4" />
    <div className="shimmer h-3 rounded-full w-1/2" />
    <div className="flex gap-2 mt-2">
      <div className="shimmer h-8 rounded-xl flex-1" />
      <div className="shimmer h-8 rounded-xl w-24" />
    </div>
  </div>
)

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
    <div>
      <h1 className="text-2xl font-bold text-surface-900">{title}</h1>
      {subtitle && <p className="text-sm text-surface-500 mt-1">{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
)

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount)

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

export const formatDateShort = (date) =>
  new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
