import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  databaseUrl: process.env.DATABASE_URL || '',
  sessionSecret:
    process.env.SESSION_SECRET ||
    'jashu-editz-default-session-secret-set-SESSION_SECRET-in-prod',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  maxUploadSizeMb: Number(process.env.MAX_UPLOAD_SIZE_MB || 500),
  maxVideoDurationSeconds: Number(process.env.MAX_VIDEO_DURATION_SECONDS || 600),
  maxConcurrentExports: Number(process.env.MAX_CONCURRENT_EXPORTS || 2),
  tempMediaDirectory: path.resolve(process.cwd(), process.env.TEMP_MEDIA_DIRECTORY || './tmp/media'),
  exportDirectory: path.resolve(process.cwd(), process.env.EXPORT_DIRECTORY || './tmp/exports'),
  storageProvider: (process.env.STORAGE_PROVIDER || 'local') as 'local' | 's3' | 'supabase',
  storageBucket: process.env.STORAGE_BUCKET || '',
  storageRegion: process.env.STORAGE_REGION || '',
  storageEndpoint: process.env.STORAGE_ENDPOINT || '',
  storageAccessKey: process.env.STORAGE_ACCESS_KEY || '',
  storageSecretKey: process.env.STORAGE_SECRET_KEY || '',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  supabaseStorageBucket: process.env.SUPABASE_STORAGE_BUCKET || 'raw-footage',
  resendApiKey: process.env.RESEND_API_KEY || '',
  emailFrom: process.env.EMAIL_FROM || 'jashu__editz <onboarding@resend.dev>',
  adminEmail: (process.env.ADMIN_EMAIL || 'rasojujeshwanth@gmail.com').toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
};
