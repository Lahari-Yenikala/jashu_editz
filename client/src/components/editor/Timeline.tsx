import { Scissors, Trash2, ZoomIn, ZoomOut, Film, Music, Type, Captions } from 'lucide-react';
import { useEditorStore } from '@/stores/editorStore';

export function Timeline() {
  const {
    projectData,
    selected,
    currentTime,
    zoom,
    setSelected,
    setCurrentTime,
    setZoom,
    splitVideoClip,
    deleteVideoClip,
    deleteAudioClip,
    deleteTextOverlay,
    deleteSubtitle,
    getTotalDuration,
  } = useEditorStore();

  const totalDuration = getTotalDuration();
  const timelineWidth = Math.max(600, Math.ceil(totalDuration * zoom) + 120);

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, e.clientX - rect.left);
    setCurrentTime(Number((x / zoom).toFixed(2)));
  };

  const handleSplitSelected = () => {
    if (selected?.type === 'video') {
      splitVideoClip(selected.id, currentTime);
    }
  };

  const handleDeleteSelected = () => {
    if (!selected) return;
    if (selected.type === 'video') deleteVideoClip(selected.id);
    if (selected.type === 'audio') deleteAudioClip(selected.id);
    if (selected.type === 'text') deleteTextOverlay(selected.id);
    if (selected.type === 'subtitle') deleteSubtitle(selected.id);
  };

  return (
    <div className="border-t border-zinc-800 bg-[#0b0b12] flex flex-col">
      {/* Timeline Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-zinc-800/80 bg-[#101018]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSplitSelected}
            disabled={selected?.type !== 'video'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:border-violet-500 disabled:opacity-40"
            title="Split selected video clip at playhead"
          >
            <Scissors className="w-3.5 h-3.5 text-violet-400" /> Split
          </button>
          <button
            type="button"
            onClick={handleDeleteSelected}
            disabled={!selected}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-rose-300 hover:border-rose-500 disabled:opacity-40"
            title="Delete selected item"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom(zoom - 12)}
            className="p-1 rounded text-zinc-400 hover:text-white"
            aria-label="Zoom out timeline"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <input
            type="range"
            min={16}
            max={160}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-24 accent-violet-500"
            aria-label="Timeline zoom"
          />
          <button
            type="button"
            onClick={() => setZoom(zoom + 12)}
            className="p-1 rounded text-zinc-400 hover:text-white"
            aria-label="Zoom in timeline"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Tracks */}
      <div className="overflow-x-auto overflow-y-auto max-h-56 relative select-none">
        <div className="flex min-w-full" style={{ width: `${timelineWidth + 112}px` }}>
          {/* Track Headers */}
          <div className="w-28 shrink-0 border-r border-zinc-800 bg-[#0e0e16] z-10 sticky left-0">
            <div className="h-7 border-b border-zinc-800 px-2 flex items-center text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Time
            </div>
            <div className="h-12 border-b border-zinc-800/70 px-2 flex items-center gap-1.5 text-xs text-zinc-300">
              <Film className="w-3.5 h-3.5 text-violet-400" /> Video
            </div>
            <div className="h-10 border-b border-zinc-800/70 px-2 flex items-center gap-1.5 text-xs text-zinc-300">
              <Music className="w-3.5 h-3.5 text-blue-400" /> Audio
            </div>
            <div className="h-10 border-b border-zinc-800/70 px-2 flex items-center gap-1.5 text-xs text-zinc-300">
              <Type className="w-3.5 h-3.5 text-fuchsia-400" /> Text
            </div>
            <div className="h-10 px-2 flex items-center gap-1.5 text-xs text-zinc-300">
              <Captions className="w-3.5 h-3.5 text-emerald-400" /> Subtitles
            </div>
          </div>

          {/* Track Lanes */}
          <div className="relative flex-1" style={{ width: `${timelineWidth}px` }}>
            {/* Ruler */}
            <div
              onClick={handleRulerClick}
              className="h-7 border-b border-zinc-800 bg-[#0d0d15] relative cursor-pointer"
            >
              {Array.from({ length: Math.ceil(totalDuration) + 1 }).map((_, sec) => (
                <div
                  key={sec}
                  className="absolute top-0 bottom-0 border-l border-zinc-800 text-[10px] text-zinc-500 pl-1"
                  style={{ left: `${sec * zoom}px` }}
                >
                  {sec}s
                </div>
              ))}
            </div>

            {/* Video Track */}
            <div className="h-12 border-b border-zinc-800/70 relative bg-[#09090f]">
              {projectData.videoClips.map((clip) => {
                const isSelected = selected?.type === 'video' && selected.id === clip.id;
                return (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => setSelected({ type: 'video', id: clip.id })}
                    className={`absolute top-1.5 bottom-1.5 rounded-lg px-2 text-left text-xs font-medium truncate transition-all ${
                      isSelected
                        ? 'bg-violet-600 text-white ring-2 ring-white'
                        : 'bg-violet-900/60 border border-violet-500/40 text-violet-100 hover:bg-violet-800/70'
                    }`}
                    style={{
                      left: `${clip.startTime * zoom}px`,
                      width: `${Math.max(28, clip.duration * zoom)}px`,
                    }}
                  >
                    {clip.name}
                  </button>
                );
              })}
            </div>

            {/* Audio Track */}
            <div className="h-10 border-b border-zinc-800/70 relative bg-[#09090f]">
              {projectData.audioClips.map((clip) => {
                const isSelected = selected?.type === 'audio' && selected.id === clip.id;
                return (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => setSelected({ type: 'audio', id: clip.id })}
                    className={`absolute top-1.5 bottom-1.5 rounded-lg px-2 text-left text-xs truncate ${
                      isSelected
                        ? 'bg-blue-600 text-white ring-2 ring-white'
                        : 'bg-blue-900/50 border border-blue-500/40 text-blue-100'
                    }`}
                    style={{
                      left: `${clip.startTime * zoom}px`,
                      width: `${Math.max(28, clip.duration * zoom)}px`,
                    }}
                  >
                    {clip.name}
                  </button>
                );
              })}
            </div>

            {/* Text Track */}
            <div className="h-10 border-b border-zinc-800/70 relative bg-[#09090f]">
              {projectData.textOverlays.map((t) => {
                const isSelected = selected?.type === 'text' && selected.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelected({ type: 'text', id: t.id })}
                    className={`absolute top-1.5 bottom-1.5 rounded-lg px-2 text-left text-xs truncate ${
                      isSelected
                        ? 'bg-fuchsia-600 text-white ring-2 ring-white'
                        : 'bg-fuchsia-900/50 border border-fuchsia-500/40 text-fuchsia-100'
                    }`}
                    style={{
                      left: `${t.startTime * zoom}px`,
                      width: `${Math.max(24, t.duration * zoom)}px`,
                    }}
                  >
                    {t.text}
                  </button>
                );
              })}
            </div>

            {/* Subtitle Track */}
            <div className="h-10 relative bg-[#09090f]">
              {projectData.subtitles.map((sub) => {
                const isSelected = selected?.type === 'subtitle' && selected.id === sub.id;
                const dur = Math.max(0.5, sub.endTime - sub.startTime);
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSelected({ type: 'subtitle', id: sub.id })}
                    className={`absolute top-1.5 bottom-1.5 rounded-lg px-2 text-left text-xs truncate ${
                      isSelected
                        ? 'bg-emerald-600 text-white ring-2 ring-white'
                        : 'bg-emerald-900/50 border border-emerald-500/40 text-emerald-100'
                    }`}
                    style={{
                      left: `${sub.startTime * zoom}px`,
                      width: `${Math.max(24, dur * zoom)}px`,
                    }}
                  >
                    {sub.text}
                  </button>
                );
              })}
            </div>

            {/* Playhead */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-rose-500 z-20"
              style={{ left: `${currentTime * zoom}px` }}
            >
              <div className="w-2.5 h-2.5 -ml-1 rounded-full bg-rose-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
