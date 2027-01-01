import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import ffmpegStatic from 'ffmpeg-static';

process.env.PGLITE_MEMORY = '1';
process.env.NODE_ENV = 'test';

import { createApp } from '../server/index.js';
import { runMigrations } from '../server/database/migrate.js';
import { seedDatabase } from '../server/database/seed.js';
import { closeDb, db } from '../server/database/index.js';
import { users } from '../server/database/schema.js';

const execFileAsync = promisify(execFile);

let server: http.Server;
let baseUrl = '';

async function req(
  urlPath: string,
  opts: RequestInit & { cookie?: string } = {}
): Promise<{ status: number; json: any; cookie?: string; res: Response }> {
  const headers = new Headers(opts.headers || {});
  if (opts.cookie) headers.set('Cookie', opts.cookie);
  if (!(opts.body instanceof FormData) && opts.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${baseUrl}${urlPath}`, {
    ...opts,
    headers,
  });

  const setCookie = res.headers.get('set-cookie');
  const cookie = setCookie ? setCookie.split(';')[0] : undefined;
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: res.status, json, cookie, res };
}

test.before(async () => {
  await runMigrations();
  await seedDatabase();
  const app = createApp();
  server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as { port: number };
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  if (server) {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
  await closeDb();
});

test('Full API, Auth, Ownership, FFmpeg Export, Pricing, Contact & Admin workflow', async () => {
  // 1. Health
  const health = await req('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.json.brand, 'jashu__editz');

  // 2. Register User A (immediately active, no email verification gate)
  const regA = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Creator A',
      email: 'creatorA@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    }),
  });
  assert.equal(regA.status, 201);
  assert.equal(regA.json.user.emailVerified, true);
  assert.ok(regA.cookie);

  // Duplicate email rejected
  const dup = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Creator A2',
      email: 'creatorA@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    }),
  });
  assert.equal(dup.status, 409);

  // 3. Forgot & Reset Password
  const forgot = await req('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email: 'creatorA@example.com' }),
  });
  assert.equal(forgot.status, 200);
  assert.ok(forgot.json.devResetToken);

  const reset = await req('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({
      token: forgot.json.devResetToken,
      password: 'NewPassword123',
      confirmPassword: 'NewPassword123',
    }),
  });
  assert.equal(reset.status, 200);

  // Login with verified account & new password
  const loginA = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'creatorA@example.com', password: 'NewPassword123' }),
  });
  assert.equal(loginA.status, 200);
  assert.ok(loginA.cookie);
  const cookieA = loginA.cookie!;

  // 4. Create Project
  const createProj = await req('/api/projects', {
    method: 'POST',
    cookie: cookieA,
    body: JSON.stringify({
      projectName: 'Test Reel 1',
      category: 'Travel',
      aspectRatio: '9:16',
    }),
  });
  assert.equal(createProj.status, 201);
  const projectId = createProj.json.project.id;

  // 5. Register User B and verify strict ownership isolation
  const regB = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Creator B',
      email: 'creatorB@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    }),
  });
  const loginB = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'creatorB@example.com', password: 'Password123' }),
  });
  const cookieB = loginB.cookie!;

  const crossGet = await req(`/api/projects/${projectId}`, { cookie: cookieB });
  assert.equal(crossGet.status, 404);

  const crossAdmin = await req('/api/admin/dashboard', { cookie: cookieB });
  assert.equal(crossAdmin.status, 403);

  // 6. Generate a real 1-second test MP4 using ffmpeg-static and upload it
  const sampleMp4 = path.resolve(process.cwd(), 'tmp/test-sample.mp4');
  fs.mkdirSync(path.dirname(sampleMp4), { recursive: true });
  await execFileAsync(ffmpegStatic as unknown as string, [
    '-y',
    '-f',
    'lavfi',
    '-i',
    'color=c=violet:s=320x568:d=1',
    '-f',
    'lavfi',
    '-i',
    'anullsrc=r=44100:cl=stereo:d=1',
    '-shortest',
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    sampleMp4,
  ]);

  const form = new FormData();
  form.append('projectId', projectId);
  form.append('file', new Blob([fs.readFileSync(sampleMp4)], { type: 'video/mp4' }), 'sample.mp4');

  const uploadRes = await req('/api/media/upload', {
    method: 'POST',
    cookie: cookieA,
    body: form,
  });
  assert.equal(uploadRes.status, 201);
  const asset = uploadRes.json.asset;
  assert.ok(asset.id);

  // 7. Update project timeline & run real FFmpeg Export
  const patchProj = await req(`/api/projects/${projectId}`, {
    method: 'PATCH',
    cookie: cookieA,
    body: JSON.stringify({
      projectData: {
        videoClips: [
          {
            id: 'clip-1',
            mediaAssetId: asset.id,
            name: 'sample.mp4',
            sourceUrl: asset.url,
            startTime: 0,
            duration: 1,
            trimStart: 0,
            trimEnd: 1,
            sourceDuration: 1,
            volume: 1,
            muted: false,
            speed: 1,
            brightness: 0,
            contrast: 0,
            saturation: 0,
            filter: 'cinematic',
            rotation: 0,
            scale: 1,
            cropX: 0,
            cropY: 0,
            transitionIn: 'fade',
            transitionDuration: 0.3,
          },
        ],
        audioClips: [],
        textOverlays: [],
        subtitles: [],
        backgroundColor: '#000000',
      },
    }),
  });
  assert.equal(patchProj.status, 200);

  const exportStart = await req('/api/export', {
    method: 'POST',
    cookie: cookieA,
    body: JSON.stringify({
      projectId,
      resolution: '720p',
      frameRate: 30,
      outputFormat: 'mp4',
    }),
  });
  assert.equal(exportStart.status, 202);
  const jobId = exportStart.json.job.id;

  // Poll until completed
  let status = 'processing';
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 400));
    const poll = await req(`/api/export/${jobId}`, { cookie: cookieA });
    status = poll.json.job.status;
    if (status === 'completed' || status === 'failed') break;
  }
  assert.equal(status, 'completed');

  const download = await req(`/api/export/${jobId}/download`, { cookie: cookieA });
  assert.equal(download.status, 200);

  // 8. Pricing & Contact
  const pricing = await req('/api/pricing');
  assert.equal(pricing.status, 200);
  assert.equal(pricing.json.plans.length, 3);
  assert.deepEqual(
    pricing.json.plans.map((p: any) => [p.name, p.price]),
    [
      ['Basic', 399],
      ['Premium', 599],
      ['Professional', 699],
    ]
  );

  const contact = await req('/api/contact', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test User',
      email: 'test@example.com',
      phone: '9866198903',
      subject: 'Pro Plan Enquiry',
      message: 'Interested in upgrading to Pro Plan for our team.',
    }),
  });
  assert.equal(contact.status, 201);

  // 8b. Customer Editing Order + Raw Footage Upload + Isolation
  const orderRes = await req('/api/orders', {
    method: 'POST',
    cookie: cookieA,
    body: JSON.stringify({
      planName: 'Premium',
      planPrice: 599,
      videoCategory: 'Lifestyle',
      projectTitle: 'Brand Launch Reel',
      editingInstructions: 'Fast cuts, synced beat, crisp captions.',
    }),
  });
  assert.equal(orderRes.status, 201);
  const orderId = orderRes.json.order.id;

  const orderForm = new FormData();
  orderForm.append('files', new Blob([fs.readFileSync(sampleMp4)], { type: 'video/mp4' }), 'raw-clip.mp4');
  const orderUpload = await req(`/api/orders/${orderId}/upload`, {
    method: 'POST',
    cookie: cookieA,
    body: orderForm,
  });
  assert.equal(orderUpload.status, 201);
  const uploadedFileId = orderUpload.json.files[0].id;

  // Cross-user download blocked (403)
  const crossDownload = await req(`/api/orders/files/${uploadedFileId}/download`, { cookie: cookieB });
  assert.equal(crossDownload.status, 403);

  // Owner download succeeds (200)
  const ownerDownload = await req(`/api/orders/files/${uploadedFileId}/download`, { cookie: cookieA });
  assert.equal(ownerDownload.status, 200);

  // 9. Admin Operations & Customer Isolation
  const custAdminLogin = await req('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'creatorB@example.com', password: 'Password123' }),
  });
  assert.equal(custAdminLogin.status, 403);

  const custOrders = await req('/api/admin/orders', { cookie: cookieB });
  assert.equal(custOrders.status, 403);

  const custCustomers = await req('/api/admin/customers', { cookie: cookieB });
  assert.equal(custCustomers.status, 403);

  const adminHash = await bcrypt.hash('AdminPass123', 10);
  await db.insert(users).values({
    fullName: 'Jashwanth',
    email: 'rjeshu1355@gmail.com',
    passwordHash: adminHash,
    role: 'admin',
    emailVerified: true,
  });

  // Admin email cannot log in via Customer Login endpoint
  const adminOnCustomerLogin = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'rjeshu1355@gmail.com', password: 'AdminPass123' }),
  });
  assert.equal(adminOnCustomerLogin.status, 403);

  const adminLogin = await req('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'rjeshu1355@gmail.com', password: 'AdminPass123' }),
  });
  assert.equal(adminLogin.status, 200);
  const adminCookie = adminLogin.cookie!;

  const adminDash = await req('/api/admin/dashboard', { cookie: adminCookie });
  assert.equal(adminDash.status, 200);
  assert.ok(adminDash.json.stats.totalUsers >= 3);

  const adminCustomers = await req('/api/admin/customers', { cookie: adminCookie });
  assert.equal(adminCustomers.status, 200);
  assert.ok(adminCustomers.json.customers.length >= 3);

  const adminOrders = await req('/api/admin/orders', { cookie: adminCookie });
  assert.equal(adminOrders.status, 200);
  assert.ok(adminOrders.json.orders.length >= 1);

  const updateOrder = await req(`/api/admin/orders/${orderId}`, {
    method: 'PATCH',
    cookie: adminCookie,
    body: JSON.stringify({ status: 'Editing in Progress', paymentStatus: 'Paid' }),
  });
  assert.equal(updateOrder.status, 200);
  assert.equal(updateOrder.json.order.status, 'Editing in Progress');

  // 10. Admin Sample Works Upload & Public Showcase + Customer Reviews
  const custPostWork = await req('/api/admin/works', {
    method: 'POST',
    cookie: cookieB,
    body: new FormData(),
  });
  assert.equal(custPostWork.status, 403);

  const sampleForm = new FormData();
  sampleForm.append('title', 'Sample Travel Reel');
  sampleForm.append('category', 'Instagram Reels Editing');
  sampleForm.append('description', 'Color graded and beat-synced.');
  sampleForm.append('video', new Blob([fs.readFileSync(sampleMp4)], { type: 'video/mp4' }), 'sample-work.mp4');

  const adminPostWork = await req('/api/admin/works', {
    method: 'POST',
    cookie: adminCookie,
    body: sampleForm,
  });
  assert.equal(adminPostWork.status, 201);
  const workId = adminPostWork.json.work.id;

  const publicWorks = await req('/api/showcase/works');
  assert.equal(publicWorks.status, 200);
  assert.ok(publicWorks.json.works.some((w: any) => w.id === workId));

  const streamWork = await req(`/api/showcase/works/${workId}/video`);
  assert.equal(streamWork.status, 200);

  const postReview = await req('/api/showcase/reviews', {
    method: 'POST',
    cookie: cookieA,
    body: JSON.stringify({
      customerName: 'Creator A',
      serviceCategory: 'Instagram Reels Editing',
      rating: 5,
      comment: 'Amazing pacing and crisp color grading!',
    }),
  });
  assert.equal(postReview.status, 201);

  const publicReviews = await req('/api/showcase/reviews');
  assert.equal(publicReviews.status, 200);
  assert.equal(publicReviews.json.total, 1);
  assert.equal(publicReviews.json.averageRating, 5);

  const enquiries = await req('/api/admin/enquiries', { cookie: adminCookie });
  assert.equal(enquiries.status, 200);
  assert.ok(enquiries.json.enquiries.length >= 1);

  fs.unlinkSync(sampleMp4);
});
