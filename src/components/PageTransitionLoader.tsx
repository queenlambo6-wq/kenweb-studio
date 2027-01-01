import React from 'react';

interface PageTransitionLoaderProps {
  visible: boolean;
  label: string;
}

export const PageTransitionLoader: React.FC<PageTransitionLoaderProps> = ({ visible, label }) => {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-light-surface/95 backdrop-blur-sm flex flex-col items-center justify-center gap-gutter-md"
      role="status"
      aria-live="polite"
    >
      <div className="w-12 h-12 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-md shadow-md animate-kw-pulse-ring">
        B
      </div>
      <div className="flex flex-col items-center gap-gutter-xs">
        <span className="font-headline text-title-md text-light-on-surface">{label}</span>
        <div className="w-44 h-1 rounded-full bg-light-surface-container-high overflow-hidden">
          <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-light-primary via-brand-cyan to-light-primary animate-kw-loader" />
        </div>
      </div>
    </div>
  );
};
