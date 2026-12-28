import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Coffee,
  Cpu,
  FileText,
  Layers,
  Link2,
  Loader2,
  Move,
  PenTool,
  Plus,
  PlusCircle,
  Scissors,
  Search,
  Shirt,
  Trash2,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { OrderAttachmentMeta, OrderRecord } from '../../data/siteData';
import {
  ORDER_PRIORITY_META,
  ORDER_PRODUCT_TYPES,
  OrderProductTypeId,
  computeMachineQueueState,
  resolveMachineOperationalStatus,
} from '../../utils/productionWorkflow';

interface NewOrderModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (order: OrderRecord) => void;
  defaultStaffUid?: string;
  defaultMachineId?: string;
}

const PRODUCT_ICON_MAP: Record<OrderProductTypeId, React.FC<{ className?: string }>> = {
  'kupa-baski': Coffee,
  'tisort-dtf': Shirt,
  'uv-baski': Layers,
  'dtf-transfer': Move,
  'lazer-kesim': Scissors,
  'lazer-gravur': PenTool,
  'matbaa-poster': FileText,
  diger: PlusCircle,
};

function getDefaultDueDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
}

interface CustomerOption {
  id: string;
  name: string;
  phone: string;
  email: string;
  channel: 'customer' | 'b2b';
  subtitle: string;
}

