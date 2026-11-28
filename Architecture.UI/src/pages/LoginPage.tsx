import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../ui/ToastContext';

export function LoginPage() {
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(username, password);
      notify('Prisijungta', 'success');
      navigate('/buildings');
    } catch {
      setError('Neteisingi prisijungimo duomenys');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page fade-in">
      <form className="auth-card form-stack" onSubmit={onSubmit}>
        <h1>Prisijungimas</h1>
        <div className="field">
          <label htmlFor="username">Vartotojo vardas</label>
          <input
            id="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError(null);
            }}
            required
            minLength={1}
          />
        </div>
        <div className="field">
          <label htmlFor="password">Slaptažodis</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
            }}
            required
          />
        </div>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Jungiamasi…' : 'Prisijungti'}
        </button>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="auth-alt">
          <p>Neturite paskyros?</p>
          <Link to="/register" className="btn btn--ghost">
            Registruokitės
          </Link>
        </div>
      </form>
    </div>
  );
}
