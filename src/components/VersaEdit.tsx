import React, { useState, useEffect } from 'react';

interface VersaEditProps {
  vfs: any;
  fileId: string | null;
  onSave: (content: string) => void;
}

export const VersaEdit: React.FC<VersaEditProps> = ({ vfs, fileId, onSave }) => {
  const [content, setContent] = useState('');
  
  useEffect(() => {
    if (fileId) {
      const node = vfs.getNode(fileId);
      if (node && node.type === 'file') {
        setContent(node.content || '');
      }
    } else {
      setContent('');
    }
  }, [fileId, vfs]);

  const handleSave = () => {
    onSave(content);
  };

  return (
    <div className="flex flex-col h-full bg-[#c0c0c0] text-black font-sans">
      <div className="flex items-center gap-2 p-1 border-b-2 border-gray-500 bg-[#c0c0c0]">
        <button 
          onClick={handleSave}
          className="px-3 py-1 text-sm font-bold border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white"
        >
          Save
        </button>
      </div>
      <div className="flex-1 p-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full h-full resize-none bg-white border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white p-2 font-mono text-sm focus:outline-none"
          spellCheck={false}
        />
      </div>
    </div>
  );
};
