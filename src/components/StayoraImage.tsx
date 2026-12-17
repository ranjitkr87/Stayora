import { useState } from 'react';

interface StayoraImageProps {
  src: string;
  alt: string;
  className?: string;
  label?: string;
}

export function StayoraImage({ src, alt, className = '', label }: StayoraImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EBE6DC] text-[#252923]/70 border border-[#252923]/10 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          className="mb-2 opacity-60"
          aria-hidden="true"
        >
          <path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6" />
        </svg>
        <span className="font-serif text-base text-[#252923]">{label || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
