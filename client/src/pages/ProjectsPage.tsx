import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, ArrowUpDown, Loader2, FolderKanban } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useToastStore } from '@/stores/toastStore';
import { PROJECT_CATEGORIES, type ProjectDTO } from '@shared/types/index';
import { CreateProjectModal } from '@/components/dashboard/CreateProjectModal';
import { ProjectCard } from '@/components/dashboard/ProjectCard';

export function ProjectsPage() {
  const { addToast } = useToastStore();
  const navigate = useNavigate();

  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('updated_desc');

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ sort });
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'all') params.set('category', category);
      const data = await apiRequest<{ projects: ProjectDTO[] }>(
        `/api/projects?${params.toString()}`
      );
      setProjects(data.projects);
    } catch (err: any) {
      addToast({ title: 'Error', message: err.message || 'Failed to fetch projects', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, addToast]);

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
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <FolderKanban className="w-7 h-7 text-violet-400" /> All Projects
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Search, sort, duplicate, or open any saved editing project.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25"
        >
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by project name..."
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
        <div className="relative">
          <ArrowUpDown className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-[#11111a] pl-10 pr-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
          >
            <option value="updated_desc">Last Modified (Newest)</option>
            <option value="created_desc">Date Created (Newest)</option>
            <option value="name_asc">Name (A → Z)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-7 h-7 animate-spin text-violet-500" />
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#11111a] p-10 text-center text-zinc-400">
          No matching projects found.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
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
