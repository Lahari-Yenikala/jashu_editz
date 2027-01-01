import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { env } from '../../config/env.js';

export interface StorageAdapter {
  saveBuffer(key: string, buffer: Buffer): Promise<string>;
  saveFromFile(key: string, sourceFilePath: string): Promise<string>;
  getLocalPath(key: string): string;
  exists(key: string): Promise<boolean>;
  delete(key: string): Promise<void>;
  createReadStream(key: string, options?: { start?: number; end?: number }): fs.ReadStream;
  getStat(key: string): Promise<fs.Stats>;
}

class LocalStorageAdapter implements StorageAdapter {
  private baseDir: string;

  constructor(baseDir: string) {
    this.baseDir = path.resolve(baseDir);
    fs.mkdirSync(this.baseDir, { recursive: true });
  }

  private resolveSafePath(key: string): string {
    const normalized = path.normalize(key).replace(/^(\.\.(\/|\\|$))+/, '');
    const fullPath = path.resolve(this.baseDir, normalized);
    if (!fullPath.startsWith(this.baseDir)) {
      throw new Error('Invalid storage key path');
    }
    return fullPath;
  }

  async saveBuffer(key: string, buffer: Buffer): Promise<string> {
    const targetPath = this.resolveSafePath(key);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    await fs.promises.writeFile(targetPath, buffer);
    return key;
  }

  async saveFromFile(key: string, sourceFilePath: string): Promise<string> {
    const targetPath = this.resolveSafePath(key);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    if (path.resolve(sourceFilePath) !== targetPath) {
      await fs.promises.copyFile(sourceFilePath, targetPath);
    }
    return key;
  }

  getLocalPath(key: string): string {
    return this.resolveSafePath(key);
  }

  async exists(key: string): Promise<boolean> {
    try {
      await fs.promises.access(this.resolveSafePath(key), fs.constants.F_OK);
      return true;
    } catch {
      return false;
    }
  }

  async delete(key: string): Promise<void> {
    const targetPath = this.resolveSafePath(key);
    if (fs.existsSync(targetPath)) {
      await fs.promises.unlink(targetPath);
    }
  }

  createReadStream(key: string, options?: { start?: number; end?: number }): fs.ReadStream {
    return fs.createReadStream(this.resolveSafePath(key), options);
  }

  async getStat(key: string): Promise<fs.Stats> {
    return fs.promises.stat(this.resolveSafePath(key));
  }
}

export function generateStorageKey(folder: 'media' | 'exports' | 'thumbnails', ext: string): string {
  const safeExt = ext.replace(/[^a-zA-Z0-9.]/g, '').toLowerCase();
  const id = crypto.randomUUID();
  return `${folder}/${id}${safeExt.startsWith('.') ? safeExt : `.${safeExt}`}`;
}

// Local development adapter; uses os.tmpdir() on Vercel serverless
export const mediaStorage: StorageAdapter = new LocalStorageAdapter(
  process.env.VERCEL
    ? path.join(os.tmpdir(), 'jashu-storage')
    : path.resolve(process.cwd(), './tmp/storage')
);

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(env.supabaseUrl && env.supabaseServiceRoleKey && env.supabaseStorageBucket);
}

export async function uploadPrivateFootageToSupabase(
  storageKey: string,
  buffer: Buffer,
  contentType: string
): Promise<void> {
  if (!isSupabaseStorageConfigured()) {
    throw new Error('Supabase Storage is not configured');
  }
  const url = `${env.supabaseUrl.replace(/\/$/, '')}/storage/v1/object/${env.supabaseStorageBucket}/${storageKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.supabaseServiceRoleKey}`,
      apikey: env.supabaseServiceRoleKey,
      'Content-Type': contentType || 'application/octet-stream',
      'x-upsert': 'false',
    },
    body: new Uint8Array(buffer),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase Storage upload failed: ${errText}`);
  }
}

export async function downloadPrivateFootageFromSupabase(
  storageKey: string
): Promise<{ buffer: Buffer; contentType: string }> {
  if (!isSupabaseStorageConfigured()) {
    throw new Error('Supabase Storage is not configured');
  }
  const url = `${env.supabaseUrl.replace(/\/$/, '')}/storage/v1/object/${env.supabaseStorageBucket}/${storageKey}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${env.supabaseServiceRoleKey}`,
      apikey: env.supabaseServiceRoleKey,
    },
  });
  if (!res.ok) {
    throw new Error('Could not retrieve file from private storage');
  }
  const arr = await res.arrayBuffer();
  return {
    buffer: Buffer.from(arr),
    contentType: res.headers.get('content-type') || 'application/octet-stream',
  };
}
