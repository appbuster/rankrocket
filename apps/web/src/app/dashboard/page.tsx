import { useState, useEffect } from 'react';
import { 
  ChartBarIcon, 
  TrendingUpIcon, 
  TrendingDownIcon,
  EyeIcon,
  BellIcon,
  UsersIcon,
  FolderIcon,
  TagIcon,
  ClockIcon,
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  MagnifyingGlassIcon,
  DocumentChartBarIcon,
  PlusIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';

interface StatCard {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: React.ComponentType<any>;
}

interface ActivityItem {
  id: string;
  type: 'rank_change' | 'alert' | 'competitor' | 'report';
  message: string;
  timestamp: string;
  status: 'positive' | 'negative' | 'neutral';
}

export default function Dashboard() {
  const [stats, setStats] = useState<StatCard[]>([
    {
      title: 'Active Projects',
      value: '12',
      change: '+2 this month',
      trend: 'up',
      icon: FolderIcon
    },
    {
      title: 'Tracked Keywords',
      value: '1,247',
      change: '+89 this week',
      trend: 'up',
      icon: TagIcon
    },
    {
      title: 'Competitors Monitored',
      value: '34',
      change: '+5 this month',
      trend: 'up',
      icon: EyeIcon
    },
    {
      title: 'Active Alerts',
      value: '18',
      change: '3 triggered today',
      trend: 'neutral',
      icon: BellIcon
    },
    {
      title: 'Team Members',
      value: '8',
      change: '+1 this month',
      trend: 'up',
      icon: UsersIcon
    },
    {
      title: 'Reports Generated',
      value: '156',
      change: '+12 this week',
      trend: 'up',
      icon: DocumentChartBarIcon
    }
  ]);

  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([
    {
      id: '1',
      type: 'rank_change',
      message: 'Keyword "best seo tools" moved up 5 positions to #3',
      timestamp: '2 minutes ago',
      status: 'positive'
    },
    {
      id: '2',
      type: 'alert',
      message: 'Rank alert triggered for "digital marketing agency"',
      timestamp: '15 minutes ago',
      status: 'negative'
    },
    {
      id: '3',
      type: 'competitor',
      message: 'Competitor "example.com" gained 3 new top 10 rankings',
      timestamp: '1 hour ago',
      status: 'neutral'
    },
    {
      id: '4',
      type: 'rank_change',
      message: 'Local keyword "plumber near me" now ranking #1 in Chicago',
      timestamp: '2 hours ago',
      status: 'positive'
    },
    {
      id: '5',
      type: 'report',
      message: 'Weekly SEO report generated for Project Alpha',
      timestamp: '3 hours ago',
      status: 'neutral'
    }
  ]);

  const getTrendIcon = (trend: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return <ArrowUpIcon className="w-4 h-4 text-green-500" />;
      case 'down':
        return <ArrowDownIcon className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'rank_change':
        return <TrendingUpIcon className="w-5 h-5" />;
      case 'alert':
        return <BellIcon className="w-5 h-5" />;
      case 'competitor':
        return <EyeIcon className="w-5 h-5" />;
      case 'report':
        return <DocumentChartBarIcon className="w-5 h-5" />;
      default:
        return <ClockIcon className="w-5 h-5" />;
    }
  };

  const getActivityColor = (status: string) => {
    switch (status) {
      case 'positive':
        return 'text-green-600 bg-green-100';
      case 'negative':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-blue-600 bg-blue-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                🚀 RankRocket
              </h1>
              <p className="text-gray-600 mt-1">SEO Rank Tracking & Analytics Dashboard</p>
            </div>
            <div className="flex space-x-3">
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700 transition-colors">
                <PlusIcon className="w-5 h-5" />
                <span>New Project</span>
              </button>
              <button className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-green-700 transition-colors">
                <MagnifyingGlassIcon className="w-5 h-5" />
                <span>Add Keywords</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm p-6 border hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <stat.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">{stat.title}</h3>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
                {getTrendIcon(stat.trend)}
              </div>
              <div className="mt-3 flex items-center text-sm text-gray-600">
                <span>{stat.change}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Charts */}
          <div className="lg:col-span-2 space-y-6">
            {/* Rank Overview Chart */}
            <div className="bg-white rounded-xl shadow-sm p-6 border">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Rank Overview</h2>
                <div className="flex space-x-2">
                  <button className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">7D</button>
                  <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md">30D</button>
                  <button className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">90D</button>
                </div>
              </div>
              <div className="h-64 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <ChartBarIcon className="w-16 h-16 text-blue-400 mx-auto mb-2" />
                  <p className="text-gray-600">Rank tracking chart visualization</p>
                </div>
              </div>
            </div>

            {/* Mobile vs Desktop Performance */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6 border">
                <div className="flex items-center space-x-3 mb-4">
                  <ComputerDesktopIcon className="w-6 h-6 text-gray-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Desktop Rankings</h3>
                </div>
                <div className="h-32 bg-gradient-to-br from-purple-50 to-pink-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">78%</div>
                    <div className="text-sm text-gray-600">Top 10 Keywords</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-sm p-6 border">
                <div className="flex items-center space-x-3 mb-4">
                  <DevicePhoneMobileIcon className="w-6 h-6 text-gray-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Mobile Rankings</h3>
                </div>
                <div className="h-32 bg-gradient-to-br from-green-50 to-emerald-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">82%</div>
                    <div className="text-sm text-gray-600">Top 10 Keywords</div>
                  </div>
                </div>
              </div>
            </div>

            {/* SERP Features */}
            <div className="bg-white rounded-xl shadow-sm p-6 border">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">SERP Features Performance</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-xl font-bold text-blue-600">24</div>
                  <div className="text-sm text-gray-600">Featured Snippets</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-xl font-bold text-green-600">12</div>
                  <div className="text-sm text-gray-600">Local Pack</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-xl font-bold text-purple-600">8</div>
                  <div className="text-sm text-gray-600">Image Pack</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-xl font-bold text-orange-600">6</div>
                  <div className="text-sm text-gray-600">Videos</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Activity Feed & Quick Actions */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm p-6 border">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full flex items-center space-x-3 p-3 text-left rounded-lg hover:bg-gray-50 transition-colors">
                  <MagnifyingGlassIcon className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700">Keyword Research</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 text-left rounded-lg hover:bg-gray-50 transition-colors">
                  <EyeIcon className="w-5 h-5 text-green-600" />
                  <span className="text-gray-700">Add Competitor</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 text-left rounded-lg hover:bg-gray-50 transition-colors">
                  <DocumentChartBarIcon className="w-5 h-5 text-purple-600" />
                  <span className="text-gray-700">Generate Report</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 text-left rounded-lg hover:bg-gray-50 transition-colors">
                  <BellIcon className="w-5 h-5 text-orange-600" />
                  <span className="text-gray-700">Setup Alert</span>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm p-6 border">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50">
                    <div className={`p-2 rounded-lg ${getActivityColor(activity.status)}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{activity.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-4 text-center text-sm text-blue-600 hover:text-blue-800 font-medium">
                View All Activity
              </button>
            </div>

            {/* Top Performing Keywords */}
            <div className="bg-white rounded-xl shadow-sm p-6 border">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Keywords</h3>
              <div className="space-y-3">
                {[
                  { keyword: 'best seo tools', position: 3, change: '+2' },
                  { keyword: 'digital marketing', position: 7, change: '-1' },
                  { keyword: 'rank tracking', position: 12, change: '+5' },
                  { keyword: 'serp analysis', position: 15, change: '+3' },
                  { keyword: 'competitor research', position: 8, change: '0' }
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                    <div>
                      <div className="font-medium text-gray-900 text-sm">{item.keyword}</div>
                      <div className="text-xs text-gray-500">Position {item.position}</div>
                    </div>
                    <div className={`text-xs px-2 py-1 rounded-full ${
                      item.change.startsWith('+') ? 'bg-green-100 text-green-800' :
                      item.change.startsWith('-') ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {item.change}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}