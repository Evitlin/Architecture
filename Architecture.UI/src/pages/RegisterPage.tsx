import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../ui/ToastContext';

export function RegisterPage() {
  const { register } = useAuth();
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
      await register(username, password);
      notify('Paskyra sukurta — esate prisijungę', 'success');
      navigate('/activity');
    } catch {
      setError('Registracija nepavyko (gal vardas užimtas)');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page fade-in">
      <form className="auth-card form-stack" onSubmit={onSubmit}>
        <h1>Registracija</h1>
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
            minLength={3}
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
            minLength={6}
          />
        </div>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Kuriama…' : 'Sukurti paskyrą'}
        </button>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="auth-alt">
          <p>Jau turite paskyrą?</p>
          <Link to="/login" className="btn btn--ghost">
            Prisijunkite
          </Link>
        </div>
      </form>
    </div>
  );
}
