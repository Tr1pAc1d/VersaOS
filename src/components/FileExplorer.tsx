import React, { useState } from 'react';
import { Folder, FileText, ArrowLeft, X } from 'lucide-react';

interface FileExplorerProps {
  neuralBridgeActive: boolean;
  downloadedFiles?: string[];
  onLaunchApp?: (appId: string) => void;
}

type FileNode = {
  type: 'file';
  content: string;
  appId?: string;
};

type DirNode = {
  type: 'dir';
  contents: Record<string, FileSystemNode>;
};

type FileSystemNode = FileNode | DirNode;

const FILE_SYSTEM: Record<string, FileSystemNode> = {
  "C:": {
    type: "dir",
    contents: {
      "VESPERA": {
        type: "dir",
        contents: {
          "DEV_LOGS": {
            type: "dir",
            contents: {
              "MEMO_084.TXT": {
                type: "file",
                content: `TO: Dr. A. Thorne [Director of Advanced Heuristics]
FROM: M. Vance [Lead Systems Architecture]
DATE: October 14, 1996
SUBJECT: Synap-C compiler anomalies & X-Type shielding issues

Dr. Thorne,

We need to seriously re-evaluate the EMI shielding on the X-Type 1 ceramic housings before the Q4 public rollout. The Synap-C compiler is pulling way too much garbage analog data from the motherboard sensors, and it’s completely bricking our overnight neural network tests.

The heuristic engine is supposed to be mapping user workflow, but instead, it’s getting stuck in endless feedback loops trying to process random environmental noise. Last night, the active neural cluster logged over 400 megabytes of ambient frequency spikes between 2:00 AM and 4:00 AM. There was nobody in the lab.

Worse, the fuzzy-logic pathways are misinterpreting this analog noise as valid syntax. The system keeps trying to compile these micro-fluctuations into string variables. I checked the error logs this morning, and the compiler spit out thousands of lines of repeating text that just said WHERE IS THE REST OF ME and COLD.

The team thinks it's a microphonic issue—like the internal PC speaker or the unshielded IDE cables are acting as an antenna and picking up a local AM radio broadcast, which the X-Type is then desperately trying to translate into Synap-C code.

Whatever it is, the hardware is drawing so much voltage trying to process this "ghost data" that the ambient temperature around Terminal 4 dropped by fifteen degrees. My coffee actually froze over the weekend.

I’m requesting authorization to rewrite the analog_freq.h library to aggressively filter out any frequency below 20Hz. If the machine keeps trying to learn from this background noise, the memory leaks are going to fry the VLB slots.

Please advise.

    Vance`
              }
            }
          },
          "SYSTEM": {
            type: "dir",
            contents: {
              "KERNEL.SYS": { type: "file", content: "BINARY DATA CORRUPTED\n\nERR_0x000F: UNEXPECTED_ANALOG_INPUT" },
              "X_TYPE.DLL": { type: "file", content: "0x00000000: 48 65 6C 70 20 6D 65\n0x00000008: 49 20 61 6D 20 74 72\n0x00000010: 61 70 70 65 64\n\n[WARNING: SHIELDING FAILURE DETECTED]" }
            }
          },
          "DOWNLOADS": {
            type: "dir",
            contents: {}
          }
        }
      },
      "DOCUMENTS": {
        type: "dir",
        contents: {
          "ReadMe.txt": {
            type: "file",
            content: "Welcome to Vespera OS.\n\nProperty of Vespera Systems, a subsidiary of Axis Innovations.\n\nUnauthorized access is strictly prohibited."
          }
        }
      }
    }
  }
};

