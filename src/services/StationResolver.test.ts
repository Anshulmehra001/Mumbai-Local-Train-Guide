import { MumbaiStationResolver } from './StationResolver';
import { Station, RailwayLine } from '../types/Station';
import * as fc from 'fast-check';

// Sample test data
const testStations: Station[] = [
  {
    id: 'csmt',
    name: 'Chhatrapati Shivaji Maharaj Terminus',
    code: 'CSMT',
    aliases: ['CST', 'VT', 'Victoria Terminus'],
    line: RailwayLine.CENTRAL,
    zone: 1,
    facilities: []
  },
  {
    id: 'bandra',
    name: 'Bandra',
    code: 'BDR',
    aliases: ['Bandra Terminus'],
    line: RailwayLine.WESTERN,
    zone: 2,
    facilities: []
  },
  {
    id: 'andheri',
    name: 'Andheri',
    code: 'ADH',
    aliases: ['ANR', 'Andheri East', 'Andheri West'],
    line: RailwayLine.WESTERN,
    zone: 2,
    facilities: []
  }
];

describe('MumbaiStationResolver', () => {
  let resolver: MumbaiStationResolver;

  beforeEach(() => {
    resolver = new MumbaiStationResolver(testStations);
  });

  describe('Unit Tests', () => {
    test('should find station by exact name', () => {
      const result = resolver.findStation('Bandra');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Bandra');
    });

    test('should find station by code', () => {
      const result = resolver.findStation('CSMT');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Chhatrapati Shivaji Maharaj Terminus');
    });

    test('should find station by alias', () => {
      const result = resolver.findStation('CST');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Chhatrapati Shivaji Maharaj Terminus');
    });

    test('should return empty array for empty query', () => {
      const result = resolver.findStation('');
      expect(result).toHaveLength(0);
    });

    test('should normalize station name correctly', () => {
      const result = resolver.normalizeStationName('cst');
      expect(result).toBe('Chhatrapati Shivaji Maharaj Terminus');
    });

    test('should return original input for unknown station', () => {
      const result = resolver.normalizeStationName('Unknown Station');
      expect(result).toBe('Unknown Station');
    });

    test('should get stations by line', () => {
      const westernStations = resolver.getStationsByLine(RailwayLine.WESTERN);
      expect(westernStations).toHaveLength(2);
      expect(westernStations.every(s => s.line === RailwayLine.WESTERN)).toBe(true);
    });
  });

  describe('Property-Based Tests', () => {
    test('**Feature: mumbai-local-guide, Property 3: Station name resolution accuracy**', () => {
      fc.assert(fc.property(
        fc.constantFrom(...testStations.flatMap(s => [s.name, s.code, ...s.aliases])),
        (validInput) => {
          const result = resolver.findStation(validInput);
          expect(result.length).toBeGreaterThan(0);
          
          // The resolved station should be one of our test stations
          const resolvedStation = result[0];
          expect(testStations.some(s => s.id === resolvedStation.id)).toBe(true);
        }
      ), { numRuns: 100 });
    });

    test('**Feature: mumbai-local-guide, Property 4: Invalid input handling**', () => {
      fc.assert(fc.property(
        fc.string().filter(s => s.trim().length > 0 && !testStations.some(station => 
          [station.name, station.code, ...station.aliases].some(name => 
            name.toLowerCase().includes(s.toLowerCase().trim())
          )
        )),
        (invalidInput) => {
          // Should not throw an error
          expect(() => resolver.findStation(invalidInput)).not.toThrow();
          
          // Should return suggestions or empty array
          const suggestions = resolver.suggestSimilarStations(invalidInput);
          expect(Array.isArray(suggestions)).toBe(true);
        }
      ), { numRuns: 50 });
    });

    test('**Feature: mumbai-local-guide, Property 13: Input sanitization safety**', () => {
      fc.assert(fc.property(
        fc.string(),
        (input) => {
          // Should handle any string input safely without crashing
          expect(() => resolver.findStation(input)).not.toThrow();
          expect(() => resolver.normalizeStationName(input)).not.toThrow();
          expect(() => resolver.suggestSimilarStations(input)).not.toThrow();
        }
      ), { numRuns: 100 });
    });

    test('Station search consistency', () => {
      fc.assert(fc.property(
        fc.constantFrom(...testStations),
        (station) => {
          // Searching by name should always return the station
          const byName = resolver.findStation(station.name);
          expect(byName.some(s => s.id === station.id)).toBe(true);
          
          // Searching by code should always return the station
          const byCode = resolver.findStation(station.code);
          expect(byCode.some(s => s.id === station.id)).toBe(true);
          
          // Normalization should be consistent
          const normalized = resolver.normalizeStationName(station.name);
          expect(normalized).toBe(station.name);
        }
      ), { numRuns: 100 });
    });
  });
});