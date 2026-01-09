import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../context/authStore';
import { automationAPI, instagramAPI } from '../../services/api';
import { ArrowLeft, Plus, X, Loader2, Sparkles, Link as LinkIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';

export default function CreateAutomation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  
  const isEditing = !!id;

  // Form state
  const [form, setForm] = useState({
    instagramAccountId: '',
    name: '',
    keywords: [''],
    dmMessage: '',
    dmLink: '',
    useFuzzyMatch: true,
    includeButton: true,
    buttonText: 'Get Link',
    publicReply: '',
    targetType: 'ALL_POSTS'
  });

  // Fetch existing automation if editing
  const { data: existingData, isLoading: loadingExisting } = useQuery({
    queryKey: ['automation', id],
    queryFn: () => automationAPI.getOne(id).then(r => r.data.data),
    enabled: isEditing
  });

  // Set form data when editing
  useEffect(() => {
    if (existingData?.automation) {
      const auto = existingData.automation;
      setForm({
        instagramAccountId: auto.instagramAccountId,
        name: auto.name || '',
        keywords: auto.keywords.length > 0 ? auto.keywords : [''],
        dmMessage: auto.dmMessage,
        dmLink: auto.dmLink || '',
        useFuzzyMatch: auto.useFuzzyMatch,
        includeButton: auto.includeButton,
        buttonText: auto.buttonText || 'Get Link',
        publicReply: auto.publicReply || '',
        targetType: auto.targetType
      });
    }
  }, [existingData]);

  // Set default Instagram account
  useEffect(() => {
    if (!form.instagramAccountId && user?.instagramAccounts?.length > 0) {
      setForm(f => ({ ...f, instagramAccountId: user.instagramAccounts[0].id }));
    }
  }, [user]);

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data) => automationAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['automations']);
      toast.success('Automation created!');
      navigate('/automations');
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data) => automationAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['automations']);
      toast.success('Automation updated!');
      navigate('/automations');
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  // Keyword management
  const addKeyword = () => {
    setForm(f => ({ ...f, keywords: [...f.keywords, ''] }));
  };

  const removeKeyword = (index) => {
    if (form.keywords.length > 1) {
      setForm(f => ({ ...f, keywords: f.keywords.filter((_, i) => i !== index) }));
    }
  };

  const updateKeyword = (index, value) => {
    setForm(f => ({
      ...f,
      keywords: f.keywords.map((kw, i) => i === index ? value : kw)
    }));
  };

  // Submit handler
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    const keywords = form.keywords.filter(k => k.trim());
    if (keywords.length === 0) {
      toast.error('Add at least one keyword');
      return;
    }
    if (!form.dmMessage.trim()) {
      toast.error('DM message is required');
      return;
    }
    if (!form.instagramAccountId) {
      toast.error('Select an Instagram account');
      return;
    }

    const data = {
      ...form,
      keywords,
      name: form.name || `Automation for ${keywords[0]}`
    };

    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  if (isEditing && loadingExisting) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto animate-in">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/automations')}
          className="p-2 rounded-lg hover:bg-dark-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-dark-400" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">
            {isEditing ? 'Edit Automation' : 'New Automation'}
          </h1>
          <p className="text-dark-400">
            {isEditing ? 'Update your automation settings' : 'Set up keyword triggers for auto-DMs'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Instagram Account */}
        {user?.instagramAccounts?.length > 0 && (
          <div className="card">
            <label className="block text-sm font-medium text-dark-300 mb-3">
              Instagram Account
            </label>
            <div className="flex flex-wrap gap-3">
              {user.instagramAccounts.map((account) => (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, instagramAccountId: account.id }))}
                  className={clsx(
                    'flex items-center gap-2 px-4 py-2 rounded-xl border transition-colors',
                    form.instagramAccountId === account.id
                      ? 'border-primary-500 bg-primary-500/10'
                      : 'border-dark-700 hover:border-dark-600'
                  )}
                >
                  {account.profilePictureUrl && (
                    <img 
                      src={account.profilePictureUrl} 
                      alt="" 
                      className="w-6 h-6 rounded-full"
                    />
                  )}
                  <span className="text-sm text-white">@{account.username}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Name */}
        <div className="card">
          <label className="block text-sm font-medium text-dark-300 mb-2">
            Automation Name (optional)
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
            className="input"
            placeholder="e.g., Summer Collection Links"
          />
        </div>

        {/* Keywords */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-dark-300">
              Trigger Keywords
            </label>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-sm text-dark-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.useFuzzyMatch}
                  onChange={(e) => setForm(f => ({ ...f, useFuzzyMatch: e.target.checked }))}
                  className="rounded bg-dark-800 border-dark-600 text-primary-500 focus:ring-primary-500"
                />
                <Sparkles className="w-4 h-4" />
                Smart matching
              </label>
            </div>
          </div>
          
          <div className="space-y-2">
            {form.keywords.map((keyword, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => updateKeyword(index, e.target.value)}
                  className="input flex-1"
                  placeholder="e.g., DRESS, LINK, INFO"
                />
                {form.keywords.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeKeyword(index)}
                    className="p-3 rounded-xl bg-dark-800 hover:bg-red-500/20 text-dark-400 hover:text-red-400 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
          
          <button
            type="button"
            onClick={addKeyword}
            className="mt-2 flex items-center gap-2 text-sm text-primary-400 hover:text-primary-300"
          >
            <Plus className="w-4 h-4" />
            Add another keyword
          </button>
          
          {form.useFuzzyMatch && (
            <p className="mt-3 text-xs text-dark-500">
              💡 Smart matching will trigger on "I want that dress!" even if keyword is just "DRESS"
            </p>
          )}
        </div>

        {/* DM Message */}
        <div className="card">
          <label className="block text-sm font-medium text-dark-300 mb-2">
            DM Message
          </label>
          <textarea
            value={form.dmMessage}
            onChange={(e) => setForm(f => ({ ...f, dmMessage: e.target.value }))}
            className="input min-h-[120px] resize-none"
            placeholder="Hey! Here's the link you asked for 😊"
            maxLength={1000}
          />
          <p className="mt-1 text-xs text-dark-500 text-right">
            {form.dmMessage.length}/1000
          </p>
        </div>

        {/* Link */}
        <div className="card">
          <label className="block text-sm font-medium text-dark-300 mb-2">
            Link to Send
          </label>
          <div className="relative">
            <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
            <input
              type="url"
              value={form.dmLink}
              onChange={(e) => setForm(f => ({ ...f, dmLink: e.target.value }))}
              className="input pl-12"
              placeholder="https://yourstore.com/product"
            />
          </div>
          
          {form.dmLink && (
            <div className="mt-3 flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-dark-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.includeButton}
                  onChange={(e) => setForm(f => ({ ...f, includeButton: e.target.checked }))}
                  className="rounded bg-dark-800 border-dark-600 text-primary-500 focus:ring-primary-500"
                />
                Show as button
              </label>
              
              {form.includeButton && (
                <input
                  type="text"
                  value={form.buttonText}
                  onChange={(e) => setForm(f => ({ ...f, buttonText: e.target.value }))}
                  className="input py-1 px-3 w-32 text-sm"
                  placeholder="Button text"
                  maxLength={30}
                />
              )}
            </div>
          )}
        </div>

        {/* Public Reply (Optional) */}
        <div className="card">
          <label className="block text-sm font-medium text-dark-300 mb-2">
            Public Reply (optional)
          </label>
          <input
            type="text"
            value={form.publicReply}
            onChange={(e) => setForm(f => ({ ...f, publicReply: e.target.value }))}
            className="input"
            placeholder="Sent you a DM! 📩"
            maxLength={300}
          />
          <p className="mt-1 text-xs text-dark-500">
            We'll reply to their comment publicly with this message
          </p>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate('/automations')}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary flex-1"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {isEditing ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              isEditing ? 'Update Automation' : 'Create Automation'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