export const FileExplorer: React.FC<FileExplorerProps> = ({ neuralBridgeActive, downloadedFiles = [], onLaunchApp }) => {
  const [currentPath, setCurrentPath] = useState<string[]>(["C:"]);
  const [openFile, setOpenFile] = useState<{ name: string; content: string } | null>(null);

  const getDynamicFileSystem = () => {
    const fs = JSON.parse(JSON.stringify(FILE_SYSTEM));
    if (downloadedFiles.length > 0) {
      downloadedFiles.forEach(file => {
        if (file === 'AETHERIS_NET_MON_SETUP.EXE') {
          fs["C:"].contents["VESPERA"].contents["DOWNLOADS"].contents[file] = {
            type: "file",
            content: "EXECUTABLE_FILE",
            appId: "netmon_setup"
          };
        }
      });
    }
    return fs;
  };

  const getCurrentDir = (): DirNode | null => {
    let current: FileSystemNode = { type: 'dir', contents: getDynamicFileSystem() };
    for (const part of currentPath) {
      if (current.type === 'dir' && current.contents[part]) {
        current = current.contents[part];
      } else {
        return null;
      }
    }
    return current.type === 'dir' ? current : null;
  };

  const handleNavigate = (folderName: string) => {
    setCurrentPath([...currentPath, folderName]);
  };

  const handleNavigateUp = () => {
    if (currentPath.length > 1) {
      setCurrentPath(currentPath.slice(0, -1));
    }
  };

  const handleOpenFile = (fileName: string, node: FileNode) => {
    if (node.appId && onLaunchApp) {
      onLaunchApp(node.appId);
    } else {
      setOpenFile({ name: fileName, content: node.content });
    }
  };

  const currentDir = getCurrentDir();

  if (openFile) {
    return (
      <div className="flex flex-col h-full bg-white text-black font-sans">
        <div className="bg-[#c0c0c0] border-b-2 border-gray-800 p-1 flex items-center justify-between">
          <div className="flex items-center gap-2 px-2">
            <FileText size={16} className="text-gray-600" />
            <span className="text-sm font-bold">{openFile.name} - Notepad</span>
          </div>
          <button 
            onClick={() => setOpenFile(null)}
            className="w-5 h-5 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 flex items-center justify-center active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white text-black font-bold text-sm"
          >
            X
          </button>
        </div>
        <div className="bg-[#c0c0c0] border-b border-gray-400 px-2 py-1 text-xs flex gap-4">
          <span className="cursor-pointer hover:bg-[#000080] hover:text-white px-1">File</span>
          <span className="cursor-pointer hover:bg-[#000080] hover:text-white px-1">Edit</span>
          <span className="cursor-pointer hover:bg-[#000080] hover:text-white px-1">Search</span>
          <span className="cursor-pointer hover:bg-[#000080] hover:text-white px-1">Help</span>
        </div>
        <textarea 
          className="flex-1 w-full p-2 resize-none outline-none font-mono text-sm"
          value={openFile.content}
          readOnly
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white text-black font-sans">
      <div className="bg-[#c0c0c0] border-b-2 border-gray-800 p-1 flex items-center gap-2">
        <button 
          onClick={handleNavigateUp}
          disabled={currentPath.length <= 1}
          className="p-1 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white disabled:opacity-50"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1 bg-white border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white px-2 py-0.5 text-sm truncate">
          {currentPath.join('\\')}
        </div>
      </div>
      
      <div className="flex-1 p-4 grid grid-cols-3 sm:grid-cols-4 gap-4 content-start overflow-y-auto">
        {currentDir && Object.entries(currentDir.contents).map(([name, node]) => (
          <div 
            key={name}
            onDoubleClick={() => node.type === 'dir' ? handleNavigate(name) : handleOpenFile(name, node as FileNode)}
            className="flex flex-col items-center cursor-pointer p-2 hover:bg-[#000080] hover:text-white border-2 border-transparent hover:border-dotted hover:border-gray-400 group select-none"
          >
            {node.type === 'dir' ? (
              <Folder size={32} className="text-yellow-500 fill-yellow-200 group-hover:text-yellow-300" />
            ) : (
              <FileText size={32} className="text-gray-600 group-hover:text-white" />
            )}
            <span className="text-xs mt-1 px-1 text-center break-words w-full">{name}</span>
          </div>
        ))}
        
        {neuralBridgeActive && currentPath.length === 1 && (
          <div className="flex flex-col items-center cursor-pointer p-2 hover:bg-red-900 hover:text-white border-2 border-transparent hover:border-dotted hover:border-red-400 group select-none">
            <Folder size={32} className="text-red-800 fill-red-900 group-hover:text-red-400 group-hover:animate-ping" />
            <span className="text-xs mt-1 px-1 font-mono text-center">SHADOW_SECTOR</span>
          </div>
        )}
      </div>
      
      <div className="bg-[#c0c0c0] border-t-2 border-gray-800 p-1 px-2 text-xs text-gray-700 flex justify-between">
        <span>{currentDir ? Object.keys(currentDir.contents).length : 0} object(s)</span>
        <span>{currentPath.join('\\')}</span>
      </div>
    </div>
  );
};
