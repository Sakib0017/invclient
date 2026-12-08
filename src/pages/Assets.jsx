import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Boxes,
  CheckCircle2,
  Download,
  Eye,
  FilterX,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { apiError } from '../lib/api';
import { useApi, useDebounce } from '../lib/useApi';
import {
  ASSET_CATEGORY_META,
  ASSET_CATEGORY_OPTIONS,
  ASSET_STATUS_OPTIONS,
  CONDITION_OPTIONS,
  ROOM_TYPE_LABELS,
} from '../lib/constants';
import {
  classNames,
  currency,
  downloadCsv,
  fileStamp,
  formatDate,
  toDateInput,
} from '../lib/utils';
import { AssetCategoryIcon } from '../components/CategoryIcon';
import { AssetStatusBadge, ConditionBadge } from '../components/Badges';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import StatCard from '../components/StatCard';
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Select,
  Skeleton,
  Textarea,
} from '../components/ui';

function warrantyTone(asset) {
  if (!asset.warrantyExpiry) return { text: '—', className: 'text-slate-400' };
  const date = new Date(asset.warrantyExpiry);
  const days = Math.ceil((date.getTime() - Date.now()) / 86400000);
  if (days < 0) return { text: 'Expired', className: 'font-semibold text-rose-600' };
  if (days <= 60)
    return { text: `${formatDate(date)} · ${days}d`, className: 'font-semibold text-amber-600' };
  return { text: formatDate(date), className: 'text-slate-500' };
}

