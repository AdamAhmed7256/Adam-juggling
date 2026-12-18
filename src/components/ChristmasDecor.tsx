export function PeppermintLollipopIcon({
  className = 'w-8 h-8',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Lollipop stick */}
      <rect x="22" y="34" width="4" height="26" rx="2" fill="#FFFFFF" stroke="#FCA5A5" strokeWidth="1" />
      {/* Ribbon bow */}
      <path d="M24 38l-8-4v8l8-4zm0 0l8-4v8l-8-4z" fill="#DC2626" />
      <circle cx="24" cy="38" r="2.6" fill="#991B1B" />
      {/* Candy circle */}
      <circle cx="24" cy="20" r="16" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2.5" />
      {/* Spiral peppermint swirl */}
      <path
        d="M24 20c0-2.5 2-4.2 4.2-4.2 3.3 0 5.5 2.7 5.5 5.9 0 4.6-3.9 8.2-8.7 8.2-6 0-10.6-4.7-10.6-10.7 0-6.8 5.2-12.1 11.9-12.1"
        stroke="#DC2626"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M24 20c0 2.3-1.9 3.9-4 3.9-3 0-5.1-2.5-5.1-5.4 0-4.2 3.5-7.4 7.8-7.4"
        stroke="#DC2626"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="18" cy="12" r="2" fill="#FFFFFF" opacity="0.85" />
    </svg>
  );
}

export function CandyCaneIcon({
  className = 'w-6 h-8',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M11 18V13a8 8 0 0 1 16 0v28"
        stroke="#FFFFFF"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path
        d="M11 18V13a8 8 0 0 1 16 0v28"
        stroke="#DC2626"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeDasharray="5 6"
      />
      <path
        d="M11 18V13a8 8 0 0 1 16 0v28"
        stroke="#991B1B"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.35"
      />
    </svg>
  );
}

export function ChristmasOrnamentIcon({
  className = 'w-7 h-9',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 46"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <line x1="18" y1="0" x2="18" y2="8" stroke="#D97706" strokeWidth="2" />
      <rect x="13.5" y="7.5" width="9" height="4.5" rx="1.5" fill="#FBBF24" />
      <circle cx="18" cy="26" r="14" fill="#DC2626" />
      {/* White candy band across bauble */}
      <path d="M5.5 22h25M5.5 30h25" stroke="#FFFFFF" strokeWidth="2.8" />
      <circle cx="12" cy="26" r="1.6" fill="#FFFFFF" />
      <circle cx="18" cy="26" r="1.6" fill="#FFFFFF" />
      <circle cx="24" cy="26" r="1.6" fill="#FFFFFF" />
      <circle cx="13" cy="18" r="2.2" fill="#FFFFFF" opacity="0.55" />
    </svg>
  );
}

export function ChristmasStockingIcon({
  className = 'w-7 h-8',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 44"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 10h14v18c0 5-3.5 9-9.5 10.5-3.5.9-7.5-.7-8.5-4-.9-3 1.3-6 4.5-7l-.5-17.5z"
        fill="#DC2626"
      />
      {/* White cuff */}
      <rect x="10" y="6" width="18" height="7" rx="3.5" fill="#FFFFFF" stroke="#FCA5A5" strokeWidth="1" />
      {/* White toe & heel */}
      <circle cx="11" cy="33" r="3.8" fill="#FFFFFF" opacity="0.9" />
      <path d="M18 16v8M14 20h8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function HollySprigIcon({
  className = 'w-7 h-6',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 30"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 15C15 8 7 8 4 13c4 4 8 6 16 2z"
        fill="#15803D"
      />
      <path
        d="M20 15C25 8 33 8 36 13c-4 4-8 6-16 2z"
        fill="#166534"
      />
      <circle cx="20" cy="17" r="3" fill="#DC2626" />
      <circle cx="16.5" cy="14" r="2.6" fill="#EF4444" />
      <circle cx="23.5" cy="14" r="2.6" fill="#B91C1C" />
    </svg>
  );
}

export function SnowflakeIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
      <path d="M12 6l-2-2M12 6l2-2M12 18l-2 2M12 18l2 2M6 12l-2-2M6 12l-2 2M18 12l2-2M18 12l2 2" />
    </svg>
  );
}

export function ChristmasTreeIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 2l3.8 5.5H13.5l3.5 5H14l3.5 5H6.5l3.5-5H7l3.5-5H8.2L12 2z"
        fill="#15803D"
      />
      <rect x="10.75" y="17.5" width="2.5" height="3.5" rx="0.5" fill="#78350F" />
      <circle cx="12" cy="2.2" r="1.4" fill="#FBBF24" />
      <circle cx="10.5" cy="9.5" r="1.1" fill="#DC2626" />
      <circle cx="13.5" cy="14" r="1.1" fill="#FFFFFF" />
    </svg>
  );
}

export function ChristmasTopGarland() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-full overflow-hidden">
      {/* Bold Red & White Candy-Cane Ribbon Strip */}
      <div className="h-1.5 sm:h-2 w-full candy-cane-strip" />
      {/* Hanging Lollipops, Candy Canes, Ornaments & Holly Garland */}
      <div className="hidden sm:flex bg-red-700 text-white px-4 sm:px-8 h-6 items-center justify-between border-b border-red-800/60">
        <div className="flex items-center gap-6">
          <PeppermintLollipopIcon className="w-4 h-4 drop-shadow-xs" />
          <CandyCaneIcon className="w-4 h-4" />
          <ChristmasOrnamentIcon className="w-4 h-4" />
          <HollySprigIcon className="w-5 h-4" />
        </div>
        <div className="flex items-center gap-6">
          <SnowflakeIcon className="w-3.5 h-3.5 text-red-100" />
          <PeppermintLollipopIcon className="w-4 h-4" />
          <ChristmasTreeIcon className="w-4 h-4" />
          <CandyCaneIcon className="w-4 h-4" />
          <SnowflakeIcon className="w-3.5 h-3.5 text-red-100" />
        </div>
        <div className="flex items-center gap-6">
          <HollySprigIcon className="w-5 h-4" />
          <ChristmasOrnamentIcon className="w-4 h-4" />
          <CandyCaneIcon className="w-4 h-4" />
          <PeppermintLollipopIcon className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}

export function ChristmasPageAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Edge Lollipops & Candy Canes along outer gutters so nothing obscures content */}
      <div className="hidden xl:block fixed top-28 right-5 opacity-75 -rotate-12">
        <PeppermintLollipopIcon className="w-16 h-20" />
      </div>
      <div className="hidden xl:block fixed top-32 left-5 opacity-75 rotate-12">
        <CandyCaneIcon className="w-14 h-18" />
      </div>
      <div className="hidden xl:block fixed top-1/2 right-4 opacity-70 rotate-6">
        <ChristmasStockingIcon className="w-14 h-16" />
      </div>
      <div className="hidden xl:block fixed top-1/2 left-4 opacity-70 -rotate-12">
        <PeppermintLollipopIcon className="w-14 h-18" />
      </div>
      <div className="hidden xl:block fixed bottom-20 right-6 opacity-75 rotate-12">
        <ChristmasOrnamentIcon className="w-14 h-16" />
      </div>
      <div className="hidden xl:block fixed bottom-24 left-6 opacity-75 -rotate-6">
        <HollySprigIcon className="w-14 h-12" />
      </div>
    </div>
  );
}
