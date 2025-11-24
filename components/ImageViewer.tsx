import React from 'react';
import { ImageData } from '../types';

interface ImageViewerProps {
  image: ImageData | null;
  label: string;
  onRemove?: () => void;
  onDownload?: () => void;
  className?: string;
  isEmpty?: boolean;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({ 
  image, 
  label, 
  onRemove, 
  onDownload, 
  className,
  isEmpty = false
}) => {
  if (!image && isEmpty) {
    return (
      <div className={`h-full w-full rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center ${className}`}>
        <p className="text-slate-600 font-mono text-sm uppercase tracking-widest">{label}</p>
      </div>
    );
  }

  if (!image) return null;

  return (
    <div className={`relative group h-full w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl ${className}`}>
      <img 
        src={image.base64} 
        alt={label} 
        className="w-full h-full object-contain bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-slate-950/50" 
      />
      
      <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex justify-between items-start">
        <span className="text-xs font-bold text-white uppercase tracking-wider bg-black/50 px-2 py-1 rounded backdrop-blur-md">
          {label}
        </span>
        
        <div className="flex gap-2">
            {onDownload && (
                <button 
                onClick={onDownload}
                className="p-2 bg-slate-800/80 hover:bg-banana-500 hover:text-black text-white rounded-lg transition-all backdrop-blur-sm"
                title="Download"
                >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M12 12.75l-3-3m0 0l-3 3m3-3v7.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                </button>
            )}
            
            {onRemove && (
                <button 
                onClick={onRemove}
                className="p-2 bg-slate-800/80 hover:bg-red-500 hover:text-white text-white rounded-lg transition-all backdrop-blur-sm"
                title="Remove"
                >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                </button>
            )}
        </div>
      </div>
    </div>
  );
};
