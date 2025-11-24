import React, { useRef, useState } from 'react';
import { ImageData } from '../types';

interface ImageUploaderProps {
  onImageSelected: (data: ImageData) => void;
  className?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, className }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      onImageSelected({ base64, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div 
      className={`relative group cursor-pointer overflow-hidden rounded-xl border-2 border-dashed transition-all duration-300 ${
        isDragging 
          ? 'border-banana-500 bg-banana-500/10' 
          : 'border-slate-700 bg-slate-800/50 hover:border-slate-500 hover:bg-slate-800'
      } ${className}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
      
      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
        <div className={`p-4 rounded-full bg-slate-800 border border-slate-700 mb-4 transition-transform duration-300 group-hover:scale-110 ${isDragging ? 'scale-110 border-banana-500' : ''}`}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`w-8 h-8 ${isDragging ? 'text-banana-400' : 'text-slate-400'}`}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
        </div>
        <p className="text-lg font-medium text-slate-200">
          {isDragging ? 'Drop it like it\'s hot' : 'Click or drop image'}
        </p>
        <p className="text-sm text-slate-500 mt-2">
          Supports PNG, JPG, WebP
        </p>
      </div>
    </div>
  );
};
