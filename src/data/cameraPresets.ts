export type CameraPresetId =
  | 'geral'
  | 'sala'
  | 'cozinha'
  | 'quarto'
  | 'banheiro'
  | 'topo';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  target: [number, number, number];
  theta: number;
  phi: number;
  radius: number;
}

export const cameraPresets: CameraPreset[] = [
  {
    id: 'geral',
    label: 'Geral',
    target: [0, 0.6, 0],
    theta: 0.68,
    phi: 0.85,
    radius: 8.8,
  },
  {
    id: 'sala',
    label: 'Sala & Mesa',
    target: [0.9, 0.6, 0.2],
    theta: -0.45,
    phi: 1.05,
    radius: 4.1,
  },
  {
    id: 'cozinha',
    label: 'Cozinha',
    target: [-1.6, 0.7, -0.2],
    theta: 0.55,
    phi: 0.95,
    radius: 4.2,
  },
  {
    id: 'quarto',
    label: 'Quarto',
    target: [3.1, 0.7, 0.1],
    theta: -0.65,
    phi: 0.98,
    radius: 4.3,
  },
  {
    id: 'banheiro',
    label: 'Banheiro',
    target: [-3.5, 0.6, -0.4],
    theta: 0.45,
    phi: 0.82,
    radius: 3.4,
  },
  {
    id: 'topo',
    label: 'Topo',
    target: [0, 0, 0],
    theta: 0,
    phi: 0.08,
    radius: 9.8,
  },
];

export function cameraPositionFor(
  preset: CameraPreset,
): [number, number, number] {
  const [tx, ty, tz] = preset.target;
  const sinPhi = Math.sin(preset.phi);
  return [
    tx + preset.radius * sinPhi * Math.sin(preset.theta),
    ty + preset.radius * Math.cos(preset.phi),
    tz + preset.radius * sinPhi * Math.cos(preset.theta),
  ];
}

export const defaultPreset = cameraPresets[0];
