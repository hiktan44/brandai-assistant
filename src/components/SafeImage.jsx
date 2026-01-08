import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, AlertCircle } from 'lucide-react';

export default function SafeImage({ src, alt, className, fallback, ...props }) {
  const [error, setError] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);

  useEffect(() => {
    setError(false);
    if (!src) {
      setImageSrc(null);
      return;
    }

    // Handle object inputs (sometimes GenerateImage returns an object)
    if (typeof src === 'object' && src.url) {
      setImageSrc(src.url);
      return;
    }

    // Handle string inputs
    if (typeof src === 'string') {
      // Handle Safe URL logic
      if (src.startsWith("http") || src.startsWith("data:") || src.startsWith("blob:")) {
        setImageSrc(src);
      } else if (src.startsWith("/9j/")) {
        setImageSrc(`data:image/jpeg;base64,${src}`);
      } else if (src.startsWith("iVBORw0KGgo")) {
        setImageSrc(`data:image/png;base64,${src}`);
      } else if (src.startsWith("R0lGOD")) {
        setImageSrc(`data:image/gif;base64,${src}`);
      } else {
        // Fallback for potential base64 without prefix
        // Only if it's long enough to be base64
        if (src.length > 100 && !src.includes('/')) {
             setImageSrc(`data:image/jpeg;base64,${src}`);
        } else {
             setImageSrc(src); // Try as is (relative path?)
        }
      }
    } else {
      setImageSrc(null);
    }
  }, [src]);

  if (error || !imageSrc) {
    if (fallback) return fallback;
    
    return (
      <div className={`flex flex-col items-center justify-center bg-slate-800/50 text-slate-500 border border-white/5 ${className}`} {...props}>
        <ImageIcon className="w-8 h-8 opacity-50 mb-2" />
        <span className="text-[10px] opacity-50">Görsel Yok</span>
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt || "Image"}
      className={className}
      onError={(e) => {
        // Try to recover if it was a base64 issue by appending jpeg prefix if not present?
        // But for now just show error state
        setError(true);
      }}
      {...props}
    />
  );
}