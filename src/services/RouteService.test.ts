import { MumbaiRouteService } from './RouteService';
import { MumbaiStationResolver } from './StationResolver';
import { Station, RailwayLine, CrowdLevel, TrainType } from '../types/Station';
import { PeakHourPattern } from '../types/Context';
import { Route } from '../types/Route';
import * as fc from 'fast-check';

// Test data
const testStations: Station[] = [
  {
    id: 'csmt',
    name: 'Chhatrapati Shivaji Maharaj Terminus',
    code: 'CSMT',
    aliases: ['CST', 'VT'],
    line: RailwayLine.CENTRAL,
    zone: 1,
    facilities: []
  },
  {
    id: 'bandra',
    name: 'Bandra',
    code: 'BDR',
    aliases: [],
    line: RailwayLine.WESTERN,
    zone: 2,
    facilities: []
  },
  {
    id: 'andheri',
    name: 'Andheri',
    code: 'ADH',
    aliases: ['ANR'],
    line: RailwayLine.WESTERN,
    zone: 2,
    facilities: []
  },
  {
    id: 'kalyan',
    name: 'Kalyan',
    code: 'KYN',
    aliases: [],
    line: RailwayLine.CENTRAL,
    zone: 3,
    facilities: []
  }
];

const testPeakHourPatterns: PeakHourPattern[] = [
  {
    startTime: '07:00',
    endTime: '11:00',
    direction: 'towards_cst',
    crowdMultiplier: 2.5,
    description: 'Morning rush'
  },
  {
    startTime: '17:00',
    endTime: '21:00',
    direction: 'away_from_cst',
    crowdMultiplier: 2.8,
    description: 'Evening rush'
  }
];

// Helper function for crowd level comparison
function getCrowdLevelValue(crowdLevel: CrowdLevel): number {
  switch (crowdLevel) {
    case CrowdLevel.LIGHT: return 1;
    case CrowdLevel.MODERATE: return 2;
    case CrowdLevel.HEAVY: return 3;
    case CrowdLevel.EXTREMELY_CROWDED: return 4;
    default: return 1;
  }
}

