import React from 'react';

export const LoadingSpinner: React.FC<{ size?: 'sm' | 'md' | 'lg'; text?: string }> = ({
  size = 'md',
  text,
}) => {
  const sizeMap = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-3',
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 gap-3">
      <div
        className={`${sizeMap[size]} rounded-full animate-spin border-t-transparent`}
        style={{
          borderColor: '#7c3aed',
          borderTopColor: 'transparent',
        }}
      />
      {text && <p className="text-sm font-medium" style={{ color: '#8b949e' }}>{text}</p>}
    </div>
  );
};
