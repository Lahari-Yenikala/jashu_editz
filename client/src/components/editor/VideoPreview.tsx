import { useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Volume2,
  VolumeX,
  Film,
} from 'lucide-react';
import { useEditorStore } from '@/stores/editorStore';
import type { AspectRatio, FilterPreset, VideoClip } from '@shared/types/index';

function getAspectClass(ratio: AspectRatio): string {
  switch (ratio) {
    case '9:16':
      return 'aspect-[9/16] max-h-[420px] sm:max-h-[480px]';
    case '16:9':
      return 'aspect-video w-full max-w-2xl';
    case '1:1':
      return 'aspect-square max-h-[420px]';
    case '4:5':
      return 'aspect-[4/5] max-h-[450px]';
    case '4:3':
      return 'aspect-[4/3] max-w-xl';
  }
}

function buildCssFilter(clip: VideoClip | undefined): string {
  if (!clip) return 'none';
  const b = 100 + (clip.brightness || 0);
  const c = 100 + (clip.contrast || 0);
  const s = 100 + (clip.saturation || 0);
  const base = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;

  const presetMap: Record<FilterPreset, string> = {
    none: '',
    cinematic: ' contrast(112%) saturate(88%)',
    vibrant: ' saturate(135%) contrast(108%)',
    moody: ' brightness(90%) contrast(118%) saturate(72%)',
    vintage: ' sepia(35%) contrast(95%)',
    bw: ' grayscale(100%)',
    warm: ' sepia(18%) saturate(115%)',
    cool: ' hue-rotate(12deg) saturate(105%)',
  };
  return `${base}${presetMap[clip.filter || 'none']}`;
}

