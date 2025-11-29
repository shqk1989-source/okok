import React, { useState, useEffect, useCallback, useRef } from 'react';
import Membrane from './components/Membrane';
import MoleculeVisual from './components/MoleculeVisual';
import ChatInterface from './components/ChatInterface';
import { TransportMode, Molecule } from './types';

const INITIAL_MOLECULE_COUNT = 15;

const App: React.FC = () => {
  const [mode, setMode] = useState<TransportMode>(TransportMode.SIMPLE_DIFFUSION);
  const [molecules, setMolecules] = useState<Molecule[]>([]);
  const [atp, setAtp] = useState(5); // Start with 5 ATP
  const [isPumpActive, setIsPumpActive] = useState(false);
  
  // Animation loop ref
  const requestRef = useRef<number>();
  
  // Initialize Molecules based on mode
  const initMolecules = useCallback((selectedMode: TransportMode) => {
    const newMolecules: Molecule[] = [];
    const type = selectedMode === TransportMode.SIMPLE_DIFFUSION ? 'O2' 
               : selectedMode === TransportMode.FACILITATED_DIFFUSION ? 'Glucose' 
               : 'Ion';
    
    for (let i = 0; i < INITIAL_MOLECULE_COUNT; i++) {
      newMolecules.push({
        id: i,
        // High concentration outside (top), low inside (bottom) usually
        // For Active Transport: usually Low Outside -> High Inside (against gradient)
        // But for visual simplicity, let's keep "Top = High Concentration" for passive, 
        // and "Bottom = High Concentration" for Active to show pumping UP.
        
        x: Math.random() * 90 + 5,
        y: selectedMode === TransportMode.ACTIVE_TRANSPORT 
           ? (Math.random() < 0.2 ? Math.random() * 35 : 65 + Math.random() * 30) // More inside (bottom)
           : (Math.random() < 0.8 ? Math.random() * 35 : 65 + Math.random() * 30), // More outside (top)
        isInside: false, // Calculated dynamically based on Y
        type: type as any
      });
    }
    setMolecules(newMolecules);
  }, []);

  useEffect(() => {
    initMolecules(mode);
  }, [mode, initMolecules]);

  // Simulation Tick
  const updateSimulation = useCallback(() => {
    setMolecules(prevMolecules => {
      let pumpUsed = false;

      const updated = prevMolecules.map(mol => {
        let { x, y } = mol;
        const speed = 0.4;
        
        // Random Brownian Motion
        x += (Math.random() - 0.5) * speed;
        y += (Math.random() - 0.5) * speed;

        // Boundary Check (0-100%)
        if (x < 2) x = 2; if (x > 98) x = 98;
        if (y < 2) y = 2; if (y > 98) y = 98;

        // Membrane Barrier Logic (Membrane is roughly at 45% - 55%)
        const membraneTop = 42;
        const membraneBottom = 58;
        const isCurrentlyInside = y > 50;
        
        // Transport Logic
        if (mode === TransportMode.SIMPLE_DIFFUSION) {
           // Can pass through freely anywhere
           // Just natural diffusion gradient takes care of it eventually
        } else if (mode === TransportMode.FACILITATED_DIFFUSION) {
           // Can only pass through the middle channel (approx x=45 to x=55)
           const inChannelZone = x > 45 && x < 55;
           
           if (!inChannelZone) {
             // Bounce off membrane if not in channel
             if (y > membraneTop && y < 50) y = membraneTop;
             if (y < membraneBottom && y >= 50) y = membraneBottom;
           }
        } else if (mode === TransportMode.ACTIVE_TRANSPORT) {
            // Can only pass if Pump is Active and in zone
            const inPumpZone = x > 45 && x < 55;
            
            // Logic: Move from Outside (Top, Low Conc) to Inside (Bottom, High Conc)
            // Or usually active transport establishes gradient. 
            // Let's assume we want to push from Top to Bottom against "resistance" or if simply strictly regulated.
            
            if (inPumpZone && y > membraneTop && y < membraneBottom) {
                // Molecule is in the pump
                if (atp > 0) {
                   // Pump Action: Push it down
                   y += 1; 
                   // We need to flag this to consume ATP in the state update outside map if possible, 
                   // but doing it inside map is tricky. 
                   // Simplified: If in pump zone and active, it moves faster through.
                } else {
                   // Stuck or bounce
                   if (y < 50) y = membraneTop;
                   else y = membraneBottom;
                }
            } else {
                // Bounce off membrane
                if (y > membraneTop && y < 50) y = membraneTop;
                if (y < membraneBottom && y >= 50) y = membraneBottom;
            }
        }

        return { ...mol, x, y, isInside: y > 50 };
      });
      
      return updated;
    });

    requestRef.current = requestAnimationFrame(updateSimulation);
  }, [mode, atp]);

  // Start/Stop loop
  useEffect(() => {
    requestRef.current = requestAnimationFrame(updateSimulation);
    return () => cancelAnimationFrame(requestRef.current!);
  }, [updateSimulation]);

  // Handle Active Transport Pump Logic
  const handlePump = () => {
    if (mode !== TransportMode.ACTIVE_TRANSPORT) return;
    if (atp <= 0) {
      alert("ATP不足！请补充能量。");
      return;
    }

    setIsPumpActive(true);
    setAtp(prev => prev - 1);
    
    // Animate pump for 1 second then stop
    setTimeout(() => {
      // Move one molecule that is near the top gate to the bottom
      setMolecules(prev => {
        const index = prev.findIndex(m => m.y < 45 && m.x > 40 && m.x < 60);
        if (index !== -1) {
           const newMols = [...prev];
           newMols[index].y = 65; // Push through
           return newMols;
        }
        return prev;
      });
      setIsPumpActive(false);
    }, 500);
  };

  const getModeDescription = () => {
    switch(mode) {
      case TransportMode.SIMPLE_DIFFUSION:
        return "O₂ 等小分子气体通过磷脂双分子层直接进入细胞。不需要能量，顺浓度梯度（高 -> 低）。";
      case TransportMode.FACILITATED_DIFFUSION:
        return "葡萄糖等分子通过通道蛋白进入细胞。不需要能量，顺浓度梯度，但需要特定蛋白协助。";
      case TransportMode.ACTIVE_TRANSPORT:
        return "离子(如K⁺)通过载体蛋白逆浓度梯度运输（低 -> 高）。需要消耗 ATP 能量。";
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-100 font-sans text-slate-800">
      
      {/* Header */}
      <header className="bg-slate-900 text-white p-4 shadow-md z-30">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
            <span className="text-blue-400">Bio</span>Transport
            <span className="text-xs bg-blue-600 px-2 py-1 rounded-full">Simulator</span>
          </h1>
          <div className="text-xs md:text-sm text-slate-400">
            细胞生物学交互演示
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        
        {/* Simulation Area (Left/Top) */}
        <div className="flex-1 relative bg-gradient-to-b from-blue-50 to-indigo-100 overflow-hidden border-r border-slate-200">
          
          {/* Labels */}
          <div className="absolute top-4 left-4 text-slate-500 font-bold tracking-widest text-sm z-0">
            细胞外液 (Extra-cellular)
          </div>
          <div className="absolute bottom-4 left-4 text-slate-500 font-bold tracking-widest text-sm z-0">
            细胞内液 (Intra-cellular) / 细胞质
          </div>

          {/* Molecule Rendering */}
          {molecules.map(m => <MoleculeVisual key={m.id} molecule={m} />)}

          {/* Membrane */}
          <Membrane mode={mode} isPumpActive={isPumpActive} />

          {/* Active Transport Controls (Overlay) */}
          {mode === TransportMode.ACTIVE_TRANSPORT && (
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 mt-20 z-20 flex flex-col items-center">
                <div className="bg-white/90 p-2 rounded-lg shadow-lg backdrop-blur-sm border border-yellow-400 mb-2">
                   <div className="text-xs font-bold text-yellow-600 mb-1 text-center">ATP (能量)</div>
                   <div className="flex gap-1 justify-center">
                      {Array.from({length: 5}).map((_, i) => (
                        <div key={i} className={`w-3 h-3 rounded-full ${i < atp ? 'bg-yellow-400' : 'bg-gray-200'}`}></div>
                      ))}
                   </div>
                </div>
                <button 
                  onClick={handlePump}
                  disabled={atp === 0 || isPumpActive}
                  className="bg-yellow-500 hover:bg-yellow-600 active:bg-yellow-700 text-white font-bold py-2 px-4 rounded-full shadow-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:scale-100 flex items-center gap-2"
                >
                   <span>⚡ 消耗 ATP 泵入</span>
                </button>
                <button 
                  onClick={() => setAtp(5)}
                  className="mt-2 text-xs text-blue-600 hover:underline"
                >
                  + 补充 ATP (线粒体工作)
                </button>
             </div>
          )}

        </div>

        {/* Controls & Chat (Right/Bottom) */}
        <div className="w-full md:w-96 bg-white flex flex-col shadow-xl z-20 md:border-l border-slate-200">
          
          {/* Control Panel */}
          <div className="p-6 border-b border-slate-200 bg-slate-50">
            <h2 className="text-lg font-bold mb-4 text-slate-800">运输模式选择</h2>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setMode(TransportMode.SIMPLE_DIFFUSION)}
                className={`p-3 rounded-lg text-left transition-all border ${
                  mode === TransportMode.SIMPLE_DIFFUSION 
                  ? 'bg-blue-100 border-blue-500 text-blue-800 shadow-sm' 
                  : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold text-sm">自由扩散 (Simple Diffusion)</div>
                <div className="text-xs opacity-75 mt-1">O₂, CO₂ 等小分子，顺浓度</div>
              </button>

              <button
                onClick={() => setMode(TransportMode.FACILITATED_DIFFUSION)}
                className={`p-3 rounded-lg text-left transition-all border ${
                  mode === TransportMode.FACILITATED_DIFFUSION 
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-800 shadow-sm' 
                  : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold text-sm">协助扩散 (Facilitated Diffusion)</div>
                <div className="text-xs opacity-75 mt-1">葡萄糖等，需蛋白，不耗能</div>
              </button>

              <button
                onClick={() => setMode(TransportMode.ACTIVE_TRANSPORT)}
                className={`p-3 rounded-lg text-left transition-all border ${
                  mode === TransportMode.ACTIVE_TRANSPORT 
                  ? 'bg-rose-100 border-rose-500 text-rose-800 shadow-sm' 
                  : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold text-sm">主动运输 (Active Transport)</div>
                <div className="text-xs opacity-75 mt-1">离子等，逆浓度，消耗ATP</div>
              </button>
            </div>

            <div className="mt-4 p-3 bg-blue-50 rounded-md border border-blue-100 text-sm text-slate-700">
               <span className="font-bold block mb-1">当前原理：</span>
               {getModeDescription()}
            </div>
            
            <div className="mt-4 flex gap-2">
                 <button 
                   onClick={() => initMolecules(mode)}
                   className="flex-1 py-2 border border-slate-300 rounded text-sm hover:bg-slate-100"
                 >
                   重置分子
                 </button>
            </div>
          </div>

          {/* Chat Panel */}
          <div className="flex-1 p-4 overflow-hidden h-[400px] md:h-auto">
             <ChatInterface currentMode={mode} />
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;