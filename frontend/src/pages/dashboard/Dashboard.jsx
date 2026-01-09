import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../context/authStore';
import { analyticsAPI } from '../../services/api';
import { 
  MessageCircle, Users, Bot, TrendingUp, 
  Plus, ArrowUpRight, Instagram, AlertCircle
} from 'lucide-react';
import clsx from 'clsx';

export default function Dashboard() {
  const { user } = useAuthStore();
  
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => analyticsAPI.getDashboard({ period: '30d' }).then(r => r.data.data)
  });

  const hasInstagram = user?.instagramAccounts?.length > 0;

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}! 👋
          </h1>
          <p className="text-dark-400">Here's how your automations are performing</p>
        </div>
        
        <Link to="/automations/new" className="btn-primary">
          <Plus className="w-5 h-5" />
          New Automation
        </Link>
      </div>

      {/* Connect Instagram CTA */}
      {!hasInstagram && (
        <div className="card border-instagram-pink/30 bg-gradient-to-r from-instagram-purple/10 to-instagram-pink/10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-xl instagram-gradient flex items-center justify-center flex-shrink-0">
              <Instagram className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-1">
                Connect Your Instagram
              </h3>
              <p className="text-dark-400 text-sm">
                Link your Instagram Business or Creator account to start automating DMs
              </p>
            </div>
            <Link to="/settings" className="btn-instagram">
              Connect Now
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'DMs Sent',
            value: data?.overview?.totalDms || 0,
            icon: MessageCircle,
            color: 'text-blue-400',
            bgColor: 'bg-blue-500/10'
          },
          {
            label: 'New Contacts',
            value: data?.overview?.totalContacts || 0,
            icon: Users,
            color: 'text-green-400',
            bgColor: 'bg-green-500/10'
          },
          {
            label: 'Active Automations',
            value: data?.overview?.activeAutomations || 0,
            icon: Bot,
            color: 'text-purple-400',
            bgColor: 'bg-purple-500/10'
          },
          {
            label: 'Success Rate',
            value: `${data?.overview?.successRate || 0}%`,
            icon: TrendingUp,
            color: 'text-yellow-400',
            bgColor: 'bg-yellow-500/10'
          }
        ].map((stat, i) => (
          <div key={i} className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className={clsx('w-10 h-10 rounded-lg flex items-center justify-center', stat.bgColor)}>
                <stat.icon className={clsx('w-5 h-5', stat.color)} />
              </div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {isLoading ? '...' : stat.value}
            </div>
            <div className="text-sm text-dark-400">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Usage & Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Usage Card */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Monthly Usage</h3>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dark-400">DMs Sent</span>
                <span className="text-white">
                  {user?.dmsSentThisMonth || 0} / {user?.plan === 'FREE' ? '1,000' : '∞'}
                </span>
              </div>
              <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary-500 rounded-full transition-all"
                  style={{ 
                    width: user?.plan === 'FREE' 
                      ? `${Math.min((user?.dmsSentThisMonth || 0) / 1000 * 100, 100)}%` 
                      : '0%' 
                  }}
                />
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dark-400">Contacts</span>
                <span className="text-white">
                  {user?.contactsCount || 0} / {user?.plan === 'FREE' ? '1,000' : '∞'}
                </span>
              </div>
              <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 rounded-full transition-all"
                  style={{ 
                    width: user?.plan === 'FREE' 
                      ? `${Math.min((user?.contactsCount || 0) / 1000 * 100, 100)}%` 
                      : '0%' 
                  }}
                />
              </div>
            </div>
          </div>

          {user?.plan === 'FREE' && (
            <div className="mt-4 p-3 rounded-lg bg-primary-500/10 border border-primary-500/20">
              <p className="text-sm text-primary-300">
                Upgrade to Pro for unlimited DMs and contacts
              </p>
            </div>
          )}
        </div>

        {/* Recent DMs */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Recent DMs</h3>
          
          {!data?.recentDms?.length ? (
            <div className="text-center py-8">
              <MessageCircle className="w-12 h-12 text-dark-600 mx-auto mb-3" />
              <p className="text-dark-400">No DMs sent yet</p>
              <p className="text-sm text-dark-500">Create an automation to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.recentDms.slice(0, 5).map((dm) => (
                <div key={dm.id} className="flex items-center gap-3 p-3 rounded-lg bg-dark-800/50">
                  <div className={clsx(
                    'w-2 h-2 rounded-full',
                    dm.status === 'SENT' || dm.status === 'DELIVERED' ? 'bg-green-400' :
                    dm.status === 'FAILED' ? 'bg-red-400' : 'bg-yellow-400'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">
                      @{dm.contact?.username || 'unknown'}
                    </p>
                    <p className="text-xs text-dark-500">
                      Keyword: {dm.triggerKeyword}
                    </p>
                  </div>
                  <span className={clsx(
                    'badge',
                    dm.status === 'SENT' || dm.status === 'DELIVERED' ? 'badge-success' :
                    dm.status === 'FAILED' ? 'badge-error' : 'badge-warning'
                  )}>
                    {dm.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Link to="/automations/new" className="card-hover flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center">
            <Plus className="w-6 h-6 text-primary-400" />
          </div>
          <div>
            <h3 className="font-medium text-white">Create Automation</h3>
            <p className="text-sm text-dark-400">Set up a new keyword trigger</p>
          </div>
        </Link>
        
        <Link to="/contacts" className="card-hover flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
            <Users className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <h3 className="font-medium text-white">View Contacts</h3>
            <p className="text-sm text-dark-400">See your captured leads</p>
          </div>
        </Link>
        
        <Link to="/analytics" className="card-hover flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-yellow-500/10 flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-yellow-400" />
          </div>
          <div>
            <h3 className="font-medium text-white">View Analytics</h3>
            <p className="text-sm text-dark-400">Track your performance</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
