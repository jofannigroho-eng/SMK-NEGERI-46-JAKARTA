import React from 'react';

interface SchoolLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

/**
 * Official School Emblem / Logo for SMK Negeri 46 Jakarta
 * Powered by user's official uploaded emblem asset:
 * /assets/aistudio/Screenshot_2026-10-19_220856_51428fa2.png
 */
export const SchoolLogo: React.FC<SchoolLogoProps> = ({ 
  className = '', 
  size = 40,
  showText = false
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src="/assets/aistudio/Screenshot_2026-10-19_220856_51428fa2.png"
        alt="Logo Resmi SMKN Negeri 46 Jakarta"
        style={{ width: `${size}px`, height: `${size}px` }}
        className="object-contain shrink-0 select-none drop-shadow-xs transition-transform hover:scale-105"
        loading="eager"
      />

      {showText && (
        <div className="flex flex-col text-left">
          <span className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 leading-tight">
            SMK NEGERI 46 JAKARTA
          </span>
          <span className="text-[10px] text-slate-500 font-medium">
            Sekolah Menengah Kejuruan Negeri
          </span>
        </div>
      )}
    </div>
  );
};
