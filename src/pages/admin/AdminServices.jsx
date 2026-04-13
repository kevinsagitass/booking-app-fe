import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { Spinner, EmptyState, formatCurrency } from '../../components/ui'
import { adminAPI, serviceAPI } from '../../lib/api'
import { Briefcase } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY_FORM = { name: '', description: '', price: '', duration: '', location: '', categoryId: '', isActive: true }

export default function AdminServices() {
  const [showModal, setShowModal] = useState(false)
  const [editService, setEditService] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['services-admin'],
    queryFn: () => serviceAPI.getAll({ limit: 50 }),
  })
  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => adminAPI.getCategories(),
  })

  const services = data?.data?.data?.services || []
  const categories = catData?.data?.data?.categories || []

  const createMutation = useMutation({
    mutationFn: (data) => adminAPI.createService(data),
    onSuccess: () => { toast.success('Service created!'); queryClient.invalidateQueries(['services-admin']); closeModal() },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => adminAPI.updateService(id, data),
    onSuccess: () => { toast.success('Service updated!'); queryClient.invalidateQueries(['services-admin']); closeModal() },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => adminAPI.deleteService(id),
    onSuccess: () => { toast.success('Service deactivated'); queryClient.invalidateQueries(['services-admin']) },
    onError: () => toast.error('Delete failed'),
  })

  const openCreate = () => { setEditService(null); setForm(EMPTY_FORM); setShowModal(true) }
  const openEdit = (s) => { setEditService(s); setForm({ name: s.name, description: s.description, price: s.price, duration: s.duration, location: s.location || '', categoryId: s.categoryId, isActive: s.isActive }); setShowModal(true) }
  const closeModal = () => { setShowModal(false); setEditService(null); setForm(EMPTY_FORM) }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editService) updateMutation.mutate({ id: editService.id, data: form })
    else createMutation.mutate(form)
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Services</h1>
          <p className="text-surface-500 text-sm mt-1">Manage all available services</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={15} /> Add Service
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size={32} /></div>
      ) : services.length === 0 ? (
        <EmptyState icon={Briefcase} title="No services yet" description="Create your first service." action={<button onClick={openCreate} className="btn-primary text-sm">Add Service</button>} />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-50 border-b border-surface-100">
                {['Service', 'Category', 'Price', 'Duration', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100">
              {services.map(s => (
                <tr key={s.id} className="hover:bg-surface-50 transition-colors">
                  <td className="px-5 py-4">
                    <p className="font-medium text-surface-900">{s.name}</p>
                    <p className="text-xs text-surface-400 truncate max-w-48">{s.description}</p>
                  </td>
                  <td className="px-5 py-4 text-surface-600">{s.category?.icon} {s.category?.name}</td>
                  <td className="px-5 py-4 font-semibold text-surface-900">{formatCurrency(s.price)}</td>
                  <td className="px-5 py-4 text-surface-600">{s.duration} min</td>
                  <td className="px-5 py-4">
                    <span className={`badge ${s.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {s.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(s)} className="p-1.5 rounded-lg hover:bg-brand-50 text-surface-400 hover:text-brand-600 transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => { if (confirm('Deactivate this service?')) deleteMutation.mutate(s.id) }}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-surface-400 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between p-6 border-b border-surface-100">
              <h2 className="font-bold text-surface-900">{editService ? 'Edit Service' : 'Add New Service'}</h2>
              <button onClick={closeModal} className="p-1.5 rounded-lg hover:bg-surface-100 transition-colors"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-1.5">Service Name *</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="input" placeholder="e.g. Padel Court A" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-1.5">Description *</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} className="input resize-none" placeholder="Describe the service..." required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-1.5">Price (IDR) *</label>
                  <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="input" placeholder="150000" required min="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-1.5">Duration (min) *</label>
                  <input type="number" value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} className="input" placeholder="60" required min="1" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-1.5">Location</label>
                <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="input" placeholder="e.g. Jakarta Selatan" />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-1.5">Category *</label>
                <select value={form.categoryId} onChange={e => setForm({...form, categoryId: e.target.value})} className="input" required>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
              {editService && (
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="isActive" checked={form.isActive} onChange={e => setForm({...form, isActive: e.target.checked})} className="rounded" />
                  <label htmlFor="isActive" className="text-sm font-medium text-surface-700">Service is active</label>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={isPending} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {isPending ? <Spinner size={15} /> : <Check size={15} />}
                  {editService ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
