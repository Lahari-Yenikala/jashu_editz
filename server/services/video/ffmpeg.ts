/// <reference path="../../../shared/ffprobe-static.d.ts" />
import { execFile, spawn, type ChildProcess } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import ffmpegStatic from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';
import type { AspectRatio, FilterPreset, ProjectData, VideoClip } from '../../../shared/types/index.js';

const execFileAsync = promisify(execFile);

const FFMPEG_BIN = (ffmpegStatic as unknown as string) || 'ffmpeg';
const FFPROBE_BIN = ffprobeStatic?.path || 'ffprobe';

export interface MediaMetadata {
  durationSeconds: number;
  width: number;
  height: number;
  hasAudio: boolean;
}

export async function probeMedia(filePath: string): Promise<MediaMetadata> {
  try {
    const { stdout } = await execFileAsync(
      FFPROBE_BIN,
      [
        '-v',
        'quiet',
        '-print_format',
        'json',
        '-show_format',
        '-show_streams',
        filePath,
      ],
      { timeout: 15000 }
    );
    const parsed = JSON.parse(stdout);
    const duration = Number(parsed?.format?.duration || 0);
    const videoStream = parsed?.streams?.find((s: { codec_type: string }) => s.codec_type === 'video');
    const audioStream = parsed?.streams?.find((s: { codec_type: string }) => s.codec_type === 'audio');
    return {
      durationSeconds: Number.isFinite(duration) ? Number(duration.toFixed(3)) : 0,
      width: Number(videoStream?.width || 0),
      height: Number(videoStream?.height || 0),
      hasAudio: Boolean(audioStream),
    };
  } catch {
    return { durationSeconds: 0, width: 0, height: 0, hasAudio: false };
  }
}

export async function generateThumbnail(
  videoPath: string,
  outputImagePath: string
): Promise<boolean> {
  try {
    fs.mkdirSync(path.dirname(outputImagePath), { recursive: true });
    await execFileAsync(
      FFMPEG_BIN,
      [
        '-y',
        '-ss',
        '0.5',
        '-i',
        videoPath,
        '-vframes',
        '1',
        '-vf',
        'scale=480:-2',
        '-q:v',
        '3',
        outputImagePath,
      ],
      { timeout: 20000 }
    );
    return fs.existsSync(outputImagePath);
  } catch {
    return false;
  }
}

export function getResolutionDimensions(
  aspectRatio: AspectRatio,
  resolution: '720p' | '1080p'
): { width: number; height: number } {
  const base = resolution === '1080p' ? 1080 : 720;
  switch (aspectRatio) {
    case '9:16':
      return { width: base, height: Math.round((base * 16) / 9 / 2) * 2 };
    case '16:9':
      return { width: Math.round((base * 16) / 9 / 2) * 2, height: base };
    case '1:1':
      return { width: base, height: base };
    case '4:5':
      return { width: base, height: Math.round((base * 5) / 4 / 2) * 2 };
    case '4:3':
      return { width: Math.round((base * 4) / 3 / 2) * 2, height: base };
    default:
      return { width: 1080, height: 1920 };
  }
}

function buildFilterChainForClip(
  clip: VideoClip,
  width: number,
  height: number,
  fps: number
): string {
  const filters: string[] = [];

  // Trim
  const start = Math.max(0, clip.trimStart || 0);
  const end = Math.max(start + 0.1, clip.trimEnd || clip.duration + start);
  filters.push(`trim=start=${start}:end=${end}`, 'setpts=PTS-STARTPTS');

  // Speed
  if (clip.speed && clip.speed !== 1) {
    const safeSpeed = Math.min(4, Math.max(0.25, clip.speed));
    filters.push(`setpts=${(1 / safeSpeed).toFixed(4)}*PTS`);
  }

  // Rotation
  if (clip.rotation === 90) filters.push('transpose=1');
  else if (clip.rotation === 180) filters.push('transpose=1,transpose=1');
  else if (clip.rotation === 270) filters.push('transpose=2');

  // Scale & pad to target aspect ratio
  filters.push(
    `scale=${width}:${height}:force_original_aspect_ratio=decrease`,
    `pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=black`,
    `fps=${fps}`,
    'setsar=1'
  );

  // Color adjustments
  const brightness = (clip.brightness || 0) / 100; // -1 to 1
  const contrast = 1 + (clip.contrast || 0) / 100; // 0 to 2
  const saturation = 1 + (clip.saturation || 0) / 100; // 0 to 2
  if (brightness !== 0 || contrast !== 1 || saturation !== 1) {
    filters.push(
      `eq=brightness=${brightness.toFixed(2)}:contrast=${contrast.toFixed(2)}:saturation=${saturation.toFixed(2)}`
    );
  }

  // Filter presets
  const presetMap: Record<FilterPreset, string | null> = {
    none: null,
    cinematic: 'eq=contrast=1.12:saturation=0.88,colorbalance=bs=0.05:rs=-0.03',
    vibrant: 'eq=saturation=1.35:contrast=1.08',
    moody: 'eq=brightness=-0.08:contrast=1.18:saturation=0.72',
    vintage: 'curves=vintage,eq=saturation=0.8',
    bw: 'hue=s=0',
    warm: 'colorbalance=rs=0.08:gs=0.03:bs=-0.06',
    cool: 'colorbalance=rs=-0.06:gs=0.02:bs=0.09',
  };
  if (clip.filter && presetMap[clip.filter]) {
    filters.push(presetMap[clip.filter]!);
  }

  // Transition fade in
  if (clip.transitionIn === 'fade' || clip.transitionIn === 'dissolve') {
    const dur = Math.min(clip.transitionDuration || 0.5, clip.duration / 2);
    filters.push(`fade=t=in:st=0:d=${dur.toFixed(2)}`);
  }

  return filters.join(',');
}

