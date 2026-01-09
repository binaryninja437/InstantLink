import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../context/authStore';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function InstagramCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser, isAuthenticated } = useAuthStore();

  const success = searchParams.get('success');
  const account = searchParams.get('account');
  const error = searchParams.get('error');

  useEffect(() => {
    const handleCallback = async () => {
      if (success === 'true' && account) {
        toast.success(`Connected @${account}!`);
        await refreshUser();
        setTimeout(() => navigate('/settings'), 1500);
      } else if (error) {
        toast.error(error);
        setTimeout(() => navigate('/settings'), 1500);
      } else {
        // No params, redirect to settings
        navigate('/settings');
      }
    };

    handleCallback();
  }, [success, account, error, navigate, refreshUser]);

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
      <div className="text-center">
        {success === 'true' ? (
          <>
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">
              Instagram Connected!
            </h1>
            <p className="text-dark-400">
              @{account} is now linked to your account
            </p>
          </>
        ) : error ? (
          <>
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">
              Connection Failed
            </h1>
            <p className="text-dark-400 max-w-md">
              {error}
            </p>
          </>
        ) : (
          <>
            <Loader2 className="w-16 h-16 text-primary-400 mx-auto mb-4 animate-spin" />
            <h1 className="text-2xl font-bold text-white mb-2">
              Connecting Instagram...
            </h1>
            <p className="text-dark-400">
              Please wait while we finish setting up
            </p>
          </>
        )}
      </div>
    </div>
  );
}
