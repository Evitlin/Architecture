import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import type { ArchitecturalStyle, Building, PagedResult } from '../api/types';
import { groupStylesByEra } from '../lib/eras';

export function HomePage() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [styles, setStyles] = useState<ArchitecturalStyle[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [b, s] = await Promise.all([
          apiFetch<PagedResult<Building>>('/api/buildings?page=1&pageSize=8'),
          apiFetch<PagedResult<ArchitecturalStyle>>('/api/architectural-styles?page=1&pageSize=10'),
        ]);
        if (!alive) return;
        setBuildings(b.items);
        setStyles(s.items);
      } catch {
        if (alive) setError('Nepavyko įkelti archyvo. Ar API paleistas?');
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const styleName = useMemo(() => {
    const map = new Map(styles.map((s) => [s.id, s.name]));
    return (id: number) => map.get(id) ?? 'Stilius';
  }, [styles]);

  const eras = useMemo(() => groupStylesByEra(styles), [styles]);
  const featured = buildings[0];
  const rowTwo = buildings.slice(1, 3);
  const rowThree = buildings.slice(3, 6);

  return (
    <div className="fade-in home">
      <section className="hero-split">
        <div className="hero-split__media">
          <img
            src={
              featured?.imageUrl ??
              'https://picsum.photos/seed/paveldas-hero/1600/1000'
            }
            alt={featured?.name ?? 'Lietuvos architektūra'}
          />
        </div>
        <div className="hero-split__panel">
          <p className="eyebrow">Archyvas · Lietuva</p>
          <h1 className="brand-hero">PAVELDAS</h1>
          <p className="hero-lead">
            {featured
              ? `${featured.name} · ${featured.city} · ${featured.yearBuilt}`
              : 'Lietuvos architektūros archyvas'}
          </p>
          <div className="btn-row">
            <Link className="btn" to={featured ? `/buildings/${featured.id}` : '/buildings'}>
              {featured ? 'Žiūrėti pastatą' : 'Naršyti archyvą'}
            </Link>
            <Link className="btn btn--ghost" to="/buildings">
              Visas archyvas
            </Link>
          </div>
        </div>
      </section>

      {error && (
        <div className="page-pad">
          <div className="error-box">{error}</div>
        </div>
      )}

      <section className="section page-pad">
        <div className="section-head">
          <h2>Archyvo atranka</h2>
        </div>

        <div className="archive-grid">
          {rowTwo.map((b) => (
            <Link key={b.id} to={`/buildings/${b.id}`} className="card card--half">
              <img src={b.imageUrl ?? undefined} alt={b.name} />
              <div className="card-body">
                <h3>{b.name}</h3>
                <p className="card-sub">
                  {b.yearBuilt} · {styleName(b.architecturalStyleId)}
                </p>
              </div>
            </Link>
          ))}

          {rowThree.map((b) => (
            <Link key={b.id} to={`/buildings/${b.id}`} className="card card--third">
              <img src={b.imageUrl ?? undefined} alt={b.name} />
              <div className="card-body">
                <h3>{b.name}</h3>
                <p className="card-sub">
                  {b.yearBuilt} · {styleName(b.architecturalStyleId)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section page-pad section--styles">
        <div className="section-head">
          <h2>Architektūriniai stiliai</h2>
        </div>

        <div className="era-stack">
          {eras.map((era) => (
            <div key={era.id} className={`era-block ${era.tone}`}>
              <div className="era-label">
                <span>{era.title}</span>
              </div>
              <div className="period-grid period-grid--compact">
                {era.styles.map((s) => (
                  <Link key={s.id} to={`/styles/${s.id}`} className="period-card period-card--minimal">
                    <span className="period-years">
                      {s.startYear}–{s.endYear}
                    </span>
                    <strong>{s.name}</strong>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