export interface RenderExportOptions {
  projectData: ProjectData;
  aspectRatio: AspectRatio;
  resolution: '720p' | '1080p';
  frameRate: number;
  mediaPathResolver: (mediaAssetId: string) => string | null;
  outputPath: string;
  onSpawn?: (proc: ChildProcess) => void;
}

export async function renderProjectWithFFmpeg(opts: RenderExportOptions): Promise<void> {
  const { projectData, aspectRatio, resolution, frameRate, mediaPathResolver, outputPath } = opts;
  const { width, height } = getResolutionDimensions(aspectRatio, resolution);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const sortedClips = [...(projectData.videoClips || [])].sort(
    (a, b) => a.startTime - b.startTime
  );

  if (sortedClips.length === 0) {
    throw new Error('Cannot export an empty timeline. Add at least one video clip first.');
  }

  const args: string[] = ['-y'];
  const validClips: { clip: VideoClip; filePath: string; hasAudio: boolean }[] = [];

  for (const clip of sortedClips) {
    const resolved = mediaPathResolver(clip.mediaAssetId);
    if (!resolved || !fs.existsSync(resolved)) {
      throw new Error(`Media file missing for clip "${clip.name}"`);
    }
    const meta = await probeMedia(resolved);
    args.push('-i', resolved);
    validClips.push({ clip, filePath: resolved, hasAudio: meta.hasAudio });
  }

  const filterParts: string[] = [];
  const concatInputs: string[] = [];

  validClips.forEach(({ clip, hasAudio }, idx) => {
    const vChain = buildFilterChainForClip(clip, width, height, frameRate);
    filterParts.push(`[${idx}:v]${vChain}[v${idx}]`);

    const dur = Math.max(0.1, clip.duration || 1);
    const start = Math.max(0, clip.trimStart || 0);
    const end = start + dur;
    const vol = clip.muted ? 0 : Math.min(2, Math.max(0, clip.volume ?? 1));

    if (hasAudio) {
      filterParts.push(
        `[${idx}:a]atrim=start=${start}:end=${end},asetpts=PTS-STARTPTS,volume=${vol.toFixed(2)}[a${idx}]`
      );
    } else {
      filterParts.push(
        `anullsrc=channel_layout=stereo:sample_rate=44100:d=${dur.toFixed(3)}[a${idx}]`
      );
    }
    concatInputs.push(`[v${idx}][a${idx}]`);
  });

  filterParts.push(
    `${concatInputs.join('')}concat=n=${validClips.length}:v=1:a=1[outv][outa]`
  );

  // Add text overlays using drawtext (safe escaped text)
  let currentVideoLabel = '[outv]';
  const overlays = projectData.textOverlays || [];
  overlays.forEach((overlay, idx) => {
    const safeText = (overlay.text || '')
      .replace(/\\/g, '\\\\')
      .replace(/:/g, '\\:')
      .replace(/'/g, "\\'")
      .replace(/\n/g, ' ');
    if (!safeText) return;
    const start = Math.max(0, overlay.startTime || 0);
    const end = start + Math.max(0.2, overlay.duration || 3);
    const fontSize = Math.max(16, Math.min(120, Math.round((overlay.fontSize || 36) * (width / 1080))));
    const xExpr = `(w-text_w)*${((overlay.x ?? 50) / 100).toFixed(2)}`;
    const yExpr = `(h-text_h)*${((overlay.y ?? 50) / 100).toFixed(2)}`;
    const nextLabel = `[vt${idx}]`;
    const color = (overlay.color || '#ffffff').replace(/[^#a-zA-Z0-9]/g, '');
    filterParts.push(
      `${currentVideoLabel}drawtext=text='${safeText}':fontsize=${fontSize}:fontcolor=${color}:x=${xExpr}:y=${yExpr}:enable='between(t,${start.toFixed(2)},${end.toFixed(2)})'${nextLabel}`
    );
    currentVideoLabel = nextLabel;
  });

  const finalVideoLabel = currentVideoLabel.replace(/^\[|\]$/g, '');

  args.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    `[${finalVideoLabel}]`,
    '-map',
    '[outa]',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    resolution === '1080p' ? '20' : '23',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    '-movflags',
    '+faststart',
    outputPath
  );

  await new Promise<void>((resolve, reject) => {
    const proc = spawn(FFMPEG_BIN, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    if (opts.onSpawn) opts.onSpawn(proc);

    let stderr = '';
    proc.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
      if (stderr.length > 8000) stderr = stderr.slice(-8000);
    });

    proc.on('error', (err) => reject(err));
    proc.on('close', (code, signal) => {
      if (code === 0) {
        resolve();
      } else if (signal === 'SIGTERM' || signal === 'SIGKILL') {
        reject(new Error('Export cancelled'));
      } else {
        reject(new Error(`FFmpeg exited with code ${code}: ${stderr.slice(-400)}`));
      }
    });
  });
}
