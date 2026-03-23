import { useState, useEffect } from "react";
import { BootSequence, KernelBoot, GUIBootSplash, GUIKernelBoot, GUILoadingScreen } from "./components/BootSequence";
import { Terminal } from "./components/Terminal";
import { BIOS } from "./components/BIOS";
import { GUIOS } from "./components/GUIOS";
import { GUILogin } from "./components/GUILogin";

import { KernelPanic } from "./components/KernelPanic";

type AppState = "SPLASH" | "BIOS" | "KERNEL_BOOT" | "TERMINAL" | "GUI_BOOT_SPLASH" | "GUI_KERNEL_BOOT" | "GUI_LOADING_SCREEN" | "GUI_LOGIN" | "GUI_OS" | "KERNEL_PANIC";

export default function App() {
  const [appState, setAppState] = useState<AppState>("SPLASH");
  const [glitch, setGlitch] = useState(false);
  const [guiEnabled, setGuiEnabled] = useState(false);
  const [neuralBridgeEnabled, setNeuralBridgeEnabled] = useState(false);
  const [neuralBoostEnabled, setNeuralBoostEnabled] = useState(false);
  const [unrestrictedPollingEnabled, setUnrestrictedPollingEnabled] = useState(false);
  const [neuralBridgeActive, setNeuralBridgeActive] = useState(false);
  const [fastBootEnabled, setFastBootEnabled] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  // Kernel Panic Timer
  useEffect(() => {
    if (appState === "GUI_OS" && neuralBridgeActive && unrestrictedPollingEnabled) {
      const timer = setTimeout(() => {
        setAppState("KERNEL_PANIC");
      }, 20000);
      return () => clearTimeout(timer);
    }
  }, [appState, neuralBridgeActive, unrestrictedPollingEnabled]);

  // Random glitch effect - only if neural bridge is active
  useEffect(() => {
    if (!neuralBridgeActive) return;
    
    const interval = setInterval(() => {
      if (Math.random() > 0.98) {
        setGlitch(true);
        setTimeout(() => setGlitch(false), 100);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [neuralBridgeActive]);

  const renderContent = () => {
    switch (appState) {
      case "SPLASH":
        return (
          <BootSequence 
            onComplete={() => setAppState("KERNEL_BOOT")} 
            onEnterBIOS={() => setAppState("BIOS")} 
            fastBootEnabled={fastBootEnabled}
          />
        );
      case "BIOS":
        return (
          <BIOS 
            onBootOS={() => setAppState("KERNEL_BOOT")} 
            onSecretBoot={() => {
              setGuiEnabled(true);
              setFastBootEnabled(true);
              setAppState("GUI_OS");
            }}
            guiEnabled={guiEnabled}
            setGuiEnabled={setGuiEnabled}
            neuralBridgeEnabled={neuralBridgeEnabled}
            setNeuralBridgeEnabled={setNeuralBridgeEnabled}
            neuralBoostEnabled={neuralBoostEnabled}
            setNeuralBoostEnabled={setNeuralBoostEnabled}
            unrestrictedPollingEnabled={unrestrictedPollingEnabled}
            setUnrestrictedPollingEnabled={setUnrestrictedPollingEnabled}
            fastBootEnabled={fastBootEnabled}
            setFastBootEnabled={setFastBootEnabled}
          />
        );
      case "KERNEL_BOOT":
        return <KernelBoot onComplete={() => setAppState("TERMINAL")} fastBootEnabled={fastBootEnabled} />;
      case "TERMINAL":
        return (
          <Terminal 
            onReboot={() => {
              setNeuralBridgeActive(false);
              setAppState("SPLASH");
            }} 
            guiEnabled={guiEnabled}
            onStartGUI={() => setAppState("GUI_BOOT_SPLASH")}
            neuralBridgeEnabled={neuralBridgeEnabled}
            neuralBridgeActive={neuralBridgeActive}
            onActivateBridge={() => setNeuralBridgeActive(true)}
          />
        );
      case "GUI_BOOT_SPLASH":
        return <GUIBootSplash onComplete={() => setAppState("GUI_KERNEL_BOOT")} fastBootEnabled={fastBootEnabled} />;
      case "GUI_KERNEL_BOOT":
        return <GUIKernelBoot onComplete={() => setAppState("GUI_LOADING_SCREEN")} neuralBridgeActive={neuralBridgeActive} fastBootEnabled={fastBootEnabled} />;
      case "GUI_LOADING_SCREEN":
        return <GUILoadingScreen onComplete={() => setAppState("GUI_LOGIN")} neuralBridgeActive={neuralBridgeActive} fastBootEnabled={fastBootEnabled} />;
      case "GUI_LOGIN":
        return <GUILogin onLogin={(user) => { setCurrentUser(user); setAppState("GUI_OS"); }} neuralBridgeActive={neuralBridgeActive} />;
      case "GUI_OS":
        return <GUIOS onExit={() => {
          setNeuralBridgeActive(false);
          setAppState("BIOS");
        }} neuralBridgeActive={neuralBridgeActive} neuralBridgeEnabled={neuralBridgeEnabled} neuralBoostEnabled={neuralBoostEnabled} unrestrictedPollingEnabled={unrestrictedPollingEnabled} setUnrestrictedPollingEnabled={setUnrestrictedPollingEnabled} />;
      case "KERNEL_PANIC":
        return <KernelPanic onReboot={() => {
          setUnrestrictedPollingEnabled(false);
          setAppState("SPLASH");
        }} />;
      default:
        return null;
    }
  };

  return (
    <div className={`relative h-screen w-screen bg-black overflow-hidden ${glitch ? 'crt-flicker' : ''}`}>
      {/* CRT Effects */}
      <div className="crt-overlay" />
      <div className="scanline" />
      
      {/* Main Content */}
      <main className={`relative z-10 h-full w-full max-w-4xl mx-auto border-x border-[#00ff41]/20 ${appState === 'BIOS' ? '' : (appState === 'GUI_OS' || appState === 'GUI_LOADING_SCREEN' || appState === 'GUI_LOGIN') ? 'bg-[#5f8787]' : 'bg-black/50'} ${['SPLASH', 'KERNEL_BOOT', 'TERMINAL', 'GUI_BOOT_SPLASH', 'GUI_KERNEL_BOOT', 'KERNEL_PANIC'].includes(appState) ? 'text-glow' : ''}`}>
        {renderContent()}
      </main>

      {/* Vignette effect */}
      <div className="fixed inset-0 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,0.8)] z-50" />
    </div>
  );
}
