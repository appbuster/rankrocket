'use client'

import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Globe, 
  MapPin, 
  Languages, 
  Calendar,
  Users,
  Target,
  TrendingUp,
  X,
  ChevronDown
} from 'lucide-react'
import { toast } from 'react-hot-toast'

interface Project {
  id: string
  name: string
  domain: string
  searchEngine: 'google' | 'bing' | 'yahoo' | 'duckduckgo'
  location?: string
  language: string
  createdAt: string
  userId: string
  keywordCount?: number
  competitorCount?: number
}

interface ProjectFormData {
  name: string
  domain: string
  searchEngine: 'google' | 'bing' | 'yahoo' | 'duckduckgo'
  location: string
  language: string
}

const searchEngineOptions = [
  { value: 'google', label: 'Google' },
  { value: 'bing', label: 'Bing' },
  { value: 'yahoo', label: 'Yahoo' },
  { value: 'duckduckgo', label: 'DuckDuckGo' }
]

const languageOptions = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'it', label: 'Italian' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'ru', label: 'Russian' },
  { value: 'ja', label: 'Japanese' },
  { value: 'ko', label: 'Korean' },
  { value: 'zh', label: 'Chinese' }
]

const ProjectSkeleton = () => (
  <div className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
    <div className="flex items-start justify-between mb-4">
      <div>
        <div className="h-5 bg-gray-200 rounded w-48 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-32"></div>
      </div>
      <div className="h-8 w-8 bg-gray-200 rounded"></div>
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
      <div>
        <div className="h-3 bg-gray-200 rounded w-16 mb-1"></div>
        <div className="h-4 bg-gray-200 rounded w-20"></div>
      </div>
      <div>
        <div className="h-3 bg-gray-200 rounded w-16 mb-1"></div>
        <div className="h-4 bg-gray-200 rounded w-24"></div>
      </div>
      <div>
        <div className="h-3 bg-gray-200 rounded w-16 mb-1"></div>
        <div className="h-4 bg-gray-200 rounded w-20"></div>
      </div>
      <div>
        <div className="h-3 bg-gray-200 rounded w-16 mb-1"></div>
        <div className="h-4 bg-gray-200 rounded w-28"></div>
      </div>
    </div>
    <div className="flex items-center justify-between">
      <div className="flex space-x-4">
        <div className="flex items-center">
          <div className="h-4 w-4 bg-gray-200 rounded mr-1"></div>
          <div className="h-4 bg-gray-200 rounded w-8"></div>
        </div>
        <div className="flex items-center">
          <div className="h-4 w-4 bg-gray-200 rounded mr-1"></div>
          <div className="h-4 bg-gray-200 rounded w-8"></div>
        </div>
      </div>
      <div className="h-4 bg-gray-200 rounded w-20"></div>
    </div>
  </div>
)

const EmptyState = ({ onCreateNew }: { onCreateNew: () => void }) => (
  <div className="text-center py-16">
    <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
      <TrendingUp className="w-12 h-12 text-gray-400" />
    </div>
    <h3 className="text-xl font-semibold text-gray-900 mb-2">No projects yet</h3>
    <p className="text-gray-600 mb-8 max-w-md mx-auto">
      Get started by creating your first project to track keywords and monitor competitors.
    </p>
    <button
      onClick={onCreateNew}
      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
    >
      <Plus className="w-5 h-5 mr-2" />
      Create Project
    </button>
  </div>
)

