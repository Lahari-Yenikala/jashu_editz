import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Clock,
  Download,
  FileVideo,
  Loader2,
  MessageCircle,
  Package,
  Phone,
  Send,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { apiRequest, uploadOrderFilesWithProgress } from '@/services/api';
import {
  BUSINESS_CONTACT,
  PROJECT_CATEGORIES,
  type EditingOrderDTO,
  type NotificationDTO,
  type PricingPlanDTO,
} from '@shared/types/index';

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DashboardPage() {
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const [searchParams] = useSearchParams();
  const preselectedPlan = searchParams.get('plan') || '';

  const [orders, setOrders] = useState<EditingOrderDTO[]>([]);
  const [plans, setPlans] = useState<PricingPlanDTO[]>([]);
  const [notifications, setNotifications] = useState<NotificationDTO[]>([]);
  const [loading, setLoading] = useState(true);

  // New Order Form State
  const [selectedPlanName, setSelectedPlanName] = useState(preselectedPlan || 'Premium');
  const [videoCategory, setVideoCategory] = useState<string>('Lifestyle');
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [editingInstructions, setEditingInstructions] = useState('');
  const [referenceLinks, setReferenceLinks] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');

  // Raw Footage Drag & Drop Queue
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [ordersRes, plansRes, notifRes] = await Promise.all([
        apiRequest<{ orders: EditingOrderDTO[] }>('/api/orders'),
        apiRequest<{ plans: PricingPlanDTO[] }>('/api/pricing'),
        apiRequest<{ notifications: NotificationDTO[] }>('/api/user/notifications'),
      ]);
      setOrders(ordersRes.orders);
      setPlans(plansRes.plans.slice(0, 3));
      setNotifications(notifRes.notifications);
    } catch (err: any) {
      addToast({ title: 'Error', message: err.message || 'Failed to load dashboard', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleFilesAdded = (fileList: FileList | null) => {
    if (!fileList) return;
    const incoming = Array.from(fileList);
    setQueuedFiles((prev) => [...prev, ...incoming].slice(0, 10));
  };

  const removeQueuedFile = (idx: number) => {
    setQueuedFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const chosenPlan =
      plans.find((p) => p.name.toLowerCase() === selectedPlanName.toLowerCase()) || plans[0];

    setSubmitting(true);
    try {
      const orderRes = await apiRequest<{ order: EditingOrderDTO }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          planId: chosenPlan?.id || null,
          planName: chosenPlan?.name || selectedPlanName,
          planPrice: chosenPlan?.price ?? 599,
          videoCategory,
          projectTitle: projectTitle.trim(),
          projectDescription: projectDescription.trim() || null,
          editingInstructions: editingInstructions.trim(),
          referenceLinks: referenceLinks.trim() || null,
          additionalRequirements: additionalRequirements.trim() || null,
        }),
      });

      let finalOrder = orderRes.order;

      if (queuedFiles.length > 0) {
        setUploadProgress(0);
        const { promise } = uploadOrderFilesWithProgress(
          finalOrder.id,
          queuedFiles,
          setUploadProgress
        );
        const uploadRes = await promise;
        finalOrder = { ...finalOrder, files: uploadRes.files };
      }

      setOrders((prev) => [finalOrder, ...prev]);
      setProjectTitle('');
      setProjectDescription('');
      setEditingInstructions('');
      setReferenceLinks('');
      setAdditionalRequirements('');
      setQueuedFiles([]);
      addToast({
        title: 'Editing Request Submitted',
        message: `"${finalOrder.projectTitle}" is now in our studio queue.`,
        type: 'success',
      });
    } catch (err: any) {
      addToast({
        title: 'Submission Failed',
        message: err.message || 'Could not submit editing order.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
      setUploadProgress(null);
    }
  };

  const markRead = async (id: string) => {
    await apiRequest(`/api/user/notifications/${id}/read`, { method: 'PATCH' }).catch(() => {});
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  return (
    <div className="min-h-screen bg-[#090909] text-white py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome & Profile Banner */}
        <div className="emerald-glass rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A1A1AA]">
              Private Customer Studio
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              Welcome back, {user?.fullName}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#E5E7EB]">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#047857]" /> {user?.email}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#064E3B] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                <CheckCircle2 className="w-3 h-3" /> Verified Account
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/profile"
              className="rounded-xl border border-[#A1A1AA]/30 bg-[#171717] px-4 py-2.5 text-xs font-semibold text-white hover:border-white/50"
            >
              Profile &amp; Settings
            </Link>
            <a
              href={BUSINESS_CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl btn-royal-green px-4 py-2.5 text-xs font-semibold"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Studio
            </a>
          </div>
        </div>

        {/* Main Grid: New Order + Upload Raw Footage | Orders & Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Submit New Editing Order + Upload Raw Footage */}
          <div className="lg:col-span-7 glossy-white-card rounded-3xl p-6 sm:p-8 text-[#090909]">
            <h2 className="font-display text-xl font-bold text-[#090909]">
              New Editing Order &amp; Raw Footage Upload
            </h2>
            <p className="text-xs text-[#A1A1AA] mt-1">
              Select your package, upload raw video clips or ZIP archives privately, and add your
              editing instructions.
            </p>

            <form onSubmit={handleSubmitOrder} className="mt-6 space-y-4">
              {/* Plan Selector */}
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-2">
                  Select Editing Plan
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {plans.map((p) => {
                    const active = selectedPlanName.toLowerCase() === p.name.toLowerCase();
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPlanName(p.name)}
                        className={`rounded-xl border p-3 text-left transition-all ${
                          active
                            ? 'border-[#064E3B] bg-[#064E3B] text-white shadow-md'
                            : 'border-[#E5E7EB] bg-[#F8FAF9] text-[#090909] hover:border-[#047857]'
                        }`}
                      >
                        <div className="text-xs font-bold">{p.name}</div>
                        <div className="text-sm font-bold mt-0.5">₹{Math.round(p.price)}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Project Title
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="e.g. Product Launch Reel"
                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Video Category
                  </label>
                  <select
                    value={videoCategory}
                    onChange={(e) => setVideoCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                  >
                    {PROJECT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Project Description (Optional)
                </label>
                <input
                  type="text"
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Brief overview of your video goal"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Editing Instructions
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={editingInstructions}
                  onChange={(e) => setEditingInstructions(e.target.value)}
                  placeholder="Specify pacing, text overlays, music vibe, aspect ratio (9:16, 16:9), or cuts..."
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Reference Links (Optional)
                  </label>
                  <input
                    type="text"
                    value={referenceLinks}
                    onChange={(e) => setReferenceLinks(e.target.value)}
                    placeholder="Instagram / YouTube inspiration URL"
                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                    Additional Requirements
                  </label>
                  <input
                    type="text"
                    value={additionalRequirements}
                    onChange={(e) => setAdditionalRequirements(e.target.value)}
                    placeholder="Subtitles, logo placement, etc."
                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Raw Footage Drag & Drop */}
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Upload Raw Footage (MP4, MOV, WebM, ZIP)
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    handleFilesAdded(e.dataTransfer.files);
                  }}
                  className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                    dragOver
                      ? 'border-[#064E3B] bg-[#064E3B]/10'
                      : 'border-[#E5E7EB] bg-[#F8FAF9]'
                  }`}
                >
                  <Upload className="w-6 h-6 text-[#064E3B] mx-auto mb-2" />
                  <p className="text-xs font-medium text-[#171717]">
                    Drag &amp; drop multiple video files or ZIP archives here
                  </p>
                  <label className="mt-2.5 inline-block cursor-pointer rounded-xl bg-[#064E3B] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#047857]">
                    Select Files
                    <input
                      type="file"
                      multiple
                      accept="video/*,.mp4,.mov,.webm,.avi,.mkv,.zip"
                      className="hidden"
                      onChange={(e) => {
                        handleFilesAdded(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>

                  {queuedFiles.length > 0 && (
                    <div className="mt-4 space-y-1.5 text-left">
                      {queuedFiles.map((f, idx) => (
                        <div
                          key={`${f.name}-${idx}`}
                          className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileVideo className="w-3.5 h-3.5 text-[#064E3B] shrink-0" />
                            <span className="truncate font-medium text-[#090909]">{f.name}</span>
                            <span className="text-[#A1A1AA] shrink-0">({formatBytes(f.size)})</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeQueuedFile(idx)}
                            className="text-rose-600 hover:text-rose-800 p-0.5"
                            aria-label={`Remove ${f.name}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {uploadProgress !== null && (
                    <div className="mt-3 space-y-1">
                      <div className="h-2 w-full rounded-full bg-[#E5E7EB] overflow-hidden">
                        <div
                          className="h-full bg-[#064E3B] transition-all"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <p className="text-[11px] font-semibold text-[#064E3B]">
                        Uploading private footage... {uploadProgress}%
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl btn-royal-green py-3.5 text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {submitting ? 'Submitting Editing Request...' : 'Submit Editing Request'}
              </button>
            </form>
          </div>

          {/* Right: Order History, Status, Uploaded Files, Notifications & Support */}
          <div className="lg:col-span-5 space-y-6">
            {/* Orders */}
            <div className="emerald-glass rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#047857]" /> My Editing Orders ({orders.length})
                </h2>
              </div>

              {loading ? (
                <div className="py-10 flex justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-[#047857]" />
                </div>
              ) : orders.length === 0 ? (
                <p className="text-xs text-[#A1A1AA] py-6 text-center">
                  No editing orders submitted yet. Use the form to submit your first project.
                </p>
              ) : (
                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-[#A1A1AA]/20 bg-[#171717]/90 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-sm text-white">{order.projectTitle}</h3>
                          <p className="text-[11px] text-[#A1A1AA]">
                            {order.planName} (₹{Math.round(order.planPrice)}) • {order.videoCategory}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#064E3B] px-2.5 py-0.5 text-[10px] font-bold text-white shrink-0">
                          {order.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[#E5E7EB]">
                        <span>Payment: {order.paymentStatus}</span>
                        <span className="flex items-center gap-1 text-[#A1A1AA]">
                          <Clock className="w-3 h-3" />
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {order.files.length > 0 && (
                        <div className="pt-2 border-t border-[#A1A1AA]/15 space-y-1">
                          <p className="text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                            Uploaded Footage ({order.files.length})
                          </p>
                          {order.files.map((file) => (
                            <a
                              key={file.id}
                              href={`/api/orders/files/${file.id}/download`}
                              className="flex items-center justify-between rounded-lg bg-[#090909] px-2.5 py-1.5 text-[11px] text-[#E5E7EB] hover:text-white"
                            >
                              <span className="truncate">{file.fileName}</span>
                              <Download className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="emerald-glass rounded-3xl p-6 space-y-3">
              <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#047857]" /> Notifications
              </h2>
              {notifications.length === 0 ? (
                <p className="text-xs text-[#A1A1AA]">No notifications yet.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {notifications.slice(0, 6).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => markRead(n.id)}
                      className={`w-full text-left rounded-xl border border-[#A1A1AA]/15 bg-[#171717]/80 p-3 text-xs ${
                        n.isRead ? 'opacity-60' : ''
                      }`}
                    >
                      <p className="font-semibold text-white">{n.title}</p>
                      <p className="text-[#A1A1AA] mt-0.5">{n.message}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Customer Support */}
            <div className="rounded-3xl border border-[#047857]/40 bg-[#022C22]/40 p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-white">Need help with your order?</p>
                <p className="text-[11px] text-[#E5E7EB] mt-0.5">
                  Call {BUSINESS_CONTACT.phone} or message on WhatsApp.
                </p>
              </div>
              <a
                href={BUSINESS_CONTACT.telHref}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#090909] shrink-0"
              >
                <Phone className="w-3.5 h-3.5 text-[#064E3B]" /> Call
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
