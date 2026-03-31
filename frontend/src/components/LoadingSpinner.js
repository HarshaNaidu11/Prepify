import React from 'react';

const LoadingSpinner = () => {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="surface-panel rounded-[2rem] px-8 py-10 flex flex-col items-center space-y-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary-100 rounded-full animate-spin"></div>
          <div className="w-16 h-16 border-4 border-primary-700 rounded-full animate-spin border-t-transparent absolute top-0 left-0"></div>
        </div>
        <div className="text-sm font-semibold tracking-[0.18em] uppercase text-primary-700">Loading</div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
