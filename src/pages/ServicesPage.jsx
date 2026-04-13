import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import Navbar from '../components/Navbar'
import ServiceCard from '../components/ServiceCard'
import { SkeletonCard, EmptyState } from '../components/ui'
import { serviceAPI, adminAPI } from '../lib/api'
import { Briefcase } from 'lucide-react'

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [categoryId, setCategoryId] = useState('')
  const [page, setPage] = useState(1)

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => adminAPI.getCategories(),
  })
  const categories = catData?.data?.data?.categories || []

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['services', search, categoryId, page],
    queryFn: () => serviceAPI.getAll({ search, categoryId, page, limit: 12 }),
    keepPreviousData: true,
  })

  const services = data?.data?.data?.services || []
  const pagination = data?.data?.data?.pagination

  useEffect(() => {
    const s = searchParams.get('search')
    if (s) setSearch(s)
    const cat = searchParams.get('category')
    if (cat) {
      const found = categories.find(c => c.name === cat)
      if (found) setCategoryId(found.id)
    }
  }, [searchParams, categories.length])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
  }

  const clearFilters = () => {
    setSearch('')
    setCategoryId('')
    setPage(1)
    setSearchParams({})
  }

  const hasFilters = search || categoryId

  return (
    <div className="min-h-screen bg-surface-50">
      <Navbar />

      {/* Header */}
      <div className="bg-white border-b border-surface-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-bold text-surface-900 mb-1">All Services</h1>
          <p className="text-surface-500 text-sm">Discover and book premium services near you</p>

          {/* Search */}
          <form onSubmit={handleSearch} className="mt-5 flex gap-3 max-w-xl">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search services, locations..."
                className="input pl-10"
              />
            </div>
            <button type="submit" className="btn-primary px-5 py-2.5 text-sm">Search</button>
            {hasFilters && (
              <button type="button" onClick={clearFilters} className="btn-secondary px-4 py-2.5 text-sm flex items-center gap-1.5">
                <X size={14} /> Clear
              </button>
            )}
          </form>

          {/* Category filters */}
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={() => { setCategoryId(''); setPage(1) }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all border ${!categoryId ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-surface-600 border-surface-200 hover:border-brand-300 hover:text-brand-700'}`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => { setCategoryId(cat.id); setPage(1) }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all border ${categoryId === cat.id ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-surface-600 border-surface-200 hover:border-brand-300 hover:text-brand-700'}`}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {pagination && (
          <p className="text-sm text-surface-500 mb-5">
            {isFetching ? 'Loading...' : `${pagination.total} service${pagination.total !== 1 ? 's' : ''} found`}
          </p>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(12)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : services.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No services found"
            description="Try adjusting your search or filter to find what you're looking for."
            action={<button onClick={clearFilters} className="btn-primary text-sm">Clear filters</button>}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 animate-fade-in">
            {services.map(s => <ServiceCard key={s.id} service={s} />)}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
              className="btn-secondary px-4 py-2 text-sm disabled:opacity-40">← Prev</button>
            <div className="flex gap-1">
              {[...Array(pagination.totalPages)].map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${page === i + 1 ? 'bg-brand-600 text-white' : 'bg-white text-surface-600 border border-surface-200 hover:border-brand-300'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
            <button disabled={page === pagination.totalPages} onClick={() => setPage(p => p + 1)}
              className="btn-secondary px-4 py-2 text-sm disabled:opacity-40">Next →</button>
          </div>
        )}
      </div>
    </div>
  )
}
