import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../context/authStore';
import { authAPI, userAPI } from '../../services/api';
import { Instagram, Loader2, Trash2, Link, User, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';

export default function Settings() {
  const { user, refreshUser, logout } = useAuthStore();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  // Connect Instagram
  const handleConnectInstagram = async () => {
    setLoading(true);
    try {
      const response = await authAPI.getInstagramAuthUrl();
      window.location.href = response.data.data.authUrl;
    } catch (error) {
      toast.error(error.message);
      setLoading(false);
    }
  };

  // Disconnect Instagram
  const disconnectMutation = useMutation({
    mutationFn: (accountId) => authAPI.disconnectInstagram(accountId),
    onSuccess: () => {
      refreshUser();
      toast.success('Instagram disconnected');
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-dark-400">Manage your account and connections</p>
      </div>

      {/* Instagram Accounts */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl instagram-gradient flex items-center justify-center">
            <Instagram className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Instagram Accounts</h2>
            <p className="text-sm text-dark-400">Connect your Instagram Business or Creator account</p>
          </div>
        </div>

        {user?.instagramAccounts?.length > 0 ? (
          <div className="space-y-3 mb-4">
            {user.instagramAccounts.map((account) => (
              <div 
                key={account.id}
                className="flex items-center justify-between p-4 rounded-xl bg-dark-800/50 border border-dark-700"
              >
                <div className="flex items-center gap-3">
                  {account.profilePictureUrl ? (
                    <img 
                      src={account.profilePictureUrl} 
                      alt="" 
                      className="w-12 h-12 rounded-full"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-dark-700 flex items-center justify-center">
                      <Instagram className="w-6 h-6 text-dark-500" />
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-white">@{account.username}</p>
                    <p className="text-sm text-dark-400">
                      {account.followersCount?.toLocaleString() || 0} followers
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={clsx(
                    'badge',
                    account.isActive ? 'badge-success' : 'badge-warning'
                  )}>
                    {account.isActive ? 'Connected' : 'Inactive'}
                  </span>
                  <button
                    onClick={() => {
                      if (confirm('Disconnect this Instagram account?')) {
                        disconnectMutation.mutate(account.id);
                      }
                    }}
                    className="p-2 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-dark-800/50 border border-dashed border-dark-600 text-center mb-4">
            <Instagram className="w-12 h-12 text-dark-600 mx-auto mb-3" />
            <p className="text-dark-400 mb-1">No Instagram account connected</p>
            <p className="text-sm text-dark-500">Connect your account to start automating</p>
          </div>
        )}

        <button
          onClick={handleConnectInstagram}
          disabled={loading}
          className="btn-instagram w-full"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <Instagram className="w-5 h-5" />
              {user?.instagramAccounts?.length > 0 ? 'Connect Another Account' : 'Connect Instagram'}
            </>
          )}
        </button>

        <p className="mt-3 text-xs text-dark-500 text-center">
          Requires Instagram Business or Creator account connected to a Facebook Page
        </p>
      </div>

      {/* Account Info */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-dark-800 flex items-center justify-center">
            <User className="w-5 h-5 text-dark-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Account</h2>
            <p className="text-sm text-dark-400">Your account details</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-dark-800">
            <span className="text-dark-400">Email</span>
            <span className="text-white">{user?.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-dark-800">
            <span className="text-dark-400">Plan</span>
            <span className={clsx(
              'badge',
              user?.plan === 'PRO' ? 'badge-primary' : 'badge-info'
            )}>
              {user?.plan || 'FREE'}
            </span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-dark-400">Member since</span>
            <span className="text-white">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
            </span>
          </div>
        </div>
      </div>

      {/* Plan */}
      {user?.plan === 'FREE' && (
        <div className="card border-primary-500/30 bg-gradient-to-r from-primary-500/5 to-primary-600/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Upgrade to Pro</h2>
              <p className="text-sm text-dark-400">Unlock unlimited DMs and more</p>
            </div>
          </div>

          <ul className="space-y-2 mb-4">
            {[
              'Unlimited DMs per month',
              'Unlimited contacts',
              'No InstantLink branding',
              'Priority support'
            ].map((feature, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-dark-300">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />
                {feature}
              </li>
            ))}
          </ul>

          <button className="btn-primary w-full">
            Upgrade to Pro — ₹499/mo
          </button>
        </div>
      )}

      {/* Danger Zone */}
      <div className="card border-red-500/20">
        <h2 className="text-lg font-semibold text-white mb-4">Danger Zone</h2>
        <button
          onClick={async () => {
            if (confirm('Are you sure you want to log out?')) {
              await logout();
              window.location.href = '/login';
            }
          }}
          className="btn-danger w-full"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}
