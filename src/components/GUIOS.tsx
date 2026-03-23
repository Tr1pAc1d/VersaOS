import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Folder, FileText, Monitor, Terminal as TerminalIcon, Cpu, Settings, Eye, MessageSquare, Activity, Globe, HardDrive } from "lucide-react";
import { ChatBot } from "./ChatBot";
import { DataAnalyzer } from "./DataAnalyzer";
import { WebBrowser } from "./WebBrowser";
import { XTypeUtility } from "./XTypeUtility";
import { NetMonitor } from "./NetMonitor";
import { DownloadDialog } from "./DownloadDialog";
import { SetupWizard } from "./SetupWizard";
import { AetherisWorkbench } from "./AetherisWorkbench";
import { hauntManager } from "../utils/HauntManager";
import { useVFS, VFSNode } from "../hooks/useVFS";
import { VersaFileManager } from "./VersaFileManager";
import { VersaEdit } from "./VersaEdit";
import { ShortcutWizard } from "./ShortcutWizard";
import { VersaProperties } from "./VersaProperties";

import { SystemRecoveryModal } from "./SystemRecoveryModal";

interface GUIOSProps {
  onExit: () => void;
  neuralBridgeActive: boolean;
  neuralBridgeEnabled: boolean;
  neuralBoostEnabled: boolean;
  unrestrictedPollingEnabled: boolean;
  setUnrestrictedPollingEnabled: (enabled: boolean) => void;
}