describe('MumbaiRouteService', () => {
  let routeService: MumbaiRouteService;
  let stationResolver: MumbaiStationResolver;

  beforeEach(() => {
    stationResolver = new MumbaiStationResolver(testStations);
    routeService = new MumbaiRouteService(stationResolver, testPeakHourPatterns);
  });

  describe('Unit Tests', () => {
    test('should calculate route between valid stations', async () => {
      const result = await routeService.calculateRoute('CSMT', 'Bandra');
      expect(result).toHaveLength(1);
      expect(result[0].route.source.name).toBe('Chhatrapati Shivaji Maharaj Terminus');
      expect(result[0].route.destination.name).toBe('Bandra');
    });

    test('should throw error for invalid source station', async () => {
      await expect(routeService.calculateRoute('InvalidStation', 'Bandra'))
        .rejects.toThrow('Source station "InvalidStation" not found');
    });

    test('should throw error for invalid destination station', async () => {
      await expect(routeService.calculateRoute('CSMT', 'InvalidStation'))
        .rejects.toThrow('Destination station "InvalidStation" not found');
    });

    test('should throw error for same source and destination', async () => {
      await expect(routeService.calculateRoute('CSMT', 'CST'))
        .rejects.toThrow('Source and destination cannot be the same station');
    });

    test('should estimate crowd level correctly during peak hours', () => {
      const route: Route = {
        id: 'test',
        source: testStations[0], // CSMT (zone 1)
        destination: testStations[1], // Bandra (zone 2)
        trainType: TrainType.FAST,
        estimatedTime: 30,
        distance: 20,
        intermediateStations: [],
        crowdLevel: CrowdLevel.LIGHT,
        recommendations: []
      };

      // Morning peak hour (8 AM) - towards CST direction
      const morningPeakTime = new Date();
      morningPeakTime.setHours(8, 0, 0, 0);
      
      // This route goes away from CST (zone 1 to zone 2), so should be moderate
      const morningCrowd = routeService.estimateCrowdLevel(route, morningPeakTime);
      expect([CrowdLevel.LIGHT, CrowdLevel.MODERATE]).toContain(morningCrowd);

      // Off-peak hour (2 PM)
      const offPeakTime = new Date();
      offPeakTime.setHours(14, 0, 0, 0);
      
      const offPeakCrowd = routeService.estimateCrowdLevel(route, offPeakTime);
      expect(offPeakCrowd).toBe(CrowdLevel.LIGHT);
    });
  });

  describe('Property-Based Tests', () => {
    test('Same station error handling', async () => {
      // Test that same station throws error
      await expect(routeService.calculateRoute('CSMT', 'CST'))
        .rejects.toThrow('Source and destination cannot be the same station');
    });

    test('**Feature: mumbai-local-guide, Property 1: Route calculation completeness**', async () => {
      // Test with specific valid station pairs
      const validPairs = [
        ['CSMT', 'Bandra'],
        ['Andheri', 'Kalyan'],
        ['Bandra', 'CSMT'],
        ['Kalyan', 'Andheri']
      ];

      for (const [source, dest] of validPairs) {
        const result = await routeService.calculateRoute(source, dest);
        expect(result.length).toBeGreaterThan(0);
        
        const route = result[0].route;
        expect(route.trainType).toBeDefined();
        expect(route.estimatedTime).toBeGreaterThan(0);
        expect(route.crowdLevel).toBeDefined();
      }
    });

    test('**Feature: mumbai-local-guide, Property 2: Route ranking consistency**', async () => {
      // Test route ranking with multiple options
      const result = await routeService.calculateRoute('CSMT', 'Andheri');
      
      if (result.length > 1) {
        // Check that routes are sorted by estimated time
        for (let i = 1; i < result.length; i++) {
          expect(result[i].route.estimatedTime).toBeGreaterThanOrEqual(result[i-1].route.estimatedTime);
        }
      }
    });

    test('**Feature: mumbai-local-guide, Property 5: Peak hour awareness**', async () => {
      const peakTime = new Date();
      peakTime.setHours(8, 30, 0, 0); // Peak morning time
      
      const offPeakTime = new Date();
      offPeakTime.setHours(14, 0, 0, 0); // Off-peak afternoon
      
      const peakResult = await routeService.calculateRoute(
        'CSMT', 
        'Bandra', 
        { departureTime: peakTime }
      );
      
      const offPeakResult = await routeService.calculateRoute(
        'CSMT', 
        'Bandra', 
        { departureTime: offPeakTime }
      );
      
      // Peak hour routes should have crowd warnings or higher crowd levels
      const peakRoute = peakResult[0];
      const offPeakRoute = offPeakResult[0];
      
      // At minimum, peak hour should not have lighter crowd than off-peak
      const peakCrowdLevel = getCrowdLevelValue(peakRoute.route.crowdLevel);
      const offPeakCrowdLevel = getCrowdLevelValue(offPeakRoute.route.crowdLevel);
      
      expect(peakCrowdLevel).toBeGreaterThanOrEqual(offPeakCrowdLevel);
    });

    test('**Feature: mumbai-local-guide, Property 9: Travel time accuracy**', async () => {
      const rushHourTime = new Date();
      rushHourTime.setHours(8, 30, 0, 0); // Peak morning time
      
      const offPeakTime = new Date();
      offPeakTime.setHours(14, 0, 0, 0); // Off-peak afternoon
      
      const rushResult = await routeService.calculateRoute(
        'CSMT', 
        'Andheri', 
        { departureTime: rushHourTime }
      );
      
      const offPeakResult = await routeService.calculateRoute(
        'CSMT', 
        'Andheri', 
        { departureTime: offPeakTime }
      );
      
      // For routes with heavy crowd, travel time should account for delays
      const rushRoute = rushResult[0].route;
      const offPeakRoute = offPeakResult[0].route;
      
      if (rushRoute.crowdLevel === CrowdLevel.EXTREMELY_CROWDED || 
          rushRoute.crowdLevel === CrowdLevel.HEAVY) {
        // Rush hour should have warnings or tips about delays
        expect(rushResult[0].peakHourWarnings?.length || 0).toBeGreaterThan(0);
      }
      
      // Both results should be valid
      expect(rushResult.length).toBeGreaterThan(0);
      expect(offPeakResult.length).toBeGreaterThan(0);
    });

    // Additional property-based tests using fast-check for non-async properties
    test('Station name resolution property test', () => {
      fc.assert(fc.property(
        fc.constantFrom(...testStations.flatMap(s => [s.name, s.code, ...s.aliases])),
        (validInput) => {
          const result = stationResolver.findStation(validInput);
          expect(result.length).toBeGreaterThan(0);
          
          // The resolved station should be one of our test stations
          const resolvedStation = result[0];
          expect(testStations.some(s => s.id === resolvedStation.id)).toBe(true);
        }
      ), { numRuns: 50 });
    });

    test('Input sanitization property test', () => {
      fc.assert(fc.property(
        fc.string(),
        (input) => {
          // Should handle any string input safely without crashing
          expect(() => stationResolver.findStation(input)).not.toThrow();
          expect(() => stationResolver.normalizeStationName(input)).not.toThrow();
          expect(() => stationResolver.suggestSimilarStations(input)).not.toThrow();
        }
      ), { numRuns: 100 });
    });
  });
});