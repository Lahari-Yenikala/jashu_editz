import { useEditorStore } from '@/stores/editorStore';
import type { FilterPreset, TextAnimation, TransitionType } from '@shared/types/index';

const FILTER_PRESETS: { value: FilterPreset; label: string }[] = [
  { value: 'none', label: 'Original' },
  { value: 'cinematic', label: 'Cinematic' },
  { value: 'vibrant', label: 'Vibrant' },
  { value: 'moody', label: 'Moody' },
  { value: 'vintage', label: 'Vintage' },
  { value: 'bw', label: 'Black & White' },
  { value: 'warm', label: 'Warm' },
  { value: 'cool', label: 'Cool' },
];

const TRANSITIONS: { value: TransitionType; label: string }[] = [
  { value: 'cut', label: 'Basic Cut' },
  { value: 'fade', label: 'Fade' },
  { value: 'dissolve', label: 'Dissolve' },
  { value: 'slide', label: 'Slide' },
  { value: 'zoom', label: 'Zoom' },
];

const ANIMATIONS: { value: TextAnimation; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'fade-in', label: 'Fade In' },
  { value: 'slide-up', label: 'Slide Up' },
  { value: 'pop', label: 'Pop' },
  { value: 'typewriter', label: 'Typewriter' },
];

export function PropertiesPanel() {
  const {
    projectData,
    selected,
    updateVideoClip,
    deleteVideoClip,
    updateAudioClip,
    deleteAudioClip,
    updateTextOverlay,
    deleteTextOverlay,
    updateSubtitle,
    deleteSubtitle,
  } = useEditorStore();

  if (!selected) {
    return (
      <div className="p-4 text-xs text-zinc-400 space-y-2">
        <p className="font-semibold text-zinc-200">Inspector</p>
        <p>Select any video, audio, text, or subtitle clip on the timeline to edit its properties.</p>
      </div>
    );
  }

  if (selected.type === 'video') {
    const clip = projectData.videoClips.find((c) => c.id === selected.id);
    if (!clip) return null;
    return (
      <div className="p-4 space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white truncate">{clip.name}</h3>
          <button
            type="button"
            onClick={() => deleteVideoClip(clip.id)}
            className="text-rose-400 hover:text-rose-300 font-medium"
          >
            Remove
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="space-y-1">
            <span className="text-zinc-400">Start (s)</span>
            <input
              type="number"
              min={0}
              step={0.1}
              value={clip.startTime}
              onChange={(e) => updateVideoClip(clip.id, { startTime: Math.max(0, Number(e.target.value)) })}
              className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2.5 py-1.5 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400">Duration (s)</span>
            <input
              type="number"
              min={0.2}
              step={0.1}
              value={clip.duration}
              onChange={(e) => updateVideoClip(clip.id, { duration: Math.max(0.2, Number(e.target.value)) })}
              className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2.5 py-1.5 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400">Trim Start (s)</span>
            <input
              type="number"
              min={0}
              step={0.1}
              value={clip.trimStart}
              onChange={(e) => updateVideoClip(clip.id, { trimStart: Math.max(0, Number(e.target.value)) })}
              className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2.5 py-1.5 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400">Speed</span>
            <select
              value={clip.speed}
              onChange={(e) => updateVideoClip(clip.id, { speed: Number(e.target.value) })}
              className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2.5 py-1.5 text-white"
            >
              <option value={0.5}>0.5x</option>
              <option value={0.75}>0.75x</option>
              <option value={1}>1x</option>
              <option value={1.5}>1.5x</option>
              <option value={2}>2x</option>
            </select>
          </label>
        </div>

        <div className="space-y-2 border-t border-zinc-800 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-zinc-300 font-medium">Audio</span>
            <label className="flex items-center gap-1.5 text-zinc-400">
              <input
                type="checkbox"
                checked={clip.muted}
                onChange={(e) => updateVideoClip(clip.id, { muted: e.target.checked })}
              />
              Mute
            </label>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={clip.volume}
            onChange={(e) => updateVideoClip(clip.id, { volume: Number(e.target.value) })}
            className="w-full accent-violet-500"
          />
        </div>

        <div className="space-y-2 border-t border-zinc-800 pt-3">
          <span className="text-zinc-300 font-medium block">Color & Filters</span>
          <select
            value={clip.filter}
            onChange={(e) => updateVideoClip(clip.id, { filter: e.target.value as FilterPreset })}
            className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2.5 py-1.5 text-white"
          >
            {FILTER_PRESETS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          <label className="block">
            <span className="text-zinc-400">Brightness ({clip.brightness})</span>
            <input
              type="range"
              min={-50}
              max={50}
              value={clip.brightness}
              onChange={(e) => updateVideoClip(clip.id, { brightness: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </label>
          <label className="block">
            <span className="text-zinc-400">Contrast ({clip.contrast})</span>
            <input
              type="range"
              min={-50}
              max={50}
              value={clip.contrast}
              onChange={(e) => updateVideoClip(clip.id, { contrast: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </label>
          <label className="block">
            <span className="text-zinc-400">Saturation ({clip.saturation})</span>
            <input
              type="range"
              min={-50}
              max={50}
              value={clip.saturation}
              onChange={(e) => updateVideoClip(clip.id, { saturation: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </label>
        </div>

        <div className="space-y-2 border-t border-zinc-800 pt-3">
          <span className="text-zinc-300 font-medium block">Transform & Transition</span>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-zinc-400">Rotate</span>
              <select
                value={clip.rotation}
                onChange={(e) =>
                  updateVideoClip(clip.id, { rotation: Number(e.target.value) as 0 | 90 | 180 | 270 })
                }
                className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2.5 py-1.5 text-white"
              >
                <option value={0}>0°</option>
                <option value={90}>90°</option>
                <option value={180}>180°</option>
                <option value={270}>270°</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-zinc-400">Transition In</span>
              <select
                value={clip.transitionIn}
                onChange={(e) =>
                  updateVideoClip(clip.id, { transitionIn: e.target.value as TransitionType })
                }
                className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2.5 py-1.5 text-white"
              >
                {TRANSITIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-zinc-400">Scale ({clip.scale.toFixed(2)}x)</span>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.05}
              value={clip.scale}
              onChange={(e) => updateVideoClip(clip.id, { scale: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </label>
        </div>
      </div>
    );
  }

  if (selected.type === 'audio') {
    const clip = projectData.audioClips.find((c) => c.id === selected.id);
    if (!clip) return null;
    return (
      <div className="p-4 space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white truncate">{clip.name}</h3>
          <button
            type="button"
            onClick={() => deleteAudioClip(clip.id)}
            className="text-rose-400 hover:text-rose-300 font-medium"
          >
            Remove
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-zinc-400">Start (s)</span>
            <input
              type="number"
              min={0}
              step={0.1}
              value={clip.startTime}
              onChange={(e) => updateAudioClip(clip.id, { startTime: Math.max(0, Number(e.target.value)) })}
              className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2.5 py-1.5 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400">Duration (s)</span>
            <input
              type="number"
              min={0.2}
              step={0.1}
              value={clip.duration}
              onChange={(e) => updateAudioClip(clip.id, { duration: Math.max(0.2, Number(e.target.value)) })}
              className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2.5 py-1.5 text-white"
            />
          </label>
        </div>
        <label className="flex items-center gap-2 text-zinc-300">
          <input
            type="checkbox"
            checked={clip.muted}
            onChange={(e) => updateAudioClip(clip.id, { muted: e.target.checked })}
          />
          Mute Audio Clip
        </label>
        <label className="block">
          <span className="text-zinc-400">Volume ({Math.round(clip.volume * 100)}%)</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={clip.volume}
            onChange={(e) => updateAudioClip(clip.id, { volume: Number(e.target.value) })}
            className="w-full accent-blue-500"
          />
        </label>
      </div>
    );
  }

  if (selected.type === 'text') {
    const t = projectData.textOverlays.find((item) => item.id === selected.id);
    if (!t) return null;
    return (
      <div className="p-4 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white">Text Overlay</h3>
          <button
            type="button"
            onClick={() => deleteTextOverlay(t.id)}
            className="text-rose-400 hover:text-rose-300 font-medium"
          >
            Remove
          </button>
        </div>
        <textarea
          rows={2}
          value={t.text}
          onChange={(e) => updateTextOverlay(t.id, { text: e.target.value })}
          className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2.5 py-1.5 text-white"
        />
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-zinc-400">Start (s)</span>
            <input
              type="number"
              min={0}
              step={0.1}
              value={t.startTime}
              onChange={(e) => updateTextOverlay(t.id, { startTime: Math.max(0, Number(e.target.value)) })}
              className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2 py-1 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400">Duration (s)</span>
            <input
              type="number"
              min={0.2}
              step={0.1}
              value={t.duration}
              onChange={(e) => updateTextOverlay(t.id, { duration: Math.max(0.2, Number(e.target.value)) })}
              className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2 py-1 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400">Font Size</span>
            <input
              type="number"
              min={16}
              max={120}
              value={t.fontSize}
              onChange={(e) => updateTextOverlay(t.id, { fontSize: Number(e.target.value) })}
              className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2 py-1 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400">Animation</span>
            <select
              value={t.animation}
              onChange={(e) => updateTextOverlay(t.id, { animation: e.target.value as TextAnimation })}
              className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2 py-1 text-white"
            >
              {ANIMATIONS.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400">Text Color</span>
            <input
              type="color"
              value={t.color}
              onChange={(e) => updateTextOverlay(t.id, { color: e.target.value })}
              className="w-full h-8 rounded bg-transparent cursor-pointer"
            />
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400">X / Y Position</span>
            <div className="flex gap-1">
              <input
                type="number"
                min={0}
                max={100}
                value={t.x}
                onChange={(e) => updateTextOverlay(t.id, { x: Number(e.target.value) })}
                className="w-1/2 rounded border border-zinc-700 bg-[#0a0a10] px-1.5 py-1 text-white"
              />
              <input
                type="number"
                min={0}
                max={100}
                value={t.y}
                onChange={(e) => updateTextOverlay(t.id, { y: Number(e.target.value) })}
                className="w-1/2 rounded border border-zinc-700 bg-[#0a0a10] px-1.5 py-1 text-white"
              />
            </div>
          </label>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1 text-zinc-300">
            <input
              type="checkbox"
              checked={t.bold}
              onChange={(e) => updateTextOverlay(t.id, { bold: e.target.checked })}
            />
            Bold
          </label>
          <label className="flex items-center gap-1 text-zinc-300">
            <input
              type="checkbox"
              checked={t.italic}
              onChange={(e) => updateTextOverlay(t.id, { italic: e.target.checked })}
            />
            Italic
          </label>
          <label className="flex items-center gap-1 text-zinc-300">
            <input
              type="checkbox"
              checked={t.shadow}
              onChange={(e) => updateTextOverlay(t.id, { shadow: e.target.checked })}
            />
            Shadow
          </label>
        </div>
      </div>
    );
  }

  if (selected.type === 'subtitle') {
    const sub = projectData.subtitles.find((s) => s.id === selected.id);
    if (!sub) return null;
    return (
      <div className="p-4 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white">Subtitle</h3>
          <button
            type="button"
            onClick={() => deleteSubtitle(sub.id)}
            className="text-rose-400 hover:text-rose-300 font-medium"
          >
            Remove
          </button>
        </div>
        <textarea
          rows={2}
          value={sub.text}
          onChange={(e) => updateSubtitle(sub.id, { text: e.target.value })}
          className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2.5 py-1.5 text-white"
        />
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-zinc-400">Start (s)</span>
            <input
              type="number"
              min={0}
              step={0.1}
              value={sub.startTime}
              onChange={(e) => updateSubtitle(sub.id, { startTime: Math.max(0, Number(e.target.value)) })}
              className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2 py-1 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-zinc-400">End (s)</span>
            <input
              type="number"
              min={0.2}
              step={0.1}
              value={sub.endTime}
              onChange={(e) => updateSubtitle(sub.id, { endTime: Math.max(0.2, Number(e.target.value)) })}
              className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2 py-1 text-white"
            />
          </label>
        </div>
        <label className="space-y-1 block">
          <span className="text-zinc-400">Position</span>
          <select
            value={sub.position}
            onChange={(e) =>
              updateSubtitle(sub.id, { position: e.target.value as 'top' | 'middle' | 'bottom' })
            }
            className="w-full rounded-lg border border-zinc-700 bg-[#0a0a10] px-2 py-1.5 text-white"
          >
            <option value="bottom">Bottom</option>
            <option value="middle">Middle</option>
            <option value="top">Top</option>
          </select>
        </label>
      </div>
    );
  }

  return null;
}
