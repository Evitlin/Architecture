export interface PeriodOption {
  id: string;
  label: string;
  yearFrom?: number;
  yearTo?: number;
}

export const BUILDING_PERIODS: PeriodOption[] = [
  { id: 'all', label: 'Visi laikotarpiai' },
  { id: 'to-1500', label: 'Iki 1500', yearTo: 1500 },
  { id: '1500-1800', label: '1500–1800', yearFrom: 1500, yearTo: 1800 },
  { id: '1800-1918', label: '1800–1918', yearFrom: 1800, yearTo: 1918 },
  { id: '1918-1970', label: '1918–1970', yearFrom: 1918, yearTo: 1970 },
  { id: 'from-1970', label: 'Nuo 1970', yearFrom: 1970 },
];
