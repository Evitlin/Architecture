import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import type { ArchitecturalStyle, Building, PagedResult } from '../api/types';

export function StyleDetailPage() {
  const { id } = useParams();
  const [style, setStyle] = useState<ArchitecturalStyle | null>(null);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const [s, b] = await Promise.all([
          apiFetch<ArchitecturalStyle>(`/api/architectural-styles/${id}`),
          apiFetch<PagedResult<Building>>(
            `/api/buildings?page=1&pageSize=20&architecturalStyleId=${id}`,
          ),
        ]);
        setStyle(s);
        setBuildings(b.items);
      } catch {
        setError('Stilius nerastas.');
      }
    })();
  }, [id]);

  if (error) return <div className="error-box">{error}</div>;
  if (!style) return <div className="loading">Kraunama…</div>;

  return (
    <div className="fade-in">
      <section className="panel">
        <div className="meta">
          <span>
            {style.startYear}–{style.endYear}
          </span>
        </div>
        <h1>{style.name}</h1>
        <p>{style.description}</p>
      </section>

      <section className="section" style={{ marginTop: '2rem' }}>
        <div className="section-head">
          <h2>Pastatai šiame stiliuje</h2>
        </div>
        <div className="grid-mixed">
          {buildings.map((b) => (
            <Link key={b.id} to={`/buildings/${b.id}`} className="card card--md">
              <img src={b.imageUrl ?? undefined} alt={b.name} />
              <div className="card-body">
                <h3>{b.name}</h3>
                <div className="meta">
                  <span>{b.city}</span>
                  <span>{b.yearBuilt}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
