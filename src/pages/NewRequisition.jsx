import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { apiError } from '../lib/api';
import { useApi } from '../lib/useApi';
import {
  CATEGORY_OPTIONS,
  PRIORITY_META,
  PRIORITY_OPTIONS,
  SLA_INFO,
} from '../lib/constants';
import { classNames } from '../lib/utils';
import CategoryIcon from '../components/CategoryIcon';
import {
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  PageHeader,
  Select,
  Textarea,
} from '../components/ui';

export default function NewRequisition() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('medium');
  const [wing, setWing] = useState(user.wing?._id || '');
  const [room, setRoom] = useState(user.room || '');
  const [asset, setAsset] = useState('');
  const [contactPhone, setContactPhone] = useState(user.phone || '');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { data: wingData } = useApi('/wings');
  const { data: roomData } = useApi(wing ? `/rooms?wing=${wing}` : null, {
    enabled: Boolean(wing),
  });
  const { data: assetData } = useApi(
    wing ? `/assets?wing=${wing}&limit=200&sort=name` : null,
    { enabled: Boolean(wing) }
  );

  const wings = wingData?.items || [];
  const rooms = roomData?.items || [];
  const assets = assetData?.items || [];
  const canChooseWing = user.role !== 'employee';

  const handleWingChange = (value) => {
    setWing(value);
    setRoom('');
    setAsset('');
  };

  const validate = () => {
    const errors = {};
    if (title.trim().length < 4) errors.title = 'Please enter at least 4 characters.';
    if (!category) errors.category = 'Please select the type of service you need.';
    if (description.trim().length < 10) {
      errors.description = 'Please describe the problem in at least 10 characters.';
    }
    if (!wing) errors.wing = 'Please select a wing.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/requisitions', {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        wing,
        room,
        asset: asset || null,
        contactPhone,
      });
      toast.success(`Ticket ${data.item.ticketNo} created successfully.`, 'Request submitted');
      navigate(`/requisitions/${data.item._id}`);
    } catch (err) {
      const message = apiError(err);
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="New Service Request"
        subtitle="Tell the ICT team what is wrong. Your request will be tracked from submission to resolution."
        actions={
          <Link
            to="/requisitions"
            className="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-inset ring-slate-200 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to requests
          </Link>
        }
      />

      <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <Card>
            <CardHeader
              title="1. What do you need help with?"
              subtitle="Choose the service category that best matches the issue."
            />
            <div className="p-5 sm:p-6">
              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {CATEGORY_OPTIONS.map((option) => {
                  const selected = category === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setCategory(option.value);
                        setFieldErrors((prev) => ({ ...prev, category: undefined }));
                      }}
                      className={classNames(
                        'group flex items-start gap-3 rounded-xl border p-3.5 text-left transition',
                        selected
                          ? 'border-brand-400 bg-brand-50/60 ring-2 ring-brand-100'
                          : 'border-slate-200 bg-white hover:border-brand-200 hover:bg-slate-50'
                      )}
                    >
                      <CategoryIcon category={option.value} size="sm" />
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-slate-800">
                          {option.label}
                        </span>
                        <span className="mt-0.5 block text-[10px] leading-4 text-slate-400">
                          {option.description}
                        </span>
                      </span>
                      {selected && (
                        <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-brand-600" />
                      )}
                    </button>
                  );
                })}
              </div>
              {fieldErrors.category && (
                <p className="mt-2 text-xs font-medium text-rose-600">{fieldErrors.category}</p>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="2. Describe the issue"
              subtitle="A clear description helps the technician prepare the right tools."
            />
            <div className="space-y-4 p-5 sm:p-6">
              <Field
                label="Request title"
                htmlFor="title"
                required
                error={fieldErrors.title}
                hint="Example: Printer not printing in Finance office"
              >
                <Input
                  id="title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Short summary of the problem"
                  maxLength={140}
                  error={Boolean(fieldErrors.title)}
                />
              </Field>

              <Field
                label="What exactly is happening?"
                htmlFor="description"
                required
                error={fieldErrors.description}
                hint={`${description.length}/2000 characters`}
              >
                <Textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Explain the issue, when it started, any error messages and what you have already tried…"
                  rows={6}
                  maxLength={2000}
                  error={Boolean(fieldErrors.description)}
                />
              </Field>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="3. Location and asset"
              subtitle="Help us find the equipment or the network point that needs attention."
            />
            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
              <Field label="Wing" htmlFor="wing" required error={fieldErrors.wing}>
                {canChooseWing ? (
                  <Select
                    id="wing"
                    value={wing}
                    onChange={(event) => handleWingChange(event.target.value)}
                    error={Boolean(fieldErrors.wing)}
                  >
                    <option value="">Select a wing</option>
                    {wings.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.name}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <div className="input flex items-center justify-between bg-slate-50">
                    <span>{user.wing?.name || 'No wing assigned'}</span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Your wing
                    </span>
                  </div>
                )}
              </Field>

              <Field label="Room" htmlFor="room" hint="Select the room where the issue occurred.">
                <Select
                  id="room"
                  value={room}
                  onChange={(event) => setRoom(event.target.value)}
                  disabled={!wing}
                >
                  <option value="">Select a room</option>
                  {rooms.map((item) => (
                    <option key={item._id} value={item.roomNumber}>
                      {item.roomNumber} · {item.floor}
                    </option>
                  ))}
                  {room && !rooms.some((item) => item.roomNumber === room) && (
                    <option value={room}>{room}</option>
                  )}
                </Select>
              </Field>

              <Field
                label="Related asset"
                htmlFor="asset"
                hint="Optional. Leave blank if you are not sure which asset is affected."
                className="sm:col-span-2"
              >
                <Select
                  id="asset"
                  value={asset}
                  onChange={(event) => setAsset(event.target.value)}
                  disabled={!wing}
                >
                  <option value="">Not sure / asset not listed</option>
                  {assets.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.assetTag} — {item.name}
                      {item.room ? ` (${item.room})` : ''}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="4. Priority and contact"
              subtitle="Priority sets the response target. Use Critical only for work-stopping outages."
            />
            <div className="space-y-5 p-5 sm:p-6">
              <div>
                <p className="label">Priority</p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {PRIORITY_OPTIONS.map((option) => {
                    const selected = priority === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setPriority(option.value)}
                        className={classNames(
                          'flex items-center gap-3 rounded-xl border p-3 text-left transition',
                          selected
                            ? 'border-brand-400 bg-brand-50/60 ring-2 ring-brand-100'
                            : 'border-slate-200 hover:bg-slate-50'
                        )}
                      >
                        <span
                          className={classNames('h-2.5 w-2.5 rounded-full', option.dot)}
                        />
                        <span className="flex-1">
                          <span className="block text-xs font-semibold text-slate-800">
                            {option.label}
                          </span>
                          <span className="block text-[10px] text-slate-400">
                            {option.value === 'critical' && 'Respond within 4 hours'}
                            {option.value === 'high' && 'Respond within 24 hours'}
                            {option.value === 'medium' && 'Respond within 3 days'}
                            {option.value === 'low' && 'Respond within 5 days'}
                          </span>
                        </span>
                        {selected && <CheckCircle2 className="h-4 w-4 text-brand-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Field
                label="Contact phone"
                htmlFor="contactPhone"
                hint="The technician may call you before visiting."
              >
                <Input
                  id="contactPhone"
                  value={contactPhone}
                  onChange={(event) => setContactPhone(event.target.value)}
                  placeholder="+880 1XXX XXXXXX"
                />
              </Field>
            </div>
          </Card>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Link
              to="/requisitions"
              className="focus-ring inline-flex h-11 items-center justify-center rounded-lg bg-white px-5 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-inset ring-slate-200 transition hover:bg-slate-50"
            >
              Cancel
            </Link>
            <Button type="submit" size="lg" loading={submitting}>
              {!submitting && <Send className="h-4 w-4" />}
              Submit request
            </Button>
          </div>
        </div>

        <aside className="space-y-5">
          <Card className="border-brand-200 bg-gradient-to-br from-brand-50 to-white p-5">
            <div className="flex items-center gap-2 text-brand-700">
              <Sparkles className="h-4 w-4" />
              <p className="text-sm font-semibold">Before you submit</p>
            </div>
            <ul className="mt-3 space-y-2.5 text-xs leading-5 text-slate-600">
              {[
                'Check that the power cable and network cable are connected.',
                'Note any error message shown on the screen.',
                'Include the asset tag if it is visible on the device.',
                'Use one request per issue so tracking stays clear.',
              ].map((tip) => (
                <li key={tip} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  {tip}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Response targets" subtitle="Based on selected priority" />
            <div className="space-y-2.5 p-5">
              {SLA_INFO.map((item) => (
                <div
                  key={item.priority}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="font-medium text-slate-700">{item.priority}</span>
                  <span className={classNames('font-semibold', item.tone)}>{item.hours}</span>
                </div>
              ))}
              <p className="pt-1 text-[10px] leading-4 text-slate-400">
                Targets are measured from the time the request is submitted and shown on the
                request details page.
              </p>
            </div>
          </Card>

          <Card>
            <CardHeader title="What happens next?" />
            <div className="space-y-4 p-5">
              {[
                {
                  icon: Send,
                  title: 'Request received',
                  text: 'Your ticket is created and visible to the ICT team immediately.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Technician assigned',
                  text: 'An ICT technician is assigned and starts working on the issue.',
                },
                {
                  icon: CheckCircle2,
                  title: 'Resolved & feedback',
                  text: 'You get notified in the timeline and can rate the service.',
                },
              ].map((step, index) => (
                <div key={step.title} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                      <step.icon className="h-4 w-4" />
                    </span>
                    {index < 2 && <span className="mt-1 h-6 w-px bg-slate-200" />}
                  </div>
                  <div className="pb-1">
                    <p className="text-xs font-semibold text-slate-800">{step.title}</p>
                    <p className="mt-0.5 text-[10px] leading-4 text-slate-400">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="rounded-2xl border border-slate-200 bg-slate-100/60 p-4">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <p className="text-[11px] leading-5 text-slate-500">
                In an emergency, call the ICT help desk directly. This system is monitored during
                office hours.
              </p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
