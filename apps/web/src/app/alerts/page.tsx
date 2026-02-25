'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Filter, MoreHorizontal, Edit, Trash2, AlertTriangle, CheckCircle, XCircle, Calendar, User, Hash } from 'lucide-react';
import { toast } from 'sonner';

interface Alert {
  id: string;
  type: 'PRICE' | 'VOLUME' | 'SENTIMENT' | 'MENTION';
  condition: string;
  threshold?: number;
  isActive: boolean;
  lastTriggered?: Date;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  keyword?: {
    id: string;
    name: string;
  };
}

const AlertSkeleton = () => (
  <div className="bg-white border border-gray-200 rounded-lg p-6 animate-pulse">
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
        <div>
          <div className="w-24 h-4 bg-gray-200 rounded mb-2"></div>
          <div className="w-32 h-3 bg-gray-200 rounded"></div>
        </div>
      </div>
      <div className="w-8 h-8 bg-gray-200 rounded"></div>
    </div>
    <div className="space-y-3">
      <div className="w-full h-4 bg-gray-200 rounded"></div>
      <div className="flex justify-between">
        <div className="w-20 h-4 bg-gray-200 rounded"></div>
        <div className="w-24 h-4 bg-gray-200 rounded"></div>
      </div>
    </div>
  </div>
);

const EmptyState = ({ onCreateClick }: { onCreateClick: () => void }) => (
  <div className="text-center py-12">
    <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
      <AlertTriangle className="w-8 h-8 text-gray-400" />
    </div>
    <h3 className="text-lg font-semibold text-gray-900 mb-2">No alerts yet</h3>
    <p className="text-gray-500 mb-6 max-w-sm mx-auto">
      Get started by creating your first alert to monitor keywords and market conditions.
    </p>
    <button
      onClick={onCreateClick}
      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
    >
      <Plus className="w-4 h-4 mr-2" />
      Create Alert
    </button>
  </div>
);

