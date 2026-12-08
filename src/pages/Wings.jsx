import { useEffect, useMemo, useState } from 'react';
import {
  Boxes,
  Building2,
  ClipboardList,
  DoorOpen,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { apiError } from '../lib/api';
import { useApi } from '../lib/useApi';
import { ROOM_TYPES, ROOM_TYPE_LABELS, WING_COLORS } from '../lib/constants';
import { classNames } from '../lib/utils';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import {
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

function WingFormModal({ open, onClose, wing, onSaved }) {
  const toast = useToast();
  const isEdit = Boolean(wing);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm({
      name: wing?.name || '',
      code: wing?.code || '',
      floor: wing?.floor || '',
      head: wing?.head || '',
      description: wing?.description || '',
      color: wing?.color || WING_COLORS[0],
      order: wing?.order ?? 0,
    });
  }, [open, wing]);

  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async () => {
    setError('');
    if (!form.name?.trim() || !form.code?.trim()) {
      setError('Wing name and code are required.');
      return;
    }
    setLoading(true);
    try {
      if (isEdit) {
        await api.patch(`/wings/${wing._id}`, form);
        toast.success('Wing updated.');
      } else {
        await api.post('/wings', form);
        toast.success('Wing created.');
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
      title={isEdit ? 'Edit wing' : 'Add wing'}
      subtitle={isEdit ? wing.name : 'Create a new organisational wing'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            {isEdit ? 'Save changes' : 'Create wing'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Wing name" htmlFor="wingName" required className="sm:col-span-2">
            <Input
              id="wingName"
              value={form.name || ''}
              onChange={update('name')}
              placeholder="Example: Human Resources Wing"
            />
          </Field>
          <Field label="Wing code" htmlFor="wingCode" required>
            <Input
              id="wingCode"
              value={form.code || ''}
              onChange={update('code')}
              placeholder="HR"
              maxLength={8}
              className="uppercase"
            />
          </Field>
          <Field label="Floor" htmlFor="wingFloor">
            <Input
              id="wingFloor"
              value={form.floor || ''}
              onChange={update('floor')}
              placeholder="2nd Floor"
            />
          </Field>
          <Field label="Wing head" htmlFor="wingHead">
            <Input
              id="wingHead"
              value={form.head || ''}
              onChange={update('head')}
              placeholder="Name of the wing head"
            />
          </Field>
          <Field label="Display order" htmlFor="wingOrder">
            <Input
              id="wingOrder"
              type="number"
              value={form.order ?? 0}
              onChange={update('order')}
            />
          </Field>
        </div>

        <div>
          <p className="label">Accent colour</p>
          <div className="flex flex-wrap items-center gap-2">
            {WING_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, color }))}
                className={classNames(
                  'h-8 w-8 rounded-full ring-2 ring-offset-2 transition',
                  form.color === color ? 'ring-slate-900' : 'ring-transparent'
                )}
                style={{ backgroundColor: color }}
                aria-label={`Select colour ${color}`}
              />
            ))}
            <input
              type="color"
              value={form.color || '#4f46e5'}
              onChange={update('color')}
              className="h-8 w-10 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
              title="Custom colour"
            />
          </div>
        </div>

        <Field label="Description" htmlFor="wingDescription">
          <Textarea
            id="wingDescription"
            value={form.description || ''}
            onChange={update('description')}
            placeholder="Short description of this wing's responsibilities…"
            rows={3}
          />
        </Field>
      </div>
    </Modal>
  );
}

