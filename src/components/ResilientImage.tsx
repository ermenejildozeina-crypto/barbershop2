import { useState } from 'react';
import { Scissors } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function ResilientImage({ src, alt, title, className = '' }: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#191815] via-[#121210] to-[#0C0C0B] text-[#9C968B] border border-white/10 p-6 text-center ${className}`}
      >
        <Scissors className="w-7 h-7 text-[#C69C6D]/70 mb-3" strokeWidth={1.5} />
        <span className="font-display text-lg text-[#F4F1EA]">{title || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
