import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Film, Copy, Trash2, Pencil, Check, X, ExternalLink, Clock } from 'lucide-react';
import type { ProjectDTO } from '@shared/types/index';

interface ProjectCardProps {
  project: ProjectDTO;
  onRename: (id: string, name: string) => Promise<void>;
  onDuplicate: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function ProjectCard({ project, onRename, onDuplicate, onDelete }: ProjectCardProps) {
  const navigate = useNavigate();
  const [renaming, setRenaming] = useState(false);
  const [draftName, setDraftName] = useState(project.projectName);
  const [busy, setBusy] = useState(false);

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    setBusy(true);
    try {
      await onRename(project.id, draftName.trim());
      setRenaming(false);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete project "${project.projectName}"? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await onDelete(project.id);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="group rounded-2xl border border-zinc-800/90 bg-[#11111a] overflow-hidden hover:border-violet-500/40 transition-all flex flex-col">
      <button
        type="button"
        onClick={() => navigate(`/editor/${project.id}`)}
        className="relative aspect-video w-full bg-[#09090e] flex items-center justify-center overflow-hidden text-left"
      >
        {project.thumbnailUrl ? (
          <img
            src={project.thumbnailUrl}
            alt={project.projectName}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-zinc-600">
            <Film className="w-8 h-8" />
            <span className="text-xs">No media yet</span>
          </div>
        )}
        <span className="absolute top-2.5 right-2.5 rounded-md bg-black/75 border border-zinc-700/80 px-2 py-0.5 text-[11px] font-semibold text-zinc-200">
          {project.aspectRatio}
        </span>
      </button>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          {renaming ? (
            <form onSubmit={handleRenameSubmit} className="flex items-center gap-1.5">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                autoFocus
                className="flex-1 min-w-0 rounded-lg border border-violet-500 bg-[#0a0a10] px-2.5 py-1 text-sm text-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="p-1.5 rounded-lg bg-violet-600 text-white hover:bg-violet-500"
                aria-label="Save project name"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setRenaming(false);
                  setDraftName(project.projectName);
                }}
                className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white"
                aria-label="Cancel rename"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <h3 className="font-display font-semibold text-white truncate">{project.projectName}</h3>
          )}

          <div className="mt-1.5 flex items-center justify-between text-xs text-zinc-400">
            <span className="truncate">{project.category || 'Uncategorized'}</span>
            <span className="flex items-center gap-1 shrink-0">
              <Clock className="w-3 h-3" />
              {new Date(project.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
          <button
            type="button"
            onClick={() => navigate(`/editor/${project.id}`)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600/20 px-3 py-1.5 text-xs font-semibold text-violet-300 hover:bg-violet-600 hover:text-white transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open Editor
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setRenaming(true)}
              disabled={busy}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              title="Rename project"
              aria-label="Rename project"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(project.id)}
              disabled={busy}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              title="Duplicate project"
              aria-label="Duplicate project"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-950/40"
              title="Delete project"
              aria-label="Delete project"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
