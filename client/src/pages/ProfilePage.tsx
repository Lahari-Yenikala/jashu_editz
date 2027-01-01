import { useState } from 'react';
import { Loader2, Save, User } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { apiRequest } from '@/services/api';
import type { UserDTO } from '@shared/types/index';

export function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const { addToast } = useToastStore();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest<{ user: UserDTO }>('/api/user/profile', {
        method: 'PATCH',
        body: JSON.stringify({ fullName }),
      });
      setUser(res.user);
      addToast({ title: 'Profile updated', type: 'success' });
    } catch (err: any) {
      addToast({ title: 'Update failed', message: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 space-y-6">
      <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
        <User className="w-6 h-6 text-violet-400" /> User Profile
      </h1>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-zinc-800 bg-[#11111a] p-6 space-y-4"
      >
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">Full Name</label>
          <input
            type="text"
            required
            minLength={2}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-zinc-700 bg-[#0a0a10] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">Email Address</label>
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="w-full rounded-xl border border-zinc-800 bg-[#08080c] px-3.5 py-2.5 text-sm text-zinc-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">Account Role</label>
          <span className="inline-block rounded-lg bg-violet-600/20 border border-violet-500/30 px-3 py-1 text-xs font-semibold uppercase text-violet-300">
            {user?.role}
          </span>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Profile
        </button>
      </form>
    </div>
  );
}
