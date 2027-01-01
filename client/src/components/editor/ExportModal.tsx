import { useEffect, useState } from 'react';
import { X, Download, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useToastStore } from '@/stores/toastStore';
import type { ExportJobDTO } from '@shared/types/index';

interface ExportModalProps {
  open: boolean;
  projectId: string;
  onBeforeExport: () => Promise<void>;
  onClose: () => void;
}

export function ExportModal({ open, projectId, onBeforeExport, onClose }: ExportModalProps) {
  const { addToast } = useToastStore();
  const [resolution, setResolution] = useState<'720p' | '1080p'>('1080p');
  const [frameRate, setFrameRate] = useState<30 | 60>(30);
  const [job, setJob] = useState<ExportJobDTO | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!job || job.status === 'completed' || job.status === 'failed' || job.status === 'cancelled') {
      return;
    }
    const timer = setInterval(async () => {
      try {
        const res = await apiRequest<{ job: ExportJobDTO }>(`/api/export/${job.id}`);
        setJob(res.job);
        if (res.job.status === 'completed') {
          addToast({
            title: 'Export Complete',
            message: 'Your video is ready to download.',
            type: 'success',
          });
        } else if (res.job.status === 'failed') {
          addToast({
            title: 'Export Failed',
            message: res.job.errorMessage || 'Rendering failed.',
            type: 'error',
          });
        }
      } catch {
        // ignore transient poll error
      }
    }, 1500);
    return () => clearInterval(timer);
  }, [job, addToast]);

  if (!open) return null;

  const startExport = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onBeforeExport();
      const res = await apiRequest<{ job: ExportJobDTO }>('/api/export', {
        method: 'POST',
        body: JSON.stringify({
          projectId,
          resolution,
          frameRate,
          outputFormat: 'mp4',
        }),
      });
      setJob(res.job);
      addToast({ title: 'Rendering started', message: 'Your video is being rendered.', type: 'info' });
    } catch (err: any) {
      addToast({ title: 'Export error', message: err.message || 'Could not start export', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const cancelExport = async () => {
    if (!job) return;
    try {
      const res = await apiRequest<{ job: ExportJobDTO }>(`/api/export/${job.id}/cancel`, {
        method: 'POST',
      });
      setJob(res.job);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#11111a] p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">Export Video (MP4)</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
            aria-label="Close export modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!job || job.status === 'cancelled' || job.status === 'failed' ? (
          <form onSubmit={startExport} className="space-y-4">
            {job?.status === 'failed' && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{job.errorMessage || 'Export failed.'}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Resolution</label>
              <div className="grid grid-cols-2 gap-2">
                {(['720p', '1080p'] as const).map((res) => (
                  <button
                    key={res}
                    type="button"
                    onClick={() => setResolution(res)}
                    className={`rounded-xl border py-2.5 text-sm font-semibold ${
                      resolution === res
                        ? 'border-violet-500 bg-violet-600/20 text-white'
                        : 'border-zinc-800 bg-[#0a0a10] text-zinc-400'
                    }`}
                  >
                    {res} HD
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Frame Rate</label>
              <div className="grid grid-cols-2 gap-2">
                {([30, 60] as const).map((fps) => (
                  <button
                    key={fps}
                    type="button"
                    onClick={() => setFrameRate(fps)}
                    className={`rounded-xl border py-2.5 text-sm font-semibold ${
                      frameRate === fps
                        ? 'border-violet-500 bg-violet-600/20 text-white'
                        : 'border-zinc-800 bg-[#0a0a10] text-zinc-400'
                    }`}
                  >
                    {fps} FPS
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Start Server Render
            </button>
          </form>
        ) : job.status === 'processing' || job.status === 'pending' ? (
          <div className="py-6 text-center space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-violet-500 mx-auto" />
            <div>
              <p className="text-sm font-semibold text-white">Rendering your video...</p>
              <p className="text-xs text-zinc-400 mt-1">
                FFmpeg is encoding {resolution} MP4 at {frameRate} FPS.
              </p>
            </div>
            <button
              type="button"
              onClick={cancelExport}
              className="rounded-xl border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-300 hover:text-white"
            >
              Cancel Export
            </button>
          </div>
        ) : (
          <div className="py-4 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <div>
              <p className="text-base font-semibold text-white">Export Complete!</p>
              <p className="text-xs text-zinc-400 mt-1">Your MP4 video is ready to download.</p>
            </div>
            <a
              href={job.downloadUrl || `/api/export/${job.id}/download`}
              download
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              <Download className="w-4 h-4" /> Download MP4
            </a>
            <button
              type="button"
              onClick={() => setJob(null)}
              className="text-xs text-zinc-400 hover:text-white underline"
            >
              Export another version
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
