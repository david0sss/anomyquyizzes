import React from 'react';

interface QuizVisualGraphicProps {
  visualKey: string;
}

/**
 * Pure local vector SVG renderer for Brand/Logo, Road Sign, and Visual Geography quizzes.
 * Zero external image URLs — 100% CSP-safe and crisp in both light and dark themes.
 */
export const QuizVisualGraphic: React.FC<QuizVisualGraphicProps> = ({ visualKey }) => {
  const renderGraphic = () => {
    switch (visualKey) {
      // ==================== BRANDS / LOGOS ====================
      case 'brand_swoosh':
        return (
          <svg viewBox="0 0 160 100" className="w-44 h-28 text-text-primary" fill="currentColor">
            <path d="M26 56 C16 64 20 76 36 74 C60 70 108 46 138 30 C106 42 54 60 38 60 C30 60 28 56 34 46 C28 50 26 54 26 56 Z" />
          </svg>
        );
      case 'brand_apple':
        return (
          <svg viewBox="0 0 120 120" className="w-28 h-28 text-text-primary" fill="currentColor">
            <path d="M62 28 C64 18 72 12 80 12 C80 22 72 29 62 28 Z" />
            <path d="M88 64 C88 53 96 47 97 46 C91 38 82 37 78 37 C70 36 63 42 59 42 C55 42 49 37 42 37 C33 37 25 43 21 51 C12 67 19 91 27 103 C31 109 36 115 43 115 C49 115 52 111 60 111 C67 111 70 115 76 115 C83 115 88 109 92 103 C97 96 99 89 99 88 C99 88 88 84 88 64 Z" />
          </svg>
        );
      case 'brand_three_star':
        return (
          <svg viewBox="0 0 120 120" className="w-28 h-28 text-text-primary" fill="none" stroke="currentColor" strokeWidth="5">
            <circle cx="60" cy="60" r="46" />
            <path d="M60 14 L60 60 M60 60 L20 83 M60 60 L100 83" strokeLinecap="round" />
          </svg>
        );
      case 'brand_four_rings':
        return (
          <svg viewBox="0 0 180 80" className="w-48 h-24 text-text-primary" fill="none" stroke="currentColor" strokeWidth="5">
            <circle cx="42" cy="40" r="22" />
            <circle cx="74" cy="40" r="22" />
            <circle cx="106" cy="40" r="22" />
            <circle cx="138" cy="40" r="22" />
          </svg>
        );
      case 'brand_arches':
        return (
          <svg viewBox="0 0 140 110" className="w-36 h-28" fill="none" stroke="#F59E0B" strokeWidth="12" strokeLinecap="round">
            <path d="M24 92 C24 30 68 30 68 92" />
            <path d="M72 92 C72 30 116 30 116 92" />
          </svg>
        );
      case 'brand_sound_waves':
        return (
          <svg viewBox="0 0 120 120" className="w-28 h-28">
            <circle cx="60" cy="60" r="48" fill="#1DB954" />
            <path d="M34 48 Q60 39 88 50" fill="none" stroke="#111" strokeWidth="7" strokeLinecap="round" />
            <path d="M38 64 Q60 56 83 66" fill="none" stroke="#111" strokeWidth="6" strokeLinecap="round" />
            <path d="M43 79 Q60 73 78 81" fill="none" stroke="#111" strokeWidth="5" strokeLinecap="round" />
          </svg>
        );
      case 'brand_three_stripes':
        return (
          <svg viewBox="0 0 140 100" className="w-36 h-24 text-text-primary" fill="currentColor">
            <polygon points="36,84 52,84 44,58 28,58" />
            <polygon points="62,84 78,84 64,38 48,38" />
            <polygon points="88,84 104,84 84,18 68,18" />
          </svg>
        );
      case 'brand_bullseye':
        return (
          <svg viewBox="0 0 120 120" className="w-28 h-28">
            <circle cx="60" cy="60" r="46" fill="none" stroke="#DC2626" strokeWidth="14" />
            <circle cx="60" cy="60" r="16" fill="#DC2626" />
          </svg>
        );
      case 'brand_overlapping':
        return (
          <svg viewBox="0 0 160 100" className="w-40 h-24">
            <circle cx="62" cy="50" r="34" fill="#EB001B" fillOpacity="0.9" />
            <circle cx="98" cy="50" r="34" fill="#F79E1B" fillOpacity="0.88" />
          </svg>
        );
      case 'brand_play_triangle':
        return (
          <svg viewBox="0 0 160 110" className="w-40 h-28">
            <rect x="14" y="15" width="132" height="80" rx="20" fill="#EF4444" />
            <polygon points="68,36 68,74 102,55" fill="#FFFFFF" />
          </svg>
        );

      // ==================== ROAD SIGNS ====================
      case 'sign_stop':
        return (
          <svg viewBox="0 0 120 120" className="w-28 h-28">
            <polygon
              points="40,10 80,10 110,40 110,80 80,110 40,110 10,80 10,40"
              fill="#DC2626"
              stroke="#FFFFFF"
              strokeWidth="4"
            />
            <text x="60" y="69" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="800" fontFamily="sans-serif">
              STOP
            </text>
          </svg>
        );
      case 'sign_yield':
        return (
          <svg viewBox="0 0 120 110" className="w-28 h-28">
            <polygon
              points="12,16 108,16 60,100"
              fill="#FFFFFF"
              stroke="#DC2626"
              strokeWidth="12"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 'sign_no_entry':
        return (
          <svg viewBox="0 0 120 120" className="w-28 h-28">
            <circle cx="60" cy="60" r="48" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="24" y="51" width="72" height="18" rx="3" fill="#FFFFFF" />
          </svg>
        );
      case 'sign_speed_50':
        return (
          <svg viewBox="0 0 120 120" className="w-28 h-28">
            <circle cx="60" cy="60" r="46" fill="#FFFFFF" stroke="#DC2626" strokeWidth="11" />
            <text x="60" y="72" textAnchor="middle" fill="#111827" fontSize="38" fontWeight="800" fontFamily="sans-serif">
              50
            </text>
          </svg>
        );
      case 'sign_roundabout':
        return (
          <svg viewBox="0 0 120 120" className="w-28 h-28">
            <circle cx="60" cy="60" r="48" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M60 28 A32 32 0 1 1 29 66" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
            <polygon points="60,18 72,34 54,36" fill="#FFFFFF" />
          </svg>
        );
      case 'sign_priority':
        return (
          <svg viewBox="0 0 120 120" className="w-28 h-28">
            <polygon points="60,8 112,60 60,112 8,60" fill="#FFFFFF" stroke="#111827" strokeWidth="4" />
            <polygon points="60,24 96,60 60,96 24,60" fill="#FACC15" stroke="#111827" strokeWidth="3" />
          </svg>
        );
      case 'sign_slippery':
        return (
          <svg viewBox="0 0 120 110" className="w-28 h-28">
            <polygon points="60,10 110,98 10,98" fill="#FFFFFF" stroke="#DC2626" strokeWidth="10" strokeLinejoin="round" />
            <rect x="44" y="46" width="32" height="16" rx="4" fill="#111827" />
            <path d="M48 68 C40 78 56 82 46 90 M72 68 C64 78 80 82 70 90" fill="none" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
          </svg>
        );
      case 'sign_pedestrian':
        return (
          <svg viewBox="0 0 120 120" className="w-28 h-28">
            <rect x="14" y="14" width="92" height="92" rx="10" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" />
            <polygon points="60,26 98,94 22,94" fill="#FFFFFF" />
            <circle cx="60" cy="48" r="6" fill="#111827" />
            <path d="M60 55 L60 74 M60 60 L48 68 M60 60 L72 68 M60 74 L51 89 M60 74 L69 89" stroke="#111827" strokeWidth="4.5" strokeLinecap="round" />
          </svg>
        );
      case 'sign_no_left':
        return (
          <svg viewBox="0 0 120 120" className="w-28 h-28">
            <circle cx="60" cy="60" r="46" fill="#FFFFFF" stroke="#DC2626" strokeWidth="10" />
            <path d="M72 84 L72 48 L44 48" fill="none" stroke="#111827" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <polygon points="34,48 50,36 50,60" fill="#111827" />
            <line x1="28" y1="28" x2="92" y2="92" stroke="#DC2626" strokeWidth="9" />
          </svg>
        );
      case 'sign_railroad':
        return (
          <svg viewBox="0 0 120 120" className="w-28 h-28">
            <circle cx="60" cy="60" r="48" fill="#FACC15" stroke="#111827" strokeWidth="4" />
            <line x1="26" y1="26" x2="94" y2="94" stroke="#111827" strokeWidth="8" />
            <line x1="94" y1="26" x2="26" y2="94" stroke="#111827" strokeWidth="8" />
            <text x="32" y="68" textAnchor="middle" fill="#111827" fontSize="24" fontWeight="900">R</text>
            <text x="88" y="68" textAnchor="middle" fill="#111827" fontSize="24" fontWeight="900">R</text>
          </svg>
        );

      // ==================== VISUAL WHERE IS IT? ====================
      case 'geo_italy':
        return (
          <svg viewBox="0 0 140 140" className="w-32 h-32 text-accent" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.5">
            <path d="M36 20 L66 16 L74 28 L60 40 L76 58 L96 76 L112 88 L104 96 L92 86 L96 104 L84 114 L78 102 L70 84 L54 64 L44 46 L28 34 Z" strokeLinejoin="round" />
            <ellipse cx="64" cy="118" rx="12" ry="6" />
            <ellipse cx="32" cy="82" rx="6" ry="12" />
          </svg>
        );
      case 'geo_japan':
        return (
          <svg viewBox="0 0 140 140" className="w-32 h-32 text-accent" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
            <path d="M96 14 L116 24 L106 42 L90 36 Z" />
            <path d="M88 46 L98 54 L94 78 L72 94 L46 98 L40 86 L62 76 L78 58 Z" />
            <path d="M46 100 L64 98 L58 110 L44 108 Z" />
            <path d="M24 98 L38 96 L36 122 L22 118 Z" />
          </svg>
        );
      case 'geo_uk':
        return (
          <svg viewBox="0 0 140 140" className="w-32 h-32 text-accent" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
            <path d="M68 14 L88 22 L82 44 L94 64 L104 88 L98 112 L50 118 L58 102 L52 84 L64 68 L56 44 Z" />
            <path d="M24 58 L46 56 L44 86 L22 84 Z" />
          </svg>
        );
      case 'geo_greece':
        return (
          <svg viewBox="0 0 140 140" className="w-32 h-32 text-accent" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
            <path d="M28 24 L86 20 L82 36 L60 44 L72 64 L54 70 L38 56 Z" />
            <path d="M36 74 L64 74 L58 102 L38 96 Z" />
            <ellipse cx="76" cy="118" rx="28" ry="6" />
          </svg>
        );
      case 'geo_iceland':
        return (
          <svg viewBox="0 0 160 110" className="w-40 h-28 text-accent" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
            <path d="M22 36 L44 18 L66 28 L86 20 L114 24 L138 42 L134 68 L104 86 L62 88 L30 78 L18 58 Z" />
          </svg>
        );
      case 'geo_eiffel':
        return (
          <svg viewBox="0 0 120 140" className="w-28 h-32 text-accent" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
            <path d="M60 10 L65 56 L78 96 L98 130 L76 130 C74 114 46 114 44 130 L22 130 L42 96 L55 56 Z" />
            <line x1="45" y1="90" x2="75" y2="90" />
            <line x1="52" y1="62" x2="68" y2="62" />
          </svg>
        );
      case 'geo_sydney':
        return (
          <svg viewBox="0 0 160 100" className="w-44 h-28 text-accent" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
            <path d="M18 78 C24 38 48 20 62 20 L54 78 Z" />
            <path d="M56 78 C66 30 92 14 108 14 L96 78 Z" />
            <path d="M102 78 C114 44 132 34 144 36 L132 78 Z" />
            <line x1="12" y1="78" x2="148" y2="78" />
          </svg>
        );
      case 'geo_pyramids':
        return (
          <svg viewBox="0 0 160 100" className="w-44 h-28 text-accent" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
            <polygon points="16,84 58,24 100,84" />
            <polygon points="74,84 106,36 138,84" />
            <polygon points="118,84 134,58 150,84" />
          </svg>
        );
      case 'geo_colosseum':
        return (
          <svg viewBox="0 0 160 100" className="w-44 h-28 text-accent" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
            <path d="M22 82 L22 34 L74 34 L94 50 L138 50 L138 82 Z" />
            <line x1="22" y1="58" x2="138" y2="58" />
            <path d="M36 82 L36 68 A6 6 0 0 1 48 68 L48 82 M60 82 L60 68 A6 6 0 0 1 72 68 L72 82 M84 82 L84 68 A6 6 0 0 1 96 68 L96 82 M108 82 L108 68 A6 6 0 0 1 120 68 L120 82" fill="none" />
          </svg>
        );
      case 'geo_golden_gate':
        return (
          <svg viewBox="0 0 160 100" className="w-44 h-28 text-accent" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <line x1="12" y1="70" x2="148" y2="70" />
            <line x1="46" y1="20" x2="46" y2="86" strokeWidth="5" />
            <line x1="114" y1="20" x2="114" y2="86" strokeWidth="5" />
            <path d="M12 68 Q28 66 46 22 Q80 68 114 22 Q132 66 148 68" />
          </svg>
        );
      default:
        return null;
    }
  };

  const graphic = renderGraphic();
  if (!graphic) return null;

  return (
    <div className="w-full py-5 px-4 rounded-xl bg-surface-muted/60 border border-border flex items-center justify-center">
      {graphic}
    </div>
  );
};