export const NewOrderModal: React.FC<NewOrderModalProps> = ({
  open,
  onClose,
  onCreated,
  defaultStaffUid,
  defaultMachineId,
}) => {
  const {
    allUsers,
    machines,
    orders,
    firebaseUser,
    userProfile,
    createWorkflowOrder,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [productType, setProductType] = useState<OrderProductTypeId>('uv-baski');
  const [title, setTitle] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const [priority, setPriority] = useState<'normal' | 'high' | 'urgent'>('normal');
  const [dueDate, setDueDate] = useState<string>(getDefaultDueDate);
  const [notes, setNotes] = useState('');
  const [estimatedTotal, setEstimatedTotal] = useState<string>('');
  const [attachments, setAttachments] = useState<OrderAttachmentMeta[]>([]);
  const [fileUrlInput, setFileUrlInput] = useState('');
  const [showUrlField, setShowUrlField] = useState(false);

  // Customer section (MEVCUT | YENİ)
  const [customerMode, setCustomerMode] = useState<'existing' | 'new'>('existing');
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomerEmail, setNewCustomerEmail] = useState('');
  const [newCustomerChannel, setNewCustomerChannel] = useState<'customer' | 'b2b'>('customer');

  // Staff & Machine
  const [assignedStaffUid, setAssignedStaffUid] = useState<string>('');
  const [assignedMachineId, setAssignedMachineId] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (defaultStaffUid) setAssignedStaffUid(defaultStaffUid);
    if (defaultMachineId) setAssignedMachineId(defaultMachineId);
    setErrorMsg(null);
  }, [open, defaultStaffUid, defaultMachineId]);

  const orderList = useMemo(() => Object.values(orders), [orders]);

  // Build searchable existing customers list from allUsers + recent orders
  const customerOptions = useMemo<CustomerOption[]>(() => {
    const map = new Map<string, CustomerOption>();
    for (const u of allUsers) {
      if (u.role === 'staff' || u.role === 'admin') continue;
      const name = u.companyName?.trim() || u.displayName || u.email;
      const key = `${name.toLowerCase()}-${(u.email || '').toLowerCase()}`;
      map.set(key, {
        id: `u:${u.uid}`,
        name,
        phone: u.phone || '',
        email: u.email || '',
        channel: u.role === 'b2b' || u.b2bStatus === 'approved' ? 'b2b' : 'customer',
        subtitle:
          u.role === 'b2b' || u.b2bStatus === 'approved'
            ? `B2B Bayi · ${u.email}`
            : `Müşteri · ${u.email}`,
      });
    }
    for (const o of orderList) {
      const name = (o.customerName || '').trim();
      if (!name) continue;
      const key = name.toLowerCase();
      if ([...map.values()].some((c) => c.name.toLowerCase() === key)) continue;
      map.set(`o:${key}`, {
        id: `o:${o.code}`,
        name,
        phone: o.customerPhone || '',
        email: o.customerEmail || '',
        channel: o.channel || 'customer',
        subtitle: `Önceki Sipariş (${o.code})`,
      });
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  }, [allUsers, orderList]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customerOptions;
    return customerOptions.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [customerOptions, customerSearch]);

  const selectedCustomer = useMemo(
    () => customerOptions.find((c) => c.id === selectedCustomerId) || null,
    [customerOptions, selectedCustomerId]
  );

  // Build assignable staff list (staff + admin users, with current active job count)
  const staffOptions = useMemo(() => {
    const eligible = allUsers.filter(
      (u) => (u.role === 'staff' && u.staffActive !== false) || u.role === 'admin'
    );
    const list = eligible.map((u) => {
      const activeCount = orderList.filter(
        (o) =>
          o.assignedStaffUid === u.uid &&
          o.status !== 'completed' &&
          o.status !== 'cancelled'
      ).length;
      return {
        uid: u.uid,
        name: u.displayName || u.email,
        title: u.staffTitle || (u.role === 'admin' ? 'Yönetici' : 'Üretim Personeli'),
        activeCount,
      };
    });
    // Guarantee current signed-in operator appears even before allUsers finishes loading
    if (firebaseUser && !list.some((s) => s.uid === firebaseUser.uid)) {
      list.unshift({
        uid: firebaseUser.uid,
        name: userProfile?.displayName || firebaseUser.displayName || firebaseUser.email || 'Aktif Operatör',
        title: userProfile?.staffTitle || 'Operatör',
        activeCount: orderList.filter(
          (o) =>
            o.assignedStaffUid === firebaseUser.uid &&
            o.status !== 'completed' &&
            o.status !== 'cancelled'
        ).length,
      });
    }
    return list;
  }, [allUsers, orderList, firebaseUser, userProfile]);

  const activeProductDef = useMemo(
    () => ORDER_PRODUCT_TYPES.find((p) => p.id === productType) || ORDER_PRODUCT_TYPES[0],
    [productType]
  );

  // Sort machines so recommended machines for the chosen product type come first
  const machineOptions = useMemo(() => {
    return [...machines]
      .map((m) => {
        const recommended = activeProductDef.recommendedMachineIds.includes(m.id);
        const queueState = computeMachineQueueState(m, orderList);
        const liveStatus =
          m.status === 'offline' || m.status === 'maintenance'
            ? m.status
            : queueState.activeJob
              ? 'running'
              : resolveMachineOperationalStatus(m);
        return {
          machine: m,
          recommended,
          liveStatus,
          activeJob: queueState.activeJob,
          queuedCount: queueState.queuedCount,
        };
      })
      .sort((a, b) => Number(b.recommended) - Number(a.recommended));
  }, [machines, activeProductDef, orderList]);

  const selectedMachineMeta = useMemo(
    () => machineOptions.find((mo) => mo.machine.id === assignedMachineId) || null,
    [machineOptions, assignedMachineId]
  );

  if (!open) return null;

  const handleSelectProductType = (nextId: OrderProductTypeId) => {
    setProductType(nextId);
    const def = ORDER_PRODUCT_TYPES.find((p) => p.id === nextId);
    if (def && def.recommendedMachineIds.length > 0) {
      const firstUsable = def.recommendedMachineIds.find((mid) => {
        const m = machines.find((item) => item.id === mid);
        return m && m.status !== 'offline';
      });
      if (firstUsable) setAssignedMachineId(firstUsable);
    }
  };

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const next: OrderAttachmentMeta[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const f = fileList[i];
      if (attachments.length + next.length >= 10) break;
      next.push({
        name: f.name.slice(0, 120),
        sizeKb: Math.max(1, Math.round(f.size / 1024)),
        type: f.type || 'application/octet-stream',
      });
    }
    if (next.length > 0) {
      setAttachments((prev) => [...prev, ...next].slice(0, 10));
    }
  };

  const handleAddUrlAttachment = () => {
    const clean = fileUrlInput.trim();
    if (!clean) return;
    if (attachments.length >= 10) return;
    setAttachments((prev) => [
      ...prev,
      {
        name: clean.split('/').pop()?.slice(0, 80) || 'Tasarım Linki',
        sizeKb: 0,
        type: 'link',
        url: clean.slice(0, 240),
      },
    ]);
    setFileUrlInput('');
    setShowUrlField(false);
  };

  const resetForm = () => {
    setTitle('');
    setQuantity(1);
    setPriority('normal');
    setDueDate(getDefaultDueDate());
    setNotes('');
    setEstimatedTotal('');
    setAttachments([]);
    setFileUrlInput('');
    setShowUrlField(false);
    setSelectedCustomerId('');
    setNewCustomerName('');
    setNewCustomerPhone('');
    setNewCustomerEmail('');
    setCustomerSearch('');
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanTitle = title.trim();
    if (cleanTitle.length < 2) {
      setErrorMsg('Lütfen en az 2 karakterlik bir sipariş başlığı girin.');
      return;
    }

    const customerName =
      customerMode === 'existing'
        ? selectedCustomer?.name || ''
        : newCustomerName.trim();

    if (!customerName) {
      setErrorMsg(
        customerMode === 'existing'
          ? 'Lütfen listeden mevcut bir müşteri seçin veya "YENİ" sekmesine geçin.'
          : 'Lütfen müşteri veya firma adını girin.'
      );
      return;
    }

    if (!assignedMachineId) {
      setErrorMsg('Lütfen siparişin gönderileceği üretim makinesini seçin.');
      return;
    }

    const chosenStaff = staffOptions.find((s) => s.uid === assignedStaffUid) || staffOptions[0];
    const chosenMachine = machines.find((m) => m.id === assignedMachineId);

    setSubmitting(true);
    try {
      const created = await createWorkflowOrder({
        productType,
        title: cleanTitle,
        quantity: Math.max(1, Math.round(Number(quantity) || 1)),
        priority,
        dueDate,
        notes: notes.trim() || undefined,
        attachmentsMeta: attachments,
        customerName,
        customerPhone:
          customerMode === 'existing'
            ? selectedCustomer?.phone || undefined
            : newCustomerPhone.trim() || undefined,
        customerEmail:
          customerMode === 'existing'
            ? selectedCustomer?.email || undefined
            : newCustomerEmail.trim() || undefined,
        channel:
          customerMode === 'existing'
            ? selectedCustomer?.channel || 'customer'
            : newCustomerChannel,
        total: estimatedTotal ? Math.max(0, Number(estimatedTotal) || 0) : 0,
        assignedStaffUid: chosenStaff?.uid,
        assignedStaffName: chosenStaff?.name,
        assignedMachineId: chosenMachine?.id,
        assignedMachineName: chosenMachine?.title,
      });

      if (!created) {
        setErrorMsg('Sipariş oluşturulurken bulut kaydı başarısız oldu. Yetkinizi kontrol edin.');
        return;
      }

      resetForm();
      onCreated?.(created);
      onClose();
    } catch (err) {
      console.error('Yeni sipariş kaydı hatası:', err);
      setErrorMsg('Sipariş kaydedilemedi. Lütfen bağlantınızı kontrol edip tekrar deneyin.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-order-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[1140px] max-h-[94vh] flex flex-col rounded-2xl bg-[#0D1116] text-white border border-white/10 shadow-[0_32px_96px_rgba(0,0,0,0.65)] overflow-hidden"
      >
        {/* Header (matched to siparis.png) */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-5 border-b border-white/[0.07] bg-[#0B0F14]">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(16,185,129,0.2)]">
              <Plus className="w-6 h-6" strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h2
                id="new-order-modal-title"
                className="font-headline text-xl sm:text-2xl font-black italic tracking-wide uppercase text-white leading-none"
              >
                YENİ SİPARİŞ OLUŞTUR
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1.5 truncate">
                Tüm üretim süreçlerini buradan yönetebilirsiniz.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Kapat"
            className="w-10 h-10 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Two-Column Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6">
          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/12 border border-red-500/35 text-red-200 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8">
            {/* LEFT COLUMN: 1. Ürün Tipi Seçimi & 2. Sipariş Bilgileri */}
            <div className="lg:col-span-7 flex flex-col gap-7">
              {/* SECTION 1 */}
              <section className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-emerald-500 text-[#051A13] font-mono text-xs font-black flex items-center justify-center shadow-[0_0_16px_rgba(16,185,129,0.4)]">
                      1
                    </span>
                    <h3 className="text-base font-bold text-white tracking-tight">
                      Ürün Tipi Seçimi
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-400">
                    {activeProductDef.shortLabel}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {ORDER_PRODUCT_TYPES.map((item) => {
                    const Icon = PRODUCT_ICON_MAP[item.id];
                    const selected = productType === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectProductType(item.id)}
                        className={`group relative rounded-2xl p-4 flex flex-col items-center justify-center gap-3 text-center border transition-all duration-200 cursor-pointer min-h-[112px] ${
                          selected
                            ? 'bg-emerald-500/12 border-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.18)]'
                            : 'bg-[#161B22] border-white/[0.08] hover:border-emerald-500/45 hover:bg-[#1B212A]'
                        }`}
                      >
                        {selected && (
                          <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-emerald-400 text-[#041811] flex items-center justify-center">
                            <Check className="w-2.5 h-2.5" strokeWidth={3} />
                          </span>
                        )}
                        <span
                          className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
                            selected
                              ? 'bg-emerald-500/25 text-emerald-300'
                              : 'bg-white/[0.05] text-slate-400 group-hover:text-emerald-300'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <span
                          className={`text-[11px] font-extrabold tracking-wider uppercase leading-tight ${
                            selected ? 'text-white' : 'text-slate-300'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* SECTION 2 */}
              <section className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-500 text-[#051A13] font-mono text-xs font-black flex items-center justify-center shadow-[0_0_16px_rgba(16,185,129,0.4)]">
                    2
                  </span>
                  <h3 className="text-base font-bold text-white tracking-tight">
                    Sipariş Bilgileri
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  <div className="sm:col-span-6">
                    <label className="block text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400 mb-1.5">
                      SİPARİŞ BAŞLIĞI *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Örn: 50 Adet Logo Baskılı Kupa"
                      className="w-full px-4 py-3 rounded-xl bg-[#161B22] border border-white/[0.1] focus:border-emerald-400 focus:outline-none text-sm text-white placeholder:text-slate-500 transition-colors"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400 mb-1.5">
                      ADET ({activeProductDef.defaultUnit})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={1000000}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-4 py-3 rounded-xl bg-[#161B22] border border-white/[0.1] focus:border-emerald-400 focus:outline-none text-sm font-mono tabular-nums text-white transition-colors"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400 mb-1.5">
                      ÖNCELİK
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as 'normal' | 'high' | 'urgent')}
                      className="w-full px-3.5 py-3 rounded-xl bg-[#161B22] border border-white/[0.1] focus:border-emerald-400 focus:outline-none text-sm text-white cursor-pointer"
                    >
                      <option value="normal">{ORDER_PRIORITY_META.normal.label}</option>
                      <option value="high">{ORDER_PRIORITY_META.high.label}</option>
                      <option value="urgent">{ORDER_PRIORITY_META.urgent.label}</option>
                    </select>
                  </div>

                  <div className="sm:col-span-5">
                    <label className="block text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400 mb-1.5">
                      TESLİMAT TARİHİ
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#161B22] border border-white/[0.1] focus:border-emerald-400 focus:outline-none text-sm text-white [color-scheme:dark]"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-7">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400">
                        TASARIM VE DOSYALAR
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowUrlField((v) => !v)}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer"
                      >
                        <Link2 className="w-3 h-3" />
                        <span>Link Ekle</span>
                      </button>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        handleAddFiles(e.target.files);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleAddFiles(e.dataTransfer.files);
                      }}
                      className="w-full py-3 px-4 rounded-xl bg-[#161B22]/70 hover:bg-emerald-500/8 border border-dashed border-white/20 hover:border-emerald-400/70 flex items-center justify-center gap-2 text-sm font-semibold text-slate-200 transition-colors cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-emerald-400" />
                      <span>Dosya Yükle</span>
                      {attachments.length > 0 && (
                        <span className="font-mono text-[11px] text-emerald-400">
                          ({attachments.length})
                        </span>
                      )}
                    </button>
                    {showUrlField && (
                      <div className="mt-2 flex gap-2">
                        <input
                          type="url"
                          value={fileUrlInput}
                          onChange={(e) => setFileUrlInput(e.target.value)}
                          placeholder="https://drive.google.com/..."
                          className="flex-1 px-3 py-2 rounded-lg bg-[#161B22] border border-white/10 text-xs text-white placeholder:text-slate-500"
                        />
                        <button
                          type="button"
                          onClick={handleAddUrlAttachment}
                          className="px-3 py-2 rounded-lg bg-emerald-500 text-[#051A13] text-xs font-bold cursor-pointer"
                        >
                          Ekle
                        </button>
                      </div>
                    )}
                    {attachments.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {attachments.map((att, idx) => (
                          <span
                            key={`${att.name}-${idx}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-[11px] text-slate-200 max-w-full"
                          >
                            <span className="truncate max-w-[160px]">{att.name}</span>
                            {att.sizeKb > 0 && (
                              <span className="font-mono text-[10px] text-slate-400">
                                {att.sizeKb}KB
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setAttachments((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="text-slate-400 hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="sm:col-span-9">
                    <label className="block text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400 mb-1.5">
                      SİPARİŞ NOTLARI
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Özel üretim talimatları, renk kodları vb..."
                      className="w-full px-4 py-3 rounded-xl bg-[#161B22] border border-white/[0.1] focus:border-emerald-400 focus:outline-none text-sm text-white placeholder:text-slate-500 resize-none transition-colors"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400 mb-1.5">
                      TAHMİNİ TUTAR (₺)
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={estimatedTotal}
                      onChange={(e) => setEstimatedTotal(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#161B22] border border-white/[0.1] focus:border-emerald-400 focus:outline-none text-sm font-mono tabular-nums text-white placeholder:text-slate-500 transition-colors"
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN: 3. Müşteri Bilgileri & 4. Personel & Makine */}
            <div className="lg:col-span-5 flex flex-col gap-7">
              {/* SECTION 3 */}
              <section className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-[#0098E5] text-white font-mono text-xs font-black flex items-center justify-center shadow-[0_0_16px_rgba(0,152,229,0.45)]">
                      3
                    </span>
                    <h3 className="text-base font-bold text-white tracking-tight">
                      Müşteri Bilgileri
                    </h3>
                  </div>

                  {/* MEVCUT | YENİ Toggle */}
                  <div className="inline-flex p-1 rounded-xl bg-[#161B22] border border-white/[0.1]">
                    <button
                      type="button"
                      onClick={() => setCustomerMode('existing')}
                      className={`px-3 py-1 rounded-lg text-[10px] font-extrabold tracking-wider uppercase transition-all cursor-pointer ${
                        customerMode === 'existing'
                          ? 'bg-[#0098E5] text-white shadow-[0_0_14px_rgba(0,152,229,0.5)]'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      MEVCUT
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerMode('new')}
                      className={`px-3 py-1 rounded-lg text-[10px] font-extrabold tracking-wider uppercase transition-all cursor-pointer ${
                        customerMode === 'new'
                          ? 'bg-[#0098E5] text-white shadow-[0_0_14px_rgba(0,152,229,0.5)]'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      YENİ
                    </button>
                  </div>
                </div>

                {customerMode === 'existing' ? (
                  <div className="flex flex-col gap-2.5">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        placeholder="Müşteri veya firma ara..."
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#161B22] border border-white/[0.1] focus:border-[#0098E5] focus:outline-none text-sm text-white placeholder:text-slate-500"
                      />
                    </div>
                    <div className="max-h-[160px] overflow-y-auto rounded-xl bg-[#161B22] border border-white/[0.08] divide-y divide-white/[0.06]">
                      {filteredCustomers.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-400">
                          Kayıtlı müşteri bulunamadı.{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setCustomerMode('new');
                              setNewCustomerName(customerSearch);
                            }}
                            className="text-[#38BDF8] font-semibold underline cursor-pointer"
                          >
                            Yeni müşteri olarak ekle
                          </button>
                        </div>
                      ) : (
                        filteredCustomers.map((c) => {
                          const active = selectedCustomerId === c.id;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setSelectedCustomerId(c.id)}
                              className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#0098E5]/18 text-white'
                                  : 'hover:bg-white/[0.04] text-slate-200'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold truncate">{c.name}</p>
                                <p className="text-[11px] text-slate-400 truncate">
                                  {c.subtitle}
                                  {c.phone ? ` · ${c.phone}` : ''}
                                </p>
                              </div>
                              {active && (
                                <Check className="w-4 h-4 text-[#38BDF8] shrink-0" />
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#161B22] border border-white/[0.08]">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400 mb-1">
                        Müşteri / Firma Adı *
                      </label>
                      <input
                        type="text"
                        value={newCustomerName}
                        onChange={(e) => setNewCustomerName(e.target.value)}
                        placeholder="Örn: Karadeniz Teknoloji A.Ş."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D1116] border border-white/[0.1] focus:border-[#0098E5] focus:outline-none text-sm text-white placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400 mb-1">
                        Telefon
                      </label>
                      <input
                        type="tel"
                        value={newCustomerPhone}
                        onChange={(e) => setNewCustomerPhone(e.target.value)}
                        placeholder="05XX XXX XX XX"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D1116] border border-white/[0.1] focus:border-[#0098E5] focus:outline-none text-sm text-white placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400 mb-1">
                        Kanal
                      </label>
                      <select
                        value={newCustomerChannel}
                        onChange={(e) =>
                          setNewCustomerChannel(e.target.value as 'customer' | 'b2b')
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-[#0D1116] border border-white/[0.1] focus:border-[#0098E5] focus:outline-none text-sm text-white cursor-pointer"
                      >
                        <option value="customer">Bireysel Müşteri</option>
                        <option value="b2b">B2B Kurumsal Bayi</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400 mb-1">
                        E-posta (Opsiyonel)
                      </label>
                      <input
                        type="email"
                        value={newCustomerEmail}
                        onChange={(e) => setNewCustomerEmail(e.target.value)}
                        placeholder="musteri@firma.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D1116] border border-white/[0.1] focus:border-[#0098E5] focus:outline-none text-sm text-white placeholder:text-slate-500"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* SECTION 4 */}
              <section className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#8B5CF6] text-white font-mono text-xs font-black flex items-center justify-center shadow-[0_0_16px_rgba(139,92,246,0.45)]">
                    4
                  </span>
                  <h3 className="text-base font-bold text-white tracking-tight">
                    Personel &amp; Makine
                  </h3>
                </div>

                <div className="flex flex-col gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400 mb-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-[#A78BFA]" />
                      <span>SORUMLU PERSONEL</span>
                    </label>
                    <select
                      value={assignedStaffUid || staffOptions[0]?.uid || ''}
                      onChange={(e) => setAssignedStaffUid(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#161B22] border border-white/[0.1] focus:border-[#8B5CF6] focus:outline-none text-sm text-white cursor-pointer"
                    >
                      {staffOptions.map((s) => (
                        <option key={s.uid} value={s.uid}>
                          {s.name} — {s.title} ({s.activeCount} aktif iş)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.12em] uppercase text-slate-400 mb-1.5">
                      <Cpu className="w-3.5 h-3.5 text-[#A78BFA]" />
                      <span>ÜRETİM MAKİNESİ *</span>
                    </label>
                    <select
                      required
                      value={assignedMachineId}
                      onChange={(e) => setAssignedMachineId(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#161B22] border border-white/[0.1] focus:border-[#8B5CF6] focus:outline-none text-sm text-white cursor-pointer"
                    >
                      <option value="">Makine Seçin</option>
                      {machineOptions.map(({ machine, recommended, liveStatus, queuedCount }) => {
                        const statusLabel =
                          liveStatus === 'running'
                            ? `Baskıda · ${queuedCount} iş sırada`
                            : liveStatus === 'maintenance'
                              ? 'Bakımda'
                              : liveStatus === 'offline'
                                ? 'Devre Dışı'
                                : 'Boşta (Hemen Başlar)';
                        return (
                          <option
                            key={machine.id}
                            value={machine.id}
                            disabled={liveStatus === 'offline'}
                          >
                            {recommended ? '★ ' : ''}
                            {machine.title} — {statusLabel}
                          </option>
                        );
                      })}
                    </select>

                    {/* Live assignment preview */}
                    {selectedMachineMeta && (
                      <div
                        className={`mt-3 p-3.5 rounded-xl border text-xs flex flex-col gap-1.5 ${
                          selectedMachineMeta.liveStatus === 'idle'
                            ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
                            : selectedMachineMeta.liveStatus === 'maintenance'
                              ? 'bg-amber-500/10 border-amber-500/35 text-amber-200'
                              : 'bg-sky-500/10 border-sky-500/35 text-sky-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold">
                            {selectedMachineMeta.liveStatus === 'idle'
                              ? 'Hemen Basılan İş Olarak Atanacak'
                              : selectedMachineMeta.liveStatus === 'maintenance'
                                ? 'Makine Bakımda — Kuyruğa Alınacak'
                                : 'Sıradaki İş Kuyruğuna Eklenecek'}
                          </span>
                          <span className="font-mono text-[10px] uppercase opacity-90">
                            {selectedMachineMeta.recommended ? 'Önerilen Hat' : 'Manuel Seçim'}
                          </span>
                        </div>
                        {selectedMachineMeta.activeJob && (
                          <p className="text-[11px] opacity-85">
                            Şu an basılan: <strong>{selectedMachineMeta.activeJob.orderCode}</strong>{' '}
                            ({selectedMachineMeta.activeJob.maskedClient})
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="px-5 sm:px-7 py-4 border-t border-white/[0.07] bg-[#0B0F14] flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-slate-400 hidden sm:block">
            Eklenen iş, seçilen makinenin <strong className="text-slate-200">Üretim Parkuru</strong>{' '}
            canlı durum paneline otomatik yansır (müşteri adı KVKK uyumlu maskelenir).
          </p>
          <div className="flex items-center gap-2.5 ml-auto w-full sm:w-auto justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-sm font-semibold text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-[#031912] text-sm font-extrabold shadow-[0_8px_28px_rgba(16,185,129,0.3)] transition-all cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Kaydediliyor...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" strokeWidth={3} />
                  <span>Siparişi Oluştur ve Makineye Gönder</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
