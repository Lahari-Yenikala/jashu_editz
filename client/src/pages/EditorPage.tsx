import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Save,
  Download,
  Upload,
  Type,
  Captions,
  FileText,
  Film,
  Music,
  Loader2,
  X,
  Check,
  AlertCircle,
  Sliders,
} from 'lucide-react';
import { apiRequest, uploadMediaWithProgress } from '@/services/api';
import { useEditorStore } from '@/stores/editorStore';
import { useToastStore } from '@/stores/toastStore';
import {
  ASPECT_RATIOS,
  type AspectRatio,
  type MediaAssetDTO,
  type ProjectDTO,
  type SubtitleItem,
} from '@shared/types/index';
import { VideoPreview } from '@/components/editor/VideoPreview';
import { Timeline } from '@/components/editor/Timeline';
import { PropertiesPanel } from '@/components/editor/PropertiesPanel';
import { ExportModal } from '@/components/editor/ExportModal';

function parseSrt(srtText: string): SubtitleItem[] {
  const blocks = srtText.trim().split(/\r?\n\r?\n/);
  const toSeconds = (ts: string) => {
    const [hms, ms] = ts.trim().split(',');
    const [h, m, s] = hms.split(':').map(Number);
    return (h || 0) * 3600 + (m || 0) * 60 + (s || 0) + (Number(ms) || 0) / 1000;
  };
  const items: SubtitleItem[] = [];
  for (const block of blocks) {
    const lines = block.split(/\r?\n/);
    const timeLine = lines.find((l) => l.includes('-->'));
    if (!timeLine) continue;
    const [startStr, endStr] = timeLine.split('-->');
    const text = lines
      .slice(lines.indexOf(timeLine) + 1)
      .join(' ')
      .trim();
    if (!text) continue;
    items.push({
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      startTime: Number(toSeconds(startStr).toFixed(2)),
      endTime: Number(toSeconds(endStr).toFixed(2)),
      color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.7)',
      fontSize: 28,
      position: 'bottom',
    });
  }
  return items;
}

