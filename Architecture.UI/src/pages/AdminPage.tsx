import { useEffect, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { Link } from 'react-router-dom';
import type {
  ArchitecturalStyle,
  Building,
  Comment,
  PagedResult,
  UserDto,
} from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { Modal } from '../components/Modal';
import { useToast } from '../ui/ToastContext';

type Tab = 'styles' | 'buildings' | 'users' | 'comments';

const emptyStyle = {
  name: '',
  description: '',
  startYear: 1900,
  endYear: 2000,
};

const emptyBuilding = {
  name: '',
  address: '',
  city: '',
  description: '',
  architect: '',
  yearBuilt: 1900,
  architecturalStyleId: 1,
  imageUrl: 'https://picsum.photos/seed/new-building/800/600',
};

export function AdminPage() {
  const { isAdmin } = useAuth();
  const { notify } = useToast();
  const [tab, setTab] = useState<Tab>('styles');
  const [styles, setStyles] = useState<ArchitecturalStyle[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [users, setUsers] = useState<UserDto[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [filterBuildingId, setFilterBuildingId] = useState('');
  const [filterStyleId, setFilterStyleId] = useState('');
  const [filterUserId, setFilterUserId] = useState('');

  const [styleModal, setStyleModal] = useState(false);
  const [buildingModal, setBuildingModal] = useState(false);
  const [editingStyleId, setEditingStyleId] = useState<number | null>(null);
  const [editingBuildingId, setEditingBuildingId] = useState<number | null>(null);
  const [styleForm, setStyleForm] = useState(emptyStyle);
  const [buildingForm, setBuildingForm] = useState(emptyBuilding);
  const [confirmDelete, setConfirmDelete] = useState<{
    type: 'styles' | 'buildings' | 'users' | 'comments';
    id: number;
    label: string;
  } | null>(null);
  const [styleError, setStyleError] = useState<string | null>(null);
  const [buildingError, setBuildingError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const load = async () => {
    const [s, b, u, c] = await Promise.all([
      apiFetch<PagedResult<ArchitecturalStyle>>('/api/architectural-styles?page=1&pageSize=50'),
      apiFetch<PagedResult<Building>>('/api/buildings?page=1&pageSize=50'),
      apiFetch<UserDto[]>('/api/users'),
      apiFetch<PagedResult<Comment>>('/api/comments?page=1&pageSize=100'),
    ]);
    setStyles(s.items);
    setBuildings(b.items);
    setUsers(u);
    setComments(c.items);
  };

  const buildingMap = Object.fromEntries(buildings.map((b) => [b.id, b]));
  const userMap = Object.fromEntries(users.map((u) => [u.id, u.username]));

  const filteredComments = comments.filter((c) => {
    const building = buildingMap[c.buildingId];
    if (filterBuildingId && String(c.buildingId) !== filterBuildingId) return false;
    if (filterStyleId && String(building?.architecturalStyleId ?? '') !== filterStyleId) return false;
    if (filterUserId && String(c.userId) !== filterUserId) return false;
    return true;
  });

  useEffect(() => {
    if (isAdmin) {
      void load().catch(() => notify('Admin duomenų įkelti nepavyko', 'error'));
    }
  }, [isAdmin]);

  if (!isAdmin) return <Navigate to="/" replace />;

  const openCreateStyle = () => {
    setEditingStyleId(null);
    setStyleForm(emptyStyle);
    setStyleError(null);
    setStyleModal(true);
  };

  const openEditStyle = (s: ArchitecturalStyle) => {
    setEditingStyleId(s.id);
    setStyleError(null);
    setStyleForm({
      name: s.name,
      description: s.description,
      startYear: s.startYear,
      endYear: s.endYear,
    });
    setStyleModal(true);
  };

  const openCreateBuilding = () => {
    setEditingBuildingId(null);
    setBuildingError(null);
    setBuildingForm({
      ...emptyBuilding,
      architecturalStyleId: styles[0]?.id ?? 1,
    });
    setBuildingModal(true);
  };

  const openEditBuilding = (b: Building) => {
    setEditingBuildingId(b.id);
    setBuildingError(null);
    setBuildingForm({
      name: b.name,
      address: b.address,
      city: b.city,
      description: b.description,
      architect: b.architect ?? '',
      yearBuilt: b.yearBuilt,
      architecturalStyleId: b.architecturalStyleId,
      imageUrl: b.imageUrl ?? '',
    });
    setBuildingModal(true);
  };

  const saveStyle = async (e: FormEvent) => {
    e.preventDefault();
    setStyleError(null);
    try {
      if (editingStyleId) {
        await apiFetch(`/api/architectural-styles/${editingStyleId}`, {
          method: 'PUT',
          body: JSON.stringify(styleForm),
        });
      } else {
        await apiFetch('/api/architectural-styles', {
          method: 'POST',
          body: JSON.stringify(styleForm),
        });
      }
      setStyleModal(false);
      notify('Stilius išsaugotas', 'success');
      await load();
    } catch {
      setStyleError('Nepavyko išsaugoti stiliaus');
    }
  };

  const saveBuilding = async (e: FormEvent) => {
    e.preventDefault();
    setBuildingError(null);
    const payload = {
      ...buildingForm,
      architect: buildingForm.architect || null,
      imageUrl: buildingForm.imageUrl || null,
    };
    try {
      if (editingBuildingId) {
        await apiFetch(`/api/buildings/${editingBuildingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/api/buildings', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setBuildingModal(false);
      notify('Pastatas išsaugotas', 'success');
      await load();
    } catch {
      setBuildingError('Nepavyko išsaugoti pastato');
    }
  };

  const doDelete = async () => {
    if (!confirmDelete) return;
    setDeleteError(null);
    try {
      if (confirmDelete.type === 'styles') {
        await apiFetch(`/api/architectural-styles/${confirmDelete.id}`, { method: 'DELETE' });
      } else if (confirmDelete.type === 'buildings') {
        await apiFetch(`/api/buildings/${confirmDelete.id}`, { method: 'DELETE' });
      } else if (confirmDelete.type === 'users') {
        await apiFetch(`/api/users/${confirmDelete.id}`, { method: 'DELETE' });
      } else {
        await apiFetch(`/api/comments/${confirmDelete.id}`, { method: 'DELETE' });
      }
      notify('Ištrinta', 'success');
      setConfirmDelete(null);
      await load();
    } catch {
      setDeleteError('Ištrinti nepavyko (gal yra susijusių įrašų)');
    }
  };

  return (
    <div className="fade-in">
      <div className="section-head">
        <h1>Administravimas</h1>
      </div>

      <div className="admin-tabs">
        <button
          type="button"
          className={`btn btn--sm ${tab === 'styles' ? '' : 'btn--ghost'}`}
          onClick={() => setTab('styles')}
        >
          Stiliai
        </button>
        <button
          type="button"
          className={`btn btn--sm ${tab === 'buildings' ? '' : 'btn--ghost'}`}
          onClick={() => setTab('buildings')}
        >
          Pastatai
        </button>
        <button
          type="button"
          className={`btn btn--sm ${tab === 'comments' ? '' : 'btn--ghost'}`}
          onClick={() => setTab('comments')}
        >
          Komentarai
        </button>
        <button
          type="button"
          className={`btn btn--sm ${tab === 'users' ? '' : 'btn--ghost'}`}
          onClick={() => setTab('users')}
        >
          Naudotojai
        </button>
      </div>

      {tab === 'styles' && (
        <section className="panel">
          <div className="btn-row">
            <button type="button" className="btn btn--sm" onClick={openCreateStyle}>
              Naujas stilius
            </button>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Pavadinimas</th>
                <th>Laikotarpis</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {styles.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>
                    {s.startYear}–{s.endYear}
                  </td>
                  <td>
                    <div className="btn-row">
                      <button
                        type="button"
                        className="btn btn--sm btn--ghost"
                        onClick={() => openEditStyle(s)}
                      >
                        Redaguoti
                      </button>
                      <button
                        type="button"
                        className="btn btn--sm btn--danger"
                        onClick={() => {
                          setDeleteError(null);
                          setConfirmDelete({ type: 'styles', id: s.id, label: s.name });
                        }}
                      >
                        Trinti
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'buildings' && (
        <section className="panel">
          <div className="btn-row">
            <button type="button" className="btn btn--sm" onClick={openCreateBuilding}>
              Naujas pastatas
            </button>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Pavadinimas</th>
                <th>Miestas</th>
                <th>Metai</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {buildings.map((b) => (
                <tr key={b.id}>
                  <td>{b.name}</td>
                  <td>{b.city}</td>
                  <td>{b.yearBuilt}</td>
                  <td>
                    <div className="btn-row">
                      <button
                        type="button"
                        className="btn btn--sm btn--ghost"
                        onClick={() => openEditBuilding(b)}
                      >
                        Redaguoti
                      </button>
                      <button
                        type="button"
                        className="btn btn--sm btn--danger"
                        onClick={() => {
                          setDeleteError(null);
                          setConfirmDelete({ type: 'buildings', id: b.id, label: b.name });
                        }}
                      >
                        Trinti
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'comments' && (
        <section className="panel">
          <div className="filters" style={{ marginBottom: '1.25rem' }}>
            <div className="field">
              <label htmlFor="f-building">Pastatas</label>
              <select
                id="f-building"
                value={filterBuildingId}
                onChange={(e) => setFilterBuildingId(e.target.value)}
              >
                <option value="">Visi</option>
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-style">Stilius</label>
              <select
                id="f-style"
                value={filterStyleId}
                onChange={(e) => setFilterStyleId(e.target.value)}
              >
                <option value="">Visi</option>
                {styles.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-user">Naudotojas</label>
              <select
                id="f-user"
                value={filterUserId}
                onChange={(e) => setFilterUserId(e.target.value)}
              >
                <option value="">Visi</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.username}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Pastatas</th>
                <th>Naudotojas</th>
                <th>Data</th>
                <th>Įvertinimas</th>
                <th>Tekstas</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredComments.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link to={`/buildings/${c.buildingId}`}>
                      {buildingMap[c.buildingId]?.name ?? `#${c.buildingId}`}
                    </Link>
                  </td>
                  <td>{userMap[c.userId] ?? `#${c.userId}`}</td>
                  <td>{new Date(c.createdAt).toLocaleDateString('lt-LT')}</td>
                  <td>{'★'.repeat(c.rating)}</td>
                  <td>{c.content}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn--sm btn--danger"
                      onClick={() => {
                        setDeleteError(null);
                        setConfirmDelete({
                          type: 'comments',
                          id: c.id,
                          label: c.content.slice(0, 40),
                        });
                      }}
                    >
                      Trinti
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredComments.length === 0 && <div className="empty">Komentarų nerasta.</div>}
        </section>
      )}

      {tab === 'users' && (
        <section className="panel">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Vartotojas</th>
                <th>Rolė</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.username}</td>
                  <td>{u.role}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn--sm btn--danger"
                      onClick={() => {
                        setDeleteError(null);
                        setConfirmDelete({ type: 'users', id: u.id, label: u.username });
                      }}
                    >
                      Trinti
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <Modal
        open={styleModal}
        title={editingStyleId ? 'Redaguoti stilių' : 'Naujas stilius'}
        onClose={() => setStyleModal(false)}
      >
        <form className="form-stack" onSubmit={saveStyle}>
          <div className="field">
            <label htmlFor="s-name">Pavadinimas</label>
            <input
              id="s-name"
              value={styleForm.name}
              onChange={(e) => setStyleForm({ ...styleForm, name: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="s-desc">Aprašymas</label>
            <textarea
              id="s-desc"
              value={styleForm.description}
              onChange={(e) => setStyleForm({ ...styleForm, description: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="s-from">Pradžia</label>
            <input
              id="s-from"
              type="number"
              value={styleForm.startYear}
              onChange={(e) => setStyleForm({ ...styleForm, startYear: Number(e.target.value) })}
            />
          </div>
          <div className="field">
            <label htmlFor="s-to">Pabaiga</label>
            <input
              id="s-to"
              type="number"
              value={styleForm.endYear}
              onChange={(e) => setStyleForm({ ...styleForm, endYear: Number(e.target.value) })}
            />
          </div>
          <button className="btn" type="submit">
            Išsaugoti
          </button>
          {styleError && (
            <p className="form-error" role="alert">
              {styleError}
            </p>
          )}
        </form>
      </Modal>

      <Modal
        open={buildingModal}
        title={editingBuildingId ? 'Redaguoti pastatą' : 'Naujas pastatas'}
        onClose={() => setBuildingModal(false)}
      >
        <form className="form-stack" onSubmit={saveBuilding}>
          <div className="field">
            <label htmlFor="b-name">Pavadinimas</label>
            <input
              id="b-name"
              value={buildingForm.name}
              onChange={(e) => setBuildingForm({ ...buildingForm, name: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="b-city">Miestas</label>
            <input
              id="b-city"
              value={buildingForm.city}
              onChange={(e) => setBuildingForm({ ...buildingForm, city: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="b-address">Adresas</label>
            <input
              id="b-address"
              value={buildingForm.address}
              onChange={(e) => setBuildingForm({ ...buildingForm, address: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="b-desc">Aprašymas</label>
            <textarea
              id="b-desc"
              value={buildingForm.description}
              onChange={(e) => setBuildingForm({ ...buildingForm, description: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="b-arch">Architektas</label>
            <input
              id="b-arch"
              value={buildingForm.architect}
              onChange={(e) => setBuildingForm({ ...buildingForm, architect: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="b-year">Statybos metai</label>
            <input
              id="b-year"
              type="number"
              value={buildingForm.yearBuilt}
              onChange={(e) =>
                setBuildingForm({ ...buildingForm, yearBuilt: Number(e.target.value) })
              }
            />
          </div>
          <div className="field">
            <label htmlFor="b-style">Stilius</label>
            <select
              id="b-style"
              value={buildingForm.architecturalStyleId}
              onChange={(e) =>
                setBuildingForm({
                  ...buildingForm,
                  architecturalStyleId: Number(e.target.value),
                })
              }
            >
              {styles.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="b-img">Nuotraukos URL</label>
            <input
              id="b-img"
              type="url"
              value={buildingForm.imageUrl}
              onChange={(e) => setBuildingForm({ ...buildingForm, imageUrl: e.target.value })}
            />
          </div>
          <button className="btn" type="submit">
            Išsaugoti
          </button>
          {buildingError && (
            <p className="form-error" role="alert">
              {buildingError}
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
          <button type="button" className="btn btn--danger" onClick={() => void doDelete()}>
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
