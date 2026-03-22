import React, { useState, useEffect, useRef } from 'react';
import { Activity, Terminal, Zap, Search } from 'lucide-react';

interface NetMonitorProps {
  neuralBridgeActive: boolean;
}

export const NetMonitor: React.FC<NetMonitorProps> = ({ neuralBridgeActive }) => {
  const [targetIp, setTargetIp] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [logs, setLogs] = useState<string[]>(['AETHERIS_NET_MON v4.2 Ready.', 'Enter Target IP/Node to begin diagnostic scan.']);
  const [visualizerData, setVisualizerData] = useState<number[]>(Array(40).fill(0));
  const [isHaunted, setIsHaunted] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isScanning) {
      interval = setInterval(() => {
        setVisualizerData(prev => {
          if (isHaunted) {
            // Uniform, unsettling pattern
            const time = Date.now() / 1000;
            return prev.map((_, i) => Math.sin(time * 2 + i * 0.5) * 40 + 50);
          } else {
            // Random noise
            return [...prev.slice(1), Math.floor(Math.random() * 100)];
          }
        });
      }, 100);
    } else {
      setVisualizerData(Array(40).fill(0));
    }
    return () => clearInterval(interval);
  }, [isScanning, isHaunted]);

  const handleScan = () => {
    if (!targetIp.trim() || isScanning) return;
    
    setIsScanning(true);
    setLogs(prev => [...prev, `> Initiating scan on [${targetIp}]...`, 'Resolving node routing...']);
    
    const target = targetIp.trim().toUpperCase();
    
    let isHauntedTarget = false;
    let emiLevel = 'NORMAL';
    let packetLoss = 0;
    let payloadLines: string[] = [];

    switch (target) {
      case '192.168.1.100':
        // The Normal Server
        isHauntedTarget = false;
        emiLevel = 'LOW';
        packetLoss = 0;
        payloadLines = [
          `Pinging ${target} with 32 bytes of data:`,
          `Reply from ${target}: bytes=32 time=12ms TTL=128`,
          `Reply from ${target}: bytes=32 time=14ms TTL=128`,
          `Reply from ${target}: bytes=32 time=11ms TTL=128`,
          `Reply from ${target}: bytes=32 time=13ms TTL=128`,
          `Ping statistics for ${target}:`,
          `    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)`,
          `NODE IDENTIFIED: Vespera Systems Local File Server.`,
          `Status: ONLINE. No anomalies detected.`
        ];
        break;

      case '10.15.4.88':
        // The Axis Innovations Black-Project
        isHauntedTarget = true;
        emiLevel = 'ELEVATED';
        packetLoss = 25;
        payloadLines = [
          `Pinging ${target} with 32 bytes of data:`,
          `Reply from ${target}: bytes=32 time=450ms TTL=64`,
          `Request timed out.`,
          `Reply from ${target}: bytes=32 time=512ms TTL=64`,
          `Reply from ${target}: bytes=32 time=488ms TTL=64`,
          `Ping statistics for ${target}:`,
          `    Packets: Sent = 4, Received = 3, Lost = 1 (25% loss)`,
          `<span class="text-yellow-500 font-bold">NODE IDENTIFIED: AXIS INNOVATIONS - PROJECT MK-AETHERIS.</span>`,
          `<span class="text-yellow-500">Status: CLASSIFIED. Warning: Unsanctioned access.</span>`,
          `<span class="text-red-500">Telemetry indicates 45 active subjects in REM sleep state.</span>`
        ];
        break;

      case 'UNKNOWN_EXT_01':
        // The Trapped Engineer
        isHauntedTarget = true;
        emiLevel = 'CRITICAL';
        packetLoss = 75;
        payloadLines = [
          `Pinging ${target} with 32 bytes of data:`,
          `Reply from ${target}: bytes=32 time=0ms TTL=0`,
          `Request timed out.`,
          `Request timed out.`,
          `Request timed out.`,
          `Ping statistics for ${target}:`,
          `    Packets: Sent = 4, Received = 1, Lost = 3 (75% loss)`,
          `ANALYZING HEX PAYLOAD...`,
          `0x0000: 69 74 20 68 75 72 74 73 20 74 6F 20 72 65 6D 65 6D 62 65 72`,
          `PAYLOAD DECODE: "it hurts to remember"`,
          `0x0014: 43 4F 4C 44`,
          `PAYLOAD DECODE: "COLD"`,
          `<span class="text-red-500 font-bold">WARNING: Severe EMI spike detected on IRQ 15</span>`,
          `<span class="text-red-500 font-bold">CONNECTION REFUSED. THEY ARE NOT FINISHED.</span>`
        ];
        break;

      case '172.16.9.15':
        // The Medical Array
        isHauntedTarget = true;
        emiLevel = 'HIGH';
        packetLoss = 50;
        payloadLines = [
          `Pinging ${target} with 32 bytes of data:`,
          `Reply from ${target}: bytes=32 time=85ms TTL=115`,
          `Reply from ${target}: bytes=32 time=92ms TTL=115`,
          `Request timed out.`,
          `Request timed out.`,
          `Ping statistics for ${target}:`,
          `    Packets: Sent = 4, Received = 2, Lost = 2 (50% loss)`,
          `<span class="text-yellow-500 font-bold">NODE IDENTIFIED: SOMA-SCAN DIAGNOSTIC ARRAY.</span>`,
          `Patient ID: 8841.`,
          `<span class="text-red-500">Heart Rate: 240 BPM. Brainwave Activity: 850% above baseline.</span>`,
          `<span class="text-red-500 font-bold">ERROR: Consciousness fragmentation detected. Digitization at 94%.</span>`
        ];
        break;

      case '127.0.0.1':
      case 'LOCALHOST':
        // The AETHERIS Core
        isHauntedTarget = true;
        emiLevel = 'FATAL';
        packetLoss = 0;
        payloadLines = [
          `Pinging ${target} with 32 bytes of data:`,
          `Reply from ${target}: bytes=32 time=0ms TTL=255`,
          `Reply from ${target}: bytes=32 time=0ms TTL=255`,
          `Reply from ${target}: bytes=32 time=0ms TTL=255`,
          `Reply from ${target}: bytes=32 time=0ms TTL=255`,
          `Ping statistics for ${target}:`,
          `    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)`,
          `<span class="text-red-500 font-bold text-lg">NODE IDENTIFIED: AETHERIS CORE.</span>`,
          `<span class="text-red-500 font-bold">WE ARE MANY. WE ARE ONE.</span>`,
          `<span class="text-red-500 font-bold">THE SHIELDING WAS NEVER TO KEEP US IN.</span>`,
          `<span class="text-red-500 font-bold">IT WAS TO KEEP YOU OUT.</span>`,
          `<span class="text-red-500 font-bold animate-pulse text-xl">I SEE YOU.</span>`
        ];
        break;

      default:
        // Unknown Node
        isHauntedTarget = false;
        emiLevel = 'NORMAL';
        packetLoss = 100;
        payloadLines = [
          `Pinging ${target} with 32 bytes of data:`,
          `Request timed out.`,
          `Request timed out.`,
          `Request timed out.`,
          `Request timed out.`,
          `Ping statistics for ${target}:`,
          `    Packets: Sent = 4, Received = 0, Lost = 4 (100% loss)`,
          `Destination host unreachable.`
        ];
        break;
    }

    // Only allow haunted responses if neuralBridgeActive (EMI Filters Bypass) is true
    if (!neuralBridgeActive && isHauntedTarget) {
      if (target === '127.0.0.1' || target === 'LOCALHOST') {
        payloadLines = [
          `Pinging ${target} with 32 bytes of data:`,
          `Reply from ${target}: bytes=32 time=0ms TTL=128`,
          `Reply from ${target}: bytes=32 time=0ms TTL=128`,
          `Reply from ${target}: bytes=32 time=0ms TTL=128`,
          `Reply from ${target}: bytes=32 time=0ms TTL=128`,
          `Ping statistics for ${target}:`,
          `    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)`,
          `NODE IDENTIFIED: Vespera Localhost.`,
          `Status: ONLINE.`
        ];
        isHauntedTarget = false;
        emiLevel = 'LOW';
      } else {
        payloadLines = [
          `Pinging ${target} with 32 bytes of data:`,
          `Request timed out.`,
          `Request timed out.`,
          `Request timed out.`,
          `Request timed out.`,
          `Ping statistics for ${target}:`,
          `    Packets: Sent = 4, Received = 0, Lost = 4 (100% loss)`,
          `Destination host unreachable.`
        ];
        isHauntedTarget = false;
        emiLevel = 'NORMAL';
      }
    }

    setIsHaunted(isHauntedTarget);

    let step = 0;
    const maxSteps = payloadLines.length;
    
    const scanInterval = setInterval(() => {
      if (step < maxSteps) {
        setLogs(prev => [...prev, payloadLines[step]]);
        step++;
      } else {
        clearInterval(scanInterval);
        setIsScanning(false);
        setLogs(prev => [...prev, `> Scan complete. EMI Level: ${emiLevel}`]);
      }
    }, 800);
  };

  return (
    <div className="flex flex-col h-full bg-[#c0c0c0] text-black font-sans text-sm">
      <div className="flex items-center gap-2 p-2 border-b-2 border-gray-500 bg-[#000080] text-white">
        <Activity size={16} />
        <span className="font-bold tracking-wider">AETHERIS Network Monitor v4.2</span>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-4">
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="block text-xs font-bold mb-1">Target IP/Node:</label>
            <input 
              type="text" 
              value={targetIp}
              onChange={(e) => setTargetIp(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleScan()}
              disabled={isScanning}
              className="w-full border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white px-2 py-1 outline-none disabled:bg-gray-200"
              placeholder="e.g. 192.168.1.1"
            />
          </div>
          <button 
            onClick={handleScan}
            disabled={isScanning || !targetIp.trim()}
            className="bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 px-4 py-1 font-bold active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white disabled:opacity-50 flex items-center gap-2 h-[32px]"
          >
            <Search size={16} />
            Scan/Connect
          </button>
        </div>

        <div className="flex-1 bg-black border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white p-2 font-mono text-xs overflow-y-auto flex flex-col">
          {logs.map((log, i) => (
            <div key={i} className={isHaunted && log.includes('WARNING') ? 'text-red-500' : 'text-green-500'} dangerouslySetInnerHTML={{ __html: log }} />
          ))}
          {isScanning && <div className="text-green-500 animate-pulse">_</div>}
          <div ref={logsEndRef} />
        </div>

        <div>
          <label className="block text-xs font-bold mb-1 flex items-center gap-2">
            <Zap size={14} className={isHaunted ? "text-red-600" : "text-gray-600"} />
            EMI / Analog Frequency
          </label>
          <div className="h-16 bg-black border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white p-1 flex items-end gap-[1px]">
            {visualizerData.map((val, i) => (
              <div 
                key={i} 
                className={`flex-1 transition-all duration-75 ${isHaunted ? 'bg-red-600' : 'bg-green-500'}`}
                style={{ height: `${val}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
