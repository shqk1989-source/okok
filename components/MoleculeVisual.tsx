import React from 'react';
import { Molecule } from '../types';

interface MoleculeVisualProps {
  molecule: Molecule;
}

const MoleculeVisual: React.FC<MoleculeVisualProps> = ({ molecule }) => {
  let color = 'bg-gray-200';
  let size = 'w-3 h-3';
  let label = '';

  switch (molecule.type) {
    case 'O2':
      color = 'bg-blue-400';
      size = 'w-2 h-2';
      label = 'O₂';
      break;
    case 'Glucose':
      color = 'bg-green-500';
      size = 'w-5 h-5 hexagon'; // Hexagon handled by clip-path or shape
      label = 'Glu';
      break;
    case 'Ion':
      color = 'bg-yellow-400';
      size = 'w-3 h-3 rounded-full border-2 border-yellow-600';
      label = 'K⁺';
      break;
  }

  return (
    <div
      className={`absolute flex items-center justify-center rounded-full text-[8px] font-bold text-white shadow-sm molecule-transition ${color} ${size}`}
      style={{
        left: `${molecule.x}%`,
        top: `${molecule.y}%`,
        transform: 'translate(-50%, -50%)',
        opacity: 0.9,
        zIndex: 20
      }}
    >
      {molecule.size > 'w-3' ? label : ''} 
      {/* Only show label if big enough, or tooltip logic could go here */}
    </div>
  );
};

export default MoleculeVisual;