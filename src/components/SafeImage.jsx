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
      // Default assumption for base64
      setImageSrc(`data:image/jpeg;base64,${src}`);
    }
  }, [src]);

  if (error || !imageSrc) {
    if (fallback) return fallback;
    
    return (
      <div className={`flex flex-col items-center justify-center bg-slate-800/50 text-slate-500 border border-white/5 ${className}`} {...props}>
        <ImageIcon className="w-1/3 h-1/3 opacity-50 mb-2" />
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt || ""}
      className={className}
      onError={() => setError(true)}
      {...props}
    />
  );
}