function RoomFormModal({ open, onClose, wing, wings, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm({
      roomNumber: '',
      wing: wing?._id || '',
      floor: wing?.floor || '',
      type: 'office',
      capacity: 0,
      notes: '',
    });
  }, [open, wing]);

  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async () => {
    setError('');
    if (!form.roomNumber?.trim() || !form.wing) {
      setError('Room number and wing are required.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/rooms', form);
      toast.success(`Room ${form.roomNumber} added.`);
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
      title="Add room"
      subtitle={wing ? `Add a room to ${wing.name}` : 'Add a room to a wing'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            Add room
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Room number" htmlFor="roomNumber" required>
            <Input
              id="roomNumber"
              value={form.roomNumber || ''}
              onChange={update('roomNumber')}
              placeholder="HR-204"
            />
          </Field>
          <Field label="Wing" htmlFor="roomWing" required>
            <Select id="roomWing" value={form.wing || ''} onChange={update('wing')}>
              <option value="">Select a wing</option>
              {wings.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Floor" htmlFor="roomFloor">
            <Input
              id="roomFloor"
              value={form.floor || ''}
              onChange={update('floor')}
              placeholder="2nd Floor"
            />
          </Field>
          <Field label="Room type" htmlFor="roomType">
            <Select id="roomType" value={form.type || ''} onChange={update('type')}>
              {ROOM_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Capacity" htmlFor="roomCapacity">
            <Input
              id="roomCapacity"
              type="number"
              min="0"
              value={form.capacity ?? 0}
              onChange={update('capacity')}
            />
          </Field>
          <Field label="Notes" htmlFor="roomNotes">
            <Input
              id="roomNotes"
              value={form.notes || ''}
              onChange={update('notes')}
              placeholder="Optional"
            />
          </Field>
        </div>
      </div>
    </Modal>
  );
}

export default function Wings() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user.role === 'admin';

  const { data: wingData, loading, error, reload: reloadWings } = useApi('/wings');
  const { data: roomData, reload: reloadRooms } = useApi('/rooms');

  const [wingModal, setWingModal] = useState(null);
  const [selectedWing, setSelectedWing] = useState(null);
  const [roomWing, setRoomWing] = useState(null);
  const [deleteWing, setDeleteWing] = useState(null);
  const [deleteRoom, setDeleteRoom] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const wings = wingData?.items || [];
  const rooms = roomData?.items || [];

  const roomsByWing = useMemo(() => {
    const map = {};
    rooms.forEach((room) => {
      const key = String(room.wing?._id || room.wing);
      if (!map[key]) map[key] = [];
      map[key].push(room);
    });
    return map;
  }, [rooms]);

  const totals = useMemo(
    () => ({
      wings: wings.length,
      rooms: rooms.length,
      assets: wings.reduce((sum, item) => sum + (item.assetCount || 0), 0),
      open: wings.reduce((sum, item) => sum + (item.openTicketCount || 0), 0),
    }),
    [wings, rooms.length]
  );

  const refreshAll = () => {
    reloadWings();
    reloadRooms();
  };

  const handleDeleteWing = async () => {
    setDeleting(true);
    try {
      await api.delete(`/wings/${deleteWing._id}`);
      toast.success('Wing deleted.');
      setDeleteWing(null);
      refreshAll();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteRoom = async () => {
    setDeleting(true);
    try {
      await api.delete(`/rooms/${deleteRoom._id}`);
      toast.success(`Room ${deleteRoom.roomNumber} deleted.`);
      setDeleteRoom(null);
      refreshAll();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setDeleting(false);
    }
  };

  if (loading && !wingData) {
    return (
      <div className="page-shell">
        <Skeleton className="h-9 w-64" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-72 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <PageHeader
        title="Wings & Rooms"
        subtitle="Seven wings, each with rooms, assets and employees. Keep the physical structure of the organisation in sync."
        actions={
          isAdmin && (
            <Button
              onClick={() => {
                setSelectedWing(null);
                setWingModal('create');
              }}
            >
              <Plus className="h-4 w-4" />
              Add wing
            </Button>
          )
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Wings" value={totals.wings} hint="Organisational units" icon={Building2} tone="brand" />
        <StatCard label="Rooms" value={totals.rooms} hint="Registered locations" icon={DoorOpen} tone="violet" />
        <StatCard label="Assets" value={totals.assets} hint="Tracked ICT equipment" icon={Boxes} tone="sky" />
        <StatCard label="Open requests" value={totals.open} hint="Across all wings" icon={ClipboardList} tone="amber" />
      </div>

      {error ? (
        <Card className="mt-5">
          <EmptyState
            icon={RefreshCw}
            title="Could not load wings"
            message={error}
            action={<Button onClick={reloadWings}>Try again</Button>}
          />
        </Card>
      ) : (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {wings.map((wing) => {
            const wingRooms = roomsByWing[String(wing._id)] || [];
            return (
              <Card key={wing._id} className="overflow-hidden">
                <div className="h-1.5 w-full" style={{ backgroundColor: wing.color }} />
                <div className="p-5">
                  <div className="flex items-start gap-3">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                      style={{ backgroundColor: wing.color }}
                    >
                      <Building2 className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-slate-900">{wing.name}</h3>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
                          {wing.code}
                        </span>
                      </div>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {wing.floor || 'Floor not set'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3 w-3" /> {wing.head || 'Head not set'}
                        </span>
                      </p>
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedWing(wing);
                            setWingModal('edit');
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-50 hover:text-brand-600"
                          title="Edit wing"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteWing(wing)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete wing"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {wing.description && (
                    <p className="mt-3 text-xs leading-5 text-slate-500">{wing.description}</p>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      ['Assets', wing.assetCount || 0],
                      ['Employees', wing.employeeCount || 0],
                      ['Rooms', wing.roomCount || 0],
                      ['Open', wing.openTicketCount || 0],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-lg bg-slate-50 px-2.5 py-2 text-center">
                        <p className="text-base font-bold text-slate-900">{value}</p>
                        <p className="text-[10px] text-slate-400">{label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Rooms
                      </p>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setRoomWing(wing);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
                        >
                          <Plus className="h-3 w-3" /> Add room
                        </button>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {wingRooms.map((room) => (
                        <span
                          key={room._id}
                          className="group inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600"
                          title={ROOM_TYPE_LABELS[room.type] || room.type}
                        >
                          <span className="font-mono font-medium">{room.roomNumber}</span>
                          <span className="text-[9px] text-slate-400">
                            {ROOM_TYPE_LABELS[room.type] || room.type}
                          </span>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => setDeleteRoom(room)}
                              className="ml-0.5 rounded p-0.5 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500"
                              title="Delete room"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </span>
                      ))}
                      {!wingRooms.length && (
                        <span className="text-[11px] text-slate-400">No rooms added yet.</span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <WingFormModal
        open={Boolean(wingModal)}
        onClose={() => setWingModal(null)}
        wing={wingModal === 'edit' ? selectedWing : null}
        onSaved={refreshAll}
      />

      <RoomFormModal
        open={Boolean(roomWing)}
        onClose={() => setRoomWing(null)}
        wing={roomWing}
        wings={wings}
        onSaved={refreshAll}
      />

      <ConfirmDialog
        open={Boolean(deleteWing)}
        onClose={() => setDeleteWing(null)}
        onConfirm={handleDeleteWing}
        title="Delete this wing?"
        message={`${deleteWing?.name || 'This wing'} can only be deleted when it has no rooms, assets, employees or requisitions linked to it.`}
        confirmLabel="Delete wing"
        danger
        loading={deleting}
      />

      <ConfirmDialog
        open={Boolean(deleteRoom)}
        onClose={() => setDeleteRoom(null)}
        onConfirm={handleDeleteRoom}
        title="Delete this room?"
        message={`Room ${deleteRoom?.roomNumber || ''} can only be deleted when no assets or employees are assigned to it.`}
        confirmLabel="Delete room"
        danger
        loading={deleting}
      />
    </div>
  );
}
