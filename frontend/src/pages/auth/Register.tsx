import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowRight } from 'lucide-react';
import { api, apiErrorMessage } from '../../lib/api';
import { useAuthStore } from '../../store/auth';
import type { AuthResponse } from '../../types';
import { Spinner } from '../../components/Loading';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email(),
  password: z.string().min(6, 'At least 6 characters'),
  faculty: z.string().min(2, 'Faculty is required'),
  department: z.string().min(2, 'Department is required'),
  admissionYear: z.coerce.number().int().min(2000).max(2030),
  role: z.enum(['STUDENT', 'ORGANIZER']),
});
type FormValues = z.infer<typeof schema>;

export default function Register() {
  const { register, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'STUDENT', admissionYear: new Date().getFullYear() },
  });
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  const mut = useMutation({
    mutationFn: (data: FormValues) => api.post<AuthResponse>('/auth/register', data),
    onSuccess: (res) => {
      const { user, accessToken, refreshToken } = res.data;
      setAuth(user, accessToken, refreshToken);
      toast.success('Account created');
      navigate(user.role === 'ORGANIZER' ? '/organizer/events' : '/events', { replace: true });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  return (
    <div className="container-app py-12 sm:py-16">
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
        <div className="hidden lg:block sticky top-24">
          <p className="eyebrow">Join the campus</p>
          <h1 className="display mt-5 text-balance">
            Make it <span className="italic font-serif">official.</span>
          </h1>
          <p className="mt-5 text-ink-600 max-w-md">
            One account, every event. Reserve tickets, get reminders, leave reviews,
            and — if you're an organizer — run events with analytics and live data.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-ink-700 max-w-md">
            <Bullet>Digital QR tickets, sent instantly</Bullet>
            <Bullet>Real-time seat tracking across devices</Bullet>
            <Bullet>Auto-promoted from waitlist when seats free up</Bullet>
            <Bullet>One platform for students, organizers and admins</Bullet>
          </ul>
        </div>

        <div className="w-full max-w-xl mx-auto lg:ml-auto lg:mr-0">
          <div className="card p-8 sm:p-10">
            <h2 className="font-serif text-3xl">Create your account</h2>
            <p className="text-sm text-ink-500 mt-1">Takes about 30 seconds.</p>

            <form
              onSubmit={handleSubmit((d) => mut.mutate(d))}
              className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div className="sm:col-span-2">
                <label className="label">Full name</label>
                <input {...register('name')} className="input" placeholder="Sara Al-Ahmad" />
                {formState.errors.name && (
                  <p className="text-xs text-rose-600 mt-1.5">{formState.errors.name.message}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="label">Email</label>
                <input {...register('email')} type="email" className="input" />
                {formState.errors.email && (
                  <p className="text-xs text-rose-600 mt-1.5">{formState.errors.email.message}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="label">Password</label>
                <input {...register('password')} type="password" className="input" />
                {formState.errors.password && (
                  <p className="text-xs text-rose-600 mt-1.5">{formState.errors.password.message}</p>
                )}
              </div>
              <div>
                <label className="label">Faculty</label>
                <input {...register('faculty')} className="input" placeholder="Computing" />
              </div>
              <div>
                <label className="label">Department</label>
                <input {...register('department')} className="input" placeholder="Computer Science" />
              </div>
              <div>
                <label className="label">Admission year</label>
                <input {...register('admissionYear')} type="number" className="input" />
              </div>
              <div>
                <label className="label">Role</label>
                <select {...register('role')} className="input">
                  <option value="STUDENT">Student</option>
                  <option value="ORGANIZER">Organizer</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn-primary w-full sm:col-span-2 mt-3"
                disabled={mut.isPending}
              >
                {mut.isPending ? <Spinner /> : <>Create account <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>

            <p className="text-sm text-ink-500 mt-7 text-center">
              Already have an account?{' '}
              <Link to="/login" className="text-ink-900 font-medium underline-offset-4 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-accent-600 flex-shrink-0" />
      <span>{children}</span>
    </li>
  );
}
