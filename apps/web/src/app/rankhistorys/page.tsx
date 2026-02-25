'use client'

import { useState, useEffect } from 'react'
import { Search, Filter, Plus, Edit2, Trash2, Eye, Calendar, Monitor, Smartphone, Tablet, AlertCircle, Loader2 } from 'lucide-react'

interface RankHistory {
  id: string
  rank?: number
  url?: string
  serpFeatures?: string
  deviceType: 'desktop' | 'mobile' | 'tablet'
  checkedAt: string
  keyword?: {
    id: string
    name: string
  }
}

const deviceTypeOptions = [
  { value: 'desktop', label: 'Desktop', icon: Monitor },
  { value: 'mobile', label: 'Mobile', icon: Smartphone },
  { value: 'tablet', label: 'Tablet', icon: Tablet }
]

export default function RankHistoryListPage() {
  const [rankHistories, setRankHistories] = useState<RankHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [deviceTypeFilter, setDeviceTypeFilter] = useState<string>('')
  const [dateFilter, setDateFilter] = useState<string>('')
  const [showFilters, setShowFilters] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedRankHistory, setSelectedRankHistory] = useState<RankHistory | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    rank: '',
    url: '',
    serpFeatures: '',
    deviceType: 'desktop',
    checkedAt: '',
    keywordId: ''
  })

  useEffect(() => {
    fetchRankHistories()
  }, [])

  const fetchRankHistories = async () => {
    try {
      setLoading(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      const mockData: RankHistory[] = [
        {
          id: '1',
          rank: 5,
          url: 'https://example.com/page1',
          serpFeatures: 'Featured Snippet, Related Questions',
          deviceType: 'desktop',
          checkedAt: '2024-01-15T10:30:00Z',
          keyword: { id: '1', name: 'best laptops 2024' }
        },
        {
          id: '2',
          rank: 12,
          url: 'https://example.com/page2',
          serpFeatures: 'Local Pack',
          deviceType: 'mobile',
          checkedAt: '2024-01-15T09:15:00Z',
          keyword: { id: '2', name: 'coffee shops near me' }
        },
        {
          id: '3',
          rank: 3,
          url: 'https://example.com/page3',
          serpFeatures: 'Image Pack, Shopping Results',
          deviceType: 'tablet',
          checkedAt: '2024-01-14T16:45:00Z',
          keyword: { id: '3', name: 'running shoes' }
        },
        {
          id: '4',
          rank: 8,
          url: 'https://example.com/page4',
          serpFeatures: 'Video Results',
          deviceType: 'desktop',
          checkedAt: '2024-01-14T14:20:00Z',
          keyword: { id: '4', name: 'how to cook pasta' }
        }
      ]
      setRankHistories(mockData)
    } catch (err) {
      setError('Failed to fetch rank histories')
      showToast('Failed to fetch rank histories', 'error')
    } finally {
      setLoading(false)
    }
  }

  const showToast = (message: string, type: 'success' | 'error') => {
    // Simple toast implementation
    const toast = document.createElement('div')
    toast.className = `fixed top-4 right-4 px-4 py-2 rounded-md text-white z-50 ${
      type === 'success' ? 'bg-green-500' : 'bg-red-500'
    }`
    toast.textContent = message
    document.body.appendChild(toast)
    setTimeout(() => {
      document.body.removeChild(toast)
    }, 3000)
  }

  const filteredRankHistories = rankHistories.filter(history => {
    const matchesSearch = 
      (history.keyword?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (history.url || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (history.serpFeatures || '').toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesDeviceType = !deviceTypeFilter || history.deviceType === deviceTypeFilter
    
    const matchesDate = !dateFilter || history.checkedAt.startsWith(dateFilter)
    
    return matchesSearch && matchesDeviceType && matchesDate
  })

  const resetForm = () => {
    setFormData({
      rank: '',
      url: '',
      serpFeatures: '',
      deviceType: 'desktop',
      checkedAt: '',
      keywordId: ''
    })
  }

  const handleCreate = async () => {
    try {
      setSubmitting(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const newRankHistory: RankHistory = {
        id: Date.now().toString(),
        rank: formData.rank ? Number(formData.rank) : undefined,
        url: formData.url || undefined,
        serpFeatures: formData.serpFeatures || undefined,
        deviceType: formData.deviceType as 'desktop' | 'mobile' | 'tablet',
        checkedAt: formData.checkedAt,
        keyword: { id: formData.keywordId, name: 'Sample Keyword' }
      }
      
      setRankHistories(prev => [newRankHistory, ...prev])
      setShowCreateModal(false)
      resetForm()
      showToast('Rank history created successfully', 'success')
    } catch (err) {
      showToast('Failed to create rank history', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = async () => {
    if (!selectedRankHistory) return
    
    try {
      setSubmitting(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const updatedRankHistory: RankHistory = {
        ...selectedRankHistory,
        rank: formData.rank ? Number(formData.rank) : undefined,
        url: formData.url || undefined,
        serpFeatures: formData.serpFeatures || undefined,
        deviceType: formData.deviceType as 'desktop' | 'mobile' | 'tablet',
        checkedAt: formData.checkedAt
      }
      
      setRankHistories(prev => 
        prev.map(history => 
          history.id === selectedRankHistory.id ? updatedRankHistory : history
        )
      )
      setShowEditModal(false)
      setSelectedRankHistory(null)
      resetForm()
      showToast('Rank history updated successfully', 'success')
    } catch (err) {
      showToast('Failed to update rank history', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedRankHistory) return
    
    try {
      setSubmitting(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500))
      
      setRankHistories(prev => 
        prev.filter(history => history.id !== selectedRankHistory.id)
      )
      setShowDeleteModal(false)
      setSelectedRankHistory(null)
      showToast('Rank history deleted successfully', 'success')
    } catch (err) {
      showToast('Failed to delete rank history', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const openEditModal = (history: RankHistory) => {
    setSelectedRankHistory(history)
    setFormData({
      rank: history.rank?.toString() || '',
      url: history.url || '',
      serpFeatures: history.serpFeatures || '',
      deviceType: history.deviceType,
      checkedAt: history.checkedAt.split('T')[0],
      keywordId: history.keyword?.id || ''
    })
    setShowEditModal(true)
  }

  const openDeleteModal = (history: RankHistory) => {
    setSelectedRankHistory(history)
    setShowDeleteModal(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getDeviceIcon = (deviceType: string) => {
    const option = deviceTypeOptions.find(opt => opt.value === deviceType)
    if (!option) return Monitor
    return option.icon
  }

  const getRankColor = (rank?: number) => {
    if (!rank) return 'text-gray-400'
    if (rank <= 3) return 'text-green-600'
    if (rank <= 10) return 'text-yellow-600'
    return 'text-red-600'
  }

  const SkeletonRow = () => (
    <tr className="border-b border-gray-200">
      <td className="px-6 py-4">
        <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
      </td>
      <td className="px-6 py-4">
        <div className="h-4 bg-gray-200 rounded animate-pulse w-12"></div>
      </td>
      <td className="px-6 py-4">
        <div className="h-4 bg-gray-200 rounded animate-pulse w-32"></div>
      </td>
      <td className="px-6 py-4">
        <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
      </td>
      <td className="px-6 py-4">
        <div className="h-4 bg-gray-200 rounded animate-pulse w-20"></div>
      </td>
      <td className="px-6 py-4">
        <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
      </td>
      <td className="px-6 py-4">
        <div className="flex space-x-2">
          <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
        </div>
      </td>
    </tr>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Rank Histories</h1>
          <p className="text-gray-600">Track your keyword ranking performance over time</p>
        </div>

        {/* Actions Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search rank histories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Actions */}
            <div className="flex space-x-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Rank History
              </button>
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Device Type
                  </label>
                  <select
                    value={deviceTypeFilter}
                    onChange={(e) => setDeviceTypeFilter(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">All Devices</option>
                    {deviceTypeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setDeviceTypeFilter('')
                      setDateFilter('')
                    }}
                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
              <div>
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Keyword
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    URL
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    SERP Features
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Device
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Checked At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <>
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                  </>
                ) : filteredRankHistories.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center">
                        <Calendar className="h-12 w-12 text-gray-300 mb-4" />
                        <h3 className="text-sm font-medium text-gray-900 mb-2">
                          {searchTerm || deviceTypeFilter || dateFilter ? 'No matching rank histories' : 'No rank histories yet'}
                        </h3>
                        <p className="text-sm text-gray-500 mb-4">
                          {searchTerm || deviceTypeFilter || dateFilter 
                            ? 'Try adjusting your search or filters'
                            : 'Get started by adding your first rank history entry'
                          }
                        </p>
                        {!searchTerm && !deviceTypeFilter && !dateFilter && (
                          <button
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Rank History
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredRankHistories.map((history) => {
                    const DeviceIcon = getDeviceIcon(history.deviceType)
                    return (
                      <tr key={history.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {history.keyword?.name || 'Unknown Keyword'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`text-sm font-semibold ${getRankColor(history.rank)}`}>
                            {history.rank ? `#${history.rank}` : '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">
                            {history.url ? (
                              <a 
                                href={history.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800 hover:underline"
                              >
                                {history.url}
                              </a>
                            ) : (
                              <span className="text-gray-400">No URL</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">
                            {history.serpFeatures ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {history.serpFeatures}
                              </span>
                            ) : (
                              <span className="text-gray-400">None</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <DeviceIcon className="h-4 w-4 text-gray-500 mr-2" />
                            <span className="text-sm text-gray-900 capitalize">
                              {history.deviceType}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center text-sm text-gray-900">
                            <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                            {formatDate(history.checkedAt)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openEditModal(history)}
                              className="text-gray-400 hover:text-gray-600 p-1 rounded"
                              title="Edit"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => openDeleteModal(history)}
                              className="text-gray-400 hover:text-red-600 p-1 rounded"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Add Rank History</h3>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rank (optional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.rank}
                    onChange={(e) => setFormData({...formData, rank: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter rank position"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    URL (optional)
                  </label>
                  <input
                    type="url"
                    value={formData.url}
                    onChange={(e) => setFormData({...formData, url: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com/page"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    SERP Features (optional)
                  </label>
                  <textarea
                    value={formData.serpFeatures}
                    onChange={(e) => setFormData({...formData, serpFeatures: e.target.value})}
                    rows={3}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Featured Snippet, Local Pack, etc."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Device Type *
                  </label>
                  <select
                    value={formData.deviceType}
                    onChange={(e) => setFormData({...formData, deviceType: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    {deviceTypeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Checked At *
                  </label>
                  <input
                    type="date"
                    value={formData.checkedAt}
                    onChange={(e) => setFormData({...formData, checkedAt: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Keyword ID *
                  </label>
                  <input
                    type="text"
                    value={formData.keywordId}
                    onChange={(e) => setFormData({...formData, keywordId: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter keyword ID"
                    required
                  />
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowCreateModal(false)
                    resetForm()
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  disabled={submitting || !formData.checkedAt || !formData.keywordId}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {submitting ? 'Creating...' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {showEditModal && selectedRankHistory && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Edit Rank History</h3>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rank (optional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.rank}
                    onChange={(e) => setFormData({...formData, rank: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter rank position"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    URL (optional)
                  </label>
                  <input
                    type="url"
                    value={formData.url}
                    onChange={(e) => setFormData({...formData, url: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com/page"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    SERP Features (optional)
                  </label>
                  <textarea
                    value={formData.serpFeatures}
                    onChange={(e) => setFormData({...formData, serpFeatures: e.target.value})}
                    rows={3}
                    className="w-full border
}
