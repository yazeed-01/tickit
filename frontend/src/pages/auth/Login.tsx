import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowRight } from 'lucide-react';
import { api, apiErrorMessage } from '../../lib/api';
import { useAuthStore } from '../../store/auth';
import type { AuthResponse } from '../../types';
import { Spinner } from '../../components/Loading';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});
type FormValues = z.infer<typeof schema>;

export default function Login() {
  const { register, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/';

  const login = useMutation({
    mutationFn: (data: FormValues) => api.post<AuthResponse>('/auth/login', data),
    onSuccess: (res) => {
      const { user, accessToken, refreshToken } = res.data;
      setAuth(user, accessToken, refreshToken);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      navigate(from === '/' ? roleRedirect(user.role) : from, { replace: true });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  return (
    <div className="container-app py-16 sm:py-24">
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        {/* Side blurb */}
        <div className="hidden lg:block">
          <p className="eyebrow">Welcome back</p>
          <h1 className="display mt-5 text-balance">
            Your tickets, <span className="italic font-serif">in one place.</span>
          </h1>
          <p className="mt-5 text-ink-600 max-w-md">
            Sign in to view your reservations, real-time seat counts on events you've
            joined, and your QR tickets.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
            <Stat n="∞" label="Events" />
            <Stat n="0" label="Overbooking" />
            <Stat n="<1s" label="Sync time" />
          </div>
        </div>

        {/* Form card */}
        <div className="w-full max-w-md mx-auto lg:ml-auto lg:mr-0">
          <div className="card p-8 sm:p-10">
            <h2 className="font-serif text-3xl">Sign in</h2>
            <p className="text-sm text-ink-500 mt-1">Access your tickets and dashboard.</p>
            <form onSubmit={handleSubmit((d) => login.mutate(d))} className="mt-7 space-y-4">
              <div>
                <label className="label">Email</label>
                <input
                  {...register('email')}
                  type="email"
                  className="input"
                  placeholder="you@university.edu"
                  autoComplete="email"
                />
                {formState.errors.email && (
                  <p className="text-xs text-rose-600 mt-1.5">
                    {formState.errors.email.message}
                  </p>
                )}
              </div>
              <div>
                <label className="label">Password</label>
                <input
                  {...register('password')}
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                {formState.errors.password && (
                  <p className="text-xs text-rose-600 mt-1.5">
                    {formState.errors.password.message}
                  </p>
                )}
              </div>
              <button
                type="submit"
                className="btn-primary w-full mt-2"
                disabled={login.isPending}
              >
                {login.isPending ? <Spinner /> : <>Sign in <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>
            <p className="text-sm text-ink-500 mt-7 text-center">
              New here?{' '}
              <Link to="/register" className="text-ink-900 font-medium underline-offset-4 hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <div>
      <p className="font-serif text-3xl text-accent-700">{n}</p>
      <p className="text-xs text-ink-500 uppercase tracking-wider mt-1">{label}</p>
    </div>
  );
}

function roleRedirect(role: string) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'ORGANIZER') return '/organizer/events';
  return '/events';
}
