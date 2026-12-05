import React from 'react';

interface IconProps {
  className?: string;
}

/** Friendly Buddy Mascot icon inspired by the Daily Buddy header */
export const BuddyMascotIcon: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
    {/* Outer glossy head */}
    <rect x="14" y="16" width="52" height="44" rx="20" fill="#F8FAFC" stroke="#1E1068" strokeWidth="3.5" />
    {/* Ear pods */}
    <rect x="7" y="29" width="8" height="18" rx="4" fill="#38BDF8" stroke="#1E1068" strokeWidth="3" />
    <rect x="65" y="29" width="8" height="18" rx="4" fill="#38BDF8" stroke="#1E1068" strokeWidth="3" />
    {/* Antenna */}
    <path d="M40 16V9" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="40" cy="7" r="4" fill="#FACC15" stroke="#1E1068" strokeWidth="2.5" />
    {/* Visor screen */}
    <rect x="22" y="24" width="36" height="28" rx="12" fill="#0F172A" />
    {/* Happy glowing eyes */}
    <path d="M29 36C30 33 34 33 35 36" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M45 36C46 33 50 33 51 36" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" />
    {/* Smile */}
    <path d="M35 43C37.5 46 42.5 46 45 43" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" />
    {/* Collar base */}
    <path d="M26 60H54L58 72H22L26 60Z" fill="#E2E8F0" stroke="#1E1068" strokeWidth="3" strokeLinejoin="round" />
    <rect x="34" y="64" width="12" height="4" rx="2" fill="#432AD8" />
  </svg>
);

export const CrownIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 19L2 7L10 12L16 3L22 12L30 7L28 19H4Z"
      fill="#FACC15"
      stroke="#1E1068"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <rect x="4" y="19" width="24" height="3.5" rx="1.5" fill="#F59E0B" stroke="#1E1068" strokeWidth="1.8" />
  </svg>
);

export const GroceryCartTileIcon: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M10 14H18L23 42H49L54 22H20"
      stroke="#0F4C81"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="#BAE6FD"
    />
    <path d="M22 29H51.5M23 36H50M31 22V42M41 22V42" stroke="#0369A1" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="26" cy="50" r="4.5" fill="#0EA5E9" stroke="#0F172A" strokeWidth="2.8" />
    <circle cx="46" cy="50" r="4.5" fill="#0EA5E9" stroke="#0F172A" strokeWidth="2.8" />
  </svg>
);

export const BirthdayAlarmTileIcon: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Bells */}
    <path d="M12 20C10 14 16 10 22 13" fill="#FB7185" stroke="#1E1B4B" strokeWidth="3" strokeLinecap="round" />
    <path d="M52 20C54 14 48 10 42 13" fill="#FB7185" stroke="#1E1B4B" strokeWidth="3" strokeLinecap="round" />
    {/* Feet */}
    <path d="M20 50L16 56M44 50L48 56" stroke="#1E1B4B" strokeWidth="3.5" strokeLinecap="round" />
    {/* Clock body */}
    <circle cx="32" cy="34" r="19" fill="#F43F5E" stroke="#1E1B4B" strokeWidth="3.2" />
    <circle cx="32" cy="34" r="14" fill="#FFFDF7" stroke="#1E1B4B" strokeWidth="2.2" />
    {/* Hands */}
    <path d="M32 25V34L39 38" stroke="#1E1B4B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="32" cy="34" r="2.2" fill="#F43F5E" />
  </svg>
);

export const BudgetWalletTileIcon: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Cash bills & coin */}
    <rect x="16" y="14" width="24" height="14" rx="3" fill="#22C55E" stroke="#14532D" strokeWidth="2.6" />
    <circle cx="43" cy="18" r="7" fill="#FACC15" stroke="#713F12" strokeWidth="2.6" />
    {/* Leather wallet */}
    <rect x="10" y="22" width="42" height="30" rx="6" fill="#9A4E1C" stroke="#291507" strokeWidth="3.2" />
    <path d="M10 30H52" stroke="#7C3A12" strokeWidth="2" />
    {/* Clasp */}
    <rect x="38" y="32" width="16" height="10" rx="5" fill="#F97316" stroke="#291507" strokeWidth="2.8" />
    <circle cx="43" cy="37" r="2" fill="#FFFBEB" />
  </svg>
);

export const CalculatorTileIcon: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect x="14" y="10" width="36" height="44" rx="7" fill="#2563EB" stroke="#0F172A" strokeWidth="3.2" />
    <rect x="20" y="16" width="24" height="10" rx="2.5" fill="#DBEAFE" stroke="#0F172A" strokeWidth="2.2" />
    <rect x="20" y="31" width="6" height="5" rx="1.5" fill="#FFFFFF" />
    <rect x="29" y="31" width="6" height="5" rx="1.5" fill="#FFFFFF" />
    <rect x="38" y="31" width="6" height="5" rx="1.5" fill="#FACC15" />
    <rect x="20" y="39" width="6" height="5" rx="1.5" fill="#FFFFFF" />
    <rect x="29" y="39" width="6" height="5" rx="1.5" fill="#FFFFFF" />
    <rect x="38" y="39" width="6" height="11" rx="1.5" fill="#FACC15" />
    <rect x="20" y="46" width="15" height="4" rx="1.5" fill="#FFFFFF" />
  </svg>
);

export const NotesTileIcon: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect x="13" y="14" width="32" height="39" rx="5" fill="#FFFBEB" stroke="#1E293B" strokeWidth="3" />
    <path d="M19 10V17M26 10V17M33 10V17M40 10V17" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
    <path d="M20 26H38M20 33H36M20 40H31" stroke="#94A3B8" strokeWidth="2.8" strokeLinecap="round" />
    {/* Pencil */}
    <path
      d="M36 42L49 23L55 27L42 46L34 49L36 42Z"
      fill="#F59E0B"
      stroke="#1E293B"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <path d="M47 25L53 29" stroke="#EF4444" strokeWidth="3" />
  </svg>
);

export const ConverterTileIcon: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M17 28C19 18 28 13 38 15C44 16 48 20 50 25"
      stroke="#059669"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path d="M42 25H51V16" stroke="#059669" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    <path
      d="M47 36C45 46 36 51 26 49C20 48 16 44 14 39"
      stroke="#10B981"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path d="M22 39H13V48" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TrophyBadgeIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path d="M14 10H34V22C34 27.5 29.5 32 24 32C18.5 32 14 27.5 14 22V10Z" fill="#FACC15" stroke="#92400E" strokeWidth="2.6" />
    <path d="M14 14H8C8 20 11 23 14 23" stroke="#D97706" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M34 14H40C40 20 37 23 34 23" stroke="#D97706" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M24 32V38" stroke="#92400E" strokeWidth="3.2" />
    <rect x="16" y="38" width="16" height="5" rx="2" fill="#4F46E5" stroke="#1E1068" strokeWidth="2.2" />
  </svg>
);
