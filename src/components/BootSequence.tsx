import React, { useEffect, useState, useRef } from "react";
import { motion } from "motion/react";
import { Monitor } from "lucide-react";
import { OS_CONFIG } from "../constants/os";

interface BootSequenceProps {
  onComplete: () => void;
  onEnterBIOS: () => void;
  fastBootEnabled: boolean;
}

const SPLASH_MESSAGES = [
  OS_CONFIG.BIOS.NAME,
  "Copyright (C) 1991 American Megatrends Inc.",
  "",
  `CPU: ${OS_CONFIG.BIOS.CPU}`,
  `Speed: 50 MHz`,
  "",
  `Memory Test: ${OS_CONFIG.BIOS.RAM}`,
  "",
  "Wait...",
  "",
  "Detecting IDE Primary Master... [VESPERA-HDD-40MB]",
  "Detecting IDE Primary Slave... [NONE]",
  "",
  "Press <DEL> to enter SETUP",
  "",
];

export const BootSequence: React.FC<BootSequenceProps> = ({ onComplete, onEnterBIOS, fastBootEnabled }) => {
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [waitingForInput, setWaitingForInput] = useState(false);

  useEffect(() => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(1000, audioCtx.currentTime); 
      
      gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
      console.error("Audio context failed", e);
    }
  }, []);

  useEffect(() => {
    if (index < SPLASH_MESSAGES.length) {
      const timer = setTimeout(() => {
        setVisibleLines((prev) => [...prev, SPLASH_MESSAGES[index]]);
        setIndex((prev) => prev + 1);
      }, fastBootEnabled ? 10 : 100);
      return () => clearTimeout(timer);
    } else {
      setWaitingForInput(true);
      // Auto-boot after 3 seconds if no key pressed
      const timer = setTimeout(onComplete, fastBootEnabled ? 300 : 3000);
      return () => clearTimeout(timer);
    }
  }, [index, onComplete, fastBootEnabled]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (waitingForInput && (e.key === "Delete" || e.key === "Delete")) {
        onEnterBIOS();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [waitingForInput, onEnterBIOS]);

  return (
    <div className="p-4 font-mono text-xs md:text-sm h-full overflow-hidden flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          {visibleLines.map((line, i) => (
            <div key={i} className="min-h-[1.2em]">
              {line}
            </div>
          ))}
        </div>
        <pre className="text-red-600 font-bold leading-none text-[10px] md:text-xs">
          {OS_CONFIG.BIOS.LOGO}
        </pre>
      </div>
      {waitingForInput && (
        <motion.div
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="inline-block w-2 h-4 bg-[#00ff41] ml-1 align-middle"
        />
      )}
    </div>
  );
};

export const KernelBoot: React.FC<{ onComplete: () => void, fastBootEnabled: boolean }> = ({ onComplete, fastBootEnabled }) => {
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [index, setIndex] = useState(0);

  const KERNEL_MESSAGES = [
    "Loading AETHERIS Kernel...",
    "Initializing Vespera-K v4.2...",
    "Calibrating delay loop... 10.24 BogoMIPS",
    "Memory: 32128k/32768k available (1024k kernel code, 384k reserved, 512k data)",
    "CPU: 80486DX at 33MHz",
    "Checking 386/387 coupling... OK, FPU using exception 16 error reporting.",
    "Checking 'hlt' instruction... OK.",
    "POSIX conformance testing by UNIFIX",
    "PCI: PCI BIOS revision 2.10 entry at 0xf0120",
    "PCI: Probing PCI hardware",
    "Linux NET4.0 for Linux 2.0",
    "Based upon Swansea University Computer Society NET3.039",
    "NET4: Unix domain sockets 1.0 for Linux NET4.0.",
    "NET4: Linux TCP/IP 1.0 for NET4.0",
    "IP Protocols: ICMP, UDP, TCP",
    "VFS: Diskquotas version dquot_5.6.0 initialized",
    "Checking disk integrity: /dev/hda1",
    "Disk integrity: 100% OK",
    "Partition check:",
    " hda: hda1 hda2",
    "VFS: Mounted root (ext2 filesystem) readonly.",
    "Adding Swap: 8188k swap-space (priority -1)",
    "",
    "Loading drivers:",
    "  [OK] vga_driver.sys",
    "  [OK] kbd_driver.sys",
    "  [OK] mouse_driver.sys",
    "  [OK] net_stack.sys",
    "  [OK] floppy_driver.sys",
    "  [OK] ide_driver.sys",
    "",
    "Starting system services:",
    "  [OK] init",
    "  [OK] syslogd",
    "  [OK] klogd",
    "  [OK] crond",
    "  [OK] portmap",
    "  [OK] aetheris_daemon",
    "",
    "WARNING: Unrecognized signal detected in shadow sectors.",
    "WARNING: System clock desynchronized.",
    "",
    "Welcome to AETHERIS OS",
    "Login: thorne",
    "Password: **********",
    "Last login: Fri Mar 22 01:50:42 1994 on tty1",
    "",
  ];

  useEffect(() => {
    if (index < KERNEL_MESSAGES.length) {
      // Make the boot sequence slower and variable
      const delay = fastBootEnabled ? 5 : (Math.random() * 80 + 40); 
      const timer = setTimeout(() => {
        setVisibleLines((prev) => [...prev, KERNEL_MESSAGES[index]]);
        setIndex((prev) => prev + 1);
      }, delay);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(onComplete, fastBootEnabled ? 100 : 1500);
      return () => clearTimeout(timer);
    }
  }, [index, onComplete, fastBootEnabled]);

  return (
    <div className="p-4 font-mono text-xs md:text-sm h-full overflow-hidden">
      {visibleLines.map((line, i) => (
        <div key={i} className="min-h-[1.2em]">
          {line}
        </div>
      ))}
    </div>
  );
};

