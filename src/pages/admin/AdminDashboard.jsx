import { useQuery } from '@tanstack/react-query'
import { DollarSign, Users, CalendarDays, Clock, TrendingUp, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import { Spinner, StatusBadge, formatCurrency } from '../../components/ui'
import { adminAPI } from '../../lib/api'
import { format } from 'date-fns'

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminAPI.getDashboard(),
    refetchInterval: 30000,
  })

  const stats = data?.data?.data?.stats
  const recentBookings = data?.data?.data?.recentBookings || []

  const statCards = [
    { label: 'Total Bookings', value: stats?.totalBookings || 0, icon: CalendarDays, color: 'text-brand-600', bg: 'bg-brand-50', change: '+12%' },
    { label: 'Total Revenue', value: formatCurrency(stats?.totalRevenue || 0), icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50', change: '+8%' },
    { label: 'Pending', value: stats?.pendingBookings || 0, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50', change: null },
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50', change: '+5%' },
  ]

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-surface-900">Dashboard</h1>
        <p className="text-surface-500 text-sm mt-1">Overview of your booking platform</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size={32} /></div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
            {statCards.map(({ label, value, icon: Icon, color, bg, change }) => (
              <div key={label} className="card p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
                    <Icon size={20} className={color} />
                  </div>
                  {change && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                      <TrendingUp size={11} />{change}
                    </span>
                  )}
                </div>
                <p className="text-2xl font-bold text-surface-900">{value}</p>
                <p className="text-sm text-surface-400 mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          {/* Recent bookings */}
          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-surface-100 flex items-center justify-between">
              <h2 className="font-semibold text-surface-900">Recent Bookings</h2>
              <Link to="/admin/bookings" className="flex items-center gap-1 text-sm text-brand-600 hover:text-brand-700 font-medium">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-surface-50 border-b border-surface-100">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">Customer</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">Service</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">Date</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">Amount</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100">
                  {recentBookings.map(booking => (
                    <tr key={booking.id} className="hover:bg-surface-50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-surface-900">{booking.user.name}</p>
                          <p className="text-xs text-surface-400">{booking.user.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-surface-700">{booking.service.name}</td>
                      <td className="px-6 py-4 text-surface-600">{format(new Date(booking.createdAt), 'MMM d, yyyy')}</td>
                      <td className="px-6 py-4 font-semibold text-surface-900">{formatCurrency(booking.totalAmount)}</td>
                      <td className="px-6 py-4"><StatusBadge status={booking.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  )
}
