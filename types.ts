export enum TransportMode {
  SIMPLE_DIFFUSION = 'SIMPLE_DIFFUSION',
  FACILITATED_DIFFUSION = 'FACILITATED_DIFFUSION',
  ACTIVE_TRANSPORT = 'ACTIVE_TRANSPORT'
}

export interface Molecule {
  id: number;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100 (0-40 outside, 60-100 inside typically)
  isInside: boolean;
  type: 'O2' | 'Glucose' | 'Ion'; // Oxygen (Simple), Glucose (Facilitated), Ion (Active)
}

export interface SimulationState {
  molecules: Molecule[];
  atpCount: number;
  isPlaying: boolean;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}