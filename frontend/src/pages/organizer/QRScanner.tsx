import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { QrCode, ClipboardCheck } from 'lucide-react';
import { api, apiErrorMessage } from '../../lib/api';

export default function QRScanner() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<any>(null);

  const scan = useMutation({
    mutationFn: (qrData: string) => api.post('/tickets/scan', { qrData }),
    onSuccess: (res) => {
      setResult(res.data);
      toast.success('Attendance marked');
      setInput('');
    },
    onError: (err) => {
      setResult(null);
      toast.error(apiErrorMessage(err));
    },
  });

  return (
    <div className="container-app py-12 max-w-2xl">
      <p className="eyebrow inline-flex items-center gap-2">
        <QrCode className="w-3.5 h-3.5" /> Scan
      </p>
      <h1 className="font-serif text-display-md text-ink-900 mt-2">QR Scanner</h1>
      <p className="text-sm text-ink-500 mt-2">
        Paste the QR code payload below — or open your phone camera and scan to copy the text.
      </p>

      <div className="card p-8 mt-8">
        <label className="label">QR data</label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={4}
          placeholder="Paste decoded QR payload here..."
          className="input font-mono text-xs"
        />
        <button
          onClick={() => input && scan.mutate(input.trim())}
          disabled={!input || scan.isPending}
          className="btn-primary mt-3"
        >
          <ClipboardCheck className="w-4 h-4" /> Verify & mark attended
        </button>
      </div>

      {result && (
        <div className="card p-6 mt-4 border-emerald-200 bg-emerald-50/60">
          <h3 className="font-semibold text-emerald-900">
            {result.alreadyAttended ? 'Already attended' : '✅ Attendance marked'}
          </h3>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <dt className="text-ink-500">Name</dt>
            <dd className="font-medium">{result.student?.name}</dd>
            <dt className="text-ink-500">Email</dt>
            <dd className="font-medium">{result.student?.email}</dd>
            <dt className="text-ink-500">Faculty</dt>
            <dd className="font-medium">{result.student?.faculty}</dd>
            <dt className="text-ink-500">Event</dt>
            <dd className="font-medium">{result.event?.title}</dd>
          </dl>
        </div>
      )}
    </div>
  );
}
