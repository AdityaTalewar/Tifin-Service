import React from 'react';

interface InitialLoaderProps {
  isVisible: boolean;
  loaderRef: React.RefObject<HTMLDivElement | null>;
}

export function InitialLoader({ isVisible, loaderRef }: InitialLoaderProps) {
  if (!isVisible) return null;

  return (
    <div
      ref={loaderRef}
      role="status"
      aria-live="polite"
      aria-label="Preparing Gharana Tiffin kitchen menu"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF9F6] text-[#181715] dark:bg-[#0F1110] dark:text-[#F4F3EE]"
    >
      <div className="w-full max-w-xs px-6 text-center">
        <p className="font-display text-2xl font-semibold tracking-tight">Gharana Tiffin</p>
        <p className="mt-2 text-xs text-[#54504A] dark:text-[#B5B9B4]">
          Simmering daily regional tiffins
        </p>
        <div
          aria-hidden="true"
          className="mt-5 h-0.5 w-full overflow-hidden bg-[#E4E1DA] dark:bg-[#2A2F2C]"
        >
          <div className="gsap-loader-bar h-full w-full origin-left scale-x-0 bg-[#1B4D3E] dark:bg-[#34D399]" />
        </div>
      </div>
    </div>
  );
}
