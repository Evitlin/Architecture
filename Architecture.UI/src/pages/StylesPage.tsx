import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import type { ArchitecturalStyle, PagedResult } from '../api/types';
import { groupStylesByEra } from '../lib/eras';

export function StylesPage() {
  const [items, setItems] = useState<ArchitecturalStyle[]>([]);
  const [error, setError] = useState<string | null>(null);
  const eras = useMemo(() => groupStylesByEra(items), [items]);

  useEffect(() => {
    apiFetch<PagedResult<ArchitecturalStyle>>('/api/architectural-styles?page=1&pageSize=50')
      .then((r) => setItems(r.items))
      .catch(() => setError('Nepavyko įkelti stilių.'));
  }, []);

  return (
    <div className="fade-in">
      <div className="section-head">
        <h1>Architektūriniai stiliai</h1>
      </div>
      {error && <div className="error-box">{error}</div>}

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
    </div>
  );
}