export function EditorPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { addToast } = useToastStore();

  const {
    project,
    projectData,
    aspectRatio,
    past,
    future,
    saveStatus,
    dirty,
    currentTime,
    initProject,
    setAspectRatio,
    setSaveStatus,
    markClean,
    addVideoClip,
    addAudioClip,
    addTextOverlay,
    addSubtitle,
    addSubtitlesBulk,
    undo,
    redo,
  } = useEditorStore();

  const [loading, setLoading] = useState(true);
  const [assets, setAssets] = useState<MediaAssetDTO[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const uploadAbortRef = useRef<(() => void) | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'media' | 'inspector'>('media');

  useEffect(() => {
    if (!projectId) return;
    setLoading(true);
    Promise.all([
      apiRequest<{ project: ProjectDTO }>(`/api/projects/${projectId}`),
      apiRequest<{ assets: MediaAssetDTO[] }>(`/api/media/project/${projectId}`),
    ])
      .then(([projRes, mediaRes]) => {
        initProject(projRes.project);
        setAssets(mediaRes.assets);
      })
      .catch((err: any) => {
        addToast({ title: 'Load failed', message: err.message || 'Project not found', type: 'error' });
      })
      .finally(() => setLoading(false));
  }, [projectId, initProject, addToast]);

  const saveProject = useCallback(
    async (silent = false) => {
      if (!projectId) return;
      setSaveStatus('saving');
      try {
        await apiRequest(`/api/projects/${projectId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            aspectRatio,
            projectData,
          }),
        });
        markClean();
        if (!silent) {
          addToast({ title: 'Saved', message: 'Project saved successfully.', type: 'success' });
        }
      } catch (err: any) {
        setSaveStatus('error');
        if (!silent) {
          addToast({ title: 'Save failed', message: err.message || 'Could not save', type: 'error' });
        }
      }
    },
    [projectId, aspectRatio, projectData, setSaveStatus, markClean, addToast]
  );

  // Autosave debounce (2.5s after edits)
  useEffect(() => {
    if (!dirty || loading) return;
    const timer = setTimeout(() => {
      saveProject(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, [dirty, loading, saveProject]);

  const handleFileUpload = async (file: File) => {
    if (!projectId) return;
    setUploadProgress(0);
    const { promise, abort } = uploadMediaWithProgress(file, projectId, setUploadProgress);
    uploadAbortRef.current = abort;
    try {
      const res = await promise;
      setAssets((prev) => [res.asset, ...prev]);
      addToast({ title: 'Upload Complete', message: `${res.asset.fileName} uploaded.`, type: 'success' });

      // Automatically place on timeline if it's the first clip or user uploaded media
      const dur = Math.max(3, Number(res.asset.durationSeconds || 5));
      if (res.asset.fileType.startsWith('audio/')) {
        const end = projectData.audioClips.reduce((m, c) => Math.max(m, c.startTime + c.duration), 0);
        addAudioClip({
          id: `aud-${Date.now()}`,
          mediaAssetId: res.asset.id,
          name: res.asset.fileName,
          sourceUrl: res.asset.url,
          startTime: end,
          duration: dur,
          trimStart: 0,
          sourceDuration: dur,
          volume: 0.85,
          muted: false,
        });
      } else {
        const end = projectData.videoClips.reduce((m, c) => Math.max(m, c.startTime + c.duration), 0);
        addVideoClip({
          id: `vid-${Date.now()}`,
          mediaAssetId: res.asset.id,
          name: res.asset.fileName,
          sourceUrl: res.asset.url,
          startTime: end,
          duration: dur,
          trimStart: 0,
          trimEnd: dur,
          sourceDuration: dur,
          volume: 1,
          muted: false,
          speed: 1,
          brightness: 0,
          contrast: 0,
          saturation: 0,
          filter: 'none',
          rotation: 0,
          scale: 1,
          cropX: 0,
          cropY: 0,
          transitionIn: 'cut',
          transitionDuration: 0.5,
        });
      }
    } catch (err: any) {
      if (err.message !== 'Upload cancelled') {
        addToast({ title: 'Upload failed', message: err.message || 'Could not upload media', type: 'error' });
      }
    } finally {
      setUploadProgress(null);
      uploadAbortRef.current = null;
    }
  };

  const handleAddAssetToTimeline = (asset: MediaAssetDTO) => {
    const dur = Math.max(3, Number(asset.durationSeconds || 5));
    if (asset.fileType.startsWith('audio/')) {
      const end = projectData.audioClips.reduce((m, c) => Math.max(m, c.startTime + c.duration), 0);
      addAudioClip({
        id: `aud-${Date.now()}`,
        mediaAssetId: asset.id,
        name: asset.fileName,
        sourceUrl: asset.url,
        startTime: end,
        duration: dur,
        trimStart: 0,
        sourceDuration: dur,
        volume: 0.85,
        muted: false,
      });
    } else {
      const end = projectData.videoClips.reduce((m, c) => Math.max(m, c.startTime + c.duration), 0);
      addVideoClip({
        id: `vid-${Date.now()}`,
        mediaAssetId: asset.id,
        name: asset.fileName,
        sourceUrl: asset.url,
        startTime: end,
        duration: dur,
        trimStart: 0,
        trimEnd: dur,
        sourceDuration: dur,
        volume: 1,
        muted: false,
        speed: 1,
        brightness: 0,
        contrast: 0,
        saturation: 0,
        filter: 'none',
        rotation: 0,
        scale: 1,
        cropX: 0,
        cropY: 0,
        transitionIn: 'cut',
        transitionDuration: 0.5,
      });
    }
  };

  const handleAddText = () => {
    addTextOverlay({
      id: `txt-${Date.now()}`,
      text: 'Your Text Here',
      startTime: Number(currentTime.toFixed(2)),
      duration: 3,
      fontFamily: 'Inter',
      fontSize: 48,
      color: '#ffffff',
      backgroundColor: 'transparent',
      align: 'center',
      bold: true,
      italic: false,
      x: 50,
      y: 50,
      opacity: 1,
      animation: 'fade-in',
      shadow: true,
    });
  };

  const handleAddSubtitle = () => {
    addSubtitle({
      id: `sub-${Date.now()}`,
      text: 'Subtitle text',
      startTime: Number(currentTime.toFixed(2)),
      endTime: Number((currentTime + 3).toFixed(2)),
      color: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.7)',
      fontSize: 28,
      position: 'bottom',
    });
  };

  const handleSrtUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseSrt(text);
    if (parsed.length === 0) {
      addToast({ title: 'Invalid SRT', message: 'No subtitles found in file.', type: 'error' });
      return;
    }
    addSubtitlesBulk(parsed);
    addToast({ title: 'SRT Imported', message: `Added ${parsed.length} subtitles.`, type: 'success' });
  };

  if (loading) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-10 text-center space-y-3">
        <p className="text-zinc-300">Project not found.</p>
        <Link to="/dashboard" className="text-violet-400 underline text-sm">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-[#07070b]">
      {/* Editor Top Bar */}
      <div className="border-b border-zinc-800 bg-[#0d0d15] px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/dashboard"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
            title="Back to Dashboard"
            aria-label="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-base font-bold text-white truncate">
              {project.projectName}
            </h1>
            <div className="flex items-center gap-2 text-[11px] text-zinc-400">
              {saveStatus === 'saving' && (
                <span className="flex items-center gap-1 text-violet-300">
                  <Loader2 className="w-3 h-3 animate-spin" /> Saving...
                </span>
              )}
              {saveStatus === 'saved' && (
                <span className="flex items-center gap-1 text-emerald-400">
                  <Check className="w-3 h-3" /> Saved
                </span>
              )}
              {saveStatus === 'error' && (
                <span className="flex items-center gap-1 text-rose-400">
                  <AlertCircle className="w-3 h-3" /> Save failed
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
            className="rounded-lg border border-zinc-700 bg-[#0a0a10] px-2.5 py-1.5 text-xs text-white"
            aria-label="Aspect Ratio"
          >
            {ASPECT_RATIOS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.value}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={undo}
            disabled={past.length === 0}
            className="p-1.5 rounded-lg border border-zinc-700 text-zinc-300 hover:text-white disabled:opacity-35"
            title="Undo"
            aria-label="Undo"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={future.length === 0}
            className="p-1.5 rounded-lg border border-zinc-700 text-zinc-300 hover:text-white disabled:opacity-35"
            title="Redo"
            aria-label="Redo"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => saveProject(false)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:border-violet-500"
          >
            <Save className="w-3.5 h-3.5" /> Save
          </button>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-violet-600/25 hover:opacity-95"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* Mobile Panel Switcher */}
        <div className="lg:hidden flex border-b border-zinc-800 bg-[#0d0d15]">
          <button
            type="button"
            onClick={() => setMobileTab('media')}
            className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 ${
              mobileTab === 'media' ? 'text-violet-400 border-b-2 border-violet-500' : 'text-zinc-400'
            }`}
          >
            <Upload className="w-3.5 h-3.5" /> Media & Tools
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('inspector')}
            className={`flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 ${
              mobileTab === 'inspector'
                ? 'text-violet-400 border-b-2 border-violet-500'
                : 'text-zinc-400'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" /> Inspector
          </button>
        </div>

        {/* Left Media & Tools Panel */}
        <aside
          className={`lg:col-span-3 border-r border-zinc-800 bg-[#0c0c14] p-3.5 space-y-4 overflow-y-auto ${
            mobileTab === 'media' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Upload Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handleFileUpload(f);
            }}
            className={`rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
              dragOver ? 'border-violet-500 bg-violet-950/20' : 'border-zinc-800 bg-[#090910]'
            }`}
          >
            <Upload className="w-6 h-6 text-violet-400 mx-auto mb-2" />
            <p className="text-xs font-medium text-zinc-200">Drop MP4, MOV, WebM or Audio</p>
            <label className="mt-2 inline-block cursor-pointer rounded-lg bg-violet-600/20 border border-violet-500/40 px-3 py-1.5 text-xs font-semibold text-violet-300 hover:bg-violet-600 hover:text-white transition-colors">
              Choose File
              <input
                type="file"
                accept="video/mp4,video/quicktime,video/webm,audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileUpload(f);
                  e.target.value = '';
                }}
              />
            </label>

            {uploadProgress !== null && (
              <div className="mt-3 space-y-1.5">
                <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-violet-500 transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Uploading {uploadProgress}%</span>
                  <button
                    type="button"
                    onClick={() => uploadAbortRef.current?.()}
                    className="text-rose-400 hover:text-rose-300 inline-flex items-center gap-0.5"
                  >
                    <X className="w-3 h-3" /> Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quick Add Tools */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleAddText}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-[#11111a] py-2 text-xs font-medium text-zinc-200 hover:border-violet-500"
            >
              <Type className="w-3.5 h-3.5 text-fuchsia-400" /> Add Text
            </button>
            <button
              type="button"
              onClick={handleAddSubtitle}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-[#11111a] py-2 text-xs font-medium text-zinc-200 hover:border-violet-500"
            >
              <Captions className="w-3.5 h-3.5 text-emerald-400" /> Add Subtitle
            </button>
            <label className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-[#11111a] py-2 text-xs font-medium text-zinc-200 hover:border-violet-500 cursor-pointer">
              <FileText className="w-3.5 h-3.5 text-blue-400" /> Import .SRT Subtitles
              <input type="file" accept=".srt" className="hidden" onChange={handleSrtUpload} />
            </label>
          </div>

          {/* Media Library */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Project Media ({assets.length})
            </h3>
            {assets.length === 0 ? (
              <p className="text-xs text-zinc-500">No media uploaded yet.</p>
            ) : (
              <div className="space-y-1.5">
                {assets.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => handleAddAssetToTimeline(a)}
                    className="w-full flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-[#11111a] p-2 text-left hover:border-violet-500/60 transition-colors"
                  >
                    {a.fileType.startsWith('audio/') ? (
                      <Music className="w-4 h-4 text-blue-400 shrink-0" />
                    ) : (
                      <Film className="w-4 h-4 text-violet-400 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-white truncate">{a.fileName}</p>
                      <p className="text-[10px] text-zinc-500">
                        {Number(a.durationSeconds || 0).toFixed(1)}s • Click to add
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Center Preview */}
        <main className="lg:col-span-6 p-4 flex items-center justify-center bg-[#07070b]">
          <VideoPreview />
        </main>

        {/* Right Properties Inspector */}
        <aside
          className={`lg:col-span-3 border-l border-zinc-800 bg-[#0c0c14] overflow-y-auto ${
            mobileTab === 'inspector' ? 'block' : 'hidden lg:block'
          }`}
        >
          <PropertiesPanel />
        </aside>
      </div>

      {/* Bottom Timeline */}
      <Timeline />

      <ExportModal
        open={exportOpen}
        projectId={project.id}
        onBeforeExport={() => saveProject(true)}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}
