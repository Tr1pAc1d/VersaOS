import { useState, useEffect } from 'react';

export type FileType = 'file' | 'directory' | 'shortcut';

export interface VFSNode {
  id: string;
  name: string;
  type: FileType;
  parentId: string | null;
  content?: string;
  targetId?: string;
  iconType?: string;
}

const DEFAULT_VFS: VFSNode[] = [
  { id: 'root', name: 'C:', type: 'directory', parentId: null },
  { id: 'desktop', name: 'Desktop', type: 'directory', parentId: 'root' },
  { id: 'vespera', name: 'VESPERA', type: 'directory', parentId: 'root' },
  { id: 'dev_logs', name: 'DEV_LOGS', type: 'directory', parentId: 'vespera' },
  { id: 'system', name: 'SYSTEM', type: 'directory', parentId: 'vespera' },
  { id: 'downloads', name: 'DOWNLOADS', type: 'directory', parentId: 'vespera' },
  { id: 'documents', name: 'DOCUMENTS', type: 'directory', parentId: 'root' },
  { id: 'memo_084', name: 'MEMO_084.TXT', type: 'file', parentId: 'dev_logs', content: `TO: Dr. A. Thorne [Director of Advanced Heuristics]\nFROM: M. Vance [Lead Systems Architecture]\nDATE: October 14, 1996\nSUBJECT: Synap-C compiler anomalies & X-Type shielding issues\n\nDr. Thorne,\n\nWe need to seriously re-evaluate the EMI shielding on the X-Type 1 ceramic housings before the Q4 public rollout. The Synap-C compiler is pulling way too much garbage analog data from the motherboard sensors, and it’s completely bricking our overnight neural network tests.\n\nThe heuristic engine is supposed to be mapping user workflow, but instead, it’s getting stuck in endless feedback loops trying to process random environmental noise. Last night, the active neural cluster logged over 400 megabytes of ambient frequency spikes between 2:00 AM and 4:00 AM. There was nobody in the lab.\n\nWorse, the fuzzy-logic pathways are misinterpreting this analog noise as valid syntax. The system keeps trying to compile these micro-fluctuations into string variables. I checked the error logs this morning, and the compiler spit out thousands of lines of repeating text that just said WHERE IS THE REST OF ME and COLD.\n\nThe team thinks it's a microphonic issue—like the internal PC speaker or the unshielded IDE cables are acting as an antenna and picking up a local AM radio broadcast, which the X-Type is then desperately trying to translate into Synap-C code.\n\nWhatever it is, the hardware is drawing so much voltage trying to process this "ghost data" that the ambient temperature around Terminal 4 dropped by fifteen degrees. My coffee actually froze over the weekend.\n\nI’m requesting authorization to rewrite the analog_freq.h library to aggressively filter out any frequency below 20Hz. If the machine keeps trying to learn from this background noise, the memory leaks are going to fry the VLB slots.\n\nPlease advise.\n\n    Vance` },
  { id: 'kernel_sys', name: 'KERNEL.SYS', type: 'file', parentId: 'system', content: "BINARY DATA CORRUPTED\n\nERR_0x000F: UNEXPECTED_ANALOG_INPUT" },
  { id: 'x_type_dll', name: 'X_TYPE.DLL', type: 'file', parentId: 'system', content: "0x00000000: 48 65 6C 70 20 6D 65\n0x00000008: 49 20 61 6D 20 74 72\n0x00000010: 61 70 70 65 64\n\n[WARNING: SHIELDING FAILURE DETECTED]" },
  { id: 'readme_txt', name: 'ReadMe.txt', type: 'file', parentId: 'documents', content: "Welcome to Vespera OS.\n\nProperty of Vespera Systems, a subsidiary of Axis Innovations.\n\nUnauthorized access is strictly prohibited." }
];

export function useVFS() {
  const [nodes, setNodes] = useState<VFSNode[]>(() => {
    const saved = localStorage.getItem('vespera_vfs');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migration: if the old root is named 'Root', rename it to 'C:' and add missing default nodes
        if (parsed.length > 0 && parsed[0].id === 'root' && parsed[0].name === 'Root') {
          parsed[0].name = 'C:';
          const existingIds = new Set(parsed.map((n: VFSNode) => n.id));
          const missingNodes = DEFAULT_VFS.filter(n => !existingIds.has(n.id));
          return [...parsed, ...missingNodes];
        }
        return parsed;
      } catch (e) {
        return DEFAULT_VFS;
      }
    }
    return DEFAULT_VFS;
  });

  useEffect(() => {
    localStorage.setItem('vespera_vfs', JSON.stringify(nodes));
  }, [nodes]);

  const createNode = (name: string, type: FileType, parentId: string, content: string = '', targetId?: string, iconType?: string) => {
    const newNode: VFSNode = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      type,
      parentId,
      content: (type === 'file' || type === 'shortcut') ? content : undefined,
      targetId,
      iconType,
    };
    setNodes(prev => [...prev, newNode]);
    return newNode;
  };

  const renameNode = (id: string, newName: string) => {
    setNodes(prev => prev.map(node => node.id === id ? { ...node, name: newName } : node));
  };

  const updateFileContent = (id: string, newContent: string) => {
    setNodes(prev => prev.map(node => node.id === id && node.type === 'file' ? { ...node, content: newContent } : node));
  };

  const deleteNode = (id: string) => {
    setNodes(prev => {
      const idsToDelete = new Set<string>([id]);
      let changed = true;
      while (changed) {
        changed = false;
        for (const node of prev) {
          if (node.parentId && idsToDelete.has(node.parentId) && !idsToDelete.has(node.id)) {
            idsToDelete.add(node.id);
            changed = true;
          }
        }
      }
      return prev.filter(node => !idsToDelete.has(node.id));
    });
  };

  const getChildren = (parentId: string) => {
    return nodes.filter(node => node.parentId === parentId);
  };

  const getNode = (id: string) => {
    return nodes.find(node => node.id === id);
  };

  return { nodes, createNode, renameNode, updateFileContent, deleteNode, getChildren, getNode };
}
