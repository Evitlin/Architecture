import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import type { BuildingDetails, Comment } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { Modal } from '../components/Modal';
import { useToast } from '../ui/ToastContext';

export function BuildingDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, user, isAdmin } = useAuth();
  const { notify } = useToast();
  const [details, setDetails] = useState<BuildingDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);
  const [editComment, setEditComment] = useState<Comment | null>(null);
  const [editContent, setEditContent] = useState('');
  const [editRating, setEditRating] = useState(5);
  const [formError, setFormError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: number; label: string } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const load = async () => {
    if (!id) return;
    try {
      const data = await apiFetch<BuildingDetails>(`/api/buildings/${id}/details`);
      setDetails(data);
      setError(null);
    } catch {
      setError('Pastatas nerastas arba API nepasiekiamas.');
    }
  };

  useEffect(() => {
    void load();
  }, [id]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxOpen]);

  const onCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!details) return;
    setFormError(null);
    try {
      await apiFetch('/api/comments', {
        method: 'POST',
        body: JSON.stringify({
          content,
          rating,
          buildingId: details.building.id,
        }),
      });
      setContent('');
      setRating(5);
      notify('Komentaras paskelbtas', 'success');
      await load();
    } catch {
      setFormError('Nepavyko paskelbti komentaro');
    }
  };

  const onUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editComment) return;
    setEditError(null);
    try {
      await apiFetch(`/api/comments/${editComment.id}`, {
        method: 'PUT',
        body: JSON.stringify({ content: editContent, rating: editRating }),
      });
      setEditComment(null);
      notify('Komentaras atnaujintas', 'success');
      await load();
    } catch {
      setEditError('Redaguoti nepavyko');
    }
  };

  const onDelete = async () => {
    if (!confirmDelete) return;
    setDeleteError(null);
    try {
      await apiFetch(`/api/comments/${confirmDelete.id}`, { method: 'DELETE' });
      setConfirmDelete(null);
      notify('Komentaras ištrintas', 'success');
      await load();
    } catch {
      setDeleteError('Ištrinti nepavyko');
    }
  };

  if (error) return <div className="error-box">{error}</div>;
  if (!details) return <div className="loading">Kraunama…</div>;

  const { building, architecturalStyle, comments } = details;

  return (
    <div className="detail-layout fade-in">
      <button
        type="button"
        className="detail-hero"
        onClick={() => building.imageUrl && setLightboxOpen(true)}
        disabled={!building.imageUrl}
        aria-label="Atidaryti nuotrauką pilnu dydžiu"
      >
        <img src={building.imageUrl ?? undefined} alt={building.name} />
      </button>

      {lightboxOpen && building.imageUrl ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={building.name}
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            className="lightbox__close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Uždaryti"
          >
            ×
          </button>
          <img
            src={building.imageUrl}
            alt={building.name}
            className="lightbox__img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}

      <section className="detail-panel">
        <div className="meta">
          <span>{building.city}</span>
          <span>{building.yearBuilt}</span>
          <Link to={`/styles/${architecturalStyle.id}`}>{architecturalStyle.name}</Link>
        </div>
        <h1>{building.name}</h1>
        <p>{building.description}</p>
        <div className="meta">
          <span>{building.address}</span>
          {building.architect && <span>Archit. {building.architect}</span>}
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <h2>Komentarai ir įvertinimai</h2>
          <p>{comments.length} įrašų</p>
        </div>

        {isAuthenticated && !isAdmin ? (
          <form className="form-stack" onSubmit={onCreate}>
            <div className="field">
              <label htmlFor="rating">Įvertinimas (1–5)</label>
              <input
                id="rating"
                type="number"
                min={1}
                max={5}
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="content">Komentaras</label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
            <button className="btn btn--sm" type="submit">
              Paskelbti
            </button>
            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
          </form>
        ) : !isAuthenticated ? (
          <p>
            Norėdami komentuoti, <Link to="/login">prisijunkite</Link>.
          </p>
        ) : null}

        <div className="comments" style={{ marginTop: '1.25rem' }}>
          {comments.map((c) => {
            const canEdit = user?.userId === c.userId || isAdmin;
            return (
              <article key={c.id} className="comment">
                <div className="meta">
                  <span className="stars">{'★'.repeat(c.rating)}</span>
                  <span>User #{c.userId}</span>
                  <span>{new Date(c.createdAt).toLocaleDateString('lt-LT')}</span>
                </div>
                <p>{c.content}</p>
                {canEdit && (
                  <div className="btn-row">
                    {user?.userId === c.userId && (
                      <button
                        type="button"
                        className="btn btn--sm btn--ghost"
                        onClick={() => {
                          setEditComment(c);
                          setEditContent(c.content);
                          setEditRating(c.rating);
                          setEditError(null);
                        }}
                      >
                        Redaguoti
                      </button>
                    )}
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
                )}
              </article>
            );
          })}
        </div>
      </section>

      <Modal
        open={!!editComment}
        title="Redaguoti komentarą"
        onClose={() => setEditComment(null)}
      >
        <form className="form-stack" onSubmit={onUpdate}>
          <div className="field">
            <label htmlFor="editRating">Įvertinimas</label>
            <input
              id="editRating"
              type="number"
              min={1}
              max={5}
              value={editRating}
              onChange={(e) => setEditRating(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label htmlFor="editContent">Tekstas</label>
            <textarea
              id="editContent"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              required
            />
          </div>
          <button className="btn btn--sm" type="submit">
            Išsaugoti
          </button>
          {editError && (
            <p className="form-error" role="alert">
              {editError}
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
