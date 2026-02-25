'use client';

import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, TrendingUp, TrendingDown, Minus, Calendar, BarChart3, Target, Eye, AlertCircle, Filter, SortAsc, SortDesc, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Keyword {
  id: string;
  term: string;
  searchVolume?: number;
  difficulty?: number;
  currentRank?: number;
  previousRank?: number;
  bestRank?: number;
  addedAt: Date;
  projectId?: string;
}

interface KeywordFormData {
  term: string;
  searchVolume: number | '';
  difficulty: number | '';
  currentRank: number | '';
  previousRank: number | '';
  bestRank: number | '';
  projectId: string;
}

const KeywordSkeleton = () => (
  <div className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
    <div className="flex items-start justify-between mb-4">
      <div className="flex-1">
        <div className="h-5 bg-gray-200 rounded w-48 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-24"></div>
      </div>
      <div className="flex space-x-2">
        <div className="h-8 w-8 bg-gray-200 rounded"></div>
        <div className="h-8 w-8 bg-gray-200 rounded"></div>
      </div>
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div>
        <div className="h-4 bg-gray-200 rounded w-20 mb-1"></div>
        <div className="h-6 bg-gray-200 rounded w-16"></div>
      </div>
      <div>
        <div className="h-4 bg-gray-200 rounded w-16 mb-1"></div>
        <div className="h-6 bg-gray-200 rounded w-12"></div>
      </div>
      <div>
        <div className="h-4 bg-gray-200 rounded w-24 mb-1"></div>
        <div className="h-6 bg-gray-200 rounded w-8"></div>
      </div>
      <div>
        <div className="h-4 bg-gray-200 rounded w-20 mb-1"></div>
        <div className="h-6 bg-gray-200 rounded w-8"></div>
      </div>
    </div>
  </div>
);

const EmptyState = () => (
  <div className="text-center py-12">
    <Target className="mx-auto h-12 w-12 text-gray-400" />
    <h3 className="mt-2 text-sm font-medium text-gray-900">No keywords found</h3>
    <p className="mt-1 text-sm text-gray-500">
      Get started by adding your first keyword to track.
    </p>
  </div>
);

