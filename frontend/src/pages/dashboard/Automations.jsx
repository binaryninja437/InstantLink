import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { automationAPI } from '../../services/api';
import { Plus, Bot, MoreVertical, Power, Trash2, Edit, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';
import toast from 'react-hot-toast';

export default function Automations() {
  const queryClient = useQueryClient();
  const [menuOpen, setMenuOpen] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['automations'],
    queryFn: () => automationAPI.getAll().then(r => r.data.data)
  });

  const toggleMutation = useMutation({
    mutationFn: (id) => automationAPI.toggle(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['automations']);
      toast.success('Automation updated');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => automationAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['automations']);
      toast.success('Automation deleted');
    }
  });

  const automations = data?.automations || [];

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Automations</h1>
          <p className="text-dark-400">Manage your keyword triggers and DM responses</p>
        </div>
        
        <Link to="/automations/new" className="btn-primary">
          <Plus className="w-5 h-5" />
          New Automation
        </Link>
      </div>

      {/* Automations List */}
      {isLoading ? (
        <div className="grid gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="card animate-pulse">
              <div className="h-6 bg-dark-800 rounded w-1/3 mb-3" />
              <div className="h-4 bg-dark-800 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : automations.length === 0 ? (
        <div className="card text-center py-12">
          <Bot className="w-16 h-16 text-dark-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">
            No automations yet
          </h2>
          <p className="text-dark-400 mb-6 max-w-md mx-auto">
            Create your first automation to start sending DMs when people comment on your posts
          </p>
          <Link to="/automations/new" className="btn-primary">
            <Plus className="w-5 h-5" />
            Create Automation
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {automations.map((automation) => (
            <div 
              key={automation.id} 
              className="card hover:border-dark-700 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-white truncate">
                      {automation.name || 'Untitled Automation'}
                    </h3>
                    <span className={clsx(
                      'badge',
                      automation.isActive ? 'badge-success' : 'badge-warning'
                    )}>
                      {automation.isActive ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mb-3">
                    {automation.keywords.map((kw, i) => (
                      <span 
                        key={i}
                        className="px-2 py-1 bg-dark-800 rounded text-xs text-dark-300"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-dark-400">
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4" />
                      {automation.dmsSentCount} DMs sent
                    </span>
                    {automation.instagramAccount && (
                      <span>@{automation.instagramAccount.username}</span>
                    )}
                  </div>
                </div>
                
                <div className="relative">
                  <button
                    onClick={() => setMenuOpen(menuOpen === automation.id ? null : automation.id)}
                    className="p-2 rounded-lg hover:bg-dark-800 transition-colors"
                  >
                    <MoreVertical className="w-5 h-5 text-dark-400" />
                  </button>
                  
                  {menuOpen === automation.id && (
                    <>
                      <div 
                        className="fixed inset-0 z-10"
                        onClick={() => setMenuOpen(null)}
                      />
                      <div className="absolute right-0 mt-1 w-48 bg-dark-800 border border-dark-700 rounded-xl shadow-xl z-20 overflow-hidden">
                        <Link
                          to={`/automations/${automation.id}`}
                          className="flex items-center gap-2 px-4 py-3 text-sm text-dark-300 hover:bg-dark-700 hover:text-white transition-colors"
                          onClick={() => setMenuOpen(null)}
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </Link>
                        <button
                          onClick={() => {
                            toggleMutation.mutate(automation.id);
                            setMenuOpen(null);
                          }}
                          className="w-full flex items-center gap-2 px-4 py-3 text-sm text-dark-300 hover:bg-dark-700 hover:text-white transition-colors"
                        >
                          <Power className="w-4 h-4" />
                          {automation.isActive ? 'Pause' : 'Activate'}
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Delete this automation?')) {
                              deleteMutation.mutate(automation.id);
                            }
                            setMenuOpen(null);
                          }}
                          className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