const ProjectCard = ({ 
  project, 
  onEdit, 
  onDelete 
}: { 
  project: Project
  onEdit: (project: Project) => void
  onDelete: (id: string) => void 
}) => {
  const [showDropdown, setShowDropdown] = useState(false)
  
  const getSearchEngineIcon = (engine: string) => {
    switch (engine) {
      case 'google': return '🔍'
      case 'bing': return '🔎'
      case 'yahoo': return '🌐'
      case 'duckduckgo': return '🦆'
      default: return '🔍'
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{project.name}</h3>
          <div className="flex items-center text-gray-600">
            <Globe className="w-4 h-4 mr-1" />
            <span className="text-sm">{project.domain}</span>
          </div>
        </div>
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
          {showDropdown && (
            <div className="absolute right-0 top-10 w-48 bg-white rounded-lg border border-gray-200 shadow-lg z-10">
              <button
                onClick={() => {
                  onEdit(project)
                  setShowDropdown(false)
                }}
                className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Project
              </button>
              <button
                onClick={() => {
                  onDelete(project.id)
                  setShowDropdown(false)
                }}
                className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Project
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Engine</p>
          <div className="flex items-center">
            <span className="mr-2">{getSearchEngineIcon(project.searchEngine)}</span>
            <span className="text-sm font-medium capitalize">{project.searchEngine}</span>
          </div>
        </div>
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Language</p>
          <div className="flex items-center">
            <Languages className="w-4 h-4 mr-1 text-gray-400" />
            <span className="text-sm font-medium">{languageOptions.find(l => l.value === project.language)?.label || project.language}</span>
          </div>
        </div>
        {project.location && (
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Location</p>
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-1 text-gray-400" />
              <span className="text-sm font-medium">{project.location}</span>
            </div>
          </div>
        )}
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Created</p>
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-1 text-gray-400" />
            <span className="text-sm font-medium">
              {new Date(project.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex space-x-4">
          <div className="flex items-center text-sm text-gray-600">
            <Target className="w-4 h-4 mr-1" />
            <span>{project.keywordCount || 0} keywords</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Users className="w-4 h-4 mr-1" />
            <span>{project.competitorCount || 0} competitors</span>
          </div>
        </div>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Active
        </span>
      </div>
    </div>
  )
}

const ProjectModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  project, 
  isLoading 
}: {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: ProjectFormData) => void
  project?: Project | null
  isLoading: boolean
}) => {
  const [formData, setFormData] = useState<ProjectFormData>({
    name: '',
    domain: '',
    searchEngine: 'google',
    location: '',
    language: 'en'
  })

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        domain: project.domain,
        searchEngine: project.searchEngine,
        location: project.location || '',
        language: project.language
      })
    } else {
      setFormData({
        name: '',
        domain: '',
        searchEngine: 'google',
        location: '',
        language: 'en'
      })
    }
  }, [project, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {project ? 'Edit Project' : 'Create Project'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Project Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="Enter project name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Domain *
            </label>
            <input
              type="text"
              value={formData.domain}
              onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Engine *
            </label>
            <select
              value={formData.searchEngine}
              onChange={(e) => setFormData({ ...formData, searchEngine: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              required
            >
              {searchEngineOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Language *
            </label>
            <select
              value={formData.language}
              onChange={(e) => setFormData({ ...formData, language: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              required
            >
              {languageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="United States, New York, etc."
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Saving...' : project ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedEngine, setSelectedEngine] = useState<string>('')
  const [selectedLanguage, setSelectedLanguage] = useState<string>('')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    loadProjects()
  }, [])

  useEffect(() => {
    filterProjects()
  }, [projects, searchQuery, selectedEngine, selectedLanguage])

  const loadProjects = async () => {
    try {
      setIsLoading(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockProjects: Project[] = [
        {
          id: '1',
          name: 'E-commerce Store',
          domain: 'mystore.com',
          searchEngine: 'google',
          location: 'United States',
          language: 'en',
          createdAt: '2024-01-15',
          userId: 'user1',
          keywordCount: 45,
          competitorCount: 8
        },
        {
          id: '2',
          name: 'Local Restaurant',
          domain: 'restaurant.com',
          searchEngine: 'google',
          location: 'New York, NY',
          language: 'en',
          createdAt: '2024-02-01',
          userId: 'user1',
          keywordCount: 23,
          competitorCount: 5
        },
        {
          id: '3',
          name: 'Tech Blog',
          domain: 'techblog.io',
          searchEngine: 'bing',
          language: 'en',
          createdAt: '2024-01-20',
          userId: 'user1',
          keywordCount: 67,
          competitorCount: 12
        }
      ]
      
      setProjects(mockProjects)
    } catch (error) {
      toast.error('Failed to load projects')
    } finally {
      setIsLoading(false)
    }
  }

  const filterProjects = () => {
    let filtered = projects

    if (searchQuery) {
      filtered = filtered.filter(project =>
        project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.domain.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    if (selectedEngine) {
      filtered = filtered.filter(project => project.searchEngine === selectedEngine)
    }

    if (selectedLanguage) {
      filtered = filtered.filter(project => project.language === selectedLanguage)
    }

    setFilteredProjects(filtered)
  }

  const handleCreateNew = () => {
    setEditingProject(null)
    setIsModalOpen(true)
  }

  const handleEdit = (project: Project) => {
    setEditingProject(project)
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      return
    }

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500))
      
      setProjects(prev => prev.filter(p => p.id !== id))
      toast.success('Project deleted successfully')
    } catch (error) {
      toast.error('Failed to delete project')
    }
  }

  const handleSubmit = async (data: ProjectFormData) => {
    try {
      setIsSubmitting(true)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      if (editingProject) {
        const updated: Project = {
          ...editingProject,
          ...data
        }
        setProjects(prev => prev.map(p => p.id === editingProject.id ? updated : p))
        toast.success('Project updated successfully')
      } else {
        const newProject: Project = {
          id: Math.random().toString(36).substr(2, 9),
          ...data,
          createdAt: new Date().toISOString().split('T')[0],
          userId: 'user1',
          keywordCount: 0,
          competitorCount: 0
        }
        setProjects(prev => [newProject, ...prev])
        toast.success('Project created successfully')
      }
      
      setIsModalOpen(false)
      setEditingProject(null)
    } catch (error) {
      toast.error(editingProject ? 'Failed to update project' : 'Failed to create project')
    } finally {
      setIsSubmitting(false)
    }
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedEngine('')
    setSelectedLanguage('')
    setShowFilters(false)
  }

  const activeFilterCount = [searchQuery, selectedEngine, selectedLanguage].filter(Boolean).length

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Projects</h1>
              <p className="text-gray-600">
                Manage your SEO projects and track keyword performance
              </p>
            </div>
            <button
              onClick={handleCreateNew}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mt-4 sm:mt-0"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Project
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors relative"
            >
              <Filter className="w-5 h-5 mr-2" />
              Filters
              <ChevronDown className={`w-4 h-4 ml-2 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              {activeFilterCount > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {showFilters && (
            <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search Engine
                  </label>
                  <select
                    value={selectedEngine}
                    onChange={(e) => setSelectedEngine(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  >
                    <option value="">All Engines</option>
                    {searchEngineOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Language
                  </label>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  >
                    <option value="">All Languages</option>
                    {languageOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={clearFilters}
                    className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <ProjectSkeleton key={i} />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          projects.length === 0 ? (
            <EmptyState onCreateNew={handleCreateNew} />
          ) : (
            <div className="text-center py-16">
              <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <Search className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No projects found</h3>
              <p className="text-gray-600 mb-8">
                Try adjusting your search or filter criteria
              </p>
              <button
                onClick={clearFilters}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        <ProjectModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setEditingProject(null)
          }}
          onSubmit={handleSubmit}
          project={editingProject}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  )
}