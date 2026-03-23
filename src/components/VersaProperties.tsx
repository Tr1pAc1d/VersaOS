import React, { useState } from 'react';
import { FileText, Folder, Monitor, Terminal as TerminalIcon, ShieldAlert, Settings } from 'lucide-react';
import { useVFS } from '../hooks/useVFS';

interface VersaPropertiesProps {
  nodeId: string;
  onClose: () => void;
  neuralBridgeActive?: boolean;
}

export const VersaProperties: React.FC<VersaPropertiesProps> = ({ nodeId, onClose, neuralBridgeActive }) => {
  const vfs = useVFS();
  const node = vfs.getNode(nodeId);
  const [activeTab, setActiveTab] = useState<'general' | 'attributes'>('general');
  const [name, setName] = useState(node?.name || '');

  if (!node) {
    if (nodeId === 'desktop') {
      return (
        <div className="flex flex-col h-full bg-[#c0c0c0] text-black font-sans text-sm">
          <div className="flex border-b-2 border-gray-500 mb-2">
            <button className="px-4 py-1 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 font-bold -mb-[2px] z-10">General</button>
          </div>
          <div className="p-4 flex flex-col gap-4 flex-1">
            <div className="flex items-center gap-4">
              <Monitor size={48} className="text-blue-800" />
              <div>
                <div className="font-bold text-lg">Desktop</div>
                <div>System Folder</div>
              </div>
            </div>
            <div className="border-t-2 border-gray-500 pt-4">
              <div><strong>Location:</strong> C:\VESPERA\HOME\ADMIN\DESKTOP</div>
              <div><strong>Size:</strong> System Managed</div>
            </div>
          </div>
          <div className="p-2 flex justify-end gap-2 border-t-2 border-gray-500 mt-auto">
            <button onClick={onClose} className="px-6 py-1 font-bold border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white bg-[#c0c0c0]">OK</button>
          </div>
        </div>
      );
    }
    if (nodeId === 'netmon_icon') {
      return (
        <div className="flex flex-col h-full bg-[#c0c0c0] text-black font-sans text-sm">
          <div className="flex border-b-2 border-gray-500 mb-2">
            <button className="px-4 py-1 bg-[#c0c0c0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 font-bold -mb-[2px] z-10">General</button>
          </div>
          <div className="p-4 flex flex-col gap-4 flex-1">
            <div className="flex items-center gap-4">
              <TerminalIcon size={48} className="text-green-800" />
              <div>
                <div className="font-bold text-lg">AETHERIS Net-Mon</div>
                <div>System Executable</div>
              </div>
            </div>
            <div className="border-t-2 border-gray-500 pt-4">
              <div><strong>Location:</strong> C:\VESPERA\SYSTEM\NETMON.EXE</div>
              <div><strong>Size:</strong> 1,024,576 bytes</div>
            </div>
          </div>
          <div className="p-2 flex justify-end gap-2 border-t-2 border-gray-500 mt-auto">
            <button onClick={onClose} className="px-6 py-1 font-bold border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white bg-[#c0c0c0]">OK</button>
          </div>
        </div>
      );
    }
    return <div className="p-4 bg-[#c0c0c0] h-full">Node not found.</div>;
  }

  const getAbsolutePath = (id: string): string => {
    const n = vfs.getNode(id);
    if (!n) return '';
    if (!n.parentId) return 'C:\\' + n.name.toUpperCase();
    return `${getAbsolutePath(n.parentId)}\\${n.name.toUpperCase()}`;
  };

  const isSystemLocked = node.name.toUpperCase().includes('X-TYPE') || node.name.toUpperCase().includes('AETHERIS') || (node.content && node.content.toUpperCase().includes('AETHERIS'));

  const [attrs, setAttrs] = useState({
    readOnly: isSystemLocked,
    hidden: false,
    system: isSystemLocked,
    archive: true
  });

  const handleApply = () => {
    if (name !== node.name) {
      vfs.renameNode(node.id, name);
    }
  };

  const handleOK = () => {
    handleApply();
    onClose();
  };

  return (
    <div className="flex flex-col h-full bg-[#c0c0c0] text-black font-sans text-sm p-2">
      {/* Tabs */}
      <div className="flex border-b-2 border-white relative z-10">
        <button 
          onClick={() => setActiveTab('general')}
          className={`px-4 py-1 font-bold border-2 border-b-0 ${activeTab === 'general' ? 'bg-[#c0c0c0] border-t-white border-l-white border-r-gray-800 pb-2 -mb-[2px]' : 'bg-[#a0a0a0] border-t-gray-400 border-l-gray-400 border-r-gray-600 mt-1'}`}
        >
          General
        </button>
        <button 
          onClick={() => setActiveTab('attributes')}
          className={`px-4 py-1 font-bold border-2 border-b-0 ${activeTab === 'attributes' ? 'bg-[#c0c0c0] border-t-white border-l-white border-r-gray-800 pb-2 -mb-[2px]' : 'bg-[#a0a0a0] border-t-gray-400 border-l-gray-400 border-r-gray-600 mt-1'}`}
        >
          Attributes
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white bg-[#c0c0c0] p-4 flex flex-col gap-4 -mt-[2px] relative z-0">
        {activeTab === 'general' && (
          <>
            <div className="flex items-center gap-4">
              {node.type === 'directory' ? <Folder size={48} className="text-yellow-600" /> : 
               node.type === 'shortcut' ? (
                 node.iconType === 'folder' ? <Folder size={48} className="text-yellow-600" /> :
                 node.iconType === 'system' ? <Settings size={48} className="text-gray-600" /> :
                 node.iconType === 'app' ? <TerminalIcon size={48} className="text-gray-600" /> :
                 node.iconType === 'network' ? <Monitor size={48} className="text-blue-600" /> :
                 <FileText size={48} className="text-gray-600" />
               ) : 
               node.type === 'system' ? <Settings size={48} className="text-gray-600" /> :
               node.type === 'app' ? <TerminalIcon size={48} className="text-gray-600" /> :
               <FileText size={48} className="text-gray-600" />}
              <div className="flex-1">
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white px-2 py-1 font-mono text-sm"
                />
              </div>
            </div>
            
            <div className="border-t-2 border-gray-500 pt-4 space-y-2">
              <div className="grid grid-cols-[80px_1fr] gap-2">
                <span className="font-bold">Type:</span>
                <span>{node.type.charAt(0).toUpperCase() + node.type.slice(1)}</span>
                
                <span className="font-bold">Location:</span>
                <span className="font-mono text-xs break-all">{node.parentId ? getAbsolutePath(node.parentId) : 'C:\\'}</span>
                
                <span className="font-bold">Size:</span>
                <span>
                  {node.type === 'directory' ? 'System Managed' : 
                   node.type === 'shortcut' ? '1 KB' : 
                   node.type === 'app' ? '1,024,576 bytes' :
                   node.type === 'system' ? '2,048,112 bytes' :
                   node.content ? `${node.content.length} bytes` : '0 bytes'}
                </span>
                
                {node.type === 'shortcut' && (
                  <>
                    <span className="font-bold">Target:</span>
                    <span className="font-mono text-xs break-all">{node.targetId || 'Unknown'}</span>
                  </>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === 'attributes' && (
          <div className="space-y-4">
            <div className="font-bold mb-2">File Attributes:</div>
            
            <div className="space-y-2 ml-4">
              <label className="flex items-center gap-2 cursor-pointer" onClick={(e) => { e.preventDefault(); if (!isSystemLocked) setAttrs(prev => ({ ...prev, readOnly: !prev.readOnly })); }}>
                <div className={`w-4 h-4 border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white bg-white flex items-center justify-center ${isSystemLocked ? 'bg-gray-300' : ''}`}>
                  {attrs.readOnly && <div className={`w-2 h-2 ${isSystemLocked ? 'bg-gray-500' : 'bg-black'}`} />}
                </div>
                <span className={isSystemLocked ? 'text-gray-500' : ''}>Read-only</span>
              </label>
              
              <label className="flex items-center gap-2 cursor-pointer" onClick={(e) => { e.preventDefault(); if (!isSystemLocked) setAttrs(prev => ({ ...prev, hidden: !prev.hidden })); }}>
                <div className={`w-4 h-4 border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white bg-white flex items-center justify-center ${isSystemLocked ? 'bg-gray-300' : ''}`}>
                  {attrs.hidden && <div className={`w-2 h-2 ${isSystemLocked ? 'bg-gray-500' : 'bg-black'}`} />}
                </div>
                <span className={isSystemLocked ? 'text-gray-500' : ''}>Hidden</span>
              </label>
              
              <label className="flex items-center gap-2 cursor-pointer" onClick={(e) => { e.preventDefault(); if (!isSystemLocked) setAttrs(prev => ({ ...prev, system: !prev.system })); }}>
                <div className={`w-4 h-4 border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white bg-white flex items-center justify-center ${isSystemLocked ? 'bg-gray-300' : ''}`}>
                  {attrs.system && <div className={`w-2 h-2 ${isSystemLocked ? 'bg-gray-500' : 'bg-black'}`} />}
                </div>
                <span className={isSystemLocked ? 'text-gray-500' : ''}>System</span>
              </label>
              
              <label className="flex items-center gap-2 cursor-pointer" onClick={(e) => { e.preventDefault(); if (!isSystemLocked) setAttrs(prev => ({ ...prev, archive: !prev.archive })); }}>
                <div className={`w-4 h-4 border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white bg-white flex items-center justify-center ${isSystemLocked ? 'bg-gray-300' : ''}`}>
                  {attrs.archive && <div className={`w-2 h-2 ${isSystemLocked ? 'bg-gray-500' : 'bg-black'}`} />}
                </div>
                <span className={isSystemLocked ? 'text-gray-500' : ''}>Archive</span>
              </label>
            </div>

            {isSystemLocked && (
              <div className="mt-6 p-2 bg-gray-300 border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white flex items-start gap-2">
                <ShieldAlert size={20} className="text-red-800 shrink-0" />
                <span className="text-xs font-bold text-gray-700">PERMISSIONS LOCKED BY KERNEL PHYSICAL LINK.</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-2 mt-2">
        <button 
          onClick={handleOK}
          className="px-6 py-1 font-bold border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white bg-[#c0c0c0]"
        >
          OK
        </button>
        <button 
          onClick={onClose}
          className="px-6 py-1 font-bold border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white bg-[#c0c0c0]"
        >
          Cancel
        </button>
        <button 
          onClick={handleApply}
          className="px-6 py-1 font-bold border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white bg-[#c0c0c0]"
        >
          Apply
        </button>
      </div>
    </div>
  );
};