function AssetFormModal({ open, onClose, asset, wings, rooms, users, onSaved }) {
  const toast = useToast();
  const isEdit = Boolean(asset);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm({
      assetTag: asset?.assetTag || '',
      name: asset?.name || '',
      category: asset?.category || 'desktop',
      brand: asset?.brand || '',
      model: asset?.model || '',
      serialNumber: asset?.serialNumber || '',
      status: asset?.status || 'in_use',
      condition: asset?.condition || 'good',
      purchaseDate: toDateInput(asset?.purchaseDate),
      warrantyExpiry: toDateInput(asset?.warrantyExpiry),
      price: asset?.price ?? '',
      wing: asset?.wing?._id || asset?.wing || '',
      room: asset?.room || '',
      assignedTo: asset?.assignedTo?._id || asset?.assignedTo || '',
      specs: asset?.specs || '',
      notes: asset?.notes || '',
    });
  }, [open, asset]);

  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const roomOptions = useMemo(
    () => rooms.filter((room) => String(room.wing?._id || room.wing) === String(form.wing)),
    [rooms, form.wing]
  );

  const handleWingChange = (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, wing: value, room: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.name?.trim()) {
      setError('Asset name is required.');
      return;
    }
    if (!form.wing) {
      setError('Please select a wing.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: form.price === '' ? 0 : Number(form.price),
        assignedTo: form.assignedTo || null,
        purchaseDate: form.purchaseDate || null,
        warrantyExpiry: form.warrantyExpiry || null,
      };
      if (isEdit) {
        await api.patch(`/assets/${asset._id}`, payload);
        toast.success('Asset updated successfully.');
      } else {
        await api.post('/assets', payload);
        toast.success('Asset added to the register.');
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit asset' : 'Add new asset'}
      subtitle={isEdit ? asset.assetTag : 'Register a new ICT equipment item'}
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            {isEdit ? 'Save changes' : 'Add asset'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Asset name" htmlFor="assetName" required className="sm:col-span-2">
            <Input
              id="assetName"
              value={form.name || ''}
              onChange={update('name')}
              placeholder="Example: Dell OptiPlex 7010 Desktop"
            />
          </Field>

          <Field
            label="Asset tag"
            htmlFor="assetTag"
            hint={isEdit ? undefined : 'Leave blank to generate automatically (ICT-YEAR-0001).'}
          >
            <Input
              id="assetTag"
              value={form.assetTag || ''}
              onChange={update('assetTag')}
              placeholder="ICT-2026-0001"
              className="font-mono uppercase"
            />
          </Field>

          <Field label="Category" htmlFor="assetCategory" required>
            <Select id="assetCategory" value={form.category || ''} onChange={update('category')}>
              {ASSET_CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Brand" htmlFor="brand">
            <Input id="brand" value={form.brand || ''} onChange={update('brand')} placeholder="Dell" />
          </Field>
          <Field label="Model" htmlFor="model">
            <Input
              id="model"
              value={form.model || ''}
              onChange={update('model')}
              placeholder="OptiPlex 7010"
            />
          </Field>

          <Field label="Serial number" htmlFor="serialNumber">
            <Input
              id="serialNumber"
              value={form.serialNumber || ''}
              onChange={update('serialNumber')}
              placeholder="SN-2026-00001"
            />
          </Field>

          <Field label="Purchase price (BDT)" htmlFor="price">
            <Input
              id="price"
              type="number"
              min="0"
              value={form.price ?? ''}
              onChange={update('price')}
              placeholder="72000"
            />
          </Field>

          <Field label="Status" htmlFor="assetStatus">
            <Select id="assetStatus" value={form.status || ''} onChange={update('status')}>
              {ASSET_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Condition" htmlFor="condition">
            <Select id="condition" value={form.condition || ''} onChange={update('condition')}>
              {CONDITION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Wing" htmlFor="assetWing" required>
            <Select id="assetWing" value={form.wing || ''} onChange={handleWingChange}>
              <option value="">Select a wing</option>
              {wings.map((wing) => (
                <option key={wing._id} value={wing._id}>
                  {wing.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Room" htmlFor="assetRoom">
            <Select id="assetRoom" value={form.room || ''} onChange={update('room')} disabled={!form.wing}>
              <option value="">Unassigned room</option>
              {roomOptions.map((room) => (
                <option key={room._id} value={room.roomNumber}>
                  {room.roomNumber} · {ROOM_TYPE_LABELS[room.type] || room.type}
                </option>
              ))}
              {form.room && !roomOptions.some((room) => room.roomNumber === form.room) && (
                <option value={form.room}>{form.room}</option>
              )}
            </Select>
          </Field>

          <Field label="Assigned employee" htmlFor="assignedTo">
            <Select id="assignedTo" value={form.assignedTo || ''} onChange={update('assignedTo')}>
              <option value="">Unassigned</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name} — {user.designation || user.role}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Purchase date" htmlFor="purchaseDate">
            <Input
              id="purchaseDate"
              type="date"
              value={form.purchaseDate || ''}
              onChange={update('purchaseDate')}
            />
          </Field>
          <Field label="Warranty expiry" htmlFor="warrantyExpiry">
            <Input
              id="warrantyExpiry"
              type="date"
              value={form.warrantyExpiry || ''}
              onChange={update('warrantyExpiry')}
            />
          </Field>

          <Field label="Specifications" htmlFor="specs" className="sm:col-span-2">
            <Textarea
              id="specs"
              value={form.specs || ''}
              onChange={update('specs')}
              placeholder="Intel Core i5, 16GB RAM, 512GB SSD…"
              rows={2}
            />
          </Field>
          <Field label="Notes" htmlFor="assetNotes" className="sm:col-span-2">
            <Textarea
              id="assetNotes"
              value={form.notes || ''}
              onChange={update('notes')}
              placeholder="Any maintenance notes or remarks…"
              rows={2}
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

function AssetViewModal({ open, onClose, asset }) {
  if (!asset) return null;
  const warranty = warrantyTone(asset);
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={asset.name}
      subtitle={asset.assetTag}
      size="lg"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <AssetCategoryIcon category={asset.category} size="lg" />
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {ASSET_CATEGORY_META[asset.category]?.label || asset.category}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {[asset.brand, asset.model].filter(Boolean).join(' ') || 'No model details'}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <AssetStatusBadge status={asset.status} />
            <ConditionBadge condition={asset.condition} />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ['Wing', asset.wing?.name || '—'],
            ['Room', asset.room || '—'],
            ['Serial number', asset.serialNumber || '—'],
            ['Assigned to', asset.assignedTo?.name || 'Unassigned'],
            ['Purchase date', formatDate(asset.purchaseDate)],
            ['Warranty', warranty.text],
            ['Purchase price', currency(asset.price)],
            ['Condition', asset.condition || '—'],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-50 px-3.5 py-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {label}
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-800">{value}</p>
            </div>
          ))}
        </div>

        {asset.specs && (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Specifications
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-600">{asset.specs}</p>
          </div>
        )}
        {asset.notes && (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Notes
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-600">{asset.notes}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default function Assets() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [wing, setWing] = useState(searchParams.get('wing') || '');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [condition, setCondition] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);
  const canManage = ['admin', 'technician'].includes(user.role);
  const canCreate = user.role === 'admin';
  const canDelete = user.role === 'admin';

  const query = useMemo(() => {
    const params = new URLSearchParams({ page: String(page), limit: '12', sort: '-createdAt' });
    if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
    if (wing) params.set('wing', wing);
    if (category) params.set('category', category);
    if (status) params.set('status', status);
    if (condition) params.set('condition', condition);
    return `/assets?${params.toString()}`;
  }, [page, debouncedSearch, wing, category, status, condition]);

  const { data, loading, error, reload } = useApi(query);
  const { data: summaryData, reload: reloadSummary } = useApi('/assets/summary');
  const { data: wingData } = useApi('/wings');
  const { data: roomData } = useApi('/rooms');
  const { data: userData } = useApi('/users?limit=200', { enabled: canManage });

  const items = data?.items || [];
  const summary = summaryData || {};
  const wings = wingData?.items || [];
  const rooms = roomData?.items || [];
  const users = userData?.items || [];

  const activeFilters = Boolean(search || wing || category || status || condition);

  const resetFilters = () => {
    setSearch('');
    setWing('');
    setCategory('');
    setStatus('');
    setCondition('');
    setPage(1);
  };

  const setFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const refreshAll = () => {
    reload();
    reloadSummary();
  };

  const openCreate = () => {
    setSelected(null);
    setModal('create');
  };

  const openEdit = (asset) => {
    setSelected(asset);
    setModal('edit');
  };

  const openView = (asset) => {
    setSelected(asset);
    setModal('view');
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/assets/${deleteTarget._id}`);
      toast.success('Asset deleted from the register.');
      setDeleteTarget(null);
      refreshAll();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams({ limit: '500', sort: 'assetTag' });
      if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
      if (wing) params.set('wing', wing);
      if (category) params.set('category', category);
      if (status) params.set('status', status);
      if (condition) params.set('condition', condition);
      const { data: result } = await api.get(`/assets?${params.toString()}`);
      downloadCsv(
        `ict-assets-${fileStamp()}.csv`,
        [
          'Asset Tag',
          'Name',
          'Category',
          'Brand',
          'Model',
          'Serial Number',
          'Status',
          'Condition',
          'Wing',
          'Room',
          'Assigned To',
          'Purchase Date',
          'Warranty Expiry',
          'Price',
        ],
        result.items.map((asset) => [
          asset.assetTag,
          asset.name,
          ASSET_CATEGORY_META[asset.category]?.label || asset.category,
          asset.brand,
          asset.model,
          asset.serialNumber,
          asset.status,
          asset.condition,
          asset.wing?.name,
          asset.room,
          asset.assignedTo?.name || 'Unassigned',
          asset.purchaseDate ? new Date(asset.purchaseDate).toISOString() : '',
          asset.warrantyExpiry ? new Date(asset.warrantyExpiry).toISOString() : '',
          asset.price,
        ])
      );
      toast.success(`${result.items.length} assets exported.`);
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Asset Register"
        subtitle="Room-wise, employee-wise and wing-wise visibility of every ICT asset."
        actions={
          <>
            <Button variant="secondary" onClick={handleExport} loading={exporting}>
              <Download className="h-4 w-4" />
              Export
            </Button>
            {canCreate && (
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" />
                Add asset
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total assets"
          value={summary.total || 0}
          hint="Across all seven wings"
          icon={Boxes}
          tone="brand"
        />
        <StatCard
          label="In use"
          value={summary.byStatus?.in_use || 0}
          hint="Assigned and operational"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Under repair"
          value={summary.byStatus?.under_repair || 0}
          hint="Currently with the ICT team"
          icon={Wrench}
          tone="amber"
        />
        <StatCard
          label="In stock"
          value={summary.byStatus?.in_stock || 0}
          hint={`${summary.warrantyExpiring || 0} warranties expiring soon`}
          icon={Package}
          tone="sky"
        />
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center">
          <div className="relative lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setFilter(setSearch, event.target.value)}
              placeholder="Search tag, name, serial or room…"
              className="pl-9"
              aria-label="Search assets"
            />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
            <Select
              value={wing}
              onChange={(event) => setFilter(setWing, event.target.value)}
              aria-label="Filter assets by wing"
            >
              <option value="">All wings</option>
              {wings.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </Select>
            <Select
              value={category}
              onChange={(event) => setFilter(setCategory, event.target.value)}
              aria-label="Filter assets by category"
            >
              <option value="">All categories</option>
              {ASSET_CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Select
              value={status}
              onChange={(event) => setFilter(setStatus, event.target.value)}
              aria-label="Filter assets by status"
            >
              <option value="">All statuses</option>
              {ASSET_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Select
              value={condition}
              onChange={(event) => setFilter(setCondition, event.target.value)}
              aria-label="Filter assets by condition"
            >
              <option value="">Any condition</option>
              {CONDITION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
          {activeFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <FilterX className="h-4 w-4" /> Reset
            </Button>
          )}
        </div>

        {error ? (
          <EmptyState
            icon={RefreshCw}
            title="Could not load assets"
            message={error}
            action={<Button onClick={reload}>Try again</Button>}
          />
        ) : loading && !data ? (
          <div className="space-y-4 p-5">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="mt-2 h-3 w-1/4" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Boxes}
            title="No assets found"
            message={
              activeFilters
                ? 'No assets match the selected filters.'
                : 'The asset register is empty. Add the first ICT asset.'
            }
            action={
              activeFilters ? (
                <Button variant="secondary" onClick={resetFilters}>
                  Clear filters
                </Button>
              ) : canCreate ? (
                <Button onClick={openCreate}>
                  <Plus className="h-4 w-4" /> Add asset
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px]">
                <thead className="table-head">
                  <tr>
                    <th className="px-5 py-3">Asset</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Location</th>
                    <th className="px-5 py-3">Assigned to</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Condition</th>
                    <th className="px-5 py-3">Warranty</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((asset) => {
                    const warranty = warrantyTone(asset);
                    return (
                      <tr
                        key={asset._id}
                        onClick={() => openView(asset)}
                        className="cursor-pointer transition hover:bg-slate-50/80"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <AssetCategoryIcon category={asset.category} size="sm" />
                            <div className="min-w-0">
                              <p className="max-w-[250px] truncate text-sm font-medium text-slate-900">
                                {asset.name}
                              </p>
                              <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                                {asset.assetTag}
                                {asset.serialNumber ? ` · ${asset.serialNumber}` : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600">
                          {ASSET_CATEGORY_META[asset.category]?.label || asset.category}
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-xs font-medium text-slate-700">
                            {asset.wing?.code || '—'}
                          </p>
                          <p className="text-[10px] text-slate-400">{asset.room || 'No room'}</p>
                        </td>
                        <td className="px-5 py-4">
                          {asset.assignedTo ? (
                            <div className="flex items-center gap-2">
                              <Avatar
                                name={asset.assignedTo.name}
                                color={asset.assignedTo.avatarColor}
                                size="xs"
                              />
                              <span className="max-w-[120px] truncate text-xs text-slate-600">
                                {asset.assignedTo.name}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">Unassigned</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <AssetStatusBadge status={asset.status} />
                        </td>
                        <td className="px-5 py-4">
                          <ConditionBadge condition={asset.condition} />
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-xs ${warranty.className}`}>{warranty.text}</span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                openView(asset);
                              }}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                              title="View asset"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            {canManage && (
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  openEdit(asset);
                                }}
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-50 hover:text-brand-600"
                                title="Edit asset"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setDeleteTarget(asset);
                                }}
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                                title="Delete asset"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.page}
              pages={data.pages}
              total={data.total}
              limit={data.limit}
              onPage={setPage}
            />
          </>
        )}
      </Card>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {(Object.entries(summary.byCategory || {}) || [])
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([key, value]) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3"
            >
              <span className="text-xs text-slate-500">
                {ASSET_CATEGORY_META[key]?.label || key}
              </span>
              <span className="text-sm font-semibold text-slate-800">{value}</span>
            </div>
          ))}
      </div>

      <AssetFormModal
        open={modal === 'create' || modal === 'edit'}
        onClose={() => setModal(null)}
        asset={modal === 'edit' ? selected : null}
        wings={wings}
        rooms={rooms}
        users={users}
        onSaved={refreshAll}
      />

      <AssetViewModal
        open={modal === 'view'}
        onClose={() => setModal(null)}
        asset={selected}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this asset?"
        message={`${deleteTarget?.name || 'This asset'} will be permanently removed from the register. Assets linked to requisitions cannot be deleted.`}
        confirmLabel="Delete asset"
        danger
        loading={deleting}
      />
    </div>
  );
}
