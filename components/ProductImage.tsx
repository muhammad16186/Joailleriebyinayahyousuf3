import { useState } from 'react';
import { Gem } from 'lucide-react';
import { assetUrl } from '../assetUrl';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className = '' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const imageSrc = src.startsWith('/assets/joaillerie/') ? assetUrl(src) : src;

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EDF2F0] text-[#4F615E] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gem className="w-7 h-7 stroke-[1.5] text-[#0E3A34]/60 mb-1.5" />
        <span className="text-[11px] font-medium leading-tight line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
