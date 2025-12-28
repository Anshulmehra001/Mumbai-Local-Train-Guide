export enum RailwayLine {
  WESTERN = 'Western',
  CENTRAL = 'Central',
  HARBOR = 'Harbor',
  TRANS_HARBOR = 'Trans-Harbor'
}

export enum TrainType {
  FAST = 'Fast',
  SLOW = 'Slow',
  SUPER_FAST = 'Super Fast',
  LADIES_SPECIAL = 'Ladies Special'
}

export enum CrowdLevel {
  LIGHT = 'Light',
  MODERATE = 'Moderate',
  HEAVY = 'Heavy',
  EXTREMELY_CROWDED = 'Extremely Crowded'
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface StationFacility {
  type: string;
  available: boolean;
  description?: string;
}

export interface Station {
  id: string;
  name: string;
  code: string;
  aliases: string[];
  line: RailwayLine;
  zone: number;
  coordinates?: Coordinates;
  facilities: StationFacility[];
}