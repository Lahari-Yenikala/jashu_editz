import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Shield,
  Users,
  FolderKanban,
  Mail,
  CreditCard,
  Package,
  Plus,
  Trash2,
  Pencil,
  Loader2,
  Check,
  X,
  Download,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useToastStore } from '@/stores/toastStore';
import type {
  ContactEnquiryDTO,
  EditingOrderDTO,
  OrderStatus,
  PaymentStatus,
  PricingPlanDTO,
  UserDTO,
} from '@shared/types/index';

const ORDER_STATUSES: OrderStatus[] = [
  'Order Submitted',
  'Awaiting Confirmation',
  'Editing in Progress',
  'Review Required',
  'Completed',
];

const PAYMENT_STATUSES: PaymentStatus[] = ['Pending', 'Paid', 'Confirmed'];

function AdminNav() {
  const { pathname } = useLocation();
  const tabs = [
    { to: '/admin/dashboard', label: 'Overview', icon: Shield },
    { to: '/admin/orders', label: 'Editing Orders', icon: Package },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/pricing', label: 'Pricing Plans', icon: CreditCard },
    { to: '/admin/enquiries', label: 'Enquiries', icon: Mail },
  ];
  return (
    <div className="flex flex-wrap gap-2 border-b border-[#A1A1AA]/20 pb-4">
      {tabs.map((t) => {
        const Icon = t.icon;
        const active = pathname === t.to;
        return (
          <Link
            key={t.to}
            to={t.to}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              active
                ? 'bg-[#064E3B] text-white'
                : 'border border-[#A1A1AA]/20 bg-[#171717] text-[#E5E7EB] hover:border-[#047857]'
            }`}
          >
            <Icon className="w-4 h-4" /> {t.label}
          </Link>
        );
      })}
    </div>
  );
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ stats: any }>('/api/admin/dashboard')
      .then((res) => setStats(res.stats))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Admin Dashboard</h1>
      <AdminNav />

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-7 h-7 animate-spin text-[#047857]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { label: 'Registered Customers', value: stats?.totalUsers ?? 0, icon: Users },
            { label: 'Editing Orders', value: stats?.totalOrders ?? 0, icon: Package },
            { label: 'Studio Projects', value: stats?.totalProjects ?? 0, icon: FolderKanban },
            { label: 'Active Pricing Plans', value: stats?.activePlans ?? 0, icon: CreditCard },
            { label: 'Total Enquiries', value: stats?.totalEnquiries ?? 0, icon: Mail },
            { label: 'New Enquiries', value: stats?.newEnquiries ?? 0, icon: Mail },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="emerald-glass rounded-2xl p-5 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs text-[#A1A1AA]">{card.label}</p>
                  <p className="font-display text-3xl font-bold text-white mt-1">{card.value}</p>
                </div>
                <div className="h-11 w-11 rounded-xl bg-[#064E3B] text-white flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AdminOrdersPage() {
  const { addToast } = useToastStore();
  const [orders, setOrders] = useState<EditingOrderDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ orders: EditingOrderDTO[] }>('/api/admin/orders')
      .then((res) => setOrders(res.orders))
      .finally(() => setLoading(false));
  }, []);

  const updateOrder = async (
    id: string,
    status: OrderStatus,
    paymentStatus: PaymentStatus
  ) => {
    try {
      await apiRequest(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, paymentStatus }),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status, paymentStatus } : o))
      );
      addToast({ title: 'Order updated', type: 'success' });
    } catch (err: any) {
      addToast({ title: 'Update failed', message: err.message, type: 'error' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
        Customer Editing Orders
      </h1>
      <AdminNav />

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-7 h-7 animate-spin text-[#047857]" />
        </div>
      ) : orders.length === 0 ? (
        <div className="emerald-glass rounded-2xl p-10 text-center text-[#A1A1AA]">
          No editing orders submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="emerald-glass rounded-2xl p-5 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-white text-base">{order.projectTitle}</h3>
                  <p className="text-xs text-[#A1A1AA]">
                    Customer: {order.customer?.fullName} ({order.customer?.email}) •{' '}
                    {order.planName} (₹{Math.round(order.planPrice)}) • {order.videoCategory}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={order.status}
                    onChange={(e) =>
                      updateOrder(
                        order.id,
                        e.target.value as OrderStatus,
                        order.paymentStatus
                      )
                    }
                    className="rounded-lg border border-[#A1A1AA]/30 bg-[#090909] px-3 py-1.5 text-xs text-white"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    value={order.paymentStatus}
                    onChange={(e) =>
                      updateOrder(
                        order.id,
                        order.status,
                        e.target.value as PaymentStatus
                      )
                    }
                    className="rounded-lg border border-[#A1A1AA]/30 bg-[#090909] px-3 py-1.5 text-xs text-white"
                  >
                    {PAYMENT_STATUSES.map((ps) => (
                      <option key={ps} value={ps}>
                        Payment: {ps}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl bg-[#090909]/80 p-3 text-xs text-[#E5E7EB] space-y-1">
                <p>
                  <strong>Instructions:</strong> {order.editingInstructions}
                </p>
                {order.referenceLinks && (
                  <p>
                    <strong>Reference:</strong> {order.referenceLinks}
                  </p>
                )}
                {order.additionalRequirements && (
                  <p>
                    <strong>Additional:</strong> {order.additionalRequirements}
                  </p>
                )}
              </div>

              {order.files.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {order.files.map((f) => (
                    <a
                      key={f.id}
                      href={`/api/orders/files/${f.id}/download`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#047857]/60 bg-[#064E3B]/30 px-3 py-1.5 text-xs text-white hover:bg-[#064E3B]"
                    >
                      <Download className="w-3.5 h-3.5" /> {f.fileName}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminCustomersPage() {
  const [customers, setCustomers] = useState<UserDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ customers: UserDTO[] }>('/api/admin/customers')
      .then((res) => setCustomers(res.customers))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
        Registered Customers
      </h1>
      <AdminNav />

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-7 h-7 animate-spin text-[#047857]" />
        </div>
      ) : (
        <div className="space-y-3">
          {customers.map((c) => (
            <div
              key={c.id}
              className="emerald-glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="font-semibold text-white text-sm">{c.fullName}</p>
                <p className="text-xs text-[#A1A1AA]">{c.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#171717] border border-[#A1A1AA]/20 px-2.5 py-0.5 text-[10px] uppercase text-[#E5E7EB]">
                  {c.role}
                </span>
                {c.emailVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#064E3B] px-2.5 py-0.5 text-[10px] font-bold text-white">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-950 border border-rose-500/40 px-2.5 py-0.5 text-[10px] font-bold text-rose-200">
                    <AlertCircle className="w-3 h-3" /> Unverified
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminPricingPage() {
  const { addToast } = useToastStore();
  const [plans, setPlans] = useState<PricingPlanDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '399',
    billingPeriod: 'per video',
    featuresText: '',
    isActive: true,
    displayOrder: '1',
  });

  const loadPlans = () => {
    setLoading(true);
    apiRequest<{ plans: PricingPlanDTO[] }>('/api/admin/pricing')
      .then((res) => setPlans(res.plans))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const startEdit = (plan: PricingPlanDTO) => {
    setEditingId(plan.id);
    setShowNew(false);
    setForm({
      name: plan.name,
      description: plan.description || '',
      price: String(plan.price),
      billingPeriod: plan.billingPeriod,
      featuresText: plan.features.join('\n'),
      isActive: plan.isActive,
      displayOrder: String(plan.displayOrder),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      currency: 'INR',
      billingPeriod: form.billingPeriod.trim(),
      features: form.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      isActive: form.isActive,
      displayOrder: Number(form.displayOrder) || 0,
    };

    try {
      if (editingId) {
        await apiRequest(`/api/admin/pricing/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        addToast({ title: 'Plan updated', type: 'success' });
      } else {
        await apiRequest('/api/admin/pricing', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        addToast({ title: 'Plan created', type: 'success' });
      }
      setEditingId(null);
      setShowNew(false);
      loadPlans();
    } catch (err: any) {
      addToast({ title: 'Error', message: err.message, type: 'error' });
    }
  };

  const toggleActive = async (plan: PricingPlanDTO) => {
    await apiRequest(`/api/admin/pricing/${plan.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: !plan.isActive }),
    });
    loadPlans();
  };

  const deletePlan = async (id: string) => {
    if (!window.confirm('Delete this pricing plan?')) return;
    await apiRequest(`/api/admin/pricing/${id}`, { method: 'DELETE' });
    loadPlans();
    addToast({ title: 'Plan deleted', type: 'success' });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Pricing Management
        </h1>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setShowNew(true);
            setForm({
              name: '',
              description: '',
              price: '399',
              billingPeriod: 'per video',
              featuresText: '',
              isActive: true,
              displayOrder: String(plans.length + 1),
            });
          }}
          className="inline-flex items-center gap-2 rounded-xl btn-royal-green px-4 py-2 text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> Add Plan
        </button>
      </div>
      <AdminNav />

      {(showNew || editingId) && (
        <form onSubmit={handleSave} className="emerald-glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">
              {editingId ? 'Edit Pricing Plan' : 'New Pricing Plan'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setShowNew(false);
              }}
              className="text-[#A1A1AA] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Plan Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-xl border border-[#A1A1AA]/30 bg-[#090909] px-3 py-2 text-sm text-white"
            />
            <input
              type="number"
              min={0}
              step="0.01"
              required
              placeholder="Price (INR)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="rounded-xl border border-[#A1A1AA]/30 bg-[#090909] px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              required
              placeholder="Billing Period"
              value={form.billingPeriod}
              onChange={(e) => setForm({ ...form, billingPeriod: e.target.value })}
              className="rounded-xl border border-[#A1A1AA]/30 bg-[#090909] px-3 py-2 text-sm text-white"
            />
            <input
              type="number"
              placeholder="Display Order"
              value={form.displayOrder}
              onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
              className="rounded-xl border border-[#A1A1AA]/30 bg-[#090909] px-3 py-2 text-sm text-white"
            />
          </div>
          <input
            type="text"
            placeholder="Plan Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-[#A1A1AA]/30 bg-[#090909] px-3 py-2 text-sm text-white"
          />
          <textarea
            rows={4}
            placeholder="Features (one per line)"
            value={form.featuresText}
            onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
            className="w-full rounded-xl border border-[#A1A1AA]/30 bg-[#090909] px-3 py-2 text-sm text-white"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-[#E5E7EB]">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Active Plan
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl btn-royal-green px-5 py-2 text-sm font-semibold"
            >
              <Check className="w-4 h-4" /> Save Plan
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-7 h-7 animate-spin text-[#047857]" />
        </div>
      ) : (
        <div className="space-y-3">
          {plans.map((p) => (
            <div
              key={p.id}
              className="emerald-glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-white">{p.name}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      p.isActive ? 'bg-[#064E3B] text-white' : 'bg-[#171717] text-[#A1A1AA]'
                    }`}
                  >
                    {p.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  ₹{p.price} / {p.billingPeriod} • Order: {p.displayOrder}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleActive(p)}
                  className="rounded-lg border border-[#A1A1AA]/30 px-3 py-1.5 text-xs font-medium text-[#E5E7EB] hover:border-[#047857]"
                >
                  {p.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="p-2 rounded-lg border border-[#A1A1AA]/30 text-[#E5E7EB] hover:text-white"
                  aria-label="Edit plan"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deletePlan(p.id)}
                  className="p-2 rounded-lg border border-[#A1A1AA]/30 text-rose-400 hover:border-rose-500"
                  aria-label="Delete plan"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminEnquiriesPage() {
  const { addToast } = useToastStore();
  const [enquiries, setEnquiries] = useState<ContactEnquiryDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ enquiries: ContactEnquiryDTO[] }>('/api/admin/enquiries')
      .then((res) => setEnquiries(res.enquiries))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id: string, status: 'new' | 'in_progress' | 'resolved') => {
    await apiRequest(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    addToast({ title: 'Enquiry status updated', type: 'success' });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Contact Enquiries</h1>
      <AdminNav />

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-7 h-7 animate-spin text-[#047857]" />
        </div>
      ) : enquiries.length === 0 ? (
        <div className="emerald-glass rounded-2xl p-10 text-center text-[#A1A1AA]">
          No enquiries received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div key={enq.id} className="emerald-glass rounded-2xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-white">{enq.subject}</h3>
                  <p className="text-xs text-[#A1A1AA]">
                    {enq.name} • {enq.email} {enq.phone ? `• ${enq.phone}` : ''}
                  </p>
                </div>
                <select
                  value={enq.status}
                  onChange={(e) =>
                    updateStatus(enq.id, e.target.value as 'new' | 'in_progress' | 'resolved')
                  }
                  className="rounded-lg border border-[#A1A1AA]/30 bg-[#090909] px-3 py-1.5 text-xs text-white"
                >
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
              <p className="text-sm text-[#E5E7EB]">{enq.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