export function VideoPreview() {
  const {
    projectData,
    aspectRatio,
    currentTime,
    isPlaying,
    playbackRate,
    masterVolume,
    setCurrentTime,
    setIsPlaying,
    setPlaybackRate,
    setMasterVolume,
    getTotalDuration,
  } = useEditorStore();

  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRefs = useRef<Map<string, HTMLAudioElement>>(new Map());
  const totalDuration = getTotalDuration();

  const activeClip = projectData.videoClips.find(
    (c) => currentTime >= c.startTime && currentTime < c.startTime + c.duration
  );

  // Playback loop
  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = ((now - last) / 1000) * playbackRate;
      last = now;
      const next = useEditorStore.getState().currentTime + dt;
      const dur = useEditorStore.getState().getTotalDuration();
      if (next >= dur) {
        setCurrentTime(0);
        setIsPlaying(false);
        return;
      }
      setCurrentTime(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, playbackRate, setCurrentTime, setIsPlaying]);

  // Sync HTML5 video element to active clip & currentTime
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeClip) return;

    const targetSourceTime =
      activeClip.trimStart + (currentTime - activeClip.startTime) * (activeClip.speed || 1);

    if (video.src !== new URL(activeClip.sourceUrl, window.location.origin).href) {
      video.src = activeClip.sourceUrl;
    }

    video.playbackRate = (activeClip.speed || 1) * playbackRate;
    video.volume = activeClip.muted ? 0 : Math.min(1, (activeClip.volume ?? 1) * masterVolume);

    if (Math.abs(video.currentTime - targetSourceTime) > 0.25) {
      video.currentTime = Math.max(0, targetSourceTime);
    }

    if (isPlaying && video.paused) {
      video.play().catch(() => {});
    } else if (!isPlaying && !video.paused) {
      video.pause();
    }
  }, [activeClip, currentTime, isPlaying, playbackRate, masterVolume]);

  // Sync audio tracks
  useEffect(() => {
    projectData.audioClips.forEach((clip) => {
      let audio = audioRefs.current.get(clip.id);
      if (!audio) {
        audio = new Audio(clip.sourceUrl);
        audioRefs.current.set(clip.id, audio);
      }
      const inRange = currentTime >= clip.startTime && currentTime < clip.startTime + clip.duration;
      audio.volume = clip.muted ? 0 : Math.min(1, (clip.volume ?? 1) * masterVolume);
      audio.playbackRate = playbackRate;

      if (inRange && isPlaying) {
        const target = clip.trimStart + (currentTime - clip.startTime);
        if (Math.abs(audio.currentTime - target) > 0.3) {
          audio.currentTime = Math.max(0, target);
        }
        if (audio.paused) audio.play().catch(() => {});
      } else if (!audio.paused) {
        audio.pause();
      }
    });
  }, [projectData.audioClips, currentTime, isPlaying, playbackRate, masterVolume]);

  const activeTexts = projectData.textOverlays.filter(
    (t) => currentTime >= t.startTime && currentTime <= t.startTime + t.duration
  );

  const activeSubtitles = projectData.subtitles.filter(
    (s) => currentTime >= s.startTime && currentTime <= s.endTime
  );

  const toggleFullscreen = () => {
    if (!stageRef.current) return;
    if (!document.fullscreenElement) {
      stageRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const ms = Math.floor((sec % 1) * 10);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${ms}`;
  };

  return (
    <div className="flex flex-col items-center justify-center w-full gap-3">
      {/* Stage */}
      <div
        ref={stageRef}
        className={`relative mx-auto overflow-hidden rounded-2xl border border-zinc-800 bg-black shadow-2xl flex items-center justify-center ${getAspectClass(
          aspectRatio
        )}`}
      >
        {activeClip ? (
          <video
            ref={videoRef}
            playsInline
            className="h-full w-full object-contain transition-all duration-150"
            style={{
              filter: buildCssFilter(activeClip),
              transform: `rotate(${activeClip.rotation || 0}deg) scale(${activeClip.scale || 1}) translate(${activeClip.cropX || 0}%, ${activeClip.cropY || 0}%)`,
            }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-zinc-600 p-6 text-center">
            <Film className="w-10 h-10" />
            <p className="text-xs">Upload a video clip to preview</p>
          </div>
        )}

        {/* Text Overlays */}
        {activeTexts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-none absolute px-3 py-1 rounded"
            style={{
              left: `${t.x}%`,
              top: `${t.y}%`,
              transform: 'translate(-50%, -50%)',
              fontFamily: t.fontFamily,
              fontSize: `${Math.max(12, Math.round(t.fontSize * 0.45))}px`,
              color: t.color,
              backgroundColor: t.backgroundColor === 'transparent' ? 'transparent' : t.backgroundColor,
              fontWeight: t.bold ? 700 : 400,
              fontStyle: t.italic ? 'italic' : 'normal',
              textAlign: t.align,
              opacity: t.opacity,
              textShadow: t.shadow ? '0 2px 8px rgba(0,0,0,0.85)' : 'none',
            }}
          >
            {t.text}
          </div>
        ))}

        {/* Subtitles */}
        {activeSubtitles.map((sub) => (
          <div
            key={sub.id}
            className={`pointer-events-none absolute left-1/2 -translate-x-1/2 px-3 py-1 rounded-md max-w-[90%] text-center ${
              sub.position === 'top'
                ? 'top-4'
                : sub.position === 'middle'
                  ? 'top-1/2 -translate-y-1/2'
                  : 'bottom-4'
            }`}
            style={{
              color: sub.color,
              backgroundColor: sub.backgroundColor,
              fontSize: `${Math.max(12, Math.round(sub.fontSize * 0.55))}px`,
            }}
          >
            {sub.text}
          </div>
        ))}
      </div>

      {/* Transport Controls */}
      <div className="w-full max-w-2xl rounded-xl border border-zinc-800/90 bg-[#11111a] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-white hover:bg-violet-500"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentTime(0);
            }}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
            title="Restart"
            aria-label="Restart playback"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <span className="ml-1 font-mono text-xs text-zinc-300">
            {formatTime(currentTime)} / {formatTime(totalDuration)}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={totalDuration}
          step={0.05}
          value={Math.min(currentTime, totalDuration)}
          onChange={(e) => setCurrentTime(Number(e.target.value))}
          className="flex-1 min-w-[120px] accent-violet-500 cursor-pointer"
          aria-label="Seek timeline"
        />

        <div className="flex items-center gap-2">
          <select
            value={playbackRate}
            onChange={(e) => setPlaybackRate(Number(e.target.value))}
            className="rounded-lg border border-zinc-700 bg-[#0a0a10] px-2 py-1 text-xs text-zinc-200"
            aria-label="Playback speed"
          >
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={1.5}>1.5x</option>
            <option value={2}>2x</option>
          </select>
          <button
            type="button"
            onClick={() => setMasterVolume(masterVolume > 0 ? 0 : 1)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
            aria-label={masterVolume > 0 ? 'Mute preview' : 'Unmute preview'}
          >
            {masterVolume > 0 ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
            aria-label="Fullscreen preview"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
