import React from 'react';
import {
  Activity,
  ArrowUpDown,
  Award,
  Briefcase,
  CheckCheck,
  Coins,
  Compass,
  Cpu,
  Eye,
  Film,
  Flag,
  Globe,
  History,
  Landmark,
  Layers,
  Lightbulb,
  Map,
  MapPin,
  Microscope,
  Mountain,
  Orbit,
  Palette,
  Palmtree,
  Signpost,
  Sparkles,
  Sun,
  Trophy,
  Volume2,
  Waves,
} from 'lucide-react';
import type { PreviewIconType } from '../../types/quiz';

interface QuizPreviewIconProps {
  icon?: PreviewIconType;
}

/**
 * Minimalist vector preview graphic for quiz cards in the main menu.
 */
export const QuizPreviewIcon: React.FC<QuizPreviewIconProps> = ({ icon }) => {
  if (icon === 'europe') {
    return (
      <div className="w-full h-full flex items-center justify-center relative overflow-hidden bg-[var(--map-water)]">
        <svg
          viewBox="0 0 200 120"
          className="w-36 h-24 text-accent/80"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            d="M36 86 L48 80 L54 70 L66 64 L74 54 L90 48 L108 44 L132 36 L158 30 L166 56 L152 72 L134 76 L124 88 L114 84 L106 76 L96 86 L92 98 L84 94 L82 80 L70 78 L58 90 L44 96 Z"
            opacity="0.22"
          />
          <path
            d="M36 86 L48 80 L54 70 L66 64 L74 54 L90 48 L108 44 L132 36 L158 30 L166 56 L152 72 L134 76 L124 88 L114 84 L106 76 L96 86 L92 98 L84 94 L82 80 L70 78 L58 90 L44 96 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M84 42 L92 22 L106 14 L118 22 L114 40 L102 42 L98 28 L92 42 Z"
            opacity="0.22"
          />
          <path
            d="M84 42 L92 22 L106 14 L118 22 L114 40 L102 42 L98 28 L92 42 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M52 58 L58 46 L64 52 L62 62 Z" opacity="0.22" />
          <path
            d="M52 58 L58 46 L64 52 L62 62 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="44" cy="24" rx="8" ry="4" opacity="0.22" />
          <ellipse
            cx="44"
            cy="24"
            rx="8"
            ry="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      </div>
    );
  }

  const renderIcon = () => {
    switch (icon) {
      case 'world':
        return <Globe className="w-9 h-9" strokeWidth={1.5} />;
      case 'g20':
        return <Landmark className="w-9 h-9" strokeWidth={1.5} />;
      case 'eu':
        return <Sparkles className="w-9 h-9" strokeWidth={1.5} />;
      case 'islands':
        return <Palmtree className="w-9 h-9" strokeWidth={1.5} />;
      case 'microstates':
        return <MapPin className="w-9 h-9" strokeWidth={1.5} />;
      case 'asia':
        return <Mountain className="w-9 h-9" strokeWidth={1.5} />;
      case 'africa':
        return <Sun className="w-9 h-9" strokeWidth={1.5} />;
      case 'americas':
        return <Compass className="w-9 h-9" strokeWidth={1.5} />;
      case 'oceania':
        return <Waves className="w-9 h-9" strokeWidth={1.5} />;
      case 'usa':
        return <Flag className="w-9 h-9" strokeWidth={1.5} />;
      case 'anatomy':
        return <Activity className="w-9 h-9" strokeWidth={1.5} />;
      case 'science':
        return <Microscope className="w-9 h-9" strokeWidth={1.5} />;
      case 'astronomy':
        return <Orbit className="w-9 h-9" strokeWidth={1.5} />;
      case 'earth':
        return <Layers className="w-9 h-9" strokeWidth={1.5} />;
      case 'history':
        return <History className="w-9 h-9" strokeWidth={1.5} />;
      case 'culture':
        return <Palette className="w-9 h-9" strokeWidth={1.5} />;
      case 'tech':
        return <Cpu className="w-9 h-9" strokeWidth={1.5} />;
      case 'general':
        return <Lightbulb className="w-9 h-9" strokeWidth={1.5} />;
      case 'pop_culture':
        return <Film className="w-9 h-9" strokeWidth={1.5} />;
      case 'sports':
        return <Trophy className="w-9 h-9" strokeWidth={1.5} />;
      case 'brands':
        return <Award className="w-9 h-9" strokeWidth={1.5} />;
      case 'myths':
        return <CheckCheck className="w-9 h-9" strokeWidth={1.5} />;
      case 'higher_lower':
        return <ArrowUpDown className="w-9 h-9" strokeWidth={1.5} />;
      case 'economics':
        return <Coins className="w-9 h-9" strokeWidth={1.5} />;
      case 'road_signs':
        return <Signpost className="w-9 h-9" strokeWidth={1.5} />;
      case 'audio':
        return <Volume2 className="w-9 h-9" strokeWidth={1.5} />;
      case 'visual_geo':
        return <Eye className="w-9 h-9" strokeWidth={1.5} />;
      case 'professions':
        return <Briefcase className="w-9 h-9" strokeWidth={1.5} />;
      case 'cis':
      default:
        return <Map className="w-9 h-9" strokeWidth={1.5} />;
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-accent-soft-bg text-accent">
      {renderIcon()}
    </div>
  );
};
