export interface Region {
  id: string;
  points: [number, number][];
}

export const regions: Region[] = [
  { id: 'north-america', points: [[60, 80], [270, 90], [280, 210], [120, 240], [70, 190]] },
  { id: 'south-america', points: [[220, 250], [320, 280], [300, 430], [230, 510], [180, 390]] },
  { id: 'europe', points: [[380, 80], [500, 90], [540, 170], [410, 200], [360, 130]] },
  { id: 'africa', points: [[420, 220], [560, 240], [600, 440], [520, 530], [400, 420]] },
  { id: 'asia', points: [[540, 70], [880, 80], [950, 230], [860, 330], [620, 250], [520, 160]] },
  { id: 'oceania', points: [[820, 360], [940, 380], [960, 470], [830, 500], [760, 430]] }
];

export const palette: Record<string, [number, number, number]> = {
  neutral: [75, 85, 99],
  allies: [44, 123, 229],
  axis: [220, 38, 38],
  ussr: [185, 28, 28],
  japan: [249, 115, 22],
  china: [250, 204, 21]
};
