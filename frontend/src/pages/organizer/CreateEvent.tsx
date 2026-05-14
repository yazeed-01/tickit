import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api, apiErrorMessage } from '../../lib/api';
import { EventForm } from '../../components/EventForm';
import type { EventItem } from '../../types';

export default function CreateEvent() {
  const navigate = useNavigate();
  const mut = useMutation({
    mutationFn: (data: any) => api.post<EventItem>('/events', data),
    onSuccess: (res) => {
      toast.success('Event created');
      navigate(`/organizer/events/${res.data.id}/edit`);
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  return (
    <div className="container-app py-12 max-w-3xl">
      <p className="eyebrow">Organizer · New</p>
      <h1 className="font-serif text-display-md text-ink-900 mt-2">
        Create an <span className="italic">event</span>
      </h1>
      <p className="text-sm text-ink-500 mt-2">After saving, you can upload an event image.</p>
      <div className="card p-8 mt-8">
        <EventForm
          onSubmit={(d) => mut.mutate(d)}
          submitLabel="Create event"
          pending={mut.isPending}
        />
      </div>
    </div>
  );
}
