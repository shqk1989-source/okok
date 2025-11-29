import React from 'react';
import { TransportMode } from '../types';

interface MembraneProps {
  mode: TransportMode;
  isPumpActive: boolean;
}

const Phospholipid: React.FC = () => (
  <div className="flex flex-col items-center mx-[-2px] membrane-head">
    <div className="w-4 h-4 rounded-full bg-indigo-300 border border-indigo-400 z-10"></div>
    <div className="w-0.5 h-6 bg-indigo-200 opacity-60"></div>
    <div className="w-0.5 h-6 bg-indigo-200 opacity-60 mt-1"></div>
    <div className="w-4 h-4 rounded-full bg-indigo-300 border border-indigo-400 z-10"></div>
  </div>
);

const ChannelProtein: React.FC = () => (
  <div className="relative w-16 h-24 mx-4 flex items-center justify-center">
    <div className="absolute inset-0 bg-emerald-500 rounded-lg opacity-80 transform scale-x-75"></div>
    <div className="absolute w-2 h-full bg-emerald-800 opacity-30"></div> {/* The channel hole */}
    <span className="relative z-10 text-xs text-white font-bold">通道蛋白</span>
  </div>
);

const CarrierProtein: React.FC<{ active: boolean }> = ({ active }) => (
  <div className={`relative w-20 h-24 mx-4 flex items-center justify-center transition-transform duration-500 ${active ? 'rotate-180' : ''}`}>
    <div className="absolute w-full h-full bg-rose-500 rounded-2xl flex flex-col justify-between p-1">
        <div className="h-2 bg-rose-700 rounded-t w-full"></div>
        <div className="h-2 bg-rose-700 rounded-b w-full"></div>
    </div>
    <span className="relative z-10 text-xs text-white font-bold text-center">
      载体蛋白<br/>(泵)
    </span>
  </div>
);

const Membrane: React.FC<MembraneProps> = ({ mode, isPumpActive }) => {
  // Generate a bunch of phospholipids
  const lipids = Array.from({ length: 40 });

  return (
    <div className="absolute top-1/2 left-0 w-full transform -translate-y-1/2 h-24 flex items-center justify-center z-10">
      
      {/* Left side lipids */}
      <div className="flex w-full justify-end overflow-hidden">
         {lipids.slice(0, 15).map((_, i) => <Phospholipid key={`l-${i}`} />)}
      </div>

      {/* Dynamic Protein insertion based on mode */}
      <div className="flex-shrink-0 mx-2">
        {mode === TransportMode.SIMPLE_DIFFUSION && (
             <div className="flex">
                <Phospholipid />
                <Phospholipid />
                <Phospholipid />
             </div>
        )}
        {mode === TransportMode.FACILITATED_DIFFUSION && <ChannelProtein />}
        {mode === TransportMode.ACTIVE_TRANSPORT && <CarrierProtein active={isPumpActive} />}
      </div>

      {/* Right side lipids */}
      <div className="flex w-full justify-start overflow-hidden">
        {lipids.slice(15).map((_, i) => <Phospholipid key={`r-${i}`} />)}
      </div>

      {/* Membrane Label */}
      <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 text-indigo-200 text-sm font-semibold opacity-70">
        磷脂双分子层 (细胞膜)
      </div>
    </div>
  );
};

export default Membrane;