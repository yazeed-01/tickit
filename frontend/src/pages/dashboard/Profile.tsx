import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api, apiErrorMessage } from '../../lib/api';
import { useAuthStore } from '../../store/auth';
import type { User } from '../../types';

export default function Profile() {
  const { user, setUser } = useAuthStore();

  const profile = useForm<{
    name: string;
    faculty: string;
    department: string;
    admissionYear: number;
  }>({
    defaultValues: {
      name: user?.name || '',
      faculty: user?.faculty || '',
      department: user?.department || '',
      admissionYear: user?.admissionYear || new Date().getFullYear(),
    },
  });

  const password = useForm<{ currentPassword: string; newPassword: string }>();

  const updateProfile = useMutation({
    mutationFn: (data: any) => api.patch<User>('/users/profile', data),
    onSuccess: (res) => {
      setUser({ ...user!, ...res.data });
      toast.success('Profile updated');
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  const changePassword = useMutation({
    mutationFn: (data: any) => api.post('/users/change-password', data),
    onSuccess: () => {
      toast.success('Password changed');
      password.reset();
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  if (!user) return null;

  return (
    <div className="container-app py-12 max-w-3xl space-y-8">
      <div>
        <p className="eyebrow">Account</p>
        <h1 className="font-serif text-display-md text-ink-900 mt-2">Profile</h1>
        <p className="text-sm text-ink-500 mt-2">Manage your account & preferences.</p>
      </div>

      <div className="card p-8">
        <div className="flex items-center gap-4 mb-6">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-paper-100 text-ink-900 text-xl font-serif">
            {user.name.charAt(0)}
          </span>
          <div>
            <h2 className="font-serif text-2xl">Account info</h2>
            <p className="text-sm text-ink-500">{user.email} · <span className="badge-outline">{user.role}</span></p>
          </div>
        </div>
        <form
          onSubmit={profile.handleSubmit((d) => updateProfile.mutate(d))}
          className="mt-4 grid sm:grid-cols-2 gap-4"
        >
          <div className="sm:col-span-2">
            <label className="label">Name</label>
            <input {...profile.register('name')} className="input" />
          </div>
          <div>
            <label className="label">Faculty</label>
            <input {...profile.register('faculty')} className="input" />
          </div>
          <div>
            <label className="label">Department</label>
            <input {...profile.register('department')} className="input" />
          </div>
          <div>
            <label className="label">Admission year</label>
            <input
              {...profile.register('admissionYear', { valueAsNumber: true })}
              type="number"
              className="input"
            />
          </div>
          <button type="submit" disabled={updateProfile.isPending} className="btn-primary sm:col-span-2">
            Save changes
          </button>
        </form>
      </div>

      <div className="card p-8">
        <h2 className="font-serif text-2xl">Change password</h2>
        <form
          onSubmit={password.handleSubmit((d) => changePassword.mutate(d))}
          className="mt-4 grid sm:grid-cols-2 gap-4"
        >
          <div>
            <label className="label">Current password</label>
            <input {...password.register('currentPassword')} type="password" className="input" />
          </div>
          <div>
            <label className="label">New password</label>
            <input {...password.register('newPassword')} type="password" className="input" />
          </div>
          <button type="submit" disabled={changePassword.isPending} className="btn-primary sm:col-span-2">
            Update password
          </button>
        </form>
      </div>
    </div>
  );
}
