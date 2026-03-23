import React, { useState } from 'react';
import { FileSystemProvider, useFileSystem, VFSNode } from '../contexts/FileSystemContext';
import { DesktopIcon } from './DesktopIcon';
import { MotifMenu, MenuItem } from './MotifMenu';
import { VersaFileManager } from './VersaFileManager';
import { VersaEdit } from './VersaEdit';
import { ShortcutWizard } from './ShortcutWizard';

// Window Wrapper for Motif
interface MotifWindowProps {
  id: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isActive: boolean;
  onClose: () => void;
  onFocus: () => void;
  children: React.ReactNode;
}

const MotifWindow: React.FC<MotifWindowProps> = ({ title, x, y, width, height, isActive, onClose, onFocus, children }) => {
  return (
    <div 
      className={`absolute flex flex-col bg-[#c0c0c0] border-2 ${isActive ? 'border-[#ffffff] shadow-[4px_4px_0px_rgba(0,0,0,0.5)] z-40' : 'border-[#E0E0E0] z-30'}`}
      style={{ left: x, top: y, width, height }}
      onMouseDown={onFocus}
    >
      {/* Title Bar */}
      <div className={`flex justify-between items-center px-2 py-1 border-b-2 border-[#000000] ${isActive ? 'bg-[#000080] text-white' : 'bg-[#8A8A8A] text-black'}`}>
        <div className="font-bold text-sm select-none">{title}</div>
        <div className="flex gap-1">
          <button 
            className="w-5 h-5 bg-[#c0c0c0] border-2 border-t-[#ffffff] border-l-[#ffffff] border-b-[#000000] border-r-[#000000] active:border-t-[#000000] active:border-l-[#000000] active:border-b-[#ffffff] active:border-r-[#ffffff] flex items-center justify-center"
            onClick={(e) => { e.stopPropagation(); onClose(); }}
          >
            <div className="w-2 h-2 bg-black" />
          </button>
        </div>
      </div>
      {/* Content */}
      <div className="flex-1 overflow-hidden relative border-t-2 border-l-2 border-[#ffffff] border-b-2 border-r-2 border-[#000000]">
        {children}
      </div>
    </div>
  );
};

