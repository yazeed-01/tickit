import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api, apiErrorMessage } from '../../lib/api';
import { EventForm } from '../../components/EventForm';
import { PageLoading } from '../../components/Loading';
import type { EventItem } from '../../types';

export default function EditEvent() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn: async () => (await api.get<EventItem>(`/events/${id}`)).data,
  });

  const mut = useMutation({
    mutationFn: (data: any) => api.patch<EventItem>(`/events/${id}`, data),
    onSuccess: () => {
      toast.success('Event updated');
      qc.invalidateQueries({ queryKey: ['event', id] });
      qc.invalidateQueries({ queryKey: ['organizer-events'] });
      navigate('/organizer/events');
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  if (isLoading) return <PageLoading />;
  if (!data)
    return <div className="mx-auto max-w-3xl px-6 py-12 text-center">Event not found</div>;

  return (
    <div className="container-app py-12 max-w-3xl">
      <p className="eyebrow">Organizer · Edit</p>
      <h1 className="font-serif text-display-md text-ink-900 mt-2">{data.title}</h1>
      <p className="text-sm text-ink-500 mt-2">Update the details below.</p>
      <div className="card p-8 mt-8">
        <EventForm
          initial={data}
          eventId={id}
          onSubmit={(d) => mut.mutate(d)}
          submitLabel="Save changes"
          pending={mut.isPending}
        />
      </div>
    </div>
  );
}
