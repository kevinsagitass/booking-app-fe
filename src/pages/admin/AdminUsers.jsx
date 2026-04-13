import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search, Users } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { Spinner, EmptyState } from '../../components/ui'
import { adminAPI } from '../../lib/api'
import { format } from 'date-fns'

export default function AdminUsers() {
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page],
    queryFn: () => adminAPI.getUsers({ page, limit: 20 }),
  })

  const users = data?.data?.data?.users || []
  const pagination = data?.data?.data?.pagination

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900">Users</h1>
        <p className="text-surface-500 text-sm mt-1">All registered customers</p>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : users.length === 0 ? (
          <EmptyState icon={Users} title="No users yet" description="Users will appear here after registration." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-surface-50 border-b border-surface-100">
                    {['User', 'Phone', 'Bookings', 'Joined', 'Auth'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-surface-50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-bold shrink-0 overflow-hidden">
                            {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover" /> : u.name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-surface-900">{u.name}</p>
                            <p className="text-xs text-surface-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-surface-600">{u.phone || <span className="text-surface-300">—</span>}</td>
                      <td className="px-5 py-4">
                        <span className="font-semibold text-surface-900">{u._count?.bookings || 0}</span>
                        <span className="text-surface-400 ml-1">bookings</span>
                      </td>
                      <td className="px-5 py-4 text-surface-600 whitespace-nowrap">{format(new Date(u.createdAt), 'MMM d, yyyy')}</td>
                      <td className="px-5 py-4">
                        <span className={`badge ${u.googleId ? 'bg-blue-100 text-blue-700' : 'bg-surface-100 text-surface-600'}`}>
                          {u.googleId ? '🔵 Google' : '📧 Email'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pagination && pagination.totalPages > 1 && (
              <div className="px-5 py-3 border-t border-surface-100 flex items-center justify-between text-sm text-surface-500">
                <span>{pagination.total} total users</span>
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
