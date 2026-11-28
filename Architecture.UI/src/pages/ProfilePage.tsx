import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import type { Building, Comment, PagedResult } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { Modal } from '../components/Modal';
import { useToast } from '../ui/ToastContext';

export function ProfilePage() {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { notify } = useToast();
  const [comments, setComments] = useState<Comment[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [edit, setEdit] = useState<Comment | null>(null);
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: number; label: string } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [dateSort, setDateSort] = useState<'newest' | 'oldest'>('newest');

  const buildingName = useMemo(() => {
    const map = new Map(buildings.map((b) => [b.id, b.name]));
    return (id: number) => map.get(id) ?? `Pastatas #${id}`;
  }, [buildings]);

  const sortedComments = useMemo(() => {
    const list = [...comments];
    list.sort((a, b) => {
      const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return dateSort === 'newest' ? -diff : diff;
    });
    return list;
  }, [comments, dateSort]);

  const load = async () => {
    const [data, b] = await Promise.all([
      apiFetch<PagedResult<Comment>>('/api/comments/mine?page=1&pageSize=50'),
      apiFetch<PagedResult<Building>>('/api/buildings?page=1&pageSize=50'),
    ]);
    setComments(data.items);
    setBuildings(b.items);
  };

  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      void load().catch(() => notify('Nepavyko įkelti komentarų', 'error'));
    }
  }, [isAuthenticated, isAdmin]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin" replace />;

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    setFormError(null);
    try {
      await apiFetch(`/api/comments/${edit.id}`, {
        method: 'PUT',
        body: JSON.stringify({ content, rating }),
      });
      setEdit(null);
      notify('Išsaugota', 'success');
      await load();
    } catch {
      setFormError('Nepavyko išsaugoti');
    }
  };

  const onDelete = async () => {
    if (!confirmDelete) return;
    setDeleteError(null);
    try {
      await apiFetch(`/api/comments/${confirmDelete.id}`, { method: 'DELETE' });
      setConfirmDelete(null);
      notify('Ištrinta', 'success');
      await load();
    } catch {
      setDeleteError('Nepavyko ištrinti');
    }
  };

  return (
    <div className="fade-in">
      <div className="section-head">
        <h1>Mano veikla</h1>
        <p>{user?.username}</p>
      </div>

      <section className="panel">
        <div className="section-head">
          <h2>Mano komentarai</h2>
          {comments.length > 0 && (
            <div className="field field--inline">
              <label htmlFor="date-sort">Rikiuoti</label>
              <select
                id="date-sort"
                value={dateSort}
                onChange={(e) => setDateSort(e.target.value as 'newest' | 'oldest')}
              >
                <option value="newest">Naujausi pirmi</option>
                <option value="oldest">Seniausi pirmi</option>
              </select>
            </div>
          )}
        </div>
        <div className="comments">
          {comments.length === 0 && <div className="empty">Dar nekomentavote.</div>}
          {sortedComments.map((c) => (
            <article key={c.id} className="comment">
              <div className="meta">
                <span className="stars">{'★'.repeat(c.rating)}</span>
                <Link to={`/buildings/${c.buildingId}`}>{buildingName(c.buildingId)}</Link>
                <span>{new Date(c.createdAt).toLocaleDateString('lt-LT')}</span>
              </div>
              <p>{c.content}</p>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn--sm btn--ghost"
                  onClick={() => {
                    setEdit(c);
                    setContent(c.content);
                    setRating(c.rating);
                    setFormError(null);
                  }}
                >
                  Redaguoti
                </button>
                <button
                  type="button"
                  className="btn btn--sm btn--danger"
                  onClick={() => {
                    setDeleteError(null);
                    setConfirmDelete({
                      id: c.id,
                      label: c.content.slice(0, 40) || `komentarą #${c.id}`,
                    });
                  }}
                >
                  Ištrinti
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Modal
        open={!!edit}
        title="Redaguoti komentarą"
        onClose={() => {
          setEdit(null);
          setFormError(null);
        }}
      >
        <form className="form-stack" onSubmit={onSave}>
          <div className="field">
            <label htmlFor="rating">Įvertinimas</label>
            <input
              id="rating"
              type="number"
              min={1}
              max={5}
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label htmlFor="content">Tekstas</label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>
          <button className="btn btn--sm" type="submit">
            Išsaugoti
          </button>
          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}
        </form>
      </Modal>

      <Modal
        open={!!confirmDelete}
        title="Patvirtinti trynimą"
        onClose={() => {
          setConfirmDelete(null);
          setDeleteError(null);
        }}
      >
        <p>
          Ar tikrai ištrinti <strong>{confirmDelete?.label}</strong>?
        </p>
        <div className="btn-row">
          <button type="button" className="btn btn--danger" onClick={() => void onDelete()}>
            Taip, trinti
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setConfirmDelete(null);
              setDeleteError(null);
            }}
          >
            Atšaukti
          </button>
        </div>
        {deleteError && (
          <p className="form-error" role="alert">
            {deleteError}
          </p>
        )}
      </Modal>
    </div>
  );
}
