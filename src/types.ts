export type ScreenId =
  | 'landing'
  | 'celebration'
  | 'memories'
  | 'reasons'
  | 'letter'
  | 'final'
  | 'us';

export const EXPERIENCE_NAV: { id: ScreenId; label: string }[] = [
  { id: 'celebration', label: 'Celebration' },
  { id: 'memories', label: 'Memories' },
  { id: 'reasons', label: 'Reasons' },
  { id: 'letter', label: 'Letter' },
  { id: 'final', label: 'Finale' },
  { id: 'us', label: 'Us ♡' },
];
