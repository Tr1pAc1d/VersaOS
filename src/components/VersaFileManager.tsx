import React, { useState } from 'react';
import { Folder, FileText, ArrowUp, Monitor } from 'lucide-react';
import { VFSNode } from '../hooks/useVFS';

interface VersaFileManagerProps {
  vfs: any;
  onOpenFile: (nodeId: string) => void;
  downloadedFiles?: string[];
  onLaunchApp?: (appId: string) => void;
  neuralBridgeActive?: boolean;
  onContextMenu?: (e: React.MouseEvent, nodeId: string) => void;
}

export const VersaFileManager: React.FC<VersaFileManagerProps> = ({ 
  vfs, 
  onOpenFile, 
  downloadedFiles = [], 
  onLaunchApp,
  neuralBridgeActive = false,
  onContextMenu
}) => {
  const [currentDir, setCurrentDir] = useState<string>('root');
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const currentDirNode = vfs.getNode(currentDir);

  // Resolve absolute path
  const getAbsolutePath = (nodeId: string): string => {
    const node = vfs.getNode(nodeId);
    if (!node) return '';
    if (!node.parentId) return node.name;
    return `${getAbsolutePath(node.parentId)}\\${node.name}`;
  };

  const absolutePath = getAbsolutePath(currentDir);

  // Get children and inject downloaded files if in DOWNLOADS
  let children = vfs.getChildren(currentDir);
  
  if (currentDirNode?.name === 'DOWNLOADS') {
    downloadedFiles.forEach(file => {
      if (file === 'AETHERIS_NET_MON_SETUP.EXE') {
        // Check if it already exists in VFS to avoid duplicates
        if (!children.find((c: VFSNode) => c.name === file)) {
          children.push({
            id: 'virtual_netmon_setup',
            name: file,
            type: 'file',
            parentId: currentDir,
            content: 'EXECUTABLE_FILE'
          });
        }
      }
    });
  }

  const handleDoubleClick = (node: VFSNode) => {
    if (node.type === 'directory') {
      setCurrentDir(node.id);
      setSelectedNode(null);
    } else if (node.type === 'shortcut') {
      if (node.content && onLaunchApp) {
        onLaunchApp(node.content);
      }
    } else {
      if (node.name === 'AETHERIS_NET_MON_SETUP.EXE' && onLaunchApp) {
        onLaunchApp('netmon_setup');
      } else {
        onOpenFile(node.id);
      }
    }
  };

  const handleUp = () => {
    if (currentDirNode?.parentId) {
      setCurrentDir(currentDirNode.parentId);
      setSelectedNode(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#c0c0c0] text-black font-sans">
      {/* Menu Bar */}
      <div className="flex gap-4 px-2 py-1 border-b border-gray-500 text-sm">
        <span className="cursor-pointer hover:bg-[#000080] hover:text-white px-1">File</span>
        <span className="cursor-pointer hover:bg-[#000080] hover:text-white px-1">Directory</span>
        <span className="cursor-pointer hover:bg-[#000080] hover:text-white px-1">View</span>
        <span className="cursor-pointer hover:bg-[#000080] hover:text-white px-1">Help</span>
      </div>

      {/* Address Bar */}
      <div className="flex items-center gap-2 p-2 border-b-2 border-gray-500 bg-[#c0c0c0]">
        <button 
          onClick={handleUp}
          disabled={!currentDirNode?.parentId}
          className="p-1 border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white disabled:opacity-50"
        >
          <ArrowUp size={16} />
        </button>
        <span className="text-sm font-bold ml-2">Path:</span>
        <div className="flex-1 bg-white border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white px-2 py-1 text-sm font-bold truncate">
          {absolutePath}
        </div>
      </div>
      
      {/* File Area */}
      <div 
        className="flex-1 bg-white border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white m-2 p-2 overflow-auto flex flex-wrap gap-4 content-start"
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {children.map((node: VFSNode) => (
          <div 
            key={node.id}
            onClick={() => setSelectedNode(node.id)}
            onDoubleClick={() => handleDoubleClick(node)}
            onContextMenu={(e) => {
              if (onContextMenu) {
                e.preventDefault();
                e.stopPropagation();
                onContextMenu(e, node.id);
              }
            }}
            className={`flex flex-col items-center gap-1 w-20 p-2 cursor-pointer border-2 border-transparent hover:border-dotted hover:border-gray-400 ${selectedNode === node.id ? 'bg-[#000080] text-white' : ''}`}
          >
            {node.type === 'directory' ? (
              <Folder size={32} className={selectedNode === node.id ? 'text-white' : 'text-yellow-600'} />
            ) : node.type === 'shortcut' ? (
              <div className="relative">
                <Monitor size={32} className={selectedNode === node.id ? 'text-white' : 'text-blue-600'} />
                <div className="absolute -bottom-1 -left-1 bg-white rounded-sm p-0.5">
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M10 9l-6 6 6 6"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/></svg>
                </div>
              </div>
            ) : (
              <FileText size={32} className={selectedNode === node.id ? 'text-white' : 'text-gray-600'} />
            )}
            <span className="text-xs text-center break-words w-full line-clamp-2">
              {node.name}
            </span>
          </div>
        ))}
        
        {neuralBridgeActive && currentDirNode?.parentId === null && (
          <div className="flex flex-col items-center gap-1 w-20 p-2 cursor-pointer border-2 border-transparent hover:border-dotted hover:border-red-400 group">
            <Folder size={32} className="text-red-800 group-hover:text-red-400 group-hover:animate-ping" />
            <span className="text-xs text-center break-words w-full font-mono text-red-900">
              SHADOW_SECTOR
            </span>
          </div>
        )}

        {children.length === 0 && (!neuralBridgeActive || currentDirNode?.parentId !== null) && (
          <div className="w-full text-center text-gray-500 text-sm mt-4 italic">
            0 object(s)
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-[#c0c0c0] border-t-2 border-t-gray-800 border-b-white border-l-gray-800 border-r-white p-1 px-2 text-xs text-gray-700 flex justify-between shadow-[inset_1px_1px_2px_rgba(0,0,0,0.5)]">
        <span>{children.length} object(s)</span>
        <span>{absolutePath}</span>
      </div>
    </div>
  );
};