const CreateEditModal = ({ 
  alert, 
  isOpen, 
  onClose, 
  onSave 
}: { 
  alert?: Alert; 
  isOpen: boolean; 
  onClose: () => void; 
  onSave: (alert: Partial<Alert>) => void; 
}) => {
  const [formData, setFormData] = useState({
    type: alert?.type || 'PRICE' as const,
    condition: alert?.condition || '',
    threshold: alert?.threshold || 0,
    isActive: alert?.isActive ?? true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.condition.trim()) {
      toast.error('Condition is required');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        ...formData,
        id: alert?.id,
      });
      onClose();
    } catch (error) {
      toast.error('Failed to save alert');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">
            {alert ? 'Edit Alert' : 'Create Alert'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="PRICE">Price</option>
              <option value="VOLUME">Volume</option>
              <option value="SENTIMENT">Sentiment</option>
              <option value="MENTION">Mention</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Condition
            </label>
            <input
              type="text"
              value={formData.condition}
              onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
              placeholder="Enter alert condition..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Threshold
            </label>
            <input
              type="number"
              value={formData.threshold}
              onChange={(e) => setFormData({ ...formData, threshold: parseFloat(e.target.value) || 0 })}
              placeholder="Enter threshold value..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.01"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
              Active
            </label>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Alert'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DeleteConfirmModal = ({ 
  alert, 
  isOpen, 
  onClose, 
  onConfirm 
}: { 
  alert?: Alert; 
  isOpen: boolean; 
  onClose: () => void; 
  onConfirm: () => void; 
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
      onClose();
    } catch (error) {
      toast.error('Failed to delete alert');
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen || !alert) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-3">
              <Trash2 className="w-5 h-5 text-red-600" />
            </div>
            <h2 className="text-lg font-semibold">Delete Alert</h2>
          </div>
          
          <p className="text-gray-600 mb-6">
            Are you sure you want to delete the alert "{alert.condition}"? This action cannot be undone.
          </p>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={isDeleting}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {isDeleting ? 'Deleting...' : 'Delete Alert'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAlert, setEditingAlert] = useState<Alert | undefined>();
  const [deletingAlert, setDeletingAlert] = useState<Alert | undefined>();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  // Mock data
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const mockAlerts: Alert[] = [
          {
            id: '1',
            type: 'PRICE',
            condition: 'Bitcoin price drops below $40,000',
            threshold: 40000,
            isActive: true,
            lastTriggered: new Date('2024-01-15T10:30:00Z'),
            user: { id: '1', name: 'John Doe', email: 'john@example.com' },
            keyword: { id: '1', name: 'Bitcoin' }
          },
          {
            id: '2',
            type: 'VOLUME',
            condition: 'Ethereum trading volume exceeds 1M',
            threshold: 1000000,
            isActive: false,
            lastTriggered: new Date('2024-01-10T14:20:00Z'),
            user: { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
            keyword: { id: '2', name: 'Ethereum' }
          },
          {
            id: '3',
            type: 'SENTIMENT',
            condition: 'Negative sentiment about Tesla increases',
            isActive: true,
            user: { id: '1', name: 'John Doe', email: 'john@example.com' },
            keyword: { id: '3', name: 'Tesla' }
          },
          {
            id: '4',
            type: 'MENTION',
            condition: 'Apple mentioned more than 100 times per hour',
            threshold: 100,
            isActive: true,
            lastTriggered: new Date('2024-01-12T09:15:00Z'),
            user: { id: '3', name: 'Bob Johnson', email: 'bob@example.com' },
            keyword: { id: '4', name: 'Apple' }
          }
        ];
        
        setAlerts(mockAlerts);
      } catch (err) {
        setError('Failed to load alerts');
        toast.error('Failed to load alerts');
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = alert.condition.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         alert.keyword?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         alert.user?.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = !typeFilter || alert.type === typeFilter;
    const matchesStatus = !statusFilter || 
                         (statusFilter === 'active' && alert.isActive) ||
                         (statusFilter === 'inactive' && !alert.isActive);
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleSaveAlert = async (alertData: Partial<Alert>) => {
    if (alertData.id) {
      // Update existing alert
      setAlerts(prev => prev.map(alert => 
        alert.id === alertData.id 
          ? { ...alert, ...alertData } as Alert
          : alert
      ));
      toast.success('Alert updated successfully');
    } else {
      // Create new alert
      const newAlert: Alert = {
        id: Date.now().toString(),
        type: alertData.type!,
        condition: alertData.condition!,
        threshold: alertData.threshold,
        isActive: alertData.isActive!,
        user: { id: '1', name: 'John Doe', email: 'john@example.com' },
        keyword: { id: '1', name: 'Default' }
      };
      setAlerts(prev => [newAlert, ...prev]);
      toast.success('Alert created successfully');
    }
    setEditingAlert(undefined);
  };

  const handleDeleteAlert = async () => {
    if (deletingAlert) {
      setAlerts(prev => prev.filter(alert => alert.id !== deletingAlert.id));
      toast.success('Alert deleted successfully');
      setDeletingAlert(undefined);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'PRICE': return '💰';
      case 'VOLUME': return '📊';
      case 'SENTIMENT': return '😊';
      case 'MENTION': return '💬';
      default: return '🔔';
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'PRICE': return 'bg-green-100 text-green-800';
      case 'VOLUME': return 'bg-blue-100 text-blue-800';
      case 'SENTIMENT': return 'bg-purple-100 text-purple-800';
      case 'MENTION': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Alerts</h1>
              <p className="text-gray-600 mt-1">Monitor keywords and market conditions</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Alert
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search alerts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Types</option>
                <option value="PRICE">Price</option>
                <option value="VOLUME">Volume</option>
                <option value="SENTIMENT">Sentiment</option>
                <option value="MENTION">Mention</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <XCircle className="w-5 h-5 text-red-500 mr-2" />
              <span className="text-red-700">{error}</span>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="space-y-4">
          {loading ? (
            // Loading skeletons
            Array.from({ length: 3 }).map((_, index) => (
              <AlertSkeleton key={index} />
            ))
          ) : filteredAlerts.length === 0 ? (
            // Empty state
            <div className="bg-white rounded-lg border border-gray-200">
              <EmptyState onCreateClick={() => setShowCreateModal(true)} />
            </div>
          ) : (
            // Alert cards
            filteredAlerts.map((alert) => (
              <div key={alert.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="text-2xl">{getTypeIcon(alert.type)}</div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeBadgeColor(alert.type)}`}>
                            {alert.type}
                          </span>
                          <div className="flex items-center space-x-1">
                            {alert.isActive ? (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            ) : (
                              <XCircle className="w-4 h-4 text-gray-400" />
                            )}
                            <span className={`text-sm ${alert.isActive ? 'text-green-600' : 'text-gray-500'}`}>
                              {alert.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </div>
                        <h3 className="font-semibold text-gray-900 mt-1">{alert.condition}</h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
                      {alert.threshold && (
                        <div className="flex items-center">
                          <Hash className="w-4 h-4 mr-1" />
                          <span>Threshold: {alert.threshold.toLocaleString()}</span>
                        </div>
                      )}
                      {alert.keyword && (
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                          <span>Keyword: {alert.keyword.name}</span>
                        </div>
                      )}
                      {alert.user && (
                        <div className="flex items-center">
                          <User className="w-4 h-4 mr-1" />
                          <span>User: {alert.user.name}</span>
                        </div>
                      )}
                      {alert.lastTriggered && (
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span>Last: {alert.lastTriggered.toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="relative ml-4">
                    <button
                      onClick={() => setActiveDropdown(activeDropdown === alert.id ? null : alert.id)}
                      className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>

                    {activeDropdown === alert.id && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                        <button
                          onClick={() => {
                            setEditingAlert(alert);
                            setActiveDropdown(null);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit Alert
                        </button>
                        <button
                          onClick={() => {
                            setDeletingAlert(alert);
                            setActiveDropdown(null);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Alert
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary Stats */}
        {!loading && filteredAlerts.length > 0 && (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-gray-900">{filteredAlerts.length}</div>
              <div className="text-sm text-gray-600">Total Alerts</div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-600">
                {filteredAlerts.filter(a => a.isActive).length}
              </div>
              <div className="text-sm text-gray-600">Active Alerts</div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="text-2xl font-bold text-orange-600">
                {filteredAlerts.filter(a => a.lastTriggered).length}
              </div>
              <div className="text-sm text-gray-600">Recently Triggered</div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateEditModal
        alert={editingAlert}
        isOpen={showCreateModal || !!editingAlert}
        onClose={() => {
          setShowCreateModal(false);
          setEditingAlert(undefined);
        }}
        onSave={handleSaveAlert}
      />

      <DeleteConfirmModal
        alert={deletingAlert}
        isOpen={!!deletingAlert}
        onClose={() => setDeletingAlert(undefined)}
        onConfirm={handleDeleteAlert}
      />
    </div>
  );
}