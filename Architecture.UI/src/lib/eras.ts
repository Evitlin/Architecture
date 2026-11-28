import type { ArchitecturalStyle } from '../api/types';

export interface EraGroup {
  id: string;
  title: string;
  tone: string;
  styles: ArchitecturalStyle[];
}

/** Year-based buckets so newly added styles land automatically by startYear. */
const ERA_DEFS = [
  { id: 'to-1600', title: 'Iki 1600', until: 1600, tone: 'era--a' },
  { id: '1600-1800', title: '1600–1800', until: 1800, tone: 'era--b' },
  { id: '1800-1920', title: '1800–1920', until: 1920, tone: 'era--c' },
  { id: '1920-1975', title: '1920–1975', until: 1975, tone: 'era--d' },
  { id: 'from-1975', title: 'Nuo 1975', until: 99999, tone: 'era--e' },
] as const;

export function groupStylesByEra(styles: ArchitecturalStyle[]): EraGroup[] {
  const sorted = [...styles].sort((a, b) => a.startYear - b.startYear);

  return ERA_DEFS.map((era, index) => {
    const from = index === 0 ? -Infinity : ERA_DEFS[index - 1].until;
    const groupStyles = sorted.filter((s) => s.startYear >= from && s.startYear < era.until);
    return {
      id: era.id,
      title: era.title,
      tone: era.tone,
      styles: groupStyles,
    };
  }).filter((g) => g.styles.length > 0);
}
