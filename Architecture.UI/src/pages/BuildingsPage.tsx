import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import type { ArchitecturalStyle, Building, PagedResult } from '../api/types';
import { BUILDING_PERIODS } from '../lib/periods';

export function BuildingsPage() {
  const [items, setItems] = useState<Building[]>([]);
  const [styles, setStyles] = useState<ArchitecturalStyle[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [city, setCity] = useState('');
  const [styleId, setStyleId] = useState('');
  const [periodId, setPeriodId] = useState('all');
  const [openMenu, setOpenMenu] = useState<'city' | 'period' | 'style' | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const styleName = useMemo(() => {
    const map = new Map(styles.map((s) => [s.id, s.name]));
    return (id: number) => map.get(id) ?? 'Stilius';
  }, [styles]);

  const period = BUILDING_PERIODS.find((p) => p.id === periodId) ?? BUILDING_PERIODS[0];

  const cityLabel = city || 'Visi miestai';
  const styleLabel = styleId
    ? (styles.find((s) => String(s.id) === styleId)?.name ?? 'Stilius')
    : 'Visi stiliai';
  const periodLabel = period.label;

  useEffect(() => {
    (async () => {
      try {
        const [s, all] = await Promise.all([
          apiFetch<PagedResult<ArchitecturalStyle>>('/api/architectural-styles?page=1&pageSize=50'),
          apiFetch<PagedResult<Building>>('/api/buildings?page=1&pageSize=50'),
        ]);
        setStyles(s.items);
        const unique = [...new Set(all.items.map((b) => b.city))].sort((a, b) =>
          a.localeCompare(b, 'lt'),
        );
        setCities(unique);
      } catch {
        // ignore bootstrap errors; list fetch will show message
      }
    })();
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({
        page: String(page),
        pageSize: '9',
      });
      if (city) params.set('city', city);
      if (styleId) params.set('architecturalStyleId', styleId);
      if (period.yearFrom != null) params.set('yearFrom', String(period.yearFrom));
      if (period.yearTo != null) params.set('yearTo', String(period.yearTo));

      try {
        const data = await apiFetch<PagedResult<Building>>(`/api/buildings?${params}`);
        if (!alive) return;
        setItems(data.items);
        setTotalPages(Math.max(1, data.totalPages));
      } catch {
        if (alive) setError('Nepavyko gauti pastatų.');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [page, city, styleId, periodId, period.yearFrom, period.yearTo]);

  const pick = (kind: 'city' | 'period' | 'style', value: string) => {
    setPage(1);
    if (kind === 'city') setCity(value);
    if (kind === 'period') setPeriodId(value);
    if (kind === 'style') setStyleId(value);
    setOpenMenu(null);
  };

  return (
    <div className="fade-in">
      <div className="section-head">
        <h1>Pastatų archyvas</h1>
      </div>

      <nav className="filter-bar" aria-label="Filtrai">
        <div
          className={`filter-item ${openMenu === 'city' ? 'is-open' : ''} ${city ? 'is-active' : ''}`}
          onMouseEnter={() => setOpenMenu('city')}
          onMouseLeave={() => setOpenMenu(null)}
        >
          <button
            type="button"
            className="filter-trigger"
            onClick={() => setOpenMenu((m) => (m === 'city' ? null : 'city'))}
          >
            {cityLabel}
          </button>
          <div className="filter-menu">
            <button type="button" className={!city ? 'is-selected' : ''} onClick={() => pick('city', '')}>
              Visi miestai
            </button>
            {cities.map((c) => (
              <button
                key={c}
                type="button"
                className={city === c ? 'is-selected' : ''}
                onClick={() => pick('city', c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`filter-item ${openMenu === 'period' ? 'is-open' : ''} ${periodId !== 'all' ? 'is-active' : ''}`}
          onMouseEnter={() => setOpenMenu('period')}
          onMouseLeave={() => setOpenMenu(null)}
        >
          <button
            type="button"
            className="filter-trigger"
            onClick={() => setOpenMenu((m) => (m === 'period' ? null : 'period'))}
          >
            {periodLabel}
          </button>
          <div className="filter-menu">
            {BUILDING_PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={periodId === p.id ? 'is-selected' : ''}
                onClick={() => pick('period', p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`filter-item ${openMenu === 'style' ? 'is-open' : ''} ${styleId ? 'is-active' : ''}`}
          onMouseEnter={() => setOpenMenu('style')}
          onMouseLeave={() => setOpenMenu(null)}
        >
          <button
            type="button"
            className="filter-trigger"
            onClick={() => setOpenMenu((m) => (m === 'style' ? null : 'style'))}
          >
            {styleLabel}
          </button>
          <div className="filter-menu">
            <button
              type="button"
              className={!styleId ? 'is-selected' : ''}
              onClick={() => pick('style', '')}
            >
              Visi stiliai
            </button>
            {styles.map((s) => (
              <button
                key={s.id}
                type="button"
                className={styleId === String(s.id) ? 'is-selected' : ''}
                onClick={() => pick('style', String(s.id))}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {(city || styleId || periodId !== 'all') && (
        <div className="filter-active-row">
          <span>Aktyvūs:</span>
          {city && <em>{city}</em>}
          {periodId !== 'all' && <em>{periodLabel}</em>}
          {styleId && <em>{styleLabel}</em>}
          <button
            type="button"
            className="filter-clear"
            onClick={() => {
              setCity('');
              setStyleId('');
              setPeriodId('all');
              setPage(1);
            }}
          >
            Išvalyti
          </button>
        </div>
      )}

      {loading && <div className="loading">Kraunama…</div>}
      {error && <div className="error-box">{error}</div>}
      {!loading && !error && items.length === 0 && <div className="empty">Nerasta pastatų.</div>}

      <div className="archive-grid">
        {items.map((b, i) => {
          const mod = i % 5;
          const size = mod < 2 ? 'card--half' : 'card--third';
          return (
            <Link key={b.id} to={`/buildings/${b.id}`} className={`card ${size}`}>
              <img src={b.imageUrl ?? undefined} alt={b.name} />
              <div className="card-body">
                <h3>{b.name}</h3>
                <p className="card-sub">
                  {b.yearBuilt} · {styleName(b.architecturalStyleId)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="pager">
        <button
          type="button"
          className="btn btn--ghost"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Ankstesnis
        </button>
        <span>
          {page} / {totalPages}
        </span>
        <button
          type="button"
          className="btn btn--ghost"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Kitas
        </button>
      </div>
    </div>
  );
}
