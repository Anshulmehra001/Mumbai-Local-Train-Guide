import { Station, RailwayLine } from '../types/Station';
import stationsData from '../data/stations.json';

export interface StationResolver {
  initialize(): Promise<void>;
  findStation(query: string): Station[];
  normalizeStationName(input: string): string;
  getStationsByLine(line: RailwayLine): Station[];
  suggestSimilarStations(input: string): Station[];
}

export class MumbaiStationResolver implements StationResolver {
  private stations: Station[] = [];
  private stationMap: Map<string, Station> = new Map();

  constructor(testStations?: Station[]) {
    if (testStations) {
      this.stations = testStations;
      this.buildStationMap();
    }
  }

  async initialize(): Promise<void> {
    if (this.stations.length > 0) {
      // Already initialized with test data
      return;
    }
    
    try {
      // Load stations from imported JSON data
      this.stations = stationsData.stations || [];
      this.buildStationMap();
    } catch (error) {
      console.error('Error loading station data:', error);
      // Fallback to empty array - the app should still work
      this.stations = [];
      this.stationMap.clear();
    }
  }

  private buildStationMap(): void {
    this.stationMap.clear();
    this.stations.forEach(station => {
      // Add by ID (lowercase)
      this.stationMap.set(station.id.toLowerCase(), station);
      
      // Add by name (lowercase)
      this.stationMap.set(station.name.toLowerCase(), station);
      
      // Add by code (lowercase)
      this.stationMap.set(station.code.toLowerCase(), station);
      
      // Add by aliases (lowercase)
      station.aliases.forEach(alias => {
        this.stationMap.set(alias.toLowerCase(), station);
      });
    });
  }

  findStation(query: string): Station[] {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const normalizedQuery = query.toLowerCase().trim();
    
    // Exact match first
    const exactMatch = this.stationMap.get(normalizedQuery);
    if (exactMatch) {
      return [exactMatch];
    }

    // Fuzzy matching - find stations that contain the query
    const fuzzyMatches: Array<{ station: Station; score: number }> = [];
    
    this.stations.forEach(station => {
      const score = this.calculateFuzzyScore(normalizedQuery, station);
      if (score > 0) {
        fuzzyMatches.push({ station, score });
      }
    });

    // Sort by score (highest first) and return stations
    return fuzzyMatches
      .sort((a, b) => b.score - a.score)
      .slice(0, 5) // Limit to top 5 matches
      .map(match => match.station);
  }

  private calculateFuzzyScore(query: string, station: Station): number {
    let maxScore = 0;
    
    // Check name
    maxScore = Math.max(maxScore, this.getStringMatchScore(query, station.name.toLowerCase()));
    
    // Check code
    maxScore = Math.max(maxScore, this.getStringMatchScore(query, station.code.toLowerCase()));
    
    // Check aliases
    station.aliases.forEach(alias => {
      maxScore = Math.max(maxScore, this.getStringMatchScore(query, alias.toLowerCase()));
    });
    
    return maxScore;
  }

  private getStringMatchScore(query: string, target: string): number {
    if (target.includes(query)) {
      // Higher score for exact substring matches
      if (target === query) return 100;
      if (target.startsWith(query)) return 80;
      return 60;
    }
    
    // Check for partial character matches
    let matches = 0;
    let queryIndex = 0;
    
    for (let i = 0; i < target.length && queryIndex < query.length; i++) {
      if (target[i] === query[queryIndex]) {
        matches++;
        queryIndex++;
      }
    }
    
    if (matches === query.length) {
      return 40; // All characters found in order
    }
    
    if (matches > query.length * 0.6) {
      return 20; // Most characters found
    }
    
    return 0;
  }

  normalizeStationName(input: string): string {
    if (!input || input.trim().length === 0) {
      return input;
    }

    const station = this.stationMap.get(input.toLowerCase().trim());
    return station ? station.name : input.trim();
  }

  getStationsByLine(line: RailwayLine): Station[] {
    return this.stations.filter(station => station.line === line);
  }

  suggestSimilarStations(input: string): Station[] {
    if (!input || input.trim().length < 2) {
      return [];
    }

    const matches = this.findStation(input);
    
    // If we found exact matches, return them
    if (matches.length > 0) {
      return matches;
    }

    // Otherwise, try to find stations with similar starting letters
    const normalizedInput = input.toLowerCase().trim();
    const similarStations: Array<{ station: Station; score: number }> = [];

    this.stations.forEach(station => {
      // Check if station name starts with same letters
      if (station.name.toLowerCase().startsWith(normalizedInput.substring(0, 2))) {
        similarStations.push({ station, score: 50 });
      }
      
      // Check aliases
      station.aliases.forEach(alias => {
        if (alias.toLowerCase().startsWith(normalizedInput.substring(0, 2))) {
          similarStations.push({ station, score: 40 });
        }
      });
      
      // Check code similarity
      if (station.code.toLowerCase().startsWith(normalizedInput.substring(0, 2))) {
        similarStations.push({ station, score: 60 });
      }
    });

    // Remove duplicates and sort by score
    const uniqueStations = new Map<string, { station: Station; score: number }>();
    similarStations.forEach(item => {
      const existing = uniqueStations.get(item.station.id);
      if (!existing || existing.score < item.score) {
        uniqueStations.set(item.station.id, item);
      }
    });

    return Array.from(uniqueStations.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(item => item.station);
  }
}

// Export a default instance
export const StationResolver = MumbaiStationResolver;