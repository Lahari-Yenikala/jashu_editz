import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Loader2, LogOut, Settings } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';

export function SettingsPage() {
  const { logout } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      addToast({ title: 'Mismatch', message: 'New passwords do not match.', type: 'error' });
      return;
    }
    setSaving(true);
    try {
      await apiRequest('/api/user/password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      addToast({ title: 'Password updated', type: 'success' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      addToast({ title: 'Error', message: err.message || 'Could not update password', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 space-y-6">
      <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
        <Settings className="w-6 h-6 text-violet-400" /> Account Settings
      </h1>

      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl border border-zinc-800 bg-[#11111a] p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-white">Change Password</h2>
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-xl border border-zinc-700 bg-[#0a0a10] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">New Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-xl border border-zinc-700 bg-[#0a0a10] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">
            Confirm New Password
          </label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-xl border border-zinc-700 bg-[#0a0a10] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
          Update Password
        </button>
      </form>

      <div className="rounded-2xl border border-zinc-800 bg-[#11111a] p-6 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">Sign out of your session</h3>
          <p className="text-xs text-zinc-400 mt-0.5">Clear your active authentication cookie.</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-2 text-sm font-semibold text-rose-300 hover:bg-rose-900/50"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </div>
  );
}
