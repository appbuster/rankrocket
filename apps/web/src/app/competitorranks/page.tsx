'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Filter, Edit, Trash2, Calendar, ExternalLink, TrendingUp, AlertCircle, Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'

interface Competitor {
  id: string
  name: string
  domain: string
}

interface CompetitorRank {
  id: string
  keyword: string
  rank: number | null
  url: string | null
  checkedAt: Date
  competitor: Competitor
}

export default function CompetitorRankListPage() {
  const [competitorRanks, setCompetitorRanks] = useState<CompetitorRank[]>([])
  const [competitors, setCompetitors] = useState<Competitor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCompetitor, setFilterCompetitor] = useState('')
  const [sortBy, setSortBy] = useState<'keyword' | 'rank' | 'checkedAt'>('checkedAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingRank, setEditingRank] = useState<CompetitorRank | null>(null)
  const [isDeleting, setIsDeleting] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    keyword: '',
    rank: '',
    url: '',
    competitorId: '',
    checkedAt: new Date().toISOString().slice(0, 16)
  })

  useEffect(() => {
    loadCompetitorRanks()
    loadCompetitors()
  }, [])

  const loadCompetitorRanks = async () => {
    try {
      setIsLoading(true)
      // Simulated API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockData: CompetitorRank[] = [
        {
          id: '1',
          keyword: 'react development',
          rank: 3,
          url: 'https://example.com/react-dev',
          checkedAt: new Date('2024-01-15T10:30:00'),
          competitor: { id: '1', name: 'TechCorp', domain: 'techcorp.com' }
        },
        {
          id: '2',
          keyword: 'web design services',
          rank: 7,
          url: 'https://competitor.com/services',
          checkedAt: new Date('2024-01-15T09:15:00'),
          competitor: { id: '2', name: 'WebPro', domain: 'webpro.com' }
        },
        {
          id: '3',
          keyword: 'digital marketing',
          rank: null,
          url: null,
          checkedAt: new Date('2024-01-14T16:45:00'),
          competitor: { id: '1', name: 'TechCorp', domain: 'techcorp.com' }
        },
        {
          id: '4',
          keyword: 'seo optimization',
          rank: 2,
          url: 'https://seoexpert.com/optimization',
          checkedAt: new Date('2024-01-14T14:20:00'),
          competitor: { id: '3', name: 'SEO Expert', domain: 'seoexpert.com' }
        },
        {
          id: '5',
          keyword: 'content marketing',
          rank: 5,
          url: 'https://techcorp.com/content',
          checkedAt: new Date('2024-01-13T11:10:00'),
          competitor: { id: '1', name: 'TechCorp', domain: 'techcorp.com' }
        }
      ]
      
      setCompetitorRanks(mockData)
    } catch (error) {
      toast.error('Failed to load competitor ranks')
    } finally {
      setIsLoading(false)
    }
  }

  const loadCompetitors = async () => {
    try {
      const mockCompetitors: Competitor[] = [
        { id: '1', name: 'TechCorp', domain: 'techcorp.com' },
        { id: '2', name: 'WebPro', domain: 'webpro.com' },
        { id: '3', name: 'SEO Expert', domain: 'seoexpert.com' },
        { id: '4', name: 'DigitalHub', domain: 'digitalhub.com' }
      ]
      setCompetitors(mockCompetitors)
    } catch (error) {
      toast.error('Failed to load competitors')
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const competitor = competitors.find(c => c.id === formData.competitorId)
      if (!competitor) {
        toast.error('Please select a competitor')
        return
      }

      const newRank: CompetitorRank = {
        id: Date.now().toString(),
        keyword: formData.keyword,
        rank: formData.rank ? parseInt(formData.rank) : null,
        url: formData.url || null,
        checkedAt: new Date(formData.checkedAt),
        competitor
      }

      setCompetitorRanks(prev => [newRank, ...prev])
      setIsCreateModalOpen(false)
      resetForm()
      toast.success('Competitor rank created successfully')
    } catch (error) {
      toast.error('Failed to create competitor rank')
    }
  }

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingRank) return

    try {
      const competitor = competitors.find(c => c.id === formData.competitorId)
      if (!competitor) {
        toast.error('Please select a competitor')
        return
      }

      const updatedRank: CompetitorRank = {
        ...editingRank,
        keyword: formData.keyword,
        rank: formData.rank ? parseInt(formData.rank) : null,
        url: formData.url || null,
        checkedAt: new Date(formData.checkedAt),
        competitor
      }

      setCompetitorRanks(prev => 
        prev.map(rank => rank.id === editingRank.id ? updatedRank : rank)
      )
      setIsEditModalOpen(false)
      setEditingRank(null)
      resetForm()
      toast.success('Competitor rank updated successfully')
    } catch (error) {
      toast.error('Failed to update competitor rank')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id)
      await new Promise(resolve => setTimeout(resolve, 500))
      
      setCompetitorRanks(prev => prev.filter(rank => rank.id !== id))
      toast.success('Competitor rank deleted successfully')
    } catch (error) {
      toast.error('Failed to delete competitor rank')
    } finally {
      setIsDeleting(null)
    }
  }

  const openEditModal = (rank: CompetitorRank) => {
    setEditingRank(rank)
    setFormData({
      keyword: rank.keyword,
      rank: rank.rank?.toString() || '',
      url: rank.url || '',
      competitorId: rank.competitor.id,
      checkedAt: new Date(rank.checkedAt).toISOString().slice(0, 16)
    })
    setIsEditModalOpen(true)
  }

  const resetForm = () => {
    setFormData({
      keyword: '',
      rank: '',
      url: '',
      competitorId: '',
      checkedAt: new Date().toISOString().slice(0, 16)
    })
  }

  const filteredAndSortedRanks = competitorRanks
    .filter(rank => {
      const matchesSearch = rank.keyword.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          rank.competitor.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesFilter = !filterCompetitor || rank.competitor.id === filterCompetitor
      return matchesSearch && matchesFilter
    })
    .sort((a, b) => {
      let aValue: any = a[sortBy]
      let bValue: any = b[sortBy]

      if (sortBy === 'checkedAt') {
        aValue = new Date(aValue).getTime()
        bValue = new Date(bValue).getTime()
      }

      if (sortBy === 'rank') {
        aValue = aValue || 999
        bValue = bValue || 999
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1
      }
      return aValue < bValue ? 1 : -1
    })

  const getRankColor = (rank: number | null) => {
    if (!rank) return 'text-gray-500'
    if (rank <= 3) return 'text-green-600'
    if (rank <= 10) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getRankBadge = (rank: number | null) => {
    if (!rank) return 'bg-gray-100 text-gray-600'
    if (rank <= 3) return 'bg-green-100 text-green-800'
    if (rank <= 10) return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Competitor Rankings</h1>
            <p className="text-gray-600 mt-1">Track competitor keyword rankings</p>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Ranking
          </button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by keyword or competitor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={filterCompetitor}
              onChange={(e) => setFilterCompetitor(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Competitors</option>
              {competitors.map(competitor => (
                <option key={competitor.id} value={competitor.id}>
                  {competitor.name}
                </option>
              ))}
            </select>
            
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-')
                setSortBy(field as 'keyword' | 'rank' | 'checkedAt')
                setSortOrder(order as 'asc' | 'desc')
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="checkedAt-desc">Newest First</option>
              <option value="checkedAt-asc">Oldest First</option>
              <option value="keyword-asc">Keyword A-Z</option>
              <option value="keyword-desc">Keyword Z-A</option>
              <option value="rank-asc">Best Rank First</option>
              <option value="rank-desc">Worst Rank First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="animate-pulse">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-8 w-16 bg-gray-200 rounded"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredAndSortedRanks.length === 0 ? (
        <div className="text-center py-12">
          <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">
            {searchQuery || filterCompetitor ? 'No rankings found' : 'No competitor rankings yet'}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchQuery || filterCompetitor 
              ? 'Try adjusting your search or filter criteria' 
              : 'Start tracking your competitors\' keyword rankings'}
          </p>
          {!searchQuery && !filterCompetitor && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add First Ranking
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredAndSortedRanks.map((rank) => (
            <div key={rank.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{rank.keyword}</h3>
                    {rank.rank && (
                      <span className={`px-2 py-1 text-sm font-medium rounded-full ${getRankBadge(rank.rank)}`}>
                        #{rank.rank}
                      </span>
                    )}
                    {!rank.rank && (
                      <span className="px-2 py-1 text-sm font-medium rounded-full bg-gray-100 text-gray-600">
                        Not Ranked
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-1 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{rank.competitor.name}</span>
                      <span className="text-gray-400">•</span>
                      <span>{rank.competitor.domain}</span>
                    </div>
                    
                    {rank.url && (
                      <div className="flex items-center gap-2">
                        <ExternalLink className="w-4 h-4" />
                        <a 
                          href={rank.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {rank.url}
                        </a>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Checked {new Date(rank.checkedAt).toLocaleDateString()} at {new Date(rank.checkedAt).toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => openEditModal(rank)}
                    className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(rank.id)}
                    disabled={isDeleting === rank.id}
                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isDeleting === rank.id ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Trash2 className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-90vh overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Add Competitor Ranking</h2>
            </div>
            
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Keyword *
                </label>
                <input
                  type="text"
                  required
                  value={formData.keyword}
                  onChange={(e) => setFormData(prev => ({ ...prev, keyword: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter keyword"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Competitor *
                </label>
                <select
                  required
                  value={formData.competitorId}
                  onChange={(e) => setFormData(prev => ({ ...prev, competitorId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select competitor</option>
                  {competitors.map(competitor => (
                    <option key={competitor.id} value={competitor.id}>
                      {competitor.name} ({competitor.domain})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rank
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.rank}
                  onChange={(e) => setFormData(prev => ({ ...prev, rank: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter rank position"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL
                </label>
                <input
                  type="url"
                  value={formData.url}
                  onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://example.com/page"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Checked At *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={formData.checkedAt}
                  onChange={(e) => setFormData(prev => ({ ...prev, checkedAt: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false)
                    resetForm()
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Create Ranking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingRank && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-90vh overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Edit Competitor Ranking</h2>
            </div>
            
            <form onSubmit={handleEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Keyword *
                </label>
                <input
                  type="text"
                  required
                  value={formData.keyword}
                  onChange={(e) => setFormData(prev => ({ ...prev, keyword: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter keyword"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Competitor *
                </label>
                <select
                  required
                  value={formData.competitorId}
                  onChange={(e) => setFormData(prev => ({ ...prev, competitorId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select competitor</option>
                  {competitors.map(competitor => (
                    <option key={competitor.id} value={competitor.id}>
                      {competitor.name} ({competitor.domain})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rank
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.rank}
                  onChange={(e) => setFormData(prev => ({ ...prev, rank: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter rank position"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL
                </label>
                <input
                  type="url"
                  value={formData.url}
                  onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://example.com/page"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Checked At *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={formData.checkedAt}
                  onChange={(e) => setFormData(prev => ({ ...prev, checkedAt: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false)
                    setEditingRank(null)
                    resetForm()
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Update Ranking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}