export default function KeywordsPage() {
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<keyof Keyword>('addedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterDifficulty, setFilterDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingKeyword, setEditingKeyword] = useState<Keyword | null>(null);
  const [formData, setFormData] = useState<KeywordFormData>({
    term: '',
    searchVolume: '',
    difficulty: '',
    currentRank: '',
    previousRank: '',
    bestRank: '',
    projectId: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchKeywords();
  }, []);

  const fetchKeywords = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockKeywords: Keyword[] = [
        {
          id: '1',
          term: 'next.js tutorial',
          searchVolume: 8900,
          difficulty: 45,
          currentRank: 12,
          previousRank: 15,
          bestRank: 8,
          addedAt: new Date('2024-01-15'),
          projectId: 'project-1'
        },
        {
          id: '2',
          term: 'react components',
          searchVolume: 12000,
          difficulty: 62,
          currentRank: 7,
          previousRank: 9,
          bestRank: 3,
          addedAt: new Date('2024-01-10'),
          projectId: 'project-1'
        },
        {
          id: '3',
          term: 'tailwind css guide',
          searchVolume: 5600,
          difficulty: 38,
          currentRank: 23,
          previousRank: 19,
          bestRank: 15,
          addedAt: new Date('2024-01-20'),
          projectId: 'project-2'
        },
        {
          id: '4',
          term: 'typescript best practices',
          searchVolume: 3400,
          difficulty: 55,
          currentRank: 34,
          previousRank: 28,
          bestRank: 22,
          addedAt: new Date('2024-01-12'),
          projectId: 'project-1'
        },
        {
          id: '5',
          term: 'web performance optimization',
          searchVolume: 2800,
          difficulty: 71,
          currentRank: 45,
          previousRank: 52,
          bestRank: 31,
          addedAt: new Date('2024-01-18'),
          projectId: 'project-2'
        }
      ];
      
      setKeywords(mockKeywords);
    } catch (error) {
      toast.error('Failed to fetch keywords');
      console.error('Error fetching keywords:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      if (editingKeyword) {
        const updatedKeyword: Keyword = {
          ...editingKeyword,
          term: formData.term,
          searchVolume: formData.searchVolume || undefined,
          difficulty: formData.difficulty || undefined,
          currentRank: formData.currentRank || undefined,
          previousRank: formData.previousRank || undefined,
          bestRank: formData.bestRank || undefined,
          projectId: formData.projectId
        };
        
        setKeywords(prev => prev.map(k => k.id === editingKeyword.id ? updatedKeyword : k));
        toast.success('Keyword updated successfully');
      } else {
        const newKeyword: Keyword = {
          id: Date.now().toString(),
          term: formData.term,
          searchVolume: formData.searchVolume || undefined,
          difficulty: formData.difficulty || undefined,
          currentRank: formData.currentRank || undefined,
          previousRank: formData.previousRank || undefined,
          bestRank: formData.bestRank || undefined,
          addedAt: new Date(),
          projectId: formData.projectId
        };
        
        setKeywords(prev => [newKeyword, ...prev]);
        toast.success('Keyword added successfully');
      }

      resetForm();
    } catch (error) {
      toast.error('Failed to save keyword');
      console.error('Error saving keyword:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (keyword: Keyword) => {
    setEditingKeyword(keyword);
    setFormData({
      term: keyword.term,
      searchVolume: keyword.searchVolume || '',
      difficulty: keyword.difficulty || '',
      currentRank: keyword.currentRank || '',
      previousRank: keyword.previousRank || '',
      bestRank: keyword.bestRank || '',
      projectId: keyword.projectId || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this keyword?')) return;

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setKeywords(prev => prev.filter(k => k.id !== id));
      toast.success('Keyword deleted successfully');
    } catch (error) {
      toast.error('Failed to delete keyword');
      console.error('Error deleting keyword:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      term: '',
      searchVolume: '',
      difficulty: '',
      currentRank: '',
      previousRank: '',
      bestRank: '',
      projectId: ''
    });
    setEditingKeyword(null);
    setShowForm(false);
  };

  const getDifficultyColor = (difficulty?: number) => {
    if (!difficulty) return 'text-gray-500';
    if (difficulty <= 30) return 'text-green-600';
    if (difficulty <= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getDifficultyLabel = (difficulty?: number) => {
    if (!difficulty) return 'Unknown';
    if (difficulty <= 30) return 'Easy';
    if (difficulty <= 60) return 'Medium';
    return 'Hard';
  };

  const getRankTrend = (current?: number, previous?: number) => {
    if (!current || !previous) return null;
    if (current < previous) return 'up';
    if (current > previous) return 'down';
    return 'same';
  };

  const filteredAndSortedKeywords = keywords
    .filter(keyword => {
      const matchesSearch = keyword.term.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchesFilter = true;
      if (filterDifficulty !== 'all') {
        if (filterDifficulty === 'easy') matchesFilter = !keyword.difficulty || keyword.difficulty <= 30;
        else if (filterDifficulty === 'medium') matchesFilter = keyword.difficulty ? keyword.difficulty > 30 && keyword.difficulty <= 60 : false;
        else if (filterDifficulty === 'hard') matchesFilter = keyword.difficulty ? keyword.difficulty > 60 : false;
      }
      
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      
      if (aValue === undefined && bValue === undefined) return 0;
      if (aValue === undefined) return 1;
      if (bValue === undefined) return -1;
      
      let comparison = 0;
      if (aValue < bValue) comparison = -1;
      else if (aValue > bValue) comparison = 1;
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const handleSort = (field: keyof Keyword) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Keywords</h1>
            <p className="mt-2 text-sm text-gray-600">
              Track and manage your keyword rankings and performance.
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Keyword
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4 sm:space-y-0 sm:flex sm:items-center sm:space-x-4">
        <div className="flex-1">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Search keywords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-400" />
            <select
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value as any)}
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy (≤30)</option>
              <option value="medium">Medium (31-60)</option>
              <option value="hard">Hard (>60)</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Sort by:</span>
            <button
              onClick={() => handleSort('term')}
              className={`flex items-center px-3 py-1 rounded text-sm ${
                sortBy === 'term' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Term
              {sortBy === 'term' && (
                sortOrder === 'asc' ? <SortAsc className="h-4 w-4 ml-1" /> : <SortDesc className="h-4 w-4 ml-1" />
              )}
            </button>
            <button
              onClick={() => handleSort('currentRank')}
              className={`flex items-center px-3 py-1 rounded text-sm ${
                sortBy === 'currentRank' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Rank
              {sortBy === 'currentRank' && (
                sortOrder === 'asc' ? <SortAsc className="h-4 w-4 ml-1" /> : <SortDesc className="h-4 w-4 ml-1" />
              )}
            </button>
            <button
              onClick={() => handleSort('searchVolume')}
              className={`flex items-center px-3 py-1 rounded text-sm ${
                sortBy === 'searchVolume' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Volume
              {sortBy === 'searchVolume' && (
                sortOrder === 'asc' ? <SortAsc className="h-4 w-4 ml-1" /> : <SortDesc className="h-4 w-4 ml-1" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Keywords List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <KeywordSkeleton key={i} />
          ))}
        </div>
      ) : filteredAndSortedKeywords.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <EmptyState />
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAndSortedKeywords.map((keyword) => {
            const trend = getRankTrend(keyword.currentRank, keyword.previousRank);
            
            return (
              <div key={keyword.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-1">
                      {keyword.term}
                    </h3>
                    <div className="flex items-center text-sm text-gray-500 space-x-4">
                      <span className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        Added {keyword.addedAt.toLocaleDateString()}
                      </span>
                      {keyword.difficulty && (
                        <span className={`flex items-center ${getDifficultyColor(keyword.difficulty)}`}>
                          <Target className="h-4 w-4 mr-1" />
                          {getDifficultyLabel(keyword.difficulty)} ({keyword.difficulty})
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEdit(keyword)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(keyword.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="flex items-center text-sm text-gray-500 mb-1">
                      <BarChart3 className="h-4 w-4 mr-1" />
                      Search Volume
                    </div>
                    <div className="text-lg font-semibold text-gray-900">
                      {keyword.searchVolume ? keyword.searchVolume.toLocaleString() : 'N/A'}
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Current Rank</div>
                    <div className="flex items-center">
                      <span className="text-lg font-semibold text-gray-900 mr-2">
                        {keyword.currentRank ? `#${keyword.currentRank}` : 'N/A'}
                      </span>
                      {trend === 'up' && <TrendingUp className="h-4 w-4 text-green-500" />}
                      {trend === 'down' && <TrendingDown className="h-4 w-4 text-red-500" />}
                      {trend === 'same' && <Minus className="h-4 w-4 text-gray-400" />}
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Previous Rank</div>
                    <div className="text-lg font-semibold text-gray-900">
                      {keyword.previousRank ? `#${keyword.previousRank}` : 'N/A'}
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Best Rank</div>
                    <div className="text-lg font-semibold text-green-600">
                      {keyword.bestRank ? `#${keyword.bestRank}` : 'N/A'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingKeyword ? 'Edit Keyword' : 'Add New Keyword'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Term *
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={formData.term}
                  onChange={(e) => setFormData(prev => ({ ...prev, term: e.target.value }))}
                  placeholder="Enter keyword term"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Search Volume
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.searchVolume}
                    onChange={(e) => setFormData(prev => ({ ...prev, searchVolume: e.target.value ? parseInt(e.target.value) : '' }))}
                    placeholder="Monthly search volume"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Difficulty (0-100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.difficulty}
                    onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value ? parseInt(e.target.value) : '' }))}
                    placeholder="SEO difficulty score"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Current Rank
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.currentRank}
                    onChange={(e) => setFormData(prev => ({ ...prev, currentRank: e.target.value ? parseInt(e.target.value) : '' }))}
                    placeholder="Current position"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Previous Rank
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.previousRank}
                    onChange={(e) => setFormData(prev => ({ ...prev, previousRank: e.target.value ? parseInt(e.target.value) : '' }))}
                    placeholder="Previous position"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Best Rank
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={formData.bestRank}
                    onChange={(e) => setFormData(prev => ({ ...prev, bestRank: e.target.value ? parseInt(e.target.value) : '' }))}
                    placeholder="Best position"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project ID
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={formData.projectId}
                  onChange={(e) => setFormData(prev => ({ ...prev, projectId: e.target.value }))}
                  placeholder="Associated project ID"
                />
              </div>

              <div className="flex justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingKeyword ? 'Update' : 'Add'} Keyword
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}