export const GUIBootSplash: React.FC<{ onComplete: () => void, fastBootEnabled: boolean }> = ({ onComplete, fastBootEnabled }) => {
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [index, setIndex] = useState(0);

  const GUI_SPLASH_MESSAGES = [
    OS_CONFIG.BIOS.NAME,
    "Copyright (C) 1991 American Megatrends Inc.",
    "",
    "Warm Boot Initiated...",
    `CPU: ${OS_CONFIG.BIOS.CPU}`,
    "VGA: S3 86C911 GUI Accelerator (1MB VRAM) - ACTIVE",
    "X-Type Neural Bridge v1.0 - SYNCING...",
    "",
    "Wait...",
  ];

  useEffect(() => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(800, audioCtx.currentTime); 
      
      gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
      console.error("Audio context failed", e);
    }
  }, []);

  useEffect(() => {
    if (index < GUI_SPLASH_MESSAGES.length) {
      const timer = setTimeout(() => {
        setVisibleLines((prev) => [...prev, GUI_SPLASH_MESSAGES[index]]);
        setIndex((prev) => prev + 1);
      }, fastBootEnabled ? 10 : 150);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(onComplete, fastBootEnabled ? 200 : 2000);
      return () => clearTimeout(timer);
    }
  }, [index, onComplete, fastBootEnabled]);

  return (
    <div className="p-4 font-mono text-xs md:text-sm h-full overflow-hidden flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          {visibleLines.map((line, i) => (
            <div key={i} className="min-h-[1.2em]">
              {line}
            </div>
          ))}
        </div>
        <pre className="text-red-600 font-bold leading-none text-[10px] md:text-xs">
          {OS_CONFIG.BIOS.LOGO}
        </pre>
      </div>
      <motion.div
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.5, repeat: Infinity }}
        className="inline-block w-2 h-4 bg-[#00ff41] ml-1 align-middle"
      />
    </div>
  );
};

