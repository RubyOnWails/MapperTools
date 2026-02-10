import type { ControlId, Region } from '../types/model';


export const regions: Region[] = [
  { id: 'north-america', name: 'North America', points: [[60, 80], [270, 90], [280, 210], [120, 240], [70, 190]] },
  { id: 'south-america', name: 'South America', points: [[220, 250], [320, 280], [300, 430], [230, 510], [180, 390]] },
  { id: 'europe', name: 'Europe', points: [[380, 80], [500, 90], [540, 170], [410, 200], [360, 130]] },
  { id: 'africa', name: 'Africa', points: [[420, 220], [560, 240], [600, 440], [520, 530], [400, 420]] },
  { id: 'asia', name: 'Asia', points: [[540, 70], [880, 80], [950, 230], [860, 330], [620, 250], [520, 160]] },
  { id: 'oceania', name: 'Oceania', points: [[820, 360], [940, 380], [960, 470], [830, 500], [760, 430]] }
];

export const controlPalette: Record<ControlId, string> = {
  neutral: '#4b5563',
  allies: '#2c7be5',
  axis: '#dc2626',
  ussr: '#b91c1c',
  japan: '#f97316',
  china: '#facc15'
};