const VersaDesktop: React.FC = () => {
  const { nodes, getChildren, createNode, deleteNode, renameNode, getNode } = useFileSystem();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, items: MenuItem[] } | null>(null);
  
  // Window Management
  const [windows, setWindows] = useState<any[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [showShortcutWizard, setShowShortcutWizard] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);
  const [propertiesModal, setPropertiesModal] = useState<VFSNode | null>(null);

  const desktopNodes = getChildren('home-admin-desktop');

  const handleSelect = (id: string, multi: boolean) => {
    if (multi) {
      const newSet = new Set(selectedIds);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      setSelectedIds(newSet);
    } else {
      setSelectedIds(new Set([id]));
    }
    setContextMenu(null);
  };

  const openApp = (node: VFSNode) => {
    if (node.type === 'shortcut') {
      const targetNode = (Object.values(nodes) as VFSNode[]).find(n => n.id === node.target || n.name === node.target);
      if (!targetNode) {
        setErrorModal("EXECUTION ERROR: Target binary unresponsive or path corrupted.");
        return;
      }
      node = targetNode;
    }

    const winId = crypto.randomUUID();
    setWindows(prev => [...prev, {
      id: winId,
      nodeId: node.id,
      type: node.type,
      title: node.name,
      x: 50 + (prev.length * 20),
      y: 50 + (prev.length * 20),
      width: node.type === 'folder' ? 600 : 500,
      height: node.type === 'folder' ? 400 : 400
    }]);
    setActiveWindowId(winId);
  };

  const closeWindow = (id: string) => {
    setWindows(prev => prev.filter(w => w.id !== id));
    if (activeWindowId === id) setActiveWindowId(null);
  };

  const handleContextMenu = (e: React.MouseEvent, node?: VFSNode) => {
    e.preventDefault();
    e.stopPropagation();
    const items: MenuItem[] = [];

    if (node) {
      items.push({ label: 'Execute/Open', action: () => openApp(node) });
      items.push({ label: 'Rename', action: () => setRenamingId(node.id) });
      items.push({ label: 'Remove', action: () => {
        deleteNode(node.id);
        setSelectedIds(new Set());
      }});
      items.push({ label: 'Properties', action: () => setPropertiesModal(node) });
      items.push({ divider: true });
      items.push({ label: 'Permissions', action: () => alert('Permissions: rwxr-xr-x') });
    } else {
      items.push({ label: 'Refresh', action: () => {} });
      items.push({ label: 'Terminal', action: () => alert('Opening terminal...') });
      items.push({ divider: true });
      items.push({ label: 'New Directory', action: () => createNode('home-admin-desktop', 'New_Folder', 'folder') });
      items.push({ label: 'New File', action: () => createNode('home-admin-desktop', 'new_file.txt', 'text') });
      items.push({ label: 'New Shortcut', action: () => setShowShortcutWizard(true) });
      items.push({ divider: true });
      items.push({ label: 'Properties', action: () => setPropertiesModal({ id: 'desktop', name: 'Desktop', type: 'folder', parentId: null, createdAt: Date.now(), updatedAt: Date.now() }) });
    }

    setContextMenu({ x: e.clientX, y: e.clientY, items });
  };

  return (
    <div 
      className="w-full h-full bg-[#008080] overflow-hidden relative font-sans"
      onClick={() => {
        setSelectedIds(new Set());
        setContextMenu(null);
      }}
      onContextMenu={(e) => handleContextMenu(e)}
    >
      {/* Desktop Icons */}
      <div className="absolute top-0 left-0 p-4 flex flex-col flex-wrap h-full content-start">
        {desktopNodes.map(node => (
          <DesktopIcon
            key={node.id}
            node={node}
            isSelected={selectedIds.has(node.id)}
            onSelect={handleSelect}
            onOpen={openApp}
            onRename={renameNode}
            onContextMenu={handleContextMenu}
            isRenaming={renamingId === node.id}
            setRenamingId={setRenamingId}
          />
        ))}
      </div>

      {/* Windows */}
      {windows.map(win => (
        <MotifWindow
          key={win.id}
          id={win.id}
          title={win.title}
          x={win.x}
          y={win.y}
          width={win.width}
          height={win.height}
          isActive={activeWindowId === win.id}
          onClose={() => closeWindow(win.id)}
          onFocus={() => setActiveWindowId(win.id)}
        >
          {win.type === 'folder' ? (
            <VersaFileManager vfs={{ getNode, getChildren }} onOpenFile={openApp} />
          ) : win.type === 'text' ? (
            <VersaEdit fileId={win.nodeId} onClose={() => closeWindow(win.id)} />
          ) : (
            <div className="p-4 bg-[#c0c0c0] h-full">Cannot open this file type.</div>
          )}
        </MotifWindow>
      ))}

      {/* Context Menu */}
      {contextMenu && (
        <MotifMenu x={contextMenu.x} y={contextMenu.y} items={contextMenu.items} onClose={() => setContextMenu(null)} />
      )}

      {/* Shortcut Wizard */}
      {showShortcutWizard && (
        <ShortcutWizard 
          onClose={() => setShowShortcutWizard(false)}
          onCreate={(name, target, iconType) => {
            createNode('home-admin-desktop', name, 'shortcut', '', target, iconType);
            setShowShortcutWizard(false);
          }}
          installedApps={['files', 'xtype', 'browser', 'chat', 'analyzer', 'workbench', 'netmon']}
        />
      )}

      {/* Error Modal */}
      {errorModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent">
          <div className="bg-[#c0c0c0] border-2 border-t-[#ffffff] border-l-[#ffffff] border-b-[#000000] border-r-[#000000] shadow-[4px_4px_0px_rgba(0,0,0,0.5)] w-[400px] font-sans text-black flex flex-col">
            <div className="bg-[#000080] text-white font-bold px-2 py-1 flex items-center justify-between">
              <span>Error</span>
            </div>
            <div className="p-4 flex flex-col items-center gap-4">
              <div className="text-sm text-center">{errorModal}</div>
              <button 
                onClick={() => setErrorModal(null)}
                className="px-6 py-1 font-bold border-2 border-t-[#ffffff] border-l-[#ffffff] border-b-[#000000] border-r-[#000000] active:border-t-[#000000] active:border-l-[#000000] active:border-b-[#ffffff] active:border-r-[#ffffff] hover:bg-[#d0d0d0]"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Properties Modal */}
      {propertiesModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent">
          <div className="bg-[#c0c0c0] border-2 border-t-[#ffffff] border-l-[#ffffff] border-b-[#000000] border-r-[#000000] shadow-[4px_4px_0px_rgba(0,0,0,0.5)] w-[350px] font-sans text-black flex flex-col">
            <div className="bg-[#000080] text-white font-bold px-2 py-1 flex items-center justify-between">
              <span>Properties</span>
              <button 
                onClick={() => setPropertiesModal(null)}
                className="w-5 h-5 bg-[#c0c0c0] border-2 border-t-[#ffffff] border-l-[#ffffff] border-b-[#000000] border-r-[#000000] active:border-t-[#000000] active:border-l-[#000000] active:border-b-[#ffffff] active:border-r-[#ffffff] flex items-center justify-center"
              >
                <div className="w-2 h-2 bg-black" />
              </button>
            </div>
            <div className="p-4 flex flex-col gap-2 text-sm">
              <div><strong>Name:</strong> {propertiesModal.name}</div>
              <div><strong>Target Path:</strong> {propertiesModal.target || 'Unknown'}</div>
              <div><strong>Date Created:</strong> {new Date(propertiesModal.createdAt).toLocaleString()}</div>
            </div>
            <div className="p-2 flex justify-end border-t-2 border-[#8A8A8A]">
              <button 
                onClick={() => setPropertiesModal(null)}
                className="px-6 py-1 font-bold border-2 border-t-[#ffffff] border-l-[#ffffff] border-b-[#000000] border-r-[#000000] active:border-t-[#000000] active:border-l-[#000000] active:border-b-[#ffffff] active:border-r-[#ffffff] hover:bg-[#d0d0d0]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const VersaOS: React.FC = () => {
  return (
    <FileSystemProvider>
      <VersaDesktop />
    </FileSystemProvider>
  );
};
