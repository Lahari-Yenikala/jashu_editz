import { create } from 'zustand';
import type {
  AspectRatio,
  AudioClip,
  ProjectData,
  ProjectDTO,
  SubtitleItem,
  TextOverlay,
  VideoClip,
} from '@shared/types/index';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export type SelectedItem =
  | { type: 'video'; id: string }
  | { type: 'audio'; id: string }
  | { type: 'text'; id: string }
  | { type: 'subtitle'; id: string }
  | null;

interface EditorState {
  project: ProjectDTO | null;
  projectData: ProjectData;
  aspectRatio: AspectRatio;
  past: ProjectData[];
  future: ProjectData[];
  selected: SelectedItem;
  currentTime: number;
  isPlaying: boolean;
  playbackRate: number;
  masterVolume: number;
  zoom: number; // pixels per second (20..160)
  saveStatus: SaveStatus;
  dirty: boolean;

  initProject: (project: ProjectDTO) => void;
  setAspectRatio: (ratio: AspectRatio) => void;
  setSelected: (sel: SelectedItem) => void;
  setCurrentTime: (time: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setPlaybackRate: (rate: number) => void;
  setMasterVolume: (vol: number) => void;
  setZoom: (zoom: number) => void;
  setSaveStatus: (status: SaveStatus) => void;
  markClean: () => void;

  // Timeline mutations (push to undo stack)
  addVideoClip: (clip: VideoClip) => void;
  updateVideoClip: (id: string, patch: Partial<VideoClip>) => void;
  deleteVideoClip: (id: string) => void;
  splitVideoClip: (id: string, splitAtTimelineTime: number) => void;

  addAudioClip: (clip: AudioClip) => void;
  updateAudioClip: (id: string, patch: Partial<AudioClip>) => void;
  deleteAudioClip: (id: string) => void;

  addTextOverlay: (overlay: TextOverlay) => void;
  updateTextOverlay: (id: string, patch: Partial<TextOverlay>) => void;
  deleteTextOverlay: (id: string) => void;

  addSubtitle: (sub: SubtitleItem) => void;
  addSubtitlesBulk: (subs: SubtitleItem[]) => void;
  updateSubtitle: (id: string, patch: Partial<SubtitleItem>) => void;
  deleteSubtitle: (id: string) => void;

  undo: () => void;
  redo: () => void;
  getTotalDuration: () => number;
}

const DEFAULT_DATA: ProjectData = {
  videoClips: [],
  audioClips: [],
  textOverlays: [],
  subtitles: [],
  backgroundColor: '#000000',
};

function normalizeData(raw?: Partial<ProjectData>): ProjectData {
  return {
    videoClips: Array.isArray(raw?.videoClips) ? raw.videoClips : [],
    audioClips: Array.isArray(raw?.audioClips) ? raw.audioClips : [],
    textOverlays: Array.isArray(raw?.textOverlays) ? raw.textOverlays : [],
    subtitles: Array.isArray(raw?.subtitles) ? raw.subtitles : [],
    backgroundColor: raw?.backgroundColor || '#000000',
  };
}

function commitMutation(
  state: EditorState,
  updater: (data: ProjectData) => ProjectData
): Partial<EditorState> {
  const next = updater(structuredClone(state.projectData));
  return {
    past: [...state.past.slice(-29), structuredClone(state.projectData)],
    future: [],
    projectData: next,
    dirty: true,
  };
}

export const useEditorStore = create<EditorState>((set, get) => ({
  project: null,
  projectData: DEFAULT_DATA,
  aspectRatio: '9:16',
  past: [],
  future: [],
  selected: null,
  currentTime: 0,
  isPlaying: false,
  playbackRate: 1,
  masterVolume: 1,
  zoom: 48,
  saveStatus: 'idle',
  dirty: false,

  initProject: (project) =>
    set({
      project,
      projectData: normalizeData(project.projectData),
      aspectRatio: (project.aspectRatio as AspectRatio) || '9:16',
      past: [],
      future: [],
      selected: null,
      currentTime: 0,
      isPlaying: false,
      saveStatus: 'saved',
      dirty: false,
    }),

  setAspectRatio: (aspectRatio) => set({ aspectRatio, dirty: true }),
  setSelected: (selected) => set({ selected }),
  setCurrentTime: (currentTime) => set({ currentTime: Math.max(0, currentTime) }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setPlaybackRate: (playbackRate) => set({ playbackRate }),
  setMasterVolume: (masterVolume) => set({ masterVolume }),
  setZoom: (zoom) => set({ zoom: Math.min(160, Math.max(16, zoom)) }),
  setSaveStatus: (saveStatus) => set({ saveStatus }),
  markClean: () => set({ dirty: false, saveStatus: 'saved' }),

  addVideoClip: (clip) =>
    set((s) => ({
      ...commitMutation(s, (d) => ({ ...d, videoClips: [...d.videoClips, clip] })),
      selected: { type: 'video', id: clip.id },
    })),

  updateVideoClip: (id, patch) =>
    set((s) =>
      commitMutation(s, (d) => ({
        ...d,
        videoClips: d.videoClips.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }))
    ),

  deleteVideoClip: (id) =>
    set((s) => ({
      ...commitMutation(s, (d) => ({
        ...d,
        videoClips: d.videoClips.filter((c) => c.id !== id),
      })),
      selected: s.selected?.id === id ? null : s.selected,
    })),

  splitVideoClip: (id, splitAtTimelineTime) =>
    set((s) =>
      commitMutation(s, (d) => {
        const idx = d.videoClips.findIndex((c) => c.id === id);
        if (idx === -1) return d;
        const clip = d.videoClips[idx];
        const offset = splitAtTimelineTime - clip.startTime;
        if (offset <= 0.2 || offset >= clip.duration - 0.2) {
          return d;
        }
        const first: VideoClip = {
          ...clip,
          duration: Number(offset.toFixed(2)),
          trimEnd: Number((clip.trimStart + offset * clip.speed).toFixed(2)),
        };
        const second: VideoClip = {
          ...clip,
          id: `${clip.id}-split-${Date.now().toString(36)}`,
          startTime: Number((clip.startTime + offset).toFixed(2)),
          duration: Number((clip.duration - offset).toFixed(2)),
          trimStart: Number((clip.trimStart + offset * clip.speed).toFixed(2)),
        };
        const nextClips = [...d.videoClips];
        nextClips.splice(idx, 1, first, second);
        return { ...d, videoClips: nextClips };
      })
    ),

  addAudioClip: (clip) =>
    set((s) => ({
      ...commitMutation(s, (d) => ({ ...d, audioClips: [...d.audioClips, clip] })),
      selected: { type: 'audio', id: clip.id },
    })),

  updateAudioClip: (id, patch) =>
    set((s) =>
      commitMutation(s, (d) => ({
        ...d,
        audioClips: d.audioClips.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }))
    ),

  deleteAudioClip: (id) =>
    set((s) => ({
      ...commitMutation(s, (d) => ({
        ...d,
        audioClips: d.audioClips.filter((c) => c.id !== id),
      })),
      selected: s.selected?.id === id ? null : s.selected,
    })),

  addTextOverlay: (overlay) =>
    set((s) => ({
      ...commitMutation(s, (d) => ({ ...d, textOverlays: [...d.textOverlays, overlay] })),
      selected: { type: 'text', id: overlay.id },
    })),

  updateTextOverlay: (id, patch) =>
    set((s) =>
      commitMutation(s, (d) => ({
        ...d,
        textOverlays: d.textOverlays.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }))
    ),

  deleteTextOverlay: (id) =>
    set((s) => ({
      ...commitMutation(s, (d) => ({
        ...d,
        textOverlays: d.textOverlays.filter((t) => t.id !== id),
      })),
      selected: s.selected?.id === id ? null : s.selected,
    })),

  addSubtitle: (sub) =>
    set((s) => ({
      ...commitMutation(s, (d) => ({ ...d, subtitles: [...d.subtitles, sub] })),
      selected: { type: 'subtitle', id: sub.id },
    })),

  addSubtitlesBulk: (subs) =>
    set((s) =>
      commitMutation(s, (d) => ({ ...d, subtitles: [...d.subtitles, ...subs] }))
    ),

  updateSubtitle: (id, patch) =>
    set((s) =>
      commitMutation(s, (d) => ({
        ...d,
        subtitles: d.subtitles.map((sub) => (sub.id === id ? { ...sub, ...patch } : sub)),
      }))
    ),

  deleteSubtitle: (id) =>
    set((s) => ({
      ...commitMutation(s, (d) => ({
        ...d,
        subtitles: d.subtitles.filter((sub) => sub.id !== id),
      })),
      selected: s.selected?.id === id ? null : s.selected,
    })),

  undo: () =>
    set((s) => {
      if (s.past.length === 0) return s;
      const previous = s.past[s.past.length - 1];
      return {
        past: s.past.slice(0, -1),
        future: [structuredClone(s.projectData), ...s.future],
        projectData: previous,
        dirty: true,
      };
    }),

  redo: () =>
    set((s) => {
      if (s.future.length === 0) return s;
      const next = s.future[0];
      return {
        past: [...s.past, structuredClone(s.projectData)],
        future: s.future.slice(1),
        projectData: next,
        dirty: true,
      };
    }),

  getTotalDuration: () => {
    const { projectData } = get();
    let max = 0;
    for (const c of projectData.videoClips) max = Math.max(max, c.startTime + c.duration);
    for (const a of projectData.audioClips) max = Math.max(max, a.startTime + a.duration);
    for (const t of projectData.textOverlays) max = Math.max(max, t.startTime + t.duration);
    for (const s of projectData.subtitles) max = Math.max(max, s.endTime);
    return Math.max(max, 10);
  },
}));