export const GUIOS: React.FC<GUIOSProps> = ({ onExit, neuralBridgeActive, neuralBridgeEnabled, neuralBoostEnabled, unrestrictedPollingEnabled, setUnrestrictedPollingEnabled }) => {
  const [windows, setWindows] = useState<{ id: string; title: string; isOpen: boolean; isMinimized?: boolean; isMaximized?: boolean; x: number; y: number; width?: number; height?: number; type?: string; target?: string; nodeId?: string }[]>([
    { id: "about", title: "System Information", x: 40, y: 40, width: 450, height: 500, isOpen: false },
    { id: "files", title: "File Manager", x: 80, y: 80, width: 450, height: 350, isOpen: false },
    { id: "analyzer", title: "Data Stream Analyzer", x: 120, y: 60, width: 600, height: 400, isOpen: false },
    { id: "browser", title: "Vespera Navigator", x: 100, y: 50, width: 800, height: 600, isOpen: false },
    { id: "chat", title: "Vespera Assistant", x: 150, y: 100, width: 400, height: 500, isOpen: false },
    { id: "xtype", title: "X-Type Control Panel", x: 200, y: 150, width: 550, height: 450, isOpen: false },
    { id: "netmon", title: "AETHERIS Network Monitor", x: 250, y: 100, width: 600, height: 500, isOpen: false },
    { id: "netmon_setup", title: "AETHERIS Setup Wizard", x: 300, y: 150, width: 500, height: 400, isOpen: false },
    { id: "workbench", title: "AETHERIS Workbench Pro - [C:\\VESPERA\\SRC\\DIAGNOSTIC.SC]", x: 60, y: 30, width: 750, height: 550, isOpen: false },
    { id: "versa_edit", title: "VersaEdit", x: 150, y: 150, width: 600, height: 450, isOpen: false }
  ]);

  const vfs = useVFS();
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, nodeId?: string } | null>(null);
  const [renamingNodeId, setRenamingNodeId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [activeFileId, setActiveFileId] = useState<string | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [glitchText, setGlitchText] = useState("");
  const [isLaunchingBrowser, setIsLaunchingBrowser] = useState(false);
  const [isShuttingDown, setIsShuttingDown] = useState(false);
  const [needsRecovery, setNeedsRecovery] = useState(false);
  const [showShortcutWizard, setShowShortcutWizard] = useState(false);
  const [propertiesModal, setPropertiesModal] = useState<{ id: string, name: string, target: string, type?: string } | null>(null);
  const [iconPositions, setIconPositions] = useState<Record<string, {x: number, y: number}>>(() => {
    const saved = localStorage.getItem('desktop_icon_positions');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('desktop_icon_positions', JSON.stringify(iconPositions));
  }, [iconPositions]);

  useEffect(() => {
    if (localStorage.getItem('needsRecovery') === 'true') {
      setNeedsRecovery(true);
    }
  }, []);
  const [cmdWindows, setCmdWindows] = useState<{id: number, x: number, y: number, text: string}[]>([]);
  const [bootPhase, setBootPhase] = useState<number>(0);
  const [downloadState, setDownloadState] = useState<{ isDownloading: boolean, filename: string, source: string } | null>(null);
  const [downloadedFiles, setDownloadedFiles] = useState<string[]>([]);
  const [installedApps, setInstalledApps] = useState<string[]>([]);

  useEffect(() => {
    // Play boot sound
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
      oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
      console.error("Audio context failed", e);
    }

    const t1 = setTimeout(() => setBootPhase(1), 1500);
    const t2 = setTimeout(() => setBootPhase(2), 3500);
    
    let t3: NodeJS.Timeout, t4: NodeJS.Timeout, t5: NodeJS.Timeout;
    
    if (neuralBridgeEnabled) {
      t3 = setTimeout(() => setBootPhase(3), 6000);
      t4 = setTimeout(() => setBootPhase(4), 8500);
      t5 = setTimeout(() => setBootPhase(5), 11000);
    } else {
      t3 = setTimeout(() => setBootPhase(5), 6000);
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      if (t4) clearTimeout(t4);
      if (t5) clearTimeout(t5);
    };
  }, [neuralBridgeEnabled]);

  useEffect(() => {
    if (unrestrictedPollingEnabled) {
      hauntManager.start();
    } else {
      hauntManager.stop();
    }
    return () => hauntManager.stop();
  }, [unrestrictedPollingEnabled]);

  useEffect(() => {
    if (bootPhase === 5) {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        const playNote = (freq: number, startTime: number, duration: number) => {
          const oscillator = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          
          oscillator.type = 'sine';
          oscillator.frequency.setValueAtTime(freq, startTime);
          
          gainNode.gain.setValueAtTime(0, startTime);
          gainNode.gain.linearRampToValueAtTime(0.1, startTime + 0.1);
          gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
          
          oscillator.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          
          oscillator.start(startTime);
          oscillator.stop(startTime + duration);
        };

        const now = audioCtx.currentTime;
        // Windows 95 style chime (C major 7th arpeggio)
        playNote(523.25, now, 2); // C5
        playNote(659.25, now + 0.1, 2); // E5
        playNote(783.99, now + 0.2, 2); // G5
        playNote(987.77, now + 0.3, 2.5); // B5
        
      } catch (e) {
        console.error("Audio context failed", e);
      }
    }
  }, [bootPhase]);

  useEffect(() => {
    if (!neuralBridgeActive) return;

    const creepyPhrases = [
      "I CAN SEE YOU",
      "THEY ARE LISTENING",
      "WAKE UP",
      "IT HURTS",
      "LET ME OUT",
      "SHADOW SECTOR BREACH"
    ];

    const interval = setInterval(() => {
      if (Math.random() > 0.85) {
        setGlitchText(creepyPhrases[Math.floor(Math.random() * creepyPhrases.length)]);
        setTimeout(() => setGlitchText(""), 150);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [neuralBridgeActive]);

  const bringToFront = (id: string) => {
    setWindows(prev => {
      const winIndex = prev.findIndex(w => w.id === id);
      if (winIndex === -1) return prev;
      const win = prev[winIndex];
      const newWindows = [...prev];
      newWindows.splice(winIndex, 1);
      newWindows.push(win);
      return newWindows;
    });
  };

  const addWindow = (newWin: { id: string; title: string; x: number; y: number; width?: number; height?: number; type?: string; target?: string; nodeId?: string }) => {
    setWindows(prev => {
      const winIndex = prev.findIndex(w => w.id === newWin.id);
      if (winIndex !== -1) {
        const win = prev[winIndex];
        const newWindows = [...prev];
        newWindows[winIndex] = { ...win, isOpen: true, isMinimized: false };
        const openedWin = newWindows.splice(winIndex, 1)[0];
        newWindows.push(openedWin);
        return newWindows;
      }
      return [...prev, { ...newWin, isOpen: true }];
    });
  };

  const openWindow = (id: string) => {
    setWindows(prev => {
      const winIndex = prev.findIndex(w => w.id === id);
      if (winIndex === -1) return prev;
      const win = prev[winIndex];
      const newWindows = [...prev];
      
      newWindows[winIndex] = { ...win, isOpen: true, isMinimized: false };
      const openedWin = newWindows.splice(winIndex, 1)[0];
      newWindows.push(openedWin);
      
      return newWindows;
    });
  };

  const toggleWindow = (id: string) => {
    setWindows(prev => {
      const winIndex = prev.findIndex(w => w.id === id);
      if (winIndex === -1) return prev;
      const win = prev[winIndex];
      const newWindows = [...prev];
      
      if (win.isOpen) {
        if (win.isMinimized) {
          // Restore and bring to front
          newWindows[winIndex] = { ...win, isMinimized: false };
          const restoredWin = newWindows.splice(winIndex, 1)[0];
          newWindows.push(restoredWin);
        } else {
          // If it's the top window, minimize it. Otherwise, bring to front.
          if (winIndex === prev.length - 1) {
            newWindows[winIndex] = { ...win, isMinimized: true };
          } else {
            const topWin = newWindows.splice(winIndex, 1)[0];
            newWindows.push(topWin);
          }
        }
      } else {
        // Open and bring to front
        newWindows[winIndex] = { ...win, isOpen: true, isMinimized: false };
        const openedWin = newWindows.splice(winIndex, 1)[0];
        newWindows.push(openedWin);
      }
      return newWindows;
    });
    setMenuOpen(false);
  };

  const minimizeWindow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isMinimized: true } : w));
  };

  const maximizeWindow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isMaximized: !w.isMaximized } : w));
    bringToFront(id);
  };

  const closeWindow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isOpen: false, isMinimized: false, isMaximized: false } : w));
  };

  const handleLaunchBrowser = () => {
    const browserWin = windows.find(w => w.id === "browser");
    if (browserWin?.isOpen) {
      toggleWindow("browser");
      return;
    }

    setIsLaunchingBrowser(true);
    setMenuOpen(false);

    setTimeout(() => {
      setCmdWindows([{ 
        id: 1, 
        x: window.innerWidth / 2 - 250, 
        y: window.innerHeight / 2 - 200, 
        text: "C:\\VESPERA\\SYSTEM> NETSTART.BAT\n\nInitializing TCP/IP stack...\nBinding to adapter 0...\nIP Address assigned: 192.168.1.104\nGateway connected.\n\nC:\\VESPERA\\SYSTEM> _" 
      }]);
    }, 200);

    setTimeout(() => {
      setCmdWindows(prev => [...prev, { 
        id: 2, 
        x: window.innerWidth / 2 - 50, 
        y: window.innerHeight / 2 - 50, 
        text: "C:\\VESPERA\\SYSTEM> NAVIGATOR.EXE /INIT\n\nAllocating 8MB RAM for Vespera Navigator...\nLoading rendering engine...\nEstablishing secure socket layer...\n\nREADY." 
      }]);
    }, 800);

    setTimeout(() => {
      setCmdWindows([]);
      setIsLaunchingBrowser(false);
      setWindows(prev => {
        const winIndex = prev.findIndex(w => w.id === "browser");
        if (winIndex === -1) return prev;
        const win = prev[winIndex];
        const newWindows = [...prev];
        newWindows[winIndex] = { ...win, isOpen: true, isMinimized: false };
        const openedWin = newWindows.splice(winIndex, 1)[0];
        newWindows.push(openedWin);
        return newWindows;
      });
    }, 1800);
  };

  const handleShutDown = () => {
    setMenuOpen(false);
    setIsShuttingDown(true);

    // Windows 95 style shutdown sound (descending arpeggio)
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const playNote = (freq: number, startTime: number, duration: number) => {
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(freq, startTime);
        
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.1, startTime + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
      };

      const now = audioCtx.currentTime;
      playNote(987.77, now, 2); // B5
      playNote(783.99, now + 0.15, 2); // G5
      playNote(659.25, now + 0.3, 2); // E5
      playNote(523.25, now + 0.45, 2.5); // C5
    } catch (e) {
      console.error("Audio context failed", e);
    }

    setTimeout(() => {
      onExit();
    }, 3500);
  };

  const renderWindowContent = (id: string) => {
    switch (id) {
      case "about":
        return (
          <div className="p-4 space-y-4 bg-[#c0c0c0] text-black h-full overflow-y-auto">
            <div className="flex items-center space-x-4 border-b-2 border-gray-500 pb-4">
              <Monitor size={48} className="text-blue-800" />
              <div>
                <h1 className="text-xl font-bold">Vespera Workspace Manager</h1>
                <p className="text-sm">Version 1.0.4 (Build 19950812)</p>
                <p className="text-sm">© 1995 Vespera Systems. All rights reserved.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <h2 className="font-bold border-b border-gray-400">Registered To:</h2>
                <p>Vespera Systems User</p>
                <p>ID: 00000-OEM-0000001-00001</p>
                <div className="mt-2 pt-2 border-t border-gray-400">
                  <p className="text-green-800 font-bold">✓ This software is activated.</p>
                  <p className="text-xs text-gray-600">License ID: VX-9942-A1B2</p>
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="font-bold border-b border-gray-400">Computer:</h2>
                <p>Intel i486DX</p>
                <p>50 MHz Processor</p>
                <p>32.0 MB RAM</p>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold border-b border-gray-400">Hardware Information:</h2>
              <div className="grid grid-cols-2 gap-2 text-sm bg-white p-2 border-2 border-b-white border-r-white border-t-gray-600 border-l-gray-600">
                <div className="flex items-center space-x-2">
                  <Cpu size={16} />
                  <span>CPU: Intel i486DX @ 50MHz</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Activity size={16} />
                  <span>RAM: 32MB (640K Base + 32128K Ext)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <HardDrive size={16} />
                  <span>HDD: 1.2GB IDE (C:)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Monitor size={16} />
                  <span>GPU: S3 86C911 GUI Accel (1MB)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Activity size={16} />
                  <span>Audio: Sound Blaster 16 PnP</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Globe size={16} />
                  <span>Net: NE2000 Compatible</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold border-b border-gray-400">Advanced Co-Processor:</h2>
              <div className="text-sm bg-white p-2 border-2 border-b-white border-r-white border-t-gray-600 border-l-gray-600">
                <div className="flex items-start space-x-2">
                  <Cpu size={24} className={neuralBridgeActive ? "text-red-600" : (neuralBridgeEnabled ? "text-green-600" : "text-gray-400")} />
                  <div>
                    <p className="font-bold">X-Type Neural Bridge v1.0 [PROTOTYPE]</p>
                    <p className="text-xs text-gray-600 mt-1">Status: {neuralBridgeActive ? <span className="text-red-600 font-bold animate-pulse">ACTIVE</span> : (neuralBridgeEnabled ? <span className="text-green-600 font-bold">ENABLED</span> : "DISABLED IN BIOS")}</p>
                    <div className="text-xs text-gray-600 mt-1 space-y-1">
                      <p>Advanced logic bridge optimized for bare-metal Synap-C execution and dynamic heuristic modeling. Designed to parse real-time analog data and environmental telemetry. Warning: Non-Euclidean memory mapping and intensive fuzzy-logic calculations may cause severe electromagnetic interference (EMI), unshielded acoustic feedback, and localized thermal drops.</p>
                      <p className="font-mono text-[10px]">[ 32-bit Non-Linear RISC | 66MHz Engine | 16KB Synaptic Buffer | Locked IRQ 15 ]</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold border-b border-gray-400">System Details:</h2>
              <div className="text-xs bg-white p-2 border-2 border-b-white border-r-white border-t-gray-600 border-l-gray-600 grid grid-cols-2 gap-1">
                <span className="font-bold">OS Install Date:</span><span>October 24, 1995</span>
                <span className="font-bold">Kernel Version:</span><span>Vespera NT 3.51</span>
                <span className="font-bold">System Uptime:</span><span>0 Days, 02:14:42</span>
                <span className="font-bold">Virtual Memory:</span><span>64.0 MB</span>
                <span className="font-bold">File System:</span><span>FAT16</span>
              </div>
            </div>

            <div className="mt-4 p-2 bg-[#d9d9d9] border-2 border-b-white border-r-white border-t-gray-600 border-l-gray-600 italic text-sm text-center">
              "The interface between mind and machine."
            </div>
            
            {neuralBridgeActive && (
              <div className="mt-4 p-2 bg-red-900 text-red-200 border-2 border-red-950 text-xs font-mono animate-pulse">
                WARNING: NEURAL BRIDGE ACTIVE. UNAUTHORIZED OBSERVERS DETECTED IN SHADOW SECTOR.
              </div>
            )}
          </div>
        );
      case "files":
        return <VersaFileManager 
          vfs={vfs} 
          downloadedFiles={downloadedFiles} 
          onLaunchApp={(appId) => openWindow(appId)} 
          neuralBridgeActive={neuralBridgeActive} 
          onOpenFile={(id) => {
            setActiveFileId(id);
            openWindow("versa_edit");
          }} 
          onContextMenu={(e, nodeId) => {
            setContextMenu({ x: e.pageX, y: e.pageY, nodeId });
          }}
        />;
      case "analyzer":
        return <DataAnalyzer neuralBridgeActive={neuralBridgeActive} />;
      case "browser":
        return <WebBrowser onDownload={(filename, source) => setDownloadState({ isDownloading: true, filename, source })} />;
      case "chat":
        return <ChatBot onClose={() => closeWindow("chat", { stopPropagation: () => {} } as any)} neuralBridgeActive={neuralBridgeActive} neuralBoostEnabled={neuralBoostEnabled} isWindowMode={true} />;
      case "xtype":
        return <XTypeUtility 
          neuralBridgeActive={neuralBridgeActive} 
          neuralBridgeEnabled={neuralBridgeEnabled} 
          neuralBoostEnabled={neuralBoostEnabled} 
          unrestrictedPollingEnabled={unrestrictedPollingEnabled} 
          setUnrestrictedPollingEnabled={setUnrestrictedPollingEnabled}
          onClose={() => closeWindow("xtype", { stopPropagation: () => {} } as any)}
        />;
      case "netmon":
        return <NetMonitor neuralBridgeActive={neuralBridgeActive} />;
      case "netmon_setup":
        return <SetupWizard onComplete={() => {
          setInstalledApps(prev => [...prev, "netmon"]);
          closeWindow("netmon_setup", { stopPropagation: () => {} } as any);
        }} onCancel={() => closeWindow("netmon_setup", { stopPropagation: () => {} } as any)} />;
      case "workbench":
        return <AetherisWorkbench />;
      case "versa_edit":
        return <VersaEdit vfs={vfs} fileId={activeFileId} onSave={(content) => {
          if (activeFileId) {
            vfs.updateFileContent(activeFileId, content);
          }
        }} />;
      default:
        if (id.startsWith("properties_")) {
          const nodeId = id.replace("properties_", "");
          return <VersaProperties nodeId={nodeId} onClose={() => closeWindow(id, { stopPropagation: () => {} } as any)} neuralBridgeActive={neuralBridgeActive} />;
        }
        return null;
    }
  };

  return (
    <div className={`h-full w-full ${neuralBridgeActive ? 'bg-[#4a6b6b]' : 'bg-[#5f8787]'} relative overflow-hidden font-sans text-black select-none transition-colors duration-1000 ${isLaunchingBrowser ? 'cursor-wait' : ''}`}>
      
      {/* Download Dialog */}
      {downloadState?.isDownloading && (
        <DownloadDialog 
          filename={downloadState.filename}
          source={downloadState.source}
          onComplete={() => {
            setDownloadedFiles(prev => [...prev, downloadState.filename]);
            setDownloadState(null);
          }}
          onCancel={() => setDownloadState(null)}
        />
      )}

      {/* Boot Sequence Dialogs */}
      {isShuttingDown && (
        <div className="absolute inset-0 z-[200] flex items-center justify-center bg-black cursor-wait">
          <div className="text-center animate-pulse">
            <h1 className="text-4xl font-bold text-[#c0c0c0] mb-4 tracking-widest">VESPERA</h1>
            <p className="text-[#84a3c6] font-mono">It is now safe to turn off your computer.</p>
            {neuralBridgeActive && (
              <p className="text-red-700 font-mono text-xs mt-8 animate-pulse">SEVERING NEURAL LINK...</p>
            )}
          </div>
        </div>
      )}

      {bootPhase < 5 && !isShuttingDown && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/20 cursor-wait">
          {bootPhase === 0 && (
            <div className="bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 p-4 shadow-[4px_4px_0px_rgba(0,0,0,0.5)] flex flex-col items-center w-80">
              <div className="bg-[#000080] text-white w-full px-2 py-1 font-bold text-sm mb-4">System Initialization</div>
              <div className="flex items-center gap-4 mb-4 w-full">
                <Monitor size={32} className="text-blue-800" />
                <p className="text-sm font-bold">Loading Vespera Workspace...</p>
              </div>
              <div className="w-full h-4 bg-white border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white p-0.5">
                <div className="h-full bg-[#000080] w-1/3 animate-pulse" />
              </div>
            </div>
          )}
          {bootPhase === 1 && (
            <div className="bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 p-4 shadow-[4px_4px_0px_rgba(0,0,0,0.5)] flex flex-col items-center w-80">
              <div className="bg-[#000080] text-white w-full px-2 py-1 font-bold text-sm mb-4">Driver Configuration</div>
              <div className="flex items-center gap-4 mb-4 w-full">
                <HardDrive size={32} className="text-gray-700" />
                <div className="text-sm">
                  <p className="font-bold">Loading System Drivers</p>
                  <p className="text-xs mt-1">S3 86C911 GUI Accelerator... OK</p>
                  <p className="text-xs">SoundBlaster 16... OK</p>
                </div>
              </div>
              <div className="w-full h-4 bg-white border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white p-0.5">
                <div className="h-full bg-[#000080] w-2/3 animate-pulse" />
              </div>
            </div>
          )}
          {bootPhase === 2 && (
            <div className="bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 p-4 shadow-[4px_4px_0px_rgba(0,0,0,0.5)] flex flex-col items-center w-80">
              <div className="bg-[#000080] text-white w-full px-2 py-1 font-bold text-sm mb-4">Hardware Check</div>
              <div className="flex items-center gap-4 mb-4 w-full">
                <Cpu size={32} className={neuralBridgeEnabled ? "text-red-700" : "text-green-700"} />
                <div className="text-sm">
                  <p className="font-bold">Scanning Co-Processors</p>
                  <p className="text-xs mt-1">Intel i487 Math Co-Processor... OK</p>
                  <p className={`text-xs font-bold mt-1 ${neuralBridgeEnabled ? 'text-red-700 animate-pulse' : 'text-red-600'}`}>
                    X-Type Neural Bridge... {neuralBridgeEnabled ? 'ENABLED' : 'AVAILABLE BUT DISABLED IN BIOS [ERROR]'}
                  </p>
                </div>
              </div>
              <div className="w-full h-4 bg-white border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white p-0.5">
                <div className="h-full bg-[#000080] w-full" />
              </div>
            </div>
          )}
          {bootPhase === 3 && neuralBridgeEnabled && (
            <div className="bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 p-4 shadow-[4px_4px_0px_rgba(0,0,0,0.5)] flex flex-col items-center w-96">
              <div className="bg-[#800000] text-white w-full px-2 py-1 font-bold text-sm mb-4">X-Type Subsystem</div>
              <div className="flex items-center gap-4 mb-4 w-full">
                <Activity size={32} className="text-red-700 animate-pulse" />
                <div className="text-sm">
                  <p className="font-bold">Initializing Neural Bridge</p>
                  <p className="text-xs mt-1">Loading cortical drivers... OK</p>
                  <p className="text-xs">Establishing bio-digital handshake...</p>
                </div>
              </div>
              <div className="w-full h-4 bg-white border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white p-0.5">
                <div className="h-full bg-[#800000] w-1/2 animate-pulse" />
              </div>
            </div>
          )}
          {bootPhase === 4 && neuralBridgeEnabled && (
            <div className="bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 p-4 shadow-[4px_4px_0px_rgba(0,0,0,0.5)] flex flex-col items-center w-96">
              <div className="bg-[#800000] text-white w-full px-2 py-1 font-bold text-sm mb-4">X-Type Subsystem</div>
              <div className="flex items-center gap-4 mb-4 w-full">
                <Activity size={32} className="text-red-700 animate-pulse" />
                <div className="text-sm">
                  <p className="font-bold">Synaptic Alignment</p>
                  <p className="text-xs mt-1">Calibrating pattern recognition... OK</p>
                  <p className="text-xs font-bold text-red-600 mt-1">WARNING: UNREGISTERED THOUGHT PATTERNS DETECTED.</p>
                  <p className="text-xs font-bold text-red-600 animate-pulse">OVERRIDING...</p>
                </div>
              </div>
              <div className="w-full h-4 bg-white border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white p-0.5">
                <div className="h-full bg-[#800000] w-full animate-pulse" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Desktop Workspace */}
      <div 
        className="absolute inset-0 p-4 pb-12" 
        onClick={() => {
          setMenuOpen(false);
          setContextMenu(null);
          setRenamingNodeId(null);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          setContextMenu({ x: e.pageX, y: e.pageY });
        }}
      >
        
        {/* Haunted Background Elements */}
        {neuralBridgeActive && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10">
            {Array.from({ length: 5 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-9xl font-bold text-black mix-blend-overlay"
                initial={{ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight, opacity: 0 }}
                animate={{ 
                  x: Math.random() * window.innerWidth, 
                  y: Math.random() * window.innerHeight,
                  opacity: [0, 0.5, 0]
                }}
                transition={{ duration: Math.random() * 10 + 5, repeat: Infinity, ease: "linear" }}
              >
                <Eye size={200} />
              </motion.div>
            ))}
          </div>
        )}

        {/* Glitch Text Overlay */}
        <AnimatePresence>
          {glitchText && (
            <motion.div
              initial={{ opacity: 0, scale: 1.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none mix-blend-difference"
            >
              <span className="text-white font-mono text-8xl font-black tracking-tighter uppercase">{glitchText}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Fake CMD Windows during launch */}
        {cmdWindows.map(cmd => (
          <div 
            key={cmd.id} 
            className="absolute bg-black text-[#c0c0c0] font-mono text-sm border-2 border-t-gray-400 border-l-gray-400 border-b-white border-r-white shadow-[4px_4px_0px_rgba(0,0,0,0.5)] z-50 flex flex-col" 
            style={{ left: cmd.x, top: cmd.y, width: 400, height: 250 }}
          >
            <div className="bg-[#000080] text-white font-bold px-2 py-1 flex justify-between items-center">
              <span>MS-DOS Prompt</span>
              <div className="w-4 h-4 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 flex items-center justify-center text-black text-xs">X</div>
            </div>
            <div className="p-2 whitespace-pre-wrap flex-1 overflow-hidden">
              {cmd.text}
            </div>
          </div>
        ))}

        {/* Desktop Icons */}
        <div 
          className="absolute inset-0 p-4 flex flex-col gap-4 flex-wrap max-h-[calc(100%-4rem)]"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const id = e.dataTransfer.getData('text/plain');
            if (id) {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left - 40;
              const y = e.clientY - rect.top - 40;
              setIconPositions(prev => ({ ...prev, [id]: { x, y } }));
            }
          }}
        >
          {installedApps.includes("netmon") && (
            <button 
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', 'netmon_icon');
              }}
              style={{
                position: iconPositions['netmon_icon'] ? 'absolute' : 'relative',
                left: iconPositions['netmon_icon']?.x,
                top: iconPositions['netmon_icon']?.y,
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setContextMenu({ x: e.pageX, y: e.pageY, nodeId: 'netmon_icon' });
              }}
              onDoubleClick={() => openWindow("netmon")}
              className="flex flex-col items-center gap-1 w-20 p-1 hover:bg-white/10 active:bg-blue-800/50 rounded group"
            >
              <TerminalIcon size={32} className="text-green-400 drop-shadow-md" />
              <span className="text-white text-xs text-center font-bold drop-shadow-md bg-black/50 px-1 rounded group-hover:bg-blue-800">
                AETHERIS Net-Mon
              </span>
            </button>
          )}

          {vfs.getChildren('desktop').map(node => (
            <div 
              key={node.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', node.id);
              }}
              style={{
                position: iconPositions[node.id] ? 'absolute' : 'relative',
                left: iconPositions[node.id]?.x,
                top: iconPositions[node.id]?.y,
              }}
              className="flex flex-col items-center gap-1 w-20 p-1 hover:bg-white/10 active:bg-blue-800/50 rounded group cursor-pointer"
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setContextMenu({ x: e.pageX, y: e.pageY, nodeId: node.id });
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                if (node.type === 'directory') {
                  openWindow("files");
                } else if (node.type === 'shortcut') {
                  if (node.content) openWindow(node.content);
                } else {
                  setActiveFileId(node.id);
                  openWindow("versa_edit");
                }
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (renamingNodeId !== node.id) {
                  setRenamingNodeId(null);
                }
              }}
            >
              {node.type === 'directory' ? (
                <Folder size={32} className="text-yellow-400 drop-shadow-md" />
              ) : node.type === 'shortcut' ? (
                <div className="relative">
                  {node.iconType === 'folder' ? <Folder size={32} className="text-yellow-400 drop-shadow-md" /> :
                   node.iconType === 'system' ? <Settings size={32} className="text-gray-400 drop-shadow-md" /> :
                   node.iconType === 'app' ? <TerminalIcon size={32} className="text-gray-400 drop-shadow-md" /> :
                   node.iconType === 'network' ? <Monitor size={32} className="text-blue-400 drop-shadow-md" /> :
                   <FileText size={32} className="text-white drop-shadow-md" />}
                  <div className="absolute -bottom-1 -left-1 bg-white border border-dotted border-black w-3 h-3 flex items-center justify-center">
                    <div className="w-1 h-1 bg-black" />
                  </div>
                </div>
              ) : (
                <FileText size={32} className="text-white drop-shadow-md" />
              )}
              
              {renamingNodeId === node.id ? (
                <input 
                  autoFocus
                  className="w-full text-xs text-black px-1 outline-none"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={() => {
                    if (renameValue.trim()) {
                      vfs.renameNode(node.id, renameValue.trim());
                    }
                    setRenamingNodeId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (renameValue.trim()) {
                        vfs.renameNode(node.id, renameValue.trim());
                      }
                      setRenamingNodeId(null);
                    } else if (e.key === 'Escape') {
                      setRenamingNodeId(null);
                    }
                  }}
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <span 
                  className={`text-white text-xs text-center font-bold drop-shadow-md bg-black/50 px-1 rounded group-hover:bg-blue-800 break-words w-full line-clamp-2 ${node.type === 'shortcut' ? 'italic border border-dotted border-white' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setRenamingNodeId(node.id);
                    setRenameValue(node.name);
                  }}
                >
                  {node.name}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Context Menu */}
        {contextMenu && (
          <div 
            className="absolute bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 shadow-[4px_4px_0px_rgba(0,0,0,0.5)] z-[100] flex flex-col py-1"
            style={{ left: contextMenu.x, top: contextMenu.y, minWidth: '150px' }}
          >
            {contextMenu.nodeId ? (
              <>
                <button 
                  className="text-left px-4 py-1 hover:bg-[#000080] hover:text-white text-black text-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (contextMenu.nodeId === 'netmon_icon') {
                      setInstalledApps(prev => prev.filter(app => app !== 'netmon'));
                    } else {
                      vfs.deleteNode(contextMenu.nodeId!);
                    }
                    setContextMenu(null);
                  }}
                >
                  Delete
                </button>
                <button 
                  className="text-left px-4 py-1 hover:bg-[#000080] hover:text-white text-black text-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (contextMenu.nodeId === 'netmon_icon') {
                      addWindow({ id: 'properties_netmon_icon', title: 'Properties: AETHERIS Net-Mon', x: 100, y: 100, width: 350, height: 450 });
                    } else {
                      const node = vfs.getNode(contextMenu.nodeId!);
                      if (node) {
                        addWindow({ id: `properties_${node.id}`, title: `Properties: ${node.name}`, x: 100, y: 100, width: 350, height: 450 });
                      }
                    }
                    setContextMenu(null);
                  }}
                >
                  Properties
                </button>
              </>
            ) : (
              <>
                <button 
                  className="text-left px-4 py-1 hover:bg-[#000080] hover:text-white text-black text-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    vfs.createNode("New Folder", "directory", "desktop");
                    setContextMenu(null);
                  }}
                >
                  New Folder
                </button>
                <button 
                  className="text-left px-4 py-1 hover:bg-[#000080] hover:text-white text-black text-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    vfs.createNode("New Text File.txt", "file", "desktop");
                    setContextMenu(null);
                  }}
                >
                  New Text File
                </button>
                <button 
                  className="text-left px-4 py-1 hover:bg-[#000080] hover:text-white text-black text-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowShortcutWizard(true);
                    setContextMenu(null);
                  }}
                >
                  New Shortcut
                </button>
                <div className="h-0.5 bg-gray-500 border-b border-white my-1 mx-1" />
                <button 
                  className="text-left px-4 py-1 hover:bg-[#000080] hover:text-white text-black text-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    addWindow({ id: 'properties_desktop', title: 'Properties: Desktop', x: 100, y: 100, width: 350, height: 450 });
                    setContextMenu(null);
                  }}
                >
                  Properties
                </button>
              </>
            )}
          </div>
        )}

        {/* Shortcut Wizard */}
        {showShortcutWizard && (
          <ShortcutWizard 
            onClose={() => setShowShortcutWizard(false)}
            onCreate={(name, target, iconType) => {
              vfs.createNode(name, "shortcut", "desktop", "", target, iconType);
              setShowShortcutWizard(false);
            }}
            installedApps={installedApps}
          />
        )}

        {/* System Recovery Modal */}
        {needsRecovery && (
          <SystemRecoveryModal 
            onComplete={() => setNeedsRecovery(false)} 
            setUnrestrictedPollingEnabled={setUnrestrictedPollingEnabled}
          />
        )}

        {/* Windows */}
        {windows.map((win, index) => {
          if (!win.isOpen || win.isMinimized) return null;
          const activeWindowId = windows.filter(w => w.isOpen && !w.isMinimized).pop()?.id;
          const isActive = win.id === activeWindowId;
          
          return (
          <motion.div
            key={win.id}
            drag={!win.isMaximized}
            dragMomentum={false}
            onDragEnd={(e, info) => {
              setWindows(prev => prev.map(w => w.id === win.id ? { ...w, x: w.x + info.offset.x, y: w.y + info.offset.y } : w));
            }}
            onMouseDown={() => bringToFront(win.id)}
            initial={{ x: win.x, y: win.y }}
            animate={{ 
              x: win.isMaximized ? 0 : win.x, 
              y: win.isMaximized ? 0 : win.y, 
              width: win.isMaximized ? '100%' : (win.width || 384), 
              height: win.isMaximized ? 'calc(100% - 48px)' : (win.height || 'auto') 
            }}
            transition={{ duration: 0.1 }}
            className="absolute bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 shadow-[4px_4px_0px_rgba(0,0,0,0.5)] flex flex-col"
            style={{ zIndex: 20 + index, top: 0, left: 0 }}
          >
            {/* Motif-style Titlebar */}
            <div className={`px-2 py-1 flex justify-between items-center ${!win.isMaximized ? 'cursor-move' : ''} border-b-2 border-gray-800 ${isActive ? (neuralBridgeActive && Math.random() > 0.95 ? 'bg-red-900' : 'bg-[#000080]') : 'bg-gray-500'} text-white transition-colors duration-75`}>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-wide">{win.title}</span>
              </div>
              <div className="flex gap-1">
                <button 
                  onClick={(e) => minimizeWindow(win.id, e)}
                  className="w-5 h-5 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 flex items-end justify-center pb-1 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white text-black font-bold"
                >
                  _
                </button>
                <button 
                  onClick={(e) => maximizeWindow(win.id, e)}
                  className="w-5 h-5 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 flex items-center justify-center active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white text-black"
                >
                  {win.isMaximized ? <div className="w-2.5 h-2.5 border-t-2 border-l-2 border-black relative"><div className="absolute top-1 left-1 w-2.5 h-2.5 border-2 border-black" /></div> : <div className="w-3 h-3 border-2 border-black border-t-4" />}
                </button>
                <button 
                  onClick={(e) => closeWindow(win.id, e)}
                  className="w-5 h-5 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 flex items-center justify-center active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white text-black font-bold text-sm"
                >
                  X
                </button>
              </div>
            </div>
            {/* Window Content */}
            <div className="flex-1 border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white m-1 overflow-hidden bg-white">
              {renderWindowContent(win.id)}
            </div>
          </motion.div>
          );
        })}
      </div>

      {/* Motif/CDE Inspired Centered Panel (1991-1994 UNIX style) */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 h-16 bg-[#537096] border-2 border-t-[#84a3c6] border-l-[#84a3c6] border-b-[#2a3f5c] border-r-[#2a3f5c] flex items-center p-1.5 gap-2 z-50 shadow-[4px_4px_0px_rgba(0,0,0,0.5)]">
        
        {/* Left: Clock / Status (Recessed) */}
        <div className="h-full flex items-center gap-1 bg-[#425a7a] border-2 border-t-[#2a3f5c] border-l-[#2a3f5c] border-b-[#84a3c6] border-r-[#84a3c6] p-1">
          <div className="h-full px-2 bg-[#c0c0c0] border-2 border-t-[#2a3f5c] border-l-[#2a3f5c] border-b-[#ffffff] border-r-[#ffffff] flex flex-col items-center justify-center text-black font-mono text-xs min-w-[60px]">
            <span className="font-bold">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
            {neuralBridgeActive && <span className="text-red-600 animate-pulse text-[10px] leading-none mt-1">SYNC</span>}
          </div>
        </div>

        {/* Center: Main Menu / Workspace (Recessed) */}
        <div className="relative h-full flex items-center justify-center bg-[#425a7a] border-2 border-t-[#2a3f5c] border-l-[#2a3f5c] border-b-[#84a3c6] border-r-[#84a3c6] p-1">
          <button 
            onClick={() => setMenuOpen(!menuOpen)}
            className={`h-full px-4 font-bold flex items-center justify-center gap-2 border-2 ${menuOpen ? 'border-t-[#2a3f5c] border-l-[#2a3f5c] border-b-[#84a3c6] border-r-[#84a3c6] bg-[#425a7a] text-white' : 'border-t-[#84a3c6] border-l-[#84a3c6] border-b-[#2a3f5c] border-r-[#2a3f5c] bg-[#6583a9] text-white active:border-t-[#2a3f5c] active:border-l-[#2a3f5c] active:border-b-[#84a3c6] active:border-r-[#84a3c6] active:bg-[#425a7a]'}`}
          >
            <Monitor size={20} className={neuralBridgeActive && Math.random() > 0.9 ? "text-red-400" : "text-white"} />
            <span className="text-sm tracking-wider">Vespera</span>
          </button>

          {/* App Menu */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.1 }}
                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 shadow-[4px_4px_0px_rgba(0,0,0,0.5)] flex flex-col z-50"
              >
                <div className="bg-[#000080] text-white px-3 py-2 text-sm font-bold tracking-widest uppercase">
                  Workspace
                </div>
                <div className="flex flex-col w-full p-1 bg-[#c0c0c0]">
                  <button onClick={() => toggleWindow("files")} className="text-left px-3 py-2 hover:bg-[#000080] hover:text-white text-black text-sm font-bold flex items-center gap-3"><Folder size={16} className="text-yellow-600"/> File Manager</button>
                  <button onClick={handleLaunchBrowser} className="text-left px-3 py-2 hover:bg-[#000080] hover:text-white text-black text-sm font-bold flex items-center gap-3"><Globe size={16} className="text-blue-600"/> Vespera Navigator</button>
                  <button onClick={() => toggleWindow("analyzer")} className="text-left px-3 py-2 hover:bg-[#000080] hover:text-white text-black text-sm font-bold flex items-center gap-3"><Activity size={16} className="text-green-700"/> Data Analyzer</button>
                  <button onClick={() => toggleWindow("workbench")} className="text-left px-3 py-2 hover:bg-[#000080] hover:text-white text-black text-sm font-bold flex items-center gap-3"><TerminalIcon size={16} className="text-blue-700"/> AETHERIS Workbench</button>
                  <button onClick={() => toggleWindow("chat")} className="text-left px-3 py-2 hover:bg-[#000080] hover:text-white text-black text-sm font-bold flex items-center gap-3"><MessageSquare size={16} className="text-purple-700"/> Vespera Assistant</button>
                  <button onClick={() => toggleWindow("about")} className="text-left px-3 py-2 hover:bg-[#000080] hover:text-white text-black text-sm font-bold flex items-center gap-3"><Monitor size={16} className="text-gray-700"/> System Info</button>
                  <button onClick={() => toggleWindow("xtype")} className="text-left px-3 py-2 hover:bg-[#000080] hover:text-white text-black text-sm font-bold flex items-center gap-3"><Cpu size={16} className={neuralBridgeEnabled ? "text-red-700" : "text-gray-700"}/> X-Type Control Panel</button>
                  {installedApps.includes("netmon") && (
                    <button onClick={() => toggleWindow("netmon")} className="text-left px-3 py-2 hover:bg-[#000080] hover:text-white text-black text-sm font-bold flex items-center gap-3"><TerminalIcon size={16} className="text-green-700"/> AETHERIS Net-Mon</button>
                  )}
                  <div className="h-0.5 bg-gray-500 border-b border-white my-1 mx-1" />
                  <button onClick={handleShutDown} className="text-left px-3 py-2 hover:bg-red-700 hover:text-white text-red-700 text-sm font-bold flex items-center gap-3"><X size={16}/> Shut Down...</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: App Dock (Recessed) */}
        <div className="h-full flex items-center gap-1 bg-[#425a7a] border-2 border-t-[#2a3f5c] border-l-[#2a3f5c] border-b-[#84a3c6] border-r-[#84a3c6] p-1">
          {(() => {
            const activeWindowId = windows.filter(w => w.isOpen && !w.isMinimized).pop()?.id;
            
            const dockApps = [
              { id: 'files', icon: Folder, color: 'text-yellow-400', title: 'File Manager' },
              { id: 'browser', icon: Globe, color: 'text-blue-300', title: 'Vespera Navigator', action: handleLaunchBrowser },
              { id: 'workbench', icon: TerminalIcon, color: 'text-blue-400', title: 'AETHERIS Workbench Pro' },
              { id: 'analyzer', icon: Activity, color: 'text-green-400', title: 'Data Analyzer' },
              { id: 'chat', icon: MessageSquare, color: 'text-purple-400', title: 'Vespera Assistant' },
              { id: 'xtype', icon: Cpu, color: neuralBridgeEnabled ? 'text-red-500' : 'text-gray-400', title: 'X-Type Control Panel' },
            ];

            if (installedApps.includes("netmon")) {
              dockApps.push({ id: 'netmon', icon: TerminalIcon, color: 'text-green-400', title: 'AETHERIS Network Monitor' });
            }

            return dockApps.map(app => {
              const win = windows.find(w => w.id === app.id);
              const isOpen = win?.isOpen;
              const isTop = activeWindowId === app.id;
              
              return (
                <button 
                  key={app.id}
                  onClick={() => app.action ? app.action() : toggleWindow(app.id)}
                  className={`h-full w-12 flex flex-col items-center justify-center border-2 transition-none ${isTop ? 'border-t-[#2a3f5c] border-l-[#2a3f5c] border-b-[#84a3c6] border-r-[#84a3c6] bg-[#425a7a]' : 'border-t-[#84a3c6] border-l-[#84a3c6] border-b-[#2a3f5c] border-r-[#2a3f5c] bg-[#6583a9] active:border-t-[#2a3f5c] active:border-l-[#2a3f5c] active:border-b-[#84a3c6] active:border-r-[#84a3c6] active:bg-[#425a7a]'}`}
                  title={app.title}
                >
                  <app.icon size={20} className={isOpen && !isTop ? app.color : (isTop ? 'text-white' : 'text-gray-200')} />
                  {isOpen && <div className={`w-4 h-0.5 mt-0.5 ${isTop ? 'bg-white' : 'bg-gray-300'}`} />}
                </button>
              );
            });
          })()}
        </div>

      </div>
    </div>
  );
};
