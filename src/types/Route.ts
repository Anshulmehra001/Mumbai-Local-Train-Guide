import { Station, TrainType, CrowdLevel } from './Station';

export interface Route {
  id: string;
  source: Station;
  destination: Station;
  trainType: TrainType;
  estimatedTime: number; // in minutes
  distance: number; // in kilometers
  intermediateStations: Station[];
  crowdLevel: CrowdLevel;
  recommendations: string[];
}

export interface RouteOptions {
  preferFast?: boolean;
  avoidCrowds?: boolean;
  departureTime?: Date;
  userProfile?: UserProfile;
}

export interface UserProfile {
  isFirstTime?: boolean;
  preferredCompartment?: 'general' | 'ladies' | 'first_class';
  accessibilityNeeds?: string[];
}

export interface LocalTip {
  category: 'etiquette' | 'safety' | 'practical' | 'cultural';
  message: string;
  priority: 'high' | 'medium' | 'low';
}

export interface EtiquetteAdvice {
  situation: string;
  advice: string;
  importance: 'critical' | 'important' | 'helpful';
}

export interface RouteResult {
  route: Route;
  alternatives: Route[];
  localTips: LocalTip[];
  etiquetteAdvice: EtiquetteAdvice[];
  estimatedCost: number;
  peakHourWarnings?: string[];
}