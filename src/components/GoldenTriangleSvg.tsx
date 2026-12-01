import React from 'react';

export const GoldenTriangleSvg: React.FC = () => {
  return (
    <div className="relative w-full max-w-[320px] h-[270px] mx-auto flex items-center justify-center select-none">
      <div
        className="w-64 h-64 rounded-full animate-pulse-glow pointer-events-none absolute"
        style={{
          background: 'radial-gradient(circle, rgba(210,180,119,0.22) 0%, transparent 70%)',
        }}
      />

      <svg
        className="w-full h-full relative z-10"
        fill="none"
        viewBox="0 0 320 280"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="نمودار مثلث موفقیت زرین‌اکزم: فردمحوری واقعی، کف قیمت قطعی، تیم علمی متخصص"
      >
        <defs>
          <linearGradient id="goldStrokeZ" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#E9D19B" />
            <stop offset="50%" stopColor="#D2B477" />
            <stop offset="100%" stopColor="#94743E" />
          </linearGradient>
          <radialGradient cx="50%" cy="55%" id="centerGlowZ" r="50%">
            <stop offset="0%" stopColor="#E9D19B" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#E9D19B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle className="animate-pulse-glow" cx="160" cy="155" fill="url(#centerGlowZ)" r="72" />

        <polygon
          className="animate-dash-flow"
          opacity="0.7"
          points="160,26 286,232 34,232"
          stroke="url(#goldStrokeZ)"
          strokeDasharray="6 6"
          strokeWidth="1.8"
        />

        <polygon
          fill="#202327"
          fillOpacity="0.72"
          points="160,40 270,222 50,222"
          stroke="url(#goldStrokeZ)"
          strokeWidth="2.8"
        />

        <line
          className="animate-dash-flow"
          stroke="#E9D19B"
          strokeDasharray="4 4"
          strokeOpacity="0.8"
          strokeWidth="1.6"
          x1="160"
          x2="160"
          y1="40"
          y2="155"
        />
        <line
          className="animate-dash-flow"
          stroke="#E9D19B"
          strokeDasharray="4 4"
          strokeOpacity="0.8"
          strokeWidth="1.6"
          x1="270"
          x2="160"
          y1="222"
          y2="155"
        />
        <line
          className="animate-dash-flow"
          stroke="#E9D19B"
          strokeDasharray="4 4"
          strokeOpacity="0.8"
          strokeWidth="1.6"
          x1="50"
          x2="160"
          y1="222"
          y2="155"
        />

        <g className="animate-node-pulse" style={{ transformOrigin: '160px 155px' }}>
          <circle cx="160" cy="155" fill="#121416" r="18" stroke="#E9D19B" strokeWidth="2.5" />
          <circle cx="160" cy="155" fill="#E9D19B" r="6.5" />
        </g>

        <g className="animate-node-pulse" style={{ transformOrigin: '160px 40px' }}>
          <circle cx="160" cy="40" fill="#121416" r="9" stroke="#E9D19B" strokeWidth="2.5" />
          <circle cx="160" cy="40" fill="#E9D19B" r="3" />
        </g>
        <g
          className="animate-node-pulse"
          style={{ transformOrigin: '270px 222px', animationDelay: '0.8s' }}
        >
          <circle cx="270" cy="222" fill="#121416" r="9" stroke="#E9D19B" strokeWidth="2.5" />
          <circle cx="270" cy="222" fill="#E9D19B" r="3" />
        </g>
        <g
          className="animate-node-pulse"
          style={{ transformOrigin: '50px 222px', animationDelay: '1.6s' }}
        >
          <circle cx="50" cy="222" fill="#121416" r="9" stroke="#E9D19B" strokeWidth="2.5" />
          <circle cx="50" cy="222" fill="#E9D19B" r="3" />
        </g>

        <text
          fill="#E9D19B"
          fontSize="12"
          fontWeight="700"
          textAnchor="middle"
          x="160"
          y="18"
        >
          فردمحوری واقعی
        </text>
        <text
          fill="#E9D19B"
          fontSize="12"
          fontWeight="700"
          textAnchor="middle"
          x="265"
          y="255"
        >
          کف قیمت قطعی
        </text>
        <text
          fill="#E9D19B"
          fontSize="12"
          fontWeight="700"
          textAnchor="middle"
          x="55"
          y="255"
        >
          تیم علمی متخصص
        </text>
      </svg>
    </div>
  );
};