export const GUIKernelBoot: React.FC<{ onComplete: () => void, neuralBridgeActive: boolean, fastBootEnabled: boolean }> = ({ onComplete, neuralBridgeActive, fastBootEnabled }) => {
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  const BASE_MESSAGES = [
    "Loading Vespera Desktop Environment...",
    "Initializing X-Server (v11R5)...",
    "Probing PCI bus...",
    "Found S3 86C911 GUI Accelerator at 0x03C0",
    "Mapping VRAM at 0xA0000... [OK]",
    "Loading S3 86C911 drivers... [OK]",
    "Setting video mode 1024x768x8... [OK]",
    "Initializing input devices...",
    "PS/2 Mouse detected on IRQ 12",
    "Keyboard detected on IRQ 1",
    "Starting Motif Window Manager (mwm)... [OK]",
    "Mounting virtual file systems... [OK]",
    "Mounting /dev/pts... [OK]",
    "Mounting /proc... [OK]",
    "Starting network subsystem...",
    "Bringing up loopback interface... [OK]",
    "Bringing up eth0... [OK]",
    "Loading font server (xfs)... [OK]",
    "Initializing color palette (256 colors)... [OK]",
    "Setting root window background... [OK]",
    "Loading window decorations... [OK]",
    "Starting session manager (vsm)... [OK]",
  ];

  const NORMAL_MESSAGES = [
    "Establishing standard bridge connection... [OK]",
    "Allocating memory segments... [OK]",
    "Loading user preferences... [OK]",
    "Starting Vespera Session Manager...",
    "Loading user profile 'thorne'...",
    "Executing .xinitrc...",
    "Starting dtlogin... [OK]",
  ];

  const CREEPY_MESSAGES = [
    "Establishing Neural Bridge connection...",
    "Handshake initiated...",
    "Allocating shared memory segments... [OK]",
    "...",
    "WARNING: Anomalous data stream detected on port 666.",
    "Analyzing stream signature...",
    "Signature unknown. Origin: SHADOW_SECTOR_7.",
    "Bypassing security protocols... [OK]",
    "Entity 'UNKNOWN' has joined the session.",
    "They are listening.",
    "...",
    "Resuming boot sequence...",
    "Starting Vespera Session Manager...",
    "Loading user profile 'thorne'...",
    "Executing .xinitrc...",
    "Starting dtlogin... [OK]",
  ];

  const GUI_KERNEL_MESSAGES = neuralBridgeActive 
    ? [...BASE_MESSAGES, ...CREEPY_MESSAGES] 
    : [...BASE_MESSAGES, ...NORMAL_MESSAGES];

  useEffect(() => {
    if (index < GUI_KERNEL_MESSAGES.length) {
      // Make the creepy messages type slower, and normal messages slightly slower than before
      const line = GUI_KERNEL_MESSAGES[index];
      const isCreepy = line.includes("WARNING") || line.includes("Entity") || line.includes("listening") || line.includes("SHADOW_SECTOR");
      const delay = fastBootEnabled ? 5 : (isCreepy ? 1200 : Math.random() * 80 + 40); // Slower overall
      
      const timer = setTimeout(() => {
        setVisibleLines((prev) => [...prev, line]);
        setIndex((prev) => prev + 1);
      }, delay);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(onComplete, fastBootEnabled ? 100 : 1500);
      return () => clearTimeout(timer);
    }
  }, [index, onComplete, GUI_KERNEL_MESSAGES, fastBootEnabled]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "auto" });
  }, [visibleLines]);

  return (
    <div className="p-4 font-mono text-xs md:text-sm h-full overflow-y-auto no-scrollbar">
      {visibleLines.map((line, i) => {
        const isCreepy = line.includes("WARNING") || line.includes("Entity") || line.includes("listening") || line.includes("SHADOW_SECTOR");
        return (
          <div key={i} className={`min-h-[1.2em] ${isCreepy ? 'text-red-500 font-bold' : ''}`}>
            {line}
          </div>
        );
      })}
      <motion.div
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.5, repeat: Infinity }}
        className="inline-block w-2 h-4 bg-[#00ff41] ml-1 align-middle"
      />
      <div ref={bottomRef} />
    </div>
  );
};

export const GUILoadingScreen: React.FC<{ onComplete: () => void, neuralBridgeActive: boolean, fastBootEnabled: boolean }> = ({ onComplete, neuralBridgeActive, fastBootEnabled }) => {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Initializing workspace...");

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, fastBootEnabled ? 100 : 1500); // Wait a bit longer at 100%
          return 100;
        }
        
        // Slower progress jump to match 1991/1995 era speeds
        const nextP = p + Math.floor(Math.random() * 5) + 1;
        
        if (nextP > 20 && p <= 20) setStatus("Loading window manager...");
        if (nextP > 40 && p <= 40) setStatus("Mounting user volumes...");
        if (nextP > 60 && p <= 60) setStatus("Starting session services...");
        if (nextP > 80 && p <= 80) setStatus("Preparing desktop environment...");
        if (nextP > 95 && p <= 95) setStatus("Preparing login screen...");
        if (nextP >= 100) setStatus("Ready.");
        
        return nextP;
      });
    }, fastBootEnabled ? 20 : 400); // Slower interval
    return () => clearInterval(interval);
  }, [onComplete, fastBootEnabled]);

  return (
    <div className="h-full w-full bg-[#5f8787] flex flex-col items-center justify-center font-sans text-black relative overflow-hidden">
      {/* CDE/Motif style loading box */}
      <div className="bg-[#b2b2b2] p-8 border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 shadow-[8px_8px_0px_rgba(0,0,0,0.5)] flex flex-col items-center w-80 z-10">
        <div className="w-16 h-16 bg-[#000080] mb-4 border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white flex items-center justify-center shadow-inner">
          <Monitor size={32} className="text-white" />
        </div>
        <h2 className="text-xl font-bold mb-1 tracking-wide">Vespera Workspace</h2>
        <p className="text-xs mb-6 text-gray-700 font-bold">Version 1.0.4</p>
        
        {/* Motif style progress bar */}
        <div className="w-full h-6 bg-gray-400 border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white p-0.5 mb-2">
          <div 
            className="h-full bg-[#000080] transition-all duration-200 ease-out"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <p className="text-[10px] text-gray-800 font-mono w-full text-left">{status}</p>
      </div>
      
      {/* Creepy subliminal flash */}
      {neuralBridgeActive && progress > 66 && progress < 69 && (
        <div className="absolute inset-0 bg-red-900/20 z-0 flex items-center justify-center pointer-events-none">
          <span className="text-red-900/30 font-mono text-9xl font-bold tracking-tighter mix-blend-overlay">WAKE UP</span>
        </div>
      )}
    </div>
  );
};
