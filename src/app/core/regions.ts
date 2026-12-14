import { Region } from './models';

/** Areas users can pick from. Add more here; listings reference them by id. */
export const REGIONS: readonly Region[] = [
  { id: 'belfast', name: 'Belfast', nation: 'Northern Ireland' },
  { id: 'birmingham', name: 'Birmingham', nation: 'England' },
  { id: 'bristol', name: 'Bristol', nation: 'England' },
  { id: 'cardiff', name: 'Cardiff', nation: 'Wales' },
  { id: 'coventry', name: 'Coventry', nation: 'England' },
  { id: 'edinburgh', name: 'Edinburgh', nation: 'Scotland' },
  { id: 'glasgow', name: 'Glasgow', nation: 'Scotland' },
  { id: 'leeds', name: 'Leeds', nation: 'England' },
  { id: 'leicester', name: 'Leicester', nation: 'England' },
  { id: 'liverpool', name: 'Liverpool', nation: 'England' },
  { id: 'london', name: 'London', nation: 'England' },
  { id: 'manchester', name: 'Manchester', nation: 'England' },
  { id: 'newcastle', name: 'Newcastle', nation: 'England' },
  { id: 'nottingham', name: 'Nottingham', nation: 'England' },
  { id: 'plymouth', name: 'Plymouth', nation: 'England' },
  { id: 'sheffield', name: 'Sheffield', nation: 'England' },
  { id: 'swansea', name: 'Swansea', nation: 'Wales' },
];

export function findRegion(id: string | null | undefined): Region | undefined {
  return REGIONS.find((r) => r.id === id);
}
