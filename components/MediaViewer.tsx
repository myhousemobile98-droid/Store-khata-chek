
import React from 'react';

interface MediaViewerProps {
  url: string;
  type: 'image' | 'video';
  onClose: () => void;
}

export const MediaViewer: React.FC<MediaViewerProps> = ({ url, type, onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-300">
      <button 
        onClick={onClose}
        className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all z-[110]"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className="w-full max-w-4xl h-full flex items-center justify-center">
        {type === 'image' ? (
          <img 
            src={url} 
            alt="Attachment" 
            className="max-w-full max-h-full object-contain rounded-xl shadow-2xl animate-in zoom-in-95 duration-300"
          />
        ) : (
          <video 
            src={url} 
            controls 
            autoPlay 
            className="max-w-full max-h-full rounded-xl shadow-2xl animate-in zoom-in-95 duration-300"
          />
        )}
      </div>
    </div>
  );
};
