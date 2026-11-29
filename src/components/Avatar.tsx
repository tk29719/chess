import React, { useState } from 'react';

interface AvatarProps {
  src: string;
  alt: string;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);
  const initials = alt
    .split(/[_\s]+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className={`overflow-hidden bg-light-surface-container-high dark:bg-dark-surface-container-high flex items-center justify-center ${className}`}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="font-title text-label-md text-light-primary dark:text-dark-primary select-none">
          {initials || 'KL'}
        </span>
      )}
    </div>
  );
};
