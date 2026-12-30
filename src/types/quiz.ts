import type { Language } from '../config/languages';

export type { Language };

export type ThemeMode = 'light' | 'dark';

export type TestCategory =
  | 'all'
  | 'europe'
  | 'world'
  | 'regions'
  | 'admin1'
  | 'science'
  | 'history'
  | 'culture'
  | 'tech'
  | 'general'
  | 'pop_culture'
  | 'sports'
  | 'other';

export type GameMode = 'click' | 'type_targeted' | 'type_blitz' | 'draw_flag' | 'trivia';

export type QuestionType = 'name' | 'capital' | 'flag' | 'coatOfArms';

export type EntityStatus =
  | 'idle'
  | 'target'
  | 'correct'
  | 'retry2'
  | 'retry3'
  | 'wrong'
  | 'reveal';

export type ResultStatus = 'correct' | 'retry2' | 'retry3' | 'wrong';

export interface EntityResult {
  entityId: string;
  status: ResultStatus;
  attempts: number;
  /** Score in range 0..1 (e.g. 1.0, 0.65, 0.35, 0, or flag similarity ratio) */
  score: number;
}

export interface QuizEntity {
  /** Unique entity identifier (e.g. ISO-2 code 'FR', 'US-CA', 'BE-1', or SVG data-id 'heart') */
  id: string;
  /** Feature id inside TopoJSON/GeoJSON */
  mapFeatureId?: string;
  /** Lowercase ISO-2 code for flag-icons (e.g. 'fr') */
  flagCode?: string;
  /** Optional external/local image URL override for flags or custom images */
  flagUrl?: string;
  /** [longitude, latitude] for clickable microstate circular marker */
  markerCoords?: [number, number];
  /** If true, entity is rendered only via marker (not present or too tiny in TopoJSON) */
  markerOnly?: boolean;
  /** If true, flag contains a detailed coat of arms / complex emblem; softer similarity curve applies */
  hasComplexEmblem?: boolean;
}

export type TopoDataset =
  | 'europe-50m'
  | 'world-50m'
  | 'world-110m'
  | 'us-states-10m'
  | 'custom';

export interface TopoJsonMapSource {
  type: 'topojson';
  dataset: TopoDataset;
  /** Optional static URL in public/maps/... fetched at runtime (zero bundle bloat) */
  url?: string;
  objectName: 'countries' | 'states' | 'regions';
  projection: {
    type: 'mercator' | 'azimuthalEqualArea' | 'naturalEarth1' | 'albersUsa';
    center?: [number, number];
    rotate?: [number, number, number];
    fitBounds?: [[number, number], [number, number]];
  };
}

export interface RawSvgMapSource {
  type: 'raw-svg';
  svgContent: string;
  viewBox: string;
}

export interface SvgUrlMapSource {
  type: 'svg-url';
  /** Static SVG URL in public/maps/svg/... where interactive zones use data-id="..." */
  url: string;
  viewBox?: string;
}

export type MapSource = TopoJsonMapSource | RawSvgMapSource | SvgUrlMapSource;

export type PreviewIconType =
  | 'europe'
  | 'eu'
  | 'world'
  | 'g20'
  | 'islands'
  | 'microstates'
  | 'asia'
  | 'africa'
  | 'americas'
  | 'oceania'
  | 'cis'
  | 'usa'
  | 'anatomy'
  | 'science'
  | 'astronomy'
  | 'earth'
  | 'history'
  | 'culture'
  | 'tech'
  | 'general'
  | 'pop_culture'
  | 'sports';

export interface TriviaLocalizedText {
  question: string;
  options: string[];
  explanation: string;
}

export interface TriviaQuestion {
  id: string;
  correctIndex: number;
  locales: Record<string, TriviaLocalizedText>;
}

export interface QuizMeta {
  id: string;
  category: Exclude<TestCategory, 'all'>;
  count: number;
  availableModes: GameMode[];
  availableQuestionTypes: QuestionType[];
  previewIcon: PreviewIconType;
  coverImage?: string;
  /** Present on Admin-1 country region quizzes (ISO-2 uppercase, e.g. 'BE', 'JP') */
  countryIso2?: string;
  /** True for multiple-choice trivia quizzes */
  isTrivia?: boolean;
  loadConfig: () => Promise<QuizConfig>;
}

export interface QuizConfig {
  id: string;
  category: Exclude<TestCategory, 'all'>;
  availableModes: GameMode[];
  availableQuestionTypes: QuestionType[];
  previewIcon?: PreviewIconType;
  mapSource?: MapSource;
  entities: QuizEntity[];
  /** Multiple-choice trivia questions (when mode includes 'trivia') */
  triviaQuestions?: TriviaQuestion[];
  /** Optional per-quiz localized entity names loaded from public/maps/*.meta.json */
  localEntities?: Record<string, Record<string, EntityLocalization>>;
}

export interface GameSettings {
  mode: GameMode;
  questionType: QuestionType;
  timerEnabled: boolean;
}

export interface EntityLocalization {
  name: string;
  capital?: string;
  synonyms?: string[];
  capitalSynonyms?: string[];
}

export interface FeedbackRanges {
  range0_25: string[];
  range26_50: string[];
  range51_80: string[];
  range81_99: string[];
  range100: string[];
}
