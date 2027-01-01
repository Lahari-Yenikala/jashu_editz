import { useState } from 'react';
import { X, Loader2, FolderPlus } from 'lucide-react';
import { ASPECT_RATIOS, PROJECT_CATEGORIES, type AspectRatio, type ProjectDTO } from '@shared/types/index';
import { apiRequest } from '@/services/api';
import { useToastStore } from '@/stores/toastStore';

interface CreateProjectModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (project: ProjectDTO) => void;
}

export function CreateProjectModal({ open, onClose, onCreated }: CreateProjectModalProps) {
  const { addToast } = useToastStore();
  const [projectName, setProjectName] = useState('');
  const [category, setCategory] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await apiRequest<{ project: ProjectDTO }>('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          projectName: projectName.trim(),
          category: category || null,
          aspectRatio,
        }),
      });
      addToast({
        title: 'Project Created',
        message: `"${data.project.projectName}" is ready.`,
        type: 'success',
      });
      setProjectName('');
      setCategory('');
      setAspectRatio('9:16');
      onCreated(data.project);
    } catch (err: any) {
      setError(err.message || 'Failed to create project');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#11111a] p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-lg font-bold text-white">Create New Project</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Project Name</label>
            <input
              type="text"
              required
              maxLength={200}
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. Summer Travel Reel"
              className="w-full rounded-xl border border-zinc-700 bg-[#0a0a10] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Category (Optional)
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-[#0a0a10] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="">No category</option>
              {PROJECT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Aspect Ratio</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio.value}
                  type="button"
                  onClick={() => setAspectRatio(ratio.value)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                    aspectRatio === ratio.value
                      ? 'border-violet-500 bg-violet-600/20 text-white font-semibold'
                      : 'border-zinc-800 bg-[#0a0a10] text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="font-bold">{ratio.value}</div>
                  <div className="text-[10px] opacity-75 truncate">{ratio.label.split(' ')[1] || ratio.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FolderPlus className="w-4 h-4" />
              )}
              Create & Open
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
