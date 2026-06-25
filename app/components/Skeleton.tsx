import React from 'react';

export default function Skeleton() {
  return (
    <div className="w-full bg-[#1A1D24] border border-[#2D313A] rounded-xl p-6 animate-pulse mt-4">
      <div className="h-6 w-48 bg-[#2D313A] rounded-md mb-4"></div>
      <div className="flex gap-2 mb-6">
         <div className="h-6 w-16 bg-[#2D313A] rounded-md"></div>
         <div className="h-6 w-24 bg-[#2D313A] rounded-md"></div>
      </div>
      <div className="h-16 w-full bg-[#2D313A] rounded-lg"></div>
    </div>
  );
}