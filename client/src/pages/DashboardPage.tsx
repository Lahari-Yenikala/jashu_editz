import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Sparkles, Search, FolderOpen, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { apiRequest } from '@/services/api';
import { PROJECT_CATEGORIES, type ProjectDTO } from '@shared/types/index';
import { CreateProjectModal } from '@/components/dashboard/CreateProjectModal';
import { ProjectCard } from '@/components/dashboard/ProjectCard';

export function DashboardPage() {
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();

  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'all') params.set('category', category);
      const data = await apiRequest<{ projects: ProjectDTO[] }>(
        `/api/projects?${params.toString()}`
      );
      setProjects(data.projects);
    } catch (err: any) {
      addToast({ title: 'Error', message: err.message || 'Failed to load projects', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [search, category, addToast]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleRename = async (id: string, projectName: string) => {
    const data = await apiRequest<{ project: ProjectDTO }>(`/api/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ projectName }),
    });
    setProjects((prev) => prev.map((p) => (p.id === id ? data.project : p)));
    addToast({ title: 'Project renamed', type: 'success' });
  };

  const handleDuplicate = async (id: string) => {
    const data = await apiRequest<{ project: ProjectDTO }>(`/api/projects/${id}/duplicate`, {
      method: 'POST',
    });
    setProjects((prev) => [data.project, ...prev]);
    addToast({ title: 'Project duplicated', type: 'success' });
  };

  const handleDelete = async (id: string) => {
    await apiRequest(`/api/projects/${id}`, { method: 'DELETE' });
    setProjects((prev) => prev.filter((p) => p.id !== id));
    addToast({ title: 'Project deleted', type: 'success' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Welcome back, {user?.fullName}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Create. Edit. Express. — Manage your Reels & Shorts studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/ai-assistant"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:border-violet-500/50 hover:text-white"
          >
            <Sparkles className="w-4 h-4 text-violet-400" /> AI Assistant
          </Link>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 hover:opacity-95"
          >
            <Plus className="w-4 h-4" /> Create Project
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-xl border border-zinc-800 bg-[#11111a] pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-zinc-800 bg-[#11111a] px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
        >
          <option value="all">All Categories</option>
          {PROJECT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-7 h-7 animate-spin text-violet-500" />
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#0d0d14] p-12 text-center">
          <FolderOpen className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <h2 className="font-display text-lg font-semibold text-white">No projects found</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Create your first short-form video project to start editing.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
          >
            <Plus className="w-4 h-4" /> Create Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onRename={handleRename}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <CreateProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(p) => {
          setModalOpen(false);
          navigate(`/editor/${p.id}`);
        }}
      />
    </div>
  );
}
