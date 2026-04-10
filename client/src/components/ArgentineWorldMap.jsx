import { motion } from 'framer-motion';
import { useState } from 'react';

// Country name mapping to ISO codes for the SVG map
const countryNameToCode = {
  'England': 'GB', 'Spain': 'ES', 'Italy': 'IT', 'Germany': 'DE', 'France': 'FR',
  'Portugal': 'PT', 'Netherlands': 'NL', 'Belgium': 'BE', 'Turkey': 'TR',
  'Greece': 'GR', 'Scotland': 'GB', 'USA': 'US', 'Mexico': 'MX', 'Brazil': 'BR',
  'Colombia': 'CO', 'Chile': 'CL', 'Uruguay': 'UY', 'Paraguay': 'PY',
  'Ecuador': 'EC', 'Peru': 'PE', 'Saudi-Arabia': 'SA', 'UAE': 'AE', 'Qatar': 'QA',
  'Japan': 'JP', 'China': 'CN', 'Australia': 'AU', 'Russia': 'RU', 'Ukraine': 'UA',
  'Poland': 'PL', 'Austria': 'AT', 'Switzerland': 'CH', 'Denmark': 'DK',
  'Sweden': 'SE', 'Norway': 'NO',
};

// Simplified world regions with approximate positions
const regions = [
  { name: 'Europa', x: 500, y: 120, countries: ['England', 'Spain', 'Italy', 'Germany', 'France', 'Portugal', 'Netherlands', 'Belgium', 'Turkey', 'Greece', 'Scotland', 'Poland', 'Austria', 'Switzerland', 'Denmark', 'Sweden', 'Norway', 'Ukraine', 'Russia'] },
  { name: 'América do Sul', x: 300, y: 320, countries: ['Brazil', 'Colombia', 'Chile', 'Uruguay', 'Paraguay', 'Ecuador', 'Peru'] },
  { name: 'América do Norte', x: 200, y: 160, countries: ['USA', 'Mexico'] },
  { name: 'Oriente Médio', x: 580, y: 210, countries: ['Saudi-Arabia', 'UAE', 'Qatar', 'Turkey'] },
  { name: 'Ásia', x: 700, y: 180, countries: ['Japan', 'China'] },
  { name: 'Oceania', x: 780, y: 340, countries: ['Australia'] },
];

export default function ArgentineWorldMap({ countries }) {
  const [tooltip, setTooltip] = useState(null);

  const countryGoalsMap = {};
  for (const c of (countries || [])) {
    countryGoalsMap[c.country] = c;
  }

  const activeRegions = regions.map((region) => {
    const activeCountries = region.countries.filter((c) => countryGoalsMap[c]);
    return { ...region, activeCountries, isActive: activeCountries.length > 0 };
  });

  return (
    <div className="bg-bg-card rounded-xl border border-white/[0.06] p-4 md:p-6">
      <h3 className="text-lg font-bold text-text-primary mb-4">
        🌍 Onde argentinos marcaram hoje
      </h3>

      {/* Simplified visual map */}
      <div className="relative w-full" style={{ paddingBottom: '50%' }}>
        <svg
          viewBox="0 0 900 450"
          className="absolute inset-0 w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background */}
          <rect width="900" height="450" fill="transparent" />

          {/* Simplified continent outlines */}
          {/* North America */}
          <path d="M80,80 Q120,60 200,70 Q250,90 260,140 Q240,180 200,200 Q160,190 120,170 Q90,150 80,120Z" fill="#1A2634" stroke="#2A3A4E" strokeWidth="1" />
          {/* South America */}
          <path d="M220,220 Q280,210 300,240 Q320,280 310,340 Q290,380 260,400 Q240,380 230,340 Q220,300 220,260Z" fill="#1A2634" stroke="#2A3A4E" strokeWidth="1" />
          {/* Europe */}
          <path d="M420,60 Q480,50 540,60 Q560,80 560,120 Q550,150 520,160 Q480,170 440,160 Q420,140 410,110 Q410,80 420,60Z" fill="#1A2634" stroke="#2A3A4E" strokeWidth="1" />
          {/* Africa */}
          <path d="M440,180 Q480,170 520,180 Q540,220 540,280 Q520,340 490,360 Q460,340 440,300 Q430,260 430,220Z" fill="#1A2634" stroke="#2A3A4E" strokeWidth="1" />
          {/* Asia */}
          <path d="M560,60 Q640,40 740,60 Q780,100 780,160 Q760,200 700,210 Q640,200 600,180 Q570,150 560,110Z" fill="#1A2634" stroke="#2A3A4E" strokeWidth="1" />
          {/* Middle East */}
          <path d="M540,160 Q580,150 610,170 Q620,200 610,230 Q580,240 550,220 Q540,200 540,180Z" fill="#1A2634" stroke="#2A3A4E" strokeWidth="1" />
          {/* Australia */}
          <path d="M720,280 Q770,270 810,290 Q820,320 800,350 Q770,360 740,340 Q720,320 720,300Z" fill="#1A2634" stroke="#2A3A4E" strokeWidth="1" />

          {/* Active region dots */}
          {activeRegions.map((region) => (
            <g key={region.name}>
              {region.isActive && (
                <>
                  {/* Pulse animation circle */}
                  <circle cx={region.x} cy={region.y} r="20" fill="#75AADB" opacity="0.15">
                    <animate attributeName="r" values="15;25;15" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.15;0.05;0.15" dur="2s" repeatCount="indefinite" />
                  </circle>
                  <circle
                    cx={region.x}
                    cy={region.y}
                    r="8"
                    fill="#75AADB"
                    stroke="#E8EAED"
                    strokeWidth="1.5"
                    className="cursor-pointer"
                    onMouseEnter={() => setTooltip({ ...region, x: region.x, y: region.y })}
                    onMouseLeave={() => setTooltip(null)}
                  />
                  {/* Goal count */}
                  <text
                    x={region.x}
                    y={region.y - 15}
                    textAnchor="middle"
                    fill="#FFD700"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    {region.activeCountries.reduce((sum, c) => sum + (countryGoalsMap[c]?.goals || 0), 0)}
                  </text>
                </>
              )}
              {!region.isActive && (
                <circle cx={region.x} cy={region.y} r="4" fill="#2A3A4E" />
              )}
              {/* Region label */}
              <text
                x={region.x}
                y={region.y + 22}
                textAnchor="middle"
                fill={region.isActive ? '#E8EAED' : '#4A5568'}
                fontSize="10"
              >
                {region.name}
              </text>
            </g>
          ))}
        </svg>

        {/* Tooltip */}
        {tooltip && tooltip.isActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute bg-bg-card border border-accent-argentina/30 rounded-lg p-3 shadow-xl z-10 pointer-events-none"
            style={{
              left: `${(tooltip.x / 900) * 100}%`,
              top: `${(tooltip.y / 450) * 100 - 15}%`,
              transform: 'translate(-50%, -100%)',
            }}
          >
            {tooltip.activeCountries.map((country) => {
              const data = countryGoalsMap[country];
              if (!data) return null;
              return (
                <div key={country} className="text-xs mb-1 last:mb-0">
                  <span className="font-semibold text-accent-argentina">{country}</span>
                  <span className="text-text-secondary">: {data.goals} gol{data.goals > 1 ? 's' : ''}</span>
                  {data.players && (
                    <span className="text-text-secondary"> — {data.players.join(', ')}</span>
                  )}
                </div>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* Legend */}
      {countries && countries.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {countries.map((c) => (
            <span
              key={c.country}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-accent-argentina/10 text-accent-argentina text-xs font-medium"
            >
              {c.country}: {c.goals} ⚽
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
