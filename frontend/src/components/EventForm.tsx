import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, apiErrorMessage } from '../lib/api';
import { Spinner } from './Loading';
import type { EventItem } from '../types';

const CATEGORIES = ['EDUCATIONAL', 'SOCIAL', 'SPORTS', 'CULTURAL', 'TECHNICAL'] as const;
const TYPES = ['WORKSHOP', 'SEMINAR', 'CLUB_SOCIAL', 'SPORTS_ACTIVITY'] as const;

const schema = z.object({
  title: z.string().min(3, 'Title is required'),
  description: z.string().min(10, 'Add a short description'),
  department: z.string().min(2),
  date: z.string().min(1, 'Pick a date'),
  location: z.string().min(2),
  lat: z.coerce.number().optional().or(z.literal('')),
  lng: z.coerce.number().optional().or(z.literal('')),
  capacity: z.coerce.number().int().positive('Capacity must be positive'),
  category: z.enum(CATEGORIES),
  type: z.enum(TYPES),
});
type FormValues = z.infer<typeof schema>;

export function EventForm({
  initial,
  onSubmit,
  submitLabel,
  pending,
  eventId,
}: {
  initial?: Partial<EventItem>;
  onSubmit: (values: any) => void;
  submitLabel: string;
  pending: boolean;
  eventId?: string;
}) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initial?.title ?? '',
      description: initial?.description ?? '',
      department: initial?.department ?? '',
      date: initial?.date ? new Date(initial.date).toISOString().slice(0, 16) : '',
      location: initial?.location ?? '',
      lat: initial?.lat ?? undefined,
      lng: initial?.lng ?? undefined,
      capacity: initial?.capacity ?? 50,
      category: (initial?.category as any) ?? 'EDUCATIONAL',
      type: (initial?.type as any) ?? 'WORKSHOP',
    },
  });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  async function handleSubmit(values: FormValues) {
    const payload: any = { ...values };
    if (payload.lat === '' || payload.lat === undefined) delete payload.lat;
    if (payload.lng === '' || payload.lng === undefined) delete payload.lng;
    payload.date = new Date(values.date).toISOString();
    onSubmit(payload);
  }

  async function uploadImage(id: string) {
    if (!file) return;
    setUploading(true);
    try {
      const data = new FormData();
      data.append('file', file);
      await api.post(`/events/${id}/image`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
      <div>
        <label className="label">Title</label>
        <input {...form.register('title')} className="input" />
        {form.formState.errors.title && (
          <p className="text-xs text-rose-600 mt-1">{form.formState.errors.title.message}</p>
        )}
      </div>
      <div>
        <label className="label">Description</label>
        <textarea {...form.register('description')} className="input" rows={4} />
        {form.formState.errors.description && (
          <p className="text-xs text-rose-600 mt-1">
            {form.formState.errors.description.message}
          </p>
        )}
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Event type</label>
          <select {...form.register('type')} className="input">
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Category</label>
          <select {...form.register('category')} className="input">
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Department / Club</label>
          <input {...form.register('department')} className="input" />
        </div>
        <div>
          <label className="label">Capacity</label>
          <input {...form.register('capacity')} type="number" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Date & time</label>
          <input {...form.register('date')} type="datetime-local" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Location</label>
          <input {...form.register('location')} className="input" placeholder="Building A, Room 101" />
        </div>
        <div>
          <label className="label">Latitude (optional)</label>
          <input {...form.register('lat')} type="number" step="any" className="input" />
        </div>
        <div>
          <label className="label">Longitude (optional)</label>
          <input {...form.register('lng')} type="number" step="any" className="input" />
        </div>
      </div>

      {eventId && (
        <div>
          <label className="label">Event image (max 5MB)</label>
          <div className="flex items-center gap-3">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="text-sm"
            />
            <button
              type="button"
              onClick={() => uploadImage(eventId)}
              disabled={!file || uploading}
              className="btn-secondary"
            >
              {uploading ? <Spinner /> : <Upload className="w-4 h-4" />}
              Upload
            </button>
          </div>
        </div>
      )}

      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? <Spinner /> : submitLabel}
      </button>
    </form>
  );
}
