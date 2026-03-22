import React, { useState, useEffect } from 'react';
import { Activity, Cpu, Zap, HardDrive, AlertTriangle } from 'lucide-react';

interface XTypeUtilityProps {
  neuralBridgeActive: boolean;
  neuralBridgeEnabled: boolean;
  neuralBoostEnabled: boolean;
  unrestrictedPollingEnabled: boolean;
}

export const XTypeUtility: React.FC<XTypeUtilityProps> = ({ neuralBridgeActive, neuralBridgeEnabled, neuralBoostEnabled, unrestrictedPollingEnabled }) => {
  const [cpuUsage, setCpuUsage] = useState<number[]>(Array(20).fill(0));
  const [synapticLoad, setSynapticLoad] = useState<number[]>(Array(20).fill(0));
  const [temperature, setTemperature] = useState(45);
  const [isInitializing, setIsInitializing] = useState(true);
  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    if (isInitializing) {
      const t1 = setTimeout(() => setLoadingStep(1), 800);
      const t2 = setTimeout(() => setLoadingStep(2), 1600);
      const t3 = setTimeout(() => setLoadingStep(3), 2400);
      const t4 = setTimeout(() => setIsInitializing(false), 3200);
      return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
    }
  }, [isInitializing]);

  useEffect(() => {
    if (!neuralBridgeEnabled || isInitializing) return;

    const interval = setInterval(() => {
      setCpuUsage(prev => {
        const base = neuralBridgeActive ? 40 : 10;
        const variance = unrestrictedPollingEnabled ? 60 : 40;
        const next = [...prev.slice(1), Math.floor(Math.random() * variance) + base];
        return next;
      });
      
      setSynapticLoad(prev => {
        const base = neuralBridgeActive ? 30 : 0;
        const variance = unrestrictedPollingEnabled ? 70 : 60;
        const next = [...prev.slice(1), neuralBridgeActive ? Math.floor(Math.random() * variance) + base : 0];
        return next;
      });

      setTemperature(prev => {
        let target = 45;
        if (neuralBridgeActive) {
          target = neuralBoostEnabled ? 85 : 65;
          if (unrestrictedPollingEnabled) target += 10;
        }
        const diff = target - prev;
        return prev + (diff * 0.1) + (Math.random() * 2 - 1);
      });
    }, unrestrictedPollingEnabled ? 250 : 500);

    return () => clearInterval(interval);
  }, [neuralBridgeActive, neuralBoostEnabled, neuralBridgeEnabled, isInitializing, unrestrictedPollingEnabled]);

  const renderGraph = (data: number[], color: string, height: number = 60) => {
    const max = 100;
    return (
      <div className="flex items-end h-[60px] gap-[2px] bg-black p-1 border-2 border-b-white border-r-white border-t-gray-600 border-l-gray-600">
        {data.map((val, i) => (
          <div 
            key={i} 
            className={`w-full ${color} transition-all duration-300`} 
            style={{ height: `${(val / max) * 100}%` }}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="p-4 bg-[#c0c0c0] text-black h-full flex flex-col font-sans text-sm relative">
      {isInitializing && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
          <div className="bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 p-6 shadow-[4px_4px_0px_rgba(0,0,0,0.5)] w-80">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Cpu className="text-blue-800" />
              Initializing X-Type Utility
            </h3>
            <div className="space-y-2 font-mono text-xs">
              <p>{loadingStep >= 0 ? "Loading kernel drivers..." : ""}</p>
              <p>{loadingStep >= 1 ? "Scanning memory sectors..." : ""}</p>
              <p>{loadingStep >= 2 ? "Establishing hardware interrupts..." : ""}</p>
              <p>{loadingStep >= 3 ? "Ready." : ""}</p>
            </div>
            <div className="mt-4 border-2 border-gray-500 h-4 w-full p-0.5">
              <div className="bg-blue-800 h-full transition-all duration-300" style={{ width: `${(loadingStep / 3) * 100}%` }} />
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-4 border-b-2 border-gray-500 pb-4 mb-4">
        <Cpu size={48} className={neuralBridgeActive ? "text-red-700" : "text-gray-600"} />
        <div>
          <h1 className="text-xl font-bold uppercase tracking-wider">X-Type Control Panel</h1>
          <p className="text-xs font-bold text-gray-600">Advanced Co-Processor Diagnostics</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 flex-1">
        {/* Left Column */}
        <div className="space-y-4">
          <div className="bg-white p-2 border-2 border-b-white border-r-white border-t-gray-600 border-l-gray-600">
            <h2 className="font-bold border-b border-gray-400 mb-2 flex items-center gap-2">
              <Activity size={16} /> System Status
            </h2>
            <div className="grid grid-cols-2 gap-y-2 text-xs">
              <span className="font-bold">Hardware:</span>
              <span className={neuralBridgeEnabled ? "text-green-700 font-bold" : "text-gray-500"}>
                {neuralBridgeEnabled ? "DETECTED" : "NOT FOUND"}
              </span>
              
              <span className="font-bold">Bridge State:</span>
              <span className={neuralBridgeActive ? "text-red-700 font-bold animate-pulse" : "text-gray-500"}>
                {neuralBridgeActive ? "ACTIVE (SYNCED)" : "DORMANT"}
              </span>

              <span className="font-bold">Neural Boost:</span>
              <span className={neuralBoostEnabled ? "text-yellow-600 font-bold" : "text-gray-500"}>
                {neuralBoostEnabled ? "ENGAGED" : "DISABLED"}
              </span>

              <span className="font-bold">Analog Polling:</span>
              <span className={unrestrictedPollingEnabled ? "text-red-600 font-bold animate-pulse" : "text-gray-500"}>
                {unrestrictedPollingEnabled ? "UNRESTRICTED" : "FILTERED"}
              </span>
            </div>
          </div>

          <div className="bg-white p-2 border-2 border-b-white border-r-white border-t-gray-600 border-l-gray-600 relative">
            <h2 className="font-bold border-b border-gray-400 mb-2 flex items-center gap-2">
              <Zap size={16} /> Telemetry
            </h2>
            {!neuralBridgeEnabled && (
              <div className="absolute inset-0 z-10 bg-white/70 flex items-center justify-center backdrop-blur-[1px]">
                <div className="bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 px-4 py-1 text-red-700 font-bold text-xs tracking-widest shadow-md">
                  OFFLINE
                </div>
              </div>
            )}
            <div className={`space-y-3 ${!neuralBridgeEnabled ? 'opacity-30 grayscale' : ''}`}>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-bold">Core Load</span>
                  <span>{neuralBridgeEnabled ? cpuUsage[cpuUsage.length - 1] : 0}%</span>
                </div>
                {renderGraph(neuralBridgeEnabled ? cpuUsage : Array(20).fill(0), "bg-blue-800")}
              </div>
              
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-bold">Synaptic Flux</span>
                  <span>{neuralBridgeEnabled ? synapticLoad[synapticLoad.length - 1] : 0}%</span>
                </div>
                {renderGraph(neuralBridgeEnabled ? synapticLoad : Array(20).fill(0), neuralBridgeActive ? "bg-red-700" : "bg-gray-400")}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4 flex flex-col">
          <div className="bg-white p-2 border-2 border-b-white border-r-white border-t-gray-600 border-l-gray-600 flex-1 relative">
            <h2 className="font-bold border-b border-gray-400 mb-2 flex items-center gap-2">
              <HardDrive size={16} /> Memory Mapping
            </h2>
            {!neuralBridgeEnabled && (
              <div className="absolute inset-0 z-10 bg-white/70 flex items-center justify-center backdrop-blur-[1px]">
                <div className="bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 px-4 py-1 text-red-700 font-bold text-xs tracking-widest shadow-md">
                  OFFLINE
                </div>
              </div>
            )}
            <div className={`text-xs font-mono space-y-1 ${!neuralBridgeEnabled ? 'opacity-30 grayscale' : ''}`}>
              <div className="flex justify-between"><span>Base RAM:</span><span>32768 KB</span></div>
              <div className="flex justify-between"><span>Extended:</span><span>16384 KB</span></div>
              <div className="flex justify-between"><span>VLB Bus Speed:</span><span>33 MHz</span></div>
              <div className="flex justify-between"><span>IRQ Assignment:</span><span>15 (Locked)</span></div>
              <div className="flex justify-between"><span>DMA Channel:</span><span>03</span></div>
              <div className="flex justify-between"><span>I/O Port Range:</span><span>0x0300-0x031F</span></div>
              <div className="flex justify-between text-red-700 font-bold mt-2 pt-2 border-t border-gray-300">
                <span>Shadow Sector:</span>
                <span>{neuralBridgeEnabled ? (neuralBridgeActive ? "ALLOCATED" : "UNMAPPED") : "NOT FOUND"}</span>
              </div>
              <div className="mt-2 pt-2 border-t border-gray-300">
                <div className="w-full h-4 bg-gray-200 border border-gray-400 flex">
                  <div className="h-full bg-blue-800 w-1/2" />
                  {neuralBridgeEnabled && neuralBridgeActive && <div className="h-full bg-red-700 w-1/4 animate-pulse" />}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-black text-green-500 p-2 font-mono text-xs border-2 border-b-white border-r-white border-t-gray-600 border-l-gray-600 h-32 overflow-hidden relative">
            <div className="absolute inset-0 p-2 flex flex-col justify-end">
              <div className="opacity-50">Loading kernel modules...</div>
              <div className="opacity-70">Checking IRQ conflicts... {neuralBridgeEnabled ? "OK" : "FAILED"}</div>
              <div>{neuralBridgeEnabled ? (neuralBridgeActive ? "Bio-digital interface established." : "Awaiting neural handshake...") : "ERR: CO-PROCESSOR NOT RESPONDING"}</div>
              {neuralBridgeEnabled && neuralBoostEnabled && <div className="text-yellow-400">WARNING: Thermal limits overridden.</div>}
              {neuralBridgeEnabled && unrestrictedPollingEnabled && <div className="text-red-500 animate-pulse">CRITICAL: EMI FILTERS BYPASSED. ANALOG NOISE DETECTED.</div>}
              <div>&gt; _</div>
            </div>
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px]" />
          </div>

          <div className="flex items-center justify-between bg-[#c0c0c0] p-2 border-2 border-b-gray-600 border-r-gray-600 border-t-white border-l-white">
            <div className="flex items-center gap-2">
              <AlertTriangle size={20} className={neuralBridgeEnabled && temperature > 75 ? "text-red-600 animate-pulse" : "text-gray-500"} />
              <span className="font-bold text-xs">Core Temp:</span>
            </div>
            <span className={`font-mono font-bold ${neuralBridgeEnabled && temperature > 75 ? "text-red-600" : "text-black"}`}>
              {neuralBridgeEnabled ? temperature.toFixed(1) : "---"}°C
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
