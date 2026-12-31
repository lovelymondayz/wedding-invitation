import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as api from '../../api/services';
import { apiErrorCode, apiErrorMessage } from '../../api/errors';
import { TriangleAlert } from 'lucide-react';
import { Wordmark } from '../../components/brand/Mark';

export const LoginPage: FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!username.trim()) {
      setError('Please enter your username');
      setLoading(false);
      return;
    }
    if (!password) {
      setError('Please enter your password');
      setLoading(false);
      return;
    }

    try {
      const res = await api.loginAdmin(username, password);
      localStorage.setItem('access_token', res.access_token);
      localStorage.setItem('refresh_token', res.refresh_token);
      localStorage.setItem('admin_role', res.role);
      if (res.couple_id) localStorage.setItem('couple_id', res.couple_id);
      toast.success('Logged in successfully');

      if (res.role === 'super') {
        navigate('/admin/dashboard');
      } else if (res.couple_slug) {
        navigate(`/admin/${res.couple_slug}`);
      } else {
        toast.success('Logged in! Use your wedding admin link to access the dashboard.');
        navigate('/');
      }
    } catch (err: any) {
      const code = apiErrorCode(err);
      if (code === 'INVALID_CREDENTIALS' || code === 'WRONG_PASSWORD') {
        setError(apiErrorMessage(err, 'Invalid username or password'));
      } else {
        setError('Login failed. Please try again.');
      }
    }
    setLoading(false);
  };

  const wrong = (word: string) => (error?.toLowerCase().includes(word) ? true : undefined);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-surface-alt px-4 py-10">
      <Wordmark />
      <div className="press-card w-full max-w-md animate-enter px-7 py-10 sm:px-11 sm:py-12">
        <h1 className="text-center font-display text-title">Log in to your invitation</h1>
        <p className="mb-8 mt-2 text-center text-text-muted">Guests, replies and page settings</p>

        <div role="alert">
          {error && (
            <p id="login-error" className="mb-5 flex items-start gap-2 rounded-md bg-danger-subtle px-4 py-3 text-danger">
              <TriangleAlert size={20} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="relative space-y-5">
          <div>
            <label htmlFor="username" className="label">Username</label>
            <input id="username" type="text" required autoComplete="username" autoCapitalize="none" value={username} aria-invalid={wrong('username')} aria-describedby={error ? 'login-error' : undefined}
              onChange={(e) => { setUsername(e.target.value); setError(null); }} className="field" />
          </div>
          <div>
            <label htmlFor="password" className="label">Password</label>
            <input id="password" type="password" required autoComplete="current-password" value={password} aria-invalid={wrong('password')} aria-describedby={error ? 'login-error' : undefined}
              onChange={(e) => { setPassword(e.target.value); setError(null); }} className="field" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>
      </div>
      <a href="/" className="btn-quiet">Back to home</a>
    </main>
  );
};
