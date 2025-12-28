import { Station } from './Station';

export interface PeakHourPattern {
  startTime: string; // HH:MM format
  endTime: string;
  direction: 'towards_cst' | 'away_from_cst' | 'both';
  crowdMultiplier: number;
  description: string;
}

export interface CulturalTip {
  context: string;
  tip: string;
  category: 'etiquette' | 'terminology' | 'safety' | 'practical';
}

export interface TerminologyMap {
  [localTerm: string]: {
    meaning: string;
    usage: string;
    examples?: string[];
  };
}

export interface EtiquetteRule {
  situation: string;
  rule: string;
  importance: 'critical' | 'important' | 'helpful';
  consequences?: string;
}

export interface LocalContext {
  stationMappings: Map<string, Station>;
  peakHourPatterns: PeakHourPattern[];
  culturalTips: CulturalTip[];
  localTerminology: TerminologyMap;
  etiquetteRules: EtiquetteRule[];
}

export interface TravelContext {
  currentTime: Date;
  route?: any; // Will be defined when Route is imported
  userProfile?: any; // Will be defined when UserProfile is imported
  isFirstTime?: boolean;
}